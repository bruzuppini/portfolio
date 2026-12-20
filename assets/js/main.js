/* Comportamento do index.html. Depende de fx.js (tema, cursor, constelação, etc). */
(function () {
  "use strict";
  var FX = window.FX;
  var CV = "./assets/Curriculo-Bruna-Zuppini-Bacchiega.pdf";

  /* ---------- formulário (validação) ---------- */
  (function () {
    var form = document.getElementById("formulario");
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    var rules = [
      { id: "nome", msg: "O nome deve ter no mínimo 3 caracteres.", ok: function (v) { return v.length >= 3; } },
      { id: "email", msg: "Digite um e-mail válido.", ok: function (v) { return emailRegex.test(v); } },
      { id: "assunto", msg: "O assunto deve ter no mínimo 5 caracteres.", ok: function (v) { return v.length >= 5; } },
      { id: "mensagem", msg: "A mensagem não pode ficar vazia.", ok: function (v) { return v.length > 0; } }
    ];
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var firstInvalid = null;
      rules.forEach(function (rule) {
        var field = document.getElementById(rule.id);
        var error = document.getElementById("erro-" + rule.id);
        var valid = rule.ok(field.value.trim());
        error.textContent = valid ? "" : rule.msg;
        field.setAttribute("aria-invalid", valid ? "false" : "true");
        if (!valid && !firstInvalid) { firstInvalid = field; }
      });
      if (firstInvalid) { firstInvalid.focus(); return; }
      var button = form.querySelector("button[type=submit]");
      button.disabled = true;
      button.textContent = "Enviando...";
      form.submit();
    });
  })();

  /* ---------- abas de telas, copiar, menu ativo ---------- */
  document.querySelectorAll(".shots").forEach(function (box) {
    var img = box.querySelector("img");
    box.querySelectorAll(".tabs button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        box.querySelectorAll(".tabs button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        img.classList.add("swap");
        setTimeout(function () { img.src = btn.dataset.src; img.alt = btn.dataset.alt; img.classList.remove("swap"); }, 200);
      });
    });
  });

  document.querySelectorAll(".copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.dataset.copy || btn.closest(".codebox").querySelector("code").textContent;
      navigator.clipboard.writeText(text).then(function () {
        btn.textContent = "Copiado";
        setTimeout(function () { btn.textContent = "Copiar"; }, 1800);
      }).catch(function () { btn.textContent = "Não foi possível copiar"; });
    });
  });

  var links = {};
  document.querySelectorAll("nav a[href^='#']").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      Object.keys(links).forEach(function (k) { links[k].removeAttribute("aria-current"); });
      if (links[e.target.id]) links[e.target.id].setAttribute("aria-current", "true");
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });

  /* ---------- texto que "decodifica" (títulos) ---------- */
  function scramble(el) {
    var finalText = el.dataset.final || (el.dataset.final = el.textContent);
    var h = el.closest("h2");
    if (h) { h.setAttribute("aria-label", finalText); el.setAttribute("aria-hidden", "true"); }
    if (FX.isCalm()) return;
    var chars = "01{}<>/_+*#$%&=";
    var n = finalText.length, frame = 0, total = 20;
    (function tick() {
      var out = "";
      for (var i = 0; i < n; i++) {
        var ch = finalText.charAt(i);
        out += (ch === " " || i < (n * frame) / total) ? ch : chars.charAt(Math.floor(Math.random() * chars.length));
      }
      el.textContent = out;
      if (frame++ < total) setTimeout(tick, 30); else el.textContent = finalText;
    })();
  }

  /* ---------- aparecer ao rolar (uma vez) ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll("[data-scramble]").forEach(scramble);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* ---------- números que contam ---------- */
  var counter = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target, to = parseInt(el.dataset.count, 10), t0 = performance.now(), dur = 1300;
      counter.unobserve(el);
      if (FX.isCalm()) return;
      (function frame(t) {
        var p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(frame); else el.textContent = to;
      })(t0);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach(function (el) { counter.observe(el); });

  /* ---------- progresso de rolagem + linha da trajetória ---------- */
  var bar = document.getElementById("progress");
  var tl = document.getElementById("timeline");
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(scrollY / max, 1) : 0) + ")";
      if (tl) {
        var r = tl.getBoundingClientRect();
        var p = (innerHeight * 0.62 - r.top) / r.height;
        tl.style.setProperty("--tl", Math.max(0, Math.min(1, p)).toFixed(3));
      }
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();

  /* ---------- inclinação 3D nas telas dos projetos ---------- */
  if (FX.fine) {
    document.querySelectorAll(".frame").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        if (FX.isCalm()) return;
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "perspective(900px) rotateX(" + (-y * 5).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg) translateY(-4px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }

  /* ---------- terminal que digita ---------- */
  var typed = document.getElementById("typed");
  if (typed) {
    var lines = [
      "front → React · TypeScript · Tailwind",
      "back → Node.js · NestJS · TypeORM",
      "dados → MySQL · APIs REST · Swagger",
      "time → Git · GitHub · Scrum"
    ];
    var li = 0, ci = lines[0].length, phase = "hold";
    (function loop() {
      if (FX.isCalm()) { typed.textContent = lines[0]; setTimeout(loop, 1200); return; }
      var cur = lines[li], wait;
      if (phase === "hold") { phase = "delete"; wait = 2400; }
      else if (phase === "delete") {
        ci--; typed.textContent = cur.slice(0, ci); wait = 22;
        if (ci <= 0) { phase = "type"; li = (li + 1) % lines.length; wait = 350; }
      } else {
        ci++; typed.textContent = cur.slice(0, ci); wait = 48;
        if (ci >= cur.length) phase = "hold";
      }
      setTimeout(loop, wait);
    })();
  }

  /* ---------- fitas de tecnologias (reagem à rolagem) ---------- */
  var tapes = [];
  document.querySelectorAll(".tape").forEach(function (tape) {
    var track = tape.querySelector(".track");
    var set = track.querySelector(".set");
    var dir = parseFloat(tape.dataset.dir) || 1;
    var t = { tape: tape, track: track, set: set, dir: dir, off: 0, w: 0, vis: true };
    function build() {
      while (track.children.length > 1) track.removeChild(track.lastChild);
      t.w = set.getBoundingClientRect().width;
      if (!t.w) return;
      var k = Math.ceil((innerWidth * 1.4) / t.w) + 1;
      for (var i = 0; i < k; i++) track.appendChild(set.cloneNode(true));
    }
    build();
    addEventListener("resize", build);
    new IntersectionObserver(function (en) { t.vis = en[0].isIntersecting; }).observe(tape);
    tapes.push(t);
  });
  var lastY = scrollY;
  (function drift() {
    var dy = scrollY - lastY; lastY = scrollY;
    if (!FX.isCalm()) {
      tapes.forEach(function (t) {
        if (!t.vis || !t.w) return;
        t.off += t.dir * (0.55 + Math.min(Math.abs(dy), 60) * 0.35);
        t.off = ((t.off % t.w) + t.w) % t.w;
        t.track.style.transform = "translate3d(" + (t.dir > 0 ? -t.off : t.off - t.w) + "px,0,0)";
      });
    }
    requestAnimationFrame(drift);
  })();

  /* ---------- busca rápida (Ctrl K) ---------- */
  var dlg = document.getElementById("palette");
  var q = document.getElementById("palette-q");
  var list = document.getElementById("palette-list");
  function items() {
    return [
      ["Sobre", "#sobre"], ["Trajetória", "#trajetoria"], ["Projetos", "#projetos"],
      ["VittaRun", "#vittarun"], ["VittaFit", "#vittafit"], ["VittaLis", "#vittalis"],
      ["Projetos individuais", "#solo"], ["Contato", "#contato"],
      ["Currículo (PDF)", CV, "ext"], ["GitHub", "https://github.com/bruzuppini", "ext"],
      ["LinkedIn", "https://www.linkedin.com/in/brunazuppini/", "ext"],
      ["Alternar tema", null, "theme"],
      [FX.isCalm() ? "Ligar efeitos e animações" : "Pausar efeitos e animações", null, "calm"]
    ];
  }
  var all = items(), shown = [], cur = 0;
  function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function paint() {
    list.textContent = "";
    shown.forEach(function (it, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button"; b.textContent = it[0];
      b.setAttribute("role", "option"); b.setAttribute("aria-selected", i === cur ? "true" : "false");
      b.addEventListener("click", function () { go(it); });
      li.appendChild(b); list.appendChild(li);
    });
  }
  function filter() {
    var t = norm(q.value.trim());
    shown = all.filter(function (it) { return norm(it[0]).indexOf(t) !== -1; });
    cur = 0; paint();
  }
  function go(it) {
    dlg.close();
    if (it[2] === "theme") { FX.toggleTheme(); }
    else if (it[2] === "calm") { FX.setCalm(!FX.isCalm()); }
    else if (it[2] === "ext") { window.open(it[1], "_blank", "noopener"); }
    else { location.hash = it[1]; }
  }
  function openPalette() { all = items(); q.value = ""; filter(); dlg.showModal(); q.focus(); }
  document.getElementById("open-palette").addEventListener("click", openPalette);
  addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); dlg.open ? dlg.close() : openPalette(); }
  });
  q.addEventListener("input", filter);
  q.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") { e.preventDefault(); cur = Math.min(cur + 1, shown.length - 1); paint(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); cur = Math.max(cur - 1, 0); paint(); }
    else if (e.key === "Enter" && shown[cur]) { e.preventDefault(); go(shown[cur]); }
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

  /* recado para quem abre o console */
  try {
    console.log("%cOi! 👋 Curtiu o código?", "font:600 16px system-ui;color:#e9c46a");
    console.log("Este portfólio é HTML, CSS e JavaScript puro. Vamos conversar: brunazuppini@gmail.com");
  } catch (e) {}
})();
