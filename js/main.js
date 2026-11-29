/* SilkDrape — theme, direction, navigation, ceremony tabs, saree filters, accordion, visit form */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  var themeBtn = $('[data-theme-toggle]');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next); store.set('theme', next);
  });

  var dirBtn = $('[data-dir-toggle]');
  if (dirBtn) dirBtn.addEventListener('click', function () {
    var next = root.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl';
    root.setAttribute('dir', next); store.set('dir', next);
  });

  /* Mobile drawer */
  var menuBtn = $('[data-menu-toggle]'), nav = $('[data-nav-list]');
  function setMenu(open) {
    if (!menuBtn || !nav) return;
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  if (nav) $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1280) setMenu(false); });

  /* Home dropdown: click to open, closes on outside click or Escape */
  $$('[data-dropdown]').forEach(function (dd) {
    var btn = $('[data-dropdown-toggle]', dd);
    function set(open) { dd.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!dd.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); setMenu(false); } });
  });

  /* Back to top */
  var toTop = $('[data-to-top]');
  function onScroll() { if (toTop) toTop.classList.toggle('is-visible', (window.scrollY || 0) > 600); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* Ceremony tabs on the trousseau planner */
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box), panels = $$('[role="tabpanel"]', box);
    function show(tab) {
      tabs.forEach(function (t) { var on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      panels.forEach(function (p) { p.hidden = p.id !== tab.getAttribute('aria-controls'); });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        var step = (e.key === 'ArrowRight') === (root.getAttribute('dir') !== 'rtl') ? 1 : -1;
        var next = tabs[(i + step + tabs.length) % tabs.length]; next.focus(); show(next);
      });
    });
    show(tabs[0]);
  });

  /* Saree filters: fabric and occasion combine */
  var fbox = $('[data-saree-filter]');
  if (fbox) {
    var cards = $$('.saree'), count = $('[data-count]', fbox), empty = $('[data-empty]');
    var state = { fabric: 'all', occasion: 'all' };
    function apply() {
      var shown = 0;
      $$('[data-group]', fbox).forEach(function (g) {
        $$('button', g).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.value === state[g.dataset.group])); });
      });
      cards.forEach(function (c) {
        var ok = (state.fabric === 'all' || c.dataset.fabric === state.fabric) &&
                 (state.occasion === 'all' || c.dataset.occasion.split(' ').indexOf(state.occasion) > -1);
        c.hidden = !ok; if (ok) shown++;
      });
      if (count) count.textContent = 'Showing ' + shown + ' of ' + cards.length + ' sarees';
      if (empty) empty.hidden = shown > 0;
    }
    $$('[data-group]', fbox).forEach(function (g) {
      $$('button', g).forEach(function (b) { b.addEventListener('click', function () { state[g.dataset.group] = b.dataset.value; apply(); }); });
    });
    function fromHash() {
      var hash = (location.hash || '').replace('#', '');
      if ($('[data-group="fabric"] [data-value="' + hash + '"]', fbox)) { state.fabric = hash; state.occasion = state.occasion || 'all'; }
      apply();
    }
    fromHash();
    window.addEventListener('hashchange', function () { fromHash(); fbox.scrollIntoView({ block: 'start' }); });
  }

  /* Accordion */
  $$('[data-accordion] button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq__item'), open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* Visit form: inline validation and a confirmation message */
  $$('form[data-form]').forEach(function (form) {
    form.setAttribute('novalidate', '');
    var dateField = $('input[type="date"]', form);
    if (dateField) dateField.min = new Date().toISOString().slice(0, 10);
    function bad(f) {
      return !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value)) || (f.type === 'tel' && f.value.replace(/\D/g, '').length < 10);
    }
    $$('[required]', form).forEach(function (f) {
      ['blur', 'change', 'input'].forEach(function (ev) {
        f.addEventListener(ev, function () { if (f.closest('.field').classList.contains('has-error')) f.closest('.field').classList.toggle('has-error', bad(f)); });
      });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('[required]', form).forEach(function (f) {
        var b = bad(f);
        f.closest('.field').classList.toggle('has-error', b);
        if (b && ok) { f.focus(); ok = false; }
      });
      if (!ok) return;
      var done = $('[data-form-done]', form);
      if (done) { done.hidden = false; done.focus(); }
      form.reset();
    });
  });

  /* Reveal on scroll */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('is-in'); }); }

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* Hero background video: only on larger screens, no reduced motion, no data saver */
(function () {
  var v = document.querySelector("[data-hero-video]");
  if (!v) return;
  var c = navigator.connection || {};
  if (window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)").matches || c.saveData || /2g/.test(c.effectiveType || "")) return;
  var s = v.querySelector("source[data-src]"); s.src = s.getAttribute("data-src");
  v.load();
  v.addEventListener("playing", function () { v.classList.add("is-playing"); }, { once: true });
  var p = v.play(); if (p && p.catch) p.catch(function () {});
})();

/* Home banner fills the first screen, so no strip of the next section shows under it */
(function () {
  if (!/(^|\/)(index|home2)\.html$|\/$/.test(location.pathname)) return;
  var main = document.querySelector('main'); if (!main) return;
  var hero = Array.prototype.filter.call(main.children, function (e) { return e.offsetHeight > 200; })[0];
  if (!hero) return;
  hero.classList.add('hero-fill');
  var kids = Array.prototype.filter.call(hero.children, function (e) {
    var p = getComputedStyle(e).position; return p !== 'absolute' && p !== 'fixed';
  });
  function fit() {
    hero.style.minHeight = hero.style.paddingTop = '';
    if (kids[0]) kids[0].style.minHeight = '';
    if (window.innerWidth < 900) return;
    var box = hero.getBoundingClientRect();
    var want = Math.min(window.innerHeight - (box.top + window.scrollY), 1100);
    if (want <= hero.offsetHeight) return;
    hero.style.minHeight = want + 'px';
    var cs = getComputedStyle(hero);
    if (cs.display !== 'block' || !kids.length) return;
    /* A plain block banner keeps its content at the top, so share the spare room out */
    box = hero.getBoundingClientRect();
    var last = kids[kids.length - 1].getBoundingClientRect();
    var spare = box.bottom - parseFloat(cs.paddingBottom) - parseFloat(cs.borderBottomWidth) - last.bottom;
    if (spare < 2) return;
    var bleed = Array.prototype.some.call(hero.querySelectorAll('img, video'), function (m) {
      var r = m.getBoundingClientRect(); return r.height > 200 && r.top - box.top < 2;
    });
    if (bleed) kids[0].style.minHeight = Math.floor(kids[0].getBoundingClientRect().height + spare) + 'px';   /* picture runs edge to edge: stretch it */
    else hero.style.paddingTop = (parseFloat(cs.paddingTop) + spare / 2) + 'px';  /* otherwise centre the content */
  }
  fit(); window.addEventListener('resize', fit); window.addEventListener('load', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
