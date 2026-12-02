/* learnelectronics: more interactive demos, written in both languages (they do not go through the dictionary of demos.js). */
(function () {
  "use strict";
  var X = window.LE_demos, D = X.D, L = X.L, num = X.num, eng = X.eng, clamp = X.clamp, wire = X.wire, txt = X.txt, resV = X.resV, resH = X.resH, batt = X.batt, gnd = X.gnd, dot = X.dot,
    frame = X.frame, tick = X.tick, curve = X.curve, hline = X.hline, K = X.K, O = X.O, DIM = X.DIM, BG = X.BG, GREEN = X.GREEN, BLUE = X.BLUE, RED = "#ff6b5e", YELLOW = "#f5c542";
  var before = Object.keys(D), MONO = "ui-monospace,Menlo,Consolas,monospace";
  function bad(s) { return '<span class="bad">' + s + "</span>"; }
  function ok(s) { return '<span class="ok">' + s + "</span>"; }
  function hex(v, n) { var s = v.toString(16).toUpperCase(); while (s.length < (n || 2)) s = "0" + s; return "0x" + s; }
  function path(pts) {                           // a polyline to walk along: at(distance) gives a point on it
    var len = [0], i;
    for (i = 2; i < pts.length; i += 2) len.push(len[len.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
    var total = len[len.length - 1];
    return { total: total, at: function (d) {
      d = ((d % total) + total) % total;
      for (var k = 1; k < len.length; k++) if (d <= len[k]) { var f = (d - len[k - 1]) / (len[k] - len[k - 1] || 1), j = (k - 1) * 2; return [pts[j] + (pts[j + 2] - pts[j]) * f, pts[j + 1] + (pts[j + 3] - pts[j + 1]) * f]; }
      return [pts[0], pts[1]];
    } };
  }
  function dur(sec) { return sec >= 5400 ? num(sec / 3600, 2) + " h" : sec >= 90 ? Math.round(sec / 60) + " min" : Math.round(sec) + " s"; }
  function label(g, s, x, y, color, align, size) { g.fillStyle = color || DIM; g.textAlign = align || "left"; g.font = (size || 12) + "px " + MONO; g.fillText(s, x, y); }

  // ================================================================ the oscilloscope
  D.scope = function (h) {
    var g = h.canvas(640, 372), TD = [1e-5, 2e-5, 5e-5, 1e-4, 2e-4, 5e-4, 1e-3, 2e-3, 5e-3, 1e-2, 2e-2, 5e-2, 0.1], VD = [0.1, 0.2, 0.5, 1, 2, 5], roll = 0, st = null;
    h.select("w", L("Segnale", "Signal"), [["sq", L("onda quadra, da 0 V in su", "square wave, from 0 V up")], ["pwm", L("PWM al 25%", "PWM at 25%")], ["sin", L("sinusoide", "sine wave")], ["tri", L("triangolare", "triangle wave")]], "sq");
    h.slider("f", L("Frequenza", "Frequency"), 10, 100000, 0, 1000, function (v) { return eng(v, "Hz"); }, { log: true });
    h.slider("a", L("Ampiezza picco-picco", "Peak-to-peak amplitude"), 0.5, 12, 0.5, 5, function (v) { return num(v) + " V"; });
    h.slider("td", L("Tempo per divisione", "Time per division"), 0, TD.length - 1, 1, 5, function (v) { return eng(TD[v], "s"); });
    h.slider("vd", L("Volt per divisione", "Volts per division"), 0, VD.length - 1, 1, 4, function (v) { return eng(VD[v], "V"); });
    h.check("trig", "Trigger", true);
    h.caption(L("Regola le due manopole finché sullo schermo ci stanno due o tre periodi, alti qualche divisione. Poi togli il trigger e guarda che cosa succede.",
      "Turn the two knobs until two or three periods fit on the screen, a few divisions tall. Then switch the trigger off and see what happens."));
    function sig(s, p) {
      p -= Math.floor(p);
      if (s.w === "sq") return p < 0.5 ? s.a : 0;
      if (s.w === "pwm") return p < 0.25 ? s.a : 0;
      if (s.w === "sin") return s.a / 2 * Math.sin(2 * Math.PI * p);
      return s.a * (p < 0.5 ? p * 2 - 0.5 : 1.5 - p * 2);
    }
    function paint() {
      var s = st, td = TD[s.td], vd = VD[s.vd], x0 = 36, y0 = 12, w = 600, hh = 320, yc = y0 + hh / 2, i, px;
      g.clearRect(0, 0, g.W, g.H);
      g.fillStyle = "#07130f"; g.fillRect(x0, y0, w, hh);
      g.lineWidth = 1;
      for (i = 0; i <= 10; i++) { g.strokeStyle = i === 5 ? "#3d5a4d" : "#1c3229"; g.beginPath(); g.moveTo(x0 + i * 60 + 0.5, y0); g.lineTo(x0 + i * 60 + 0.5, y0 + hh); g.stroke(); }
      for (i = 0; i <= 8; i++) { g.strokeStyle = i === 4 ? "#3d5a4d" : "#1c3229"; g.beginPath(); g.moveTo(x0, y0 + i * 40 + 0.5); g.lineTo(x0 + w, y0 + i * 40 + 0.5); g.stroke(); }
      g.save(); g.beginPath(); g.rect(x0, y0, w, hh); g.clip();
      var perPx = s.f * td / 60, n = clamp(Math.ceil(perPx * 12), 1, 24), ph = s.trig ? 0 : roll;
      g.strokeStyle = "#ffe14d"; g.lineWidth = 2; g.lineJoin = "round"; g.beginPath();
      for (px = 0; px <= w; px++) {
        var lo = Infinity, hi = -Infinity;
        for (i = 0; i < n; i++) { var v = sig(s, ph + (px + i / n) * perPx); if (v < lo) lo = v; if (v > hi) hi = v; }
        var ya = yc - hi / vd * 40, yb = yc - lo / vd * 40;
        if (px) g.lineTo(x0 + px, ya); else g.moveTo(x0, ya);
        if (yb - ya > 0.5) g.lineTo(x0 + px, yb);
      }
      g.stroke(); g.restore();
      label(g, "0 V ▸", x0 - 2, yc + 4, "#ffe14d", "right", 10);
      label(g, "CH1  " + eng(vd, "V") + "/div     " + eng(td, "s") + "/div     " + (s.trig ? "Trig ↑" : L("Trig spento", "Trig off")), x0, y0 + hh + 24, "#9fb0c2");
    }
    h.onDraw(function (s) {
      st = s;
      var td = TD[s.td], vd = VD[s.vd], div = 1 / s.f / td, tall = s.a / vd, top = (s.w === "sq" || s.w === "pwm" ? s.a : s.a / 2) / vd, msg = "";
      if (div > 10) msg = bad(L("Sullo schermo non entra nemmeno un periodo: alza il tempo per divisione.", "Not even one period fits on the screen: raise the time per division."));
      else if (div < 1) msg = bad(L("I periodi sono così fitti che non si distinguono: abbassa il tempo per divisione.", "The periods are packed so tightly that you cannot tell them apart: lower the time per division."));
      else if (top > 4) msg = bad(L("Il segnale esce dallo schermo: alza i volt per divisione.", "The signal goes off the screen: raise the volts per division."));
      else if (tall < 0.8) msg = bad(L("Il segnale è schiacciato: abbassa i volt per divisione per leggerlo meglio.", "The signal is squashed: lower the volts per division to read it better."));
      else if (!s.trig) msg = bad(L("Senza trigger ogni passata parte da un punto diverso dell'onda, e l'immagine scorre.", "Without the trigger every sweep starts from a different point of the wave, and the picture drifts."));
      else msg = ok(L("Così si legge bene.", "This reads well."));
      h.readout(L("Un periodo è largo ", "One period is ") + "<b>" + num(div) + L(" divisioni", " divisions") + "</b> × " + eng(td, "s") + " = <b>" + eng(1 / s.f, "s") + "</b>, " + L("quindi", "so") + " f = 1 / T = <b>" + eng(s.f, "Hz") + "</b>.<br>" +
        L("In altezza occupa ", "It is ") + "<b>" + num(tall) + L(" divisioni", " divisions") + "</b>" + L("", " tall") + " × " + eng(vd, "V") + " = <b>" + num(s.a) + " V</b> " + L("picco-picco", "peak to peak") + ".<br>" + msg);
      paint();
    });
    h.animate(function (t) { if (st && !st.trig) { roll = t * 0.83; paint(); } });
  };

  // ================================================================ Kirchhoff's laws
  D.kirchhoff = function (h) {
    var P = { main: path([60, 100, 60, 50, 330, 50]), back: path([330, 210, 60, 210, 60, 160]), b2: path([330, 50, 330, 210]), b3: path([330, 50, 460, 50, 460, 210, 330, 210]) };
    var dots = { main: [], back: [], b2: [], b3: [] }, ph = { main: 0, back: 0, b2: 0, b3: 0 }, sp = { main: 0, back: 0, b2: 0, b3: 0 }, last = 0;
    h.slider("v", L("Tensione", "Voltage"), 1, 24, 0.5, 9, function (v) { return num(v) + " V"; });
    h.slider("r1", "R1", 47, 10000, 0, 470, function (v) { return eng(v, "Ω"); }, { log: true });
    h.slider("r2", "R2", 47, 10000, 0, 1000, function (v) { return eng(v, "Ω"); }, { log: true });
    h.slider("r3", "R3", 47, 10000, 0, 2200, function (v) { return eng(v, "Ω"); }, { log: true });
    h.caption(L("Nel nodo A la corrente si divide: ne passa di più dove la resistenza è minore, ma la somma di quello che esce è sempre uguale a quello che entra.",
      "At node A the current splits: more of it goes where the resistance is lower, but what leaves always adds up to what comes in."));
    h.onDraw(function (s) {
      var rp = s.r2 * s.r3 / (s.r2 + s.r3), i1 = s.v / (s.r1 + rp), v1 = i1 * s.r1, va = s.v - v1, i2 = va / s.r2, i3 = va / s.r3, c = "", k;
      for (k in dots) c += '<g data-p="' + k + '">' + new Array(Math.round(P[k].total / 48) + 1).join('<circle r="3.6" fill="' + O + '"/>') + "</g>";
      h.svg(610, 250, wire([60, 100, 60, 50, 110, 50]) + wire([170, 50, 460, 50, 460, 90]) + wire([460, 150, 460, 210, 60, 210, 60, 160]) + wire([330, 50, 330, 90]) + wire([330, 150, 330, 210]) + c +
        batt(60, 100, num(s.v) + " V") + resH(110, 50, "R1 = " + eng(s.r1, "Ω")) + resV(330, 90) + resV(460, 90) + dot(330, 50) + dot(330, 210) +
        txt(330, 38, "A", "middle", K, 13) + txt(330, 232, "B", "middle", K, 13) +
        txt(250, 40, "I1 = " + eng(i1, "A") + " →", "middle", O, 12) + txt(140, 78, "V1 = " + eng(v1, "V"), "middle", BLUE, 12) +
        txt(346, 112, "R2 = " + eng(s.r2, "Ω"), "start", K, 12) + txt(346, 130, "I2 = " + eng(i2, "A") + " ↓", "start", O, 12) +
        txt(476, 112, "R3 = " + eng(s.r3, "Ω"), "start", K, 12) + txt(476, 130, "I3 = " + eng(i3, "A") + " ↓", "start", O, 12) +
        txt(316, 124, "V2 = " + eng(va, "V"), "end", BLUE, 12));
      for (k in dots) dots[k] = h.stage.querySelectorAll('g[data-p="' + k + '"] circle');
      sp.main = sp.back = 85; sp.b2 = 85 * i2 / i1; sp.b3 = 85 * i3 / i1;
      h.readout(L("Nodo A", "Node A") + ": I1 = I2 + I3 → <b>" + eng(i1, "A") + "</b> = " + eng(i2, "A") + " + " + eng(i3, "A") + "<br>" +
        L("Maglia", "Loop") + ": V − V1 − V2 = 0 → " + num(s.v) + " V − " + eng(v1, "V") + " − " + eng(va, "V") + " = <b>0</b><br>" +
        L("Il ramo con R2 porta ", "The branch with R2 carries ") + "<b>" + Math.round(100 * i2 / i1) + "%</b>" + L(" della corrente, quello con R3 il ", " of the current, the one with R3 ") + "<b>" + Math.round(100 * i3 / i1) + "%</b>.");
    });
    h.animate(function (t) {
      var dt = Math.min(0.05, t - (last || t)); last = t;
      for (var k in dots) { ph[k] += dt * sp[k]; for (var n = 0; n < dots[k].length; n++) { var q = P[k].at(ph[k] + n * P[k].total / dots[k].length); dots[k][n].setAttribute("cx", q[0]); dots[k][n].setAttribute("cy", q[1]); } }
    });
  };

  // ================================================================ power in a resistor
  D.power = function (h) {
    h.slider("v", L("Tensione", "Voltage"), 1, 24, 0.5, 5, function (v) { return num(v) + " V"; });
    h.slider("r", L("Resistenza", "Resistance"), 10, 10000, 0, 220, function (v) { return eng(v, "Ω"); }, { log: true });
    h.select("w", L("Resistenza da", "Resistor rated"), [["0.125", "⅛ W"], ["0.25", "¼ W"], ["0.5", "½ W"], ["1", "1 W"], ["5", "5 W"]], "0.25");
    h.slider("t", L("Accesa per", "Switched on for"), 1, 24, 1, 8, function (v) { return v + L(" ore al giorno", " hours a day"); });
    h.caption(L("La regola pratica: tieni la potenza sotto la metà di quella nominale, e la resistenza resta appena tiepida.", "The rule of thumb: keep the power below half the rated one, and the resistor stays barely warm."));
    h.onDraw(function (s) {
      var p = s.v * s.v / s.r, rated = +s.w, use = p / rated, heat = clamp(use - 0.5, 0, 1), wh = p * s.t, body, i, waves = "";
      body = use > 2 ? "#3a2a22" : "rgb(" + Math.round(214 + 41 * heat) + "," + Math.round(184 - 120 * heat) + "," + Math.round(140 - 110 * heat) + ")";
      for (i = 0; i < 5 && use > 0.5; i++) waves += '<path d="M' + (190 + i * 35) + " 62 q-8 -9 0 -18 q8 -9 0 -18" + '" fill="none" stroke="' + (use > 1 ? RED : YELLOW) + '" stroke-width="2.4" stroke-linecap="round" opacity="' + clamp((use - 0.5) * 1.2, 0.25, 1) + '"/>';
      var bar = clamp(use / 2, 0, 1) * 440;
      h.svg(560, 230, wire([40, 100, 170, 100]) + wire([350, 100, 520, 100]) + (use > 0.5 ? '<ellipse cx="260" cy="100" rx="' + (110 + 30 * clamp(use, 0, 2)) + '" ry="' + (34 + 14 * clamp(use, 0, 2)) + '" fill="' + RED + '" opacity="' + clamp((use - 0.5) * 0.22, 0, 0.4) + '"/>' : "") +
        '<rect x="170" y="76" width="180" height="48" rx="20" fill="' + body + '" stroke="#3a2f26" stroke-width="2"/>' +
        ["#8a5a2b", "#111", "#c0392b", "#c9a227"].map(function (c, n) { return '<rect x="' + (198 + n * 34 + (n === 3 ? 16 : 0)) + '" y="77" width="12" height="46" fill="' + c + '" opacity="' + (use > 2 ? 0.25 : 0.9) + '"/>'; }).join("") + waves +
        txt(260, 152, use > 2 ? L("bruciata", "burnt") : use > 1 ? L("scotta: oltre la potenza nominale", "burning hot: beyond its rating") : use > 0.5 ? L("calda", "hot") : L("tiepida", "barely warm"), "middle", use > 1 ? RED : use > 0.5 ? YELLOW : GREEN, 13) +
        '<rect x="60" y="182" width="440" height="14" rx="7" fill="#1c2630"/><rect x="60" y="182" width="110" height="14" rx="7" fill="#1f4d33"/><rect x="170" y="182" width="110" height="14" fill="#5a4a14"/>' +
        '<rect x="60" y="182" width="' + Math.max(4, bar) + '" height="14" rx="7" fill="' + (use > 1 ? RED : use > 0.5 ? YELLOW : GREEN) + '"/>' +
        txt(60, 174, "0", "middle", DIM, 11) + txt(170, 174, "50%", "middle", DIM, 11) + txt(280, 174, "100%", "middle", DIM, 11) + txt(500, 174, "200%", "middle", DIM, 11) +
        txt(280, 216, L("potenza usata rispetto a quella nominale", "power used compared with the rated one"), "middle", DIM, 11));
      h.readout("P = V² / R = " + num(s.v) + "² / " + eng(s.r, "Ω") + " = <b>" + eng(p, "W") + "</b> &nbsp; I = <b>" + eng(s.v / s.r, "A") + "</b> &nbsp; " + L("uso", "use") + ": <b>" + Math.round(use * 100) + "%</b><br>" +
        (use > 1 ? bad(L("Troppo: serve una resistenza da almeno ", "Too much: you need a resistor rated at least ") + eng(p * 2, "W") + ".") : use > 0.5 ? L("Funziona, ma scalda: meglio una resistenza più grande.", "It works, but it runs hot: a bigger resistor is better.") : ok(L("Va bene: è sotto la metà della potenza nominale.", "Fine: it is below half the rated power."))) + "<br>" +
        L("Energia in un giorno", "Energy in a day") + ": " + eng(p, "W") + " × " + s.t + " h = <b>" + eng(wh, "Wh") + "</b> &nbsp; " + L("in un anno, a 0,30 € al kWh", "in a year, at €0.30 per kWh") + ": <b>" + num(wh * 365 / 1000 * 0.3, 2) + " €</b>");
    });
  };

  // ================================================================ an inductor switched on and off
  D.inductor = function (h) {
    var g = h.canvas(640, 330);
    h.select("v", L("Alimentazione", "Supply"), [["5", "5 V"], ["12", "12 V"], ["24", "24 V"]], "12");
    h.slider("l", L("Induttanza", "Inductance"), 0.001, 1, 0, 0.1, function (v) { return eng(v, "H"); }, { log: true });
    h.slider("r", L("Resistenza della bobina", "Resistance of the coil"), 10, 1000, 0, 100, function (v) { return eng(v, "Ω"); }, { log: true });
    h.check("d", L("Diodo di ricircolo", "Flyback diode"), false);
    h.caption(L("È il caso di un relè o di un motore comandato da un transistor. Guarda la tensione quando l'interruttore si apre, poi aggiungi il diodo.",
      "This is a relay or a motor driven by a transistor. Watch the voltage when the switch opens, then add the diode."));
    h.onDraw(function (s) {
      var v = +s.v, tau = s.l / s.r, imax = v / s.r, x0 = 56, x1 = 624, i, x, y;
      g.clearRect(0, 0, g.W, g.H);
      function panel(top, hh, title, color) {
        g.strokeStyle = "#2a3643"; g.lineWidth = 1; g.strokeRect(x0 + 0.5, top + 0.5, x1 - x0, hh);
        g.strokeStyle = "#1f2933"; g.beginPath(); g.moveTo((x0 + x1) / 2 + 0.5, top); g.lineTo((x0 + x1) / 2 + 0.5, top + hh); g.stroke();
        label(g, title, x0 + 8, top + 16, color, "left", 12);
      }
      panel(12, 128, L("corrente nella bobina", "current in the coil"), O);
      panel(164, 128, L("tensione sul transistor", "voltage on the transistor"), BLUE);
      label(g, L("interruttore chiuso", "switch closed"), (x0 + (x0 + x1) / 2) / 2, 312, DIM, "center");
      label(g, L("interruttore aperto", "switch open"), ((x0 + x1) / 2 + x1) / 2, 312, DIM, "center");
      label(g, eng(imax, "A"), x0 - 6, 34, DIM, "right", 11); label(g, "0", x0 - 6, 138, DIM, "right", 11);
      label(g, num(v) + " V", x0 - 6, 258, DIM, "right", 11); label(g, "0", x0 - 6, 290, DIM, "right", 11);
      g.strokeStyle = O; g.lineWidth = 2.2; g.beginPath();                       // five time constants on each half
      for (i = 0; i <= 568; i++) {
        var t = i / 284 * 5, cur = t <= 5 ? 1 - Math.exp(-t) : (s.d ? (1 - Math.exp(-5)) * Math.exp(-(t - 5)) : (1 - Math.exp(-5)) * Math.exp(-(t - 5) * 60));
        x = x0 + i; y = 136 - cur * 104;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.stroke();
      g.strokeStyle = BLUE; g.beginPath(); g.moveTo(x0, 288); g.lineTo((x0 + x1) / 2, 288);
      if (s.d) { g.lineTo((x0 + x1) / 2, 252); g.lineTo((x0 + x1) / 2 + 150, 252); g.lineTo((x0 + x1) / 2 + 190, 256); g.lineTo(x1, 256); }
      else { g.lineTo((x0 + x1) / 2 + 1, 166); g.lineTo((x0 + x1) / 2 + 6, 166); for (i = 0; i <= 240; i++) g.lineTo((x0 + x1) / 2 + 6 + i, 256 - 90 * Math.exp(-i / 14) * Math.cos(i / 5)); g.lineTo(x1, 256); }
      g.stroke();
      if (!s.d) label(g, L("↑ oltre il limite del transistor", "↑ beyond the limit of the transistor"), (x0 + x1) / 2 + 14, 182, RED, "left", 12);
      else label(g, num(v) + " V + 0,7 V".replace(",", L(",", ".")), (x0 + x1) / 2 + 14, 244, GREEN, "left", 12);
      h.readout("τ = L / R = " + eng(s.l, "H") + " / " + eng(s.r, "Ω") + " = <b>" + eng(tau, "s") + "</b> &nbsp; " + L("corrente a regime", "final current") + " = V / R = <b>" + eng(imax, "A") + "</b> &nbsp; " +
        L("energia accumulata", "stored energy") + " = ½ L I² = <b>" + eng(0.5 * s.l * imax * imax, "J") + "</b><br>" +
        (s.d ? ok(L("Con il diodo la corrente continua a girare nella bobina e si spegne piano: il transistor vede al massimo l'alimentazione più 0,7 V.", "With the diode the current keeps circulating in the coil and dies away gently: the transistor sees the supply plus 0.7 V at most."))
          : bad(L("La corrente non può fermarsi di colpo: la tensione sale finché trova una strada, anche a centinaia di volt. Il transistor si rovina.", "The current cannot stop at once: the voltage climbs until it finds a way through, even to hundreds of volts. The transistor is damaged."))));
    });
  };

  // ================================================================ the curve of a diode
  var DIODES = {
    si: { is: 2.5e-9, n: 1.75, vf: 0.7, name: ["1N4148 (silicio)", "1N4148 (silicon)"] }, sch: { is: 3e-5, n: 1.37, vf: 0.3, name: ["1N5819 (Schottky)", "1N5819 (Schottky)"] },
    red: { is: 7.7e-18, n: 2, vf: 1.8, led: 1, name: ["LED rosso", "Red LED"] }, blue: { is: 1.6e-19, n: 3, vf: 3, led: 1, name: ["LED blu", "Blue LED"] }, z: { is: 2.5e-9, n: 1.75, vf: 0.7, vz: 5.1, name: ["Zener da 5,1 V", "5.1 V Zener"] }
  };
  function diodeI(d, v) {                        // amperes
    var i = d.is * (Math.exp(Math.min(v, 6) / (d.n * 0.02585)) - 1);
    if (d.vz && v < 0) i -= 1e-3 * Math.exp((-v - d.vz) / 0.03);
    return i;
  }
  D.diode = function (h) {
    var g = h.canvas(640, 300);
    h.select("d", L("Diodo", "Diode"), Object.keys(DIODES).map(function (k) { return [k, DIODES[k].name[L(0, 1)]]; }), "si");
    h.slider("v", L("Tensione applicata", "Applied voltage"), -7, 4, 0.05, 0.6, function (v) { return num(v) + " V"; });
    h.caption(L("Sotto la soglia non passa quasi nulla, appena sopra la corrente esplode: per questo un diodo va sempre accompagnato da qualcosa che limita la corrente.",
      "Below the threshold almost nothing flows, just above it the current takes off: that is why a diode always needs something that limits the current."));
    h.onDraw(function (s) {
      var d = DIODES[s.d], b = frame(g, L("tensione ai capi del diodo", "voltage across the diode"), L("corrente", "current")), i, v, y, cur = diodeI(d, s.v), ma = cur * 1000;
      function fx(v) { return (v + 7) / 11; }
      function fy(m) { return (m + 30) / 60; }
      for (i = -6; i <= 4; i += 2) tick(g, b, fx(i), 0, i + " V", "x");
      for (i = -30; i <= 30; i += 15) tick(g, b, 0, fy(i), i + " mA", "y");
      g.strokeStyle = "#44525f"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(b.l + fx(0) * (b.r - b.l), b.t); g.lineTo(b.l + fx(0) * (b.r - b.l), b.b); g.moveTo(b.l, b.b - 0.5 * (b.b - b.t)); g.lineTo(b.r, b.b - 0.5 * (b.b - b.t)); g.stroke();
      curve(g, b, function (x) { return fy(clamp(diodeI(d, x * 11 - 7) * 1000, -40, 40)); }, O, 1100);
      var mx = b.l + fx(s.v) * (b.r - b.l), my = b.b - clamp(fy(ma), 0, 1) * (b.b - b.t);
      g.fillStyle = "#fff"; g.beginPath(); g.arc(mx, my, 5, 0, 7); g.fill();
      label(g, L("in inversa", "reverse"), b.l + 10, b.t + 18, DIM); label(g, L("in diretta", "forward"), b.r - 10, b.t + 18, DIM, "right");
      var out = L("A ", "At ") + "<b>" + num(s.v) + " V</b> " + L("passano", "the current is") + " <b>" + (Math.abs(ma) > 30 ? L("più di 30 mA", "more than 30 mA") : Math.abs(ma) < 0.001 ? L("meno di 1 µA", "less than 1 µA") : eng(cur, "A")) + "</b>. ";
      if (Math.abs(ma) > 30) out += bad(L("Oltre il limite: senza una resistenza in serie il diodo si brucia in un attimo.", "Beyond the limit: without a series resistor the diode burns out in an instant."));
      else if (d.led && s.v < -5) out += bad(L("Un LED sopporta al massimo 5 V al contrario: così si rovina.", "An LED withstands 5 V in reverse at most: this damages it."));
      else if (d.vz && s.v < -d.vz + 0.1) out += ok(L("Lo Zener conduce al contrario e tiene ferma la tensione a 5,1 V: è il modo in cui lo si usa.", "The Zener conducts in reverse and holds the voltage at 5.1 V: this is how it is used."));
      else if (s.v < 0) out += L("In inversa il diodo è un interruttore aperto.", "In reverse the diode is an open switch.");
      else if (ma < 0.1) out += L("Sotto la soglia di circa ", "Below the threshold of about ") + num(d.vf) + L(" V il diodo è ancora spento.", " V the diode is still off.");
      else out += L("Il diodo conduce: bastano pochi centesimi di volt in più per raddoppiare la corrente.", "The diode conducts: a few hundredths of a volt more are enough to double the current.") + (d.led ? " " + L("Il LED è acceso.", "The LED is lit.") : "");
      h.readout(out);
    });
  };

  // ================================================================ rectifier and smoothing capacitor
  D.rectifier = function (h) {
    var g = h.canvas(640, 300), CS = [0, 10, 47, 100, 470, 1000, 2200, 4700];
    h.select("m", L("Raddrizzatore", "Rectifier"), [["h", L("un diodo (mezza onda)", "one diode (half wave)")], ["b", L("ponte di quattro diodi", "bridge of four diodes")]], "b");
    h.slider("c", L("Condensatore", "Capacitor"), 0, CS.length - 1, 1, 0, function (v) { return CS[v] ? CS[v] + " µF" : L("nessuno", "none"); });
    h.slider("i", L("Corrente assorbita", "Current drawn"), 0.01, 1, 0, 0.1, function (v) { return eng(v, "A"); }, { log: true });
    h.caption(L("In ingresso ci sono 12 V alternati a 50 Hz, come all'uscita di un trasformatore. Aggiungi il condensatore e guarda l'ondulazione che resta.",
      "The input is 12 V AC at 50 Hz, like the output of a transformer. Add the capacitor and watch the ripple that is left."));
    h.onDraw(function (s) {
      var vp = 12 * Math.SQRT2, c = CS[s.c] * 1e-6, b = frame(g, L("tempo", "time"), L("tensione", "voltage")), n = 3000, dt = 0.06 / n, out = [], v = 0, k, lo = Infinity, hi = -Infinity, sum = 0, cnt = 0;
      function fy(u) { return (u + 20) / 40; }
      for (k = 0; k <= 60; k += 20) tick(g, b, k / 60, 0, k + " ms", "x");
      for (k = -20; k <= 20; k += 10) tick(g, b, 0, fy(k), k + " V", "y");
      for (k = 0; k <= n; k++) {
        var a = vp * Math.sin(2 * Math.PI * 50 * k * dt), r = s.m === "h" ? Math.max(0, a - 0.7) : Math.max(0, Math.abs(a) - 1.4);
        v = c ? Math.max(r, v - s.i * dt / c) : r;
        if (v < 0) v = 0;
        out.push(v);
        if (k > n / 3) { lo = Math.min(lo, v); hi = Math.max(hi, v); sum += v; cnt++; }
      }
      g.setLineDash([4, 5]); curve(g, b, function (x) { return fy(vp * Math.sin(2 * Math.PI * 50 * x * 0.06)); }, "#5d6b7a", 600); g.setLineDash([]);
      curve(g, b, function (x) { return fy(out[Math.round(x * n)]); }, O, 600);
      label(g, L("- - ingresso", "- - input"), b.l + 0.36 * (b.r - b.l), b.b - 28, "#8292a3"); label(g, L("—— uscita", "—— output"), b.l + 0.36 * (b.r - b.l), b.b - 10, O);
      h.readout(L("Uscita: da ", "Output: from ") + "<b>" + num(lo) + " V</b>" + L(" a ", " to ") + "<b>" + num(hi) + " V</b>, " + L("in media", "on average") + " <b>" + num(sum / cnt) + " V</b> &nbsp; " + L("ondulazione", "ripple") + ": <b>" + num(hi - lo) + " V</b><br>" +
        (c ? L("Stima: ondulazione ≈ I / (f × C) = ", "Estimate: ripple ≈ I / (f × C) = ") + eng(s.i, "A") + " / (" + (s.m === "h" ? 50 : 100) + " Hz × " + CS[s.c] + " µF) = <b>" + num(s.i / ((s.m === "h" ? 50 : 100) * c)) + " V</b>. " +
          (hi - lo > 3 ? bad(L("Ancora troppa per alimentare un circuito: serve più capacità.", "Still too much to power a circuit: it needs more capacitance.")) : ok(L("Un regolatore di tensione dopo il condensatore toglie anche questa.", "A voltage regulator after the capacitor removes this too.")))
          : L("Senza condensatore la tensione torna a zero a ogni semionda: non è ancora una continua.", "Without a capacitor the voltage goes back to zero on every half wave: it is not DC yet.")));
    });
  };

  // ================================================================ a MOSFET used as a switch
  var FETS = { irlz: { name: "IRLZ44N", vth: 1.5, k: 30, rmin: 0.02, rth: 62 }, irf: { name: "IRF540N", vth: 3.5, k: 8, rmin: 0.04, rth: 62 }, n7000: { name: "2N7000", vth: 2.1, k: 0.12, rmin: 1.2, rth: 312, imax: 0.2 } };
  function fet(d, vgs, vcc, rl) {                // the current in the load, and what the MOSFET has to bear
    if (vgs <= d.vth) return { i: 0, vds: vcc, p: 0, off: true };
    var ov = vgs - d.vth, ron = d.rmin + 1 / (2 * d.k * ov), isat = d.k * ov * ov, i = Math.min(vcc / (rl + ron), isat);
    return { i: i, vds: vcc - i * rl, p: (vcc - i * rl) * i, ron: ron, half: i < vcc / (rl + ron) * 0.999 };
  }
  D.mosfet = function (h) {
    var g = h.canvas(640, 300);
    h.select("d", "MOSFET", [["irlz", "IRLZ44N (logic level)"], ["irf", "IRF540N"], ["n7000", "2N7000"]], "irlz");
    h.slider("vgs", L("Tensione sul gate", "Gate voltage"), 0, 10, 0.1, 5, function (v) { return num(v) + " V"; });
    h.slider("il", L("Corrente del carico (a 12 V)", "Load current (at 12 V)"), 0.05, 10, 0, 2, function (v) { return eng(v, "A"); }, { log: true });
    h.caption(L("Un MOSFET va usato tutto spento o tutto acceso. La curva azzurra mostra perché: nella zona di mezzo è lui a scaldarsi al posto del carico.",
      "A MOSFET should be either fully off or fully on. The blue curve shows why: in the zone in between it heats up instead of the load."));
    h.onDraw(function (s) {
      var d = FETS[s.d], rl = 12 / s.il, b = frame(g, L("tensione sul gate (Vgs)", "gate voltage (Vgs)"), ""), k, pmax = 0, r = fet(d, s.vgs, 12, rl);
      for (k = 0; k <= 100; k++) pmax = Math.max(pmax, fet(d, k / 10, 12, rl).p);
      for (k = 0; k <= 10; k += 2) tick(g, b, k / 10, 0, k + " V", "x");
      [[3.3, "ESP32: 3,3 V".replace(",", L(",", "."))], [5, "Arduino: 5 V"]].forEach(function (m) {
        var x = b.l + m[0] / 10 * (b.r - b.l);
        g.strokeStyle = "#55708a"; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(x, b.t); g.lineTo(x, b.b); g.stroke(); g.setLineDash([]);
        g.save(); g.translate(x - 5, b.b - 8); g.rotate(-Math.PI / 2); label(g, m[1], 0, 0, "#8fa6bd", "left", 11); g.restore();
      });
      curve(g, b, function (x) { return fet(d, x * 10, 12, rl).p / (pmax || 1) * 0.9; }, BLUE, 400);
      curve(g, b, function (x) { return fet(d, x * 10, 12, rl).i / s.il * 0.9; }, O, 400);
      var mx = b.l + s.vgs / 10 * (b.r - b.l);
      g.fillStyle = "#fff"; g.beginPath(); g.arc(mx, b.b - r.i / s.il * 0.9 * (b.b - b.t), 5, 0, 7); g.fill();
      g.fillStyle = BLUE; g.beginPath(); g.arc(mx, b.b - r.p / (pmax || 1) * 0.9 * (b.b - b.t), 4, 0, 7); g.fill();
      label(g, L("corrente nel carico", "current in the load"), b.r - 10, b.t + 0.42 * (b.b - b.t), O, "right"); label(g, L("potenza dissipata dal MOSFET", "power dissipated by the MOSFET"), b.r - 10, b.t + 0.42 * (b.b - b.t) + 18, BLUE, "right");
      var dt = r.p * d.rth, out;
      if (r.off) out = L("Sotto la soglia di circa ", "Below the threshold of about ") + num(d.vth) + L(" V il MOSFET è spento: nel carico non passa corrente.", " V the MOSFET is off: no current flows in the load.");
      else if (r.half) out = bad(L("Acceso a metà: nel carico passano solo ", "Half on: only ") + eng(r.i, "A") + L(" su ", " out of ") + eng(s.il, "A") + L(", e sul MOSFET restano ", " flow in the load, and ") + num(r.vds) + L(" V. Dissipa ", " V are left on the MOSFET. It dissipates ") + "<b>" + eng(r.p, "W") + "</b>" +
        (dt > 125 ? L(": senza dissipatore si brucia.", ": without a heatsink it burns out.") : L(": circa ", ": about ") + Math.round(dt) + L(" °C in più.", " °C of extra heat.")));
      else out = (dt > 60 ? "" : '<span class="ok">') + L("Acceso del tutto: Rds(on) ≈ ", "Fully on: Rds(on) ≈ ") + eng(r.ron, "Ω") + L(", sul MOSFET cadono solo ", ", only ") + eng(r.vds, "V") + L(" e si dissipano ", " drop on the MOSFET, which dissipates ") + "<b>" + eng(r.p, "W") + "</b>" +
        (dt > 125 ? ". " + bad(L("Con questa corrente serve un dissipatore.", "With this current it needs a heatsink.")) : dt > 60 ? ". " + L("Scalda: circa ", "It runs warm: about ") + Math.round(dt) + L(" °C in più senza dissipatore.", " °C more without a heatsink.") : L(": resta freddo.", ": it stays cool.") + "</span>");
      if (d.imax && r.i > d.imax) out += "<br>" + bad(L("Il 2N7000 regge al massimo 200 mA: per questo carico è troppo piccolo.", "The 2N7000 handles 200 mA at most: it is too small for this load."));
      h.readout(out);
    });
  };

  // ================================================================ one I2C frame on the two wires
  D.i2cframe = function (h) {
    var g = h.canvas(700, 236);
    h.text("a", L("Indirizzo (hex)", "Address (hex)"), "3C", 2);
    h.select("rw", L("Operazione", "Operation"), [["0", L("scrittura", "write")], ["1", L("lettura", "read")]], "0");
    h.text("b", L("Dato (hex)", "Data (hex)"), "A5", 2);
    h.check("ack", L("Il dispositivo c'è", "The device is there"), true);
    h.caption(L("In arancione quello che scrive il master, in azzurro quello che scrive il dispositivo. SDA cambia solo quando SCL è bassa: le uniche eccezioni sono START e STOP.",
      "In orange what the master writes, in blue what the device writes. SDA changes only while SCL is low: the only exceptions are START and STOP."));
    h.onDraw(function (s) {
      var a = parseInt(s.a, 16), by = parseInt(s.b, 16), rw = +s.rw, okA = /^[0-9a-f]{1,2}$/i.test(s.a) && a <= 0x7f, okB = /^[0-9a-f]{1,2}$/i.test(s.b), k;
      g.clearRect(0, 0, g.W, g.H);
      if (!okA || !okB) { label(g, L("Scrivi un indirizzo tra 00 e 7F e un dato tra 00 e FF.", "Type an address from 00 to 7F and a data byte from 00 to FF."), g.W / 2, 120, RED, "center", 13); h.readout(""); return; }
      var first = (a << 1) | rw, bits = [], M = O, S = BLUE;      // every bit: value, who drives the line, label
      for (k = 7; k >= 0; k--) bits.push({ v: (first >> k) & 1, c: M });
      bits.push({ v: s.ack ? 0 : 1, c: s.ack ? S : "#8292a3" });
      if (s.ack) { for (k = 7; k >= 0; k--) bits.push({ v: (by >> k) & 1, c: rw ? S : M }); bits.push({ v: rw ? 1 : 0, c: rw ? M : S }); }
      var n = bits.length + 2, x0 = 46, sw = (g.W - x0 - 10) / n, CH = 46, CL = 84, DH = 122, DL = 160;
      function seg(x1, y1, x2, y2, c) { g.strokeStyle = c; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
      label(g, "SCL", 8, CH + 24, K, "left", 13); label(g, "SDA", 8, DH + 24, K, "left", 13);
      seg(x0, CH, x0 + sw, CH, M); seg(x0 + sw, CH, x0 + sw, CL, M);                                                   // START: SDA falls while SCL is high
      seg(x0, DH, x0 + sw * 0.5, DH, M); seg(x0 + sw * 0.5, DH, x0 + sw * 0.5, DL, M); seg(x0 + sw * 0.5, DL, x0 + sw, DL, M);
      var prev = DL;
      bits.forEach(function (bt, j) {
        var x = x0 + (j + 1) * sw, y = bt.v ? DH : DL;
        seg(x, CL, x + sw * 0.28, CL, M); seg(x + sw * 0.28, CL, x + sw * 0.28, CH, M); seg(x + sw * 0.28, CH, x + sw * 0.72, CH, M); seg(x + sw * 0.72, CH, x + sw * 0.72, CL, M); seg(x + sw * 0.72, CL, x + sw, CL, M);
        if (y !== prev) seg(x, prev, x, y, bt.c);
        seg(x, y, x + sw, y, bt.c); prev = y;
        label(g, String(bt.v), x + sw / 2, DL + 20, bt.c, "center", 12);
      });
      var xs = x0 + (bits.length + 1) * sw;                                                                              // STOP: SDA rises while SCL is high
      seg(xs, CL, xs + sw * 0.28, CL, M); seg(xs + sw * 0.28, CL, xs + sw * 0.28, CH, M); seg(xs + sw * 0.28, CH, xs + sw, CH, M);
      if (prev !== DL) seg(xs, prev, xs, DL, M);
      seg(xs, DL, xs + sw * 0.62, DL, M); seg(xs + sw * 0.62, DL, xs + sw * 0.62, DH, M); seg(xs + sw * 0.62, DH, xs + sw, DH, M);
      function group(from, count, text, c) {
        var xa = x0 + from * sw + 3, xb = x0 + (from + count) * sw - 3;
        g.strokeStyle = c; g.lineWidth = 1.2; g.beginPath(); g.moveTo(xa, DL + 28); g.lineTo(xa, DL + 33); g.lineTo(xb, DL + 33); g.lineTo(xb, DL + 28); g.stroke();
        label(g, text, (xa + xb) / 2, DL + 50, c, "center", 11.5);
      }
      group(0, 1, "START", M); group(1, 7, L("indirizzo ", "address ") + hex(a), M); group(8, 1, rw ? "R" : "W", M); group(9, 1, s.ack ? "ACK" : "NACK", s.ack ? S : "#8292a3");
      if (s.ack) { group(10, 8, L("dato ", "data ") + hex(by), rw ? S : M); group(18, 1, rw ? "NACK" : "ACK", rw ? M : S); }
      group(n - 1, 1, "STOP", M);
      h.readout(L("Primo byte sul filo: indirizzo ", "First byte on the wire: address ") + hex(a) + L(" spostato di un bit a sinistra, più il bit di lettura o scrittura = ", " shifted left by one bit, plus the read or write bit = ") + "<b>" + hex(first) + "</b>.<br>" +
        (s.ack ? L("Al nono colpo di clock il dispositivo tiene bassa SDA: è l'ACK, « ci sono ».", "On the ninth clock pulse the device holds SDA low: that is the ACK, “I am here”.") + (rw ? " " + L("In lettura è il master a chiudere con un NACK: « basta così ».", "When reading it is the master that ends with a NACK: “that is enough”.") : "")
          : bad(L("Nessuno risponde all'indirizzo ", "Nobody answers at address ") + hex(a) + L(": SDA resta alta (NACK) e il master chiude subito con lo STOP. È quello che vede uno scanner I2C su un indirizzo vuoto.", ": SDA stays high (NACK) and the master closes at once with the STOP. This is what an I2C scanner sees at an empty address."))));
    });
  };

  // ================================================================ SPI: two shift registers that swap their contents
  D.spi = function (h) {
    var g = h.canvas(700, 316);
    h.text("m", L("Byte del master (hex)", "Master byte (hex)"), "9F", 2);
    h.text("s", L("Byte dello slave (hex)", "Slave byte (hex)"), "C2", 2);
    h.select("mode", L("Modo", "Mode"), [["0", "0 (CPOL 0, CPHA 0)"], ["1", "1 (CPOL 0, CPHA 1)"], ["2", "2 (CPOL 1, CPHA 0)"], ["3", "3 (CPOL 1, CPHA 1)"]], "0");
    h.slider("k", L("Colpi di clock", "Clock pulses"), 0, 8, 1, 0, function (v) { return String(v); });
    h.caption(L("Fai avanzare il clock un colpo alla volta: a ogni colpo un bit esce dal master su MOSI e uno dallo slave su MISO. I trattini verticali sono gli istanti in cui i bit vengono letti.",
      "Advance the clock one pulse at a time: on every pulse one bit leaves the master on MOSI and one leaves the slave on MISO. The vertical dashes are the instants at which the bits are read."));
    h.onDraw(function (s) {
      var m = parseInt(s.m, 16), sl = parseInt(s.s, 16), mode = +s.mode, cpol = mode >> 1, cpha = mode & 1, k, x0 = 64, sw = (g.W - x0 - 12) / 10;
      g.clearRect(0, 0, g.W, g.H);
      if (!/^[0-9a-f]{1,2}$/i.test(s.m) || !/^[0-9a-f]{1,2}$/i.test(s.s)) { label(g, L("Scrivi due byte tra 00 e FF.", "Type two bytes from 00 to FF."), g.W / 2, 140, RED, "center", 13); h.readout(""); return; }
      var rows = { cs: [22, 44], sck: [66, 92], mosi: [116, 142], miso: [166, 192] };
      function lvl(row, v) { return rows[row][v ? 0 : 1]; }
      function wave(row, pts, c) { g.strokeStyle = c; g.lineWidth = 2.2; g.beginPath(); pts.forEach(function (p, i) { var x = x0 + p[0] * sw, y = lvl(row, p[1]); if (i) { g.lineTo(x, g.lastY); g.lineTo(x, y); } else g.moveTo(x, y); g.lastY = y; }); g.lineTo(x0 + 10 * sw, g.lastY); g.stroke(); }
      label(g, "CS", 8, 38, K, "left", 13); label(g, "SCK", 8, 84, K, "left", 13); label(g, "MOSI", 8, 134, O, "left", 13); label(g, "MISO", 8, 184, BLUE, "left", 13);
      g.fillStyle = "rgba(254,139,60,0.10)"; g.fillRect(x0 + sw, 14, s.k * sw, 190);
      wave("cs", [[0, 1], [0.7, 0], [9.3, 1]], K);
      var ck = [[0, cpol]];
      for (k = 0; k < 8; k++) { if (cpha) { ck.push([1 + k, 1 - cpol]); ck.push([1.5 + k, cpol]); } else { ck.push([1.5 + k, 1 - cpol]); ck.push([2 + k, cpol]); } }
      wave("sck", ck, K);
      var mo = [[0, 0]], mi = [[0, 0]];
      for (k = 0; k < 8; k++) { mo.push([1 + k, (m >> (7 - k)) & 1]); mi.push([1 + k, (sl >> (7 - k)) & 1]); }
      mo.push([9, 0]); mi.push([9, 0]);
      wave("mosi", mo, O); wave("miso", mi, BLUE);
      for (k = 0; k < 8; k++) {
        var xm = x0 + (1.5 + k) * sw;
        g.strokeStyle = k < s.k ? "#fff" : "#55708a"; g.lineWidth = 1; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(xm, 58); g.lineTo(xm, 198); g.stroke(); g.setLineDash([]);
        label(g, String((m >> (7 - k)) & 1), xm, 110, O, "center", 11); label(g, String((sl >> (7 - k)) & 1), xm, 160, BLUE, "center", 11);
      }
      function reg(y, title, own, other, cOwn, cOther) {                         // after k pulses the low k bits come from the other side
        label(g, title, x0, y + 20, K, "left", 13);
        for (var i = 0; i < 8; i++) {
          var mine = i < 8 - s.k, bit = mine ? (own >> (7 - (i + s.k))) & 1 : (other >> (7 - (i - (8 - s.k)))) & 1, x = x0 + 178 + i * 34;
          g.fillStyle = "#1c2630"; g.strokeStyle = mine ? cOwn : cOther; g.lineWidth = 1.6; g.beginPath(); g.rect(x, y, 28, 30); g.fill(); g.stroke();
          label(g, String(bit), x + 14, y + 21, mine ? cOwn : cOther, "center", 15);
        }
        var val = ((own << s.k) | (other >> (8 - s.k))) & 0xff;
        label(g, "= " + hex(val), x0 + 178 + 8 * 34 + 10, y + 21, K, "left", 14);
        return val;
      }
      var vm = reg(222, L("Registro del master", "Master register"), m, sl, O, BLUE), vs = reg(266, L("Registro dello slave", "Slave register"), sl, m, BLUE, O);
      h.readout(L("Modo ", "Mode ") + mode + L(": a riposo il clock è ", ": at rest the clock is ") + (cpol ? L("alto", "high") : L("basso", "low")) + L("; i bit si leggono sul fronte di ", "; the bits are read on the ") +
        ((cpol ^ cpha) ? L("discesa", "falling edge") : L("salita", "rising edge")) + L("", "") + ".<br>" +
        L("Dopo ", "After ") + "<b>" + s.k + "</b>" + L(" colpi: master = ", " pulses: master = ") + "<b>" + hex(vm) + "</b>, slave = <b>" + hex(vs) + "</b>. " +
        (s.k === 8 ? ok(L("I due byte si sono scambiati di posto: SPI trasmette e riceve sempre insieme.", "The two bytes have swapped places: SPI always sends and receives at the same time.")) : ""));
    });
  };

  // ================================================================ taming a noisy reading
  D.smooth = function (h) {
    var g = h.canvas(640, 290), N = 240, noise = [], k, seed = 12345;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    for (k = 0; k < N; k++) noise.push((rnd() + rnd() + rnd() + rnd() - 2) * 1.73);     // about one unit of standard deviation
    function truth(i) { return i < 80 ? 20 : i < 170 ? 60 : 35; }
    h.select("m", L("Filtro", "Filter"), [["ma", L("media mobile", "moving average")], ["ema", L("filtro esponenziale", "exponential filter")], ["med", L("mediana", "median")]], "ma");
    h.slider("n", L("Forza del filtro", "Strength of the filter"), 1, 40, 1, 8, function (v) { return v === 1 ? L("spento", "off") : "N = " + v; });
    h.slider("z", L("Rumore", "Noise"), 0, 10, 0.5, 4, function (v) { return "± " + num(v); });
    h.check("sp", L("Disturbi isolati", "Stray spikes"), false);
    h.caption(L("In grigio le letture del sensore, in verde il valore vero, in arancione quello filtrato. Più filtri, più la curva è pulita, ma più arriva in ritardo.",
      "In grey the readings of the sensor, in green the true value, in orange the filtered one. The more you filter, the cleaner the curve, but the later it arrives."));
    h.onDraw(function (s) {
      var raw = [], out = [], b = frame(g, L("campioni", "samples"), L("lettura", "reading")), i, j, y = truth(0), n = s.n;
      for (i = 0; i < N; i++) raw.push(truth(i) + noise[i] * s.z + (s.sp && i % 23 === 11 ? (i % 2 ? 30 : -28) : 0));
      for (i = 0; i < N; i++) {
        if (s.m === "ema") { y += 2 / (n + 1) * (raw[i] - y); out.push(y); }
        else {
          var win = raw.slice(Math.max(0, i - n + 1), i + 1);
          if (s.m === "ma") out.push(win.reduce(function (a, c) { return a + c; }, 0) / win.length);
          else { win.sort(function (a, c) { return a - c; }); out.push(win.length % 2 ? win[(win.length - 1) / 2] : (win[win.length / 2 - 1] + win[win.length / 2]) / 2); }
        }
      }
      for (j = 0; j <= 80; j += 20) tick(g, b, 0, j / 80, String(j), "y");
      for (j = 0; j <= 240; j += 60) tick(g, b, j / 240, 0, String(j), "x");
      function line(arr, c, w, dash) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); for (var q = 0; q < N; q++) { var X = b.l + q / (N - 1) * (b.r - b.l), Y = b.b - clamp(arr[q] / 80, 0, 1) * (b.b - b.t); if (q) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); g.setLineDash([]); }
      line(raw, "#6b7a8a", 1); line(raw.map(function (v, q) { return truth(q); }), GREEN, 1.4, [5, 5]); line(out, O, 2.4);
      var err = 0, e0 = 0, cnt = 0, delay = 0;
      for (i = 40; i < N; i++) if ((i < 80) || (i >= 130 && i < 170) || i >= 215) { err += Math.pow(out[i] - truth(i), 2); e0 += Math.pow(raw[i] - truth(i), 2); cnt++; }
      for (i = 80; i < 170 && out[i] < 56; i++) delay++;
      var code = s.m === "ema" ? "filtrato += " + num(2 / (n + 1), 2).replace(",", ".") + " * (lettura - filtrato);" : s.m === "ma" ? L("filtrato = media delle ultime ", "filtered = average of the last ") + n + L(" letture", " readings") : L("filtrato = valore centrale delle ultime ", "filtered = middle value of the last ") + n + L(" letture, messe in ordine", " readings, sorted");
      if (s.m === "ema" && L(0, 1)) code = "filtered += " + num(2 / (n + 1), 2) + " * (reading - filtered);";
      h.readout(L("Scarto dal valore vero: ", "Distance from the true value: ") + "<b>± " + num(Math.sqrt(err / cnt), 2) + "</b> (" + L("senza filtro", "unfiltered") + " ± " + num(Math.sqrt(e0 / cnt), 2) + ") &nbsp; " +
        L("ritardo dopo un gradino: ", "delay after a step: ") + "<b>" + delay + L(" campioni", " samples") + "</b><br><code>" + code + "</code>" +
        (s.sp && s.m !== "med" ? "<br>" + L("I disturbi isolati sporcano la media: prova la mediana, che li scarta.", "Stray spikes spoil the average: try the median, which throws them away.") : s.sp && n >= 3 ? "<br>" + ok(L("La mediana ignora i disturbi isolati.", "The median ignores the stray spikes.")) : ""));
    });
  };

  // ================================================================ where to put the probes of a multimeter
  D.multimeter = function (h) {
    h.select("mode", L("Selettore", "Dial"), [["v", L("V: tensione continua", "V: DC voltage")], ["r", L("Ω: resistenza", "Ω: resistance")], ["c", L("continuità", "continuity")], ["a", L("mA: corrente", "mA: current")]], "v");
    h.select("at", L("Puntali", "Probes"), [["bat", L("ai capi della batteria", "across the battery")], ["r1", L("ai capi di R1", "across R1")], ["r2", L("ai capi di R2", "across R2")], ["w", L("ai due estremi di un filo", "at the two ends of a wire")], ["ser", L("in serie, aprendo il circuito", "in series, opening the circuit")]], "r1");
    h.check("on", L("Batteria collegata", "Battery connected"), true);
    h.caption(L("Una batteria da 9 V, R1 da 1 kΩ e R2 da 2 kΩ in serie. Prova tutte le combinazioni: alcune danno la misura giusta, altre sono gli errori classici.",
      "A 9 V battery, R1 of 1 kΩ and R2 of 2 kΩ in series. Try every combination: some give the right measurement, others are the classic mistakes."));
    var PT = { bat: [60, 86, 60, 196], r1: [136, 60, 224, 60], r2: [320, 92, 320, 190], w: [240, 60, 306, 60], ser: [214, 220, 166, 220] };
    function measure(s) {
      var on = s.on, at = s.at, d = L(",", ".");
      function f(v, n) { return v.toFixed(n).replace(".", d); }
      if (s.mode === "v") {
        if (!on) return ["0" + d + "00", "V", L("Senza alimentazione non c'è nessuna tensione da misurare.", "Without power there is no voltage to measure."), ""];
        if (at === "ser") return ["9" + d + "00", "V", L("In serie il voltmetro interrompe il circuito: con i suoi 10 MΩ non lascia passare quasi nulla. La tensione si misura in parallelo.", "In series the voltmeter breaks the circuit: with its 10 MΩ it lets almost nothing through. Voltage is measured in parallel."), "bad"];
        if (at === "w") return ["0" + d + "00", "V", L("Tra i due estremi di un filo non c'è differenza di tensione.", "There is no voltage difference between the two ends of a wire."), ""];
        return [f(at === "bat" ? 9 : at === "r1" ? 3 : 6, 2), "V", L("Giusto: la tensione si misura in parallelo, senza toccare il circuito.", "Right: voltage is measured in parallel, without touching the circuit.") + (at === "bat" ? "" : " " + L("3 V + 6 V fanno i 9 V della batteria.", "3 V + 6 V make the 9 V of the battery.")), "ok"];
      }
      if (s.mode === "a") {
        if (!on) return ["0" + d + "00", "mA", L("Senza alimentazione non passa corrente.", "Without power no current flows."), ""];
        if (at === "ser") return ["3" + d + "00", "mA", L("Giusto: la corrente si misura in serie. Il multimetro prende il posto di un pezzo di filo, e il puntale rosso va nella boccola mA.", "Right: current is measured in series. The multimeter takes the place of a piece of wire, and the red probe goes in the mA socket."), "ok"];
        if (at === "bat") return ["FUSE", "", L("Cortocircuito! In corrente il multimetro è quasi un filo: ai capi della batteria fa passare tutta la corrente che lei riesce a dare. Se va bene salta il fusibile.", "Short circuit! When measuring current the multimeter is almost a wire: across the battery it lets through all the current the battery can give. With luck the fuse blows."), "bad"];
        if (at === "w") return ["0" + d + "00", "mA", L("In parallelo a un filo la corrente continua a passare dal filo, non dal multimetro.", "In parallel with a wire the current keeps flowing through the wire, not through the multimeter."), ""];
        return [f(at === "r1" ? 4.5 : 9, 2), "mA", L("Così il multimetro scavalca la resistenza come un filo: il numero è vero, ma il circuito non è più quello di prima.", "This way the multimeter bypasses the resistor like a wire: the number is true, but the circuit is no longer the one it was."), "bad"];
      }
      if (on) return ["- - - -", "", L("Mai misurare resistenza o continuità con il circuito alimentato: la lettura è falsa e il multimetro può rovinarsi. Prima scollega la batteria.", "Never measure resistance or continuity with the circuit powered: the reading is false and the multimeter can be damaged. Disconnect the battery first."), "bad"];
      if (s.mode === "r") {
        if (at === "ser") return ["OL", "", L("OL vuol dire circuito aperto: tra i due puntali non c'è nessun percorso.", "OL means open circuit: there is no path between the two probes."), ""];
        if (at === "w") return ["0" + d + "2", "Ω", L("Un filo ha una resistenza quasi nulla.", "A wire has almost no resistance."), "ok"];
        return [at === "r1" ? "1" + d + "000" : at === "r2" ? "2" + d + "000" : "3" + d + "000", "kΩ", at === "bat" ? L("Dove stava la batteria vedi R1 e R2 in serie: 1 kΩ + 2 kΩ.", "Where the battery was you see R1 and R2 in series: 1 kΩ + 2 kΩ.") : L("Giusto: la resistenza si misura a circuito spento.", "Right: resistance is measured with the circuit off."), "ok"];
      }
      if (at === "w") return ["0" + d + "2", "Ω  ♪", L("Bip: i due punti sono collegati tra loro. È il modo più rapido per controllare un filo o una saldatura.", "Beep: the two points are connected to each other. It is the quickest way to check a wire or a solder joint."), "ok"];
      return ["OL", "", L("Nessun suono: tra i puntali non c'è un collegamento diretto. Il cicalino suona solo sotto qualche decina di ohm.", "No sound: there is no direct connection between the probes. The buzzer sounds only below a few tens of ohms."), ""];
    }
    h.onDraw(function (s) {
      var r = measure(s), p = PT[s.at], cur = s.mode === "a", jr = cur ? 428 : 548, ang = { v: -135, r: -45, a: 45, c: 135 }[s.mode], open = s.at === "ser", dim = s.on ? 1 : 0.28;
      h.svg(600, 300, wire([60, 110, 60, 60, 130, 60]) + wire([190, 60, 320, 60, 320, 110]) + (open ? wire([320, 170, 320, 220, 214, 220]) + wire([166, 220, 60, 220, 60, 170]) : wire([320, 170, 320, 220, 60, 220, 60, 170])) +
        '<g opacity="' + dim + '">' + batt(60, 110, "9 V") + "</g>" + (s.on ? "" : txt(84, 146, L("scollegata", "disconnected"), "start", RED, 11)) + resH(130, 60, "R1 = 1 kΩ") + resV(320, 110) + txt(304, 145, "R2 = 2 kΩ", "end") +
        '<rect x="392" y="14" width="192" height="272" rx="16" fill="#e9a820"/><rect x="402" y="24" width="172" height="252" rx="10" fill="#232b33"/>' +
        '<rect x="414" y="36" width="148" height="58" rx="6" fill="#c5d3b4"/>' +
        '<text x="' + (r[1] ? 520 : 488) + '" y="78" text-anchor="' + (r[1] ? "end" : "middle") + '" fill="#1a2118" font-size="34" font-family="' + MONO + '" font-weight="700">' + r[0] + "</text>" + (r[1] ? '<text x="526" y="78" fill="#1a2118" font-size="13" font-family="' + MONO + '">' + r[1] + "</text>" : "") +
        '<circle cx="488" cy="166" r="40" fill="#39444f" stroke="#11161b" stroke-width="2"/><g transform="rotate(' + ang + ' 488 166)"><rect x="482" y="160" width="46" height="12" rx="6" fill="#e9a820"/></g>' +
        txt(432, 124, "V", "middle", ang === -135 ? "#fff" : DIM, 15) + txt(544, 124, "Ω", "middle", ang === -45 ? "#fff" : DIM, 15) + txt(546, 216, "mA", "middle", ang === 45 ? "#fff" : DIM, 13) + txt(430, 216, "•)))", "middle", ang === 135 ? "#fff" : DIM, 12) +
        [[428, "mA"], [488, "COM"], [548, "VΩ"]].map(function (j) { return '<circle cx="' + j[0] + '" cy="254" r="9" fill="#11161b" stroke="' + (j[0] === 488 ? "#555" : "#b03a30") + '" stroke-width="3"/>' + txt(j[0], 238, j[1], "middle", DIM, 10); }).join("") +
        '<path d="M' + jr + " 254 C" + jr + " 330, " + (p[0] + 40) + " " + (p[1] + 90) + ", " + p[0] + " " + p[1] + '" fill="none" stroke="#e5484d" stroke-width="3.5" stroke-linecap="round"/>' +
        '<path d="M488 254 C488 320, ' + (p[2] - 30) + " " + (p[3] + 80) + ", " + p[2] + " " + p[3] + '" fill="none" stroke="#11161b" stroke-width="5" stroke-linecap="round"/><path d="M488 254 C488 320, ' + (p[2] - 30) + " " + (p[3] + 80) + ", " + p[2] + " " + p[3] + '" fill="none" stroke="#5b6672" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5.5" fill="#e5484d" stroke="#fff" stroke-width="1.2"/><circle cx="' + p[2] + '" cy="' + p[3] + '" r="5.5" fill="#2b333b" stroke="#fff" stroke-width="1.2"/>');
      h.readout(L("Il multimetro segna ", "The multimeter shows ") + "<b>" + r[0] + (r[1] ? " " + r[1] : "") + "</b>.<br>" + (r[3] ? '<span class="' + r[3] + '">' + r[2] + "</span>" : r[2]));
    });
  };

  // ================================================================ a game: which symbol is this?
  D.symbols = function (h) {
    var c = '<circle cx="100" cy="55" r="', LEADS = "M20 55H72M128 55H180", DI = "M20 55H80M120 55H180M80 35V75L120 55ZM120 35V75";
    var S = [
      [L("Resistenza", "Resistor"), "M20 55H70M130 55H180M70 40H130V70H70Z"],
      [L("Potenziometro", "Potentiometer"), "M20 55H70M130 55H180M70 40H130V70H70ZM100 8V34M93 24L100 36L107 24"],
      [L("Condensatore", "Capacitor"), "M20 55H92M108 55H180M92 30V80M108 30V80"],
      [L("Condensatore elettrolitico", "Electrolytic capacitor"), "M20 55H90M106 55H180M90 30V80M112 30Q100 55 112 80M66 36H80M73 29V43"],
      [L("Induttore", "Inductor"), "M20 55H50a12.5 12.5 0 0 1 25 0a12.5 12.5 0 0 1 25 0a12.5 12.5 0 0 1 25 0a12.5 12.5 0 0 1 25 0H180"],
      [L("Diodo", "Diode"), DI],
      ["LED", DI + "M104 26L118 12M118 12L110 13M118 12L117 20M120 34L134 20M134 20L126 21M134 20L133 28"],
      [L("Diodo Zener", "Zener diode"), DI + "M120 35L112 29M120 75L128 81"],
      [L("Transistor NPN", "NPN transistor"), "M20 55H86M86 35V75M86 46L112 28V6M86 64L112 82V104M112 82L101 81M112 82L108 72", c + '32"/>'],
      [L("MOSFET a canale N", "N-channel MOSFET"), "M20 70H80M80 36V74M88 32V44M88 49V61M88 66V78M88 38H116V6M88 72H116V104M88 55H116V72M88 55L98 50M88 55L98 60"],
      [L("Pulsante", "Push button"), "M20 64H74M126 64H180M70 48H130M100 48V30M90 30H110", '<circle cx="78" cy="64" r="4"/><circle cx="122" cy="64" r="4"/>'],
      [L("Interruttore", "Switch"), "M20 55H76M124 55H180M83 52L120 32", '<circle cx="80" cy="55" r="4"/><circle cx="120" cy="55" r="4"/>'],
      [L("Batteria", "Battery"), "M20 55H90M110 55H180M90 30V80M66 34H78M72 28V40", '<path d="M110 42V68" stroke-width="6"/>'],
      [L("Massa (GND)", "Ground (GND)"), "M100 12V55M74 55H126M83 66H117M92 77H108"],
      [L("Motore", "Motor"), LEADS, c + '28"/><text x="100" y="64" text-anchor="middle" font-size="26" font-family="sans-serif" fill="' + K + '" stroke="none">M</text>'],
      [L("Amplificatore operazionale", "Op-amp"), "M70 18V92L140 55ZM30 38H70M30 72H70M140 55H176M77 38H87M77 72H87M82 67V77"],
      [L("Lampadina", "Lamp"), LEADS + "M80 35L120 75M120 35L80 75", c + '28"/>'],
      [L("Fusibile", "Fuse"), "M20 55H180M70 43H130V67H70Z"],
      [L("Quarzo", "Crystal"), "M20 55H82M118 55H180M82 34V76M118 34V76M92 30H108V80H92Z"]
    ];
    var box = h.html('<div class="sym-game"><div class="sym-pic"></div><p class="sym-q"></p><div class="sym-opts"></div><p class="sym-score" aria-live="polite"></p></div>');
    var pic = box.querySelector(".sym-pic"), q = box.querySelector(".sym-q"), opts = box.querySelector(".sym-opts"), score = box.querySelector(".sym-score"), order, at, good, first;
    h.el.children[1].hidden = true; h.readout("");
    h.caption(L("Sugli schemi i componenti si riconoscono dal simbolo: qui ci sono i diciannove che incontri più spesso.", "On schematics the components are recognised by their symbol: here are the nineteen you meet most often."));
    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function start() { order = shuffle(S.map(function (x, i) { return i; })); at = 0; good = 0; ask(); }
    function ask() {
      if (at >= order.length) {
        pic.innerHTML = ""; opts.innerHTML = ""; q.textContent = L("Finito: ne hai riconosciuti ", "Done: you recognised ") + good + L(" su ", " out of ") + S.length + L(" al primo colpo.", " at the first try.");
        var again = document.createElement("button"); again.type = "button"; again.textContent = L("Ricomincia", "Start again"); again.addEventListener("click", start); opts.appendChild(again); score.textContent = ""; return;
      }
      var me = order[at], names = shuffle([me].concat(shuffle(S.map(function (x, i) { return i; }).filter(function (i) { return i !== me; })).slice(0, 3)));
      first = true;
      pic.innerHTML = '<svg viewBox="0 0 200 110" role="img" aria-label="' + L("Un simbolo da riconoscere", "A symbol to recognise") + '"><g fill="none" stroke="' + K + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + S[me][1] + '"/>' + (S[me][2] || "") + "</g></svg>";
      q.textContent = L("Che componente è?", "Which component is this?");
      opts.innerHTML = "";
      names.forEach(function (i) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = S[i][0];
        b.addEventListener("click", function () {
          if (i === me) { b.className = "right"; if (first) good++; [].forEach.call(opts.children, function (o) { o.disabled = true; }); at++; setTimeout(function () { if (h.alive()) ask(); }, 650); }
          else { b.className = "wrong"; b.disabled = true; first = false; }
          score.textContent = L("Simbolo ", "Symbol ") + Math.min(at + (i === me ? 0 : 1), S.length) + L(" di ", " of ") + S.length + " · " + good + L(" giusti al primo colpo", " right at the first try");
        });
        opts.appendChild(b);
      });
      score.textContent = L("Simbolo ", "Symbol ") + (at + 1) + L(" di ", " of ") + S.length + " · " + good + L(" giusti al primo colpo", " right at the first try");
    }
    start();
  };

  // ================================================================ how a battery empties
  var CELLS = {
    lipo: { name: ["LiPo / Li-ion (1 cella)", "LiPo / Li-ion (1 cell)"], sag: 0.1, c: [[0, 4.2], [5, 4.1], [10, 4.05], [20, 3.95], [30, 3.87], [40, 3.82], [50, 3.78], [60, 3.74], [70, 3.7], [80, 3.65], [90, 3.55], [95, 3.4], [100, 3]],
      tip: ["Non va mai scaricata sotto i 3,0 V: si rovina. Ci pensa il circuito di protezione.", "It must never be discharged below 3.0 V: it gets damaged. The protection circuit takes care of that."] },
    lfp: { name: ["LiFePO4 (1 cella)", "LiFePO4 (1 cell)"], sag: 0.08, c: [[0, 3.6], [5, 3.4], [10, 3.33], [20, 3.3], [50, 3.27], [80, 3.22], [90, 3.15], [95, 3], [100, 2.5]],
      tip: ["La curva è così piatta che dalla tensione non si capisce quanta carica resta.", "The curve is so flat that the voltage does not tell you how much charge is left."] },
    nimh: { name: ["NiMH stilo AA", "NiMH AA"], sag: 0.08, c: [[0, 1.42], [5, 1.32], [10, 1.28], [20, 1.26], [50, 1.23], [80, 1.19], [90, 1.14], [95, 1.08], [100, 1]],
      tip: ["Tiene 1,2 V quasi fino alla fine, poi crolla di colpo.", "It holds 1.2 V almost to the end, then drops suddenly."] },
    alk: { name: ["Alcalina stilo AA", "Alkaline AA"], sag: 0.45, c: [[0, 1.6], [10, 1.48], [20, 1.4], [40, 1.3], [60, 1.22], [80, 1.12], [90, 1.02], [100, 0.8]],
      tip: ["La tensione cala per tutta la scarica, e con correnti alte la capacità si riduce molto.", "The voltage falls all through the discharge, and with high currents the capacity shrinks a lot."] },
    coin: { name: ["Bottone CR2032", "CR2032 coin cell"], sag: 4, c: [[0, 3.2], [5, 3], [20, 2.95], [60, 2.9], [80, 2.8], [90, 2.6], [95, 2.3], [100, 2]],
      tip: ["È fatta per correnti minuscole: già a pochi milliampere la tensione si siede.", "It is made for tiny currents: at just a few milliamps the voltage sags."] }
  };
  function cellV(cell, dod, rate) {
    var c = cell.c, k = 1;
    while (k < c.length - 1 && c[k][0] < dod) k++;
    var f = (dod - c[k - 1][0]) / (c[k][0] - c[k - 1][0]);
    return c[k - 1][1] + (c[k][1] - c[k - 1][1]) * f - cell.sag * rate * (1 + dod / 60);
  }
  D.discharge = function (h) {
    var g = h.canvas(640, 300);
    h.select("d", L("Batteria", "Battery"), Object.keys(CELLS).map(function (k) { return [k, CELLS[k].name[L(0, 1)]]; }), "lipo");
    h.slider("r", L("Carico", "Load"), 0.02, 2, 0, 0.2, function (v) { return num(v) + " C"; }, { log: true });
    h.slider("cut", L("Il circuito si spegne sotto", "The circuit switches off below"), 0, 1, 0.01, 0.35, function () { return ""; });
    h.caption(L("1 C è la corrente che svuota la batteria in un'ora: per una da 2000 mAh sono 2 A. Sposta la soglia e guarda quanta carica resta inutilizzata.",
      "1 C is the current that empties the battery in one hour: for a 2000 mAh one that is 2 A. Move the threshold and see how much charge is left unused."));
    h.onDraw(function (s) {
      var cell = CELLS[s.d], c = cell.c, hi = c[0][1], lo = c[c.length - 1][1], span = hi - lo, y0 = lo - span * 0.25, y1 = hi + span * 0.08, cut = lo + s.cut * span, used = 100, k;
      var b = frame(g, L("capacità usata", "capacity used"), L("tensione", "voltage"));
      function fy(v) { return (v - y0) / (y1 - y0); }
      for (k = 0; k <= 100; k += 25) tick(g, b, k / 100, 0, k + "%", "x");
      for (k = 0; k <= 4; k++) tick(g, b, 0, fy(lo + span * k / 4), num(lo + span * k / 4) + " V", "y");
      g.setLineDash([4, 5]); curve(g, b, function (x) { return fy(cellV(cell, x * 100, 0)); }, "#5d6b7a", 300); g.setLineDash([]);
      curve(g, b, function (x) { return fy(cellV(cell, x * 100, s.r)); }, O, 300);
      hline(g, b, fy(cut), RED, num(cut) + " V");
      for (k = 0; k <= 100; k += 0.5) if (cellV(cell, k, s.r) < cut) { used = k; break; }
      var x = b.l + used / 100 * (b.r - b.l);
      g.fillStyle = "rgba(255,107,94,0.12)"; g.fillRect(x, b.t, b.r - x, b.b - b.t);
      if (used < 96) label(g, L("carica non usata", "charge left unused"), b.r - 8, b.t + 18, RED, "right");
      h.el.querySelectorAll(".lm-controls output")[1].textContent = num(cut) + " V";
      if (used === 0) { h.readout(bad(L("A questa corrente la tensione scende subito sotto la soglia: il circuito non parte nemmeno.", "At this current the voltage falls below the threshold at once: the circuit does not even start.")) + "<br>" + cell.tip[L(0, 1)]); return; }
      h.readout(L("A ", "At ") + num(s.r) + " C " + L("la batteria dura circa ", "the battery lasts about ") + "<b>" + dur(used / 100 / s.r * 3600) + "</b>" +
        L(": il circuito si spegne quando è stato usato il ", ": the circuit switches off when ") + "<b>" + Math.round(used) + "%</b>" + L(" della capacità.", " of the capacity has been used.") + "<br>" + cell.tip[L(0, 1)] +
        (used < 70 ? "<br>" + bad(L("Quasi un terzo della carica, o di più, resta nella batteria: serve una soglia più bassa o un convertitore.", "Almost a third of the charge, or more, stays in the battery: you need a lower threshold or a converter.")) : ""));
    });
  };

  // ================================================================ how wide a PCB trace must be
  D.trace = function (h) {
    h.slider("i", L("Corrente", "Current"), 0.1, 10, 0, 1, function (v) { return eng(v, "A"); }, { log: true });
    h.select("dt", L("Riscaldamento ammesso", "Allowed heating"), [["10", "+10 °C"], ["20", "+20 °C"], ["30", "+30 °C"]], "10");
    h.select("oz", L("Rame", "Copper"), [["1", "35 µm (1 oz)"], ["2", "70 µm (2 oz)"]], "1");
    h.select("in", L("Strato", "Layer"), [["0", L("esterno", "outer")], ["1", L("interno", "inner")]], "0");
    h.caption(L("La formula è quella della norma IPC-2221. Le due piste sottili sono lì per confronto: sono quelle che si usano per i segnali.", "The formula is the one from the IPC-2221 standard. The two thin traces are there for comparison: they are the ones used for signals."));
    h.onDraw(function (s) {
      var k = +s.in ? 0.024 : 0.048, area = Math.pow(s.i / (k * Math.pow(+s.dt, 0.44)), 1 / 0.725), mil = area / (+s.oz * 1.378), mm = mil * 0.0254, t = +s.oz * 35e-6;
      var r = 1.72e-8 * 0.1 / (mm / 1000 * t), px = 11, wpx = Math.max(1.2, mm * px);
      function tr(y, w, c, text) { return '<rect x="150" y="' + (y - w / 2) + '" width="330" height="' + w + '" fill="' + c + '"/><circle cx="150" cy="' + y + '" r="' + Math.max(5, w / 2 + 3) + '" fill="' + c + '"/><circle cx="150" cy="' + y + '" r="2.2" fill="#0d3b2a"/><circle cx="480" cy="' + y + '" r="' + Math.max(5, w / 2 + 3) + '" fill="' + c + '"/><circle cx="480" cy="' + y + '" r="2.2" fill="#0d3b2a"/>' + txt(138, y + 4, text, "end", "#cfe8dc", 11); }
      var yb = 92 + Math.max(24, wpx / 2 + 14);
      h.svg(560, yb + wpx / 2 + 44, '<rect x="6" y="6" width="548" height="' + (yb + wpx / 2 + 32) + '" rx="10" fill="#0d3b2a" stroke="#14553c" stroke-width="2"/>' +
        tr(34, 0.15 * px, "#c9a227", "0,15 mm".replace(",", L(",", "."))) + tr(62, 0.25 * px, "#c9a227", "0,25 mm".replace(",", L(",", "."))) + tr(yb, wpx, "#fe8b3c", num(mm, 2) + " mm") +
        '<path d="M490 ' + (yb + wpx / 2 + 16) + "h" + px + '" stroke="#cfe8dc" stroke-width="2"/>' + txt(490 + px + 6, yb + wpx / 2 + 20, "1 mm", "start", "#cfe8dc", 11));
      h.readout(L("Larghezza minima: ", "Minimum width: ") + "<b>" + num(mm, 2) + " mm</b> (" + Math.round(mil) + " mil) " + L("per ", "for ") + eng(s.i, "A") + ".<br>" +
        L("Dieci centimetri di questa pista hanno ", "Ten centimetres of this trace have ") + "<b>" + eng(r, "Ω") + "</b>: " + L("ci cadono ", "they drop ") + eng(r * s.i, "V") + L(" e si dissipano ", " and dissipate ") + eng(r * s.i * s.i, "W") + "." +
        (mm < 0.15 ? "<br>" + L("Il calcolo dà meno del minimo che si riesce a fabbricare: usa comunque almeno 0,15 mm, meglio 0,25.", "The calculation gives less than the minimum that can be made: use at least 0.15 mm anyway, better 0.25.") : mm > 3 ? "<br>" + L("Per correnti così conviene una zona di rame intera, non una pista.", "For currents like this a whole copper area is better than a trace.") : ""));
    });
  };

  // ================================================================ why low voltage is safe to touch
  D.shock = function (h) {
    var Z = [[0.01, 1, "#1f9d55", ["meno di 1 mA: non si sente", "below 1 mA: not felt"]], [1, 10, "#b7950b", ["da 1 a 10 mA: formicolio, poi dolore", "1 to 10 mA: tingling, then pain"]],
      [10, 30, "#d35400", ["da 10 a 30 mA: i muscoli si bloccano", "10 to 30 mA: the muscles lock"]], [30, 1000, "#c0392b", ["oltre 30 mA: pericolo per il cuore", "above 30 mA: danger for the heart"]]];
    h.slider("v", L("Tensione", "Voltage"), 1, 400, 0, 12, function (v) { return num(v) + " V"; }, { log: true });
    h.select("r", L("Pelle", "Skin"), [["100000", L("asciutta (circa 100 kΩ)", "dry (about 100 kΩ)")], ["10000", L("umida (circa 10 kΩ)", "damp (about 10 kΩ)")], ["1000", L("bagnata (circa 1 kΩ)", "wet (about 1 kΩ)")]], "100000");
    h.caption(L("Valori indicativi, per la corrente alternata di rete che attraversa il corpo da una mano all'altra. Tra 10 e 30 mA può diventare impossibile lasciare la presa; il salvavita di casa scatta a 30 mA.",
      "Indicative values, for mains alternating current crossing the body from one hand to the other. Between 10 and 30 mA it can become impossible to let go; a household residual-current device trips at 30 mA."));
    h.onDraw(function (s) {
      var ma = s.v / +s.r * 1000, k, z = Z[0], out = "";
      function fx(m) { return 30 + (Math.log10(clamp(m, 0.01, 1000)) + 2) / 5 * 540; }
      Z.forEach(function (q) { if (ma >= q[0]) z = q; });
      Z.forEach(function (q, n) {
        var lx = 30 + (n % 2) * 280, ly = 128 + (n > 1 ? 20 : 0);
        out += '<rect x="' + fx(q[0]) + '" y="70" width="' + (fx(q[1]) - fx(q[0])) + '" height="30" fill="' + q[2] + '"/><rect x="' + lx + '" y="' + (ly - 10) + '" width="11" height="11" rx="2" fill="' + q[2] + '"/>' + txt(lx + 18, ly, q[3][L(0, 1)], "start", q === z ? "#fff" : DIM, 11.5);
      });
      for (k = -2; k <= 3; k++) out += txt(fx(Math.pow(10, k)), 62, num(Math.pow(10, k)) + (k === 3 ? " mA" : ""), "middle", DIM, 11);
      out += '<path d="M' + fx(ma) + " 30l-9 -14h18z" + '" fill="#fff"/><path d="M' + fx(ma) + ' 30V104" stroke="#fff" stroke-width="2.5"/>' + txt(clamp(fx(ma), 70, 530), 12, eng(ma / 1000, "A"), "middle", "#fff", 13);
      h.svg(600, 158, out);
      h.readout("I = V / R = " + num(s.v) + " V / " + eng(+s.r, "Ω") + " = <b>" + eng(ma / 1000, "A") + "</b>: " + (ma < 1 ? ok(z[3][L(0, 1)].split(": ")[1] + ".") : ma < 10 ? z[3][L(0, 1)].split(": ")[1] + "." : bad(z[3][L(0, 1)].split(": ")[1] + ".")) + "<br>" +
        (s.v <= 50 && ma < 1 ? L("Le basse tensioni non riescono a spingere abbastanza corrente attraverso la pelle: per questo i circuiti a 5, 9 o 12 V si toccano senza pericolo.", "Low voltages cannot push enough current through the skin: that is why 5, 9 or 12 V circuits can be touched without danger.")
          : s.v <= 50 ? L("Con la pelle umida o bagnata anche una tensione bassa fa passare una corrente che si sente: si lavora sempre con le mani asciutte.", "With damp or wet skin even a low voltage pushes a current you can feel: always work with dry hands.")
          : bad(L("Sopra i 50 V circa una tensione va trattata come pericolosa. La rete a 230 V può uccidere: non si lavora mai su un circuito collegato alla presa.", "Above about 50 V a voltage has to be treated as dangerous. The 230 V mains can kill: never work on a circuit connected to the socket."))));
    });
  };

  // ================================================================ will the radio signal get there?
  D.link = function (h) {
    var RX = { sf12: [-137, "LoRa SF12"], sf7: [-123, "LoRa SF7"], nrf: [-94, "nRF24L01 250 kbps"], ble: [-95, "Bluetooth LE"], wifi: [-90, "Wi-Fi / ESP-NOW"] };
    h.select("rx", L("Radio", "Radio"), Object.keys(RX).map(function (k) { return [k, RX[k][1]]; }), "sf7");
    h.select("f", L("Banda", "Band"), [["433", "433 MHz"], ["868", "868 MHz"], ["2400", "2,4 GHz".replace(",", L(",", "."))]], "868");
    h.slider("p", L("Potenza trasmessa", "Transmitted power"), 0, 20, 1, 14, function (v) { return v + " dBm"; });
    h.slider("d", L("Distanza", "Distance"), 10, 50000, 0, 1000, function (v) { return eng(v, "m"); }, { log: true });
    h.select("o", L("In mezzo", "In between"), [["0", L("campo aperto", "open field")], ["12", L("un muro", "one wall")], ["30", L("case e alberi", "houses and trees")]], "0");
    h.caption(L("Ogni volta che la distanza raddoppia si perdono 6 dB. Il collegamento regge finché quello che arriva resta sopra la sensibilità del ricevitore, meglio se con 10 dB di margine.",
      "Every time the distance doubles 6 dB are lost. The link holds as long as what arrives stays above the sensitivity of the receiver, better with 10 dB of margin."));
    h.onDraw(function (s) {
      var f = +s.f, loss = 20 * Math.log10(s.d / 1000) + 20 * Math.log10(f) + 32.44, got = s.p - loss - +s.o, sens = RX[s.rx][0], margin = got - sens, k, out = "";
      var far = Math.pow(10, (s.p - +s.o - sens - 10 - 32.44 - 20 * Math.log10(f)) / 20) * 1000;
      function fx(db) { return 40 + (30 - clamp(db, -150, 30)) / 180 * 520; }
      out += '<rect x="40" y="62" width="520" height="16" rx="8" fill="#1c2630"/>';
      out += '<rect x="' + Math.min(fx(got), fx(sens)) + '" y="62" width="' + Math.abs(fx(sens) - fx(got)) + '" height="16" fill="' + (margin >= 10 ? "#1f9d55" : margin >= 0 ? "#b7950b" : "#c0392b") + '"/>';
      for (k = 30; k >= -150; k -= 30) out += '<path d="M' + fx(k) + ' 80v6" stroke="' + DIM + '"/>' + txt(fx(k), 100, k + (k === -150 ? " dBm" : ""), "middle", DIM, 11);
      out += '<circle cx="' + fx(s.p) + '" cy="70" r="7" fill="' + O + '"/>' + txt(fx(s.p), 50, L("trasmesso", "sent"), "middle", O, 11.5);
      out += '<circle cx="' + fx(got) + '" cy="70" r="7" fill="#fff"/>' + txt(clamp(fx(got), 90, 520), 30, L("ricevuto ", "received ") + Math.round(got) + " dBm", "middle", "#fff", 11.5) + '<path d="M' + fx(got) + ' 36V62" stroke="#fff" stroke-width="1.2"/>';
      out += '<path d="M' + fx(sens) + ' 54V86" stroke="' + BLUE + '" stroke-width="3"/>' + txt(clamp(fx(sens), 90, 500), 122, L("sensibilità ", "sensitivity ") + sens + " dBm", "middle", BLUE, 11.5) + '<path d="M' + fx(sens) + ' 86V108" stroke="' + BLUE + '" stroke-width="1.2"/>';
      h.svg(600, 132, out);
      h.readout(L("Attenuazione in aria: ", "Loss in the air: ") + "<b>" + Math.round(loss) + " dB</b>" + (+s.o ? L(", più ", ", plus ") + s.o + L(" dB di ostacoli", " dB of obstacles") : "") + " → " + L("arrivano ", "what arrives is ") + "<b>" + Math.round(got) + " dBm</b>, " + L("margine ", "margin ") + "<b>" + Math.round(margin) + " dB</b>: " +
        (margin >= 10 ? ok(L("collegamento solido.", "a solid link.")) : margin >= 0 ? L("al limite: basta poco per perderlo.", "on the edge: it takes little to lose it.") : bad(L("non arriva.", "it does not get there."))) + "<br>" +
        L("Il limite teorico, con 10 dB di margine e antenne che si vedono, è circa ", "The theoretical limit, with 10 dB of margin and antennas in sight of each other, is about ") + "<b>" + eng(far, "m") + "</b>" + L(": nella pratica terreno e ostacoli lo accorciano molto.", ": in practice terrain and obstacles shorten it a lot."));
    });
  };

  // ================================================================ the water analogy, moving
  D.water = function (h) {
    var g = h.canvas(640, 250), P = [], k, st = null, last = 0;
    for (k = 0; k < 46; k++) P.push({ x: 150 + Math.random() * 450, y: Math.random() * 2 - 1 });
    h.slider("v", L("Pressione = tensione", "Pressure = voltage"), 1, 12, 0.5, 5, function (v) { return num(v) + " V"; });
    h.slider("r", L("Strozzatura = resistenza", "Narrowing = resistance"), 100, 2200, 0, 470, function (v) { return eng(v, "Ω"); }, { log: true });
    h.caption(L("Alza il livello del serbatoio o allarga il tubo: l'acqua scorre più in fretta. Con la corrente succede lo stesso.", "Raise the level of the tank or widen the pipe: the water flows faster. The same happens with current."));
    h.onDraw(function (s) { st = s; h.readout(L("portata = pressione / strozzatura", "flow = pressure / narrowing") + " &nbsp;→&nbsp; I = V / R = " + num(s.v) + " V / " + eng(s.r, "Ω") + " = <b>" + eng(s.v / s.r, "A") + "</b>"); });
    h.animate(function (t) {
      if (!st) return;
      var dt = Math.min(0.05, t - (last || t)), ma = st.v / st.r * 1000, speed = 34 * Math.log(1 + ma), gap = 5 + 19 * Math.sqrt(100 / st.r), lvl = st.v / 12 * 170, yc = 204, i;
      last = t;
      function half(x) { var d = Math.abs(x - 372); return d > 70 ? 12 : gap / 2 + (12 - gap / 2) * Math.pow(d / 70, 2); }      // half the height of the pipe at x
      g.clearRect(0, 0, g.W, g.H);
      g.fillStyle = "#12324d"; g.fillRect(34, 216 - lvl, 112, lvl);
      g.strokeStyle = "#7f8fa0"; g.lineWidth = 2; g.beginPath(); g.moveTo(34, 26); g.lineTo(34, 216); g.lineTo(146, 216); g.moveTo(146, 26); g.lineTo(146, 192); g.stroke();
      g.fillStyle = "#12324d"; g.beginPath(); g.moveTo(146, yc - 12);
      for (i = 146; i <= 610; i += 4) g.lineTo(i, yc - half(i));
      for (i = 610; i >= 146; i -= 4) g.lineTo(i, yc + half(i));
      g.closePath(); g.fill(); g.strokeStyle = "#7f8fa0"; g.beginPath();
      for (i = 146; i <= 610; i += 4) { if (i === 146) g.moveTo(i, yc - half(i)); else g.lineTo(i, yc - half(i)); }
      g.stroke(); g.beginPath();
      for (i = 146; i <= 610; i += 4) { if (i === 146) g.moveTo(i, yc + half(i)); else g.lineTo(i, yc + half(i)); }
      g.stroke();
      g.fillStyle = BLUE;
      P.forEach(function (p) {
        p.x += dt * speed * 12 / half(p.x);                                     // the water runs faster where the pipe is narrow
        if (p.x > 610) { p.x = 150; p.y = Math.random() * 2 - 1; }
        g.beginPath(); g.arc(p.x, yc + p.y * (half(p.x) - 3), 2.6, 0, 7); g.fill();
      });
      label(g, L("pressione → tensione", "pressure → voltage"), 162, 60, K, "left", 12); label(g, num(st.v) + " V", 162, 78, O, "left", 13);
      label(g, L("strozzatura → resistenza", "narrowing → resistance"), 372, 152, K, "center", 12); label(g, eng(st.r, "Ω"), 372, 170, O, "center", 13);
      label(g, L("portata → corrente", "flow → current"), 560, 152, K, "center", 12); label(g, eng(st.v / st.r, "A"), 560, 170, O, "center", 13);
    });
  };

  // ================================================================ what goes on the workbench
  D.toolkit = function (h) {
    var I = [
      ["bb", L("Breadboard", "Breadboard"), '<rect x="-34" y="-20" width="68" height="40" rx="4" fill="#ece7db"/><path d="M-28 -12H28M-28 -4H28M-28 6H28M-28 14H28" stroke="#3a3a3a" stroke-width="2.4" stroke-dasharray="2 4"/>', "abd"],
      ["jw", L("Cavetti", "Jumper wires"), '<path d="M-30 14C-20 -30 0 -30 6 14" fill="none" stroke="#e5484d" stroke-width="3"/><path d="M-16 16C-6 -24 18 -24 26 16" fill="none" stroke="#f5c542" stroke-width="3"/><path d="M-2 18C10 -14 26 -14 32 18" fill="none" stroke="#4c9bff" stroke-width="3"/>', "abd"],
      ["mm", L("Multimetro", "Multimeter"), '<rect x="-18" y="-26" width="36" height="52" rx="5" fill="#e9a820"/><rect x="-12" y="-20" width="24" height="12" rx="2" fill="#c5d3b4"/><circle cx="0" cy="6" r="9" fill="#232b33"/><path d="M0 6L6 0" stroke="#e9a820" stroke-width="3"/>', "abcd"],
      ["kit", L("Resistenze, LED", "Resistors, LEDs"), '<path d="M-34 8H-22M2 8H14" stroke="#b9c0c8" stroke-width="2"/><rect x="-22" y="2" width="24" height="12" rx="5" fill="#d6b88c"/><path d="M-16 2V14M-10 2V14M-4 2V14" stroke="#8a5a2b" stroke-width="2"/><path d="M14 -4V-12a10 10 0 0 1 20 0V-4Z" fill="#e5484d"/><path d="M19 -4V16M29 -4V10" stroke="#b9c0c8" stroke-width="2"/>', "ab"],
      ["mcu", L("Arduino o ESP32", "Arduino or ESP32"), '<rect x="-32" y="-20" width="64" height="40" rx="4" fill="#0f7f8c"/><rect x="-6" y="-4" width="22" height="14" fill="#1b1e22"/><rect x="-36" y="-8" width="12" height="14" fill="#c9ced4"/><path d="M-18 -16H26M-10 16H26" stroke="#1b1e22" stroke-width="4" stroke-dasharray="3 2"/>', "bd"],
      ["usb", L("Cavo USB dati", "USB data cable"), '<path d="M-30 12C-30 -24 14 22 14 -6" fill="none" stroke="#b9c0c8" stroke-width="4"/><rect x="6" y="-22" width="16" height="18" rx="2" fill="#c9ced4"/><rect x="10" y="-28" width="8" height="8" fill="#8a929b"/>', "bd"],
      ["iron", L("Saldatore", "Soldering iron"), '<path d="M-30 22L2 -6" stroke="#2f6fd6" stroke-width="9" stroke-linecap="round"/><path d="M2 -6L22 -22" stroke="#b9c0c8" stroke-width="4" stroke-linecap="round"/><path d="M22 -22L30 -28" stroke="#fe8b3c" stroke-width="3" stroke-linecap="round"/>', "cd"],
      ["tin", L("Stagno, flussante", "Solder, flux"), '<circle cx="-4" cy="2" r="18" fill="#59616b"/><circle cx="-4" cy="2" r="7" fill="#232b33"/><path d="M12 -8C26 -16 30 -2 34 -14" fill="none" stroke="#cfd6dd" stroke-width="3"/>', "cd"],
      ["cut", L("Tronchesino, pinze", "Cutters, pliers"), '<path d="M-24 24L8 -8M24 24L-8 -8" stroke="#e5484d" stroke-width="7" stroke-linecap="round"/><path d="M8 -8L16 -24M-8 -8L-16 -24" stroke="#b9c0c8" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="0" r="3" fill="#232b33"/>', "acd"],
      ["bat", L("Batterie", "Batteries"), '<rect x="-30" y="-14" width="56" height="28" rx="4" fill="#232b33" stroke="#59616b"/><rect x="26" y="-6" width="5" height="12" fill="#b9c0c8"/><rect x="-26" y="-10" width="22" height="20" rx="2" fill="#1f9d55"/><rect x="0" y="-10" width="22" height="20" rx="2" fill="#1f9d55"/>', "d"]
    ], TIP = { a: L("Per i primi circuiti non serve saldare, e nemmeno una scheda: bastano una breadboard, qualche componente e una batteria da 9 V.", "For the first circuits you need neither soldering nor a board: a breadboard, a few parts and a 9 V battery are enough."),
      b: L("Il cavo USB deve essere un cavo dati: quelli di sola ricarica alimentano la scheda ma non caricano i programmi.", "The USB cable has to be a data cable: charge-only ones power the board but cannot upload programs."),
      c: L("Un saldatore con la temperatura regolabile vale la spesa: con uno a temperatura fissa è molto più difficile imparare.", "A soldering iron with adjustable temperature is worth the money: with a fixed-temperature one it is much harder to learn."),
      d: L("Un robot mette insieme tutto: i motori vogliono la loro alimentazione, e le vibrazioni non perdonano i collegamenti volanti.", "A robot brings everything together: the motors want their own supply, and vibration is unforgiving of loose connections.") };
    h.select("goal", L("Che cosa vuoi fare", "What you want to do"), [["a", L("i primi circuiti sulla breadboard", "the first circuits on a breadboard")], ["b", L("programmare Arduino o ESP32", "program an Arduino or ESP32")], ["c", L("saldare", "solder")], ["d", L("costruire un robot", "build a robot")]], "a");
    h.caption(L("In evidenza quello che serve per l'obiettivo scelto: il resto può aspettare.", "Highlighted is what you need for the chosen goal: the rest can wait."));
    h.onDraw(function (s) {
      var out = "", need = [];
      I.forEach(function (it, n) {
        var on = it[3].indexOf(s.goal) >= 0, x = 64 + (n % 5) * 118, y = 54 + Math.floor(n / 5) * 118;
        if (on) need.push(it[1]);
        out += '<g opacity="' + (on ? 1 : 0.22) + '"><rect x="' + (x - 55) + '" y="' + (y - 42) + '" width="110" height="104" rx="12" fill="#18212a" stroke="' + (on ? O : "#2a3643") + '" stroke-width="' + (on ? 2 : 1) + '"/><g transform="translate(' + x + " " + (y - 6) + ')">' + it[2] + "</g>" + txt(x, y + 50, it[1], "middle", K, 10.5) + "</g>";
      });
      h.svg(600, 240, out);
      h.readout(L("Ti servono: ", "You need: ") + "<b>" + need.map(function (x) { return /^Arduino/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1); }).join(" · ") + "</b>.<br>" + TIP[s.goal]);
    });
  };

  // ================================================================ temperature and time of a solder joint
  D.solder = function (h) {
    h.select("a", L("Lega", "Alloy"), [["188", L("con piombo (fonde a 188 °C)", "leaded (melts at 188 °C)")], ["220", L("senza piombo (fonde a circa 220 °C)", "lead-free (melts at about 220 °C)")]], "188");
    h.slider("t", L("Temperatura della punta", "Tip temperature"), 200, 480, 10, 350, function (v) { return v + " °C"; });
    h.slider("s", L("Tempo di contatto", "Contact time"), 0.5, 10, 0.5, 3, function (v) { return num(v) + " s"; });
    h.caption(L("La punta deve scaldare insieme la piazzola e il reoforo: lo stagno si appoggia a loro, non alla punta.", "The tip has to heat the pad and the lead together: the solder is fed onto them, not onto the tip."));
    h.onDraw(function (s) {
      var melt = +s.a, q = (s.t - melt) * s.s, cold = s.t < melt + 60 || q < 200, burnt = !cold && (q > 1100 || (s.t > 420 && s.s > 3)), x = 250, joint, msg;
      if (cold) joint = '<ellipse cx="' + x + '" cy="86" rx="24" ry="24" fill="#8a929b"/>';
      else joint = '<path d="M' + (x - 44) + " 118 Q" + (x - 10) + " 108 " + (x - 6) + " 44 H" + (x + 6) + " Q" + (x + 10) + " 108 " + (x + 44) + ' 118 Z" fill="' + (burnt ? "#7d7468" : "#cfd6dd") + '"/>' + (burnt ? "" : '<path d="M' + (x - 24) + " 108 Q" + (x - 12) + " 96 " + (x - 9) + ' 66" fill="none" stroke="#fff" stroke-width="2"/>');
      h.svg(560, 220, '<rect x="60" y="126" width="380" height="34" rx="4" fill="#0d5a3f"/>' +
        (burnt ? '<g transform="rotate(-9 ' + (x + 44) + ' 122)"><rect x="' + (x - 44) + '" y="118" width="88" height="8" fill="#c9822b"/></g>' : '<rect x="' + (x - 44) + '" y="118" width="88" height="8" fill="#c9822b"/>') +
        '<rect x="' + (x - 6) + '" y="16" width="12" height="190" rx="2" fill="#9aa3ad"/>' + joint +
        '<path d="M470 20L' + (x + 52) + ' 112" stroke="#b9c0c8" stroke-width="12" stroke-linecap="round"/><path d="M520 -8L470 20" stroke="#2f6fd6" stroke-width="20" stroke-linecap="round"/>' +
        '<circle cx="' + (x + 50) + '" cy="112" r="' + (10 + (s.t - 200) / 14) + '" fill="#fe8b3c" opacity="' + clamp((s.t - 200) / 500, 0.1, 0.55) + '"/>' +
        txt(120, 196, cold ? L("saldatura fredda", "cold joint") : burnt ? L("troppo calore", "too much heat") : L("saldatura buona", "good joint"), "middle", cold || burnt ? RED : GREEN, 14));
      if (s.t < melt + 60) msg = bad(L("La punta è troppo fredda: lo stagno fonde a fatica e non bagna il metallo.", "The tip is too cool: the solder barely melts and does not wet the metal."));
      else if (cold) msg = bad(L("Troppo poco tempo: la piazzola non fa in tempo a scaldarsi, e lo stagno resta una pallina appoggiata.", "Too little time: the pad does not have time to heat up, and the solder stays a ball sitting on top."));
      else if (burnt) msg = bad(L("Troppo calore: il flussante brucia, lo stagno diventa opaco e la piazzola può staccarsi dalla scheda.", "Too much heat: the flux burns, the solder turns dull and the pad can lift off the board."));
      else msg = ok(L("Giusta: lo stagno bagna piazzola e reoforo e forma un cono lucido.", "Right: the solder wets pad and lead and forms a shiny cone."));
      h.readout(msg + "<br>" + L("Un buon punto di partenza: ", "A good starting point: ") + (melt < 200 ? "330 °C" : "360 °C") + L(", due o tre secondi in tutto.", ", two or three seconds in all."));
    });
  };

  // ================================================================ what is inside a microcontroller
  D.mcu = function (h) {
    var B = [
      ["cpu", "CPU", 230, 96, 140, 70, "#0f7f8c", L("Il processore: esegue le istruzioni del programma, una dopo l'altra. Su Arduino Uno è a 8 bit e lavora a 16 MHz: sedici milioni di passi al secondo.", "The processor: it carries out the instructions of the program, one after another. On an Arduino Uno it is 8-bit and runs at 16 MHz: sixteen million steps a second.")],
      ["flash", L("Flash", "Flash"), 60, 40, 140, 56, "#59616b", L("La memoria del programma: 32 KB sull'Uno. Resta scritta anche senza alimentazione, ed è lì che finisce lo sketch quando lo carichi.", "The program memory: 32 KB on the Uno. It stays written without power, and that is where the sketch goes when you upload it.")],
      ["ram", "RAM", 60, 116, 140, 56, "#59616b", L("La memoria di lavoro: qui vivono le variabili. Sull'Uno sono solo 2 KB, e si azzera a ogni riavvio.", "The working memory: this is where the variables live. On the Uno it is only 2 KB, and it is wiped at every restart.")],
      ["eep", "EEPROM", 60, 192, 140, 56, "#59616b", L("Una piccola memoria permanente per i dati: 1 KB sull'Uno. Serve per le impostazioni che devono sopravvivere allo spegnimento.", "A small permanent memory for data: 1 KB on the Uno. It is for settings that must survive a power-off.")],
      ["gpio", L("Pin digitali", "Digital pins"), 400, 40, 140, 56, "#8a5a14", L("Ingressi e uscite: ogni pin può leggere un livello o scriverlo. L'Uno ne ha 20, e ognuno eroga al massimo una ventina di milliampere.", "Inputs and outputs: every pin can read a level or write one. The Uno has 20, and each can supply about twenty milliamps at most.")],
      ["adc", "ADC", 400, 116, 140, 56, "#8a5a14", L("Il convertitore analogico-digitale: trasforma una tensione in un numero. Sull'Uno ha 10 bit, cioè 1024 livelli, su sei ingressi.", "The analog-to-digital converter: it turns a voltage into a number. On the Uno it has 10 bits, that is 1024 levels, on six inputs.")],
      ["tim", L("Timer e PWM", "Timers and PWM"), 400, 192, 140, 56, "#8a5a14", L("Contatori che misurano il tempo: fanno funzionare millis(), delay() e il PWM. L'Uno ne ha tre.", "Counters that measure time: they make millis(), delay() and PWM work. The Uno has three.")],
      ["ser", "UART · I2C · SPI", 230, 192, 140, 56, "#2f6fd6", L("Le porte di comunicazione: la seriale verso il computer, I2C e SPI verso sensori, display e memorie.", "The communication ports: the serial one to the computer, I2C and SPI to sensors, displays and memories.")],
      ["clk", L("Clock", "Clock"), 230, 40, 140, 36, "#2f6fd6", L("Il battito che dà il tempo a tutto il resto: sull'Uno un quarzo da 16 MHz.", "The beat that gives everything else its timing: on the Uno a 16 MHz crystal.")]
    ];
    h.state.k = "cpu"; h.el.children[1].hidden = true;
    h.caption(L("Un microcontrollore è un computer intero in un solo chip. Tocca un blocco per sapere a che cosa serve.", "A microcontroller is a whole computer in a single chip. Tap a block to find out what it is for."));
    h.stage.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-k]"); if (t) { h.state.k = t.getAttribute("data-k"); h.update(); } });
    h.onDraw(function (s) {
      var out = '<rect x="36" y="16" width="528" height="256" rx="18" fill="#141b22" stroke="#44525f" stroke-width="2"/>', cur = B[0];
      B.forEach(function (b) {
        var on = b[0] === s.k; if (on) cur = b;
        out += '<g data-k="' + b[0] + '" style="cursor:pointer" tabindex="0" role="button"><rect x="' + b[2] + '" y="' + b[3] + '" width="' + b[4] + '" height="' + b[5] + '" rx="9" fill="' + b[6] + '" fill-opacity="' + (on ? 1 : 0.45) + '" stroke="' + (on ? "#fff" : "none") + '" stroke-width="2"/>' + txt(b[2] + b[4] / 2, b[3] + b[5] / 2 + 5, b[1], "middle", "#fff", 13) + "</g>";
      });
      out += wire([200, 68, 230, 110], DIM) + wire([200, 144, 230, 132], DIM) + wire([200, 220, 230, 152], DIM) + wire([370, 110, 400, 68], DIM) + wire([370, 132, 400, 144], DIM) + wire([370, 152, 400, 220], DIM) + wire([300, 166, 300, 192], DIM) + wire([300, 76, 300, 96], DIM);
      h.svg(600, 288, out);
      h.readout("<b>" + cur[1] + "</b>: " + cur[7]);
    });
  };

  // ================================================================ two boards side by side
  D.boards = function (h) {
    var BD = { uno: ["Arduino Uno", 16, 2, 32, 20, 10, 5, ["nessuna", "none"]], esp32: ["ESP32", 240, 520, 4096, 25, 12, 3.3, ["Wi-Fi, Bluetooth, BLE", "Wi-Fi, Bluetooth, BLE"]], c3: ["ESP32-C3", 160, 400, 4096, 22, 12, 3.3, ["Wi-Fi, BLE", "Wi-Fi, BLE"]],
      e8266: ["ESP8266", 80, 80, 4096, 11, 10, 3.3, ["Wi-Fi", "Wi-Fi"]], pico: ["Raspberry Pi Pico", 133, 264, 2048, 26, 12, 3.3, ["nessuna (c'è sul Pico W)", "none (the Pico W has it)"]] };
    var opts = Object.keys(BD).map(function (k) { return [k, BD[k][0]]; });
    var ROWS = [[1, L("Velocità", "Speed"), "MHz", 1, 300], [2, "RAM", "KB", 1, 600], [3, L("Memoria per il programma", "Program memory"), "KB", 10, 5000], [4, L("Pin utilizzabili", "Usable pins"), "", 1, 40, 1], [5, L("Risoluzione dell'ADC", "ADC resolution"), "bit", 1, 16, 1]];
    h.select("a", L("Scheda", "Board"), opts, "uno"); h.select("b", L("contro", "versus"), opts, "esp32");
    h.caption(L("Le barre di velocità e memoria sono in scala logaritmica: ogni tacca vale dieci volte la precedente. Altrimenti quelle dell'Uno non si vedrebbero nemmeno.", "The speed and memory bars are on a logarithmic scale: every tick is worth ten times the one before. Otherwise those of the Uno would not even be visible."));
    h.onDraw(function (s) {
      var a = BD[s.a], b = BD[s.b], out = "";
      ROWS.forEach(function (r, n) {
        var y = 30 + n * 50;
        function w(v) { return 8 + 352 * (r[5] ? v / r[4] : Math.log(v / r[3]) / Math.log(r[4] / r[3])); }
        out += txt(20, y, r[1], "start", K, 12) + '<rect x="20" y="' + (y + 6) + '" width="' + w(a[r[0]]) + '" height="12" rx="3" fill="' + O + '"/><rect x="20" y="' + (y + 21) + '" width="' + w(b[r[0]]) + '" height="12" rx="3" fill="' + BLUE + '"/>' +
          txt(28 + w(a[r[0]]), y + 17, num(a[r[0]], 4) + " " + r[2], "start", O, 11) + txt(28 + w(b[r[0]]), y + 32, num(b[r[0]], 4) + " " + r[2], "start", BLUE, 11);
      });
      out += '<rect x="470" y="22" width="12" height="12" rx="3" fill="' + O + '"/>' + txt(488, 33, a[0], "start", K, 12) + '<rect x="470" y="42" width="12" height="12" rx="3" fill="' + BLUE + '"/>' + txt(488, 53, b[0], "start", K, 12);
      h.svg(640, 276, out);
      function line(x) { return "<b>" + x[0] + "</b>: " + L("lavora a ", "runs at ") + num(x[6]) + " V, " + L("radio: ", "radio: ") + x[7][L(0, 1)] + "."; }
      h.readout(line(a) + "<br>" + line(b) + (s.a !== s.b ? "<br>" + b[0] + L(" ha ", " has ") + "<b>" + num(b[2] / a[2], 2) + L(" volte", " times") + "</b>" + L(" la RAM di ", " the RAM of ") + a[0] + L(", e un clock ", ", and a clock ") + "<b>" + num(b[1] / a[1], 2) + L(" volte", " times") + "</b>" + L(" più rapido.", " as fast.") : "") +
        (a[6] !== b[6] ? "<br>" + L("Attenzione alle tensioni: un'uscita a 5 V non va collegata direttamente a un ingresso a 3,3 V.", "Mind the voltages: a 5 V output must not be connected straight to a 3.3 V input.") : ""));
    });
  };

  // ================================================================ which ESP32 pin for what
  D.esp32pins = function (h) {
    var PINS = [36, 39, 34, 35, 32, 33, 25, 26, 27, 14, 12, 13, 23, 22, 1, 3, 21, 19, 18, 5, 17, 16, 4, 2, 15], IN = [34, 35, 36, 39], STRAP = [2, 5, 12, 15], SER = [1, 3], ADC1 = [32, 33, 34, 35, 36, 39], ADC2 = [4, 2, 15, 13, 12, 14, 27, 25, 26], TOUCH = [4, 2, 15, 13, 12, 14, 27, 33, 32];
    function has(a, p) { return a.indexOf(p) >= 0; }
    function rate(need, p) {                      // 2 good, 1 with care, 0 no
      var risky = has(STRAP, p) || has(SER, p);
      if (need === "out" || need === "pwm") return has(IN, p) ? 0 : risky ? 1 : 2;
      if (need === "in") return risky ? 1 : 2;
      if (need === "adc") return has(ADC1, p) ? 2 : has(ADC2, p) ? 1 : 0;
      if (need === "adcw") return has(ADC1, p) ? 2 : 0;
      if (need === "i2c") return p === 21 || p === 22 ? 2 : has(IN, p) ? 0 : 1;
      if (need === "touch") return has(TOUCH, p) ? (has(STRAP, p) ? 1 : 2) : 0;
      return p === 25 || p === 26 ? 2 : 0;
    }
    var WHY = { out: L("I pin 34, 35, 36 e 39 sono solo ingressi. I pin 2, 5, 12 e 15 decidono come parte la scheda, e 1 e 3 sono la seriale verso il computer: meglio lasciarli liberi.", "Pins 34, 35, 36 and 39 are inputs only. Pins 2, 5, 12 and 15 decide how the board boots, and 1 and 3 are the serial port to the computer: better left free."),
      in: L("Tutti i pin leggono un livello, ma 34, 35, 36 e 39 non hanno la resistenza di pull-up interna: ne serve una esterna. Un pulsante sui pin di avvio può impedire alla scheda di partire.", "Every pin can read a level, but 34, 35, 36 and 39 have no internal pull-up resistor: they need an external one. A button on the boot pins can stop the board from starting."),
      adc: L("I pin in giallo appartengono all'ADC2: funzionano, ma solo finché il Wi-Fi è spento.", "The pins in yellow belong to ADC2: they work, but only while Wi-Fi is off."),
      adcw: L("Con il Wi-Fi acceso l'ADC2 è occupato dalla radio: restano i sei pin dell'ADC1.", "With Wi-Fi on, ADC2 is taken by the radio: the six pins of ADC1 are left."),
      pwm: L("Il PWM dell'ESP32 si può mandare su qualsiasi pin di uscita: valgono le stesse regole delle uscite digitali.", "The PWM of the ESP32 can be sent to any output pin: the same rules as for digital outputs apply."),
      i2c: L("21 e 22 sono quelli predefiniti. Gli altri pin di uscita si possono usare scrivendo Wire.begin(SDA, SCL).", "21 and 22 are the default ones. The other output pins can be used by writing Wire.begin(SDA, SCL)."),
      touch: L("Dieci pin sanno sentire il tocco di un dito attraverso un pezzetto di rame o di alluminio.", "Ten pins can sense the touch of a finger through a small piece of copper or aluminium."),
      dac: L("Solo due pin producono una vera tensione analogica, tra 0 e 3,3 V in 256 livelli.", "Only two pins produce a real analog voltage, between 0 and 3.3 V in 256 levels.") };
    h.select("n", L("Devo collegare", "I need to connect"), [["out", L("un'uscita: LED, relè, driver", "an output: LED, relay, driver")], ["in", L("un ingresso digitale: pulsante, sensore", "a digital input: button, sensor")], ["adc", L("un ingresso analogico", "an analog input")], ["adcw", L("un ingresso analogico, con il Wi-Fi acceso", "an analog input, with Wi-Fi on")],
      ["pwm", "PWM"], ["i2c", "I2C"], ["touch", L("un sensore a sfioramento", "a touch sensor")], ["dac", L("un'uscita analogica vera (DAC)", "a true analog output (DAC)")]], "out");
    h.caption(L("Verde: vai tranquillo. Giallo: si può, ma leggi la nota. Grigio: quel pin non lo sa fare.", "Green: go ahead. Yellow: possible, but read the note. Grey: that pin cannot do it."));
    h.onDraw(function (s) {
      var out = "", good = [];
      PINS.forEach(function (p, n) {
        var r = rate(s.n, p), x = 24 + (n % 13) * 44, y = 20 + Math.floor(n / 13) * 54;
        if (r === 2) good.push(p);
        out += '<rect x="' + x + '" y="' + y + '" width="38" height="40" rx="8" fill="' + ["#232b33", "#8a6d0b", "#1f7a46"][r] + '" stroke="' + ["#39444f", "#f5c542", "#6fd08c"][r] + '"/>' + txt(x + 19, y + 26, String(p), "middle", r ? "#fff" : "#6b7a8a", 14);
      });
      h.svg(600, 132, out);
      h.readout(L("Pin consigliati: ", "Recommended pins: ") + "<b>" + good.sort(function (a, b) { return a - b; }).join(", ") + "</b>.<br>" + WHY[s.n]);
    });
  };

  // ================================================================ a web page served by the ESP32, one step at a time
  D.httpsteps = function (h) {
    var T = [
      [L("Il telefono e l'ESP32 sono collegati allo stesso router. L'ESP32 aspetta: è questo che fa server.handleClient() dentro loop().", "The phone and the ESP32 are connected to the same router. The ESP32 waits: this is what server.handleClient() does inside loop()."), ""],
      [L("Scrivi l'indirizzo dell'ESP32 nel browser: il telefono manda una richiesta.", "You type the address of the ESP32 in the browser: the phone sends a request."), "GET / HTTP/1.1"],
      [L("L'ESP32 esegue la funzione registrata per « / » e risponde con la pagina.", "The ESP32 runs the function registered for “/” and answers with the page."), "200 OK + HTML"],
      [L("Tocchi « Accendi »: è un collegamento a /on, quindi parte un'altra richiesta.", "You tap “On”: it is a link to /on, so another request leaves."), "GET /on HTTP/1.1"],
      [L("L'ESP32 esegue la funzione di « /on »: accende il LED e rimanda la pagina aggiornata.", "The ESP32 runs the function for “/on”: it switches the LED on and sends the updated page back."), "200 OK + HTML"]
    ], CODE = ["server.handleClient();", 'server.on("/", ' + L("paginaPrincipale", "mainPage") + ");", 'server.send(200, "text/html", html);', 'server.on("/on", ...);', "digitalWrite(LED, HIGH);"];
    h.slider("k", L("Passo", "Step"), 0, 4, 1, 0, function (v) { return v + " / 4"; });
    h.caption(L("Tutto il web funziona così: una richiesta, una risposta. L'ESP32 fa la parte del server.", "The whole web works like this: a request, an answer. The ESP32 plays the part of the server."));
    h.onDraw(function (s) {
      var k = s.k, out = "", page = k >= 2, on = k >= 4, n;
      out += '<rect x="30" y="20" width="150" height="230" rx="18" fill="#1b2630" stroke="#44525f" stroke-width="2"/><rect x="42" y="44" width="126" height="180" rx="6" fill="' + (page ? "#f4f6f8" : "#0e1318") + '"/>';
      if (page) out += txt(105, 70, "ESP32", "middle", "#111", 14) + txt(105, 92, L("LED: ", "LED: ") + (on ? L("acceso", "on") : L("spento", "off")), "middle", "#333", 11) +
        '<rect x="56" y="110" width="98" height="30" rx="8" fill="' + (k === 3 ? O : "#1f7a46") + '"/>' + txt(105, 130, L("Accendi", "On"), "middle", "#fff", 12) + '<rect x="56" y="150" width="98" height="30" rx="8" fill="#8a929b"/>' + txt(105, 170, L("Spegni", "Off"), "middle", "#fff", 12);
      else out += txt(105, 138, k === 1 ? "192.168.1.50" : "", "middle", "#9fb0c2", 12);
      out += '<rect x="430" y="70" width="150" height="120" rx="10" fill="#0f4a52" stroke="#0f7f8c" stroke-width="2"/>' + txt(505, 104, "ESP32", "middle", "#fff", 14) + txt(505, 124, "192.168.1.50", "middle", "#9fd6dc", 11) +
        '<circle cx="505" cy="158" r="' + (on ? 22 : 0) + '" fill="#ff453a" opacity="0.3"/><circle cx="505" cy="158" r="10" fill="' + (on ? "#ff453a" : "#5a1f1b") + '"/>';
      for (n = 1; n <= 4; n++) {
        var y = 58 + n * 38, right = n % 2 === 1, cur = n === k, c = n > k ? "#2a3643" : cur ? (right ? BLUE : GREEN) : "#55657a";
        out += '<path d="M' + (right ? 190 : 420) + " " + y + "H" + (right ? 420 : 190) + '" stroke="' + c + '" stroke-width="' + (cur ? 3 : 1.6) + '"' + (right ? "" : ' stroke-dasharray="7 5"') + '/><path d="M' + (right ? 420 : 190) + " " + y + (right ? "l-10 -6v12z" : "l10 -6v12z") + '" fill="' + c + '"/>' +
          (n <= k ? txt(305, y - 8, T[n][1], "middle", cur ? "#fff" : "#7f8fa0", 12) : "");
      }
      h.svg(610, 268, out);
      h.readout("<b>" + k + ".</b> " + T[k][0] + "<br><code>" + CODE[k] + "</code>");
    });
  };

  // ================================================================ a BLE sensor seen from the phone
  D.ble = function (h) {
    var st = 0, notify = false, val = 22.5, log = [], lastTick = 0, msg = L("Premi Scansione: il telefono ascolta gli annunci dei dispositivi vicini.", "Press Scan: the phone listens for the announcements of nearby devices.");
    function reading() { val = Math.round((val + (Math.random() - 0.5) * 0.6) * 10) / 10; return num(val, 3) + " °C"; }
    h.button(L("Scansione", "Scan"), function () { st = Math.max(st, 1); msg = L("L'ESP32 si annuncia più volte al secondo con il suo nome: è l'advertising. Finché nessuno si collega, consuma pochissimo.", "The ESP32 announces itself several times a second with its name: this is advertising. Until someone connects, it uses very little power."); });
    h.button(L("Collega", "Connect"), function () { if (st < 1) { msg = L("Prima serve una scansione: il telefono non sa ancora che l'ESP32 esiste.", "A scan is needed first: the phone does not know yet that the ESP32 exists."); return; } st = 2; msg = L("Dopo la connessione il telefono chiede l'elenco dei servizi e delle caratteristiche: ognuno ha il suo UUID.", "After connecting, the phone asks for the list of services and characteristics: each one has its UUID."); });
    h.button(L("Leggi", "Read"), function () { if (st < 2) { msg = L("Per leggere un valore bisogna prima collegarsi.", "To read a value you have to connect first."); return; } log.push(L("lettura: ", "read: ") + reading()); msg = L("Una lettura è una domanda con una risposta: il telefono chiede, l'ESP32 manda il valore di adesso.", "A read is a question with an answer: the phone asks, the ESP32 sends the current value."); });
    h.button(L("Notifiche", "Notifications"), function () { if (st < 2) { msg = L("Per ricevere le notifiche bisogna prima collegarsi.", "To receive notifications you have to connect first."); return; } notify = !notify; msg = notify ? L("Con le notifiche attive è l'ESP32 a mandare il valore ogni volta che cambia, senza che nessuno glielo chieda: è il modo che consuma meno.", "With notifications on it is the ESP32 that sends the value every time it changes, without being asked: it is the way that uses least power.") : L("Notifiche spente.", "Notifications off."); });
    h.button(L("Scollega", "Disconnect"), function () { st = 0; notify = false; log = []; msg = L("Scollegato: l'ESP32 torna ad annunciarsi.", "Disconnected: the ESP32 goes back to advertising."); });
    h.caption(L("È quello che vedi con un'app come nRF Connect quando provi lo sketch di questa lezione.", "This is what you see with an app such as nRF Connect when you try the sketch of this lesson."));
    h.onDraw(function () {
      var out = '<rect x="20" y="14" width="330" height="246" rx="16" fill="#1b2630" stroke="#44525f" stroke-width="2"/>' + txt(36, 40, st === 2 ? L("Collegato a ESP32-Sensore", "Connected to ESP32-Sensore") : L("Dispositivi vicini", "Nearby devices"), "start", "#fff", 13), y = 66, shown = log.slice(-5);
      if (st === 0) out += txt(36, y, L("nessuna scansione", "no scan yet"), "start", DIM, 12);
      if (st === 1) out += '<rect x="34" y="52" width="302" height="40" rx="8" fill="#232f3a"/>' + txt(46, 76, "ESP32-Sensore", "start", K, 13) + txt(326, 76, "−58 dBm", "end", GREEN, 12);
      if (st === 2) {
        out += txt(36, y, L("Servizio", "Service") + " 4fafc201-…", "start", BLUE, 11.5) + txt(52, y + 20, L("Caratteristica: temperatura", "Characteristic: temperature"), "start", K, 12) + txt(52, y + 37, "READ · NOTIFY" + (notify ? "  ✓" : ""), "start", notify ? GREEN : DIM, 11);
        shown.forEach(function (l, i) { out += txt(52, y + 64 + i * 19, l, "start", i === shown.length - 1 ? "#fff" : "#8292a3", 12); });
      }
      out += '<rect x="440" y="70" width="140" height="110" rx="10" fill="#0f4a52" stroke="#0f7f8c" stroke-width="2"/>' + txt(510, 104, "ESP32", "middle", "#fff", 14) + txt(510, 124, L("periferica", "peripheral"), "middle", "#9fd6dc", 11) + txt(510, 156, num(val, 3) + " °C", "middle", O, 15);
      out += st === 2 ? '<path d="M356 125H434" stroke="' + GREEN + '" stroke-width="2.5"/>' + txt(395, 116, L("connessi", "connected"), "middle", GREEN, 11) : '<path d="M430 100q-22 25 0 50M414 88q-36 37 0 74M398 76q-50 49 0 98" fill="none" stroke="' + O + '" stroke-width="2" opacity="' + (st === 1 ? 1 : 0.45) + '"/>' + txt(395, 200, "advertising", "middle", O, 11);
      h.svg(610, 274, out);
      h.readout(msg);
    });
    h.animate(function (t) { if (notify && t - lastTick > 1) { lastTick = t; log.push(L("notifica: ", "notify: ") + reading()); h.update(); } });
  };

  // ================================================================ draw an icon, get the array, watch it move
  D.bitmap = function (h) {
    var N = 16, px = [], k, HEART = ["0000000000000000", "0011100000111000", "0111110001111100", "1111111011111110", "1111111111111110", "1111111111111110", "1111111111111110", "0111111111111100", "0011111111111000", "0001111111110000", "0000111111100000", "0000011111000000", "0000001110000000", "0000000100000000", "0000000000000000", "0000000000000000"];
    var FACE = ["0000011111100000", "0001100000011000", "0010000000000100", "0100000000000010", "0100110000110010", "1000110000110001", "1000000000000001", "1000000000000001", "1001000000001001", "1000100000010001", "0100011111100010", "0100000000000010", "0010000000000100", "0001100000011000", "0000011111100000", "0000000000000000"];
    function load(rows) { px = rows.map(function (r) { return r.split("").map(Number); }); }
    load(HEART);
    var box = h.html('<div class="bmp"><canvas class="bmp-ed" width="224" height="224" aria-label="' + L("Griglia di 16 per 16 punti: tocca per accendere o spegnere", "Grid of 16 by 16 dots: tap to switch them on or off") + '"></canvas><canvas class="bmp-oled" width="256" height="128"></canvas></div>');
    var ed = box.querySelector(".bmp-ed"), ol = box.querySelector(".bmp-oled"), ge = ed.getContext("2d"), go = ol.getContext("2d"), paint = null, frame = -1;
    h.slider("fps", L("Fotogrammi al secondo", "Frames per second"), 1, 30, 1, 12, function (v) { return String(v); });
    h.button(L("Cuore", "Heart"), function () { load(HEART); }); h.button(L("Faccina", "Face"), function () { load(FACE); });
    h.button(L("Inverti", "Invert"), function () { px = px.map(function (r) { return r.map(function (v) { return 1 - v; }); }); });
    h.button(L("Cancella", "Clear"), function () { px = px.map(function (r) { return r.map(function () { return 0; }); }); });
    h.caption(L("Disegna a sinistra: a destra la tua icona si muove su un display da 128 × 64, e sotto c'è l'array da incollare nello sketch. Abbassa i fotogrammi al secondo per vedere il movimento andare a scatti.",
      "Draw on the left: on the right your icon moves on a 128 × 64 display, and below is the array to paste into the sketch. Lower the frames per second to see the motion turn jerky."));
    function cell(e) { var r = ed.getBoundingClientRect(); return [clamp(Math.floor((e.clientX - r.left) / r.width * N), 0, N - 1), clamp(Math.floor((e.clientY - r.top) / r.height * N), 0, N - 1)]; }
    ed.style.touchAction = "none";
    ed.addEventListener("pointerdown", function (e) { var c = cell(e); paint = 1 - px[c[1]][c[0]]; px[c[1]][c[0]] = paint; ed.setPointerCapture(e.pointerId); h.update(); });
    ed.addEventListener("pointermove", function (e) { if (paint === null) return; var c = cell(e); if (px[c[1]][c[0]] !== paint) { px[c[1]][c[0]] = paint; h.update(); } });
    ed.addEventListener("pointerup", function () { paint = null; }); ed.addEventListener("pointercancel", function () { paint = null; });
    h.onDraw(function () {
      var x, y, bytes = [], lines = [];
      ge.fillStyle = "#0e1318"; ge.fillRect(0, 0, 224, 224);
      for (y = 0; y < N; y++) {
        for (x = 0; x < N; x++) { ge.fillStyle = px[y][x] ? "#7fe7ff" : "#1c2630"; ge.fillRect(x * 14 + 1, y * 14 + 1, 12, 12); }
        bytes.push(parseInt(px[y].slice(0, 8).join(""), 2), parseInt(px[y].slice(8).join(""), 2));
      }
      for (k = 0; k < 32; k += 8) lines.push("  " + bytes.slice(k, k + 8).map(function (b) { return hex(b); }).join(", "));
      h.readout('<code class="block">const unsigned char ' + L("icona", "icon") + "[] PROGMEM = {\n" + lines.join(",\n") + "\n};\n\ndisplay.drawBitmap(x, y, " + L("icona", "icon") + ", 16, 16, SSD1306_WHITE);</code>");
      frame = -1;
    });
    h.animate(function (t) {
      var f = Math.floor(t * h.state.fps), x, y;
      if (f === frame) return;
      frame = f;
      var tt = f / h.state.fps, bx = Math.round(56 + 52 * Math.sin(tt * 1.3)), by = Math.round(Math.abs(Math.sin(tt * 2.6)) * -40 + 46);
      go.fillStyle = "#020608"; go.fillRect(0, 0, 256, 128); go.fillStyle = "#7fe7ff";
      for (y = 0; y < N; y++) for (x = 0; x < N; x++) if (px[y][x]) go.fillRect((bx + x) * 2, (by + y) * 2, 2, 2);
      go.fillRect(0, 126, 256, 2);
    });
  };

  // ================================================================ what ends up in the EEPROM
  D.eeprom = function (h) {
    var SIZE = { byte: 1, int: 2, long: 4, float: 4, text: 0 };
    h.select("t", L("Tipo", "Type"), [["byte", "byte"], ["int", "int"], ["long", "long"], ["float", "float"], ["text", L("testo (char[])", "text (char[])")]], "int");
    h.text("v", L("Valore", "Value"), "1234", 9);
    h.slider("a", L("Indirizzo", "Address"), 0, 24, 1, 4, function (v) { return String(v); });
    h.slider("w", L("Scritture al giorno", "Writes a day"), 1, 100000, 0, 24, function (v) { return String(v); }, { log: true });
    h.caption(L("Sono le prime 32 celle della EEPROM di un Arduino Uno: ognuna tiene un byte. Una memoria mai scritta contiene tutti FF.", "These are the first 32 cells of the EEPROM of an Arduino Uno: each holds one byte. A memory that was never written contains all FF."));
    h.onDraw(function (s) {
      var bytes = [], k, n = SIZE[s.t], v, dv = new DataView(new ArrayBuffer(4)), okv = true, out = "", note;
      if (s.t === "text") { for (k = 0; k < s.v.length; k++) bytes.push(s.v.charCodeAt(k) & 255); bytes.push(0); }
      else {
        v = s.t === "float" ? parseFloat(String(s.v).replace(",", ".")) : parseInt(s.v, 10);
        okv = isFinite(v);
        if (okv) { if (s.t === "float") dv.setFloat32(0, v, true); else dv.setInt32(0, v, true); for (k = 0; k < n; k++) bytes.push(dv.getUint8(k)); }
      }
      for (k = 0; k < 32; k++) {
        var x = 20 + (k % 16) * 36, y = 26 + Math.floor(k / 16) * 74, on = okv && k >= s.a && k < s.a + bytes.length;
        out += '<rect x="' + x + '" y="' + y + '" width="32" height="40" rx="6" fill="' + (on ? "#8a4a12" : "#1c2630") + '" stroke="' + (on ? O : "#39444f") + '"/>' + txt(x + 16, y + 26, on ? hex(bytes[k - s.a]).slice(2) : "FF", "middle", on ? "#fff" : "#55657a", 13) + txt(x + 16, y - 6, String(k), "middle", DIM, 10);
      }
      h.svg(612, 150, out);
      if (!okv) { h.readout(bad(L("Scrivi un numero.", "Type a number."))); return; }
      note = s.t === "int" && (v > 32767 || v < -32768) ? "<br>" + bad(L("Su un Arduino Uno un int arriva solo fino a 32 767: questo valore non ci sta, e viene troncato.", "On an Arduino Uno an int only goes up to 32,767: this value does not fit, and gets cut off.")) : s.t === "byte" && (v > 255 || v < 0) ? "<br>" + bad(L("Un byte va da 0 a 255: il valore viene troncato.", "A byte goes from 0 to 255: the value gets cut off.")) : "";
      h.readout("<code>EEPROM.put(" + s.a + ", " + L("valore", "value") + ");</code> " + L("scrive ", "writes ") + "<b>" + bytes.length + L(" byte", bytes.length === 1 ? " byte" : " bytes") + "</b>" + L(" a partire dall'indirizzo ", " starting at address ") + s.a + (s.t === "text" ? L(", compreso lo zero che chiude il testo", ", including the zero that ends the text") : bytes.length > 1 ? L(", dal meno significativo", ", least significant first") : "") + ". " +
        L("Il prossimo dato va all'indirizzo ", "The next piece of data goes at address ") + "<b>" + (s.a + bytes.length) + "</b>." + note + "<br>" +
        L("Ogni cella regge circa 100 000 scritture: a ", "Each cell lasts about 100,000 writes: at ") + s.w + L(" al giorno dura ", " a day it lasts ") + "<b>" + (100000 / s.w >= 730 ? num(100000 / s.w / 365, 2) + L(" anni", " years") : Math.round(100000 / s.w) + L(" giorni", " days")) + "</b>" +
        (100000 / s.w < 365 ? ". " + bad(L("Troppo poco: scrivi solo quando il valore cambia.", "Too short: write only when the value changes.")) : "."));
    });
  };

  // ================================================================ which motors for a small robot
  D.motorpick = function (h) {
    h.slider("m", L("Massa del robot", "Mass of the robot"), 0.2, 10, 0, 1, function (v) { return eng(v * 1000, "g").replace("kg", "kg"); }, { log: true });
    h.slider("d", L("Diametro delle ruote", "Wheel diameter"), 30, 150, 5, 65, function (v) { return v + " mm"; });
    h.slider("v", L("Velocità voluta", "Wanted speed"), 0.1, 2, 0.1, 0.5, function (v) { return num(v) + " m/s"; });
    h.slider("p", L("Pendenza da superare", "Slope to climb"), 0, 30, 1, 10, function (v) { return v + "°"; });
    h.caption(L("Il conto per due ruote motrici, con un margine del doppio: un motore usato al limite scalda e si ferma al primo ostacolo.", "The sums for two driven wheels, with a margin of two: a motor used at its limit heats up and stalls at the first obstacle."));
    h.onDraw(function (s) {
      var a = s.p * Math.PI / 180, f = s.m * 9.81 * (Math.sin(a) + 0.05 * Math.cos(a)) + s.m * s.v / 0.5, r = s.d / 2000, tq = f * r / 2 * 2, kgcm = tq / 0.0981, rpm = s.v / (Math.PI * s.d / 1000) * 60, pw = f * s.v / 0.5;
      var wr = clamp(s.d / 4, 9, 34), out = '<g transform="rotate(' + -s.p + ' 300 190)"><path d="M-80 190H680" stroke="#55657a" stroke-width="3"/><rect x="230" y="' + (190 - wr * 2 - 26) + '" width="150" height="30" rx="8" fill="#0f7f8c"/>' +
        '<circle cx="262" cy="' + (190 - wr) + '" r="' + wr + '" fill="#232b33" stroke="' + K + '" stroke-width="3"/><circle cx="348" cy="' + (190 - wr) + '" r="' + wr + '" fill="#232b33" stroke="' + K + '" stroke-width="3"/>' +
        '<path d="M390 ' + (190 - wr * 2 - 11) + "h" + (30 + s.v * 40) + 'm-9 -6l9 6l-9 6" fill="none" stroke="' + O + '" stroke-width="2.5"/></g>' + txt(300, 232, L("pendenza ", "slope ") + s.p + "°", "middle", DIM, 12);
      h.svg(600, 244, out);
      h.readout(L("Forza per salire e accelerare: ", "Force to climb and accelerate: ") + "<b>" + num(f) + " N</b> &nbsp; " + L("coppia per motore: ", "torque per motor: ") + "<b>" + num(kgcm, 2) + " kg·cm</b> (" + num(tq, 2) + " N·m)<br>" +
        L("Giri delle ruote: ", "Wheel speed: ") + "<b>" + Math.round(rpm) + L(" giri/min", " rpm") + "</b> &nbsp; " + L("potenza elettrica, più o meno: ", "electrical power, roughly: ") + "<b>" + eng(pw, "W") + "</b><br>" +
        L("Cerca due motoriduttori da almeno ", "Look for two gear motors of at least ") + num(kgcm, 2) + " kg·cm " + L("a circa ", "at about ") + Math.round(rpm) + L(" giri al minuto.", " rpm.") +
        (kgcm > 15 ? " " + bad(L("Con i motorini gialli da hobby non ce la fai: servono motori con riduttore in metallo.", "The small yellow hobby motors will not do it: you need motors with a metal gearbox.")) : kgcm < 1 ? " " + ok(L("Bastano i classici motorini gialli con riduttore.", "The classic yellow gear motors are enough.")) : ""));
    });
  };

  // ================================================================ a guided path to the fault
  D.debugtree = function (h) {
    var T = {
      start: [L("Il LED di alimentazione della scheda è acceso?", "Is the power LED of the board on?"), [[L("Sì", "Yes"), "upload"], [L("No", "No"), "!power"]], L("LED di alimentazione", "Power LED")],
      upload: [L("Lo sketch si carica senza errori?", "Does the sketch upload without errors?"), [[L("Sì", "Yes"), "serial"], [L("Errore mentre compila", "Error while compiling"), "!compile"], [L("Errore mentre carica", "Error while uploading"), "!port"]], L("Caricamento", "Upload")],
      serial: [L("Aggiungi qualche Serial.println e apri il monitor seriale. Che cosa vedi?", "Add a few Serial.println calls and open the serial monitor. What do you see?"), [[L("Niente", "Nothing"), "!nothing"], [L("Caratteri senza senso", "Garbage characters"), "!baud"], [L("Valori sbagliati", "Wrong values"), "input"], [L("Valori giusti", "Right values"), "output"]], L("Monitor seriale", "Serial monitor")],
      input: [L("Il valore sbagliato arriva da un ingresso. Com'è?", "The wrong value comes from an input. What is it like?"), [[L("Cambia a caso", "It changes at random"), "!floating"], [L("Sempre 0 o sempre il massimo", "Always 0 or always the maximum"), "!wiring"], [L("Quasi giusto, ma impreciso", "Almost right, but imprecise"), "!noise"]], L("Ingresso", "Input")],
      output: [L("Il programma calcola bene, ma l'uscita non fa quello che deve. Che cosa comandi?", "The program computes correctly, but the output does not do what it should. What are you driving?"), [[L("Un LED o un piccolo carico", "An LED or a small load"), "!polarity"], [L("Motori, servo, relè, strisce LED", "Motors, servos, relays, LED strips"), "!supply"]], L("Uscita", "Output")],
      "!power": L("È un problema di alimentazione. Prova un altro cavo USB e un'altra porta; poi stacca tutto quello che è collegato alla scheda: se il LED torna ad accendersi, da qualche parte c'è un cortocircuito.", "It is a power problem. Try another USB cable and another port; then unplug everything connected to the board: if the LED comes back on, there is a short circuit somewhere."),
      "!compile": L("L'errore è nel codice. Leggi il primo messaggio dall'alto, non l'ultimo, e guarda la riga indicata e quella prima: di solito manca un punto e virgola o una parentesi.", "The error is in the code. Read the first message from the top, not the last, and look at the line it names and the one before: usually a semicolon or a bracket is missing."),
      "!port": L("Il computer non riesce a parlare con la scheda. Controlla scheda e porta nel menu Strumenti, chiudi gli altri programmi che usano la seriale, prova un cavo che sia anche dati. Su certe ESP32 va tenuto premuto BOOT durante il caricamento.", "The computer cannot talk to the board. Check the board and the port in the Tools menu, close other programs that use the serial port, try a cable that carries data too. On some ESP32 boards you have to hold BOOT while uploading."),
      "!nothing": L("O manca Serial.begin, o il programma non arriva fino a quella riga. Metti una stampa come prima istruzione di setup(): se compare, sposta le stampe più avanti finché trovi dove si ferma.", "Either Serial.begin is missing, or the program never reaches that line. Put a print as the first instruction of setup(): if it shows up, move the prints further on until you find where it stops."),
      "!baud": L("La velocità del monitor seriale è diversa da quella scritta in Serial.begin: devono essere uguali.", "The speed of the serial monitor is different from the one written in Serial.begin: they must be the same."),
      "!floating": L("È un ingresso flottante: non è collegato a niente di preciso e raccoglie i disturbi. Serve una resistenza di pull-up o pull-down, oppure INPUT_PULLUP.", "It is a floating input: it is not tied to anything definite and picks up noise. It needs a pull-up or pull-down resistor, or INPUT_PULLUP."),
      "!wiring": L("Il segnale non arriva al pin. Controlla con il multimetro la tensione proprio sul pin, il numero del pin nel codice, e che le masse siano collegate tra loro.", "The signal does not reach the pin. Check with the multimeter the voltage right on the pin, the pin number in the code, and that the grounds are connected together."),
      "!noise": L("Rumore o conversione sbagliata. Fai la media di più letture, controlla la formula e la tensione di riferimento: 5 V su Arduino Uno, 3,3 V su ESP32.", "Noise or a wrong conversion. Average several readings, check the formula and the reference voltage: 5 V on an Arduino Uno, 3.3 V on an ESP32."),
      "!polarity": L("Controlla il verso del componente, il valore della resistenza e pinMode(pin, OUTPUT). Poi misura la tensione sul pin: se è giusta, il guasto è dopo il pin.", "Check which way round the part is, the value of the resistor and pinMode(pin, OUTPUT). Then measure the voltage on the pin: if it is right, the fault is after the pin."),
      "!supply": L("Quasi sempre è l'alimentazione: questi carichi vogliono una sorgente a parte, con la massa in comune con la scheda. Se la scheda si riavvia quando parte il motore, è la conferma.", "It is almost always the power supply: these loads want a source of their own, with its ground shared with the board. If the board restarts when the motor starts, that confirms it.")
    };
    var box = h.html('<div class="sym-game dbg"><p class="sym-score"></p><p class="sym-q"></p><div class="sym-opts"></div></div>'), q = box.querySelector(".sym-q"), opts = box.querySelector(".sym-opts"), trail = box.querySelector(".sym-score"), path = [];
    h.el.children[1].hidden = true; h.readout("");
    h.caption(L("Il metodo è sempre lo stesso: dividere il problema a metà, e controllare una cosa alla volta.", "The method is always the same: split the problem in half, and check one thing at a time."));
    function show(id) {
      var node = T[id], end = typeof node === "string";
      trail.textContent = path.length ? path.join("  ›  ") : L("Il circuito non funziona: da dove si parte?", "The circuit does not work: where to start?");
      q.innerHTML = end ? "<strong>" + L("Probabile causa. ", "Likely cause. ") + "</strong>" + node : node[0];
      opts.innerHTML = "";
      (end ? [[L("Ricomincia", "Start again"), "start"]] : node[1]).forEach(function (o) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = o[0];
        b.addEventListener("click", function () { if (o[1] === "start") path = []; else path.push(node[2] + ": " + o[0].toLowerCase()); show(o[1]); });
        opts.appendChild(b);
      });
    }
    show("start");
  };

  // every demo defined in this file speaks both languages
  X.more = function () { Object.keys(D).forEach(function (k) { if (before.indexOf(k) < 0) D[k].plain = true; }); };
  X.more();
  X.kit2 = { bad: bad, ok: ok, hex: hex, path: path, label: label, RED: RED, YELLOW: YELLOW, MONO: MONO, DIODES: DIODES };
})();
