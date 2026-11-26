/* ==========================================================================
   UNDERTALE â€” V10 LANDING / behaviour
   - one typewriter burst per section, sequential inside the section,
     budgeted so the whole section is finished well under 2000ms
   - click / any key completes the text on screen
   - IntersectionObserver reveals the body copy
   - scroll progress + section counter + rail state
   Native JS only. Degrades to a readable static page with JS off.
   ========================================================================== */

(function () {
  'use strict';

  var doc = document;

  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = motionQuery.matches;

  var progress = doc.getElementById('progress');
  var hudCount = doc.getElementById('hud-count');
  var sections = Array.prototype.slice.call(doc.querySelectorAll('.sec'));
  var revealEls = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  var railItems = Array.prototype.slice.call(doc.querySelectorAll('.rail__item')).map(function (item) {
    return { el: item, id: item.getAttribute('href').slice(1) };
  });

  var sectionState = new Map();
  var allTypers = [];
  var ticking = false;
  var armed = false;

  /* a headline types at a readable pace, the supporting lines keep up fast */
  var TITLE_BUDGET = 700;
  var TEXT_BUDGET = 420;
  var PAUSE = 30;
  var MIN_TITLE = 14;
  var MAX_TITLE = 42;
  var MIN_TEXT = 4;
  var MAX_TEXT = 12;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  /* ------------------------------------------------------------ 1. build */

  function makeCaret() {
    var caret = doc.createElement('span');
    caret.className = 'caret';
    caret.setAttribute('aria-hidden', 'true');
    caret.appendChild(doc.createElement('i'));
    return caret;
  }

  function buildTypers() {
    sections.forEach(function (section) {
      sectionState.set(section, { started: false, done: false, list: [], t0: 0 });
    });

    Array.prototype.forEach.call(doc.querySelectorAll('[data-type]'), function (el) {
      var text = el.textContent.trim();
      var section = el.closest('.sec');
      var state = section ? sectionState.get(section) : null;
      if (!state) return;

      var sr = doc.createElement('span');
      sr.className = 'sr-only';
      sr.textContent = text;

      var visual = doc.createElement('span');
      visual.className = 'type-visual';

      // 可选：data-red-word="DIE." 让指定的词单独着色 / 抖动
      var redWord = el.getAttribute('data-red-word');
      var redStart = redWord ? text.indexOf(redWord) : -1;
      var redEnd = redStart >= 0 ? redStart + redWord.length : -1;

      var chars = [];
      Array.from(text).forEach(function (character, idx) {
        var span = doc.createElement('span');
        span.className = (idx >= redStart && idx < redEnd) ? 'ch ch--red' : 'ch';
        span.textContent = character;
        visual.appendChild(span);
        chars.push(span);
      });

      el.textContent = '';
      el.appendChild(sr);
      el.appendChild(visual);
      el.classList.add('is-typable');

      var isTitle = el.hasAttribute('data-title');
      var count = chars.length;
      var typer = {
        el: el,
        visual: visual,
        chars: chars,
        section: section,
        isTitle: isTitle,
        interval: isTitle
          ? clamp(TITLE_BUDGET / Math.max(count, 1), MIN_TITLE, MAX_TITLE)
          : clamp(TEXT_BUDGET / Math.max(count, 1), MIN_TEXT, MAX_TEXT),
        caret: null,
        done: false,
        started: false,
        shown: 0
      };

      allTypers.push(typer);
      state.list.push(typer);
    });
  }

  /* ------------------------------------------------------------ 2. typing */

  function checkSectionDone(section) {
    var state = sectionState.get(section);
    if (!state || state.done) return;
    for (var i = 0; i < state.list.length; i++) {
      if (!state.list[i].done) return;
    }
    state.done = true;
    section.classList.add('is-typed');
    if (state.t0) {
      section.setAttribute('data-type-ms', String(Math.round(performance.now() - state.t0)));
    }
  }

  function finishTyper(typer) {
    if (typer.done) return;
    typer.done = true;
    typer.chars.forEach(function (span) { span.classList.add('on'); });
    if (typer.caret) {
      typer.caret.remove();
      typer.caret = null;
    }
    typer.el.classList.add('is-typed');
    checkSectionDone(typer.section);
  }

  function typeTyper(typer, onDone) {
    if (typer.done) { if (onDone) onDone(); return; }
    if (reduceMotion) { finishTyper(typer); if (onDone) onDone(); return; }
    if (typer.started) return;
    typer.started = true;

    var caret = makeCaret();
    typer.caret = caret;
    // 注意：这里不要把它挂到 .type-visual 上。光标必须挂进"最后一个已显示字符"
    // 里面（见下面 frame()），否则它会参与行内排版：撑高行盒 + 在单词中间
    // 制造换行点，导致整块内容在打字过程中上下跳。

    var startedAt = performance.now();

    function frame(now) {
      if (typer.done) return;
      var target = Math.min(typer.chars.length, 1 + Math.floor((now - startedAt) / typer.interval));
      while (typer.shown < target) {
        typer.chars[typer.shown].classList.add('on');
        typer.shown += 1;
      }
      if (typer.shown >= typer.chars.length) {
        finishTyper(typer);
        if (onDone) onDone();
        return;
      }
      var last = typer.chars[typer.shown - 1];
      if (last) last.appendChild(caret);
      window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  function startSection(section) {
    var state = sectionState.get(section);
    if (!state || state.started) return;
    if (!armed && !reduceMotion) return;
    state.started = true;
    state.t0 = performance.now();
    section.classList.add('is-live');

    if (!state.list.length) {
      state.done = true;
      section.classList.add('is-typed');
      section.setAttribute('data-type-ms', '0');
      return;
    }
    if (reduceMotion) {
      state.list.forEach(finishTyper);
      return;
    }

    var index = 0;
    function step() {
      if (!state || state.done || index >= state.list.length) return;
      var typer = state.list[index++];
      if (typer.done) { step(); return; }
      typeTyper(typer, function () {
        window.setTimeout(function () { step(); }, PAUSE);
      });
    }
    step();
  }

  function finishSection(section) {
    var state = sectionState.get(section);
    if (!state) return;
    if (!state.started) {
      state.started = true;
      state.t0 = performance.now();
      section.classList.add('is-live');
    }
    state.list.forEach(finishTyper);
    checkSectionDone(section);
    // 兜底：快速滑动时 IntersectionObserver 可能整个跳过某些 .reveal 元素，
    // 它们会一直 opacity:0 看起来像"内容没加载"。section 一旦判定为已完成，
    // 就把里面的 reveal 全部点亮（只改 opacity/transform，不影响布局）。
    Array.prototype.forEach.call(section.querySelectorAll('.reveal'), function (el) {
      el.classList.add('in');
    });
  }

  /* click anywhere / press any key: show the rest of the dialogue now */
  function skipDialogue() {
    sections.forEach(function (section) {
      var state = sectionState.get(section);
      if (!state || !state.started || state.done) return;
      finishSection(section);
    });
  }

  /* ------------------------------------------ 3. reveal + reduced motion */

  var revealObserver = null;

  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  function finishEverything() {
    revealEls.forEach(function (el) { el.classList.add('in'); });
    allTypers.forEach(finishTyper);
    sections.forEach(function (section) {
      var state = sectionState.get(section);
      if (!state) return;
      state.started = true;
      state.done = true;
      section.classList.add('is-live', 'is-typed');
      if (!section.hasAttribute('data-type-ms')) section.setAttribute('data-type-ms', '0');
    });
  }

  /* ---------------------------------------------------------- 4. scrolling */

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function update() {
    var vh = window.innerHeight;
    var scrollTop = window.scrollY || doc.documentElement.scrollTop || 0;
    var max = doc.documentElement.scrollHeight - vh;
    var ratio = max > 0 ? Math.min(1, Math.max(0, scrollTop / max)) : 0;

    if (progress) progress.style.width = (ratio * 100).toFixed(2) + '%';

    var activeId = '';
    var activeIndex = 0;

    sections.forEach(function (section, i) {
      var rect = section.getBoundingClientRect();
      if (rect.top <= vh * 0.45) { activeId = section.id; activeIndex = i; }

      var state = sectionState.get(section);
      if (!state) return;

      if (!state.started && rect.top < vh * 0.92 && rect.bottom > 0) {
        startSection(section);
      } else if (!state.started && rect.bottom <= 0) {
        startSection(section);
        finishSection(section);
      } else if (state.started && !state.done && (rect.bottom < 0 || rect.top > vh)) {
        finishSection(section);
      }
    });

    if (hudCount) hudCount.textContent = pad(activeIndex + 1) + ' / ' + pad(sections.length);

    railItems.forEach(function (item) {
      item.el.classList.toggle('is-active', item.id === activeId);
    });
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      update();
    });
  }

  /* --------------------------------------------------------------- 5. boot */

  buildTypers();

  if (reduceMotion) {
    finishEverything();
  } else {
    initReveal();
  }

  doc.addEventListener('pointerdown', skipDialogue, true);
  doc.addEventListener('keydown', function (event) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    skipDialogue();
  }, true);

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  if (motionQuery.addEventListener) {
    motionQuery.addEventListener('change', function (event) {
      if (!event.matches) return;
      reduceMotion = true;
      finishEverything();
    });
  }

  function arm() {
    if (armed) return;
    armed = true;
    update();
  }

  update();

  var fontsReady = doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve();
  var fontTimeout = new Promise(function (resolve) { window.setTimeout(resolve, 2200); });

  Promise.race([fontsReady, fontTimeout]).then(arm).catch(arm);
})();
