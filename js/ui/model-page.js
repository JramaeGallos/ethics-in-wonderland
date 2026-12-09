/* How the Model Works page (P5). Everything is generated from Sim.data and
 * Sim.engine, so the page always matches the simulator.
 */
(function () {
  'use strict';

  var Sim = window.Sim;
  var data = Sim.data;
  var engine = Sim.engine;
  var content = data.siteContent;

  // Page wording. The calculation steps restate README 3.1–3.5 and F4.
  var UI = {
    calcTitle: 'The indicator calculation',
    calcIntro:
      'Each of the 7 indicators gets a score from your 8 decisions. All scores and points are ' +
      'hypothetical values set by the group to illustrate trade-offs.',
    calcSteps: [
      'Every indicator starts at a baseline of 50.',
      'Each selected option adds its points from the scoring matrix below. A blank cell adds 0.',
      'The points of every active interaction are added together, then applied once.',
      'Scores stay on a 0–100 scale: a total below 0 is shown as 0, and a total above 100 is shown as 100.'
    ],
    exampleTitle: 'Worked example',
    // The default settings (README D7) with strictness changed to Strict.
    exampleChange: { strictness: 'strict' },
    exampleIndicator: 'fairness',
    exampleIntro: 'The default settings, with Screening strictness changed to Strict. Computed live by the simulator’s engine.',
    start: 'Start',
    interactionRow: 'Interaction',
    clampRow: 'Keep within 0–100',
    clampLow: 'raised to 0',
    clampHigh: 'lowered to 100',
    clampNone: 'not needed',
    allScores: 'All seven scores for these settings:',
    tryIt: 'Try other settings in the Simulator',

    matrixTitle: 'Scoring matrix: which option moves which indicator',
    matrixIntro: 'Points each option adds. A blank cell adds 0.', // README D30
    matrixScroll: 'Scoring matrix (scrolls sideways)',
    optionCol: 'Decision / option',
    // Grouped notes (README D31): one weight method. README D53: ethical
    // justification and course concepts per decision, from the updated document.
    weightsSetTitle: 'How the weights were set',
    conceptsTitle: 'Ethical justification and course concepts',
    conceptsCol: 'Course concepts applied',
    versus: ' vs. ', // README D56: shown as a two-way arrow, read as "vs."
    scaleLabel: 'Scale from −25 to +25',
    conceptsBefore: 'How these principles shape the model is set out in ',
    conceptsAfter: '.',

    explorerTitle: 'Rule explorer',
    explorerIntro: 'Pick an indicator to see every option that moves it.',
    rulesFor: 'Rules that change',
    because: 'Because',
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
    thresholdsCaption: 'Screening outcomes and thresholds', // README D45: no § refs in titles
    outcomeCol: 'Outcome',
    conditionsCol: 'Conditions',
    actionCol: 'System action',
    profilesTitle: 'Profile-specific logic',
    weightsCaption: 'Criteria emphasis weights',
    weightsCol: 'Criteria emphasis',
    domains: { qualification: 'Qualifications', experience: 'Experience', competency: 'Competencies' },
    weightsNote: 'Screening score = the weighted sum of the applicant’s evidence ratings (out of 100), kept to two decimals.',
    examplesTitle: 'Worked examples, recomputed live',
    examplesCaption: 'Worked examples: the tab’s result next to the simulator’s',
    exApplicant: 'Applicant',
    exSettings: 'Settings',
    exTab: 'Tab: score and result',
    exSim: 'Simulator: score and result',
    exOther: 'Other settings are the defaults.',

    frameworksTitle: 'Ethical frameworks',
    assumptionsTitle: 'Model assumptions',
    limitationsTitle: 'Model limitations',
    conclusionTitle: 'Conclusion',
    // Top tabs (P11.6, README D22): label + the sections each tab holds.
    pageTabsLabel: 'How the Model Works sections',
    pageTabs: [
      { id: 'calc', label: 'Calculation', sections: ['calculation'] },
      { id: 'matrix', label: 'Matrix and rules', sections: ['matrix', 'rules'] },
      { id: 'interactions', label: 'Interactions', sections: ['interactions'] },
      { id: 'screening', label: 'Screening', sections: ['screening'] },
      { id: 'ethics', label: 'Ethics and limits', sections: ['frameworks', 'assumptions', 'limitations', 'conclusion'] }
    ]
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

  /* README D32, D43: an interaction shows a rule-specific assumption only
     where one is set; its weight is explained on Matrix and rules. */
  function notesList(assumption) {
    var dl = el('dl', 'notes');
    dl.appendChild(el('dt', null, UI.assumption));
    var dd = el('dd');
    dd.appendChild(textOrPending(assumption));
    dl.appendChild(dd);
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
    var rawV = r.raw[ind.id];
    row(UI.clampRow, rawV < engine.MIN ? UI.clampLow : rawV > engine.MAX ? UI.clampHigh : UI.clampNone, 'calc__zero');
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

    // README D31: one explanation of the weights. D41: course concepts point to
    // the Ethical frameworks section (the link opens its tab via followHash).
    var notes = data.matrix.notes;
    var wh = el('h3', 'model__h3', UI.weightsSetTitle);
    wh.id = 'weights-set';
    s.appendChild(wh);
    buildWeightMethod(s, notes.weightMethod);
    s.appendChild(el('h3', 'model__h3', UI.conceptsTitle));
    // README D56: one card per decision (number, name, justification, concept tags).
    var dl = el('ol', 'dcards');
    data.variables.forEach(function (v, n) {
      var e = data.explanations.variables[v.id];
      var li = el('li', 'dcard');
      li.appendChild(el('span', 'dcard__num', twoDigits(n + 1)));
      li.appendChild(el('h4', 'dcard__name', v.name));
      li.appendChild(el('p', 'dcard__text', e.justification));
      var foot = el('div', 'dcard__foot');
      foot.appendChild(el('p', 'dcard__label', UI.conceptsCol));
      var tags = el('ul', 'tags');
      e.concepts.forEach(function (c) { tags.appendChild(el('li', 'tag', c)); });
      foot.appendChild(tags);
      li.appendChild(foot);
      dl.appendChild(li);
    });
    s.appendChild(dl);
    var cp = el('p');
    cp.appendChild(document.createTextNode(UI.conceptsBefore));
    var link = el('a', null, UI.frameworksTitle);
    link.href = '#frameworks';
    cp.appendChild(link);
    cp.appendChild(document.createTextNode(UI.conceptsAfter));
    s.appendChild(cp);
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
        // README D32: a rule-specific assumption only where the team wrote one.
        var assumption = data.matrix.notes.assumptionByCell[r.key];
        if (assumption) para(li, UI.assumption, assumption, 'rule__assumption');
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

  /* README D50: How the weights were set, as a subheading per section, its
     intro line and a list whose lead labels are bold. A pending note (if the
     value is ever set back to pending) still shows the pending box. */
  function twoDigits(n) { return (n < 10 ? '0' : '') + n; }

  // Text with signed point values (+20, −25) tinted green or red (README D56).
  // The words are unchanged; only the numbers get a span.
  function withPoints(parent, text) {
    var re = /([+−])(\d+)/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      parent.appendChild(el('span', m[1] === '+' ? 'wpts wpts--up' : 'wpts wpts--down', m[0]));
      last = re.lastIndex;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
    return parent;
  }

  // "A vs. B" shown as "A <-> B"; screen readers still read "vs.".
  function versusHeading(label) {
    var h = el('h5', 'wcard__vs');
    var parts = label.split(UI.versus);
    if (parts.length !== 2) { h.textContent = label; return h; }
    h.appendChild(document.createTextNode(parts[0]));
    var arrow = el('span', 'wcard__arrow', '↔');
    arrow.setAttribute('aria-hidden', 'true');
    h.appendChild(arrow);
    h.appendChild(el('span', 'visually-hidden', UI.versus));
    h.appendChild(document.createTextNode(parts[1]));
    return h;
  }

  // The −25 to +25 bar (decorative; the band explanations below carry the text).
  function magnitudeScale(items) {
    var wrap = el('div', 'wscale');
    wrap.setAttribute('aria-hidden', 'true');
    var bar = el('div', 'wscale__bar');
    // Band names from each label's brackets: "(Primary/Structural Impacts)" -> "Primary".
    function name(it) { var m = it.label.match(/\(([^/)]+)/); return m ? m[1] : it.label; }
    var anchor = name(items[0]), secondary = name(items[1]), primary = name(items[2]);
    [['primary down', primary], ['secondary', secondary], ['anchor', anchor], ['secondary', secondary], ['primary up', primary]]
      .forEach(function (seg) { bar.appendChild(el('span', 'wscale__seg wscale__seg--' + seg[0].split(' ').join(' wscale__seg--'), seg[1])); });
    wrap.appendChild(bar);
    var ticks = el('div', 'wscale__ticks');
    [-25, -15, -5, 0, 5, 15, 25].forEach(function (v) {
      var t = el('span', 'wscale__tick', v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '0');
      t.style.left = ((v + 25) * 2) + '%';
      ticks.appendChild(t);
    });
    wrap.appendChild(ticks);
    return wrap;
  }

  // README D25/D50, layout D56: numbered parts; trade-off cards; magnitude scale.
  function buildWeightMethod(parent, wm) {
    if (engine.isPending(wm)) {
      var pp = el('p');
      pp.appendChild(Sim.ui.pending(wm.ref));
      parent.appendChild(pp);
      return;
    }
    wm.sections.forEach(function (sec, n) {
      var part = el('div', 'wpart');
      var head = el('h4', 'wpart__head');
      var m = sec.title.match(/^(\d+)\.\s*(.*)$/);
      var num = el('span', 'wpart__num', twoDigits(m ? +m[1] : n + 1));
      head.appendChild(num);
      head.appendChild(el('span', 'visually-hidden', '. '));
      head.appendChild(document.createTextNode(m ? m[2] : sec.title));
      part.appendChild(head);
      if (sec.intro) part.appendChild(el('p', 'wpart__intro', sec.intro));
      var isScale = sec.items.length === 3 && sec.items.every(function (it) { return /^(0|±)/.test(it.label); });
      if (isScale) part.appendChild(magnitudeScale(sec.items));
      var list = el('ul', isScale ? 'wbands' : 'wcards');
      sec.items.forEach(function (it, k) {
        var li = el('li', isScale ? 'wband wband--' + ['anchor', 'secondary', 'primary'][k] : 'wcard');
        if (isScale) li.appendChild(el('h5', 'wband__label', it.label));
        else li.appendChild(versusHeading(it.label));
        li.appendChild(withPoints(el('p', isScale ? 'wband__text' : 'wcard__text'), it.text));
        list.appendChild(li);
      });
      part.appendChild(list);
      parent.appendChild(part);
    });
  }

  function para(parent, label, text, cls) {
    var p = el('p', cls || null);
    if (label) p.appendChild(el('strong', null, label + ': '));
    p.appendChild(document.createTextNode(text));
    parent.appendChild(p);
  }

  function buildInteractions() {
    var s = section('interactions', UI.interactionsTitle);
    s.appendChild(el('p', null, UI.interactionsIntro));
    // README D50: no pointer to How the weights were set (matrix weights only).
    data.interactions.forEach(function (x) {
      var art = el('article', 'ix');
      art.id = 'interaction-' + x.id;
      art.appendChild(el('h3', 'ix__title', x.label + ': ' + x.pair));
      para(art, 'IF', x.condition);
      para(art, UI.effect, pointsText(x.points), 'ix__effect');
      para(art, UI.rule, x.rule);
      para(art, UI.because, x.because);
      para(art, UI.note, x.note);
      para(art, UI.evidence, x.evidence || UI.noEvidence);
      para(art, UI.conceptsCol, x.concepts.join(', ')); // README D53

      var d = el('details', 'ix__more');
      d.appendChild(el('summary', null, UI.analysis + ': ' + x.analysis.condition));
      x.analysis.paragraphs.forEach(function (t) { d.appendChild(el('p', null, t)); });
      d.appendChild(el('h4', null, UI.why));
      x.analysis.whyItMatters.forEach(function (t) { d.appendChild(el('p', null, t)); });
      d.appendChild(el('h4', null, UI.tradeoff));
      d.appendChild(el('p', null, x.analysis.tradeoff));
      art.appendChild(d);
      if (x.assumption) art.appendChild(notesList(x.assumption));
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
          : o.id === 'review' ? t.reviewMin + '–' + (t.proceed - 0.1).toFixed(1)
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

    s.appendChild(buildWeights(sc));

    s.appendChild(el('h3', 'model__h3', UI.examplesTitle));
    s.appendChild(buildExamples(sc));
    return s;
  }

  function tableShell(caption) {
    var wrap = el('div', 'table-scroll');
    wrap.tabIndex = 0;
    wrap.setAttribute('role', 'region');
    wrap.setAttribute('aria-label', caption);
    var table = el('table', 'outcomes');
    table.appendChild(el('caption', null, caption));
    wrap.appendChild(table);
    return { wrap: wrap, table: table };
  }

  function headRow(table, labels) {
    var thead = el('thead');
    var tr = el('tr');
    labels.forEach(function (l) { var th = el('th', null, l); th.setAttribute('scope', 'col'); tr.appendChild(th); });
    thead.appendChild(tr);
    table.appendChild(thead);
  }

  function buildWeights(sc) {
    var crit = data.variables.filter(function (v) { return v.id === 'criteria'; })[0];
    var keys = Object.keys(UI.domains);
    var t = tableShell(UI.weightsCaption);
    headRow(t.table, [UI.weightsCol].concat(keys.map(function (k) { return UI.domains[k]; })));
    var tbody = el('tbody');
    crit.options.forEach(function (o) {
      var tr = el('tr');
      var th = el('th', null, o.label);
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      keys.forEach(function (k) { tr.appendChild(el('td', 'outcomes__num', Math.round(sc.weights[o.id][k] * 100) + '%')); });
      tbody.appendChild(tr);
    });
    t.table.appendChild(tbody);
    var frag = document.createDocumentFragment();
    frag.appendChild(t.wrap);
    frag.appendChild(el('p', null, UI.weightsNote));
    return frag;
  }

  function buildExamples(sc) {
    var t = tableShell(UI.examplesCaption);
    headRow(t.table, [UI.exApplicant, UI.exSettings, UI.exTab, UI.exSim]);
    var tbody = el('tbody');
    var outcomeName = function (id) { return sc.outcomes.filter(function (o) { return o.id === id; })[0].name; };
    sc.examples.forEach(function (x) {
      var sel = engine.defaultSelection();
      Object.keys(x.settings).forEach(function (k) { sel[k] = x.settings[k]; });
      var r = engine.computeScreening(sel, x.applicant);
      var tr = el('tr');
      var th = el('th', null, x.applicant);
      th.setAttribute('scope', 'row');
      tr.appendChild(th);
      tr.appendChild(el('td', null, Object.keys(x.settings).map(function (k) {
        var v = data.variables.filter(function (vv) { return vv.id === k; })[0];
        return optionLabel(v, x.settings[k]);
      }).join(' + ')));
      tr.appendChild(el('td', null, x.score + ' · ' + outcomeName(x.outcome)));
      tr.appendChild(el('td', null, r.status === 'ok' ? r.score + ' · ' + r.outcome.name : 'Pending'));
      tbody.appendChild(tr);
    });
    t.table.appendChild(tbody);
    var frag = document.createDocumentFragment();
    frag.appendChild(t.wrap);
    frag.appendChild(el('p', null, UI.exOther));
    return frag;
  }

  // ---------- P5.6 frameworks, assumptions, limitations ------------------

  function buildEthics() {
    var frag = document.createDocumentFragment();

    var f = section('frameworks', UI.frameworksTitle);
    f.appendChild(el('p', null, content.frameworks.intro));
    var fgrid = el('div', 'card-grid');
    content.frameworks.items.forEach(function (it, n) {
      var card = el('div', 'num-card');
      card.appendChild(el('h3', 'num-card__title', (n + 1) + '. ' + it.title));
      it.paragraphs.forEach(function (t) { card.appendChild(el('p', null, t)); });
      fgrid.appendChild(card);
    });
    f.appendChild(fgrid);
    frag.appendChild(f);

    var a = section('assumptions', UI.assumptionsTitle);
    a.appendChild(el('p', null, content.assumptions.intro));
    var ol = el('ol', 'card-grid card-grid--numbered');
    content.assumptions.items.forEach(function (t) { ol.appendChild(el('li', null, t)); });
    a.appendChild(ol);
    a.appendChild(el('p', null, content.assumptions.outro));
    frag.appendChild(a);

    var l = section('limitations', UI.limitationsTitle);
    l.appendChild(el('p', null, content.limitations.intro));
    var ol2 = el('ol', 'card-grid card-grid--numbered');
    content.limitations.items.forEach(function (it) {
      var li = el('li');
      li.appendChild(el('strong', null, it.title + '. '));
      li.appendChild(document.createTextNode(it.text));
      ol2.appendChild(li);
    });
    l.appendChild(ol2);
    l.appendChild(el('p', null, content.limitations.outro));
    // README D48: no separate "whose perspectives" section; the limitations cover it.
    frag.appendChild(l);

    var c = section('conclusion', UI.conclusionTitle);
    content.conclusion.forEach(function (t) { c.appendChild(el('p', null, t)); });
    frag.appendChild(c);
    return frag;
  }

  var root = document.getElementById('model-root');
  var built = document.createDocumentFragment();
  built.appendChild(buildCalculation());
  built.appendChild(buildMatrix());
  built.appendChild(buildExplorer());
  built.appendChild(buildInteractions());
  built.appendChild(buildScreening());
  built.appendChild(buildEthics());

  // ---------- P11.6 top tabs (README D22) ---------------------------------
  // The sections are moved into five tab panels, one shown at a time. The
  // open tab follows the URL hash, so links such as #interaction-2 (from the
  // simulator or the rule explorer) open the right tab and scroll to it.

  var tablist = el('div', 'page-tabs');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', UI.pageTabsLabel);
  root.appendChild(tablist);
  var pageTabs = [];
  var pagePanels = [];
  UI.pageTabs.forEach(function (t) {
    var tab = el('button', 'page-tab', t.label);
    tab.type = 'button';
    tab.id = 'page-tab-' + t.id;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'page-panel-' + t.id);
    tablist.appendChild(tab);
    var panel = el('div', 'page-panel');
    panel.id = 'page-panel-' + t.id;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    t.sections.forEach(function (id) { panel.appendChild(built.querySelector('#' + id)); });
    root.appendChild(panel);
    pageTabs.push(tab);
    pagePanels.push(panel);
  });

  function openTab(n, focus) {
    pageTabs.forEach(function (t, i) {
      var on = i === n;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      pagePanels[i].hidden = !on;
    });
    if (focus) pageTabs[n].focus();
  }

  pageTabs.forEach(function (t, i) {
    t.addEventListener('click', function () {
      openTab(i, false);
      history.replaceState(null, '', '#' + UI.pageTabs[i].sections[0]);
    });
    t.addEventListener('keydown', function (e) {
      var k = e.key;
      var n = k === 'ArrowRight' ? (i + 1) % pageTabs.length
        : k === 'ArrowLeft' ? (i - 1 + pageTabs.length) % pageTabs.length
        : k === 'Home' ? 0 : k === 'End' ? pageTabs.length - 1 : -1;
      if (n >= 0) {
        e.preventDefault();
        openTab(n, true);
        history.replaceState(null, '', '#' + UI.pageTabs[n].sections[0]);
      }
    });
  });

  // Open the tab holding the hash target (default: the first tab) and,
  // unless the hash names a whole tab's first section, scroll to it.
  function followHash() {
    var id = location.hash.slice(1);
    var target = id ? document.getElementById(id) : null;
    var n = 0;
    pagePanels.forEach(function (p, i) { if (target && p.contains(target)) n = i; });
    openTab(n, false);
    if (target && UI.pageTabs[n].sections[0] !== id) target.scrollIntoView();
  }
  window.addEventListener('hashchange', followHash);
  followHash();
})();
