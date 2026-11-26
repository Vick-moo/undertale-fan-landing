(function () {
  'use strict';

  var busy = false;
  var reduceMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fire(url) {
    if (busy) return;
    busy = true;

    if (reduceMotion) {
      window.location.href = url;
      return;
    }

    var ov = document.createElement('div');
    ov.className = 'blaster-overlay';
    ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML =
      '<div class="blaster blaster--top"></div>' +
      '<div class="blaster blaster--bottom"></div>' +
      '<div class="blaster-beam blaster-beam--top"></div>' +
      '<div class="blaster-beam blaster-beam--bottom"></div>' +
      '<div class="blaster-flash blaster-flash--top"></div>' +
      '<div class="blaster-flash blaster-flash--bottom"></div>';
    document.body.appendChild(ov);

    // 时序与 blaster.css 对齐：
    //   0.00s 闭嘴弹出 / 0.16-0.68s 抖动（v11 慢一倍）
    //   0.80s 开始张嘴（3 帧，定格在张开）/ 1.00s 光束射出
    //   1.55s 光束保持后白光扩散 / 2.25s 铺满全屏 / 2.55s 跳转
    setTimeout(function () {
      window.location.href = url;
    }, 2550);

    setTimeout(function () {
      if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
      busy = false;
    }, 5400);
  }

  document.addEventListener(
    'click',
    function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var a = t.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (!/^https?:\/\//i.test(href)) return;
      e.preventDefault();
      e.stopPropagation();
      fire(href);
    },
    true
  );
})();
