<script>/* 167단계: 태블릿(아이패드·갤럭시탭) — 휴대폰 화면을 그대로 크게: 화면 높이에 맞춰 레이아웃 폭을 정하고 브라우저가 화면에 꽉 차게 확대.
   세로 = 앱이 화면 전체 (폭 460~560) · 가로 = 앱 기둥을 높이에 맞게 키우고 양옆은 부드러운 배경. 휴대폰·컴퓨터는 그대로 */
(function () {
  var meta = document.querySelector('meta[name=viewport]'); if (!meta) return;
  var base = meta.getAttribute('content'), H0 = 760;
  function tablet() { var s = Math.min(screen.width, screen.height); return s >= 600 && s <= 1100 && window.matchMedia && matchMedia('(pointer: coarse)').matches; }
  function fit() {
    var de = document.documentElement;
    if (!tablet()) { if (meta.getAttribute('content') !== base) meta.setAttribute('content', base); de.classList.remove('tab', 'tab-land'); return; }
    var a = Math.min(screen.width, screen.height), b = Math.max(screen.width, screen.height), port = matchMedia('(orientation: portrait)').matches;
    var sw = port ? a : b, sh = port ? b : a, W = Math.round(sw * H0 / sh);
    if (port) W = Math.max(460, Math.min(560, W));
    var c = 'width=' + W + ', viewport-fit=cover, interactive-widget=resizes-content';
    if (meta.getAttribute('content') !== c) meta.setAttribute('content', c);
    de.classList.add('tab'); de.classList.toggle('tab-land', !port); window.__tabFit = { W: W, port: port, sw: sw, sh: sh };
  }
  fit();
  window.addEventListener('orientationchange', function () { setTimeout(fit, 150); });
  try { matchMedia('(orientation: portrait)').addEventListener('change', fit); } catch (e) { /* 옛 브라우저 */ }
})();</script>
