/* ==========================================================================
   counters.js — the big numbers in "05 THE NUMBERS" count up from 0 the first
   time their section scrolls into view.
   Handles: plain numbers, percentages, year values, and ranges like 5–10M.
   Degrades to the final value when JS/IO/reduced-motion say so.
   ========================================================================== */

(function () {
  'use strict';

  var doc = document;
  var els = Array.prototype.slice.call(doc.querySelectorAll('[data-count]'));
  if (!els.length) return;

  var reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function parts(el) {
    var raw2 = el.getAttribute('data-count2');
    return {
      to: parseFloat(el.getAttribute('data-count')) || 0,
      to2: raw2 === null ? null : parseFloat(raw2) || 0,
      range: el.getAttribute('data-range') || '',
      suffix: el.getAttribute('data-suffix') || '',
      comma: el.getAttribute('data-format') === 'comma'
    };
  }

  function fmt(el, v) {
    return parts(el).comma ? v.toLocaleString('en-US') : String(v);
  }

  function textFor(el, v, v2) {
    var p = parts(el);
    if (p.to2 !== null) return fmt(el, v) + p.range + fmt(el, v2) + p.suffix;
    return fmt(el, v) + p.suffix;
  }

  function finalText(el) {
    var p = parts(el);
    return textFor(el, Math.round(p.to), Math.round(p.to2 || 0));
  }

  function zeroText(el) {
    var p = parts(el);
    return textFor(el, 0, 0);
  }

  function run(el) {
    if (el.getAttribute('data-counted') === '1') return;
    el.setAttribute('data-counted', '1');

    var p = parts(el);
    var dur = 1600;
    var t0 = 0;

    function frame(now) {
      if (!t0) t0 = now;
      var k = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3); // easeOutCubic
      el.textContent = textFor(el, Math.round(p.to * e), Math.round((p.to2 || 0) * e));
      if (k < 1) requestAnimationFrame(frame);
      else el.textContent = finalText(el);
    }
    requestAnimationFrame(frame);
  }

  var canAnimate = !reduceMotion && typeof IntersectionObserver !== 'undefined';
  if (!canAnimate) {
    els.forEach(function (el) {
      el.textContent = finalText(el);
      el.setAttribute('data-counted', '1');
    });
    return;
  }

  // start from zero so the scroll-in never shows the finished value first
  els.forEach(function (el) {
    el.textContent = zeroText(el);
  });

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        run(entry.target);
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.55 }
  );

  els.forEach(function (el) {
    io.observe(el);
  });
})();
