(function () {
  "use strict";

  var BRANCH_LABEL = {
    "Army": "Army · TNI-AD",
    "Navy": "Navy · TNI-AL",
    "Air Force": "Air Force · TNI-AU",
    "Joint": "Joint · Kemhan"
  };
  var BRANCH_ORDER = ["Army", "Navy", "Air Force", "Joint"];
  var state = { branch: "all", type: "all", q: "" };
  var edition = null;
  var stories = [];

  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function safeUrl(u) {
    return /^https?:\/\//i.test(String(u || "")) ? String(u) : "#";
  }
  function highlight(text) {
    var safe = esc(text);
    var q = state.q.trim();
    if (!q) return safe;
    var re = new RegExp("(" + esc(q).replace(/[.*+?^$()|[\]\\{}]/g, "\\$&") + ")", "gi");
    return safe.replace(re, "<mark>$1</mark>");
  }
  function label(b) { return BRANCH_LABEL[b] || b; }
  function isX(s) { return s.sourceType === "X"; }
  function firstSentence(t) {
    var m = String(t).match(/^.*?[.!?](?=\s|$)/);
    return m ? m[0] : t;
  }

  var EXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

  function pic(s, cls, eager) {
    var ok = s.image ? "" : " pic-fallback";
    return '<figure class="pic ' + cls + ok + '" data-branch="' + esc(s.branch) + '">' +
      (s.image ? '<img src="' + esc(s.image) + '" alt="' + esc(s.imageAlt || s.headline) + '"' +
        (eager ? ' fetchpriority="high"' : ' loading="lazy"') + '>' : "") +
      '<span class="pic-tag">' + esc(label(s.branch)) + '</span>' +
      '<span class="pic-plate" aria-hidden="true">' + esc(s.branch) + '</span>' +
      (s.imageCredit ? '<figcaption>Photo: ' + esc(s.imageCredit) + '</figcaption>' : "") +
      '</figure>';
  }

  function sourceBadge(s) {
    return isX(s)
      ? '<span class="badge x">𝕏 Dispatch</span>'
      : '<span class="badge outlet">Outlet</span>';
  }
  function metaLine(s) {
    return '<div class="meta">' + sourceBadge(s) +
      '<span class="src">' + esc(s.source) + '</span>' +
      '<time datetime="' + esc(s.sortKey) + '">' + esc(s.published) + '</time></div>';
  }
  function actions(s) {
    return '<div class="actions">' +
      '<button class="btn" data-open="' + esc(s.id) + '">Read full brief</button>' +
      '<a class="btn ghost" href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer">' +
      (isX(s) ? "View post on X " : "Original source ") + EXT + '</a></div>';
  }

  function matches(s) {
    if (state.branch !== "all" && s.branch !== state.branch) return false;
    if (state.type !== "all" && s.sourceType !== state.type) return false;
    var q = state.q.trim().toLowerCase();
    if (!q) return true;
    return [s.headline, s.summary, s.source, s.original, s.branch, label(s.branch)]
      .join(" ").toLowerCase().indexOf(q) !== -1;
  }

  function renderHero(showHero) {
    var hero = $("hero");
    var leads = stories.filter(function (s) { return s.lead; });
    if (!showHero || !leads.length) { hero.hidden = true; hero.innerHTML = ""; return []; }
    var main = leads[0];
    var side = leads.slice(1, 5);
    // top up the side column with the latest non-lead stories if fewer than 4 leads
    if (side.length < 4) {
      stories.forEach(function (s) {
        if (side.length < 4 && s !== main && side.indexOf(s) === -1) side.push(s);
      });
    }
    hero.hidden = false;
    hero.innerHTML =
      '<article class="lead-main">' +
        pic(main, 'pic-hero', true) +
        '<span class="eyebrow">' + esc(label(main.branch)) + '</span>' +
        '<h2><button class="hl-link" data-open="' + esc(main.id) + '">' + esc(main.headline) + '</button></h2>' +
        '<p class="dek">' + esc(main.summary) + '</p>' + metaLine(main) + actions(main) +
      '</article>' +
      '<div class="lead-side">' + side.map(function (s) {
        return '<article class="mini">' + pic(s, 'pic-thumb') + '<div><span class="eyebrow">' + esc(label(s.branch)) + '</span>' +
          '<h3><button class="hl-link" data-open="' + esc(s.id) + '">' + esc(s.headline) + '</button></h3>' +
          metaLine(s) + '</div></article>';
      }).join("") + '</div>';
    return [main].concat(side);
  }

  function renderFeed() {
    var filtered = stories.filter(matches);
    var showHero = state.branch === "all" && state.type === "all" && !state.q.trim();
    var inHero = renderHero(showHero);
    var list = showHero ? filtered.filter(function (s) { return inHero.indexOf(s) === -1; }) : filtered;

    var title = state.q.trim() ? 'Search: “' + state.q.trim() + '”'
      : state.branch === "all" ? (showHero ? "Latest Reports" : "All Reports") : label(state.branch);
    if (state.type === "X") title += " · X Dispatches";
    if (state.type === "Outlet") title += " · News Outlets";
    $("feed-title").textContent = title;
    $("feed-count").textContent = filtered.length + " of " + stories.length + " stories";

    if (!list.length) {
      $("feed").innerHTML = '<div class="empty"><strong>No stories match these filters.</strong><br>Try another branch, source type or search term.</div>';
      return;
    }
    $("feed").innerHTML = list.map(function (s) {
      return '<article class="card' + (isX(s) ? " is-x" : "") + '">' + pic(s, 'pic-card') + '<div>' +
        '<span class="eyebrow">' + esc(label(s.branch)) + '</span>' +
        '<h3><button class="hl-link" data-open="' + esc(s.id) + '">' + highlight(s.headline) + '</button></h3>' +
        '<p>' + highlight(s.summary) + '</p>' + metaLine(s) + actions(s) + '</div></article>';
    }).join("");
  }

  function renderSidebar() {
    var total = stories.length;
    var max = 0, counts = {};
    BRANCH_ORDER.forEach(function (b) {
      counts[b] = stories.filter(function (s) { return s.branch === b; }).length;
      if (counts[b] > max) max = counts[b];
    });
    var outlets = stories.filter(function (s) { return !isX(s); }).length;
    $("breakdown").innerHTML = BRANCH_ORDER.map(function (b) {
      var pct = max ? Math.round(counts[b] / max * 100) : 0;
      return '<button class="bd-row" data-branch-jump="' + esc(b) + '"><div class="bd-top"><span>' + esc(label(b)) +
        '</span><span>' + counts[b] + '</span></div><div class="bar"><i style="width:' + pct + '%"></i></div></button>';
    }).join("") +
      '<div class="bd-total"><span>' + outlets + ' outlet reports</span><span>' + (total - outlets) + ' X dispatches</span></div>';

    var xs = stories.filter(isX).slice(0, 6);
    $("wire").innerHTML = xs.length ? xs.map(function (s) {
      return '<li><div class="w-head"><span class="w-handle">' + esc(s.source.replace(/\s*\(X\)\s*$/, "")) +
        '</span><time datetime="' + esc(s.sortKey) + '">' + esc(s.published) + '</time></div>' +
        '<button class="hl-link" data-open="' + esc(s.id) + '">' + esc(s.headline) + '</button></li>';
    }).join("") : '<li class="muted small">No X dispatches in this edition.</li>';

    var map = {};
    stories.forEach(function (s) {
      if (!map[s.source]) map[s.source] = { name: s.source, type: s.sourceType, n: 0 };
      map[s.source].n++;
    });
    var list = Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return b.n - a.n || a.name.localeCompare(b.name); });
    $("sources").innerHTML = list.map(function (s) {
      return '<li><span><span class="s-name">' + esc(s.name) + '</span></span>' +
        '<span class="s-count">' + (s.type === "X" ? '<span class="badge x">X</span>' : '<span class="badge outlet">Outlet</span>') +
        ' ' + s.n + '</span></li>';
    }).join("");
  }

  // Reader drawer
  var lastFocus = null;
  function openReader(id) {
    var s = stories.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    lastFocus = document.activeElement;
    $("reader-body").innerHTML = pic(s, 'pic-reader') +
      '<span class="eyebrow">' + esc(label(s.branch)) + '</span>' +
      '<h2 id="reader-title">' + esc(s.headline) + '</h2>' + metaLine(s) +
      '<div class="body">' + esc(s.summary) + '</div>' +
      '<div class="orig"><b>Original ' + (isX(s) ? "post" : "report") + ' · ' + esc(s.source) + '</b>' +
      '<a href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer">' + esc(s.original) + '</a></div>' +
      '<a class="btn" href="' + esc(safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer">Read the verified original ' + EXT + '</a>' +
      '<p class="muted small" style="margin-top:22px">TNI Watch summary rewritten from ' + esc(s.source) + '. Key takeaway: ' + esc(firstSentence(s.summary)) + '</p>';
    $("reader").hidden = false;
    document.body.classList.add("noscroll");
    document.querySelector(".reader-close").focus();
    if (history.replaceState) history.replaceState(null, "", "#" + encodeURIComponent(id));
  }
  function closeReader() {
    if ($("reader").hidden) return;
    $("reader").hidden = true;
    document.body.classList.remove("noscroll");
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function setBranch(b) {
    state.branch = b;
    Array.prototype.forEach.call(document.querySelectorAll("#branch-tabs button"), function (btn) {
      var on = btn.getAttribute("data-branch") === b;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    renderFeed();
  }
  function setType(t) {
    state.type = t;
    Array.prototype.forEach.call(document.querySelectorAll("#type-seg button"), function (btn) {
      var on = btn.getAttribute("data-type") === t;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderFeed();
  }

  function bind() {
    $("branch-tabs").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-branch]");
      if (b) setBranch(b.getAttribute("data-branch"));
    });
    $("type-seg").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-type]");
      if (b) setType(b.getAttribute("data-type"));
    });
    var t;
    $("q").addEventListener("input", function (e) {
      clearTimeout(t);
      var v = e.target.value;
      t = setTimeout(function () { state.q = v; renderFeed(); }, 120);
    });
    document.addEventListener("click", function (e) {
      var o = e.target.closest("[data-open]");
      if (o) { e.preventDefault(); openReader(o.getAttribute("data-open")); return; }
      var j = e.target.closest("[data-branch-jump]");
      if (j) {
        setBranch(j.getAttribute("data-branch-jump"));
        document.querySelector(".layout").scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      if (e.target.closest("[data-close]")) closeReader();
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeReader(); });
  }

  function init(data) {
    edition = data;
    stories = (data.stories || []).slice().sort(function (a, b) {
      return Date.parse(b.sortKey) - Date.parse(a.sortKey);
    });
    $("ed-updated").textContent = data.updated || "—";
    $("foot-updated").textContent = data.updated || "";
    $("ed-window").textContent = data.window || "—";
    $("ed-count").textContent = stories.length;
    renderSidebar();
    renderFeed();
    var hash = decodeURIComponent(location.hash.slice(1));
    if (hash) openReader(hash);
  }

  document.addEventListener("error", function (e) {
    var el = e.target;
    if (el && el.tagName === "IMG" && el.closest && el.closest(".pic")) {
      el.closest(".pic").classList.add("pic-fallback");
      el.remove();
    }
  }, true);

  bind();
  fetch("./data/stories.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(init)
    .catch(function (err) {
      $("feed").innerHTML = '<div class="empty"><strong>Could not load this edition.</strong><br>' + esc(err.message) +
        '<br><span class="small">If you opened index.html from disk, serve the folder over HTTP (e.g. <code>python3 -m http.server</code>).</span></div>';
    });
})();
