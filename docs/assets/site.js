(function () {
  var root = document.documentElement, LE = window.LE || {};
  var SINGLE = !!LE.single, BASE = LE.root || "";
  var view = document.getElementById("view");
  var toc = document.querySelector(".toc");
  var store = function (key, value) { try { localStorage.setItem(key, value); } catch (e) {} };
  function lang() { return root.lang === "it" ? "it" : "en"; }
  function t(key) { return (LE.T[lang()] || {})[key] || ""; }
  function pages() { var i = window.LE_INDEX || []; return SINGLE ? i[lang()] || [] : i; }
  function link(id) {                      // where a chapter lives, for the current language
    var p = pages().filter(function (x) { return x.s === id; })[0];
    return p ? { href: SINGLE ? "#" + p.g : BASE + p.u, title: p.t } : null;
  }

  function labels() {                      // everything that depends on the language but is not page content
    document.querySelectorAll("[data-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.dataset.aria));
      if (el.tagName === "INPUT") el.placeholder = t(el.dataset.aria);
    });
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      if (b.dataset.setLang === lang()) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.content = t("desc");
  }

  document.getElementById("theme-toggle").addEventListener("click", function () {
    var next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    store("theme", next);
  });
  document.getElementById("menu-toggle").addEventListener("click", function () { document.body.classList.toggle("nav-open"); });
  document.querySelector(".content").addEventListener("click", function () { document.body.classList.remove("nav-open"); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { document.body.classList.remove("nav-open"); closeSearch(); } });

  // ---------------------------------------------------------------- reading progress
  var read = [];
  try { read = JSON.parse(localStorage.getItem("le-read") || "[]"); } catch (e) {}
  function paintRead() {
    document.querySelectorAll("a[data-slug]").forEach(function (a) { a.classList.toggle("read", read.indexOf(a.dataset.slug) >= 0); });
    var p = view.querySelector(".progress");
    if (p) {
      p.querySelector("span").textContent = t("progress").replace("{n}", read.length).replace("{total}", LE.total);
      p.querySelector("button").onclick = function () { read = []; store("le-read", "[]"); paintRead(); };
      p.querySelector("button").hidden = !read.length;
    }
  }

  // ---------------------------------------------------------------- everything a freshly shown page needs
  var watcher = null;
  function enhance() {
    var article = view.querySelector("article");
    var slug = article ? article.dataset.slug : "home";
    document.querySelectorAll(".sidebar a").forEach(function (a) { a.classList.toggle("active", a.dataset.slug === slug); });
    document.querySelectorAll(".sidebar a.active").forEach(function (a) { if (a.offsetParent) a.scrollIntoView({ block: "nearest" }); });

    view.querySelectorAll(".codehilite").forEach(function (block) {
      var btn = document.createElement("button");
      btn.className = "copy-btn";
      btn.type = "button";
      btn.textContent = t("copy");
      btn.addEventListener("click", function () {
        var text = block.querySelector("pre").innerText;
        var done = function () { btn.textContent = t("copied"); setTimeout(function () { btn.textContent = t("copy"); }, 1200); };
        try { navigator.clipboard.writeText(text).then(done, function () {}); } catch (e) {}
      });
      block.appendChild(btn);
    });

    view.querySelectorAll(".lm-demo").forEach(function (el) { if (window.LE_demo) window.LE_demo(el); });
    view.querySelectorAll(".lm-sim").forEach(function (el) { if (window.LE_sim) window.LE_sim(el); });
    view.querySelectorAll(".lm-fig").forEach(function (el) { if (window.LE_fig) window.LE_fig(el); });
    var lab = view.querySelector("#sim-lab");
    if (lab && window.LE_lab) window.LE_lab(lab, window.LE_SIMS || []);
    view.querySelectorAll(".quiz").forEach(function (box) {             // a question: say at once whether the answer is right
      var out = box.querySelector(".quiz-out"), why = box.querySelector(".quiz-why"), all = box.querySelectorAll(".quiz-opts button");
      all.forEach(function (b) {
        b.addEventListener("click", function () {
          var ok = b.dataset.ok === "1";
          all.forEach(function (x) { x.classList.remove("right", "wrong"); x.setAttribute("aria-pressed", x === b); });
          b.classList.add(ok ? "right" : "wrong");
          out.hidden = false; out.textContent = t(ok ? "right" : "wrong"); out.className = "quiz-out " + (ok ? "right" : "wrong");
          if (why) why.hidden = !ok;
        });
      });
    });
    var app = view.querySelector("#parts-app");
    if (app && window.LE_catalog) window.LE_catalog(app, lang(), link);

    var list = toc.querySelector("ul");
    list.innerHTML = "";
    var heads = article ? article.querySelectorAll("h2") : [];
    heads.forEach(function (h) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = "#";
      a.textContent = h.textContent;
      a.addEventListener("click", function (e) { e.preventDefault(); h.scrollIntoView(); });
      li.appendChild(a);
      list.appendChild(li);
    });
    toc.hidden = heads.length < 2;

    if (watcher) watcher.disconnect();
    var pager = view.querySelector(".pager");
    if (article && pager && "IntersectionObserver" in window) {
      watcher = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting && read.indexOf(slug) < 0) {
          read.push(slug);
          store("le-read", JSON.stringify(read));
          paintRead();
        }
      });
      watcher.observe(pager);
    }
    paintRead();
  }

  // ---------------------------------------------------------------- single-file build: pages live in <template>s
  var current = "home", keepNext = false;
  function template(id) { return document.querySelector('template[data-page="' + id + '"][data-lang="' + lang() + '"]'); }
  function show(keepScroll) {
    var hash = ((location.hash || "").slice(1) || "home").replace(/[^a-z0-9-]/g, "");
    // the hash is the page's name in the current language; a link copied in the other language still works
    var named = document.querySelector('template[data-slug="' + hash + '"][data-lang="' + lang() + '"]') ||
      document.querySelector('template[data-slug="' + hash + '"]') || document.querySelector('template[data-page="' + hash + '"]');
    var page = (named && template(named.dataset.page)) || template("home");
    current = page.dataset.page;
    if (keepNext) { keepScroll = true; keepNext = false; }
    view.innerHTML = "";
    view.appendChild(page.content.cloneNode(true));
    document.body.classList.toggle("home", page.dataset.page === "home");
    document.body.classList.remove("nav-open");
    document.title = page.dataset.title;
    if (keepScroll !== true) window.scrollTo(0, 0);
    enhance();
  }
  labels();
  if (SINGLE) {
    window.addEventListener("hashchange", show);
    document.querySelectorAll("[data-set-lang]").forEach(function (b) {
      b.addEventListener("click", function () {
        root.lang = b.dataset.setLang;
        store("le-lang", root.lang);
        labels();
        var slug = template(current).dataset.slug;             // the same page, under its name in the new language
        if (slug !== ((location.hash || "").slice(1) || "home")) { keepNext = true; location.hash = slug; }
        else show(true);
      });
    });
    show();
  } else {
    enhance();
  }

  // ---------------------------------------------------------------- search
  var input = document.getElementById("search-input"), results = document.getElementById("search-results");
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function closeSearch() { results.hidden = true; document.body.classList.remove("search-open"); }
  function search() {
    var q = input.value.trim().toLowerCase();
    if (q.length < 2) { results.hidden = true; return; }
    var words = q.split(/\s+/), hits = [];
    pages().forEach(function (p) {
      var title = p.t.toLowerCase(), text = p.x.toLowerCase(), score = 0;
      for (var i = 0; i < words.length; i++) {
        if (title.indexOf(words[i]) >= 0) score += 10;
        else if (text.indexOf(words[i]) >= 0) score += 1;
        else return;
      }
      var at = Math.max(0, text.indexOf(words[0]) - 50);
      hits.push({ p: p, score: score, snippet: (at ? "… " : "") + p.x.substr(at, 150) + " …" });
    });
    hits.sort(function (a, b) { return b.score - a.score; });
    var mark = new RegExp("(" + words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "gi");
    results.innerHTML = hits.length ? hits.slice(0, 8).map(function (h) {
      return '<a href="' + (SINGLE ? "#" + h.p.g : BASE + h.p.u) + '"><strong>' + esc(h.p.t) + " <span>" + esc(h.p.c) + "</span></strong><small>" +
        esc(h.snippet).replace(mark, "<mark>$1</mark>") + "</small></a>";
    }).join("") : '<p class="search-empty">' + t("none") + ' "' + esc(input.value) + '"</p>';
    results.hidden = false;
  }
  input.addEventListener("input", search);
  input.addEventListener("focus", search);
  input.addEventListener("keydown", function (e) {
    var first = results.querySelector("a");
    if (e.key === "Enter" && first && !results.hidden) { first.click(); }
  });
  results.addEventListener("click", function (e) { if (e.target.closest("a")) { closeSearch(); input.value = ""; } });
  document.addEventListener("click", function (e) { if (!e.target.closest(".search") && !e.target.closest("#search-toggle")) results.hidden = true; });
  document.getElementById("search-toggle").addEventListener("click", function () {
    document.body.classList.toggle("search-open");
    if (document.body.classList.contains("search-open")) input.focus();
  });
})();
