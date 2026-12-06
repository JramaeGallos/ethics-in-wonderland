/* How the Model Works page (P5). Everything is generated from Sim.data and
 * Sim.engine, so the page always matches the simulator.
 */
(function () {
  'use strict';

  var Sim = window.Sim;
  var data = Sim.data;
  var engine = Sim.engine;
  var content = data.siteContent;

  // Page wording. The calculation steps restate README 3.1–3.5, F1 and F3.
  var UI = {
    calcTitle: 'The indicator calculation',
    calcIntro:
      'Each of the 7 indicators gets a score from your 8 decisions. All scores and points are ' +
      'hypothetical values set by the group to illustrate trade-offs.',
    calcSteps: [
      'Every indicator starts at 0.',
      'Each selected option adds its points from the scoring matrix below. A blank cell adds 0.',
      'The points of every active interaction are added together, then applied once.',
      'A total below −100 is shown as −100. There is no upper limit, so a total above 100 is shown as it is.'
    ],
    exampleTitle: 'Worked example',
    // The default settings (README D7) with strictness changed to Strict.
    exampleChange: { strictness: 'strict' },
    exampleIndicator: 'fairness',
    exampleIntro: 'The default settings, with Screening strictness changed to Strict. Computed live by the simulator’s engine.',
    start: 'Start',
    interactionRow: 'Interaction',
    floorRow: 'Floor at −100',
    floorApplied: 'raised to −100',
    floorNone: 'not needed',
    allScores: 'All seven scores for these settings:',
    tryIt: 'Try other settings in the Simulator',

    matrixTitle: 'Scoring matrix: which option moves which indicator',
    matrixIntro: 'Points each option adds. A blank cell adds 0. Source: the Scoring & Dashboard matrix.',
    matrixScroll: 'Scoring matrix (scrolls sideways)',
    optionCol: 'Decision / option',

    explorerTitle: 'Rule explorer',
    explorerIntro: 'Pick an indicator to see every option that moves it.',
    rulesFor: 'Rules that change',
    because: 'Because',
    weight: 'How the weight was set',
    concepts: 'Course concepts',
    assumption: 'Rule-specific assumption',
    alsoMoved: 'Interactions that also move this indicator:',

    interactionsTitle: 'Variable interactions',
    interactionsIntro:
      'An interaction adds an extra effect when two specific options are chosen together, on top of ' +
      'each option’s own points.',
    effect: 'Extra effect',
    rule: 'Rule',
    note: 'How it applies',
    evidence: 'Evidence named in the spec',
    noEvidence: 'None named for this rule.',
    analysis: 'Ethical analysis',
    why: 'Why this matters',
    tradeoff: 'Trade-off',

    screeningTitle: 'How the screening result is decided',
    thresholdsCaption: 'Screening outcomes and thresholds (Screening Logic §IV.C)',
    outcomeCol: 'Outcome',
    conditionsCol: 'Conditions',
    actionCol: 'System action',
    profilesTitle: 'Profile-specific logic',
    pendingTitle: 'Rules still to be decided',
    pendingIntro: 'Until these are decided, the simulator shows the screening result as pending.',
    pendingRules: [
      ['README 5.1', 'Qualification, experience and competency scores for Applicants A, B and C'],
      ['README 5.2', 'How each criteria emphasis option weights those scores'],
      ['README 5.3', 'Which interactions force Human Review'],
      ['README 5.4', 'What happens to a review-band score under Fully automated'],
      ['README 5.5', 'What Review all and Review flagged change in the result'],
      ['README 5.6', 'When the model-confidence, data-quality and evidence flags trigger'],
      ['README 5.7', 'Whether each applicant passes the LET gate'],
      ['README 5.8', 'Applicant C under Standardized assessment only'],
      ['README 5.9', 'Applicant A’s notice when Explanation is Result only']
    ],

    frameworksTitle: 'Ethical frameworks',
    assumptionsTitle: 'Model assumptions',
    limitationsTitle: 'Model limitations',
    perspectivesTitle: 'Whose perspectives the model may miss',
    conclusionTitle: 'Conclusion'
  };

  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) n.className = className;
    if (text != null) n.textContent = text;
    return n;
  }

  function signed(n) {
    if (n > 0) return '+' + n;
    if (n < 0) return '−' + Math.abs(n);
    return '0';
  }

  function plain(n) { return n < 0 ? '−' + Math.abs(n) : String(n); }

  function textOrPending(v) {
    return engine.isPending(v) ? Sim.ui.pending(v.ref) : document.createTextNode(String(v));
  }

  function indicator(id) {
    for (var i = 0; i < data.indicators.length; i++) if (data.indicators[i].id === id) return data.indicators[i];
    return null;
  }

  function optionLabel(v, id) {
    for (var i = 0; i < v.options.length; i++) if (v.options[i].id === id) return v.options[i].label;
    return id;
  }

  function pointsText(points) {
    return Object.keys(points).map(function (id) {
      var n = points[id];
      return indicator(id).name + ' ' + (n === 0 ? '0 (penalty removed)' : signed(n));
    }).join(', ');
  }

  var sectionCount = 0;
  function section(id, title) {
    sectionCount += 1;
    var s = el('section', 'model__section');
    s.id = id;
    var h = el('h2', 'model__h2');
    h.appendChild(el('span', 'model__num', sectionCount + '. '));
    h.appendChild(document.createTextNode(title));
    s.appendChild(h);
    return s;
  }

  function notesList(n) {
    var dl = el('dl', 'notes');
    [[UI.weight, n.weight], [UI.concepts, n.concepts], [UI.assumption, n.assumption]].forEach(function (p) {
      dl.appendChild(el('dt', null, p[0]));
      var dd = el('dd');
      dd.appendChild(textOrPending(p[1]));
      dl.appendChild(dd);
    });
    return dl;
  }

  // ---------- P5.1 calculation walkthrough -------------------------------

  function buildCalculation() {
    var s = section('calculation', UI.calcTitle);
    s.appendChild(el('p', null, UI.calcIntro));
    var ol = el('ol', 'steps');
    UI.calcSteps.forEach(function (t) { ol.appendChild(el('li', null, t)); });
    s.appendChild(ol);

    var sel = engine.defaultSelection();
    Object.keys(UI.exampleChange).forEach(function (k) { sel[k] = UI.exampleChange[k]; });
    var r = engine.computeIndicators(sel);
    var ind = indicator(UI.exampleIndicator);

    var box = el('div', 'card example');
    box.appendChild(el('h3', 'example__title', UI.exampleTitle + ': ' + ind.fullName));
    box.appendChild(el('p', 'example__intro', UI.exampleIntro));
    var table = el('table', 'calc');
    var tbody = el('tbody');
    function row(label, value, cls) {
      var tr = el('tr', cls || null);
      var th = el('th', null, label);
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      tr.appendChild(el('td', null, value));
      tbody.appendChild(tr);
    }
    row(UI.start, String(engine.START));
    data.variables.forEach(function (v) {
      var d = r.deltasByVariable[v.id][ind.id];
      row(v.name + ': ' + optionLabel(v, sel[v.id]), signed(d), d === 0 ? 'calc__zero' : null);
    });
    r.firedInteractions.forEach(function (x) {
      var p = x.points[ind.id];
      if (p !== undefined) row(UI.interactionRow + ' ' + x.id + ': ' + x.condition, signed(p));
    });
    row(UI.floorRow, r.raw[ind.id] < engine.FLOOR ? UI.floorApplied : UI.floorNone, 'calc__zero');
    row(ind.fullName, plain(r.scores[ind.id]), 'calc__total');
    table.appendChild(tbody);
    box.appendChild(table);

    box.appendChild(el('p', 'example__intro', UI.allScores));
    var ul = el('ul', 'example__all');
    data.indicators.forEach(function (i) {
      ul.appendChild(el('li', null, i.name + ' ' + plain(r.scores[i.id])));
    });
    box.appendChild(ul);
    var a = el('a', 'card__link', UI.tryIt);
    a.href = 'simulator.html';
    box.appendChild(a);
    s.appendChild(box);
    return s;
  }

  // ---------- P5.2 matrix ------------------------------------------------

  function buildMatrix() {
    var s = section('matrix', UI.matrixTitle);
    s.appendChild(el('p', null, UI.matrixIntro));
    var wrap = el('div', 'table-scroll');
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', UI.matrixScroll);
    var table = el('table', 'matrix');
    var thead = el('thead');
    var hr = el('tr');
    var th0 = el('th', null, UI.optionCol);
    th0.setAttribute('scope', 'col');
    hr.appendChild(th0);
    data.indicators.forEach(function (i) {
      var th = el('th', null, i.name);
      th.setAttribute('scope', 'col');
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el('tbody');
    data.variables.forEach(function (v, n) {
      var gr = el('tr', 'matrix__group');
      var gth = el('th', null, (n + 1) + '. ' + v.name);
      gth.setAttribute('scope', 'colgroup');
      gth.colSpan = data.indicators.length + 1;
      gr.appendChild(gth);
      tbody.appendChild(gr);
      v.options.forEach(function (o) {
        var tr = el('tr');
        var th = el('th', null, o.label);
        th.setAttribute('scope', 'row');
        tr.appendChild(th);
        var cells = data.matrix[v.id][o.id];
        data.indicators.forEach(function (i) {
          var val = cells[i.id];
          var td = el('td', val === undefined ? 'matrix__blank' : val > 0 ? 'matrix__pos' : val < 0 ? 'matrix__neg' : null,
            val === undefined ? '' : signed(val));
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    s.appendChild(wrap);
    return s;
  }

  // ---------- P5.3 rule explorer -----------------------------------------

  function rulesFor(indId) {
    var out = [];
    data.variables.forEach(function (v) {
      v.options.forEach(function (o) {
        var val = data.matrix[v.id][o.id][indId];
        if (val) out.push({ variable: v, option: o, value: val, key: v.id + '/' + o.id + '/' + indId });
      });
    });
    return out;
  }

  function buildExplorer() {
    var s = section('rules', UI.explorerTitle);
    s.appendChild(el('p', null, UI.explorerIntro));
    var tablist = el('div', 'tabs');
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', UI.explorerTitle);
    s.appendChild(tablist);
    var tabs = [];
    var panels = [];
    data.indicators.forEach(function (ind, n) {
      var tab = el('button', 'tab', ind.name);
      tab.type = 'button';
      tab.id = 'tab-' + ind.id;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', 'panel-' + ind.id);
      tablist.appendChild(tab);
      tabs.push(tab);

      var panel = el('div', 'tabpanel');
      panel.id = 'panel-' + ind.id;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      panel.tabIndex = 0;
      panel.appendChild(el('h3', 'tabpanel__title', UI.rulesFor + ': ' + ind.fullName));
      panel.appendChild(el('p', 'tabpanel__def', ind.definition));
      var list = el('ul', 'rules');
      rulesFor(ind.id).forEach(function (r) {
        var li = el('li', 'rule');
        li.setAttribute('data-rule', r.key);
        var head = el('p', 'rule__if');
        head.appendChild(el('span', 'rule__kw', 'IF '));
        head.appendChild(document.createTextNode(r.variable.name + ' = ' + r.option.label + ' '));
        head.appendChild(el('span', 'rule__kw', 'THEN '));
        head.appendChild(el('strong', r.value > 0 ? 'rule__pos' : 'rule__neg', ind.name + ' ' + signed(r.value)));
        li.appendChild(head);
        li.appendChild(el('p', 'rule__because', UI.because + ': ' + r.variable.definition));
        var notes = data.matrix.notes.byCell[r.key] || data.matrix.notes.defaults;
        li.appendChild(notesList(notes));
        list.appendChild(li);
      });
      panel.appendChild(list);
      var xs = data.interactions.filter(function (x) { return x.points[ind.id] !== undefined; });
      if (xs.length) {
        panel.appendChild(el('p', 'tabpanel__also', UI.alsoMoved));
        var ul = el('ul', 'tabpanel__xs');
        xs.forEach(function (x) {
          var li = el('li');
          var a = el('a', null, x.label + ': ' + x.condition);
          a.href = '#interaction-' + x.id;
          li.appendChild(a);
          li.appendChild(document.createTextNode(' (' + ind.name + ' ' + (x.points[ind.id] === 0 ? '0' : signed(x.points[ind.id])) + ')'));
          ul.appendChild(li);
        });
        panel.appendChild(ul);
      }
      s.appendChild(panel);
      panels.push(panel);
    });

    function select(n, focus) {
      tabs.forEach(function (t, i) {
        var on = i === n;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      if (focus) tabs[n].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i, false); });
      t.addEventListener('keydown', function (e) {
        var k = e.key;
        var n = k === 'ArrowRight' ? (i + 1) % tabs.length
          : k === 'ArrowLeft' ? (i - 1 + tabs.length) % tabs.length
          : k === 'Home' ? 0 : k === 'End' ? tabs.length - 1 : -1;
        if (n >= 0) { e.preventDefault(); select(n, true); }
      });
    });
    select(0, false);
    return s;
  }

  // ---------- P5.4 interactions ------------------------------------------

  function para(parent, label, text, cls) {
    var p = el('p', cls || null);
    if (label) p.appendChild(el('strong', null, label + ': '));
    p.appendChild(document.createTextNode(text));
    parent.appendChild(p);
  }

  function buildInteractions() {
    var s = section('interactions', UI.interactionsTitle);
    s.appendChild(el('p', null, UI.interactionsIntro));
    data.interactions.forEach(function (x) {
      var art = el('article', 'ix');
      art.id = 'interaction-' + x.id;
      art.appendChild(el('h3', 'ix__title', x.label + ': ' + x.pair));
      para(art, 'IF', x.condition);
      para(art, UI.effect, pointsText(x.points), 'ix__effect');
      para(art, UI.rule, x.rule);
      para(art, UI.because, x.because);
      para(art, UI.note, x.note);
      if (x.sourceNote) art.appendChild(el('p', 'notice', x.sourceNote));
      para(art, UI.evidence, x.evidence || UI.noEvidence);

      var d = el('details', 'ix__more');
      d.appendChild(el('summary', null, UI.analysis + ': ' + x.analysis.condition));
      x.analysis.paragraphs.forEach(function (t) { d.appendChild(el('p', null, t)); });
      d.appendChild(el('h4', null, UI.why));
      x.analysis.whyItMatters.forEach(function (t) { d.appendChild(el('p', null, t)); });
      d.appendChild(el('h4', null, UI.tradeoff));
      d.appendChild(el('p', null, x.analysis.tradeoff));
      art.appendChild(d);
      art.appendChild(notesList(x));
      s.appendChild(art);
    });
    return s;
  }

  // ---------- P5.5 screening outcomes ------------------------------------

  function buildScreening() {
    var sc = data.screening;
    var s = section('screening', UI.screeningTitle);
    s.appendChild(el('p', null, sc.intro));
    var ol = el('ol', 'steps');
    sc.steps.forEach(function (st) {
      var li = el('li');
      li.appendChild(el('strong', null, st.name + ': '));
      li.appendChild(document.createTextNode(st.text));
      ol.appendChild(li);
    });
    s.appendChild(ol);

    var strict = data.variables.filter(function (v) { return v.id === 'strictness'; })[0];
    var wrap = el('div', 'table-scroll');
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', UI.thresholdsCaption);
    var table = el('table', 'outcomes');
    table.appendChild(el('caption', null, UI.thresholdsCaption));
    var hr = el('tr');
    [UI.outcomeCol, UI.conditionsCol].concat(strict.options.map(function (o) { return o.label; }), [UI.actionCol])
      .forEach(function (t) { var th = el('th', null, t); th.setAttribute('scope', 'col'); hr.appendChild(th); });
    var thead = el('thead');
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el('tbody');
    sc.outcomes.forEach(function (o) {
      var tr = el('tr');
      var th = el('th', null, o.name);
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      tr.appendChild(el('td', null, o.conditions));
      strict.options.forEach(function (opt) {
        var t = sc.thresholds[opt.id];
        var text = o.id === 'proceed' ? '≥ ' + t.proceed
          : o.id === 'review' ? t.reviewMin + '–' + (t.proceed - 1)
          : '< ' + t.reviewMin;
        tr.appendChild(el('td', 'outcomes__num', text));
      });
      tr.appendChild(el('td', null, o.action));
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    s.appendChild(wrap);

    s.appendChild(el('h3', 'model__h3', UI.profilesTitle));
    var ul = el('ul', 'profiles');
    data.applicants.forEach(function (a) {
      var li = el('li');
      li.appendChild(el('strong', null, a.name + ' (' + a.title + '): '));
      li.appendChild(document.createTextNode(sc.profileNotes[a.id]));
      ul.appendChild(li);
    });
    s.appendChild(ul);

    s.appendChild(el('h3', 'model__h3', UI.pendingTitle));
    s.appendChild(el('p', null, UI.pendingIntro));
    var pl = el('ul', 'pending-list');
    UI.pendingRules.forEach(function (p) {
      var li = el('li');
      li.appendChild(Sim.ui.pending(p[0]));
      li.appendChild(document.createTextNode(' ' + p[1]));
      pl.appendChild(li);
    });
    s.appendChild(pl);
    return s;
  }

  // ---------- P5.6 frameworks, assumptions, limitations ------------------

  function buildEthics() {
    var frag = document.createDocumentFragment();

    var f = section('frameworks', UI.frameworksTitle);
    f.appendChild(el('p', null, content.frameworks.intro));
    content.frameworks.items.forEach(function (it, n) {
      f.appendChild(el('h3', 'model__h3', (n + 1) + '. ' + it.title));
      it.paragraphs.forEach(function (t) { f.appendChild(el('p', null, t)); });
    });
    frag.appendChild(f);

    var a = section('assumptions', UI.assumptionsTitle);
    a.appendChild(el('p', null, content.assumptions.intro));
    var ol = el('ol', 'numbered');
    content.assumptions.items.forEach(function (t) { ol.appendChild(el('li', null, t)); });
    a.appendChild(ol);
    a.appendChild(el('p', null, content.assumptions.outro));
    frag.appendChild(a);

    var l = section('limitations', UI.limitationsTitle);
    l.appendChild(el('p', null, content.limitations.intro));
    var ol2 = el('ol', 'numbered');
    content.limitations.items.forEach(function (it) {
      var li = el('li');
      li.appendChild(el('strong', null, it.title + '. '));
      li.appendChild(document.createTextNode(it.text));
      ol2.appendChild(li);
    });
    l.appendChild(ol2);
    l.appendChild(el('p', null, content.limitations.outro));
    l.appendChild(el('h3', 'model__h3', UI.perspectivesTitle));
    var pp = el('p');
    pp.appendChild(textOrPending(content.perspectivesMissed));
    l.appendChild(pp);
    frag.appendChild(l);

    var c = section('conclusion', UI.conclusionTitle);
    content.conclusion.forEach(function (t) { c.appendChild(el('p', null, t)); });
    frag.appendChild(c);
    return frag;
  }

  var root = document.getElementById('model-root');
  root.appendChild(buildCalculation());
  root.appendChild(buildMatrix());
  root.appendChild(buildExplorer());
  root.appendChild(buildInteractions());
  root.appendChild(buildScreening());
  root.appendChild(buildEthics());

  // Scripts build the page after load, so jump to a #hash target now.
  if (location.hash) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
})();
