/* Shared page shell (P1.3, P1.4, P1.6).
 *
 * Load at the end of <body>, after js/ui/theme.js has run in <head>:
 *   <body data-page="home"> … <main id="main" class="page">…</main>
 *   <script src="js/ui/layout.js"></script>
 *
 * data-page is one of: home, simulator, model, references.
 * Adds the skip link and header (site name, nav, theme toggle) before <main>
 * and the footer after <main>. The disclaimer is in the footer on every page
 * (README D12); the Simulator's top banner was removed in P12.3 (D27).
 */
(function () {
  'use strict';

  var Sim = (window.Sim = window.Sim || {});
  Sim.ui = Sim.ui || {};

  var SHELL = {
    siteName: 'An Ethical Simulator for AI-Assisted Teacher Recruitment', // README D9
    groupName: 'Ethics in Wonderland', // README D11
    namesRef: 'README D11', // shown only if site-content.js has no names yet
    nav: [ // README D10
      { page: 'home', href: 'index.html', label: 'Home' },
      { page: 'simulator', href: 'simulator.html', label: 'Simulator' },
      { page: 'model', href: 'model.html', label: 'How the Model Works' },
      { page: 'references', href: 'references.html', label: 'About this Project' }
    ],
    // README D12
    disclaimer:
      'Hypothetical simulator. Not DepEd’s actual recruitment system and not an official ' +
      'eligibility decision. All scores are hypothetical values set by the group to illustrate trade-offs.'
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  /* P1.6: the placeholder for an undecided value.
     ref is a README reference ('README 5.1') or a list of them, such as the
     `missing` list the engine returns. Returns an element to insert. */
  function pending(ref) {
    var refs = Array.isArray(ref) ? ref : [ref];
    var box = el('span', 'pending', 'Pending: ' + refs.join(', '));
    box.setAttribute('role', 'note');
    return box;
  }
  Sim.ui.pending = pending;

  function buildHeader(page) {
    var header = el('header', 'site-header');

    var brand = el('a', 'site-header__brand', SHELL.siteName);
    brand.href = 'index.html';

    var nav = el('nav', 'site-nav');
    nav.setAttribute('aria-label', 'Main');
    var list = el('ul', 'site-nav__list');
    SHELL.nav.forEach(function (item) {
      var li = el('li');
      var a = el('a', 'site-nav__link', item.label);
      a.href = item.href;
      if (item.page === page) a.setAttribute('aria-current', 'page');
      li.appendChild(a);
      list.appendChild(li);
    });
    nav.appendChild(list);

    header.appendChild(brand);
    if (Sim.theme && Sim.theme.button) header.appendChild(Sim.theme.button());
    header.appendChild(nav);
    return header;
  }

  function buildFooter() {
    var footer = el('footer', 'site-footer');
    var inner = el('div', 'site-footer__inner');
    var group = el('p', 'site-footer__group');
    group.appendChild(el('strong', null, SHELL.groupName));
    group.appendChild(document.createTextNode(' · '));
    // The 5 full names come from js/data/site-content.js (README D11).
    var c = Sim.data && Sim.data.siteContent;
    var names = c && c.members;
    if (Array.isArray(names)) {
      group.appendChild(document.createTextNode(names.join(' · ')));
    } else {
      group.appendChild(pending(names && names.ref ? names.ref : SHELL.namesRef));
    }
    inner.appendChild(group);
    inner.appendChild(el('p', 'site-footer__note', SHELL.disclaimer));
    footer.appendChild(inner);
    return footer;
  }

  /* README D49: the header is sticky (site.css). Below 768px only the nav
     row stays pinned: --header-top pulls the header up by the height above
     the nav. --header-pin is the height left in view, used for in-page
     link offsets and the Simulator's sticky side panel. */
  function pinHeader(header) {
    var rootStyle = document.documentElement.style;
    var wide = window.matchMedia('(min-width: 768px)');
    function measure() {
      var nav = header.querySelector('.site-nav');
      var above = wide.matches || !nav ? 0 : nav.offsetTop;
      rootStyle.setProperty('--header-top', (-above) + 'px');
      rootStyle.setProperty('--header-pin', (header.offsetHeight - above) + 'px');
    }
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure); // after the web fonts settle
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }

  function render() {
    var body = document.body;
    var page = body.getAttribute('data-page');
    var main = document.getElementById('main');

    var skip = el('a', 'skip-link', 'Skip to content');
    skip.href = '#main';

    var header = buildHeader(page);
    body.insertBefore(header, body.firstChild);
    body.insertBefore(skip, body.firstChild);
    pinHeader(header);


    if (main && main.nextSibling) body.insertBefore(buildFooter(), main.nextSibling);
    else body.appendChild(buildFooter());
  }

  render();
})();
