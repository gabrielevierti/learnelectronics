/* learnelectronics: interactive demos. Each demo is a function in D that receives a small kit of helpers. */
(function () {
  var D = {};
  var K = "#dfe6ee", O = "#fe8b3c", DIM = "#7f8fa0", BG = "#0e1318", GREEN = "#6fd08c", BLUE = "#7cc4f8";
  var E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

  // ---------------------------------------------------------------- numbers
  var EN = false;                              // set for every demo from the page language
  function L(it, en) { return EN ? en : it; }
  function dec(s) { return EN ? String(s) : String(s).replace(".", ","); }
  function num(x, digits) { return dec(+(+x).toPrecision(digits || 3)); }
  var RX = null;
  function tr(s) {                             // Italian fragments to English, in a single pass
    if (!EN || s == null) return s;
    if (!RX) {
      var keys = Object.keys(DICT).sort(function (a, b) { return b.length - a.length; });
      RX = new RegExp(keys.map(function (k) {
        var e = k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return /^[A-Za-zÀ-ÿ]{1,10}$/.test(k) ? "(?<![A-Za-zÀ-ÿ])" + e + "(?![A-Za-zÀ-ÿ])" : e;
      }).join("|"), "g");
    }
    return String(s).replace(RX, function (m) { return DICT[m]; });
  }
  function eng(v, unit) {
    if (!isFinite(v)) return "∞ " + unit;
    if (v === 0) return "0 " + unit;
    var p = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]], a = Math.abs(v);
    for (var i = 0; i < p.length; i++) if (a >= p[i][0] * 0.9995 || i === p.length - 1) return num(v / p[i][0]) + " " + p[i][1] + unit;
  }
  function e12(r, up) {                       // nearest E12 value; with up, the nearest one that is not smaller
    var best = null;
    for (var d = -1; d <= 7; d++) E12.forEach(function (m) {
      var v = +(m * Math.pow(10, d)).toPrecision(2);
      if (up && v < r * 0.999) return;
      if (best === null || Math.abs(v - r) < Math.abs(best - r)) best = v;
    });
    return best;
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  // ---------------------------------------------------------------- the kit
  function kit(el, plain) {
    var say = plain ? function (x) { return x; } : tr;   // demos written in both languages skip the dictionary
    el.innerHTML = '<div class="lm-stage"></div><div class="lm-controls"></div><p class="lm-readout" aria-live="polite"></p><p class="lm-caption"></p>';
    var stage = el.children[0], ctr = el.children[1], out = el.children[2], cap = el.children[3];
    var state = {}, draw = function () {};
    function update() { draw(state); }
    function field(label) {
      var l = document.createElement("label");
      l.appendChild(document.createTextNode(say(label) + " "));
      ctr.appendChild(l);
      return l;
    }
    var h = {
      el: el, stage: stage, state: state, update: update,
      alive: function () { return el.isConnected; },
      caption: function (t) { cap.textContent = say(t); },
      readout: function (t) { out.innerHTML = say(t); out.hidden = !t; },
      svg: function (w, hh, inner) { stage.innerHTML = '<svg viewBox="0 0 ' + w + " " + hh + '" role="img">' + say(inner) + "</svg>"; },
      html: function (inner) { stage.innerHTML = '<div class="lm-html">' + say(inner) + "</div>"; return stage.firstChild; },
      canvas: function (w, hh) {
        var c = document.createElement("canvas"), dpr = Math.min(window.devicePixelRatio || 1, 2);
        c.width = w * dpr; c.height = hh * dpr;
        stage.appendChild(c);
        var g = c.getContext("2d");
        g.scale(dpr, dpr);
        g.W = w; g.H = hh; c.style.touchAction = "pan-y";
        var plain = g.fillText.bind(g);
        g.fillText = function (t, x, y) { plain(say(String(t)), x, y); };
        return g;
      },
      // opt.log: logarithmic slider, values rounded to two significant digits
      slider: function (key, label, min, max, step, val, show, opt) {
        var log = opt && opt.log, l = field(label), i = document.createElement("input"), o = document.createElement("output");
        i.type = "range";
        if (log) { i.min = Math.log10(min); i.max = Math.log10(max); i.step = 0.01; i.value = Math.log10(val); }
        else { i.min = min; i.max = max; i.step = step; i.value = val; }
        var read = function () { return log ? +Math.pow(10, +i.value).toPrecision(2) : +i.value; };
        var sync = function () { state[key] = read(); o.textContent = show ? show(state[key]) : num(state[key]); };
        i.addEventListener("input", function () { sync(); update(); });
        l.appendChild(i); l.appendChild(o);
        sync();
      },
      select: function (key, label, options, val) {
        var l = field(label), s = document.createElement("select");
        options.forEach(function (op) {
          var e = document.createElement("option");
          e.value = op[0]; e.textContent = say(String(op[1]));
          s.appendChild(e);
        });
        s.value = val;
        state[key] = s.value;
        s.addEventListener("change", function () { state[key] = s.value; update(); });
        l.appendChild(s);
      },
      check: function (key, label, val) {
        var l = field(label), i = document.createElement("input");
        l.className = "lm-check";
        i.type = "checkbox"; i.checked = !!val;
        state[key] = !!val;
        i.addEventListener("change", function () { state[key] = i.checked; update(); });
        l.appendChild(i);
      },
      text: function (key, label, val, max) {
        var l = field(label), i = document.createElement("input");
        i.type = "text"; i.value = val; i.maxLength = max;
        state[key] = val;
        i.addEventListener("input", function () { state[key] = i.value; update(); });
        l.appendChild(i);
      },
      button: function (label, fn) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "lm-btn"; b.textContent = say(label);
        b.addEventListener("click", function () { fn(); update(); });
        ctr.appendChild(b);
      },
      onDraw: function (fn) { draw = fn; update(); },
      // run fn(time in seconds) every frame while the demo is on the page
      animate: function (fn) {
        var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
        function tick(t) { if (!el.isConnected) return; fn(t / 1000); if (!still) requestAnimationFrame(tick); }
        requestAnimationFrame(tick);
      }
    };
    return h;
  }

  // ---------------------------------------------------------------- schematic symbols, as SVG strings
  function wire(pts, color) { return '<polyline points="' + pts.join(" ") + '" fill="none" stroke="' + (color || K) + '" stroke-width="2" stroke-linejoin="round"/>'; }
  function txt(x, y, s, anchor, color, size) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || "start") + '" fill="' + (color || K) + '" font-size="' + (size || 14) +
      '" font-family="ui-monospace,Menlo,Consolas,monospace">' + s + "</text>";
  }
  function resV(x, y, label, color) {          // vertical resistor from (x, y) to (x, y + 60)
    return wire([x, y, x, y + 10]) + '<rect x="' + (x - 9) + '" y="' + (y + 10) + '" width="18" height="40" fill="' + BG + '" stroke="' + (color || K) + '" stroke-width="2"/>' +
      wire([x, y + 50, x, y + 60]) + (label ? txt(x + 18, y + 35, label) : "");
  }
  function resH(x, y, label) {                 // horizontal resistor from (x, y) to (x + 60, y)
    return wire([x, y, x + 10, y]) + '<rect x="' + (x + 10) + '" y="' + (y - 9) + '" width="40" height="18" fill="' + BG + '" stroke="' + K + '" stroke-width="2"/>' +
      wire([x + 50, y, x + 60, y]) + (label ? txt(x + 30, y - 16, label, "middle") : "");
  }
  function batt(x, y, label) {                 // vertical source from (x, y) to (x, y + 60), plus on top
    return wire([x, y, x, y + 25]) + wire([x - 14, y + 25, x + 14, y + 25]) +
      '<line x1="' + (x - 7) + '" y1="' + (y + 35) + '" x2="' + (x + 7) + '" y2="' + (y + 35) + '" stroke="' + K + '" stroke-width="4"/>' +
      wire([x, y + 35, x, y + 60]) + txt(x - 22, y + 22, "+", "middle", O) + (label ? txt(x - 24, y + 48, label, "end") : "");
  }
  function gnd(x, y) { return wire([x - 12, y, x + 12, y]) + wire([x - 7, y + 5, x + 7, y + 5]) + wire([x - 2, y + 10, x + 2, y + 10]); }
  function led(x, y, color, glow) {            // vertical LED from (x, y) to (x, y + 60), anode on top
    return wire([x, y, x, y + 20]) + (glow > 0 ? '<circle cx="' + x + '" cy="' + (y + 30) + '" r="' + (14 + 22 * glow) + '" fill="' + color + '" opacity="' + (0.15 + 0.3 * glow) + '"/>' : "") +
      '<polygon points="' + [x - 11, y + 20, x + 11, y + 20, x, y + 38].join(" ") + '" fill="' + (glow > 0 ? color : BG) + '" stroke="' + K + '" stroke-width="2"/>' +
      wire([x - 11, y + 38, x + 11, y + 38]) + wire([x, y + 38, x, y + 60]) +
      wire([x + 16, y + 24, x + 26, y + 16]) + wire([x + 18, y + 34, x + 28, y + 26]);
  }
  function dot(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="3.5" fill="' + K + '"/>'; }

  // ---------------------------------------------------------------- canvas plots
  function frame(g, xlabel, ylabel) {
    var b = { l: 52, t: 16, r: g.W - 16, b: g.H - 34 };
    g.clearRect(0, 0, g.W, g.H);
    g.strokeStyle = "#2a3643"; g.lineWidth = 1;
    g.strokeRect(b.l, b.t, b.r - b.l, b.b - b.t);
    g.fillStyle = DIM; g.font = "12px ui-monospace,Menlo,Consolas,monospace";
    g.textAlign = "center"; g.fillText(xlabel, (b.l + b.r) / 2, g.H - 8);
    g.save(); g.translate(13, (b.t + b.b) / 2); g.rotate(-Math.PI / 2); g.fillText(ylabel, 0, 0); g.restore();
    return b;
  }
  function tick(g, b, fx, fy, label, axis) {    // fx, fy in 0..1 of the plot box
    var x = b.l + fx * (b.r - b.l), y = b.b - fy * (b.b - b.t);
    g.fillStyle = DIM; g.font = "11px ui-monospace,Menlo,Consolas,monospace";
    if (axis === "x") { g.textAlign = "center"; g.fillText(label, x, b.b + 14); }
    else { g.textAlign = "right"; g.fillText(label, b.l - 6, y + 4); }
    g.strokeStyle = "#1f2933"; g.beginPath();
    if (axis === "x") { g.moveTo(x, b.t); g.lineTo(x, b.b); } else { g.moveTo(b.l, y); g.lineTo(b.r, y); }
    g.stroke();
  }
  function curve(g, b, f, color, steps) {       // f maps 0..1 to 0..1
    g.strokeStyle = color; g.lineWidth = 2.2; g.beginPath();
    steps = steps || 240;
    for (var i = 0; i <= steps; i++) {
      var x = b.l + (i / steps) * (b.r - b.l), y = b.b - clamp(f(i / steps), 0, 1) * (b.b - b.t);
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.stroke();
  }
  function hline(g, b, fy, color, label) {
    var y = b.b - fy * (b.b - b.t);
    g.strokeStyle = color; g.setLineDash([5, 5]); g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(b.l, y); g.lineTo(b.r, y); g.stroke(); g.setLineDash([]);
    if (label) { g.fillStyle = color; g.textAlign = "right"; g.font = "12px ui-monospace,Menlo,Consolas,monospace"; g.fillText(label, b.r - 6, y - 6); }
  }
  function bars(h, items, unit) {               // horizontal bars, items: [label, value, color]
    var max = Math.max.apply(null, items.map(function (i) { return i[1]; })) || 1, s = "";
    items.forEach(function (it, n) {
      var y = 22 + n * 46, w = Math.max(2, 330 * it[1] / max);
      s += txt(16, y + 5, it[0], "start", DIM, 13) + '<rect x="16" y="' + (y + 12) + '" width="' + w + '" height="16" rx="4" fill="' + it[2] + '"/>' +
        txt(24 + w, y + 25, eng(it[1], unit), "start", K, 13);
    });
    h.svg(520, 16 + items.length * 46, s);
  }

  // ================================================================ fundamentals
  D.ohm = function (h) {
    h.slider("v", "Tensione", 1, 24, 0.5, 9, function (v) { return num(v) + " V"; });
    h.slider("r", "Resistenza", 10, 100000, 0, 470, function (v) { return eng(v, "Ω"); }, { log: true });
    h.caption("Alza la tensione o abbassa la resistenza: la corrente aumenta, e i pallini che la rappresentano corrono più veloci.");
    var dots = [], speed = 0, phase = 0, last = 0, N = 16;
    function pos(t) {                            // a point on the loop, clockwise from the top left corner
      t = ((t % 880) + 880) % 880;
      if (t < 290) return [110 + t, 40];
      if (t < 440) return [400, 40 + t - 290];
      if (t < 730) return [400 - (t - 440), 190];
      return [110, 190 - (t - 730)];
    }
    h.onDraw(function (s) {
      var i = s.v / s.r, p = s.v * i, c = "";
      for (var n = 0; n < N; n++) c += '<circle r="4" fill="' + O + '"/>';
      h.svg(520, 230, wire([110, 85, 110, 40, 400, 40, 400, 85]) + wire([400, 145, 400, 190, 110, 190, 110, 145]) +
        "<g>" + c + "</g>" + batt(110, 85, num(s.v) + " V") + resV(400, 85, eng(s.r, "Ω")) +
        txt(255, 28, "I = " + eng(i, "A"), "middle", O) + txt(255, 214, "verso convenzionale: dal + al −", "middle", DIM, 12));
      dots = h.stage.querySelectorAll("g circle");
      speed = 30 + 60 * clamp(Math.log10(i * 1000 + 1), 0, 3.5);
      h.readout("I = V / R = " + num(s.v) + " V / " + eng(s.r, "Ω") + " = <b>" + eng(i, "A") + "</b> &nbsp; P = V × I = <b>" + eng(p, "W") + "</b>" +
        (p > 0.25 ? '<br><span class="bad">Una normale resistenza da ¼ W qui si surriscalda: ne serve una da almeno ' + eng(p * 2, "W") + ".</span>" : ""));
    });
    h.animate(function (t) {
      phase += (t - (last || t)) * speed; last = t;
      for (var n = 0; n < dots.length; n++) { var q = pos(phase + n * 880 / N); dots[n].setAttribute("cx", q[0]); dots[n].setAttribute("cy", q[1]); }
    });
  };

  D.series = function (h) {
    h.select("mode", "Collegamento", [["s", "in serie"], ["p", "in parallelo"]], "s");
    h.slider("v", "Tensione", 1, 24, 0.5, 9, function (v) { return num(v) + " V"; });
    ["r1", "r2", "r3"].forEach(function (k, n) {
      h.slider(k, "R" + (n + 1), 10, 100000, 0, [220, 470, 1000][n], function (v) { return eng(v, "Ω"); }, { log: true });
    });
    h.caption("In serie le resistenze si sommano e la tensione si divide. In parallelo la tensione è la stessa su tutte e si divide la corrente.");
    h.onDraw(function (s) {
      var r = [s.r1, s.r2, s.r3], req, g, rows;
      if (s.mode === "s") {
        req = r[0] + r[1] + r[2];
        g = wire([40, 60, 80, 60]) + resH(80, 60, "R1") + wire([140, 60, 190, 60]) + resH(190, 60, "R2") + wire([250, 60, 300, 60]) + resH(300, 60, "R3") + wire([360, 60, 480, 60]);
        rows = r.map(function (x, n) { return "V" + (n + 1) + " = <b>" + eng(s.v * x / req, "V") + "</b>"; }).join(" &nbsp; ");
      } else {
        req = 1 / (1 / r[0] + 1 / r[1] + 1 / r[2]);
        g = wire([40, 30, 480, 30]) + wire([40, 110, 480, 110]) + [150, 260, 370].map(function (x, n) {
          return wire([x, 30, x, 40]) + resV(x, 40, "R" + (n + 1)) + wire([x, 100, x, 110]) + dot(x, 30) + dot(x, 110);
        }).join("");
        rows = r.map(function (x, n) { return "I" + (n + 1) + " = <b>" + eng(s.v / x, "A") + "</b>"; }).join(" &nbsp; ");
      }
      h.svg(520, s.mode === "s" ? 100 : 140, g);
      h.readout("R equivalente = <b>" + eng(req, "Ω") + "</b> &nbsp; I totale = <b>" + eng(s.v / req, "A") + "</b><br>" + rows);
    });
  };

  D.divider = function (h) {
    h.slider("v", "Vin", 1, 24, 0.1, 5, function (v) { return num(v) + " V"; });
    h.slider("r1", "R1", 100, 1000000, 0, 1000, function (v) { return eng(v, "Ω"); }, { log: true });
    h.slider("r2", "R2", 100, 1000000, 0, 2000, function (v) { return eng(v, "Ω"); }, { log: true });
    h.caption("Con R1 = 1 kΩ e R2 = 2 kΩ un segnale a 5 V scende a 3,3 V: è il modo classico di portare un'uscita a 5 V su un ingresso dell'ESP32.");
    h.onDraw(function (s) {
      var vo = s.v * s.r2 / (s.r1 + s.r2), i = s.v / (s.r1 + s.r2);
      h.svg(520, 250, txt(200, 24, "Vin = " + num(s.v) + " V", "middle", O) + wire([200, 32, 200, 45]) + resV(200, 45, "R1 = " + eng(s.r1, "Ω")) +
        wire([200, 105, 200, 135]) + dot(200, 120) + wire([200, 120, 330, 120]) + txt(340, 125, "Vout = " + eng(vo, "V"), "start", O) +
        resV(200, 135, "R2 = " + eng(s.r2, "Ω")) + wire([200, 195, 200, 215]) + gnd(200, 215));
      h.readout("Vout = Vin × R2 / (R1 + R2) = <b>" + eng(vo, "V") + "</b> &nbsp; corrente nel partitore = <b>" + eng(i, "A") + "</b>");
    });
  };

  D.ac = function (h) {
    var g = h.canvas(640, 260);
    h.slider("vp", "Tensione di picco", 1, 325, 1, 325, function (v) { return num(v) + " V"; });
    h.slider("f", "Frequenza", 10, 100, 1, 50, function (v) { return num(v) + " Hz"; });
    h.caption("La presa di casa in Italia: 325 V di picco a 50 Hz, cioè i famosi 230 V efficaci.");
    h.onDraw(function (s) {
      var b = frame(g, "tempo (ms)", "tensione");
      [0, 0.25, 0.5, 0.75, 1].forEach(function (f) { tick(g, b, f, 0, num(f * 100), "x"); });
      tick(g, b, 0, 0.5, "0 V", "y"); tick(g, b, 0, 1, "+325", "y"); tick(g, b, 0, 0, "−325", "y");
      var rms = s.vp / Math.SQRT2;
      hline(g, b, 0.5 + rms / 650, GREEN, "Vrms");
      curve(g, b, function (x) { return 0.5 + s.vp * Math.sin(2 * Math.PI * s.f * x * 0.1) / 650; }, O, 600);
      h.readout("Vrms = Vp / √2 = <b>" + num(rms) + " V</b> &nbsp; Vpp = <b>" + num(2 * s.vp) + " V</b> &nbsp; periodo T = 1 / f = <b>" + eng(1 / s.f, "s") + "</b>");
    });
  };

  // ================================================================ passive components
  var COLORS = [["nero", "#16181b"], ["marrone", "#7a4a21"], ["rosso", "#d63a2f"], ["arancione", "#f08a24"], ["giallo", "#f2d235"],
    ["verde", "#3aa655"], ["blu", "#2f6fd6"], ["viola", "#8a4fd0"], ["grigio", "#8d949b"], ["bianco", "#f4f4f4"], ["oro", "#c9a227"], ["argento", "#b9c0c7"]];
  D.colorcode = function (h) {
    var digits = COLORS.slice(0, 10).map(function (c, n) { return [n, n + " " + c[0]]; });
    h.select("a", "1ª fascia", digits.slice(1), 4);
    h.select("b", "2ª fascia", digits, 7);
    h.select("m", "Moltiplicatore", [[0, "×1 nero"], [1, "×10 marrone"], [2, "×100 rosso"], [3, "×1 k arancione"], [4, "×10 k giallo"], [5, "×100 k verde"], [6, "×1 M blu"], [10, "×0,1 oro"], [11, "×0,01 argento"]], 2);
    h.select("t", "Tolleranza", [[1, "±1% marrone"], [2, "±2% rosso"], [10, "±5% oro"], [11, "±10% argento"]], 10);
    h.caption("Le prime due fasce sono le cifre, la terza dice per quanto moltiplicarle, l'ultima (più staccata) è la tolleranza.");
    h.onDraw(function (s) {
      var m = +s.m, mult = m === 10 ? 0.1 : m === 11 ? 0.01 : Math.pow(10, m);
      var r = (+s.a * 10 + +s.b) * mult, tol = { 1: 1, 2: 2, 10: 5, 11: 10 }[s.t];
      var band = function (x, c) { return '<rect x="' + x + '" y="44" width="18" height="72" fill="' + COLORS[c][1] + '"/>'; };
      h.svg(520, 160, wire([40, 80, 150, 80]) + wire([370, 80, 480, 80]) + '<rect x="150" y="44" width="220" height="72" rx="20" fill="#d9c49a"/>' +
        band(185, +s.a) + band(222, +s.b) + band(259, m) + band(322, +s.t) + txt(260, 146, eng(r, "Ω") + " ±" + tol + "%", "middle", O, 17));
      h.readout(s.a + "" + s.b + " × " + dec(String(mult)) + " = <b>" + eng(r, "Ω") + "</b> ±" + tol + "% &nbsp; valore reale tra <b>" +
        eng(r * (1 - tol / 100), "Ω") + "</b> e <b>" + eng(r * (1 + tol / 100), "Ω") + "</b>");
    });
  };

  D.capcode = function (h) {
    h.text("code", "Codice stampato", "104", 3);
    h.caption("Sui condensatori ceramici c'è un codice di tre cifre: le prime due sono il valore, la terza il numero di zeri, tutto in picofarad.");
    h.onDraw(function (s) {
      var ok = /^\d{2,3}$/.test(s.code), pf = ok ? (s.code.length === 2 ? +s.code : +s.code.slice(0, 2) * Math.pow(10, +s.code[2])) : 0;
      h.svg(520, 130, wire([240, 96, 240, 124]) + wire([280, 96, 280, 124]) + '<ellipse cx="260" cy="58" rx="48" ry="42" fill="#c98a3a"/>' + txt(260, 65, ok ? s.code : "?", "middle", "#2a1a08", 22));
      h.readout(ok ? (s.code.length === 3 ? s.code.slice(0, 2) + " seguito da " + s.code[2] + " zeri = " : "") + num(pf, 6) + " pF = <b>" + eng(pf * 1e-12, "F") + "</b>"
        : '<span class="bad">Scrivi due o tre cifre, per esempio 104, 223 o 47.</span>');
    });
  };

  D.rc = function (h) {
    var g = h.canvas(640, 260);
    h.select("mode", "Fase", [["c", "carica"], ["d", "scarica"]], "c");
    h.slider("r", "R", 100, 1000000, 0, 10000, function (v) { return eng(v, "Ω"); }, { log: true });
    h.slider("c", "C", 1e-9, 1e-3, 0, 1e-4, function (v) { return eng(v, "F"); }, { log: true });
    h.caption("Dopo una costante di tempo τ il condensatore è al 63% della tensione finale, dopo 5τ lo si considera carico.");
    h.onDraw(function (s) {
      var tau = s.r * s.c, b = frame(g, "tempo", "tensione sul condensatore");
      for (var n = 0; n <= 5; n++) tick(g, b, n / 5, 0, n ? n + "τ" : "0", "x");
      tick(g, b, 0, 0, "0%", "y"); tick(g, b, 0, 1, "100%", "y");
      var level = s.mode === "c" ? 1 - Math.exp(-1) : Math.exp(-1);
      hline(g, b, level, GREEN, Math.round(level * 100) + "% a t = τ");
      curve(g, b, function (x) { var e = Math.exp(-x * 5); return s.mode === "c" ? 1 - e : e; }, O);
      h.readout("τ = R × C = " + eng(s.r, "Ω") + " × " + eng(s.c, "F") + " = <b>" + eng(tau, "s") + "</b> &nbsp; " +
        (s.mode === "c" ? "carico" : "scarico") + " al 99% dopo 5τ = <b>" + eng(5 * tau, "s") + "</b>");
    });
  };

  D.filter = function (h) {
    var g = h.canvas(640, 260);
    h.select("mode", "Tipo", [["lp", "passa-basso"], ["hp", "passa-alto"]], "lp");
    h.slider("r", "R", 100, 1000000, 0, 1600, function (v) { return eng(v, "Ω"); }, { log: true });
    h.slider("c", "C", 1e-9, 1e-4, 0, 1e-7, function (v) { return eng(v, "F"); }, { log: true });
    h.caption("Alla frequenza di taglio il segnale è sceso a circa il 70% (−3 dB). Oltre, un filtro RC perde 20 dB ogni decade.");
    h.onDraw(function (s) {
      var fc = 1 / (2 * Math.PI * s.r * s.c), b = frame(g, "frequenza", "guadagno (dB)");
      ["1 Hz", "10", "100", "1 k", "10 k", "100 k", "1 M"].forEach(function (l, n) { tick(g, b, n / 6, 0, l, "x"); });
      [0, -20, -40, -60].forEach(function (db) { tick(g, b, 0, 1 + db / 60 * 0.92 - 0.04, db + "", "y"); });
      hline(g, b, 1 - 3 / 60 * 0.92 - 0.04, GREEN, "−3 dB");
      curve(g, b, function (x) {
        var k = Math.pow(10, x * 6) / fc, gain = s.mode === "lp" ? 1 / Math.sqrt(1 + k * k) : k / Math.sqrt(1 + k * k);
        return 1 + 20 * Math.log10(gain) / 60 * 0.92 - 0.04;
      }, O);
      h.readout("fc = 1 / (2π × R × C) = <b>" + eng(fc, "Hz") + "</b> &nbsp; " + (s.mode === "lp" ? "passano le frequenze sotto fc" : "passano le frequenze sopra fc"));
    });
  };

  // ================================================================ semiconductors
  var LEDS = { rosso: [2.0, "#ff4a3d"], giallo: [2.1, "#ffd23d"], verde: [2.2, "#58e06b"], blu: [3.1, "#4d8dff"], bianco: [3.1, "#f4f7ff"] };
  D.led = function (h) {
    h.slider("v", "Alimentazione", 3, 24, 0.1, 5, function (v) { return num(v) + " V"; });
    h.select("col", "LED", Object.keys(LEDS).map(function (k) { return [k, k + " (" + num(LEDS[k][0]) + " V)"]; }), "rosso");
    h.slider("i", "Corrente voluta", 1, 30, 1, 15, function (v) { return v + " mA"; });
    h.caption("La resistenza si prende tutta la tensione che il LED non usa. Senza di lei la corrente la decide il caso, e il LED muore.");
    h.onDraw(function (s) {
      var vf = LEDS[s.col][0], color = LEDS[s.col][1], ok = s.v > vf + 0.05;
      var r = (s.v - vf) / (s.i / 1000), std = ok ? e12(r, true) : 0, real = ok ? (s.v - vf) / std : 0;
      h.svg(520, 250, txt(200, 24, "+" + num(s.v) + " V", "middle", O) + wire([200, 32, 200, 45]) + resV(200, 45, ok ? "R = " + eng(std, "Ω") : "R") +
        led(200, 105, color, ok ? clamp(real / 0.03, 0.05, 1) : 0) + txt(238, 150, "Vf = " + num(vf) + " V", "start", DIM, 13) + wire([200, 165, 200, 215]) + gnd(200, 215));
      h.readout(ok ? "R = (V − Vf) / I = (" + num(s.v) + " − " + num(vf) + ") V / " + s.i + " mA = <b>" + eng(r, "Ω") + "</b><br>valore commerciale (serie E12) = <b>" + eng(std, "Ω") +
        "</b> &nbsp; corrente reale = <b>" + eng(real, "A") + "</b> &nbsp; potenza sulla resistenza = <b>" + eng(real * real * std, "W") + "</b>"
        : '<span class="bad">' + num(s.v) + " V non bastano: questo LED vuole almeno " + num(vf) + " V per accendersi.</span>");
    });
  };

  D.bjt = function (h) {
    h.slider("ic", "Corrente del carico", 10, 1000, 10, 200, function (v) { return v + " mA"; });
    h.slider("hfe", "Guadagno hFE", 30, 300, 10, 100);
    h.select("vin", "Pin del microcontrollore", [["5", "5 V (Arduino Uno)"], ["3.3", "3,3 V (ESP32)"]], "5");
    h.caption("Per usarlo come interruttore il transistor va saturato: si dà alla base circa tre volte la corrente minima.");
    h.onDraw(function (s) {
      var ib = s.ic / s.hfe, drive = ib * 3, rb = (+s.vin - 0.7) / (drive / 1000), std = e12(rb), limit = s.vin === "5" ? 20 : 12;
      h.readout("Ib minima = Ic / hFE = <b>" + num(ib) + " mA</b> &nbsp; con margine ×3 = <b>" + num(drive) + " mA</b><br>Rb = (" + dec(s.vin) +
        " − 0,7) V / " + num(drive) + " mA = <b>" + eng(rb, "Ω") + "</b> → valore commerciale <b>" + eng(std, "Ω") + "</b>" +
        (drive > limit ? '<br><span class="bad">Sono più di ' + limit + " mA: troppo per un pin. Per questo carico usa un MOSFET logic-level.</span>" : '<br><span class="ok">Il pin regge senza problemi.</span>'));
    });
  };

  D.opamp = function (h) {
    var g = h.canvas(640, 260);
    h.select("mode", "Configurazione", [["n", "non invertente"], ["i", "invertente"]], "n");
    h.slider("rf", "Rf", 1000, 1000000, 0, 10000, function (v) { return eng(v, "Ω"); }, { log: true });
    h.slider("rg", "R1", 1000, 100000, 0, 1000, function (v) { return eng(v, "Ω"); }, { log: true });
    h.slider("vin", "Ampiezza ingresso", 0.05, 2, 0.05, 0.5, function (v) { return num(v) + " V"; });
    h.caption("Alimentazione ±9 V. Se guadagno × ingresso supera quello che l'alimentazione può dare, l'uscita si appiattisce: è il clipping.");
    h.onDraw(function (s) {
      var gain = s.mode === "n" ? 1 + s.rf / s.rg : -s.rf / s.rg, peak = Math.abs(gain) * s.vin, clip = peak > 8, b = frame(g, "tempo", "tensione");
      tick(g, b, 0, 0.5, "0 V", "y"); tick(g, b, 0, 0.5 + 8 / 20, "+8", "y"); tick(g, b, 0, 0.5 - 8 / 20, "−8", "y");
      curve(g, b, function (x) { return 0.5 + s.vin * Math.sin(x * 4 * Math.PI) / 20; }, BLUE);
      curve(g, b, function (x) { return 0.5 + clamp(gain * s.vin * Math.sin(x * 4 * Math.PI), -8, 8) / 20; }, O);
      h.readout("guadagno = " + (s.mode === "n" ? "1 + Rf / R1" : "−Rf / R1") + " = <b>" + num(gain) + "</b> &nbsp; uscita di picco = <b>" + num(Math.min(peak, 8)) + " V</b> " +
        (clip ? '<span class="bad">(in clipping)</span>' : "") + '<br><span style="color:' + BLUE + '">— ingresso</span> &nbsp; <span style="color:' + O + '">— uscita</span>');
    });
  };

  // ================================================================ digital
  D.bits = function (h) {
    var bits = [0, 0, 1, 0, 1, 0, 1, 0];
    h.caption("Clicca i bit. Ogni posizione vale il doppio di quella alla sua destra: 42 è 32 + 8 + 2.");
    function paint() {
      var box = h.html('<div class="bits">' + bits.map(function (b, n) {
        return '<button type="button" class="' + (b ? "on" : "") + '" data-n="' + n + '" aria-pressed="' + !!b + '">' + b + "<small>" + Math.pow(2, 7 - n) + "</small></button>";
      }).join("") + "</div>");
      box.querySelectorAll("button").forEach(function (btn) {
        btn.addEventListener("click", function () { bits[+btn.dataset.n] ^= 1; paint(); });
      });
      var v = parseInt(bits.join(""), 2), parts = bits.map(function (b, n) { return b ? Math.pow(2, 7 - n) : 0; }).filter(Boolean);
      h.readout("binario <b>0b" + bits.join("") + "</b> &nbsp; decimale <b>" + v + "</b> &nbsp; esadecimale <b>0x" + (v < 16 ? "0" : "") + v.toString(16).toUpperCase() + "</b><br>" +
        (parts.length ? parts.join(" + ") + " = " + v : "tutti i bit a zero"));
    }
    paint();
  };

  D.gates = function (h) {
    var F = { AND: function (a, b) { return a & b; }, OR: function (a, b) { return a | b; }, XOR: function (a, b) { return a ^ b; },
      NAND: function (a, b) { return 1 - (a & b); }, NOR: function (a, b) { return 1 - (a | b); }, NOT: function (a) { return 1 - a; } };
    h.select("g", "Porta", Object.keys(F).map(function (k) { return [k, k]; }), "AND");
    h.check("a", "A", true);
    h.check("b", "B", false);
    h.caption("Scegli una porta e cambia gli ingressi: la riga evidenziata della tabella della verità è quella attiva.");
    h.onDraw(function (s) {
      var one = s.g === "NOT", a = +s.a, b = +s.b, rows = "";
      (one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]]).forEach(function (r) {
        var now = r[0] === a && (one || r[1] === b);
        rows += '<tr class="' + (now ? "now" : "") + '"><td>' + r[0] + "</td>" + (one ? "" : "<td>" + r[1] + "</td>") + "<td>" + F[s.g](r[0], r[1]) + "</td></tr>";
      });
      h.html('<table class="truth"><tr><th>A</th>' + (one ? "" : "<th>B</th>") + "<th>uscita</th></tr>" + rows + "</table>");
      h.readout(s.g + (one ? "(A = " + a + ")" : "(A = " + a + ", B = " + b + ")") + " = <b>" + F[s.g](a, b) + "</b>");
    });
  };

  D.pullup = function (h) {
    h.select("cfg", "Resistenza", [["none", "nessuna (pin flottante)"], ["up", "pull-up verso Vcc"], ["down", "pull-down verso GND"]], "none");
    h.check("pressed", "Pulsante premuto", false);
    h.caption("Senza resistenza, a pulsante rilasciato il pin non è collegato a niente e legge valori a caso. Con il pull-up il pulsante va verso GND, con il pull-down verso Vcc.");
    var noise = 1;
    function paint() {
      var s = h.state, level, why;
      if (s.cfg === "up") { level = s.pressed ? 0 : 1; why = s.pressed ? "il pulsante porta il pin a GND" : "la resistenza tiene il pin a Vcc"; }
      else if (s.cfg === "down") { level = s.pressed ? 1 : 0; why = s.pressed ? "il pulsante porta il pin a Vcc" : "la resistenza tiene il pin a GND"; }
      else if (s.pressed) { level = 0; why = "il pulsante porta il pin a GND"; }
      else { level = noise; why = "nessuno decide il livello: il pin raccoglie disturbi"; }
      var floating = s.cfg === "none" && !s.pressed;
      h.svg(520, 120, txt(260, 62, "digitalRead() = " + (level ? "HIGH" : "LOW"), "middle", floating ? "#ff8f80" : level ? O : BLUE, 30) + txt(260, 96, why, "middle", DIM, 14));
      h.readout(s.cfg === "up" ? "Logica invertita: premuto = <b>LOW</b>, rilasciato = <b>HIGH</b>. È il caso di INPUT_PULLUP."
        : s.cfg === "down" ? "Logica diretta: premuto = <b>HIGH</b>, rilasciato = <b>LOW</b>." : '<span class="bad">Da evitare sempre: la lettura a pulsante rilasciato è imprevedibile.</span>');
    }
    h.onDraw(paint);
    var timer = setInterval(function () {
      if (!h.alive()) { clearInterval(timer); return; }
      if (h.state.cfg === "none" && !h.state.pressed) { noise = Math.random() < 0.5 ? 0 : 1; paint(); }
    }, 260);
  };

  D.adc = function (h) {
    var B = { uno: [10, 5, "Arduino Uno"], esp: [12, 3.3, "ESP32"], b8: [8, 5, "ADC a 8 bit"] };
    h.select("board", "Convertitore", [["uno", "Arduino Uno: 10 bit, 5 V"], ["esp", "ESP32: 12 bit, 3,3 V"], ["b8", "ADC a 8 bit, 5 V"]], "uno");
    h.slider("f", "Tensione sul pin", 0, 1, 0.001, 0.5, function () { return ""; });
    h.caption("L'ADC divide l'intervallo da 0 a Vref in 2ⁿ gradini e restituisce il numero del gradino in cui cade la tensione.");
    h.onDraw(function (s) {
      var bits = B[s.board][0], ref = B[s.board][1], max = Math.pow(2, bits) - 1, v = s.f * ref, code = Math.min(max, Math.floor(v / ref * (max + 1)));
      h.svg(520, 96, '<rect x="30" y="34" width="460" height="22" rx="6" fill="#1c2630" stroke="#2a3643"/><rect x="30" y="34" width="' + (460 * s.f) + '" height="22" rx="6" fill="' + O + '"/>' +
        txt(30, 24, "0", "start", DIM, 12) + txt(490, 24, max + "", "end", DIM, 12) + txt(30, 78, "0 V", "start", DIM, 12) + txt(490, 78, num(ref) + " V", "end", DIM, 12) +
        txt(260, 24, "analogRead() = " + code, "middle", O, 16) + txt(260, 80, num(v, 4) + " V", "middle", K, 14));
      h.readout(bits + " bit = " + (max + 1) + " livelli &nbsp; un gradino = " + num(ref) + " V / " + (max + 1) + " = <b>" + eng(ref / (max + 1), "V") + "</b><br>" +
        "tensione = lettura × Vref / " + (max + 1) + " = " + code + " × " + num(ref) + " / " + (max + 1) + " = <b>" + num(code * ref / (max + 1), 4) + " V</b>");
    });
  };

  D.pwm = function (h) {
    var g = h.canvas(640, 220);
    h.slider("d", "Duty cycle", 0, 100, 1, 30, function (v) { return v + "%"; });
    h.select("f", "Frequenza", [["490", "490 Hz (Arduino Uno)"], ["1000", "1 kHz"], ["5000", "5 kHz (tipica su ESP32)"]], "490");
    h.select("vh", "Livello alto", [["5", "5 V"], ["3.3", "3,3 V"]], "5");
    h.caption("Il pin è sempre o tutto acceso o tutto spento. Cambia solo per quanto tempo resta acceso in ogni periodo, e quindi la tensione media.");
    h.onDraw(function (s) {
      var d = s.d / 100, vh = +s.vh, b = frame(g, "tempo (4 periodi)", "tensione");
      tick(g, b, 0, 0.08, "0 V", "y"); tick(g, b, 0, 0.88, dec(s.vh) + " V", "y");
      hline(g, b, 0.08 + 0.8 * d, GREEN, "media " + num(vh * d) + " V");
      g.strokeStyle = O; g.lineWidth = 2.2; g.beginPath();
      var w = (b.r - b.l) / 4, lo = b.b - 0.08 * (b.b - b.t), hi = b.b - 0.88 * (b.b - b.t);
      g.moveTo(b.l, d > 0 ? hi : lo);
      for (var n = 0; n < 4; n++) {
        var x = b.l + n * w;
        if (d > 0 && d < 1) { g.lineTo(x, hi); g.lineTo(x + w * d, hi); g.lineTo(x + w * d, lo); g.lineTo(x + w, lo); }
        else g.lineTo(x + w, d ? hi : lo);
      }
      g.stroke();
      g.fillStyle = "rgba(254,139,60," + (0.12 + 0.88 * d) + ")"; g.beginPath(); g.arc(b.r - 26, b.t + 26, 13, 0, 7); g.fill();
      g.strokeStyle = K; g.lineWidth = 1.5; g.stroke();
      h.readout("tensione media = " + dec(s.vh) + " V × " + s.d + "% = <b>" + num(vh * d) + " V</b> &nbsp; analogWrite(pin, <b>" + Math.round(d * 255) + "</b>)<br>" +
        "periodo = <b>" + eng(1 / +s.f, "s") + "</b> &nbsp; tempo acceso = <b>" + eng(d / +s.f, "s") + "</b>");
    });
  };

  // ================================================================ Arduino and buses
  D.blink = function (h) {
    h.slider("on", "Acceso", 50, 2000, 50, 1000, function (v) { return v + " ms"; });
    h.slider("off", "Spento", 50, 2000, 50, 1000, function (v) { return v + " ms"; });
    h.caption("Il LED incorporato della scheda, simulato. I due slider sono i due delay() dello sketch.");
    var lamp = null;
    h.onDraw(function (s) {
      h.svg(520, 150, '<rect x="150" y="20" width="220" height="110" rx="10" fill="#0d6e7a" stroke="#0a4d56" stroke-width="2"/>' +
        '<rect x="170" y="8" width="46" height="34" rx="3" fill="#b9c0c7"/><rect x="232" y="70" width="110" height="26" rx="3" fill="#16181b"/>' +
        txt(178, 118, "UNO", "start", "#d7f3f6", 14) + txt(310, 52, "L", "end", "#d7f3f6", 12) + '<circle id="lamp" cx="326" cy="48" r="9" fill="#3a2a1c" stroke="#16181b"/>');
      lamp = h.stage.querySelector("#lamp");
      h.readout("digitalWrite(LED_BUILTIN, HIGH); delay(<b>" + s.on + "</b>);<br>digitalWrite(LED_BUILTIN, LOW); &nbsp;delay(<b>" + s.off + "</b>);<br>" +
        "un ciclo dura " + (s.on + s.off) + " ms → <b>" + num(1000 / (s.on + s.off)) + "</b> lampeggi al secondo");
    });
    h.animate(function (t) {
      var s = h.state, lit = (t * 1000) % (s.on + s.off) < s.on;
      if (lamp) { lamp.setAttribute("fill", lit ? "#ffb347" : "#3a2a1c"); lamp.setAttribute("r", lit ? 11 : 9); }
    });
  };

  D.uart = function (h) {
    var g = h.canvas(640, 200);
    h.text("ch", "Carattere", "A", 1);
    h.select("baud", "Baud rate", [["9600", "9600"], ["115200", "115200"]], "9600");
    h.caption("A riposo la linea è alta. Un bit di start basso, otto bit di dato partendo dal meno significativo, un bit di stop alto.");
    h.onDraw(function (s) {
      var code = s.ch ? s.ch.charCodeAt(0) & 255 : 0, seq = [1, 0], labels = ["riposo", "start"];
      for (var n = 0; n < 8; n++) { seq.push((code >> n) & 1); labels.push("b" + n); }
      seq.push(1, 1); labels.push("stop", "riposo");
      var b = frame(g, "tempo", "TX"), w = (b.r - b.l) / seq.length, lo = b.b - 26, hi = b.t + 30;
      tick(g, b, 0, (b.b - hi) / (b.b - b.t), "HIGH", "y"); tick(g, b, 0, (b.b - lo) / (b.b - b.t), "LOW", "y");
      g.strokeStyle = O; g.lineWidth = 2.2; g.beginPath();
      seq.forEach(function (bit, n) {
        var x = b.l + n * w, y = bit ? hi : lo;
        if (n) g.lineTo(x, y); else g.moveTo(x, y);
        g.lineTo(x + w, y);
      });
      g.stroke();
      g.font = "11px ui-monospace,Menlo,Consolas,monospace"; g.textAlign = "center";
      seq.forEach(function (bit, n) {
        var x = b.l + (n + 0.5) * w, data = n >= 2 && n < 10;
        g.fillStyle = data ? K : DIM;
        g.fillText(data ? String(bit) : "", x, hi - 8);
        g.fillStyle = DIM; g.fillText(labels[n], x, b.b - 7);
      });
      var bin = ("0000000" + code.toString(2)).slice(-8);
      h.readout("'" + (s.ch || " ").replace("<", "&lt;") + "' = " + code + " = <b>0b" + bin + "</b> &nbsp; un bit dura 1 / " + s.baud + " = <b>" + eng(1 / +s.baud, "s") +
        "</b> &nbsp; 10 bit per byte → <b>" + Math.round(+s.baud / 10) + "</b> byte al secondo");
    });
  };

  // ================================================================ sensors and actuators
  D.sonar = function (h) {
    h.slider("t", "Durata dell'eco", 150, 23000, 10, 1160, function (v) { return v + " µs"; });
    h.slider("temp", "Temperatura dell'aria", -10, 40, 1, 20, function (v) { return v + " °C"; });
    h.caption("L'HC-SR04 misura quanto ci mette l'ultrasuono ad andare e tornare. Diviso due e moltiplicato per la velocità del suono dà la distanza.");
    h.onDraw(function (s) {
      var v = 331.3 + 0.606 * s.temp, dist = s.t * 1e-6 * v / 2, x = 90 + clamp(dist / 4, 0, 1) * 380;
      h.svg(520, 110, '<rect x="30" y="34" width="46" height="42" rx="5" fill="#2f6fd6"/><circle cx="46" cy="55" r="9" fill="#b9c0c7"/><circle cx="64" cy="55" r="5" fill="#b9c0c7"/>' +
        '<line x1="80" y1="55" x2="' + (x - 4) + '" y2="55" stroke="' + O + '" stroke-width="2" stroke-dasharray="6 5"/><rect x="' + x + '" y="24" width="10" height="62" fill="' + K + '"/>' +
        txt((80 + x) / 2, 44, eng(dist, "m"), "middle", O, 15));
      h.readout("velocità del suono a " + s.temp + " °C = <b>" + num(v, 4) + " m/s</b><br>distanza = tempo × velocità / 2 = <b>" + num(dist * 100, 4) + " cm</b>" +
        (dist > 4 ? ' <span class="bad">(oltre i 4 m di portata del sensore)</span>' : ""));
    });
  };

  D.servo = function (h) {
    h.slider("a", "Angolo", 0, 180, 1, 90, function (v) { return v + "°"; });
    h.caption("Un impulso ogni 20 ms. La sua larghezza, da circa 1 a 2 ms, dice al servo a che angolo mettersi.");
    h.onDraw(function (s) {
      var us = 1000 + s.a / 180 * 1000, rad = Math.PI - s.a * Math.PI / 180, cx = 400, cy = 120;
      var w = 300 * us / 20000 * 4;               // the pulse, drawn 4x wider than to scale so it stays visible
      h.svg(520, 160, wire([30, 110, 50, 110, 50, 50, 50 + w, 50, 50 + w, 110, 330, 110]) + txt(50, 40, eng(us * 1e-6, "s"), "start", O, 13) +
        txt(180, 132, "periodo 20 ms (50 Hz)", "middle", DIM, 12) + '<rect x="' + (cx - 34) + '" y="' + (cy - 4) + '" width="68" height="34" rx="4" fill="#2f6fd6"/>' +
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + 62 * Math.cos(rad)) + '" y2="' + (cy - 62 * Math.sin(rad)) + '" stroke="' + K + '" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="7" fill="' + O + '"/>');
      h.readout("angolo " + s.a + "° → impulso di <b>" + Math.round(us) + " µs</b> &nbsp; duty cycle = <b>" + num(us / 200) + "%</b>");
    });
  };

  // ================================================================ power
  D.regulator = function (h) {
    h.slider("vin", "Tensione in ingresso", 4, 24, 0.5, 12, function (v) { return num(v) + " V"; });
    h.select("vout", "Tensione in uscita", [["3.3", "3,3 V"], ["5", "5 V"]], "3.3");
    h.slider("i", "Corrente assorbita", 10, 1000, 10, 300, function (v) { return v + " mA"; });
    h.caption("Un regolatore lineare butta in calore tutta la differenza di tensione. Uno switching (qui al 90% di rendimento) ne spreca molto meno.");
    h.onDraw(function (s) {
      var vo = +s.vout, i = s.i / 1000, ok = s.vin >= vo + 1, lin = (s.vin - vo) * i, sw = vo * i * (1 / 0.9 - 1);
      if (!ok) { h.stage.innerHTML = ""; h.readout('<span class="bad">Ingresso troppo basso: un regolatore lineare classico vuole almeno 1 V in più dell\'uscita.</span>'); return; }
      bars(h, [["calore nel regolatore lineare", lin, "#ff8f80"], ["calore nello switching", sw, GREEN]], "W");
      h.readout("lineare: P = (Vin − Vout) × I = <b>" + eng(lin, "W") + "</b>, rendimento " + Math.round(vo / s.vin * 100) + "%" +
        (lin > 1 ? ' <span class="bad">→ serve un dissipatore</span>' : "") + "<br>switching: P ≈ <b>" + eng(sw, "W") + "</b>, rendimento 90%");
    });
  };

  D.battery = function (h) {
    h.slider("cap", "Capacità", 100, 10000, 100, 2000, function (v) { return v + " mAh"; });
    h.slider("act", "Consumo da sveglio", 10, 300, 5, 120, function (v) { return v + " mA"; });
    h.slider("slp", "Consumo in sleep", 0.005, 5, 0, 0.01, function (v) { return eng(v / 1000, "A"); }, { log: true });
    h.slider("on", "Sveglio ogni ora", 1, 3600, 0, 20, function (v) { return v + " s"; }, { log: true });
    h.caption("Un ESP32 sempre acceso svuota una 18650 in meno di un giorno. Se dorme quasi sempre, la stessa cella dura mesi.");
    h.onDraw(function (s) {
      var usable = s.cap * 0.8, avg = (s.act * s.on + s.slp * (3600 - s.on)) / 3600, always = usable / s.act, smart = usable / avg;
      var span = function (hrs) { return hrs < 48 ? num(hrs) + " ore" : hrs < 24 * 90 ? num(hrs / 24) + " giorni" : num(hrs / 24 / 30.4) + " mesi"; };
      bars(h, [["sempre acceso: " + span(always), always, "#ff8f80"], ["con il deep sleep: " + span(smart), smart, GREEN]], "h");
      h.readout("corrente media = (" + s.act + " mA × " + s.on + " s + sleep × " + (3600 - s.on) + " s) / 3600 s = <b>" + eng(avg / 1000, "A") + "</b><br>" +
        "autonomia = capacità utile (80%) / corrente media = " + usable + " mAh / " + eng(avg / 1000, "A") + " = <b>" + span(smart) + "</b>");
    });
  };

  // ================================================================ displays
  D.pixels = function (h) {
    var g = h.canvas(640, 320);
    h.select("shape", L("Forma", "Shape"), [["fillRect", "fillRect"], ["drawRect", "drawRect"], ["fillCircle", "fillCircle"], ["drawLine", "drawLine"]], "fillRect");
    h.slider("x", "x", 0, 127, 1, 20, function (v) { return v; });
    h.slider("y", "y", 0, 63, 1, 12, function (v) { return v; });
    h.slider("w", L("larghezza / raggio / x2", "width / radius / x2"), 1, 127, 1, 60, function (v) { return v; });
    h.slider("hh", L("altezza / y2", "height / y2"), 1, 63, 1, 30, function (v) { return v; });
    h.caption(L("Uno schermo da 128 × 64 pixel, ingrandito cinque volte. L'origine (0, 0) è in alto a sinistra e la y cresce verso il basso.",
      "A 128 × 64 pixel screen, magnified five times. The origin (0, 0) is the top left corner and y grows downward."));
    h.onDraw(function (s) {
      var k = 5, on = {};
      function px(x, y) { if (x >= 0 && x < 128 && y >= 0 && y < 64) on[x + "," + y] = 1; }
      if (s.shape === "fillRect" || s.shape === "drawRect") {
        for (var i = 0; i < s.w; i++) for (var j = 0; j < s.hh; j++)
          if (s.shape === "fillRect" || i === 0 || j === 0 || i === s.w - 1 || j === s.hh - 1) px(s.x + i, s.y + j);
      } else if (s.shape === "fillCircle") {
        var r = Math.min(s.w, 40);
        for (var a = -r; a <= r; a++) for (var b = -r; b <= r; b++) if (a * a + b * b <= r * r) px(s.x + a, s.y + b);
      } else {
        var n = Math.max(Math.abs(s.w - s.x), Math.abs(s.hh - s.y)) || 1;
        for (var t = 0; t <= n; t++) px(Math.round(s.x + (s.w - s.x) * t / n), Math.round(s.y + (s.hh - s.y) * t / n));
      }
      g.fillStyle = "#05080b"; g.fillRect(0, 0, 640, 320);
      g.fillStyle = "#12202b";
      for (var gx = 0; gx < 128; gx += 8) g.fillRect(gx * k, 0, 1, 320);
      for (var gy = 0; gy < 64; gy += 8) g.fillRect(0, gy * k, 640, 1);
      g.fillStyle = "#9fe8ff";
      Object.keys(on).forEach(function (key) { var q = key.split(","); g.fillRect(q[0] * k, q[1] * k, k - 1, k - 1); });
      g.fillStyle = O; g.font = "12px ui-monospace,Menlo,Consolas,monospace"; g.textAlign = "left";
      g.fillText("(0, 0)", 6, 16); g.textAlign = "right"; g.fillText("(127, 63)", 634, 312);
      var args = s.shape === "fillCircle" ? s.x + ", " + s.y + ", " + Math.min(s.w, 40) : s.x + ", " + s.y + ", " + s.w + ", " + s.hh;
      h.readout("display." + s.shape + "(<b>" + args + "</b>, SSD1306_WHITE);<br>" + Object.keys(on).length + L(" pixel accesi su 8192", " pixels lit out of 8192"));
    });
  };

  D.rgb565 = function (h) {
    ["r", "g", "b"].forEach(function (k, n) { h.slider(k, ["R", "G", "B"][n], 0, 255, 1, [254, 139, 60][n], function (v) { return v; }); });
    h.caption(L("Un TFT usa 16 bit per pixel: 5 per il rosso, 6 per il verde, 5 per il blu. I bit meno significativi di ogni canale vanno persi.",
      "A TFT uses 16 bits per pixel: 5 for red, 6 for green, 5 for blue. The least significant bits of each channel are lost."));
    h.onDraw(function (s) {
      var c = ((s.r & 0xF8) << 8) | ((s.g & 0xFC) << 3) | (s.b >> 3);
      var r5 = s.r >> 3, g6 = s.g >> 2, b5 = s.b >> 3, shown = "rgb(" + (r5 * 255 / 31 | 0) + "," + (g6 * 255 / 63 | 0) + "," + (b5 * 255 / 31 | 0) + ")";
      var hex = function (v, n) { return ("000000" + v.toString(16).toUpperCase()).slice(-n); }, bin = function (v, n) { return ("00000000" + v.toString(2)).slice(-n); };
      h.svg(520, 120, '<rect x="30" y="20" width="220" height="80" rx="10" fill="rgb(' + s.r + "," + s.g + "," + s.b + ')"/><rect x="270" y="20" width="220" height="80" rx="10" fill="' + shown + '"/>' +
        txt(140, 114, L("24 bit (richiesto)", "24 bit (requested)"), "middle", DIM, 12) + txt(380, 114, L("16 bit (mostrato)", "16 bit (displayed)"), "middle", DIM, 12));
      h.readout("RGB888 = <b>#" + hex(s.r, 2) + hex(s.g, 2) + hex(s.b, 2) + "</b> &nbsp; RGB565 = <b>0x" + hex(c, 4) + "</b><br>" +
        '<span style="color:#ff8f80">' + bin(r5, 5) + '</span> <span style="color:#6fd08c">' + bin(g6, 6) + '</span> <span style="color:#7cc4f8">' + bin(b5, 5) + "</span> &nbsp; tft.color565(" + s.r + ", " + s.g + ", " + s.b + ")");
    });
  };

  D.menu = function (h) {
    var items = L(["Luminosità", "Volume", "Wi-Fi", "Info"], ["Brightness", "Volume", "Wi-Fi", "About"]), vals = [70, 40, 1, 0], sel = 0, edit = false;
    function paint() {
      var rows = "";
      items.forEach(function (it, n) {
        var y = 26 + n * 26, v = n === 2 ? (vals[2] ? "ON" : "OFF") : n === 3 ? "v1.0" : vals[n] + "%";
        if (n === sel) rows += '<rect x="134" y="' + (y - 17) + '" width="252" height="24" rx="3" fill="' + (edit ? O : "#9fe8ff") + '"/>';
        rows += txt(142, y, it, "start", n === sel ? "#05080b" : "#9fe8ff", 15) + txt(378, y, v, "end", n === sel ? "#05080b" : "#9fe8ff", 15);
      });
      h.svg(520, 132, '<rect x="126" y="2" width="268" height="118" rx="8" fill="#05080b" stroke="#2a3643" stroke-width="2"/>' + rows);
      h.readout(L("stato = ", "state = ") + "<b>" + (edit ? L("MODIFICA", "EDIT") : "MENU") + "</b> &nbsp; " + L("voce = ", "item = ") + "<b>" + sel + "</b> &nbsp; " +
        (edit ? L("Su e Giù cambiano il valore, OK conferma", "Up and Down change the value, OK confirms") : L("Su e Giù scorrono, OK entra", "Up and Down scroll, OK enters")));
    }
    function move(d) {
      if (!edit) sel = (sel + d + items.length) % items.length;
      else if (sel === 2) vals[2] ^= 1;
      else if (sel < 2) vals[sel] = clamp(vals[sel] - d * 10, 0, 100);
    }
    h.button(L("Su", "Up"), function () { move(-1); });
    h.button(L("Giù", "Down"), function () { move(1); });
    h.button("OK", function () { if (sel !== 3) edit = !edit; });
    h.caption(L("Tre pulsanti e una variabile di stato: è lo schema di quasi tutti i menu su un piccolo display.",
      "Three buttons and a state variable: this is how almost every menu on a small display works."));
    h.onDraw(paint);
  };

  // ================================================================ robotics
  D.diffdrive = function (h) {
    var g = h.canvas(640, 300), x = 320, y = 150, th = 0, trail = [], last = 0;
    h.slider("l", L("Ruota sinistra", "Left wheel"), -100, 100, 5, 60, function (v) { return v + "%"; });
    h.slider("r", L("Ruota destra", "Right wheel"), -100, 100, 5, 90, function (v) { return v + "%"; });
    h.button(L("Riparti dal centro", "Restart from the centre"), function () { x = 320; y = 150; th = 0; trail = []; });
    h.caption(L("Due ruote motrici e nessuno sterzo. Stessa velocità: va dritto. Velocità diverse: curva. Velocità opposte: gira su se stesso.",
      "Two driven wheels and no steering. Same speed: it goes straight. Different speeds: it turns. Opposite speeds: it spins in place."));
    h.onDraw(function (s) {
      var v = (s.l + s.r) / 2, w = (s.r - s.l) / 40;
      h.readout("v = (vL + vR) / 2 = <b>" + num(v) + "%</b> &nbsp; ω = (vR − vL) / " + L("carreggiata", "track width") + " = <b>" + num(w) + "</b><br>" +
        (s.l === s.r ? L("traiettoria rettilinea", "straight path") : s.l === -s.r ? L("rotazione sul posto", "spinning in place") :
          L("raggio di curva = ", "turning radius = ") + "<b>" + num(Math.abs(v / w) / 40) + "</b> × " + L("carreggiata", "track width")));
    });
    h.animate(function (t) {
      var dt = Math.min(0.05, t - (last || t)); last = t;
      var s = h.state, v = (s.l + s.r) / 2 * 1.2, w = (s.r - s.l) / 40 * 1.2;
      th += w * dt; x += v * Math.cos(th) * dt; y -= v * Math.sin(th) * dt;
      if (x < -20) { x = 660; trail = []; } if (x > 660) { x = -20; trail = []; } if (y < -20) { y = 320; trail = []; } if (y > 320) { y = -20; trail = []; }
      trail.push([x, y]); if (trail.length > 500) trail.shift();
      g.fillStyle = BG; g.fillRect(0, 0, 640, 300);
      g.strokeStyle = "#3a4a59"; g.lineWidth = 2; g.beginPath();
      trail.forEach(function (p, n) { if (n) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      g.stroke();
      g.save(); g.translate(x, y); g.rotate(-th);
      g.fillStyle = "#2f6fd6"; g.fillRect(-18, -14, 36, 28);
      g.fillStyle = K; g.fillRect(-9, -20, 18, 6); g.fillRect(-9, 14, 18, 6);
      g.fillStyle = O; g.beginPath(); g.moveTo(22, 0); g.lineTo(12, -6); g.lineTo(12, 6); g.fill();
      g.restore();
    });
  };

  D.pid = function (h) {
    var g = h.canvas(640, 280);
    h.slider("kp", "Kp", 0, 40, 0.5, 6, function (v) { return num(v); });
    h.slider("ki", "Ki", 0, 20, 0.5, 0, function (v) { return num(v); });
    h.slider("kd", "Kd", 0, 12, 0.25, 0, function (v) { return num(v); });
    h.caption(L("Un carrello spinto da un motore deve raggiungere il traguardo, con un attrito che lo frena sempre. Con il solo Kp non ci arriva mai del tutto.",
      "A cart pushed by a motor must reach the target, with a friction that always holds it back. With Kp alone it never quite gets there."));
    h.onDraw(function (s) {
      var dt = 0.005, T = 8, n = T / dt, pos = 0, vel = 0, integ = 0, ys = [], peak = 0, settle = 0;
      for (var i = 0; i < n; i++) {
        var e = 1 - pos; integ += e * dt;
        var u = clamp(s.kp * e + s.ki * integ - s.kd * vel, -30, 30);
        vel += (u - 1.2 * vel - 0.8) * dt; pos += vel * dt;      // friction and a constant load
        ys.push(pos); if (pos > peak) peak = pos;
        if (Math.abs(1 - pos) > 0.02) settle = (i + 1) * dt;
      }
      var b = frame(g, L("tempo (s)", "time (s)"), L("posizione", "position"));
      for (var k = 0; k <= 8; k += 2) tick(g, b, k / 8, 0, k + "", "x");
      tick(g, b, 0, 0, "0", "y"); tick(g, b, 0, 1 / 1.6, "1", "y");
      hline(g, b, 1 / 1.6, GREEN, L("traguardo", "target"));
      curve(g, b, function (f) { return ys[Math.min(n - 1, Math.round(f * (n - 1)))] / 1.6; }, O, 400);
      var err = 1 - ys[n - 1];
      h.readout(L("sovraelongazione = ", "overshoot = ") + "<b>" + Math.max(0, Math.round((peak - 1) * 100)) + "%</b> &nbsp; " +
        L("errore finale = ", "final error = ") + "<b>" + num(err * 100, 2) + "%</b> &nbsp; " +
        (settle >= T - dt ? '<span class="bad">' + L("non si assesta entro 8 s", "does not settle within 8 s") + "</span>" : L("assestato in ", "settled in ") + "<b>" + num(settle, 2) + " s</b>"));
    });
  };

  D.arm = function (h) {
    var g = h.canvas(640, 300), L1 = 110, L2 = 90;
    h.slider("x", "x", -190, 190, 1, 120, function (v) { return v + " mm"; });
    h.slider("y", "y", 0, 190, 1, 90, function (v) { return v + " mm"; });
    h.check("up", L("Gomito in alto", "Elbow up"), true);
    h.caption(L("Tu scegli dove deve arrivare la pinza. La cinematica inversa calcola i due angoli che ce la portano.",
      "You choose where the gripper must go. Inverse kinematics computes the two angles that take it there."));
    h.onDraw(function (s) {
      var d2 = s.x * s.x + s.y * s.y, c2 = (d2 - L1 * L1 - L2 * L2) / (2 * L1 * L2), ok = Math.abs(c2) <= 1, ox = 320, oy = 270;
      g.fillStyle = BG; g.fillRect(0, 0, 640, 300);
      g.strokeStyle = "#1f2933"; g.lineWidth = 1;
      [L1 + L2, Math.abs(L1 - L2)].forEach(function (r) { g.beginPath(); g.arc(ox, oy, r, Math.PI, 2 * Math.PI); g.stroke(); });
      g.strokeStyle = "#2a3643"; g.beginPath(); g.moveTo(40, oy); g.lineTo(600, oy); g.stroke();
      if (ok) {
        var t2 = Math.acos(c2) * (s.up ? -1 : 1), t1 = Math.atan2(s.y, s.x) - Math.atan2(L2 * Math.sin(t2), L1 + L2 * Math.cos(t2));
        var ex = ox + L1 * Math.cos(t1), ey = oy - L1 * Math.sin(t1);
        g.strokeStyle = K; g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.moveTo(ox, oy); g.lineTo(ex, ey); g.stroke();
        g.strokeStyle = "#7cc4f8"; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ox + s.x, oy - s.y); g.stroke();
        g.fillStyle = O; [[ox, oy], [ex, ey]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 7, 0, 7); g.fill(); });
        h.readout(L("spalla θ1 = ", "shoulder θ1 = ") + "<b>" + num(t1 * 180 / Math.PI) + "°</b> &nbsp; " + L("gomito θ2 = ", "elbow θ2 = ") + "<b>" + num(t2 * 180 / Math.PI) + "°</b><br>" +
          "cos θ2 = (x² + y² − L1² − L2²) / (2 · L1 · L2) = " + num(c2));
      } else {
        h.readout('<span class="bad">' + L("Punto irraggiungibile: è fuori dall'area di lavoro del braccio.", "Unreachable point: it lies outside the arm's workspace.") + "</span>");
      }
      g.fillStyle = ok ? GREEN : "#ff8f80"; g.beginPath(); g.arc(ox + s.x, oy - s.y, 6, 0, 7); g.fill();
    });
  };

  // ================================================================ sound, 555, motors, strips
  D.tone = function (h) {
    var g = h.canvas(640, 180), NOTES = [["Do4", "C4", 262], ["Re4", "D4", 294], ["Mi4", "E4", 330], ["Fa4", "F4", 349], ["Sol4", "G4", 392], ["La4", "A4", 440], ["Si4", "B4", 494], ["Do5", "C5", 523]];
    h.select("n", L("Nota", "Note"), NOTES.map(function (n, i) { return [i, L(n[0], n[1]) + " – " + n[2] + " Hz"]; }), 5);
    h.button(L("Suona", "Play"), function () {
      try {
        var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), o = ac.createOscillator(), v = ac.createGain();
        o.type = "square"; o.frequency.value = NOTES[+h.state.n][2]; v.gain.value = 0.05;
        o.connect(v); v.connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.5);
        setTimeout(function () { ac.close(); }, 800);
      } catch (e) {}
    });
    h.caption(L("Un buzzer passivo suona la frequenza dell'onda quadra che riceve. È quello che fa tone().", "A passive buzzer plays the frequency of the square wave it receives. That is what tone() does."));
    h.onDraw(function (s) {
      var f = NOTES[+s.n][2], b = frame(g, L("tempo (10 ms)", "time (10 ms)"), "pin"), per = f / 100, lo = b.b - 16, hi = b.t + 16;
      g.strokeStyle = O; g.lineWidth = 2; g.beginPath(); g.moveTo(b.l, hi);
      for (var i = 0; i < per * 2; i++) { var x = Math.min(b.r, b.l + (i + 1) * (b.r - b.l) / (per * 2)); g.lineTo(x, i % 2 ? lo : hi); g.lineTo(x, i % 2 ? hi : lo); }
      g.stroke();
      h.readout("tone(8, <b>" + f + "</b>); &nbsp; " + L("periodo = ", "period = ") + "<b>" + eng(1 / f, "s") + "</b> &nbsp; " + L("mezzo periodo = ", "half period = ") + "<b>" + Math.round(500000 / f) + " µs</b>");
    });
  };

  D.ne555 = function (h) {
    var g = h.canvas(640, 200);
    h.slider("r1", "R1", 1000, 1000000, 0, 10000, function (v) { return eng(v, "Ω"); }, { log: true });
    h.slider("r2", "R2", 1000, 1000000, 0, 47000, function (v) { return eng(v, "Ω"); }, { log: true });
    h.slider("c", "C", 1e-9, 1e-4, 0, 1e-5, function (v) { return eng(v, "F"); }, { log: true });
    h.caption(L("Il 555 in configurazione astabile: il condensatore si carica attraverso R1 + R2 e si scarica attraverso la sola R2.",
      "The 555 in astable mode: the capacitor charges through R1 + R2 and discharges through R2 alone."));
    h.onDraw(function (s) {
      var th = 0.693 * (s.r1 + s.r2) * s.c, tl = 0.693 * s.r2 * s.c, d = th / (th + tl), b = frame(g, L("tempo (3 periodi)", "time (3 periods)"), L("uscita", "output"));
      var w = (b.r - b.l) / 3, lo = b.b - 16, hi = b.t + 16;
      g.strokeStyle = O; g.lineWidth = 2.2; g.beginPath(); g.moveTo(b.l, hi);
      for (var n = 0; n < 3; n++) { var x = b.l + n * w; g.lineTo(x, hi); g.lineTo(x + w * d, hi); g.lineTo(x + w * d, lo); g.lineTo(x + w, lo); }
      g.stroke();
      h.readout("f = 1,44 / ((R1 + 2 × R2) × C) = <b>" + eng(1 / (th + tl), "Hz") + "</b> &nbsp; duty cycle = <b>" + Math.round(d * 100) + "%</b><br>" +
        L("alto per ", "high for ") + "<b>" + eng(th, "s") + "</b> &nbsp; " + L("basso per ", "low for ") + "<b>" + eng(tl, "s") + "</b>");
    });
  };

  D.hbridge = function (h) {
    h.check("a", "IN1", true);
    h.check("b", "IN2", false);
    h.caption(L("Quattro interruttori attorno al motore. Chiudendo una diagonale la corrente lo attraversa in un verso, chiudendo l'altra nel verso opposto.",
      "Four switches around the motor. Closing one diagonal sends current through it one way, closing the other sends it the opposite way."));
    h.onDraw(function (s) {
      var a = s.a, b = s.b, sw = function (x, y, on) {
        return wire([x, y, x, y + 14]) + wire(on ? [x, y + 14, x, y + 46] : [x, y + 14, x + 14, y + 42], on ? O : K) + wire([x, y + 46, x, y + 60]) + dot(x, y + 14) + dot(x, y + 46);
      };
      var state = a && b ? L("freno: i due terminali sono in corto", "brake: both terminals are shorted") : !a && !b ? L("libero: il motore gira per inerzia", "coast: the motor spins freely") :
        a ? L("avanti", "forward") : L("indietro", "reverse");
      var flow = a !== b ? txt(260, 128, a ? "→" : "←", "middle", O, 26) : "";
      h.svg(520, 250, txt(260, 22, "+V", "middle", O) + wire([130, 30, 390, 30]) + sw(130, 30, a) + sw(390, 30, b) + sw(130, 150, b) + sw(390, 150, a) +
        wire([130, 90, 130, 150]) + wire([390, 90, 390, 150]) + wire([130, 120, 225, 120]) + wire([295, 120, 390, 120]) +
        '<circle cx="260" cy="120" r="35" fill="' + BG + '" stroke="' + K + '" stroke-width="2"/>' + txt(260, 108, "M", "middle", K, 18) + flow +
        wire([130, 210, 390, 210]) + wire([260, 210, 260, 224]) + gnd(260, 224));
      h.readout("IN1 = " + (a ? "HIGH" : "LOW") + ", IN2 = " + (b ? "HIGH" : "LOW") + " → <b>" + state + "</b>");
    });
  };

  D.stepper = function (h) {
    h.select("spr", L("Passi per giro", "Steps per revolution"), [[200, "200 (1,8°)"], [400, "400 (0,9°)"]], 200);
    h.select("ms", L("Micropassi", "Microsteps"), [1, 2, 4, 8, 16, 32].map(function (m) { return [m, "1/" + m]; }), 16);
    h.slider("mm", L("Avanzamento per giro", "Travel per revolution"), 1, 40, 1, 8, function (v) { return v + " mm"; });
    h.slider("v", L("Velocità", "Speed"), 1, 200, 1, 50, function (v) { return v + " mm/s"; });
    h.caption(L("8 mm a giro è una vite trapezoidale comune, 40 mm una cinghia GT2 con puleggia da 20 denti.", "8 mm per turn is a common lead screw, 40 mm a GT2 belt on a 20-tooth pulley."));
    h.onDraw(function (s) {
      var per = +s.spr * +s.ms / s.mm, f = per * s.v;
      h.readout(L("passi per mm = ", "steps per mm = ") + s.spr + " × " + s.ms + " / " + s.mm + " = <b>" + num(per, 4) + "</b> &nbsp; " + L("risoluzione = ", "resolution = ") + "<b>" + eng(0.001 / per, "m") + "</b><br>" +
        L("frequenza degli impulsi STEP = ", "STEP pulse frequency = ") + "<b>" + eng(f, "Hz") + "</b> &nbsp; " + L("un impulso ogni ", "one pulse every ") + "<b>" + eng(1 / f, "s") + "</b>" +
        (f > 20000 ? '<br><span class="bad">' + L("Troppo veloce per digitalWrite() su un Arduino Uno: servono meno micropassi o un timer hardware.", "Too fast for digitalWrite() on an Arduino Uno: use fewer microsteps or a hardware timer.") + "</span>" : ""));
    });
  };

  D.strip = function (h) {
    h.slider("n", L("Numero di LED", "Number of LEDs"), 1, 300, 1, 60, function (v) { return v; });
    h.slider("b", L("Luminosità", "Brightness"), 5, 100, 5, 50, function (v) { return v + "%"; });
    h.select("p", L("Contenuto", "Content"), [["1", L("bianco pieno", "full white")], ["0.35", L("animazione colorata", "colour animation")]], "0.35");
    h.caption(L("Ogni WS2812B assorbe fino a 60 mA a bianco pieno. L'alimentatore si sceglie sul caso peggiore, con un po' di margine.",
      "Each WS2812B draws up to 60 mA at full white. Size the power supply for the worst case, with some margin."));
    h.onDraw(function (s) {
      var worst = s.n * 0.06, i = worst * s.b / 100 * +s.p, sizes = [0.5, 1, 2, 3, 4, 5, 8, 10, 15, 20, 30], need = worst * s.b / 100 * 1.2, psu = sizes.filter(function (a) { return a >= need; })[0] || 40;
      bars(h, [[L("massimo teorico, bianco al 100%", "theoretical maximum, white at 100%"), worst, "#ff8f80"], [L("con queste impostazioni", "with these settings"), i, GREEN]], "A");
      h.readout(L("corrente = ", "current = ") + s.n + " × 60 mA × " + s.b + "% × " + dec(s.p) + " = <b>" + eng(i, "A") + "</b> &nbsp; " + L("potenza = ", "power = ") + "<b>" + eng(i * 5, "W") + "</b><br>" +
        L("alimentatore consigliato: 5 V, ", "suggested supply: 5 V, ") + "<b>" + psu + " A</b>" +
        (i > 0.4 ? ' <span class="bad">' + L("Non alimentarla dal pin 5 V della scheda.", "Do not power it from the board's 5 V pin.") + "</span>" : ""));
    });
  };

  D.hsv = function (h) {
    h.slider("h", L("Tinta", "Hue"), 0, 255, 1, 20, function (v) { return v; });
    h.slider("s", L("Saturazione", "Saturation"), 0, 255, 1, 255, function (v) { return v; });
    h.slider("v", L("Luminosità", "Value"), 0, 255, 1, 255, function (v) { return v; });
    h.caption(L("La tinta percorre il cerchio dei colori. Per far scorrere un arcobaleno basta aumentarla un po' a ogni LED.",
      "Hue walks around the colour wheel. To make a rainbow scroll, just increase it a little for every LED."));
    function rgb(hu, s, v) {
      var hh = hu / 255 * 6, c = v * s / 255, x = c * (1 - Math.abs(hh % 2 - 1)), m = v - c, q = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.min(5, Math.floor(hh))];
      return q.map(function (k) { return Math.round(k + m); });
    }
    h.onDraw(function (s) {
      var c = rgb(s.h, s.s, s.v), strip = "";
      for (var n = 0; n < 24; n++) { var k = rgb((s.h + n * 8) % 256, s.s, s.v); strip += '<circle cx="' + (40 + n * 19.1) + '" cy="92" r="7.5" fill="rgb(' + k.join(",") + ')"/>'; }
      h.svg(520, 116, '<rect x="30" y="14" width="460" height="52" rx="10" fill="rgb(' + c.join(",") + ')"/>' + strip);
      h.readout("CHSV(<b>" + s.h + ", " + s.s + ", " + s.v + "</b>) ≈ CRGB(<b>" + c.join(", ") + "</b>)");
    });
  };

  D.ntc = function (h) {
    var g = h.canvas(640, 240);
    h.slider("t", L("Temperatura", "Temperature"), -20, 100, 1, 25, function (v) { return v + " °C"; });
    h.slider("b", L("Parametro B", "B parameter"), 3000, 4500, 50, 3950, function (v) { return v; });
    h.caption(L("Un NTC da 10 kΩ: la resistenza crolla quando la temperatura sale, lungo una curva e non una retta.", "A 10 kΩ NTC: resistance drops as temperature rises, along a curve and not a straight line."));
    h.onDraw(function (s) {
      var R = function (t) { return 10000 * Math.exp(s.b * (1 / (t + 273.15) - 1 / 298.15)); }, b = frame(g, L("temperatura (°C)", "temperature (°C)"), L("resistenza", "resistance"));
      [-20, 10, 40, 70, 100].forEach(function (t) { tick(g, b, (t + 20) / 120, 0, t + "", "x"); });
      [0, 25, 50, 75, 100].forEach(function (k) { tick(g, b, 0, k / 100, k + " k", "y"); });
      curve(g, b, function (f) { return R(-20 + f * 120) / 100000; }, O);
      var r = R(s.t), fx = b.l + (s.t + 20) / 120 * (b.r - b.l), fy = b.b - clamp(r / 100000, 0, 1) * (b.b - b.t);
      g.fillStyle = GREEN; g.beginPath(); g.arc(fx, fy, 5, 0, 7); g.fill();
      var v = 3.3 * r / (r + 10000);
      h.readout("R(" + s.t + " °C) = <b>" + eng(r, "Ω") + "</b> &nbsp; " + L("tensione sul partitore con 10 kΩ a 3,3 V = ", "divider voltage with 10 kΩ at 3.3 V = ") + "<b>" + num(v) + " V</b>");
    });
  };

  // ================================================================ Italian to English, for the demos above the line
  var DICT = {
    "3,3": "3.3", "0,7": "0.7", "0,1": "0.1", "0,01": "0.01", "1,8°": "1.8°", "0,9°": "0.9°", "1,44": "1.44",
    "Tensione": "Voltage", "Resistenza": "Resistance", "Frequenza": "Frequency", "tensione": "voltage", "tempo": "time", "frequenza": "frequency", "uscita": "output",
    "Alza la tensione o abbassa la resistenza: la corrente aumenta, e i pallini che la rappresentano corrono più veloci.": "Raise the voltage or lower the resistance: the current increases, and the dots that represent it run faster.",
    "verso convenzionale: dal + al −": "conventional direction: from + to −",
    "Una normale resistenza da ¼ W qui si surriscalda: ne serve una da almeno ": "An ordinary ¼ W resistor overheats here: you need one rated for at least ",
    "Collegamento": "Connection", "in serie": "in series", "in parallelo": "in parallel",
    "In serie le resistenze si sommano e la tensione si divide. In parallelo la tensione è la stessa su tutte e si divide la corrente.": "In series the resistances add up and the voltage is shared. In parallel the voltage is the same on all of them and the current is shared.",
    "R equivalente = ": "equivalent R = ", "I totale = ": "total I = ",
    "Con R1 = 1 kΩ e R2 = 2 kΩ un segnale a 5 V scende a 3,3 V: è il modo classico di portare un'uscita a 5 V su un ingresso dell'ESP32.": "With R1 = 1 kΩ and R2 = 2 kΩ a 5 V signal drops to 3.3 V: the classic way to bring a 5 V output to an ESP32 input.",
    "corrente nel partitore = ": "current through the divider = ",
    "Tensione di picco": "Peak voltage",
    "La presa di casa in Italia: 325 V di picco a 50 Hz, cioè i famosi 230 V efficaci.": "A European wall socket: 325 V peak at 50 Hz, which is the familiar 230 V RMS.",
    "tempo (ms)": "time (ms)", "periodo T = 1 / f = ": "period T = 1 / f = ",
    "nero": "black", "marrone": "brown", "rosso": "red", "arancione": "orange", "giallo": "yellow", "verde": "green", "blu": "blue", "viola": "violet", "grigio": "grey", "bianco": "white", "oro": "gold", "argento": "silver",
    "1ª fascia": "1st band", "2ª fascia": "2nd band", "Moltiplicatore": "Multiplier", "Tolleranza": "Tolerance",
    "Le prime due fasce sono le cifre, la terza dice per quanto moltiplicarle, l'ultima (più staccata) è la tolleranza.": "The first two bands are the digits, the third says what to multiply them by, the last one (set apart) is the tolerance.",
    "valore reale tra ": "actual value between ", "</b> e <b>": "</b> and <b>",
    "Codice stampato": "Printed code",
    "Sui condensatori ceramici c'è un codice di tre cifre: le prime due sono il valore, la terza il numero di zeri, tutto in picofarad.": "Ceramic capacitors carry a three-digit code: the first two digits are the value, the third the number of zeros, all in picofarads.",
    " seguito da ": " followed by ", " zeri = ": " zeros = ", "Scrivi due o tre cifre, per esempio 104, 223 o 47.": "Type two or three digits, for example 104, 223 or 47.",
    "Fase": "Phase", "carica": "charge", "scarica": "discharge",
    "Dopo una costante di tempo τ il condensatore è al 63% della tensione finale, dopo 5τ lo si considera carico.": "After one time constant τ the capacitor is at 63% of the final voltage; after 5τ it is considered charged.",
    "tensione sul condensatore": "capacitor voltage", "% a t = τ": "% at t = τ",
    "scarico al 99% dopo 5τ = ": "99% discharged after 5τ = ", "carico al 99% dopo 5τ = ": "99% charged after 5τ = ",
    "Tipo": "Type", "passa-basso": "low-pass", "passa-alto": "high-pass",
    "Alla frequenza di taglio il segnale è sceso a circa il 70% (−3 dB). Oltre, un filtro RC perde 20 dB ogni decade.": "At the cutoff frequency the signal has dropped to about 70% (−3 dB). Beyond it, an RC filter loses 20 dB per decade.",
    "guadagno (dB)": "gain (dB)", "passano le frequenze sotto fc": "frequencies below fc pass", "passano le frequenze sopra fc": "frequencies above fc pass",
    "Alimentazione": "Supply", "Corrente voluta": "Target current",
    "La resistenza si prende tutta la tensione che il LED non usa. Senza di lei la corrente la decide il caso, e il LED muore.": "The resistor takes all the voltage the LED does not use. Without it the current is left to chance, and the LED dies.",
    "valore commerciale (serie E12) = ": "standard value (E12 series) = ", "corrente reale = ": "actual current = ", "potenza sulla resistenza = ": "power in the resistor = ",
    " V non bastano: questo LED vuole almeno ": " V is not enough: this LED needs at least ", " V per accendersi.": " V to light up.",
    "Corrente del carico": "Load current", "Guadagno hFE": "Gain hFE", "Pin del microcontrollore": "Microcontroller pin",
    "Per usarlo come interruttore il transistor va saturato: si dà alla base circa tre volte la corrente minima.": "To use it as a switch the transistor must be saturated: the base gets about three times the minimum current.",
    "Ib minima = Ic / hFE = ": "minimum Ib = Ic / hFE = ", "con margine ×3 = ": "with a ×3 margin = ", "→ valore commerciale ": "→ standard value ",
    "Sono più di ": "That is more than ", " mA: troppo per un pin. Per questo carico usa un MOSFET logic-level.": " mA: too much for a pin. Use a logic-level MOSFET for this load.",
    "Il pin regge senza problemi.": "The pin handles it easily.",
    "Configurazione": "Configuration", "non invertente": "non-inverting", "invertente": "inverting", "Ampiezza ingresso": "Input amplitude",
    "Alimentazione ±9 V. Se guadagno × ingresso supera quello che l'alimentazione può dare, l'uscita si appiattisce: è il clipping.": "±9 V supply. If gain × input exceeds what the supply can deliver, the output flattens: that is clipping.",
    "guadagno = ": "gain = ", "uscita di picco = ": "peak output = ", "(in clipping)": "(clipping)", "— ingresso": "— input", "— uscita": "— output",
    "Clicca i bit. Ogni posizione vale il doppio di quella alla sua destra: 42 è 32 + 8 + 2.": "Click the bits. Each position is worth twice the one to its right: 42 is 32 + 8 + 2.",
    "binario ": "binary ", "decimale ": "decimal ", "esadecimale ": "hexadecimal ", "tutti i bit a zero": "all bits are zero",
    "Porta": "Gate", "Scegli una porta e cambia gli ingressi: la riga evidenziata della tabella della verità è quella attiva.": "Pick a gate and change the inputs: the highlighted row of the truth table is the active one.",
    "nessuna (pin flottante)": "none (floating pin)", "pull-up verso Vcc": "pull-up to Vcc", "pull-down verso GND": "pull-down to GND", "Pulsante premuto": "Button pressed",
    "Senza resistenza, a pulsante rilasciato il pin non è collegato a niente e legge valori a caso. Con il pull-up il pulsante va verso GND, con il pull-down verso Vcc.": "Without a resistor, when the button is released the pin is connected to nothing and reads random values. With a pull-up the button goes to GND, with a pull-down to Vcc.",
    "il pulsante porta il pin a GND": "the button connects the pin to GND", "la resistenza tiene il pin a Vcc": "the resistor holds the pin at Vcc",
    "il pulsante porta il pin a Vcc": "the button connects the pin to Vcc", "la resistenza tiene il pin a GND": "the resistor holds the pin at GND",
    "nessuno decide il livello: il pin raccoglie disturbi": "nothing sets the level: the pin picks up noise",
    "Logica invertita: premuto = <b>LOW</b>, rilasciato = <b>HIGH</b>. È il caso di INPUT_PULLUP.": "Inverted logic: pressed = <b>LOW</b>, released = <b>HIGH</b>. This is what INPUT_PULLUP gives you.",
    "Logica diretta: premuto = <b>HIGH</b>, rilasciato = <b>LOW</b>.": "Direct logic: pressed = <b>HIGH</b>, released = <b>LOW</b>.",
    "Da evitare sempre: la lettura a pulsante rilasciato è imprevedibile.": "Always avoid this: the reading with the button released is unpredictable.",
    "Convertitore": "Converter", "ADC a 8 bit": "8-bit ADC", "Tensione sul pin": "Voltage on the pin",
    "L'ADC divide l'intervallo da 0 a Vref in 2ⁿ gradini e restituisce il numero del gradino in cui cade la tensione.": "The ADC divides the range from 0 to Vref into 2ⁿ steps and returns the number of the step the voltage falls in.",
    " livelli": " levels", "un gradino = ": "one step = ", "tensione = lettura × Vref / ": "voltage = reading × Vref / ",
    "5 kHz (tipica su ESP32)": "5 kHz (typical on ESP32)", "Livello alto": "High level",
    "Il pin è sempre o tutto acceso o tutto spento. Cambia solo per quanto tempo resta acceso in ogni periodo, e quindi la tensione media.": "The pin is always fully on or fully off. Only the time it stays on in each period changes, and with it the average voltage.",
    "tempo (4 periodi)": "time (4 periods)", "media ": "average ", "tensione media = ": "average voltage = ", "periodo = ": "period = ", "tempo acceso = ": "on time = ",
    "Acceso": "On", "Spento": "Off", "Il LED incorporato della scheda, simulato. I due slider sono i due delay() dello sketch.": "The board's built-in LED, simulated. The two sliders are the two delay() calls in the sketch.",
    "un ciclo dura ": "one cycle lasts ", " lampeggi al secondo": " blinks per second",
    "Carattere": "Character", "A riposo la linea è alta. Un bit di start basso, otto bit di dato partendo dal meno significativo, un bit di stop alto.": "The line idles high. One low start bit, eight data bits starting from the least significant, one high stop bit.",
    "riposo": "idle", "un bit dura 1 / ": "one bit lasts 1 / ", "10 bit per byte → ": "10 bits per byte → ", " byte al secondo": " bytes per second",
    "Durata dell'eco": "Echo duration", "Temperatura dell'aria": "Air temperature",
    "L'HC-SR04 misura quanto ci mette l'ultrasuono ad andare e tornare. Diviso due e moltiplicato per la velocità del suono dà la distanza.": "The HC-SR04 measures how long the ultrasound takes to go out and come back. Halved and multiplied by the speed of sound, that gives the distance.",
    "velocità del suono a ": "speed of sound at ", "distanza = tempo × velocità / 2 = ": "distance = time × speed / 2 = ", "(oltre i 4 m di portata del sensore)": "(beyond the sensor's 4 m range)",
    "Angolo": "Angle", "Un impulso ogni 20 ms. La sua larghezza, da circa 1 a 2 ms, dice al servo a che angolo mettersi.": "One pulse every 20 ms. Its width, from about 1 to 2 ms, tells the servo which angle to move to.",
    "periodo 20 ms (50 Hz)": "20 ms period (50 Hz)", "angolo ": "angle ", "° → impulso di ": "° → pulse of ",
    "Tensione in ingresso": "Input voltage", "Tensione in uscita": "Output voltage", "Corrente assorbita": "Load current",
    "Un regolatore lineare butta in calore tutta la differenza di tensione. Uno switching (qui al 90% di rendimento) ne spreca molto meno.": "A linear regulator turns the whole voltage difference into heat. A switching one (90% efficient here) wastes far less.",
    "Ingresso troppo basso: un regolatore lineare classico vuole almeno 1 V in più dell'uscita.": "Input too low: a classic linear regulator needs at least 1 V more than its output.",
    "calore nel regolatore lineare": "heat in the linear regulator", "calore nello switching": "heat in the switching regulator",
    "lineare: P = (Vin − Vout) × I = ": "linear: P = (Vin − Vout) × I = ", ", rendimento ": ", efficiency ", "→ serve un dissipatore": "→ needs a heatsink",
    "Capacità": "Capacity", "Consumo da sveglio": "Awake current", "Consumo in sleep": "Sleep current", "Sveglio ogni ora": "Awake per hour",
    "Un ESP32 sempre acceso svuota una 18650 in meno di un giorno. Se dorme quasi sempre, la stessa cella dura mesi.": "An ESP32 that is always on drains an 18650 in less than a day. If it sleeps most of the time, the same cell lasts months.",
    " ore": " hours", " giorni": " days", " mesi": " months", "sempre acceso: ": "always on: ", "con il deep sleep: ": "with deep sleep: ",
    "corrente media = (": "average current = (", "autonomia = capacità utile (80%) / corrente media = ": "battery life = usable capacity (80%) / average current = "
  };

  window.LE_demos = { D: D, L: L, num: num, dec: dec, eng: eng, clamp: clamp, e12: e12, wire: wire, txt: txt, resV: resV, resH: resH, batt: batt, gnd: gnd, led: led, dot: dot,
    frame: frame, tick: tick, curve: curve, hline: hline, K: K, O: O, DIM: DIM, BG: BG, GREEN: GREEN, BLUE: BLUE };   // for the demos in demos2.js and demos3d.js
  window.LE_demo = function (el) {
    var f = D[el.dataset.demo];
    if (!f || el.dataset.ready) return;
    el.dataset.ready = "1";
    EN = document.documentElement.lang === "en";
    try { f(kit(el, f.plain)); } catch (e) { el.innerHTML = '<p class="lm-nogl">' + L("Questa demo non è riuscita a partire.", "This demo could not start.") + "</p>"; if (window.console) console.error(e); }
  };
})();
