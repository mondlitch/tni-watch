(function () {
  "use strict";
  // Shared EN | ID language state for secondary pages (equipment, about)
  var KEY = "tni-watch-lang";
  var lang = "en";
  try { var s = window.localStorage.getItem(KEY); if (s === "en" || s === "id") lang = s; } catch (e) {}
  var qp = /[?&]lang=(en|id)\b/.exec(window.location.search || "");
  if (qp) lang = qp[1];
  var subs = [];
  function apply() {
    var html = document.documentElement;
    html.lang = lang;
    var t = html.getAttribute("data-title-" + lang);
    if (t) document.title = t;
    Array.prototype.forEach.call(document.querySelectorAll("#lang-toggle button[data-lang]"), function (b) {
      var on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-aria-en]"), function (el) {
      el.setAttribute("aria-label", el.getAttribute("data-aria-" + lang) || el.getAttribute("data-aria-en"));
    });
    subs.forEach(function (f) { f(lang); });
  }
  function set(l) {
    if (l !== "en" && l !== "id") return;
    lang = l;
    try { window.localStorage.setItem(KEY, l); } catch (e) {}
    apply();
  }
  window.TNILang = { get: function () { return lang; }, set: set, on: function (f) { subs.push(f); }, apply: apply };
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#lang-toggle button[data-lang]");
    if (b) set(b.getAttribute("data-lang"));
  });
  apply();
})();
