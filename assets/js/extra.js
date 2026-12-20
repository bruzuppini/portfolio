/* Efeitos da v2: grade de pontos, nome com fonte variável, texto que acende ao rolar,
   fita que inclina com a velocidade da rolagem, cursor com rótulo e realce de código. */
(function () {
  "use strict";
  var FX = window.FX || { fine: false, isCalm: function () { return false; } };
  var root = document.documentElement;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------- grade de pontos que reage ao mouse e ao clique ---------- */
  (function () {
    var cv = document.getElementById("grid");
    if (!cv) return;
    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var G = 34, w = 0, h = 0, m = { x: -999, y: -999 }, waves = [], idle = 0, raf = 0, ca = "#ff5a47", cb = "#929b93";
    function colors() {
      var s = getComputedStyle(root);
      ca = s.getPropertyValue("--accent").trim() || ca; cb = s.getPropertyValue("--muted").trim() || cb;
    }
    function size() {
      var r = cv.parentNode.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw();
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      var cols = Math.ceil(w / G) + 1, rows = Math.ceil(h / G) + 1, i, j, x, y, dx, dy, d, k, ox, oy, near, a, wv, wd;
      for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
        x = i * G + G / 2; y = j * G + G / 2;
        dx = x - m.x; dy = y - m.y; d = Math.sqrt(dx * dx + dy * dy) || 1;
        near = clamp(1 - d / 200, 0, 1); ox = (dx / d) * near * 12; oy = (dy / d) * near * 12;
        for (k = 0; k < waves.length; k++) {
          wv = waves[k]; wd = Math.abs(Math.sqrt((x - wv.x) * (x - wv.x) + (y - wv.y) * (y - wv.y)) - wv.r);
          if (wd < 60) { a = (1 - wd / 60) * wv.a; near = Math.max(near, a); }
        }
        ctx.globalAlpha = 0.22 + near * 0.75; ctx.fillStyle = near > 0.04 ? ca : cb;
        ctx.beginPath(); ctx.arc(x + ox, y + oy, 1.1 + near * 2.4, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function loop() {
      waves.forEach(function (wv) { wv.r += 9; wv.a *= 0.965; });
      waves = waves.filter(function (wv) { return wv.a > 0.04; });
      draw(); idle--;
      raf = (idle > 0 || waves.length) ? requestAnimationFrame(loop) : 0;
    }
    function wake() { idle = 40; if (!raf && !FX.isCalm()) raf = requestAnimationFrame(loop); }
    addEventListener("pointermove", function (e) {
      var r = cv.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top;
      if (m.y > -50 && m.y < h + 50) wake();
    }, { passive: true });
    addEventListener("pointerdown", function (e) {
      var r = cv.getBoundingClientRect(), y = e.clientY - r.top;
      if (y < 0 || y > h) return;
      waves.push({ x: e.clientX - r.left, y: y, r: 0, a: 1 }); wake();
    });
    addEventListener("resize", size);
    addEventListener("themechange", function () { colors(); draw(); });
    colors(); size();
  })();

  /* ---------- nome: peso e largura da fonte variam perto do cursor ---------- */
  (function () {
    var h1 = document.querySelector("h1");
    if (!h1 || !FX.fine || FX.isCalm() || h1.closest(".ok-card")) return;
    var chars = [];
    function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var f = document.createDocumentFragment();
          n.textContent.split("").forEach(function (c) {
            var s = document.createElement("span"); s.className = "ch"; s.textContent = c; f.appendChild(s); chars.push(s);
          });
          n.parentNode.replaceChild(f, n);
        } else if (n.nodeType === 1) split(n);
      });
    }
    h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
    h1.querySelectorAll(".wi").forEach(function (wi) { wi.setAttribute("aria-hidden", "true"); split(wi); });
    var px = -999, py = -999, pend = false;
    function paint() {
      pend = false;
      chars.forEach(function (c) {
        var r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var d = Math.sqrt((cx - px) * (cx - px) + (cy - py) * (cy - py)), t = clamp(1 - d / 260, 0, 1);
        c.style.fontVariationSettings = "'wght' " + Math.round(380 + t * 420);
      });
    }
    addEventListener("pointermove", function (e) {
      px = e.clientX; py = e.clientY;
      if (!pend && !FX.isCalm()) { pend = true; requestAnimationFrame(paint); }
    }, { passive: true });
  })();

  /* ---------- texto do "Sobre" acende conforme a rolagem ---------- */
  (function () {
    var ps = document.querySelectorAll("#sobre .content > p");
    if (!ps.length) return;
    var words = [];
    ps.forEach(function (p) {
      var parts = p.textContent.trim().split(/\s+/);
      p.textContent = "";
      parts.forEach(function (t, i) {
        var s = document.createElement("span"); s.className = "wd"; s.textContent = t; p.appendChild(s);
        if (i < parts.length - 1) p.appendChild(document.createTextNode(" "));
        words.push(s);
      });
    });
    var tick = false;
    function update() {
      tick = false;
      var calm = FX.isCalm();
      words.forEach(function (s) {
        if (calm) { s.style.opacity = 1; return; }
        var y = s.getBoundingClientRect().top;
        s.style.opacity = (0.2 + 0.8 * clamp((innerHeight * 0.88 - y) / (innerHeight * 0.3), 0, 1)).toFixed(2);
      });
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", update); addEventListener("calmchange", update); update();
  })();

  /* ---------- fitas inclinam conforme a velocidade da rolagem ---------- */
  (function () {
    var tapes = document.querySelectorAll(".tape");
    if (!tapes.length) return;
    var last = scrollY, sk = 0;
    (function frame() {
      var v = scrollY - last; last = scrollY;
      sk += (clamp(v * -0.1, -7, 7) - sk) * 0.12;
      if (Math.abs(sk) < 0.01) sk = 0;
      var val = FX.isCalm() ? 0 : sk.toFixed(2);
      tapes.forEach(function (t) { t.style.setProperty("--sk", val); });
      requestAnimationFrame(frame);
    })();
  })();

  /* ---------- cursor ganha rótulo sobre as telas dos projetos ---------- */
  (function () {
    var ring = document.getElementById("cursor");
    if (!ring) return;
    document.querySelectorAll(".frame").forEach(function (a) { a.setAttribute("data-cursor", "Abrir ↗"); });
    document.addEventListener("pointerover", function (e) {
      var t = e.target.closest && e.target.closest("[data-cursor]");
      ring.classList.toggle("label", !!t); ring.textContent = t ? t.getAttribute("data-cursor") : "";
    });
    addEventListener("scroll", function () { ring.classList.remove("label"); ring.textContent = ""; }, { passive: true });
  })();


  /* ---------- detalhes dos projetos viram abas (sem JS continuam como blocos) ---------- */
  (function () {
    document.querySelectorAll(".case").forEach(function (cs, n) {
      var ds = Array.prototype.slice.call(cs.querySelectorAll(":scope > details.der"));
      if (!ds.length) return;
      var box = document.createElement("div"); box.className = "tabsx";
      var list = document.createElement("div"); list.setAttribute("role", "tablist"); box.appendChild(list);
      var names = { "Modelo de dados (DER)": "Modelo de dados", "Trecho de código": "Código" };
      var tabs = [];
      ds.forEach(function (d, i) {
        var label = d.querySelector("summary").textContent.trim();
        var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab");
        b.id = "tab-" + n + "-" + i; b.textContent = names[label] || label;
        var p = document.createElement("div"); p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", b.id);
        Array.prototype.slice.call(d.children).forEach(function (el) { if (el.tagName !== "SUMMARY") p.appendChild(el); });
        box.appendChild(p); list.appendChild(b); tabs.push([b, p]);
        b.addEventListener("click", function () { pick(i); });
      });
      function pick(k) {
        tabs.forEach(function (t, i) { t[0].setAttribute("aria-selected", i === k ? "true" : "false"); t[0].tabIndex = i === k ? 0 : -1; t[1].hidden = i !== k; });
      }
      list.addEventListener("keydown", function (e) {
        var cur = tabs.findIndex(function (t) { return t[0] === document.activeElement; });
        if (cur < 0 || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
        var k = (cur + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length; pick(k); tabs[k][0].focus();
      });
      ds[0].parentNode.insertBefore(box, ds[0]); ds.forEach(function (d) { d.remove(); }); pick(0);
    });
  })();


  /* ---------- títulos sobem letra por letra ---------- */
  document.querySelectorAll(".sec-head h2").forEach(function (h2) {
    var label = h2.textContent.trim(), i = 0;
    h2.setAttribute("aria-label", label);
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var f = document.createDocumentFragment();
          n.textContent.split("").forEach(function (ch) {
            var s = document.createElement("span"); s.className = "hc"; s.setAttribute("aria-hidden", "true");
            s.style.setProperty("--i", i++); s.textContent = ch === " " ? "\u00a0" : ch; f.appendChild(s);
          });
          n.parentNode.replaceChild(f, n);
        } else if (n.nodeType === 1) split(n);
      });
    })(h2);
  });

  /* ---------- estrelinhas à deriva no hero ---------- */
  (function () {
    var hs = document.querySelector(".hero-sec");
    if (!hs) return;
    var cols = ["var(--accent)", "var(--accent-3)", "var(--accent-2)"];
    for (var i = 0; i < 7; i++) {
      var s = document.createElement("span"); s.className = "spark"; s.setAttribute("aria-hidden", "true"); s.textContent = "✦";
      s.style.cssText = "left:" + (4 + Math.random() * 88).toFixed(0) + "%;top:" + (8 + Math.random() * 78).toFixed(0) + "%;font-size:" + (14 + Math.random() * 26).toFixed(0) + "px;color:" + cols[i % 3] +
        ";--t:" + (7 + Math.random() * 7).toFixed(1) + "s;--dx:" + (Math.random() * 60 - 30).toFixed(0) + "px;--dy:" + (-20 - Math.random() * 40).toFixed(0) + "px;animation-delay:-" + (Math.random() * 8).toFixed(1) + "s";
      hs.appendChild(s);
    }
  })();

  /* ---------- confete ao clicar ---------- */
  (function () {
    var cv = document.createElement("canvas"); cv.id = "burst"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2), parts = [], raf = 0;
    function size() { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener("resize", size);
    function loop() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter(function (p) { return p.life > 0; });
      parts.forEach(function (p) {
        p.vy += 0.16; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= 0.022;
        ctx.save(); ctx.globalAlpha = Math.max(p.life, 0); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c;
        if (p.sq) ctx.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); else { ctx.beginPath(); ctx.arc(0, 0, p.s, 0, 6.2832); ctx.fill(); }
        ctx.restore();
      });
      raf = parts.length ? requestAnimationFrame(loop) : 0;
      if (!raf) ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
    addEventListener("pointerdown", function (e) {
      if (FX.isCalm() || (e.target.closest && e.target.closest("input, textarea, select, dialog"))) return;
      var s = getComputedStyle(root), cs = ["--accent", "--accent-2", "--accent-3", "--ink"].map(function (v) { return s.getPropertyValue(v).trim(); });
      for (var i = 0; i < 18; i++) {
        var a = Math.random() * 6.2832, v = 2 + Math.random() * 5;
        parts.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, s: 2.5 + Math.random() * 3.5, c: cs[i % 4], rot: Math.random() * 6, vr: Math.random() * 0.4 - 0.2, life: 1, sq: i % 3 === 0 });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    });
  })();


  /* ---------- palavra que rola no hero ---------- */
  (function () {
    var roller = document.querySelector(".roller"), rl = roller && roller.querySelector(".rl");
    if (!rl) return;
    var first = rl.firstElementChild, words = rl.children.length, i = 0;
    rl.appendChild(first.cloneNode(true));
    function setW(k) { roller.style.width = rl.children[k].getBoundingClientRect().width + "px"; }
    setW(0);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setW(i); });
    addEventListener("resize", function () { setW(i); });
    setInterval(function () {
      if (FX.isCalm()) return;
      i++; rl.style.transform = "translateY(" + (-i * 1.6) + "em)"; setW(i % words);
      if (i === words) setTimeout(function () { rl.style.transition = "none"; rl.style.transform = "none"; i = 0; void rl.offsetWidth; rl.style.transition = ""; }, 650);
    }, 2200);
  })();

  /* ---------- foto inclina e o brilho segue o mouse ---------- */
  (function () {
    var art = document.querySelector(".art"), wrap = art && art.querySelector(".photo-wrap");
    if (!wrap || !FX.fine) return;
    addEventListener("pointermove", function (e) {
      if (FX.isCalm()) return;
      var r = art.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      var near = Math.abs(x) < 1.2 && Math.abs(y) < 1.2;
      wrap.style.setProperty("--ry", near ? (x * 9).toFixed(2) + "deg" : "0deg");
      wrap.style.setProperty("--rx", near ? (-y * 9).toFixed(2) + "deg" : "0deg");
      art.style.setProperty("--bx", clamp(x * 70, -90, 90).toFixed(0) + "px"); art.style.setProperty("--by", clamp(y * 70, -90, 90).toFixed(0) + "px");
    }, { passive: true });
  })();

  /* ---------- títulos sobem letra por letra ---------- */
  (function () {
    document.querySelectorAll(".sec-head h2").forEach(function (h) {
      var t = h.textContent.trim(), n = 0; h.setAttribute("aria-label", t); h.textContent = "";
      t.split(" ").forEach(function (word, wi, arr) {
        var w = document.createElement("span"); w.className = "hw"; w.setAttribute("aria-hidden", "true");
        word.split("").forEach(function (c) { var s = document.createElement("span"); s.className = "hc"; s.style.setProperty("--i", n++); s.textContent = c; w.appendChild(s); });
        h.appendChild(w); if (wi < arr.length - 1) h.appendChild(document.createTextNode(" "));
      });
    });
  })();

  /* ---------- parallax suave nas telas dos projetos ---------- */
  (function () {
    var imgs = document.querySelectorAll(".frame img"), tick = false;
    if (!imgs.length) return;
    function upd() {
      tick = false;
      imgs.forEach(function (im) {
        var r = im.getBoundingClientRect(), p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        im.style.setProperty("--py", FX.isCalm() ? "0px" : clamp(p * -26, -16, 16).toFixed(1) + "px");
      });
    }
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    addEventListener("resize", upd); upd();
  })();

  /* ---------- faíscas ao clicar nos botões ---------- */
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest && e.target.closest(".btn, .copy");
    if (!b || FX.isCalm()) return;
    var cols = ["var(--accent)", "var(--accent-2)", "var(--accent-3)"];
    for (var k = 0; k < 9; k++) {
      var s = document.createElement("i"), a = Math.random() * 6.283, d = 36 + Math.random() * 40;
      s.className = "spk"; s.textContent = "✦"; s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
      s.style.setProperty("--dx", Math.cos(a) * d + "px"); s.style.setProperty("--dy", Math.sin(a) * d + "px");
      s.style.setProperty("--r", (Math.random() * 360 - 180) + "deg"); s.style.setProperty("--c", cols[k % 3]);
      document.body.appendChild(s); setTimeout(function (n) { n.remove(); }, 850, s);
    }
  });

  /* ---------- realce de sintaxe (TypeScript / JavaScript) ---------- */
  (function () {
    var re = /(\/\/.*$)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|(@\w+)|\b(export|abstract|class|constructor|private|public|get|return|if|const|let|new|extends|import|from|true|false|null|document)\b|\b([A-Z][A-Za-z0-9_]*|string|number|boolean|void)\b|(\b\d+(?:\.\d+)?\b)/gm;
    var cls = [null, "c", "s", "d", "k", "t", "s"];
    function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    document.querySelectorAll("code[data-hl]").forEach(function (el) {
      var src = el.textContent, out = "", last = 0, m;
      re.lastIndex = 0;
      while ((m = re.exec(src))) {
        var i = 1; while (!m[i]) i++;
        out += esc(src.slice(last, m.index)) + '<span class="' + cls[i] + '">' + esc(m[0]) + "</span>";
        last = m.index + m[0].length;
      }
      el.innerHTML = out + esc(src.slice(last));
    });
  })();
})();
