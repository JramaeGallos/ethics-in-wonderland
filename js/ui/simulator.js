/* Simulator page (P4). Reads everything from Sim.data and Sim.engine.
 *
 * State: the chosen applicant, the 8 selected options, and an optional
 * snapshot. Every click recomputes everything at once; there is no Run button.
 * The DOM is built once, then updated in place so keyboard focus stays put.
 */
(function () {
  'use strict';

  var Sim = window.Sim;
  var data = Sim.data;
  var engine = Sim.engine;

  // Page labels, from Design 3 (README D1, D6).
  var UI = {
    applicantHeading: 'Choose the applicant file',
    profileLabel: 'Evidence ratings, out of 100',
    ratingNames: { qualification: 'Qualifications', experience: 'Experience', competency: 'Competencies' },
    ratingUnder: 'under',
    ratingNow: 'now',
    resultHeading: 'Screening result',
    resultPendingText: 'The screening result can’t be computed until these decisions are made:',
    scorecardHeading: 'Scorecard',
    scaleWorse: '◀ worse',
    scaleBetter: 'better ▶',
    compareHeading: 'Compare',
    compareIntro: 'Same settings, all three applicants:',
    saveSnapshot: 'Save snapshot',
    clearSnapshot: 'Clear',
    snapshotLabel: 'vs snapshot',
    interactionsHeading: 'Variable interactions',
    active: 'ACTIVE',
    inactive: 'inactive',
    explainHeading: 'Who gains, who loses, and what is traded off',
    gains: 'Who gains',
    losses: 'Who loses',
    tradeoff: 'Trade-off',
    analysis: 'Ethical analysis',
    firedHeading: 'Active interactions',
    noneFired: 'No interaction is active with these settings.',
    optionsHeading: 'Your eight decisions',
    interactionColumn: 'Interaction', // README D40
    decisionColumn: 'Decision · your choice', // README D20
    arrowFadeMs: 5000 // README D4
  };

  var state = {
    applicant: data.applicants[0].id, // README D7: Applicant A
    selection: engine.defaultSelection(),
    snapshot: null
  };
  var last = null;  // last computeIndicators result
  var arrowTimer = null;

  // ---------- helpers ----------------------------------------------------

  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function signed(n) {
    if (n > 0) return '+' + n;
    if (n < 0) return '−' + Math.abs(n);
    return '0';
  }

  function plain(n) {
    return n < 0 ? '−' + Math.abs(n) : String(n);
  }

  function indicatorName(id) {
    for (var i = 0; i < data.indicators.length; i++) {
      if (data.indicators[i].id === id) return data.indicators[i].name;
    }
    return id;
  }

  function pointsText(points) {
    return Object.keys(points).map(function (id) {
      var n = points[id];
      return indicatorName(id) + ' ' + (n === 0 ? '0 (penalty removed)' : signed(n));
    }).join(', ');
  }

  function optionLabel(variable, optionId) {
    for (var i = 0; i < variable.options.length; i++) {
      if (variable.options[i].id === optionId) return variable.options[i].label;
    }
    return optionId;
  }

  function applicantById(id) {
    for (var i = 0; i < data.applicants.length; i++) if (data.applicants[i].id === id) return data.applicants[i];
    return null;
  }

  // Text or the pending placeholder.
  function textOrPending(value) {
    if (engine.isPending(value)) return Sim.ui.pending(value.ref);
    return document.createTextNode(String(value));
  }

  function pressButton(btn, on) {
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  // ---------- applicant picker (P4.2) ------------------------------------

  /* README 5.10: the profile is the applicant's §IV.D.c evidence ratings. A
     rating that depends on the Assessment accommodation option lists both
     values and marks the one the current setting uses. */
  function profileText(a) {
    var acc = data.variables.filter(function (v) { return v.id === 'accommodation'; })[0];
    return Object.keys(UI.ratingNames).map(function (k) {
      var v = a.scores[k];
      if (engine.isPending(v)) return UI.ratingNames[k] + ' ' + 'pending';
      if (v && typeof v === 'object') {
        return UI.ratingNames[k] + ' ' + acc.options.map(function (o) {
          return v[o.id] + ' ' + UI.ratingUnder + ' ' + o.label +
            (state.selection.accommodation === o.id ? ' (' + UI.ratingNow + ')' : '');
        }).join(', ');
      }
      return UI.ratingNames[k] + ' ' + v;
    }).join(' · ');
  }

  var applicantButtons = {};
  var profileSlot;

  function buildApplicants() {
    var root = document.getElementById('sim-applicants');
    root.classList.add('block');
    var h = el('h2', 'block__title', UI.applicantHeading);
    h.id = 'applicant-heading';
    var group = el('div', 'choice-row');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-labelledby', 'applicant-heading');
    data.applicants.forEach(function (a) {
      var b = el('button', 'choice choice--applicant');
      b.type = 'button';
      b.appendChild(el('strong', 'choice__name', a.name + ': ' + a.title));
      b.appendChild(el('span', 'choice__desc', a.description));
      b.addEventListener('click', function () {
        state.applicant = a.id;
        update({ indicatorsChanged: false });
      });
      applicantButtons[a.id] = b;
      group.appendChild(b);
    });
    profileSlot = el('p', 'block__note');
    root.appendChild(h);
    root.appendChild(group);
    root.appendChild(profileSlot);
  }

  function updateApplicants() {
    Object.keys(applicantButtons).forEach(function (id) {
      pressButton(applicantButtons[id], id === state.applicant);
    });
    var a = applicantById(state.applicant);
    clear(profileSlot);
    profileSlot.appendChild(el('span', 'block__label', UI.profileLabel + ' (' + a.name + '): '));
    profileSlot.appendChild(document.createTextNode(profileText(a)));
  }

  // ---------- decision groups (P4.3) -------------------------------------

  var optionButtons = {}; // variableId -> optionId -> button

  function buildDecisions() {
    var root = document.getElementById('sim-decisions');
    data.variables.forEach(function (v, i) {
      var block = el('div', 'decision');
      block.appendChild(el('span', 'decision__num', String(i + 1)));
      var body = el('div', 'decision__body');
      var name = el('h2', 'decision__name', v.name);
      name.id = 'var-' + v.id;
      body.appendChild(name);
      if (v.hint) body.appendChild(el('p', 'decision__hint', v.hint));
      var group = el('div', 'choice-row');
      group.setAttribute('role', 'group');
      group.setAttribute('aria-labelledby', 'var-' + v.id);
      optionButtons[v.id] = {};
      v.options.forEach(function (o) {
        var b = el('button', 'choice', o.label);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (state.selection[v.id] === o.id) return;
          state.selection[v.id] = o.id;
          update({ indicatorsChanged: true });
        });
        optionButtons[v.id][o.id] = b;
        group.appendChild(b);
      });
      body.appendChild(group);
      block.appendChild(body);
      root.appendChild(block);
    });
  }

  function updateDecisions() {
    data.variables.forEach(function (v) {
      v.options.forEach(function (o) {
        pressButton(optionButtons[v.id][o.id], state.selection[v.id] === o.id);
      });
    });
  }

  // ---------- result card (P4.9) -----------------------------------------

  var resultCard;

  function renderScreening(container, result, compact) {
    if (result.status === 'pending') {
      if (!compact) container.appendChild(el('p', 'result__text', UI.resultPendingText));
      container.appendChild(Sim.ui.pending(result.missing));
      return;
    }
    var badge = el('p', 'result__badge result__badge--' + result.outcome.id, result.outcome.name);
    container.appendChild(badge);
    if (result.score != null) {
      container.appendChild(el('p', 'result__text',
        'Screening score ' + result.score + ' (proceed at ' + result.threshold.proceed +
        ', review band ' + result.threshold.reviewMin + '–' + (result.threshold.proceed - 0.1).toFixed(1) + ')'));
    }
    if (compact) return;
    var reasons = el('ul', 'result__reasons');
    result.reasons.forEach(function (r) {
      var text = r.id === 'flag' ? r.label : data.screening.reasonText[r.id] || r.id;
      if (r.id === 'safeguard') text += ' (Interaction ' + r.interaction + ')';
      reasons.appendChild(el('li', null, text));
    });
    container.appendChild(reasons);
    container.appendChild(el('p', 'result__action', result.outcome.action));
    result.notices.forEach(function (n) { container.appendChild(el('p', 'notice', n)); });
  }

  function buildResult() {
    resultCard = document.getElementById('sim-result');
  }

  function updateResult() {
    clear(resultCard);
    var a = applicantById(state.applicant);
    resultCard.appendChild(el('h2', 'card__eyebrow', UI.resultHeading + ' · ' + a.name));
    renderScreening(resultCard, engine.computeScreening(state.selection, state.applicant), false);
  }

  // ---------- scorecard (P4.4) and growth arrows (P4.5) ------------------

  var rows = {}; // indicatorId -> { value, fill, growth, snap }

  function buildScorecard() {
    var card = document.getElementById('sim-scorecard');
    card.appendChild(el('h2', 'card__title', UI.scorecardHeading));
    var scale = el('div', 'scale');
    scale.setAttribute('aria-hidden', 'true');
    scale.appendChild(el('span', null, UI.scaleWorse + ' ' + engine.MIN));
    scale.appendChild(el('span', null, String(engine.START)));
    scale.appendChild(el('span', null, engine.MAX + ' ' + UI.scaleBetter));
    card.appendChild(scale);

    var list = el('ul', 'inds');
    data.indicators.forEach(function (ind) {
      var li = el('li', 'ind');
      var head = el('div', 'ind__head');
      var name = el('button', 'ind__name', ind.name);
      name.type = 'button';
      name.title = ind.definition;
      name.setAttribute('aria-expanded', 'false');
      name.setAttribute('aria-controls', 'def-' + ind.id);
      var growth = el('span', 'growth');
      growth.setAttribute('aria-hidden', 'true');
      var value = el('span', 'ind__value');
      head.appendChild(name);
      head.appendChild(growth);
      head.appendChild(value);

      var bar = el('div', 'bar');
      bar.setAttribute('aria-hidden', 'true');
      var fill = el('span', 'bar__fill');
      bar.appendChild(fill);
      bar.appendChild(el('span', 'bar__zero'));

      var def = el('p', 'ind__def', ind.definition);
      def.id = 'def-' + ind.id;
      def.hidden = true;
      name.addEventListener('click', function () {
        var open = name.getAttribute('aria-expanded') === 'true';
        name.setAttribute('aria-expanded', open ? 'false' : 'true');
        def.hidden = open;
      });

      var snap = el('p', 'ind__snap');
      snap.hidden = true;

      li.appendChild(head);
      li.appendChild(bar);
      li.appendChild(def);
      li.appendChild(snap);
      list.appendChild(li);
      rows[ind.id] = { value: value, fill: fill, growth: growth, snap: snap };
    });
    card.appendChild(list);
  }

  function updateScorecard(result, change) {
    data.indicators.forEach(function (ind) {
      var r = rows[ind.id];
      var v = result.scores[ind.id];
      r.value.textContent = plain(v);
      // README D8: the bar spans 0–100 with its midline at the 50 baseline;
      // green to the right above 50, red to the left below 50.
      var span = engine.MAX - engine.MIN;
      var pos = function (x) { return (x - engine.MIN) / span * 100; };
      r.fill.style.left = pos(Math.min(v, engine.START)) + '%';
      r.fill.style.width = Math.abs(pos(v) - pos(engine.START)) + '%';
      r.fill.className = 'bar__fill ' + (v >= engine.START ? 'bar__fill--good' : 'bar__fill--bad');

      if (state.snapshot) {
        r.snap.hidden = false;
        r.snap.textContent = UI.snapshotLabel + ': ' + signed(v - state.snapshot.scores[ind.id]);
      } else {
        r.snap.hidden = true;
      }

      if (change) {
        var d = change[ind.id];
        r.growth.className = 'growth';
        r.growth.textContent = '';
        if (d) {
          r.growth.textContent = (d > 0 ? '↑ ' : '↓ ') + Math.abs(d);
          r.growth.className = 'growth is-visible ' + (d > 0 ? 'growth--up' : 'growth--down');
        }
      }
    });
    if (change) {
      clearTimeout(arrowTimer);
      arrowTimer = setTimeout(function () {
        Object.keys(rows).forEach(function (id) {
          rows[id].growth.className = rows[id].growth.className.replace(' is-visible', '');
        });
      }, UI.arrowFadeMs);
    }
  }

  function announce(change) {
    var parts = [];
    data.indicators.forEach(function (ind) {
      var d = change[ind.id];
      if (d) parts.push(ind.name + (d > 0 ? ' up ' : ' down ') + Math.abs(d) + ', now ' + plain(last.scores[ind.id]));
    });
    document.getElementById('sim-live').textContent =
      parts.length ? parts.join('. ') + '.' : 'No indicator changed.';
  }

  // ---------- compare and snapshot (P4.8, P4.9) --------------------------

  var compareRows, snapSummary, clearBtn;

  function buildCompare() {
    var card = document.getElementById('sim-compare');
    card.appendChild(el('h2', 'card__title', UI.compareHeading));
    card.appendChild(el('p', 'card__intro', UI.compareIntro));
    compareRows = el('ul', 'compare');
    card.appendChild(compareRows);

    var actions = el('div', 'actions');
    var save = el('button', 'btn btn--solid', UI.saveSnapshot);
    save.type = 'button';
    save.addEventListener('click', function () {
      state.snapshot = {
        applicant: state.applicant,
        selection: JSON.parse(JSON.stringify(state.selection)),
        scores: JSON.parse(JSON.stringify(last.scores))
      };
      update({ indicatorsChanged: false });
    });
    clearBtn = el('button', 'btn', UI.clearSnapshot);
    clearBtn.type = 'button';
    clearBtn.addEventListener('click', function () {
      state.snapshot = null;
      update({ indicatorsChanged: false });
    });
    actions.appendChild(save);
    actions.appendChild(clearBtn);
    card.appendChild(actions);
    snapSummary = el('div', 'snap-summary');
    card.appendChild(snapSummary);
  }

  function updateCompare() {
    clear(compareRows);
    data.applicants.forEach(function (a) {
      var li = el('li', 'compare__row');
      li.appendChild(el('span', 'compare__name', a.name));
      var res = el('div', 'compare__result');
      renderScreening(res, engine.computeScreening(state.selection, a.id), true);
      li.appendChild(res);
      compareRows.appendChild(li);
    });

    clearBtn.disabled = !state.snapshot;
    clear(snapSummary);
    if (!state.snapshot) return;
    var snap = state.snapshot;
    var changed = data.variables.filter(function (v) {
      return snap.selection[v.id] !== state.selection[v.id];
    });
    var text = 'Snapshot saved (' + applicantById(snap.applicant).name + '). ';
    text += changed.length
      ? 'Changed since then:'
      : 'No decision has changed since then.';
    snapSummary.appendChild(el('p', null, text));
    if (changed.length) {
      var ul = el('ul', 'snap-summary__list');
      changed.forEach(function (v) {
        ul.appendChild(el('li', null, v.name + ': ' + optionLabel(v, snap.selection[v.id]) +
          ' → ' + optionLabel(v, state.selection[v.id])));
      });
      snapSummary.appendChild(ul);
    }
  }

  // ---------- interactions panel (P4.6; tile grid in P11.4, README D19) ----
  // One tile per interaction; 5a, 5b and 5c share a tile (same two variables,
  // one row per bias-audit option). A tile is active when any of its rows fired.

  var interactionTiles = []; // { li, tag, rows: [{ id, row, because }] }

  function buildInteractions() {
    var card = document.getElementById('sim-interactions');
    card.appendChild(el('h2', 'card__title', UI.interactionsHeading));
    var list = el('ul', 'xs');
    var byGroup = {};
    data.interactions.forEach(function (x) {
      var key = x.id.replace(/[a-z]$/, '');
      var tile = byGroup[key];
      if (!tile) {
        tile = byGroup[key] = { li: el('li', 'x'), tag: el('span', 'x__tag'), rows: [], head: el('div', 'x__head'), labels: [] };
        tile.title = el('span', 'x__label');
        tile.head.appendChild(tile.title);
        tile.head.appendChild(tile.tag);
        tile.li.appendChild(tile.head);
        interactionTiles.push(tile);
        list.appendChild(tile.li);
      }
      tile.labels.push(x.label);
      var row = el('div', 'x__row');
      var cond = el('p', 'x__cond', x.condition);
      row.appendChild(cond);
      row.appendChild(el('p', 'x__points', pointsText(x.points)));
      var because = el('p', 'x__because', 'Because: ' + x.because);
      row.appendChild(because);
      tile.li.appendChild(row);
      tile.rows.push({ id: x.id, row: row, because: because, cond: cond });
    });
    interactionTiles.forEach(function (t) {
      // In a shared tile each row starts with its own id (5a, 5b, 5c).
      if (t.rows.length > 1) t.rows.forEach(function (r) {
        r.cond.insertBefore(el('span', 'x__sub', r.id + ' · '), r.cond.firstChild);
      });
      // "Interaction 1", or "Interaction 5a · 5b · 5c" for a shared tile.
      t.title.textContent = t.labels[0] + t.labels.slice(1).map(function (l) {
        return ' · ' + l.replace(/^.*\d/, function (m) { return m.slice(-1); });
      }).join('');
    });
    card.appendChild(list);
    // The "Read the rules and sources" link was removed in P12.4 (README D28).
  }

  function updateInteractions(result) {
    var fired = {};
    result.firedInteractions.forEach(function (x) { fired[x.id] = true; });
    interactionTiles.forEach(function (t) {
      var any = false;
      t.rows.forEach(function (r) {
        var on = !!fired[r.id];
        any = any || on;
        r.row.className = 'x__row' + (on ? ' x__row--active' : '');
        r.because.hidden = !on;
      });
      t.li.className = 'x' + (any ? ' x--active' : '');
      t.tag.textContent = any ? UI.active : UI.inactive;
    });
  }

  // ---------- explanation panel (P4.7; table in P11.5, README D20) --------
  // README D40: two tables. Active interactions (Interaction | Who gains |
  // Who loses | Trade-off), shown only when one is active; then Your eight
  // decisions (Decision · your choice | Trade-off).

  function cellOrPending(value) {
    var td = el('td');
    td.appendChild(textOrPending(value));
    return td;
  }

  function explainRow(nameText, pointsLine, entry, analysis, isInteraction) {
    var tr = el('tr', isInteraction ? 'gl-row gl-row--interaction' : 'gl-row');
    var th = el('th', 'gl-row__name');
    th.scope = 'row';
    th.appendChild(el('span', 'gl-row__title', nameText));
    if (pointsLine) th.appendChild(el('span', 'gl-row__points', pointsLine));
    tr.appendChild(th);
    if (isInteraction) {
      var gains = cellOrPending(entry.gains);
      gains.setAttribute('data-label', UI.gains);
      tr.appendChild(gains);
      var losses = cellOrPending(entry.losses);
      losses.setAttribute('data-label', UI.losses);
      tr.appendChild(losses);
    }
    var trade = el('td', 'gl-row__tradeoff');
    trade.setAttribute('data-label', UI.tradeoff);
    trade.appendChild(el('p', 'explain__tradeoff', entry.tradeoff));
    if (analysis) {
      var details = el('details', 'explain__more');
      details.appendChild(el('summary', null, UI.analysis));
      analysis.forEach(function (p) { details.appendChild(el('p', null, p)); });
      trade.appendChild(details);
    }
    tr.appendChild(trade);
    return tr;
  }

  // A heading (h3) and, when there are rows, a table labelled by it.
  function explainTable(root, id, heading, columns, modifier) {
    var h = el('h3', 'gl-heading', heading);
    h.id = id;
    root.appendChild(h);
    var table = el('table', 'gl-table gl-table--' + modifier);
    table.setAttribute('aria-labelledby', id);
    var thead = el('thead');
    var hr = el('tr');
    columns.forEach(function (t) {
      var th = el('th', null, t);
      th.scope = 'col';
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el('tbody');
    table.appendChild(tbody);
    return { table: table, tbody: tbody };
  }

  function updateExplanations(result) {
    var root = document.getElementById('sim-explanations');
    clear(root);
    var h = el('h2', 'explain__title', UI.explainHeading);
    h.id = 'explain-title';
    root.appendChild(h);

    var fired = explainTable(root, 'explain-fired', UI.firedHeading,
      [UI.interactionColumn, UI.gains, UI.losses, UI.tradeoff], 'interactions');
    if (result.firedInteractions.length) {
      result.firedInteractions.forEach(function (x) {
        var e = data.explanations.interactions[x.id];
        fired.tbody.appendChild(explainRow(x.label + ': ' + x.analysis.condition, pointsText(x.points), e, x.analysis.paragraphs, true));
      });
      root.appendChild(fired.table);
    } else {
      root.appendChild(el('p', 'gl-empty', UI.noneFired));
    }

    var opts = explainTable(root, 'explain-decisions', UI.optionsHeading,
      [UI.decisionColumn, UI.tradeoff], 'decisions');
    data.variables.forEach(function (v) {
      var opt = state.selection[v.id];
      opts.tbody.appendChild(explainRow(v.name + ': ' + optionLabel(v, opt), null, data.explanations.options[v.id][opt], null, false));
    });
    root.appendChild(opts.table);
  }

  // ---------- update loop (P4.1) -----------------------------------------

  function update(opts) {
    var prev = last;
    last = engine.computeIndicators(state.selection);
    var change = opts.indicatorsChanged && prev ? engine.diff(prev.scores, last.scores) : null;

    updateApplicants();
    updateDecisions();
    updateResult();
    updateScorecard(last, change);
    updateCompare();
    updateInteractions(last);
    updateExplanations(last);
    if (change) announce(change);
  }

  buildApplicants();
  buildDecisions();
  buildResult();
  buildScorecard();
  buildCompare();
  buildInteractions();
  update({ indicatorsChanged: false });

  Sim.simulator = { state: state, update: update };
})();
