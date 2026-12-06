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

  // P6.1 Hero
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
    var media = el('div', 'hero__media');
    media.appendChild(buildVideo());
    hero.appendChild(media);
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

  // P6.2 Scenario content
  function buildSections() {
    var frag = document.createDocumentFragment();

    var scenario = section('scenario', L.scenarioTitle);
    home.scenario.forEach(function (para) { scenario.appendChild(el('p', null, para)); });
    frag.appendChild(scenario);

    var why = section('why', L.whyTitle);
    var whyList = el('ul', 'home__list');
    home.whyItMatters.forEach(function (item) {
      var li = el('li');
      li.appendChild(el('strong', null, item.lead));
      li.appendChild(document.createTextNode(' ' + item.text));
      whyList.appendChild(li);
    });
    why.appendChild(whyList);
    frag.appendChild(why);

    var who = section('stakeholders', L.stakeholdersTitle);
    var whoList = el('ul', 'home__list');
    home.stakeholders.forEach(function (text) { whoList.appendChild(el('li', null, text)); });
    who.appendChild(whoList);
    frag.appendChild(who);

    var how = section('how-to-use', L.howToUseTitle);
    how.appendChild(el('p', null, home.howToUse));
    frag.appendChild(how);

    var facts = section('facts', L.factsTitle);
    var factList = el('ol', 'home__list facts');
    home.facts.forEach(function (fact) {
      var li = el('li', null, fact.text);
      if (fact.verify) {
        li.appendChild(document.createTextNode(' '));
        li.appendChild(el('span', 'flag', L.verifyFlag));
      }
      factList.appendChild(li);
    });
    facts.appendChild(factList);
    frag.appendChild(facts);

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

  Sim.home = { youTubeId: youTubeId };
  build();
})();
