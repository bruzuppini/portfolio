/* Tema claro/escuro e pausa de animações, compartilhado entre as páginas. */
(function () {
  "use strict";
  var root = document.documentElement;
  var FX = (window.FX = {});

  FX.isCalm = function () { return root.classList.contains("calm"); };
  FX.setCalm = function (on) { root.classList.toggle("calm", on); };

  var themeBtn = document.getElementById("theme");
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  FX.setTheme = function (t) {
    root.dataset.theme = t;
    if (themeBtn) themeBtn.textContent = t === "dark" ? "Modo claro" : "Modo escuro";
    if (metaTheme) metaTheme.setAttribute("content", t === "dark" ? "#0e0f0c" : "#f6f1e5");
    try { localStorage.setItem("tema", t); } catch (e) {}
  };
  FX.toggleTheme = function () { FX.setTheme(root.dataset.theme === "dark" ? "light" : "dark"); };
  FX.setTheme(root.dataset.theme || "dark");
  if (themeBtn) themeBtn.addEventListener("click", FX.toggleTheme);
})();
