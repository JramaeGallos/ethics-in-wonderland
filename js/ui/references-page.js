/* About this Project page (P7.1-P7.3; renamed in P11.2, README D10). Builds the three
 * sections from Sim.data.siteContent. Load after js/data/site-content.js and
 * js/ui/layout.js. */
(function () {
  'use strict';

  var Sim = window.Sim;
  var content = Sim.data.siteContent;
  var L = content.referencesPage;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function isPending(value) {
    return !!value && typeof value === 'object' && value.status === 'pending';
  }

  function section(id, title, intro) {
    var s = el('section', 'refs__section');
    s.id = id;
    s.setAttribute('aria-labelledby', id + '-title');
    var h = el('h2', null, title);
    h.id = id + '-title';
    s.appendChild(h);
    if (intro) s.appendChild(el('p', 'refs__intro', intro));
    return s;
  }

  /* Appends text to parent, turning *…* into <em> (site-content.js marks the
     parts the spec sets in italics that way). */
  function appendMarked(parent, text) {
    String(text).split('*').forEach(function (part, i) {
      if (!part) return;
      parent.appendChild(i % 2 ? el('em', null, part) : document.createTextNode(part));
    });
  }

  /* Plain text, or a list of paragraphs, once a pending value is filled. */
  function appendFilled(parent, value) {
    (Array.isArray(value) ? value : [value]).forEach(function (para) {
      parent.appendChild(el('p', null, para));
    });
  }

  // P7.1
  function buildReferences() {
    var s = section('references', L.referencesTitle); // no intro (README D47)
    var list = el('ol', 'refs__list');
    content.references.forEach(function (ref) {
      var li = el('li');
      appendMarked(li, ref.text);
      if (ref.url) {
        // README D24: a short "Link ↗"; the full URL shows on hover (title),
        // is read by screen readers, and is printed (see site.css @media print).
        li.appendChild(document.createTextNode(' '));
        var a = el('a', 'ref-link');
        a.href = ref.url;
        a.rel = 'noopener';
        a.title = ref.url;
        a.appendChild(el('span', 'ref-link__label', L.linkLabel + ' ↗'));
        a.appendChild(el('span', 'ref-link__url', ref.url));
        li.appendChild(a);
      }
      if (ref.flag === 'bracket') {
        li.appendChild(document.createTextNode(' '));
        li.appendChild(el('span', 'flag', L.bracketFlag));
      }
      list.appendChild(li);
    });
    s.appendChild(list);
    return s;
  }

  // P7.2
  function buildAiUse() {
    var s = section('ai-use', L.aiUseTitle); // no intro (README D46)
    if (isPending(content.aiUse)) {
      var p = el('p');
      p.appendChild(Sim.ui.pending(content.aiUse.ref));
      s.appendChild(p);
    } else {
      appendFilled(s, content.aiUse);
    }
    return s;
  }

  // P7.3 (two columns since P11.7, README D24; P12.5, D29): Member |
  // Contribution, where Contribution is the role and what the member does.
  function buildContributions() {
    var s = section('contributions', L.contributionsTitle); // no intro (README D46)
    var wrap = el('div', 'table-scroll');
    var table = el('table', 'contrib');
    var thead = el('thead');
    var head = el('tr');
    ['member', 'contribution'].forEach(function (key) {
      var th = el('th', null, L.columns[key]);
      th.scope = 'col';
      head.appendChild(th);
    });
    thead.appendChild(head);
    table.appendChild(thead);

    var tbody = el('tbody');
    content.team.forEach(function (person) {
      var tr = el('tr');
      var name = el('th', null, person.member);
      name.scope = 'row';
      tr.appendChild(name);
      var cell = el('td');
      cell.appendChild(el('strong', null, person.role));
      cell.appendChild(el('p', 'contrib__text', person.contribution));
      tr.appendChild(cell);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    s.appendChild(wrap);

    if (isPending(content.members)) {
      var names = el('p', 'refs__intro');
      names.appendChild(document.createTextNode('Full names: '));
      names.appendChild(Sim.ui.pending(content.members.ref));
      s.appendChild(names);
    }
    return s;
  }

  var root = document.getElementById('refs-root');
  if (!root) return;
  // README D24: references on the left; AI use and Who did what on the right.
  root.className = 'refs__layout';
  var main = el('div', 'refs__main');
  main.appendChild(buildReferences());
  var side = el('div', 'refs__side');
  side.appendChild(buildAiUse());
  side.appendChild(buildContributions());
  root.appendChild(main);
  root.appendChild(side);
})();
