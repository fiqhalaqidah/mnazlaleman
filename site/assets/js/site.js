(function () {
  // التاريخ الهجري
  var h = document.querySelector('[data-hijri]');
  if (h) {
    try {
      h.textContent = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    } catch (e) { h.textContent = ''; }
  }

  var q = '';
  var list = document.querySelector('[data-list]');
  var searchForms = document.querySelectorAll('[data-search]');
  var active = {};
  var order = 'desc';
  var limit = 5, shown = limit;

  function items() { return list ? Array.prototype.slice.call(list.querySelectorAll('.item')) : []; }

  function render() {
    if (!list) return;
    var all = items();
    all.sort(function (a, b) { return order === 'desc' ? b.dataset.i - a.dataset.i : a.dataset.i - b.dataset.i; });
    all.forEach(function (el) { list.appendChild(el); });
    var keys = Object.keys(active).filter(function (k) { return active[k]; });
    var matches = all.filter(function (el) {
      var cats = (el.dataset.cats || '').split(' ');
      var okCat = !keys.length || keys.some(function (k) { return cats.indexOf(k) > -1; });
      var okQ = !q || el.textContent.indexOf(q) > -1;
      return okCat && okQ;
    });
    all.forEach(function (el) { el.hidden = true; });
    matches.slice(0, shown).forEach(function (el) { el.hidden = false; });
    var more = document.querySelector('[data-more]');
    if (more) more.hidden = matches.length <= shown;
    var empty = document.querySelector('[data-empty]');
    if (empty) empty.hidden = matches.length > 0;
  }

  searchForms.forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = f.querySelector('input').value.trim();
      if (f.hasAttribute('data-global') && !list) { location.href = 'fatwas.html?q=' + encodeURIComponent(v); return; }
      if (f.hasAttribute('data-global')) { q = v; shown = limit; render(); }
    });
  });

  var catSearch = document.querySelector('[data-cat-search]');
  if (catSearch) catSearch.addEventListener('input', function () {
    var v = catSearch.value.trim();
    document.querySelectorAll('.cat-list li').forEach(function (li) { li.hidden = v && li.textContent.indexOf(v) < 0; });
  });

  document.querySelectorAll('.cat-list button').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on);
      active[b.dataset.cat] = on; shown = limit; render();
    });
  });

  var sort = document.querySelector('[data-sort]');
  if (sort) sort.addEventListener('change', function () { order = sort.value; render(); });

  var more = document.querySelector('[data-more]');
  if (more) more.addEventListener('click', function () { shown += limit; render(); });

  document.querySelectorAll('[role="tab"]').forEach(function (t) {
    t.addEventListener('click', function () {
      document.querySelectorAll('[role="tab"]').forEach(function (x) { x.setAttribute('aria-selected', x === t); });
      document.querySelectorAll('[data-panel]').forEach(function (p) { p.hidden = p.dataset.panel !== t.dataset.tab; });
    });
  });

  var form = document.querySelector('[data-ask]');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = document.querySelector('[data-ask-note]');
    if (n) n.hidden = false;
  });

  var p = new URLSearchParams(location.search).get('q');
  if (p && list) { q = p; var inp = document.querySelector('[data-global] input'); if (inp) inp.value = p; }
  render();
})();
