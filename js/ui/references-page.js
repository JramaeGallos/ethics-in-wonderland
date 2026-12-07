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
    var s = section('references', L.referencesTitle, L.referencesIntro);
    var list = el('ol', 'refs__list');
    content.references.forEach(function (ref) {
      var li = el('li');
      appendMarked(li, ref.text);
      if (ref.url) {
        li.appendChild(document.createTextNode(' '));
        var a = el('a', null, ref.url);
        a.href = ref.url;
        a.rel = 'noopener';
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
    var s = section('ai-use', L.aiUseTitle, L.aiUseIntro);
    if (isPending(content.aiUse)) {
      var p = el('p');
      p.appendChild(Sim.ui.pending(content.aiUse.ref));
      s.appendChild(p);
    } else {
      appendFilled(s, content.aiUse);
    }
    return s;
  }

  // P7.3
  function buildContributions() {
    var s = section('contributions', L.contributionsTitle, L.contributionsIntro);
    var wrap = el('div', 'table-scroll');
    var table = el('table', 'contrib');
    var thead = el('thead');
    var head = el('tr');
    ['member', 'role', 'contributions'].forEach(function (key) {
      var th = el('th', null, L.columns[key]);
      th.scope = 'col';
      head.appendChild(th);
    });
    thead.appendChild(head);
    table.appendChild(thead);

    var tbody = el('tbody');
    var filled = isPending(content.contributions) ? null : content.contributions;
    content.team.forEach(function (person) {
      var tr = el('tr');
      var name = el('th', null, person.member);
      name.scope = 'row';
      tr.appendChild(name);

      var role = el('td');
      role.appendChild(el('strong', null, person.role));
      var assigned = el('p', 'contrib__assigned');
      assigned.appendChild(el('span', 'contrib__label', L.assignedLabel + ' '));
      assigned.appendChild(document.createTextNode(person.assigned));
      role.appendChild(assigned);
      tr.appendChild(role);

      var did = el('td');
      if (filled && filled[person.member]) {
        did.textContent = filled[person.member];
      } else {
        did.appendChild(Sim.ui.pending(isPending(content.contributions) ? content.contributions.ref : 'Member contributions'));
      }
      tr.appendChild(did);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    s.appendChild(wrap);

    var names = el('p', 'refs__intro');
    if (isPending(content.members)) {
      names.appendChild(document.createTextNode('Full names: '));
      names.appendChild(Sim.ui.pending(content.members.ref));
      s.appendChild(names);
    }
    return s;
  }

  var root = document.getElementById('refs-root');
  if (!root) return;
  root.appendChild(buildReferences());
  root.appendChild(buildAiUse());
  root.appendChild(buildContributions());
})();
