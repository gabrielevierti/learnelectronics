/* learnelectronics: the Arduino simulator, part 2 of 2. The board and the parts drawn in SVG, the code editor,
   the serial monitor and the page with the free laboratory. The program itself runs in simcore.js. */
(function () {
  "use strict";
  var core = window.LE_simcore;
  if (!core) return;
  var EN = false, pinNo = core.pinNo;
  function L(it, en) { return EN ? en : it; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function dec(x, d) { var s = (+x).toFixed(d || 0); return EN ? s : s.replace(".", ","); }
  var W = 760, PS = 1.3, BS = 0.88, BX = (760 - 310 * BS) / 2, BH = 212 * BS, STEEL = "#b9c0c8", DARK = "#15181c";   // the parts are drawn a little larger than life, the board a little smaller
  var TOP = ["SCL", "SDA", "AREF", "GND", "13", "12", "11", "10", "9", "8", "7", "6", "5", "4", "3", "2", "1", "0"];
  var BOT = ["", "IOREF", "RST", "3V3", "5V", "GND", "GND", "VIN", "A0", "A1", "A2", "A3", "A4", "A5"], PWM = { 3: 1, 5: 1, 6: 1, 9: 1, 10: 1, 11: 1 };
  var WIRES = ["#ffd84a", "#4aa3ff", "#5fd38d", "#c78bff", "#3fd0c9", "#f48fb1", "#b6e36a", "#9db4ff"];      // signal wires: never red, orange or grey, which are 5 V, 3.3 V and ground
  var LED = { red: ["#ff453a", "#6e1c18"], green: ["#32d74b", "#17521f"], yellow: ["#ffd60a", "#6b5a08"], blue: ["#4c9bff", "#1b3f73"], white: ["#f5f7fa", "#59616b"] };

  function pinAt(name) {                        // where a pin is on the board: [x from its left edge, on the top header?]
    var s = String(name), i = TOP.indexOf(s);
    if (i < 0 && s[0] !== "A") { var n = pinNo(name); if (n >= 14) s = "A" + (n - 14); else i = TOP.indexOf(String(n)); }
    if (i >= 0) return [84 + i * 12 + (i > 9 ? 6 : 0), true];
    return [228 + (+s.slice(1)) * 12, false];
  }
  function pinLabel(p) { var n = pinNo(p); return typeof p === "string" && isNaN(+p) ? p : n >= 14 ? "A" + (n - 14) : String(n); }
  function tag(x, y, t) { return "\u0001" + t + "," + x + "," + y + "\u0002"; }      // a power pin of a part: sceneSvg wires it to the board
  function cell(x, y, label) {                  // a small battery pack, with two leads that go down from it
    return '<path d="M' + (x + 6) + " " + (y + 14) + " V" + (y + 24) + " M" + (x + 22) + " " + (y + 14) + " V" + (y + 24) + '" stroke="#aab2bb" stroke-width="2"/><rect x="' + x + '" y="' + y + '" width="28" height="15" rx="2.5" fill="#1f9d55" stroke="#14553c"/>' +
      '<rect x="' + (x + 28) + '" y="' + (y + 4.5) + '" width="2.5" height="6" fill="#c9ced4"/><text x="' + (x + 14) + '" y="' + (y + 10.5) + '" class="sim-lbl" fill="#fff" font-size="6">' + label + "</text>";
  }
  var RES10K = '<rect x="44" y="16" width="12" height="8" rx="2.5" fill="#d9c08c"/><path d="M47.5 16 v8 M50 16 v8 M52.5 16 v8" stroke="#8a5a2b" stroke-width="1.2"/><circle cx="38" cy="20" r="1.9" fill="#b9c0c8"/><text x="50" y="33" class="sim-lbl" fill="#8a97a6" font-size="5.5">10 kΩ</text>';
  function legs(d) { return '<path d="' + d + '" stroke="' + STEEL + '" stroke-width="2" fill="none" stroke-linecap="round"/>'; }
  function rotor(cx, cy, r) { return '<g data-k="rot"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + r * 0.24 + '" fill="#fe8b3c"/><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r * 0.24 + '" ry="' + r + '" fill="#fe8b3c"/></g><circle cx="' + cx + '" cy="' + cy + '" r="4" fill="' + DARK + '"/>'; }
  function turn(el, a, cx, cy) { el.setAttribute("transform", "rotate(" + a.toFixed(1) + " " + cx + " " + cy + ")"); }
  var TEMP = { k: "temp", name: ["Temperatura", "Temperature"], min: -10, max: 50, step: 0.5, unit: " °C", d: 1 };

  // ---------------------------------------------------------------- the parts: how they look, where their wires leave, what the reader can touch
  // row: where the part sits (above the board, wired to the digital pins, or below it, wired to the analog ones)
  // term(c): the wires, as [pin, x]. draw(c): the picture. paint(c, q, M, dt, sim): what changes while the program runs. inputs: sliders.
  var KIND = {
    led: { name: ["LED", "LED"], w: 44, h: 96, pins: ["pin"], opt: { color: "red" }, term: function (c) { return [[c.pin, 14]]; },
      draw: function (c) {
        var k = LED[c.color] || LED.red;
        return '<ellipse data-k="glow" cx="20" cy="22" rx="25" ry="25" fill="' + k[0] + '" opacity="0" filter="url(#sim-blur)"/><path data-k="body" d="M8 40 V22 a12 12 0 0 1 24 0 V40 Z" fill="' + k[1] + '" stroke="rgba(255,255,255,.3)"/>' +
          '<rect x="5" y="40" width="30" height="5" rx="1.5" fill="' + k[1] + '" stroke="rgba(255,255,255,.25)"/>' + legs("M14 45 V96 M27 45 V60") +
          '<rect x="9" y="56" width="10" height="24" rx="3" fill="#d9c08c"/><path d="M9 62 h10 M9 66 h10 M9 70 h10" stroke="#b3261e" stroke-width="2"/><path d="M9 75 h10" stroke="#b08d3c" stroke-width="2"/>' + tag(27, 60, "GND");
      },
      paint: function (c, q, M) { var v = M.mode[pinNo(c.pin)] === 1 ? M.level[pinNo(c.pin)] : 0, k = LED[c.color] || LED.red; q.glow.setAttribute("opacity", Math.pow(v, 0.55).toFixed(3)); q.body.setAttribute("fill", v > 0.004 ? k[0] : k[1]); q.body.setAttribute("fill-opacity", v > 0.004 ? (0.35 + 0.65 * Math.pow(v, 0.5)).toFixed(3) : 1); } },
    button: { name: ["Pulsante", "Button"], w: 56, h: 90, pins: ["pin"], term: function (c) { return [[c.pin, 16]]; },
      draw: function (c) {
        return legs("M16 48 V90 M40 48 V58") + tag(40, 58, c.to === "5v" ? "5V" : "GND") + '<g data-k="btn" class="sim-press" role="button" tabindex="0" aria-label="' + L("Pulsante sul pin ", "Button on pin ") + pinLabel(c.pin) + '">' +
          '<rect x="10" y="12" width="36" height="36" rx="5" fill="#2b3138" stroke="#59616b"/><circle data-k="cap" cx="28" cy="30" r="11" fill="#e0564f" stroke="#7d2420" stroke-width="1.5"/></g>';
      },
      wire: function (c, q, M, sim) {
        function set(down) { return function (e) { if (e.type === "keydown" && e.key !== " " && e.key !== "Enter") return; if (e.type === "keyup" && e.key !== " " && e.key !== "Enter") return; e.preventDefault(); if (c.s.down !== down) sim.guard(function () { M.press(c, down); }); }; }
        q.btn.addEventListener("pointerdown", function (e) { try { q.btn.setPointerCapture(e.pointerId); } catch (x) {} set(true)(e); });
        ["pointerup", "pointercancel", "keyup", "blur"].forEach(function (n) { q.btn.addEventListener(n, set(false)); });
        q.btn.addEventListener("keydown", function (e) { if (!e.repeat) set(true)(e); });
      },
      paint: function (c, q) { q.cap.setAttribute("r", c.s.down ? 9.5 : 11); q.cap.setAttribute("fill", c.s.down ? "#a83a34" : "#e0564f"); } },
    pir: { name: ["Sensore di movimento", "Motion sensor"], w: 64, h: 90, pins: ["pin"], term: function (c) { return [[c.pin, 32]]; },
      draw: function () {
        return legs("M32 56 V90") + '<g data-k="btn" class="sim-press" role="button" tabindex="0" aria-label="' + L("Sensore di movimento: premi per simulare un movimento", "Motion sensor: press to simulate a movement") + '">' +
          '<rect x="6" y="16" width="52" height="40" rx="3" fill="#1d7a4a" stroke="#125232"/><circle data-k="dome" cx="32" cy="32" r="17" fill="#eef1f4" stroke="#aab2bb"/><path d="M20 26 L44 38 M20 38 L44 26 M32 15 V49" stroke="#c9ced4" stroke-width=".8"/></g>' + tag(14, 58, "5V") + tag(50, 58, "GND");
      },
      wire: function (c, q, M, sim) { function flip(e) { if (e.type === "keydown" && e.key !== " " && e.key !== "Enter") return; e.preventDefault(); c.s.on = !c.s.on; sim.guard(function () { M.poke(pinNo(c.pin)); }); } q.btn.addEventListener("click", flip); q.btn.addEventListener("keydown", flip); },
      paint: function (c, q) { q.dome.setAttribute("fill", c.s.on ? "#ffb4a8" : "#eef1f4"); } },
    buzzer: { name: ["Buzzer", "Buzzer"], w: 70, h: 88, pins: ["pin"], term: function (c) { return [[c.pin, 20]]; },
      draw: function () {
        return legs("M20 50 V88 M36 50 V60") + tag(36, 60, "GND") + '<circle cx="28" cy="30" r="21" fill="#1a1d21" stroke="#4a525c"/><circle cx="28" cy="30" r="5" fill="#000"/><text x="13" y="20" class="sim-tag">+</text>' +
          '<g data-k="wave" opacity="0" fill="none" stroke="#fe8b3c" stroke-width="2" stroke-linecap="round"><path d="M54 20 q7 10 0 20"/><path d="M60 13 q12 17 0 34"/></g>';
      },
      paint: function (c, q, M, dt, sim) {
        var f = c.s.f > 0 && M.t < c.s.until ? c.s.f : M.t - c.s.edge < 30000 ? c.s.hand : 0;
        if (sim.state !== "run") f = 0;
        q.wave.setAttribute("opacity", f > 0 ? 1 : 0);
        sim.sound(c, f);
      } },
    servo: { name: ["Servo", "Servo"], w: 96, h: 100, pins: ["pin"], term: function (c) { return [[c.pin, 34]]; },
      draw: function () {
        return '<path d="M34 70 V100" stroke="#fe8b3c" stroke-width="2"/>' + tag(50, 72, "5V") + tag(70, 72, "GND") + '<rect x="4" y="44" width="88" height="8" rx="2" fill="#2659ad"/><rect x="14" y="36" width="68" height="34" rx="4" fill="#2f6fd6" stroke="#1d4a94"/>' +
          '<text x="34" y="58" class="sim-lbl" fill="#dfe6ee">SG90</text><circle cx="60" cy="36" r="9" fill="#e8edf2"/><g data-k="horn"><rect x="56" y="4" width="8" height="36" rx="4" fill="#f5f7fa" stroke="#aab2bb"/><circle cx="60" cy="36" r="3" fill="#8a929b"/></g>';
      },
      paint: function (c, q, M, dt) { var d = c.s.target - c.s.angle, m = 500 * dt; c.s.angle += d > m ? m : d < -m ? -m : d; turn(q.horn, c.s.angle - 90, 60, 36); } },
    sonar: { name: ["Sensore a ultrasuoni", "Ultrasonic sensor"], w: 128, h: 92, pins: ["trig", "echo"], term: function (c) { return [[c.trig, 58], [c.echo, 70]]; },
      inputs: [{ k: "cm", name: ["Distanza dell'ostacolo", "Distance of the obstacle"], min: 2, max: 450, step: 1, unit: " cm" }],
      draw: function () {
        return legs("M58 58 V92 M70 58 V92") + '<rect x="4" y="12" width="120" height="46" rx="3" fill="#1f5fa8" stroke="#143e6e"/>' + [34, 94].map(function (x) { return '<circle cx="' + x + '" cy="35" r="16" fill="#c9ced4"/><circle cx="' + x + '" cy="35" r="11" fill="#6b7480"/><circle cx="' + x + '" cy="35" r="4" fill="#2b3138"/>'; }).join("") +
          '<rect x="58" y="16" width="12" height="6" rx="2" fill="#c9ced4"/><text x="64" y="52" class="sim-lbl" fill="#dfe6ee">HC-SR04</text>' + tag(42, 60, "5V") + tag(88, 60, "GND") +
          '<g data-k="ping" opacity="0" fill="none" stroke="#7cc4f8" stroke-width="2" stroke-linecap="round"><path d="M22 10 q12 -9 24 0"/><path d="M16 4 q18 -12 36 0"/></g>';
      },
      paint: function (c, q, M) { q.ping.setAttribute("opacity", c.s.ping !== undefined && M.t - c.s.ping < 90000 ? 1 : 0); } },
    dht: { name: ["DHT22", "DHT22"], w: 60, h: 90, pins: ["pin"], term: function (c) { return [[c.pin, 30]]; }, inputs: [TEMP, { k: "hum", name: ["Umidità", "Humidity"], min: 0, max: 100, step: 1, unit: " %" }],
      draw: function () {
        var g = "";
        for (var r = 0; r < 4; r++) for (var k = 0; k < 3; k++) g += '<rect x="' + (18 + k * 9) + '" y="' + (14 + r * 8) + '" width="6" height="4" rx="2" fill="#aab2bb"/>';
        return legs("M30 52 V90") + '<rect x="12" y="8" width="36" height="44" rx="3" fill="#f1f3f5" stroke="#aab2bb"/>' + g + tag(14, 54, "5V") + tag(46, 54, "GND");
      } },
    ds18b20: { name: ["Sonda DS18B20", "DS18B20 probe"], w: 60, h: 88, pins: ["pin"], term: function (c) { return [[c.pin, 30]]; }, inputs: [TEMP],
      draw: function () { return legs("M30 44 V88") + '<path d="M15 20 a15 15 0 0 1 30 0 V44 H15 Z" fill="#1a1d21" stroke="#4a525c"/><text x="30" y="34" class="sim-lbl" fill="#aab2bb" font-size="5.5">DS18B20</text>' + tag(20, 46, "GND") + tag(40, 46, "5V") + '<path d="M30 60 H32 M38 60 H40" stroke="' + STEEL + '" stroke-width="2"/><rect x="32" y="57.5" width="6" height="5" rx="1.5" fill="#d9c08c"/><text x="51" y="62" class="sim-lbl" fill="#8a97a6" font-size="5">4,7 kΩ</text>'; } },
    lcd: { name: ["Display LCD 16×2", "16×2 LCD display"], w: 250, h: 104, pins: [], i2c: 0x27, term: function () { return [["SDA", 112], ["SCL", 128]]; },
      draw: function () {
        return legs("M112 84 V104 M128 84 V104") + '<rect x="0" y="8" width="250" height="76" rx="4" fill="#1d7a4a" stroke="#125232"/><rect x="12" y="16" width="226" height="60" rx="2" fill="#15181c"/><rect data-k="bg" x="16" y="20" width="218" height="52" fill="#16233f"/>' +
          '<text data-k="r0" x="22" y="42" class="sim-lcd" textLength="206" lengthAdjust="spacing" xml:space="preserve"></text><text data-k="r1" x="22" y="64" class="sim-lcd" textLength="206" lengthAdjust="spacing" xml:space="preserve"></text>' + tag(92, 86, "5V") + tag(148, 86, "GND");
      },
      paint: function (c, q) {
        q.bg.setAttribute("fill", c.s.light ? "#2463eb" : "#16233f");
        for (var r = 0; r < 2; r++) { var t = c.s.on && c.s.rows ? c.s.rows[r] || "" : "", el = q["r" + r]; if (el.textContent !== t) el.textContent = t; el.setAttribute("fill", c.s.light ? "#f5f7fa" : "#5b6b8c"); el.style.visibility = t.trim() ? "visible" : "hidden"; }
      } },
    oled: { name: ["Display OLED 128×64", "128×64 OLED display"], w: 154, h: 112, pins: [], i2c: 0x3c, term: function () { return [["SDA", 69], ["SCL", 85]]; },
      draw: function () { return legs("M69 92 V112 M85 92 V112") + '<rect x="4" y="4" width="146" height="88" rx="5" fill="#1b2a4a" stroke="#101a30"/><rect x="11" y="10" width="132" height="68" fill="#000"/><image data-k="img" x="13" y="12" width="128" height="64" style="image-rendering:pixelated"/>' + tag(49, 94, "5V") + tag(105, 94, "GND"); },
      paint: function (c, q) {
        if (c.s.list === c.shown) return;
        c.shown = c.s.list;
        var cv = c.cv || (c.cv = document.createElement("canvas")), g = cv.getContext("2d");
        cv.width = 128; cv.height = 64; g.fillStyle = "#000"; g.fillRect(0, 0, 128, 64);
        (c.s.list || []).forEach(function (o) {
          var on = o[5] === undefined || o[5] ? "#bfe3ff" : "#000";
          g.fillStyle = g.strokeStyle = on; g.lineWidth = 1;
          if (o[0] === "f") g.fillRect(o[1], o[2], o[3], o[4]);
          else if (o[0] === "r") g.strokeRect(o[1] + 0.5, o[2] + 0.5, o[3] - 1, o[4] - 1);
          else if (o[0] === "l") { g.beginPath(); g.moveTo(o[1] + 0.5, o[2] + 0.5); g.lineTo(o[3] + 0.5, o[4] + 0.5); g.stroke(); }
          else if (o[0] === "c") { g.beginPath(); g.arc(o[1] + 0.5, o[2] + 0.5, o[3], 0, 7); if (o[4]) g.fill(); else g.stroke(); }
          else if (o[0] === "t") { g.font = "bold " + 8 * o[3] + 'px "Courier New", monospace'; g.textBaseline = "top"; for (var i = 0; i < o[4].length; i++) g.fillText(o[4][i], o[1] + i * 6 * o[3], o[2]); }
        });
        q.img.setAttribute("href", cv.toDataURL());
      } },
    bme280: { name: ["BME280", "BME280"], w: 62, h: 86, pins: [], i2c: 0x76, term: function () { return [["SDA", 24], ["SCL", 38]]; }, inputs: [TEMP, { k: "hum", name: ["Umidità", "Humidity"], min: 0, max: 100, step: 1, unit: " %" }, { k: "press", name: ["Pressione", "Pressure"], min: 950, max: 1050, step: 1, unit: " hPa" }],
      draw: function () { return legs("M24 50 V86 M38 50 V86") + '<rect x="10" y="10" width="42" height="40" rx="3" fill="#6b3fa0" stroke="#45276b"/><rect x="24" y="18" width="14" height="12" rx="1" fill="#c9ced4"/><text x="31" y="44" class="sim-lbl" fill="#e8ddf5" font-size="6">BME280</text>' + tag(13, 52, "3V3") + tag(49, 52, "GND"); } },
    bh1750: { name: ["BH1750", "BH1750"], w: 62, h: 86, pins: [], i2c: 0x23, term: function () { return [["SDA", 24], ["SCL", 38]]; }, inputs: [{ k: "lux", name: ["Luce", "Light"], min: 0, max: 2000, step: 10, unit: " lux" }],
      draw: function () { return legs("M24 50 V86 M38 50 V86") + '<rect x="10" y="10" width="42" height="40" rx="3" fill="#2f6fd6" stroke="#1d4a94"/><rect x="25" y="18" width="12" height="10" rx="1" fill="#15181c"/><text x="31" y="44" class="sim-lbl" fill="#dfe6ee" font-size="6">BH1750</text>' + tag(13, 52, "5V") + tag(49, 52, "GND"); } },
    neopixel: { name: ["Striscia di LED", "LED strip"], w: 0, h: 0, pins: ["pin"], opt: { n: 8 }, term: function (c) { return [[c.pin, 14]]; },
      size: function (c) { var cols = Math.min(c.n, 15), rows = Math.ceil(c.n / 15); return [24 + cols * 15, 44 + rows * 16]; },
      draw: function (c) {
        var cols = Math.min(c.n, 15), rows = Math.ceil(c.n / 15), s = legs("M14 " + (20 + rows * 16) + " V" + (44 + rows * 16)) + tag(30, 22 + rows * 16, "5V") + tag(46, 22 + rows * 16, "GND") + '<rect x="4" y="12" width="' + (cols * 15 + 12) + '" height="' + (rows * 16 + 8) + '" rx="3" fill="#15181c" stroke="#3a4048"/>';
        for (var i = 0; i < c.n; i++) { var x = 10 + (i % 15) * 15, y = 17 + Math.floor(i / 15) * 16; s += '<rect x="' + x + '" y="' + y + '" width="12" height="12" rx="2" fill="#e8edf2" opacity=".16"/><circle data-k="p' + i + '" cx="' + (x + 6) + '" cy="' + (y + 6) + '" r="4.6" fill="#0b0d10"/>'; }
        return s;
      },
      paint: function (c, q) {
        if (c.s.px === c.shown) return;
        c.shown = c.s.px;
        for (var i = 0; i < c.n; i++) { var p = c.s.px[i] || [0, 0, 0], g = function (v) { return Math.round(255 * Math.pow(v / 255, 0.45)); }; q["p" + i].setAttribute("fill", p[0] + p[1] + p[2] > 0.5 ? "rgb(" + g(p[0]) + "," + g(p[1]) + "," + g(p[2]) + ")" : "#0b0d10"); }
      } },
    motor: { name: ["Motore con MOSFET", "Motor with MOSFET"], w: 112, h: 100, pins: ["pin"], term: function (c) { return [[c.pin, 42]]; },
      draw: function () {                       // the motor has its own battery; only its ground is shared with the board
        return legs("M42 80 V100 M42 56 V66") + '<path d="M66 32 H96 V44 M96 59 V73 H51" stroke="#aab2bb" stroke-width="2" fill="none"/><circle cx="72" cy="73" r="2" fill="#aab2bb"/>' + tag(72, 75, "GND") +
          '<rect x="85" y="44" width="22" height="15" rx="2.5" fill="#1f9d55" stroke="#14553c"/><rect x="93" y="41.5" width="6" height="2.5" fill="#c9ced4"/><text x="96" y="54.5" class="sim-lbl" fill="#fff" font-size="6">6 V</text>' +
          '<circle cx="42" cy="32" r="24" fill="#aeb7c2" stroke="#6b7480"/>' + rotor(42, 32, 19) + '<rect x="33" y="66" width="18" height="14" rx="2" fill="#1a1d21"/><text x="17" y="76" class="sim-lbl" fill="#8a97a6" font-size="5.5">MOSFET</text>';
      },
      paint: function (c, q, M, dt) { c.a = (c.a || 0) + M.level[pinNo(c.pin)] * 1300 * dt; turn(q.rot, c.a % 360, 42, 32); } },
    hbridge: { name: ["Ponte H e motore", "H-bridge and motor"], w: 156, h: 100, pins: ["in1", "in2", "en"], term: function (c) { return [[c.in1, 22], [c.in2, 40], [c.en, 58]]; },
      draw: function () { return legs("M22 76 V100 M40 76 V100 M58 76 V100") + tag(74, 78, "GND") + cell(12, 6, "9 V") + '<path d="M84 46 H98 M84 58 H98" stroke="#aab2bb" stroke-width="2"/><rect x="6" y="30" width="78" height="46" rx="3" fill="#b3261e" stroke="#7a1712"/><rect x="26" y="37" width="38" height="20" rx="2" fill="#15181c"/><text x="45" y="70" class="sim-lbl" fill="#fbe3e1">' + L("ponte H", "H-bridge") + '</text><circle cx="122" cy="52" r="24" fill="#aeb7c2" stroke="#6b7480"/>' + rotor(122, 52, 19); },
      paint: function (c, q, M, dt) { var dir = M.level[pinNo(c.in1)] - M.level[pinNo(c.in2)], en = c.en === undefined ? 1 : M.level[pinNo(c.en)]; c.a = (c.a || 0) + dir * en * 1300 * dt; turn(q.rot, ((c.a % 360) + 360) % 360, 122, 52); } },
    relay: { name: ["Relè (attivo basso) e lampada", "Relay (active low) and lamp"], w: 118, h: 100, pins: ["pin"], term: function (c) { return [[c.pin, 32]]; },
      draw: function () {
        return legs("M32 64 V100") + tag(14, 66, "5V") + tag(50, 66, "GND") + '<path d="M56 38 H62 M67 38 H76 M56 52 H70 V60 H84" stroke="#aab2bb" stroke-width="2" fill="none"/><path d="M62 32.5 V43.5" stroke="#aab2bb" stroke-width="1.6"/><path d="M67 35 V41" stroke="#aab2bb" stroke-width="3.4"/><rect x="8" y="26" width="48" height="38" rx="3" fill="#2f6fd6" stroke="#1d4a94"/><text x="34" y="52" class="sim-lbl" fill="#dfe6ee">' + L("RELÈ", "RELAY") + '</text><circle data-k="led" cx="16" cy="34" r="3" fill="#3a1210"/>' +
          '<ellipse data-k="glow" cx="90" cy="34" rx="26" ry="26" fill="#ffd60a" opacity="0" filter="url(#sim-blur)"/><circle data-k="bulb" cx="90" cy="34" r="15" fill="#3a3f46" stroke="#6b7480"/><rect x="83" y="48" width="14" height="10" rx="2" fill="#8a929b"/>';
      },
      paint: function (c, q, M) { var on = M.mode[pinNo(c.pin)] === 1 && (c.high ? M.level[pinNo(c.pin)] > 0.5 : M.level[pinNo(c.pin)] < 0.5); if (on !== c.was) { c.was = on; q.led.setAttribute("fill", on ? "#ff453a" : "#3a1210"); q.bulb.setAttribute("fill", on ? "#ffe58a" : "#3a3f46"); q.glow.setAttribute("opacity", on ? 0.9 : 0); } } },
    stepper: { name: ["Motore passo-passo e driver", "Stepper motor and driver"], w: 104, h: 104, pins: ["step", "dir"], term: function (c) { return [[c.step, 16], [c.dir, 30]]; },
      draw: function () { return legs("M16 70 V104 M30 70 V104") + tag(9, 72, "5V") + tag(38, 72, "GND") + cell(10, 16, "12 V") + '<path d="M42 54 H52" stroke="#aab2bb" stroke-width="2"/><rect x="6" y="40" width="36" height="30" rx="3" fill="#6b3fa0" stroke="#45276b"/><text x="24" y="58" class="sim-lbl" fill="#e8ddf5" font-size="6">A4988</text><rect x="52" y="14" width="46" height="46" rx="6" fill="#2b3138" stroke="#59616b"/><circle cx="75" cy="37" r="12" fill="#c9ced4"/><g data-k="rot"><path d="M75 37 V23" stroke="#fe8b3c" stroke-width="3.5" stroke-linecap="round"/></g><circle cx="75" cy="37" r="3" fill="' + DARK + '"/>'; },
      paint: function (c, q) { turn(q.rot, ((c.s.steps * 1.8) % 360 + 360) % 360, 75, 37); } },
    pot: { name: ["Potenziometro", "Potentiometer"], w: 76, h: 88, row: 1, pins: ["pin"], term: function (c) { return [[c.pin, 38]]; }, inputs: [{ k: "v", name: ["Manopola", "Knob"], min: 0, max: 1023, step: 1, unit: "" }],
      draw: function () { return legs("M38 0 V30 M22 12 V37 M54 12 V37") + tag(22, 12, "5V") + tag(54, 12, "GND") + '<circle cx="38" cy="56" r="26" fill="#2b3138" stroke="#59616b"/><circle cx="38" cy="56" r="17" fill="#c9ced4"/><g data-k="knob"><rect x="36" y="40" width="4" height="14" rx="2" fill="' + DARK + '"/></g>'; },
      paint: function (c, q) { turn(q.knob, -135 + c.s.v / 1023 * 270, 38, 56); } },
    ldr: { name: ["Fotoresistenza", "Photoresistor"], w: 76, h: 88, row: 1, pins: ["pin"], term: function (c) { return [[c.pin, 38]]; }, inputs: [{ k: "light", name: ["Luce", "Light"], min: 0, max: 100, step: 1, unit: " %" }],
      draw: function () { return legs("M38 0 V38 M14 12 V50 H21 M38 20 H44 M56 20 H62 V12") + RES10K + tag(14, 12, "5V") + tag(62, 12, "GND") + '<circle cx="38" cy="56" r="19" fill="#c0763a" stroke="#7b4a12"/><path d="M26 48 H50 V53 H26 V58 H50 V63 H26" fill="none" stroke="#f5d9a8" stroke-width="2"/>'; } },
    lm35: { name: ["Sensore LM35", "LM35 sensor"], w: 76, h: 88, row: 1, pins: ["pin"], term: function (c) { return [[c.pin, 38]]; }, inputs: [TEMP],
      draw: function () { return legs("M38 0 V34 M27 12 V34 M49 12 V34") + tag(27, 12, "5V") + tag(49, 12, "GND") + '<path d="M22 34 H54 V54 a16 16 0 0 1 -32 0 Z" fill="#1a1d21" stroke="#4a525c"/><text x="38" y="52" class="sim-lbl" fill="#aab2bb">LM35</text>'; } },
    ntc: { name: ["Termistore NTC", "NTC thermistor"], w: 76, h: 88, row: 1, pins: ["pin"], term: function (c) { return [[c.pin, 38]]; }, inputs: [TEMP],
      draw: function () { return legs("M38 0 V40 M14 12 V54 H27 M38 20 H44 M56 20 H62 V12") + RES10K + tag(14, 12, "5V") + tag(62, 12, "GND") + '<ellipse cx="38" cy="54" rx="11" ry="15" fill="#1a1d21" stroke="#4a525c"/><text x="38" y="80" class="sim-lbl" fill="#8a97a6">NTC 10k</text>'; } }
  };
  core.PARTS.lm35 = function (c, M, old) { c.s.temp = old && old.temp !== undefined ? old.temp : c.temp === undefined ? 22 : c.temp; M.adc[pinNo(c.pin)] = function () { return c.s.temp * 0.01 / 5 * 1024; }; };

  // ---------------------------------------------------------------- the circuits used by the lessons
  var CIRCUITS = {
    uno: [], led9: [{ t: "led", pin: 9 }], button2: [{ t: "button", pin: 2 }], "button2-led9": [{ t: "button", pin: 2 }, { t: "led", pin: 9 }], "pot-a0": [{ t: "pot", pin: "A0" }],
    "ldr-a0": [{ t: "ldr", pin: "A0" }], "ldr-led9": [{ t: "ldr", pin: "A0" }, { t: "led", pin: 9, color: "yellow" }], motor9: [{ t: "motor", pin: 9 }], hbridge: [{ t: "hbridge", in1: 7, in2: 8, en: 9 }],
    rover: [{ t: "hbridge", in1: 7, in2: 8, en: 9 }, { t: "hbridge", in1: 4, in2: 5, en: 6 }], relay7: [{ t: "relay", pin: 7 }], servo9: [{ t: "servo", pin: 9 }], stepper: [{ t: "stepper", step: 3, dir: 4 }],
    buzzer8: [{ t: "buzzer", pin: 8 }], sonar: [{ t: "sonar", trig: 9, echo: 10 }], pir2: [{ t: "pir", pin: 2 }], dht4: [{ t: "dht", pin: 4 }], ds18b20: [{ t: "ds18b20", pin: 4 }], bme280: [{ t: "bme280" }], bh1750: [{ t: "bh1750" }],
    i2c: [{ t: "lcd" }, { t: "bme280" }], "lcd-lm35": [{ t: "lcd" }, { t: "lm35", pin: "A0" }], "oled-pot": [{ t: "oled" }, { t: "pot", pin: "A0" }], strip30: [{ t: "neopixel", pin: 6, n: 30 }],
    traffic: [{ t: "led", pin: 10, color: "red" }, { t: "led", pin: 9, color: "yellow" }, { t: "led", pin: 8, color: "green" }, { t: "button", pin: 2 }], parking: [{ t: "sonar", trig: 7, echo: 6 }, { t: "buzzer", pin: 8 }, { t: "led", pin: 4 }],
    thermostat: [{ t: "lcd" }, { t: "relay", pin: 7 }, { t: "lm35", pin: "A0" }, { t: "pot", pin: "A1" }], "knob-servo": [{ t: "servo", pin: 9 }, { t: "pot", pin: "A0" }], theremin: [{ t: "buzzer", pin: 8 }, { t: "ldr", pin: "A0" }]
  };

  // ---------------------------------------------------------------- the picture: board, parts and wires
  function boardSvg() {
    var s = '<path d="M6 0 H286 L300 14 V52 L310 62 V190 L300 200 V212 H6 a6 6 0 0 1 -6 -6 V6 a6 6 0 0 1 6 -6 Z" fill="#0f7f8c" stroke="#0a5a64" stroke-width="1.5"/>' +
      '<rect x="-12" y="34" width="52" height="46" rx="3" fill="#c9ced4" stroke="#8a929b"/><rect x="-10" y="150" width="54" height="44" rx="3" fill="#1b1e22"/>' +
      '<rect x="78" y="4" width="120" height="12" rx="1.5" fill="' + DARK + '"/><rect x="204" y="4" width="96" height="12" rx="1.5" fill="' + DARK + '"/><rect x="116" y="196" width="96" height="12" rx="1.5" fill="' + DARK + '"/><rect x="222" y="196" width="72" height="12" rx="1.5" fill="' + DARK + '"/>' +
      '<rect x="150" y="122" width="124" height="32" rx="2" fill="' + DARK + '"/><text x="212" y="142" class="sim-lbl" fill="#8a97a6">ATmega328P</text><rect x="62" y="100" width="34" height="12" rx="6" fill="#c9ced4"/>' +
      '<circle cx="60" cy="24" r="7" fill="#e0564f" stroke="#7d2420"/><text x="108" y="92" class="sim-uno">UNO</text><text x="186" y="52" class="sim-lbl" fill="#bfe9ee" font-size="6.5">DIGITAL (PWM ~)</text><text x="258" y="180" class="sim-lbl" fill="#bfe9ee" font-size="6.5">ANALOG IN</text><text x="164" y="180" class="sim-lbl" fill="#bfe9ee" font-size="6.5">POWER</text>';
    TOP.forEach(function (n, i) {
      var x = 84 + i * 12 + (i > 9 ? 6 : 0);
      s += '<rect x="' + (x - 2.6) + '" y="7.4" width="5.2" height="5.2" fill="#4a525c"/><text x="' + x + '" y="20" class="sim-pin" text-anchor="end" transform="rotate(-90 ' + x + ' 20)">' + (PWM[n] ? "~" : "") + n + "</text>";
    });
    BOT.forEach(function (n, i) {
      var x = 122 + i * 12 + (i > 7 ? 10 : 0);
      s += '<rect x="' + (x - 2.6) + '" y="199.4" width="5.2" height="5.2" fill="#4a525c"/>' + (n ? '<text x="' + x + '" y="192" class="sim-pin" transform="rotate(-90 ' + x + ' 192)">' + n + "</text>" : "");
    });
    [["L", 124, 108, "ledL"], ["TX", 124, 120, "ledTX"], ["RX", 124, 132, "ledRX"], ["ON", 262, 78, "ledON"]].forEach(function (d) {
      s += '<rect data-k="' + d[3] + '" x="' + d[1] + '" y="' + d[2] + '" width="9" height="5" rx="1" fill="#27434a"/><text x="' + (d[1] - 4) + '" y="' + (d[2] + 5) + '" class="sim-pin" text-anchor="end">' + d[0] + "</text>";
    });
    return s;
  }
  function layout(parts) {                      // where every part goes, and how tall the picture is
    var rows = [[], []], i;
    parts.forEach(function (c) {
      var k = KIND[c.t], size = k.size ? k.size(c) : [k.w, k.h], t = k.term(c);
      c.w = size[0] * PS; c.h = size[1] * PS; c.want = BX + BS * t.reduce(function (a, b) { return a + pinAt(b[0])[0]; }, 0) / t.length - PS * t.reduce(function (a, b) { return a + b[1]; }, 0) / t.length;
      rows[k.row || 0].push(c);
    });
    rows.forEach(function (row) {
      row.sort(function (a, b) { return a.want - b.want; });
      var x = 8;
      for (i = 0; i < row.length; i++) { row[i].x = Math.max(x, row[i].want); x = row[i].x + row[i].w + 16; }
      var over = x - 16 - (W - 8);
      for (i = row.length - 1; i >= 0 && over > 0; i--) { var limit = i === row.length - 1 ? W - 8 - row[i].w : row[i + 1].x - 16 - row[i].w; row[i].x = Math.min(row[i].x, limit); over = i ? 1 : 0; }
      for (i = 0, x = 8; i < row.length; i++) { row[i].x = Math.max(x, row[i].x); x = row[i].x + row[i].w + 16; }
    });
    var th = rows[0].reduce(function (m, c) { return Math.max(m, c.h); }, 0), bh = rows[1].reduce(function (m, c) { return Math.max(m, c.h); }, 0);
    var by = th ? th + 92 : 12;                 // between the parts and the board there is room for the ground and supply lines
    rows[0].forEach(function (c) { c.y = by - 74 - c.h; });
    rows[1].forEach(function (c) { c.y = by + BH + 74; });
    return { by: by, h: by + BH + (bh ? bh + 96 : th ? 52 : 14) };
  }
  var NET = { GND: ["#7c8896", "#0b0d10"], "5V": ["#ff453a", "#0b0d10"], "3V3": ["#ff7a00", "#0b0d10"] };      // the colour of each supply wire, and of its edge
  function pwire(d, net) {
    return '<path d="' + d + '" fill="none" stroke="' + NET[net][1] + '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/><path d="' + d + '" fill="none" stroke="' + NET[net][0] + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function pdot(x, y, net, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3.6) + '" fill="' + NET[net][0] + '" stroke="' + NET[net][1] + '" stroke-width="1.1"/>'; }
  // every power pin goes down (or up) to a line that runs along the board, and the line goes to the pin of the Arduino: GND, 5V or 3V3.
  // The parts above the board use the GND pin next to pin 13; their 5 V has to go round the board to reach the power header.
  function powerSvg(taps, lay) {
    var by = lay.by, yt = by + 10 * BS, yb = by + 202 * BS, out = "", dots = "";
    var PINX = { GND: [BX + 120 * BS, BX + 182 * BS], "5V": [0, BX + 170 * BS], "3V3": [0, BX + 158 * BS] };
    var Y = { GND: [by - 14, by + BH + 16], "5V": [by - 26, by + BH + 28], "3V3": [by - 38, by + BH + 40] }, LEFT = { "5V": BX - 26, "3V3": BX - 36 };
    function bus(net, list, y, extra) {
      var xs = list.map(function (t) { return t.x; }).concat(extra), a = Math.min.apply(null, xs), b = Math.max.apply(null, xs);
      list.forEach(function (t) { out += pwire("M" + t.x + " " + t.y + " V" + y, net); if (t.x > a + 1 && t.x < b - 1) dots += pdot(t.x, y, net); });
      if (b - a > 1) out += pwire("M" + a + " " + y + " H" + b, net);
      extra.forEach(function (x) { if (x > a + 1 && x < b - 1) dots += pdot(x, y, net); });
    }
    Object.keys(NET).forEach(function (net) {
      var up = taps.filter(function (t) { return t.net === net && t.top; }), dn = taps.filter(function (t) { return t.net === net && !t.top; }), x = PINX[net][1], y2 = Y[net][1];
      if (net === "GND") {
        if (up.length) { bus(net, up, Y.GND[0], [PINX.GND[0]]); out += pwire("M" + PINX.GND[0] + " " + Y.GND[0] + " V" + yt, net); dots += pdot(PINX.GND[0], yt, net, 3); }
        if (dn.length) { bus(net, dn, y2, [x]); out += pwire("M" + x + " " + y2 + " V" + yb, net); dots += pdot(x, yb, net, 3); }
        return;
      }
      if (up.length) { bus(net, up, Y[net][0], [LEFT[net]]); out += pwire("M" + LEFT[net] + " " + Y[net][0] + " V" + y2 + (dn.length ? "" : " H" + x), net); }
      if (dn.length) bus(net, dn, y2, up.length ? [LEFT[net], x] : [x]);
      if (up.length || dn.length) { out += pwire("M" + x + " " + y2 + " V" + yb, net); dots += pdot(x, yb, net, 3); }
    });
    return out + dots;
  }
  function sceneSvg(parts, lay) {
    var s = '<defs><filter id="sim-blur" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="7"/></filter></defs><g data-i="board" transform="translate(' + BX + " " + lay.by + ") scale(" + BS + ')">' + boardSvg() + "</g>", wires = "", body = "", taps = [], n = 0;
    parts.forEach(function (c, i) {
      var k = KIND[c.t], top = !k.row;
      k.term(c).forEach(function (t) {
        var at = pinAt(t[0]), x1 = c.x + t[1] * PS, y1 = top ? c.y + c.h : c.y, x2 = BX + at[0] * BS, y2 = lay.by + (at[1] ? 10 : 202) * BS, ym = (y1 + y2) / 2, col = WIRES[n++ % WIRES.length];
        if (at[1] !== top) return;              // a part can only reach the header on its side
        wires += '<path d="M' + x1 + " " + y1 + " C" + x1 + " " + ym + " " + x2 + " " + ym + " " + x2 + " " + y2 + '" fill="none" stroke="#0b0d10" stroke-width="5" stroke-linecap="round" opacity=".55"/><path d="M' + x1 + " " + y1 + " C" + x1 + " " + ym + " " + x2 + " " + ym + " " + x2 + " " + y2 + '" fill="none" stroke="' + col + '" stroke-width="2.6" stroke-linecap="round"/><circle cx="' + x2 + '" cy="' + y2 + '" r="3" fill="' + col + '"/>';
      });
      var pins = k.term(c).map(function (t) { return pinLabel(t[0]); }).join(", ");
      var art = k.draw(c).replace(/\u0001(\w+),([\d.]+),([\d.]+)\u0002/g, function (m, net, x, y) { taps.push({ net: net, top: top, x: c.x + x * PS, y: c.y + y * PS + (top ? -2.5 : 2.5) }); return ""; });
      body += '<g data-i="' + i + '" transform="translate(' + c.x + " " + c.y + ") scale(" + PS + ')">' + art + '</g><text x="' + (c.x + c.w / 2) + '" y="' + (top ? c.y - 7 : c.y + c.h + 13) + '" class="sim-name">' + esc(L(k.name[0], k.name[1])) + (pins ? " · " + pins : "") + "</text>";
    });
    return s + powerSvg(taps, lay) + body + wires;
  }

  // ---------------------------------------------------------------- colouring the code as the lessons do
  var KEYWORDS = /^(if|else|for|while|do|switch|case|default|break|continue|return|const|static|volatile|struct|enum|sizeof|true|false|HIGH|LOW|INPUT|OUTPUT|INPUT_PULLUP|LED_BUILTIN)$/;
  var TYPES = /^(void|int|long|short|char|byte|bool|boolean|float|double|unsigned|signed|String|word|size_t|u?int(8|16|32)_t|Servo|CRGB|DHT|OneWire|DallasTemperature|LiquidCrystal_I2C|Adafruit_\w+|BH1750)$/;
  function paintCode(src) {
    return src.replace(/(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(^[ \t]*#[^\n]*)|\b(\d[\w.]*)|([A-Za-z_]\w*)(\s*\()?|([&<>])/gm, function (m, com, strg, pre, num, id, call, ch) {
      if (com) return '<span class="c1">' + esc(com) + "</span>";
      if (strg) return '<span class="s">' + esc(strg) + "</span>";
      if (pre) return '<span class="cp">' + esc(pre) + "</span>";
      if (num) return '<span class="mi">' + num + "</span>";
      if (id) return (KEYWORDS.test(id) ? '<span class="k">' + id + "</span>" : TYPES.test(id) ? '<span class="kt">' + id + "</span>" : call ? '<span class="nf">' + id + "</span>" : id) + (call || "");
      return esc(ch);
    });
  }

  // ---------------------------------------------------------------- one simulator on the page
  function Sim(el, circuit, code, key) {
    var sim = this, M, parts, q = [], raf = 0, last = 0, seen = true, ac = null, muted = false, slowAcc = 0, varsAt = 0, text = "", original = code, plot = false, saved = null;
    EN = document.documentElement.lang === "en";
    try { saved = key && localStorage.getItem("le-sim:" + key); } catch (e) {}
    sim.state = "idle"; sim.key = key;
    el.classList.add("lm-sim-on");
    el.innerHTML = '<div class="sim-stage"><svg class="sim-svg" role="img"></svg></div>' +
      '<div class="sim-bar"><button type="button" class="lm-btn sim-run"></button><button type="button" class="lm-btn sim-pause" disabled></button><button type="button" class="lm-btn sim-step" disabled></button>' +
      '<label class="sim-check"><input type="checkbox" class="sim-slow"> ' + L("al rallentatore", "slow motion") + '</label><span class="sim-gap"></span><button type="button" class="lm-btn sim-mute" aria-pressed="false">' + L("Audio", "Sound") + '</button><button type="button" class="lm-btn sim-reset">' + L("Ripristina il codice", "Restore the code") + "</button></div>" +
      '<p class="sim-msg" aria-live="polite" hidden></p><div class="sim-inputs" hidden></div>' +
      '<div class="sim-side" hidden><div class="sim-box sim-serial" hidden><div class="sim-head"><span>' + L("Monitor seriale", "Serial monitor") + '</span><label class="sim-check"><input type="checkbox" class="sim-plot"> ' + L("grafico", "plot") + '</label><button type="button" class="lm-btn sim-clear">' + L("Pulisci", "Clear") + "</button></div>" +
      '<pre class="sim-out" tabindex="0" aria-label="' + L("Testo scritto dal programma sulla seriale", "Text written by the program on the serial port") + '"></pre><canvas class="sim-plotcv" hidden></canvas>' +
      '<form class="sim-send" hidden><input type="text" aria-label="' + L("Testo da inviare al programma", "Text to send to the program") + '" placeholder="' + L("Scrivi e premi Invio", "Type and press Enter") + '"><button type="submit" class="lm-btn">' + L("Invia", "Send") + "</button></form></div>" +
      '<div class="sim-box sim-vars" hidden><div class="sim-head"><span>' + L("Variabili globali", "Global variables") + '</span></div><div class="sim-varlist"><table><tbody></tbody></table></div></div></div>' +
      '<div class="sim-ed codehilite"><div class="sim-gutter" aria-hidden="true"></div><div class="sim-code"><div class="sim-mark" hidden></div><pre class="sim-hl" aria-hidden="true"></pre>' +
      '<textarea class="sim-ta" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="' + L("Codice dello sketch: si può modificare", "Code of the sketch: it can be edited") + '"></textarea></div></div>';
    function $(s) { return el.querySelector(s); }
    var svg = $(".sim-svg"), ta = $(".sim-ta"), hl = $(".sim-hl"), gutter = $(".sim-gutter"), mark = $(".sim-mark"), msg = $(".sim-msg"), out = $(".sim-out"), runB = $(".sim-run"), pauseB = $(".sim-pause"), stepB = $(".sim-step"), slow = $(".sim-slow");
    var varsBox = $(".sim-vars"), varsBody = $(".sim-vars tbody"), inputs = $(".sim-inputs"), cv = $(".sim-plotcv"), side = $(".sim-side"), serialBox = $(".sim-serial"), sendF = $(".sim-send");

    // ---- the circuit
    sim.setCircuit = function (list) {
      sim.stop();
      core.lang(EN);
      M = sim.M = new core.Machine(list);
      parts = M.parts;
      var lay = layout(parts);
      svg.setAttribute("viewBox", "0 0 " + W + " " + lay.h);
      svg.setAttribute("aria-label", L("Arduino Uno collegato a: ", "Arduino Uno wired to: ") + (parts.map(function (c) { return L(KIND[c.t].name[0], KIND[c.t].name[1]); }).join(", ") || L("niente", "nothing")));
      svg.innerHTML = sceneSvg(parts, lay);
      var stage = svg.parentNode;
      stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;   // on a narrow screen, start from the middle of the board
      q = parts.map(function (c, i) { return keys(svg.querySelector('[data-i="' + i + '"]')); });
      sim.board = keys(svg.querySelector('[data-i="board"]'));
      parts.forEach(function (c, i) { if (KIND[c.t].wire) KIND[c.t].wire(c, q[i], M, sim); });
      var html = "";
      parts.forEach(function (c, i) {
        (KIND[c.t].inputs || []).forEach(function (d, j) {
          html += '<label class="sim-in"><span>' + esc(L(d.name[0], d.name[1])) + '</span><input type="range" data-p="' + i + '" data-j="' + j + '" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" value="' + c.s[d.k] + '"><output></output></label>';
        });
      });
      inputs.innerHTML = html; inputs.hidden = !html;
      [].forEach.call(inputs.querySelectorAll("input"), function (inp) {
        var c = parts[+inp.dataset.p], d = KIND[c.t].inputs[+inp.dataset.j], o = inp.parentNode.querySelector("output");
        function sync() { c.s[d.k] = +inp.value; o.textContent = dec(inp.value, d.d || 0) + d.unit; }
        inp.addEventListener("input", sync); sync();
      });
      paint(0);
    };
    function keys(g) { var o = {}; [].forEach.call(g.querySelectorAll("[data-k]"), function (e) { o[e.dataset.k] = e; }); return o; }
    sim.guard = function (fn) { try { fn(); } catch (e) { fail(e); } };
    sim.sound = function (c, f) {
      if (!ac) return;
      if (!c.osc) { c.osc = ac.createOscillator(); c.osc.type = "square"; c.vol = ac.createGain(); c.vol.gain.value = 0; c.osc.connect(c.vol); c.vol.connect(ac.destination); c.osc.start(); }
      if (f > 0 && !muted) { if (c.f !== f) c.osc.frequency.setValueAtTime(Math.min(f, 12000), ac.currentTime); c.vol.gain.setTargetAtTime(0.03, ac.currentTime, 0.004); } else c.vol.gain.setTargetAtTime(0, ac.currentTime, 0.004);
      c.f = f;
    };

    // ---- the editor
    function lines() { return ta.value.split("\n").length; }
    function refresh() {
      var n = lines(), g = "";
      hl.innerHTML = paintCode(ta.value) + "\n";
      for (var i = 1; i <= n; i++) g += i + "\n";
      gutter.textContent = g;
      ta.style.height = hl.style.height = Math.min(n, 30) * 21 + 24 + "px";
      panels(); scroll();
    }
    function panels() {
      var code = ta.value;
      serialBox.hidden = !text && !/\bSerial\b/.test(code);
      sendF.hidden = !/\bSerial\s*\.\s*(read|available|parse|peek|find)/.test(code);
      side.hidden = serialBox.hidden && varsBox.hidden;
      side.classList.toggle("one", serialBox.hidden !== varsBox.hidden);
    }
    function preview() {                        // before the first run: which global variables there will be
      if (sim.state !== "idle" || !M) return;
      var html = "";
      try { core.lang(EN); core.compile(ta.value, M).watch.forEach(function (w) { html += "<tr><th>" + esc(w.name) + "</th><td>–</td></tr>"; }); } catch (e) { return; }
      varsBox.hidden = !html; sim.varsHtml = html; varsBody.innerHTML = html; panels();
    }
    function scroll() { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; gutter.style.transform = "translateY(" + -ta.scrollTop + "px)"; place(); }
    var marked = 0, markKind = "";
    function place() { mark.hidden = !marked; if (marked) { mark.style.top = 12 + (marked - 1) * 21 - ta.scrollTop + "px"; mark.className = "sim-mark " + markKind; } }
    function setMark(line, kind) { if (line === marked && kind === markKind) return; marked = line; markKind = kind; place(); if (line && (kind === "err" || sim.state !== "run" || slow.checked)) { var y = 12 + (line - 1) * 21; if (y < ta.scrollTop || y > ta.scrollTop + ta.clientHeight - 30) { ta.scrollTop = Math.max(0, y - 60); scroll(); } } }
    ta.addEventListener("scroll", scroll);
    ta.addEventListener("input", function () { refresh(); if (sim.key) try { if (ta.value === original) localStorage.removeItem("le-sim:" + sim.key); else localStorage.setItem("le-sim:" + sim.key, ta.value); } catch (e) {} if (markKind === "err") setMark(0, ""); });
    ta.addEventListener("keydown", function (e) {
      var s = ta.selectionStart, v = ta.value;
      if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); document.execCommand("insertText", false, "  ") || (ta.setRangeText("  ", s, ta.selectionEnd, "end"), refresh()); }
      else if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
        var from = v.lastIndexOf("\n", s - 1) + 1, ind = /^[ \t]*/.exec(v.slice(from, s))[0] + (v[s - 1] === "{" ? "  " : "");
        e.preventDefault(); document.execCommand("insertText", false, "\n" + ind) || (ta.setRangeText("\n" + ind, s, ta.selectionEnd, "end"), refresh());
      }
      else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sim.run(); }
      else if (e.key === "Escape") ta.blur();
    });
    sim.setCode = function (c, base) { if (base !== undefined) original = base; ta.value = c; refresh(); setMark(0, ""); preview(); };

    // ---- messages
    function say(html, kind) { msg.hidden = !html; msg.className = "sim-msg" + (kind ? " " + kind : ""); msg.innerHTML = html || ""; }
    function fail(e) {
      sim.stop(true);
      if (e && e.message !== undefined && e.line !== undefined) { say("<strong>" + (e.line ? L("Errore alla riga ", "Error on line ") + e.line : L("Errore", "Error")) + ":</strong> " + esc(e.message) + ".", "err"); setMark(e.line, "err"); }
      else if (e instanceof RangeError) say(L("<strong>Errore:</strong> il programma ha esaurito la memoria: forse una funzione richiama se stessa senza fermarsi.", "<strong>Error:</strong> the program ran out of memory: maybe a function calls itself without stopping."), "err");
      else { say(L("<strong>Il simulatore si è inceppato</strong> su questo programma.", "<strong>The simulator got stuck</strong> on this program."), "err"); if (window.console) console.error(e); }
    }
    function notes() {
      var list = (sim.warn || []).map(function (w) { return L("Riga ", "Line ") + w.line + ": " + esc(w.message) + "."; }).concat(M.notes.map(function (n) { return esc(n.message); }));
      if (list.join("|") !== sim.noteKey) { sim.noteKey = list.join("|"); say(list.length ? list.map(function (t) { return "<span>" + t + "</span>"; }).join("") : "", "note"); }
    }

    // ---- running
    function buttons() {
      var on = sim.state !== "idle";
      runB.textContent = on ? L("■ Ferma", "■ Stop") : L("▶ Avvia", "▶ Run");
      runB.classList.toggle("sim-live", on);
      pauseB.textContent = sim.state === "pause" ? L("Riprendi", "Resume") : L("Pausa", "Pause");
      pauseB.disabled = !on; stepB.textContent = L("Un passo", "One step"); stepB.disabled = sim.state !== "pause";
    }
    sim.run = function () {
      sim.stop(true);
      EN = document.documentElement.lang === "en";
      core.lang(EN);
      text = ""; out.textContent = ""; say(""); sim.noteKey = ""; setMark(0, "");
      try {
        M.reset();
        var prog = core.compile(ta.value, M);
        sim.warn = prog.warnings;
        M.boot(prog);
      } catch (e) { return fail(e); }
      if (!ac && (window.AudioContext || window.webkitAudioContext) && parts.some(function (c) { return c.t === "buzzer"; })) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
      sim.state = "run"; slowAcc = 0; last = 0;
      varsBox.hidden = !M.prog.watch.length; panels();
      buttons(); notes(); kick();
    };
    sim.stop = function (quiet) {
      if (sim.state === "idle" && !quiet) return;
      sim.state = "idle";
      if (M) { parts.forEach(function (c) { sim.sound(c, 0); }); if (!quiet) { M.reset(); paint(0); setMark(0, ""); } }
      buttons();
    };
    function kick() { if (!raf && sim.state === "run") raf = requestAnimationFrame(frame); }
    function frame(now) {
      raf = 0;
      if (!el.isConnected) { sim.stop(true); if (ac) ac.close(); return; }
      if (sim.state !== "run" || !seen || document.hidden) { last = 0; return; }
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      try {
        if (slow.checked) {                     // one statement about three times a second; a delay still lasts as long as it says
          M.target += dt * 1e6; slowAcc += dt;
          if (slowAcc >= 0.3 && M.t <= M.target) { slowAcc = 0; M.t = M.target; M.lim = -1; if (M.main.next().done) M.halt = true; }
        } else M.advance(dt * 1e6);
      } catch (e) { return fail(e); }
      paint(dt);
      if (M.halt) return sim.stop(true);
      kick();
    }
    function paint(dt) {
      M.frame();
      for (var i = 0; i < parts.length; i++) { var k = KIND[parts[i].t]; if (k.paint) k.paint(parts[i], q[i], M, dt, sim); }
      var b = sim.board, live = sim.state !== "idle";
      b.ledON.setAttribute("fill", "#32d74b");
      b.ledL.setAttribute("fill", live && M.mode[13] === 1 && M.level[13] > 0.02 ? "#ffb340" : "#27434a");
      b.ledTX.setAttribute("fill", live && M.t - M.txAt < 60000 ? "#ffb340" : "#27434a");
      b.ledRX.setAttribute("fill", live && M.now() - M.rxAt < 60000 ? "#ffb340" : "#27434a");
      if (M.out) { text = (text + M.out).slice(-12000); M.out = ""; out.textContent = text; out.scrollTop = out.scrollHeight; if (plot) drawPlot(); }
      if (live) { notes(); setMark(sim.state === "pause" || slow.checked ? M.line : 0, "now"); }
      var t = Date.now();
      if (live && !varsBox.hidden && (t - varsAt > 180 || sim.state === "pause")) { varsAt = t; showVars(); }
    }
    function fmt(v, type) {
      if (Array.isArray(v)) return "{ " + v.slice(0, 10).map(function (x) { return fmt(x, type && type.a); }).join(", ") + (v.length > 10 ? ", …" : "") + " }";
      if (v && typeof v === "object") return "{ " + Object.keys(v).map(function (k) { return k + ": " + fmt(v[k]); }).join(", ") + " }";
      if (typeof v === "string") return '"' + v + '"';
      if (type === "bool") return v ? "true" : "false";
      if (type === "char") return "'" + String.fromCharCode(v) + "' (" + v + ")";
      return type === "float" ? String(Math.round(v * 1000) / 1000) : String(v);
    }
    function showVars() {
      var html = "";
      M.peek().forEach(function (w) { html += "<tr><th>" + esc(w.name) + "</th><td>" + esc(fmt(w.value, w.type)) + "</td></tr>"; });
      if (html !== sim.varsHtml) { sim.varsHtml = html; varsBody.innerHTML = html; }
    }
    function drawPlot() {
      var rows = text.split("\n").slice(-140).map(function (l) { return (l.match(/-?\d+(?:\.\d+)?/g) || []).map(Number); }).filter(function (r) { return r.length; });
      var dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = 150, g = cv.getContext("2d"), lo = Infinity, hi = -Infinity, n = 0;
      cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      rows.forEach(function (r) { n = Math.max(n, r.length); r.forEach(function (v) { lo = Math.min(lo, v); hi = Math.max(hi, v); }); });
      if (!rows.length) return;
      if (hi === lo) { hi += 1; lo -= 1; }
      g.font = "11px ui-monospace, Menlo, Consolas, monospace"; g.fillStyle = "#7f8fa0"; g.fillText(String(Math.round(hi * 100) / 100), 4, 12); g.fillText(String(Math.round(lo * 100) / 100), 4, h - 4);
      for (var s = 0; s < Math.min(n, 4); s++) {
        g.strokeStyle = ["#fe8b3c", "#4aa3ff", "#5fd38d", "#c78bff"][s]; g.lineWidth = 1.6; g.beginPath();
        rows.forEach(function (r, i) { if (r[s] === undefined) return; var x = 44 + i * (w - 52) / Math.max(1, rows.length - 1), y = h - 8 - (r[s] - lo) / (hi - lo) * (h - 20); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
        g.stroke();
      }
    }

    runB.addEventListener("click", function () { if (sim.state === "idle") sim.run(); else sim.stop(); });
    pauseB.addEventListener("click", function () { if (sim.state === "run") { sim.state = "pause"; parts.forEach(function (c) { sim.sound(c, 0); }); paint(0); } else if (sim.state === "pause") { sim.state = "run"; last = 0; M.target = Math.max(M.target, M.t); kick(); } buttons(); });
    stepB.addEventListener("click", function () { if (sim.state === "pause") sim.guard(function () { M.step(); paint(0); }); });
    $(".sim-reset").addEventListener("click", function () { sim.stop(); ta.value = original; refresh(); try { if (sim.key) localStorage.removeItem("le-sim:" + sim.key); } catch (e) {} say(""); setMark(0, ""); });
    $(".sim-mute").addEventListener("click", function () { muted = !muted; this.setAttribute("aria-pressed", muted); this.textContent = muted ? L("Audio spento", "Sound off") : L("Audio", "Sound"); });
    $(".sim-clear").addEventListener("click", function () { text = ""; out.textContent = ""; if (plot) drawPlot(); });
    $(".sim-plot").addEventListener("change", function () { plot = this.checked; cv.hidden = !plot; out.hidden = plot; if (plot) drawPlot(); });
    $(".sim-send").addEventListener("submit", function (e) { e.preventDefault(); var inp = this.querySelector("input"); if (sim.state !== "idle") M.send(inp.value + "\n"); inp.value = ""; });
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) kick(); }).observe(el);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) kick(); });

    sim.setCircuit(circuit);
    $(".sim-mute").hidden = !circuit.some(function (c) { return c.t === "buzzer"; });
    sim.setCode(saved || code);
    buttons();
  }

  // ---------------------------------------------------------------- putting simulators on the page
  // <div class="lm-sim" data-circuit="led9"> right after a block of code: the block becomes the editor
  window.LE_sim = function (el) {
    if (el.dataset.ready) return;
    el.dataset.ready = "1";
    EN = document.documentElement.lang === "en";
    var before = el.previousElementSibling, pre = before && before.classList.contains("codehilite") ? before.querySelector("pre") : null, code = pre ? pre.textContent.replace(/\n+$/, "") : "void setup() {\n}\n\nvoid loop() {\n}";
    if (pre) before.hidden = true;
    try { el.sim = new Sim(el, CIRCUITS[el.dataset.circuit] || [], code, el.dataset.key); }
    catch (e) { if (pre) before.hidden = false; el.hidden = true; if (window.console) console.error(e); }
  };

  // the laboratory: any example, any part on any pin
  window.LE_lab = function (el, examples) {
    EN = document.documentElement.lang === "en";
    var lang = EN ? "en" : "it", custom = [], sim, pick, i;
    try { custom = JSON.parse(localStorage.getItem("le-lab-parts") || "[]"); } catch (e) {}
    el.innerHTML = '<div class="lab-top"><label>' + L("Esempio", "Example") + ' <select class="lab-ex"></select></label></div><div class="lab-parts"></div><div class="lm-sim"></div>';
    pick = el.querySelector(".lab-ex");
    var html = '<option value="">' + L("Circuito libero: scegli tu i componenti", "Free circuit: you choose the parts") + "</option>", group = "";
    examples.forEach(function (x, n) { if (x.sec[lang] !== group) { html += (group ? "</optgroup>" : "") + '<optgroup label="' + esc(x.sec[lang]) + '">'; group = x.sec[lang]; } html += '<option value="' + n + '">' + esc(x.title[lang]) + "</option>"; });
    pick.innerHTML = html + (group ? "</optgroup>" : "");
    var box = el.querySelector(".lab-parts"), blank = "void setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);\n  delay(500);\n  digitalWrite(LED_BUILTIN, LOW);\n  delay(500);\n}";
    sim = new Sim(el.querySelector(".lm-sim"), custom, blank, "lab");
    function digital() { var o = ""; for (var p = 2; p <= 13; p++) o += '<option value="' + p + '">' + (PWM[p] ? "~" : "") + p + "</option>"; return o; }
    function analog() { var o = ""; for (var p = 0; p < 6; p++) o += '<option value="A' + p + '">A' + p + "</option>"; return o; }
    function describe(c) { var k = KIND[c.t]; return L(k.name[0], k.name[1]) + (k.pins.length ? " · " + k.pins.map(function (f) { return pinLabel(c[f]); }).join(", ") : " · I2C"); }
    function parts() {
      var s = '<div class="lab-list">' + (custom.length ? "" : "<span>" + L("Sulla scheda non c'è ancora niente: aggiungi un componente.", "There is nothing on the board yet: add a part.") + "</span>");
      custom.forEach(function (c, n) { s += '<span class="lab-chip">' + esc(describe(c)) + ' <button type="button" data-n="' + n + '" aria-label="' + L("Togli ", "Remove ") + esc(describe(c)) + '">×</button></span>'; });
      s += '</div><form class="lab-add"><select class="lab-kind" aria-label="' + L("Componente da aggiungere", "Part to add") + '">' + Object.keys(KIND).map(function (t) { return '<option value="' + t + '">' + esc(L(KIND[t].name[0], KIND[t].name[1])) + "</option>"; }).join("") + '</select><span class="lab-pins"></span><button type="submit" class="lm-btn">' + L("Aggiungi", "Add") + "</button></form>";
      box.innerHTML = s;
      box.hidden = pick.value !== "";
      pins();
    }
    function pins() {
      var k = KIND[box.querySelector(".lab-kind").value], used = {}, free = [];
      custom.forEach(function (c) { KIND[c.t].pins.forEach(function (f) { used[pinLabel(c[f])] = 1; }); });
      box.querySelector(".lab-pins").innerHTML = k.pins.map(function (f) { return '<label>' + (k.pins.length > 1 ? f.toUpperCase() + " " : "pin ") + '<select data-f="' + f + '">' + (k.row ? analog() : digital()) + "</select></label>"; }).join("") || "<span>I2C (SDA, SCL)</span>";
      [].forEach.call(box.querySelectorAll(".lab-pins select"), function (sel) { for (var o = 0; o < sel.options.length; o++) if (!used[sel.options[o].value] && free.indexOf(sel.options[o].value) < 0) { sel.value = sel.options[o].value; free.push(sel.value); break; } });
    }
    function save() { try { localStorage.setItem("le-lab-parts", JSON.stringify(custom)); } catch (e) {} }
    box.addEventListener("change", function (e) { if (e.target.classList.contains("lab-kind")) pins(); });
    box.addEventListener("click", function (e) { var n = e.target.dataset && e.target.dataset.n; if (n !== undefined) { custom.splice(+n, 1); save(); sim.setCircuit(custom); parts(); } });
    box.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = box.querySelector(".lab-kind").value, k = KIND[t], c = { t: t }, o;
      for (o in k.opt || {}) c[o] = k.opt[o];
      [].forEach.call(box.querySelectorAll(".lab-pins select"), function (sel) { c[sel.dataset.f] = isNaN(+sel.value) ? sel.value : +sel.value; });
      if (k.i2c && custom.some(function (x) { return x.t === t; })) return;
      custom.push(c); save(); sim.setCircuit(custom); parts();
    });
    pick.addEventListener("change", function () {
      var x = examples[+pick.value];
      sim.key = pick.value === "" ? "lab" : null;
      if (pick.value === "") { sim.setCircuit(custom); var mine = null; try { mine = localStorage.getItem("le-sim:lab"); } catch (e) {} sim.setCode(mine || blank, blank); }
      else { sim.setCircuit(CIRCUITS[x.circuit] || []); sim.setCode(x.code[lang], x.code[lang]); }
      el.querySelector(".sim-mute").hidden = !sim.M.parts.some(function (c) { return c.t === "buzzer"; });
      parts();
    });
    parts();
    el.lab = sim;
  };
  window.LE_simkit = { KIND: KIND, CIRCUITS: CIRCUITS, pinAt: pinAt, boardSvg: boardSvg, TOP: TOP, BOT: BOT };
})();
