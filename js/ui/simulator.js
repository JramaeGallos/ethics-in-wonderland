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
    // README D51: one Explanation card about the last click.
    explainHeading: 'Explanation',
    introHint: 'Click any decision to see what it changes.',
    pointsLabel: 'Points from this change',
    noPoints: 'This option adds the same points as the one before it.',
    // README D55: every active interaction as a dropdown in the card.
    activeHeading: function (n) { return 'Active interactions (' + n + ')'; },
    noneActive: 'None with these settings.',
    newBadge: 'Turned on by this change',
    noLongerActive: 'No longer active',
    removed: 'its adjustment is removed',
    clampNote: 'Scores stay within 0–100, so the scorecard may move less than these points.',
    applicantNote: function (name) {
      return name + ' selected. The scores don’t depend on the applicant; only the screening result changes.';
    },
    gainsLosses: 'Who gains and who loses',
    gains: 'Who gains',
    losses: 'Who loses',
    tradeoff: 'Trade-off',
    analysis: 'Ethical analysis',
    justification: 'Ethical justification',
    arrowFadeMs: 5000 // README D4
  };

  var state = {
    applicant: data.applicants[0].id, // README D7: Applicant A
    selection: engine.defaultSelection(),
    snapshot: null,
    focus: { kind: 'intro' }, // README D51: what the Explanation card shows
    applicantNote: false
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
        state.applicantNote = true; // README D51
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
          var from = state.selection[v.id];
          state.selection[v.id] = o.id;
          state.focus = { kind: 'decision', variable: v.id, from: from, to: o.id };
          state.applicantNote = false;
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

  // The Variable interactions tiles card (P4.6, D19) was removed in P30.1
  // (README D55): the Explanation card lists every active interaction.

  // ---------- explanation card (P4.7; one card since P27.1, README D51) ----
  // Shows what the last click changed (README D54, D55): the decision
  // (old -> new) and its matrix points; its Ethical justification as plain
  // text; its who gains and who loses and trade-off only when the click turned
  // no interaction on; then every active interaction as a dropdown (who gains,
  // who loses, trade-off and Ethical analysis), the ones this click turned on
  // marked and open. Course concepts are on How the Model Works (D54).

  function interactionById(id) {
    for (var i = 0; i < data.interactions.length; i++) if (data.interactions[i].id === id) return data.interactions[i];
    return null;
  }

  function variableById(id) {
    for (var i = 0; i < data.variables.length; i++) if (data.variables[i].id === id) return data.variables[i];
    return null;
  }

  // Coloured point chips, in indicator order. A 0 shows as "penalty removed" (5c).
  function chips(points, sign) {
    var row = el('p', 'chips');
    data.indicators.forEach(function (ind) {
      if (!(ind.id in points)) return;
      var n = points[ind.id] * (sign || 1);
      var cls = n > 0 ? 'chip chip--up' : n < 0 ? 'chip chip--down' : 'chip';
      row.appendChild(el('span', cls, ind.name + ' ' + (n === 0 ? '0 (penalty removed)' : signed(n))));
    });
    return row;
  }

  // Side-by-side columns (stack on phones): [[label, text], ...].
  function columns(parent, cols) {
    var grid = el('div', 'xcard__cols');
    cols.forEach(function (c) {
      var d = el('div', 'xcard__col');
      d.appendChild(el('h4', 'xcard__label', c[0]));
      d.appendChild(el('p', null, c[1]));
      grid.appendChild(d);
    });
    parent.appendChild(grid);
  }

  function justification(card, v) {
    var d = el('div', 'xcard__sec');
    d.appendChild(el('h4', 'xcard__label', UI.justification));
    d.appendChild(el('p', null, data.explanations.variables[v.id].justification));
    card.appendChild(d);
  }

  function decisionColumns(card, v) {
    var e = data.explanations.variables[v.id];
    columns(card, [[UI.gainsLosses, e.gainsLosses], [UI.tradeoff, e.tradeoff]]);
  }

  // One active interaction: summary = name, condition, points; body = who
  // gains / who loses / trade-off and the Ethical analysis (README D55).
  function interactionDropdown(x, isNew) {
    var e = data.explanations.interactions[x.id];
    var d = el('details', 'xix');
    d.open = !!isNew;
    var sum = el('summary', 'xix__summary');
    var head = el('span', 'xix__head');
    head.appendChild(el('span', 'xix__title', x.label + ': ' + x.condition));
    if (isNew) head.appendChild(el('span', 'xix__new', UI.newBadge));
    sum.appendChild(head);
    sum.appendChild(chips(x.points));
    d.appendChild(sum);
    var body = el('div', 'xix__body');
    columns(body, [[UI.gains, e.gains], [UI.losses, e.losses], [UI.tradeoff, e.tradeoff]]);
    var an = el('div', 'xix__analysis');
    an.appendChild(el('h4', 'xcard__label', UI.analysis));
    x.analysis.paragraphs.forEach(function (t) { an.appendChild(el('p', null, t)); });
    body.appendChild(an);
    d.appendChild(body);
    return d;
  }

  function renderExplanation() {
    var root = document.getElementById('sim-explanations');
    clear(root);
    var h = el('h2', 'explain__title', UI.explainHeading);
    h.id = 'explain-title';
    root.appendChild(h);
    var card = el('div', 'xcard');
    root.appendChild(card);
    var f = state.focus;
    var on = [], off = [], v;

    if (state.applicantNote) {
      card.appendChild(el('p', 'xcard__note', UI.applicantNote(applicantById(state.applicant).name)));
    }

    if (f.kind === 'intro') {
      v = data.variables[0];
      card.appendChild(el('p', 'xcard__hint', UI.introHint));
      card.appendChild(el('h3', 'xcard__title', v.name + ': ' + optionLabel(v, state.selection[v.id])));
    } else {
      // A decision change.
      v = variableById(f.variable);
      on = f.on || [];
      off = f.off || [];
      card.appendChild(el('h3', 'xcard__title', v.name + ': ' + optionLabel(v, f.from) + ' → ' + optionLabel(v, f.to)));
      var before = data.matrix[v.id][f.from] || {};
      var after = data.matrix[v.id][f.to] || {};
      var delta = {};
      data.indicators.forEach(function (ind) {
        var d = (after[ind.id] || 0) - (before[ind.id] || 0);
        if (d) delta[ind.id] = d;
      });
      card.appendChild(el('h4', 'xcard__label', UI.pointsLabel));
      if (Object.keys(delta).length) card.appendChild(chips(delta));
      else card.appendChild(el('p', null, UI.noPoints));
      // README 3.2: clamping can make the scorecard move less than the points
      // (the matrix difference plus interactions turned on, minus those off).
      if (f.change) {
        var expected = {};
        Object.keys(delta).forEach(function (k) { expected[k] = delta[k]; });
        var add = function (ids, sign) {
          ids.forEach(function (id) {
            var pts = interactionById(id).points;
            Object.keys(pts).forEach(function (k) { expected[k] = (expected[k] || 0) + sign * pts[k]; });
          });
        };
        add(on, 1);
        add(off, -1);
        var clamped = data.indicators.some(function (ind) {
          return (expected[ind.id] || 0) !== (f.change[ind.id] || 0);
        });
        if (clamped) card.appendChild(el('p', 'xcard__note', UI.clampNote));
      }
    }

    justification(card, v);
    // README D54: the decision's own who gains / who loses / trade-off only
    // when this click turned no interaction on.
    if (!on.length) decisionColumns(card, v);

    // README D55: every active interaction; the ones this click turned on first.
    var active = last.firedInteractions.map(function (x) { return x.id; });
    active.sort(function (a, b) { return (on.indexOf(a) < 0) - (on.indexOf(b) < 0); });
    var sec = el('div', 'xcard__sec xcard__active');
    sec.appendChild(el('h4', 'xcard__label', UI.activeHeading(active.length)));
    if (!active.length) sec.appendChild(el('p', null, UI.noneActive));
    active.forEach(function (id) { sec.appendChild(interactionDropdown(interactionById(id), on.indexOf(id) >= 0)); });
    off.forEach(function (id) {
      var x = interactionById(id);
      var p = el('div', 'xcard__off');
      p.appendChild(el('p', null, UI.noLongerActive + ': ' + x.label + ': ' + x.condition + ' (' + UI.removed + ')'));
      p.appendChild(chips(x.points, -1));
      sec.appendChild(p);
    });
    card.appendChild(sec);
  }

  // ---------- update loop (P4.1) -----------------------------------------

  function update(opts) {
    var prev = last;
    last = engine.computeIndicators(state.selection);
    var change = opts.indicatorsChanged && prev ? engine.diff(prev.scores, last.scores) : null;
    // README D51: record what the click turned on or off, and the score change.
    if (change && state.focus.kind === 'decision') {
      var ids = function (r) { return r.firedInteractions.map(function (x) { return x.id; }); };
      var was = ids(prev), now = ids(last);
      state.focus.on = now.filter(function (id) { return was.indexOf(id) < 0; });
      state.focus.off = was.filter(function (id) { return now.indexOf(id) < 0; });
      state.focus.change = change;
    }

    updateApplicants();
    updateDecisions();
    updateResult();
    updateScorecard(last, change);
    updateCompare();
    renderExplanation();
    if (change) announce(change);
  }

  buildApplicants();
  buildDecisions();
  buildResult();
  buildScorecard();
  buildCompare();
  update({ indicatorsChanged: false });

  Sim.simulator = { state: state, update: update };
})();
