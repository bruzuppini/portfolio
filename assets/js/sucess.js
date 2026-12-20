/* Página de sucesso: log que aparece linha a linha + confete em canvas. */
(function () {
  "use strict";
  var FX = window.FX;

  /* log estilo terminal */
  var lines = document.querySelectorAll(".log .ln");
  lines.forEach(function (ln, i) {
    if (FX.isCalm()) { ln.classList.add("on"); return; }
    setTimeout(function () { ln.classList.add("on"); }, 1100 + i * 520);
  });

  /* confete */
  var cv = document.getElementById("confetti");
  var ctx = cv.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var parts = [], raf = 0;

  function size() {
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size(); addEventListener("resize", size);

  function palette() {
    var s = getComputedStyle(document.documentElement);
    return [s.getPropertyValue("--accent"), s.getPropertyValue("--accent-2"), s.getPropertyValue("--accent-3"), s.getPropertyValue("--ink"), "#f6dd92"].map(function (c) { return c.trim(); });
  }

  function burst(x, y, n, spread) {
    if (FX.isCalm()) return;
    var cols = palette();
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * spread;
      var v = 6 + Math.random() * 11;
      parts.push({
        x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        w: 6 + Math.random() * 7, h: 4 + Math.random() * 6,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.35,
        col: cols[(Math.random() * cols.length) | 0], round: Math.random() < 0.3, life: 1
      });
    }
    if (!raf) raf = requestAnimationFrame(frame);
  }

  function frame() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.vy += 0.26; p.vx *= 0.99; p.vy *= 0.99;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      p.life -= 0.0042;
      if (p.life <= 0 || p.y > innerHeight + 30) { parts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life * 2);
      ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col;
      if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2.4, 0, 6.2832); ctx.fill(); }
      else { ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 1.7)) + 1); }
      ctx.restore();
    }
    raf = parts.length ? requestAnimationFrame(frame) : 0;
    if (!raf) ctx.clearRect(0, 0, innerWidth, innerHeight);
  }

  var check = document.getElementById("check");
  function fromCheck(n) {
    var r = check.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, n, Math.PI * 1.25);
  }
  check.addEventListener("click", function () { fromCheck(110); });

  /* a primeira explosão acontece quando o check termina de ser desenhado */
  setTimeout(function () {
    fromCheck(150);
    burst(innerWidth * 0.12, innerHeight * 0.95, 60, Math.PI * 0.5);
    burst(innerWidth * 0.88, innerHeight * 0.95, 60, Math.PI * 0.5);
  }, 1300);
})();
