/* Efeitos compartilhados entre index.html e sucess.html. JavaScript puro, sem bibliotecas. */
(function () {
  "use strict";
  var root = document.documentElement;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var FX = (window.FX = { fine: fine });

  FX.isCalm = function () { return root.classList.contains("calm"); };
  FX.setCalm = function (on) {
    root.classList.toggle("calm", on);
    window.dispatchEvent(new Event("calmchange"));
  };

  /* ---------- tema claro/escuro ---------- */
  var themeBtn = document.getElementById("theme");
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  FX.setTheme = function (t) {
    root.dataset.theme = t;
    if (themeBtn) themeBtn.textContent = t === "dark" ? "Modo claro" : "Modo escuro";
    if (metaTheme) metaTheme.setAttribute("content", t === "dark" ? "#0b0d0c" : "#efebe2");
    try { localStorage.setItem("tema", t); } catch (e) {}
    window.dispatchEvent(new Event("themechange"));
  };
  FX.toggleTheme = function () { FX.setTheme(root.dataset.theme === "dark" ? "light" : "dark"); };
  FX.setTheme(root.dataset.theme || "dark");
  if (themeBtn) themeBtn.addEventListener("click", FX.toggleTheme);

  /* ---------- luz que segue o mouse + cursor ---------- */
  if (fine) {
    var spot = document.createElement("div"); spot.id = "spot"; spot.setAttribute("aria-hidden", "true");
    var ring = document.createElement("div"); ring.id = "cursor"; ring.setAttribute("aria-hidden", "true");
    var dot = document.createElement("div"); dot.id = "cursor-dot"; dot.setAttribute("aria-hidden", "true");
    document.body.appendChild(spot); document.body.appendChild(ring); document.body.appendChild(dot);

    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, sx = mx, sy = my, running = false;
    function tick() {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      sx += (mx - sx) * 0.07; sy += (my - sy) * 0.07;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
      dot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
      spot.style.transform = "translate3d(" + sx + "px," + sy + "px,0)";
      if (Math.abs(mx - rx) + Math.abs(my - ry) + Math.abs(mx - sx) + Math.abs(my - sy) > 0.5) requestAnimationFrame(tick);
      else running = false;
    }
    addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      mx = e.clientX; my = e.clientY;
      root.classList.add("cursor-on");
      if (!running) { running = true; requestAnimationFrame(tick); }
    }, { passive: true });
    document.addEventListener("mouseleave", function () { root.classList.remove("cursor-on"); });
    document.addEventListener("pointerover", function (e) {
      ring.classList.toggle("hot", !!(e.target.closest && e.target.closest("a, button, input, textarea, summary, label, [role=option]")));
    });
  }

  /* ---------- borda que acende nos cartões ---------- */
  document.addEventListener("pointermove", function (e) {
    var c = e.target.closest && e.target.closest(".glow-card");
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--gx", (e.clientX - r.left) + "px");
    c.style.setProperty("--gy", (e.clientY - r.top) + "px");
  }, { passive: true });

  /* ---------- botões magnéticos ---------- */
  if (fine) {
    document.querySelectorAll(".btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        if (FX.isCalm() || b.disabled) return;
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width;
        var y = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.transform = "translate(" + (x * 10).toFixed(1) + "px," + (y * 8).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* ---------- parallax da foto e das tags no hero ---------- */
  var art = document.querySelector(".art");
  if (art && fine) {
    var pending = false, px = 0, py = 0;
    addEventListener("pointermove", function (e) {
      px = (e.clientX / innerWidth - 0.5) * 2; py = (e.clientY / innerHeight - 0.5) * 2;
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        if (FX.isCalm()) return;
        art.style.setProperty("--mx", px.toFixed(3)); art.style.setProperty("--my", py.toFixed(3));
      });
    }, { passive: true });
  }

  /* ---------- constelação (grafo de nós) em canvas ---------- */
  FX.net = function (canvas) {
    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pts = [], w = 0, h = 0, raf = 0, visible = true;
    var mouse = { x: -999, y: -999 };
    var colA = "#ff5a47", colB = "#a9c4a4";

    function readColors() {
      var s = getComputedStyle(root);
      colA = s.getPropertyValue("--fx-a").trim() || colA;
      colB = s.getPropertyValue("--fx-b").trim() || colB;
    }
    function resize() {
      var r = canvas.parentNode.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(18, Math.min(72, Math.round((w * h) / (w < 700 ? 15000 : 17000))));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.34, vy: (Math.random() - 0.5) * 0.34, r: 1 + Math.random() * 1.6, alt: Math.random() < 0.2 });
      }
      draw();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var R = w < 700 ? 100 : 135, i, j, p, q, dx, dy, d;
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        for (j = i + 1; j < pts.length; j++) {
          q = pts[j]; dx = p.x - q.x; dy = p.y - q.y; d = dx * dx + dy * dy;
          if (d < R * R) {
            ctx.globalAlpha = (1 - Math.sqrt(d) / R) * 0.3; ctx.strokeStyle = colA; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        dx = p.x - mouse.x; dy = p.y - mouse.y; d = Math.sqrt(dx * dx + dy * dy);
        if (d < 170) {
          ctx.globalAlpha = (1 - d / 170) * 0.7; ctx.strokeStyle = colA; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
      for (i = 0; i < pts.length; i++) {
        p = pts[i];
        ctx.globalAlpha = 0.85; ctx.fillStyle = p.alt ? colB : colA;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function step() {
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
        var dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 120 && d > 1) { p.x += (dx / d) * 0.35; p.y += (dy / d) * 0.35; }
      }
      draw();
      raf = requestAnimationFrame(step);
    }
    function start() { if (!raf && visible && !document.hidden && !FX.isCalm()) raf = requestAnimationFrame(step); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    readColors(); resize();
    addEventListener("resize", resize);
    addEventListener("pointermove", function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }, { passive: true });
    window.addEventListener("themechange", function () { readColors(); draw(); });
    window.addEventListener("calmchange", function () { if (FX.isCalm()) { stop(); draw(); } else start(); });
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; visible ? start() : stop(); }).observe(canvas);
    start();
  };
  var netCanvas = document.getElementById("net");
  if (netCanvas) FX.net(netCanvas);
})();
