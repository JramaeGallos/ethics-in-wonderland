/* Home page (P6.1-P6.4). Builds the hero, video slot, Decide / Calculate /
 * Reflect strip and the scenario sections from Sim.data.siteContent.
 * Load after js/data/site-content.js and js/ui/layout.js. */
(function () {
  'use strict';

  var Sim = window.Sim;
  var content = Sim.data.siteContent;
  var home = content.home;
  var L = home.labels;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function isPending(value) {
    return !!value && typeof value === 'object' && value.status === 'pending';
  }

  function section(id, title) {
    var s = el('section', 'home__section');
    s.id = id;
    s.setAttribute('aria-labelledby', id + '-title');
    var h = el('h2', null, title);
    h.id = id + '-title';
    s.appendChild(h);
    return s;
  }

  /* P6.3: returns the 11-character YouTube video id from a watch, share,
     embed or shorts link, or null when the link is not one of these. */
  function youTubeId(url) {
    var m = String(url).match(
      /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return m ? m[1] : null;
  }

  function buildVideo() {
    var frame = el('div', 'video');
    var video = content.video;
    var id = isPending(video) ? null : youTubeId(video);
    if (id) {
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + id;
      iframe.title = L.videoTitle + ': ' + document.title;
      iframe.loading = 'lazy';
      iframe.allow = 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      frame.appendChild(iframe);
    } else {
      frame.classList.add('video--placeholder');
      frame.setAttribute('role', 'img');
      frame.setAttribute('aria-label', L.videoTitle + ' placeholder');
      frame.innerHTML =
        '<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
        '<circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" stroke-width="3"/>' +
        '<path d="M26 20l20 12-20 12z" fill="currentColor"/></svg>';
      frame.appendChild(Sim.ui.pending(isPending(video) ? video.ref : 'YouTube link'));
    }
    return frame;
  }

  // P6.1 Hero (the video moved to the bottom of the page in P11.7, D24)
  function buildHero(h1) {
    var hero = el('section', 'hero');
    hero.setAttribute('aria-labelledby', 'home-title');
    var text = el('div', 'hero__text');
    h1.id = 'home-title';
    text.appendChild(h1);

    var group = el('p', 'hero__group');
    group.appendChild(el('strong', null, content.groupName));
    text.appendChild(group);

    var members = el('p', 'hero__members');
    members.appendChild(el('span', 'hero__label', L.membersLabel + ': '));
    if (isPending(content.members)) {
      members.appendChild(Sim.ui.pending(content.members.ref));
    } else {
      members.appendChild(document.createTextNode(content.members.join(' · ')));
    }
    text.appendChild(members);

    var cta = el('a', 'btn btn--solid hero__cta', L.openSimulator);
    cta.href = 'simulator.html';
    var p = el('p');
    p.appendChild(cta);
    text.appendChild(p);

    hero.appendChild(text);
    return hero;
  }

  // P6.4 Decide / Calculate / Reflect
  function buildStrip() {
    var list = el('ol', 'strip');
    home.strip.forEach(function (step) {
      var li = el('li', 'strip__step');
      li.appendChild(el('span', 'strip__numeral', step.numeral));
      li.appendChild(el('strong', 'strip__title', step.title));
      li.appendChild(el('span', 'strip__text', step.text));
      list.appendChild(li);
    });
    return list;
  }

  /* Splits a fact at "Source:" / "Sources:" into [fact, source]. A fact with
     its sources written inline has no split, and fills both columns. */
  function splitFact(text) {
    var m = String(text).match(/^(.*?)\s*(Sources?:\s*.*)$/);
    return m ? [m[1], m[2].replace(/^Sources?:\s*/, '')] : [text, null];
  }

  // P6.2 Scenario content, laid out per README D24 (P11.7)
  function buildSections() {
    var frag = document.createDocumentFragment();

    var scenario = section('scenario', L.scenarioTitle);
    var cols = el('div', 'home__cols');
    home.scenario.forEach(function (para) { cols.appendChild(el('p', null, para)); });
    scenario.appendChild(cols);
    frag.appendChild(scenario);

    var why = section('why', L.whyTitle);
    var whyList = el('ul', 'why-grid');
    home.whyItMatters.forEach(function (item) {
      var li = el('li', 'why-card');
      li.appendChild(el('strong', 'why-card__lead', item.lead));
      li.appendChild(el('span', 'why-card__text', item.text));
      whyList.appendChild(li);
    });
    why.appendChild(whyList);
    frag.appendChild(why);

    var who = section('stakeholders', L.stakeholdersTitle);
    var whoList = el('ul', 'stake-grid');
    home.stakeholders.forEach(function (text) { whoList.appendChild(el('li', 'stake-card', text)); });
    who.appendChild(whoList);
    frag.appendChild(who);

    var how = section('how-to-use', L.howToUseTitle);
    // README D25: numbered steps, and the closing sentences as a note.
    var steps = el('ol', 'how-steps');
    home.howToUse.steps.forEach(function (t) { steps.appendChild(el('li', null, t)); });
    how.appendChild(steps);
    how.appendChild(el('p', 'how-note', home.howToUse.note.join(' ')));
    frag.appendChild(how);

    var facts = section('facts', L.factsTitle);
    var wrap = el('div', 'table-scroll');
    var table = el('table', 'facts-table');
    var thead = el('thead');
    var hr = el('tr');
    [L.factColumn, L.sourceColumn].forEach(function (t) {
      var th = el('th', null, t);
      th.scope = 'col';
      hr.appendChild(th);
    });
    thead.appendChild(hr);
    table.appendChild(thead);
    var tbody = el('tbody');
    home.facts.forEach(function (fact) {
      var parts = splitFact(fact.text);
      var tr = el('tr');
      var f = el('td', 'facts-table__fact', parts[0]);
      if (parts[1] == null) f.colSpan = 2;
      f.setAttribute('data-label', L.factColumn);
      tr.appendChild(f);
      if (parts[1] != null) {
        var src = el('td', 'facts-table__source', parts[1]);
        src.setAttribute('data-label', L.sourceColumn);
        tr.appendChild(src);
      }
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    facts.appendChild(wrap);
    frag.appendChild(facts);

    var video = section('video', L.videoTitle);
    video.appendChild(buildVideo());
    frag.appendChild(video);

    return frag;
  }

  function build() {
    var root = document.getElementById('home-root');
    var h1 = document.querySelector('main h1');
    if (!root || !h1) return;
    root.appendChild(buildHero(h1));
    root.appendChild(buildStrip());
    root.appendChild(buildSections());
  }

  Sim.home = { youTubeId: youTubeId, splitFact: splitFact };
  build();
})();
