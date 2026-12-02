/* learnelectronics: the component search engine and "my components" inventory.
   The inventory lives in this browser only (localStorage); export it to move it elsewhere. */
(function () {
  var S = {
    it: { search: "Cerca: nome, sigla, funzione, interfaccia…", all: "Tutte le categorie", mine: "Solo i miei componenti", count: "{n} componenti", none: "Nessun componente corrisponde alla ricerca.",
      ratings: "Alimentazione e limiti", iface: "Interfaccia", pins: "Piedini", chapter: "Capitolo", have: "Nel mio laboratorio", custom: "aggiunto da me",
      addTitle: "Aggiungi un componente tuo", addHelp: "Per sensori, schede e moduli che non hanno una sigla o non sono nel catalogo.", name: "Nome", ratingsPh: "Tensione, corrente…", notes: "Che cos'è, come si collega, a che cosa serve", qty: "Q.tà", add: "Aggiungi ai miei componenti", remove: "Elimina",
      ioTitle: "Esporta o importa l'inventario", ioHelp: "L'inventario resta in questo browser. Per portarlo su un altro dispositivo copia questo testo e incollalo lì.", copy: "Copia", copied: "Copiato", load: "Importa il testo incollato", bad: "Il testo non è un inventario valido.", loaded: "Inventario importato.",
      nostore: "Questo browser non permette di salvare: l'inventario durerà solo finché la pagina resta aperta.", total: "nel tuo laboratorio: {n} tipi diversi, {q} pezzi.",
      cats: { board: "Schede", passive: "Passivi", semi: "Semiconduttori", ic: "Circuiti integrati", sensor: "Sensori", actuator: "Attuatori e driver", display: "Display e LED", power: "Alimentazione", comm: "Comunicazione", proto: "Prototipazione", other: "Altro" } },
    en: { search: "Search: name, part number, function, interface…", all: "All categories", mine: "Only my components", count: "{n} components", none: "No component matches your search.",
      ratings: "Supply and ratings", iface: "Interface", pins: "Pins", chapter: "Chapter", have: "In my lab", custom: "added by me",
      addTitle: "Add a component of your own", addHelp: "For sensors, boards and modules that have no part number or are not in the catalogue.", name: "Name", ratingsPh: "Voltage, current…", notes: "What it is, how to wire it, what it is for", qty: "Qty", add: "Add to my components", remove: "Delete",
      ioTitle: "Export or import the inventory", ioHelp: "The inventory stays in this browser. To move it to another device, copy this text and paste it there.", copy: "Copy", copied: "Copied", load: "Import the pasted text", bad: "This text is not a valid inventory.", loaded: "Inventory imported.",
      nostore: "This browser does not allow saving: the inventory will only last while the page stays open.", total: "in your lab: {n} different kinds, {q} pieces.",
      cats: { board: "Boards", passive: "Passives", semi: "Semiconductors", ic: "Integrated circuits", sensor: "Sensors", actuator: "Actuators and drivers", display: "Displays and LEDs", power: "Power", comm: "Communication", proto: "Prototyping", other: "Other" } }
  };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  window.LE_catalog = function (el, lang, link) {
    var T = S[lang] || S.en, inv = {}, custom = [], canStore = true, query = "", cat = "", mine = false, open = {};
    try { inv = JSON.parse(localStorage.getItem("le-inv") || "{}"); custom = JSON.parse(localStorage.getItem("le-custom") || "[]"); } catch (e) { canStore = false; }
    function save() { try { localStorage.setItem("le-inv", JSON.stringify(inv)); localStorage.setItem("le-custom", JSON.stringify(custom)); } catch (e) { canStore = false; } }
    function pick(value) { var p = String(value).split(" | "); return p.length === 2 ? p[lang === "it" ? 0 : 1] : value; }   // "italiano | English"
    function all() {
      return (window.LE_PARTS || []).map(function (r) {
        return { key: r[0], name: pick(r[0]), cat: r[1], tags: r[2], ratings: pick(r[3]), iface: pick(r[4]), pins: pick(r[5]), text: lang === "it" ? r[6] : r[7], ch: r[8], hay: r.slice(0, 8).join(" ").toLowerCase() };
      }).concat(custom.map(function (c, n) {
        return { key: "custom:" + n, custom: n, name: c.n, cat: c.c || "other", tags: "", ratings: c.v, iface: "", pins: "", text: c.d, hay: [c.n, c.v, c.d].join(" ").toLowerCase() };
      }));
    }
    function qtyOf(p) { return p.custom != null ? (custom[p.custom].q || 0) : (inv[p.key] || 0); }
    function setQty(p, q) {
      q = Math.max(0, q);
      if (p.custom != null) custom[p.custom].q = q; else if (q) inv[p.key] = q; else delete inv[p.key];
      save();
    }

    el.innerHTML = '<div class="parts-bar"><input type="search" aria-label="' + esc(T.search) + '" placeholder="' + esc(T.search) + '">' +
      '<select aria-label="' + esc(T.all) + '"><option value="">' + esc(T.all) + "</option>" + Object.keys(T.cats).map(function (k) { return '<option value="' + k + '">' + esc(T.cats[k]) + "</option>"; }).join("") + "</select>" +
      '<label><input type="checkbox"> ' + esc(T.mine) + '</label></div><p class="parts-count"></p><div class="parts-list"></div>' +
      "<h2>" + esc(T.addTitle) + '</h2><p class="parts-note">' + esc(T.addHelp) + '</p><form class="parts-form"><input name="n" required placeholder="' + esc(T.name) + '" aria-label="' + esc(T.name) + '">' +
      '<select name="c" aria-label="' + esc(T.all) + '">' + Object.keys(T.cats).map(function (k) { return '<option value="' + k + '"' + (k === "sensor" ? " selected" : "") + ">" + esc(T.cats[k]) + "</option>"; }).join("") + "</select>" +
      '<input name="v" placeholder="' + esc(T.ratingsPh) + '" aria-label="' + esc(T.ratings) + '"><input name="q" type="number" min="0" value="1" aria-label="' + esc(T.qty) + '">' +
      '<textarea name="d" placeholder="' + esc(T.notes) + '" aria-label="' + esc(T.notes) + '"></textarea><button type="submit">' + esc(T.add) + "</button></form>" +
      "<h2>" + esc(T.ioTitle) + '</h2><p class="parts-note">' + esc(T.ioHelp) + '</p><div class="parts-io"><textarea spellcheck="false" aria-label="' + esc(T.ioTitle) + '"></textarea><div><button type="button" data-io="copy">' + esc(T.copy) +
      '</button><button type="button" data-io="load">' + esc(T.load) + '</button></div><p class="parts-note" data-io="msg"></p></div>';

    var list = el.querySelector(".parts-list"), count = el.querySelector(".parts-count"), io = el.querySelector(".parts-io textarea"), msg = el.querySelector('[data-io="msg"]');

    function render() {
      var words = query.toLowerCase().split(/\s+/).filter(Boolean);
      var hits = all().filter(function (p) {
        if (cat && p.cat !== cat) return false;
        if (mine && !qtyOf(p) && p.custom == null) return false;
        for (var i = 0; i < words.length; i++) if (p.hay.indexOf(words[i]) < 0) return false;
        return true;
      });
      var kinds = 0, pieces = 0;
      all().forEach(function (p) { var q = qtyOf(p); if (q) { kinds++; pieces += q; } });
      count.textContent = T.count.replace("{n}", hits.length) + " · " + T.total.replace("{n}", kinds).replace("{q}", pieces) + (canStore ? "" : " " + T.nostore);
      list.innerHTML = hits.length ? hits.map(function (p) {
        var q = qtyOf(p), l = p.ch && link ? link(p.ch) : null;
        return '<details class="part" data-key="' + esc(p.key) + '"' + (open[p.key] ? " open" : "") + "><summary><strong>" + esc(p.name) + (q ? ' <span class="own">× ' + q + "</span>" : "") + "</strong>" +
          '<span class="tag">' + esc(T.cats[p.cat] || T.cats.other) + "</span><small>" + esc((p.text || "").split(". ")[0].replace(/\.$/, "")) + ".</small></summary>" +
          '<div class="part-body"><p>' + esc(p.text) + "</p><dl>" +
          (p.ratings ? "<dt>" + T.ratings + "</dt><dd>" + esc(p.ratings) + "</dd>" : "") + (p.iface ? "<dt>" + T.iface + "</dt><dd>" + esc(p.iface) + "</dd>" : "") +
          (p.pins ? "<dt>" + T.pins + '</dt><dd class="pins">' + p.pins.split(", ").map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</dd>" : "") +
          (l ? "<dt>" + T.chapter + '</dt><dd><a href="' + esc(l.href) + '">' + esc(l.title) + "</a></dd>" : "") + "</dl>" +
          '<div class="qty">' + esc(T.have) + ' <button type="button" data-d="-1" aria-label="−">−</button><output>' + q + '</output><button type="button" data-d="1" aria-label="+">+</button>' +
          (p.custom != null ? ' <button type="button" data-del="1">' + esc(T.remove) + "</button>" : "") + "</div></div></details>";
      }).join("") : '<p class="parts-note">' + esc(T.none) + "</p>";
      io.value = JSON.stringify({ inventory: inv, custom: custom });
    }

    list.addEventListener("click", function (e) {
      var card = e.target.closest(".part"), btn = e.target.closest("button");
      if (!card || !btn) return;
      var p = all().filter(function (x) { return x.key === card.dataset.key; })[0];
      if (!p) return;
      open[p.key] = true;
      if (btn.dataset.del) { custom.splice(p.custom, 1); save(); open = {}; }
      else setQty(p, qtyOf(p) + +btn.dataset.d);
      render();
    });
    list.addEventListener("toggle", function (e) { if (e.target.classList && e.target.classList.contains("part")) open[e.target.dataset.key] = e.target.open; }, true);
    el.querySelector('input[type="search"]').addEventListener("input", function (e) { query = e.target.value; render(); });
    el.querySelector(".parts-bar select").addEventListener("change", function (e) { cat = e.target.value; render(); });
    el.querySelector('.parts-bar input[type="checkbox"]').addEventListener("change", function (e) { mine = e.target.checked; render(); });
    el.querySelector(".parts-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target;
      custom.push({ n: f.n.value.trim(), c: f.c.value, v: f.v.value.trim(), d: f.d.value.trim(), q: Math.max(0, +f.q.value || 0) });
      save(); f.reset(); f.q.value = 1; render();
    });
    el.querySelector(".parts-io").addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.io === "copy") {
        try { navigator.clipboard.writeText(io.value).then(function () { msg.textContent = T.copied; }, function () { io.select(); }); } catch (err) { io.select(); }
      } else {
        try {
          var d = JSON.parse(io.value);
          if (!d || typeof d.inventory !== "object" || !Array.isArray(d.custom)) throw 0;
          inv = d.inventory; custom = d.custom.filter(function (c) { return c && typeof c.n === "string"; });
          save(); render(); msg.textContent = T.loaded;
        } catch (err) { msg.textContent = T.bad; }
      }
    });
    render();
  };
})();
