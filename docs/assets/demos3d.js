/* learnelectronics: the 3D demos. They use the kit of demos.js and the renderer of scene3d.js.
   Lengths in the scenes are decimetres: a robot 2.5 units tall is 25 cm tall. */
(function () {
  "use strict";
  var X = window.LE_demos, D = X.D, L = X.L, num = X.num, clamp = X.clamp;
  var before = Object.keys(D), live = [];
  var K = "#dfe6ee", O = "#fe8b3c", DIM = "#7f8fa0", GREEN = "#6fd08c", BLUE = "#7cc4f8", RED = "#ff6b5e";
  var MONO = "ui-monospace, Menlo, Consolas, monospace", RAD = Math.PI / 180, TAU = 2 * Math.PI;
  var TYRE = "#15181c", YELLOW = "#f2c230", STEEL = "#aeb7c2", BRASS = "#c9a24a", PCB = "#1f5fa8", BLACK = "#12161b";

  // ---------------------------------------------------------------- the stage
  // A WebGL canvas with a 2D layer over it. Returns null, after leaving a message, where WebGL 2 is missing.
  function stage3d(h, opt) {
    for (var i = live.length - 1; i >= 0; i--) if (!live[i].el.isConnected) { live[i].S.dispose(); live.splice(i, 1); }
    var box = document.createElement("div"), cv = document.createElement("canvas"), hc = document.createElement("canvas");
    box.className = "lm-3d"; cv.className = "lm-grab"; hc.className = "lm-hud";
    cv.tabIndex = 0; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", opt.label);
    hc.setAttribute("aria-hidden", "true");
    box.appendChild(cv); box.appendChild(hc); h.stage.appendChild(box);
    var S = window.LE_scene ? window.LE_scene(cv, opt) : null;
    if (!S) {
      h.stage.innerHTML = '<p class="lm-nogl">' + L("Questa demo ha bisogno di WebGL 2, che questo browser non offre.", "This demo needs WebGL 2, which this browser does not offer.") + "</p>";
      return null;
    }
    live.push({ el: h.el, S: S });
    var g = hc.getContext("2d"), view = { S: S, hud: null, time: 0 };
    function paint() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2), w = box.clientWidth, hh = box.clientHeight;
      if (hc.width !== Math.round(w * dpr) || hc.height !== Math.round(hh * dpr)) { hc.width = Math.round(w * dpr); hc.height = Math.round(hh * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, hh);
      if (view.hud) view.hud(g, w, hh);
    }
    // step(dt, time) runs every frame while the demo is on screen; with reduced motion it waits for a click
    view.run = function (step) {
      var seen = true, queued = false, last = 0, paused = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
      function frame(t) {
        queued = false;
        if (!h.el.isConnected) { S.dispose(); document.removeEventListener("visibilitychange", wake); return; }
        if (!seen || document.hidden) return;
        var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
        last = t;
        if (!paused) { view.time += dt; step(dt, view.time); }
        S.render(); paint();
        if (!paused) kick();
      }
      function kick() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
      function wake() { last = 0; kick(); }
      if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }).observe(box);
      document.addEventListener("visibilitychange", wake);
      window.addEventListener("resize", kick);
      cv.addEventListener("pointermove", kick); cv.addEventListener("keydown", kick);
      if (paused) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "lm-btn lm-play"; b.textContent = L("▶ Avvia la simulazione", "▶ Start the simulation");
        b.addEventListener("click", function () { paused = false; b.remove(); wake(); });
        box.appendChild(b);
        step(0, 0);
      }
      kick();
    };
    return view;
  }

  // ---------------------------------------------------------------- drawing on the 2D layer
  function label(g, text, x, y, color, align, size) {
    g.font = (size || 12) + "px " + MONO; g.textAlign = align || "left";
    g.lineWidth = 3; g.lineJoin = "round"; g.strokeStyle = "rgba(14,19,24,.85)"; g.strokeText(text, x, y);
    g.fillStyle = color || K; g.fillText(text, x, y);
  }
  function panel(g, x, y, w, hh) {
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, hh, 6); else g.rect(x, y, w, hh);
    g.fillStyle = "rgba(14,19,24,.74)"; g.fill();
    g.lineWidth = 1; g.strokeStyle = "rgba(127,143,160,.3)"; g.stroke();
  }
  function Trace(n) { this.v = new Float32Array(n); this.i = 0; this.n = 0; }
  Trace.prototype.push = function (x) { this.v[this.i] = x; this.i = (this.i + 1) % this.v.length; if (this.n < this.v.length) this.n++; };
  Trace.prototype.clear = function () { this.n = 0; this.i = 0; };
  Trace.prototype.rms = function (count) {
    var n = Math.min(count, this.n), sum = 0, len = this.v.length;
    for (var j = 1; j <= n; j++) { var v = this.v[(this.i - j + len) % len]; sum += v * v; }
    return n ? Math.sqrt(sum / n) : 0;
  };
  // a strip chart: list of { trace, color, range, text }, the newest sample on the right
  function chart(g, x, y, w, hh, list) {
    panel(g, x, y, w, hh);
    var top = y + 10 + 15 * list.length, bottom = y + hh - 8, mid = (top + bottom) / 2;
    g.strokeStyle = "rgba(127,143,160,.4)"; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x + 8, mid); g.lineTo(x + w - 8, mid); g.stroke();
    list.forEach(function (it, k) {
      var t = it.trace, n = t.v.length;
      g.strokeStyle = it.color; g.lineWidth = 1.5; g.lineJoin = "round";
      g.beginPath();
      for (var j = 0; j < t.n; j++) {
        var px = x + w - 8 - (t.n - 1 - j) * (w - 16) / (n - 1), py = mid - clamp(t.v[(t.i - t.n + j + n) % n] / it.range, -1, 1) * (bottom - top) / 2;
        if (j) g.lineTo(px, py); else g.moveTo(px, py);
      }
      g.stroke();
      g.font = "12px " + MONO; g.textAlign = "left"; g.fillStyle = it.color; g.fillText(it.text, x + 10, y + 19 + 15 * k);
    });
  }
  function fix(x, d) { return X.dec((+x).toFixed(d == null ? 1 : d)); }           // a fixed number of decimals
  function signed(x, d) { var t = fix(Math.abs(x), d); return (x < 0 && /[1-9]/.test(t) ? "−" : "+") + t; }
  function setSliders(h, values) {
    var inputs = h.el.querySelectorAll('.lm-controls input[type="range"]');
    values.forEach(function (v, i) { if (v == null || !inputs[i]) return; inputs[i].value = v; inputs[i].dispatchEvent(new Event("input")); });
  }
  function gauss() { return Math.sqrt(-2 * Math.log(Math.random() + 1e-12)) * Math.cos(TAU * Math.random()); }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  // ---------------------------------------------------------------- parts shared by the models
  var GHOST = null;                             // while set, parts are built as a translucent copy in this colour
  function part(parent, geo, color, pos, o) {
    o = o || {}; o.geo = geo; o.color = color; o.pos = pos || [0, 0, 0];
    if (GHOST) { o.color = GHOST; o.alpha = 0.3; o.shadow = false; delete o.glow; }
    return parent.add(o);
  }
  function circle(r, n) { var p = []; for (var i = 0; i < n; i++) p.push([r * Math.cos(TAU * i / n), r * Math.sin(TAU * i / n)]); return p; }
  function wheel(S, parent, r, w, pos) {        // the axle runs along Z; spin it with rot[2]
    var g = parent.add({ pos: pos }), q = [Math.PI / 2, 0, 0];
    part(g, S.cyl(r, w, 36, w * 0.3), TYRE, null, { rot: q, spec: 0.08, shine: 10 });
    part(g, S.cyl(r * 0.7, w + 0.03, 28, 0.02), YELLOW, null, { rot: q, spec: 0.25 });
    for (var i = 0; i < 5; i++) part(g, S.cyl(r * 0.13, w + 0.05, 12, 0.004), TYRE, [Math.cos(TAU * i / 5) * r * 0.42, Math.sin(TAU * i / 5) * r * 0.42, 0], { rot: q, shadow: false });
    part(g, S.cyl(r * 0.13, w + 0.09, 14, 0.01), STEEL, null, { rot: q, spec: 0.7, shine: 70 });
    return g;
  }
  function board(S, parent, w, d, pos, color) { // a little circuit board with something soldered on it
    var b = part(parent, S.box(w, 0.03, d, 0.008), color || PCB, pos, { spec: 0.35, shine: 50 });
    part(b, S.box(w * 0.3, 0.05, d * 0.3, 0.008), BLACK, [w * 0.08, 0.04, 0], { spec: 0.5, shine: 60 });
    part(b, S.box(w * 0.08, 0.09, d * 0.8, 0.006), BLACK, [-w * 0.4, 0.06, 0]);
    return b;
  }

  // ================================================================ balance: a PID keeps a two-wheeled robot upright
  function balancer(S) {
    var R = 0.42, root = S.add({}), body = root.add({ pos: [0, R, 0] });
    var wl = wheel(S, root, R, 0.26, [0, R, 0.79]), wr = wheel(S, root, R, 0.26, [0, R, -0.79]);
    [-1, 1].forEach(function (k) {
      part(body, S.box(0.64, 0.22, 0.2, 0.03), YELLOW, [0.14, 0, k * 0.5], { spec: 0.15 });
      part(body, S.cyl(0.1, 0.3, 18, 0.02), "#c8cdd3", [0.56, 0, k * 0.5], { rot: [0, 0, Math.PI / 2], spec: 0.7, shine: 70 });
    });
    [0.17, 0.88, 1.6].forEach(function (y) { part(body, S.box(0.76, 0.045, 1.26, 0.015), "#232a33", [0, y, 0], { spec: 0.5, shine: 80 }); });
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { part(body, S.cyl(0.032, 1.44, 10, 0), BRASS, [a * 0.31, 0.885, b * 0.55], { spec: 0.8, shine: 90 }); }); });
    part(body, S.box(0.5, 0.03, 0.56, 0.008), "#b3261e", [0, 0.21, 0], { spec: 0.35 });          // motor driver
    part(body, S.box(0.24, 0.22, 0.24, 0.02), BLACK, [0.06, 0.33, 0], { spec: 0.4 });
    part(body, S.box(0.1, 0.11, 0.34, 0.01), "#2f6fd6", [-0.18, 0.28, 0]);
    board(S, body, 0.58, 0.74, [0, 0.92, 0.12]);                                                // controller
    part(body, S.box(0.17, 0.11, 0.17, 0.02), "#c8cdd3", [0.2, 0.99, -0.12], { spec: 0.7, shine: 70 });
    board(S, body, 0.24, 0.2, [0.05, 0.92, -0.45], "#6b3fa0");                                  // the IMU
    part(body, S.box(0.64, 0.34, 1.02, 0.05), "#2b3644", [0, 1.795, 0], { spec: 0.3 });          // battery
    part(body, S.box(0.65, 0.1, 1.03, 0.01), O, [0, 1.795, 0], { spec: 0.2 });
    part(body, S.box(0.05, 0.48, 0.92, 0.02), BLACK, [0.39, 1.25, 0], { spec: 0.7, shine: 90 });  // the face
    var eyes = [-1, 1].map(function (k) { return part(body, S.box(0.02, 0.18, 0.16, 0.008), "#0b0e11", [0.42, 1.27, k * 0.21], { shadow: false }); });
    return { root: root, body: body, wl: wl, wr: wr, eyes: eyes, R: R };
  }

  D.balance = function (h) {
    var hero = !!h.el.closest(".hero");          // on the home page it starts already tuned
    var view = stage3d(h, { label: L("Un robot su due ruote che cerca di restare in equilibrio", "A two-wheeled robot trying to keep its balance"), fog: [14, 40], pool: 11 });
    if (!view) {
      if (hero) { h.el.dataset.demo = "ohm"; delete h.el.dataset.ready; window.LE_demo(h.el); }
      return;
    }
    var S = view.S, bot = balancer(S), cam = S.camera;
    cam.target = [0, 1.2, 0]; cam.dist = 7.4; cam.az = 0.62; cam.el = 0.2;
    var ring = S.add({ geo: S.strip(circle(0.95, 56), 0.07, 0.012, true), mode: "flat", color: O, alpha: 0.7, double: true, shadow: false });
    var arrow = S.add({});
    arrow.add({ geo: S.box(0.9, 0.1, 0.1, 0.03), color: O, pos: [0.45, 0, 0], glow: O, glowPower: 0.5, shadow: false });
    arrow.add({ geo: S.cone(0.2, 0.4, 20), color: O, pos: [0.9, 0, 0], rot: [0, 0, -Math.PI / 2], glow: O, glowPower: 0.5, shadow: false });
    arrow.visible = false;

    // the robot, in metres and kilograms: body 0.9 kg with its centre 11.5 cm above the axle, wheels of 42 mm radius
    var P = { M: 0.9, m: 0.12, r: 0.042, l: 0.115, Ib: 0.0055, g: 9.81, stall: 0.5, w0: 34, br: 1, Tm: 0.012, Tf: 0.02, top: 0.2 };
    P.A = P.M + 1.5 * P.m; P.B = P.M * P.l; P.C = P.Ib + P.M * P.l * P.l; P.G = P.M * P.g * P.l;
    var s = { x: 0, v: 0, th: 0, om: 0, meas: 0, I: 0, tau: 0, n: 0, u: 0, next: 0, push: 0, pushT: 0 };
    var mode = "rise", clock = 0, from = 0, to = 4 * RAD, side = 1, home = 0, upright = 0, best = 0, jit = 0, acc = 0, tick = 0, msg = "", shown = 0, pushDir = 1;
    var tilt = new Trace(400), drive = new Trace(400);

    h.slider("kp", "Kp", 0, 30, 0.5, hero ? 10 : 3);
    h.slider("ki", "Ki", 0, 150, 1, hero ? 60 : 0);
    h.slider("kd", "Kd", 0, 3, 0.05, hero ? 0.4 : 0);
    if (!hero) h.check("outer", L("Secondo anello: torna al punto di partenza", "Second loop: go back to the start"), false);
    h.button(L("Dagli una spinta", "Give it a push"), function () {
      if (mode !== "run") return;
      pushDir = Math.random() < 0.5 ? -1 : 1;
      s.push = pushDir * 0.35 / 0.08; s.pushT = 0.08; shown = 0.4;
    });
    if (!hero) h.button(L("Mostra una soluzione", "Show a solution"), function () { setSliders(h, [10, 60, 0.4]); });
    h.caption(hero ? L("Questo robot resta in piedi perché un PID corregge i motori 200 volte al secondo. Cambia i valori o dagli una spinta: il capitolo sul controllo PID spiega che cosa fa ogni numero.",
      "This robot stays up because a PID corrects the motors 200 times a second. Change the values or give it a push: the chapter on PID control explains what each number does.") : L("Il PID legge l'inclinazione 200 volte al secondo e comanda i motori. Alza Kp finché il robot prova a reggersi, aggiungi Kd per fermare il dondolio, poi Ki perché smetta di scappare. Trascina per girare la vista.",
      "The PID reads the tilt 200 times a second and drives the motors. Raise Kp until the robot tries to hold itself up, add Kd to stop the rocking, then Ki so that it stops running away. Drag to look around."));

    function say(t) { if (t !== msg) { msg = t; h.readout(t); } }
    say(L("Via: il robot prova a restare in piedi.", "Go: the robot tries to stay up."));
    function control() {                        // one period of the firmware: 5 ms
      var st = h.state, ref = st.outer ? clamp(-(6 * (s.x - home) + 6 * s.v), -6, 6) : 0;
      var e = s.meas / RAD - ref, gyro = (s.om + gauss() * 0.006) / RAD, out = s.next;
      if (mode === "run") {
        var raw = st.kp * e + s.I + st.kd * gyro;
        if (Math.abs(raw) < 100 || raw * e < 0) s.I = clamp(s.I + st.ki * e * 0.005, -100, 100);   // the integral stops growing while the motors are flat out
        s.next = clamp((st.kp * e + s.I + st.kd * gyro) / 100, -1, 1);
        jit += (Math.abs(s.next - out) - jit) * 0.01;
      } else { s.next = 0; out = 0; }
      s.u = out;
    }
    function physics(hh) {                      // 1 ms of a pendulum on wheels pushed by a DC motor
      var on = mode === "run", wrel = s.v / P.r - s.om, F = s.pushT > 0 ? s.push : 0;
      s.pushT -= hh;
      s.tau += ((on ? P.stall * (s.u - wrel / P.w0) : 0) - s.tau) * hh / P.Tm;
      s.n += (-s.n / 0.15 + gauss() * 0.012 / Math.sqrt(hh)) * hh;
      var c = Math.cos(s.th), sn = Math.sin(s.th);
      var b1 = s.tau / P.r + P.B * sn * s.om * s.om - P.br * s.v + F, b2 = P.G * sn - s.tau + s.n + F * P.top * c, det = P.A * P.C - P.B * c * P.B * c;
      s.v += (b1 * P.C - P.B * c * b2) / det * hh; s.x += s.v * hh;
      s.om += (P.A * b2 - P.B * c * b1) / det * hh; s.th += s.om * hh;
      if (Math.abs(s.th) > 1.5) { s.th = 1.5 * (s.th < 0 ? -1 : 1); s.om = Math.abs(s.om) > 1.5 ? -0.22 * s.om : 0; s.v *= 0.97; }
      s.meas += (s.th - s.meas) * hh / P.Tf;
    }

    view.run(function (dt) {
      clock += dt;
      if (mode === "rise") {                    // an invisible hand puts it back on its wheels
        s.th = from + (to - from) * ease(clock / 0.5); s.om = 0; s.v = 0; s.meas = s.th;
        if (clock >= 0.5) { mode = "run"; upright = 0; home = s.x; s.I = 0; s.tau = 0; s.next = 0; jit = 0; }
      } else {
        acc += dt;
        for (var k = 0; acc >= 0.005 && k < 12; k++, acc -= 0.005) {
          control();
          for (var i = 0; i < 5; i++) physics(0.001);
          if (++tick % 3 === 0) { tilt.push(s.th / RAD); drive.push(s.u * 100); }
          if (mode === "run") {
            upright += 0.005;
            if (Math.abs(s.th) > 0.8) {
              mode = "down"; clock = 0;
              say(L("Caduto dopo " + num(upright, 2) + " s. Si rialza da solo: cambia i valori e riprova.", "Fell after " + num(upright, 2) + " s. It gets back up on its own: change the values and try again."));
            }
          }
        }
        if (acc > 0.06) acc = 0;
        if (mode === "run") {
          best = Math.max(best, upright);
          if (upright > 2.5) {
            if (jit > 0.05) say(L("Sta in piedi, ma i motori vibrano: Kd è troppo alto.", "It stays up, but the motors buzz: Kd is too high."));
            else if (tilt.rms(100) > 2.5) say(L("Sta in piedi, ma dondola.", "It stays up, but it rocks."));
            else if (upright > 5 && Math.abs(s.v) < 0.25) say(L("In equilibrio. Prova a dargli una spinta.", "Balanced. Try giving it a push."));
            else say(L("Per ora regge.", "Holding so far."));
          }
        } else if (clock > 1.2) { mode = "rise"; clock = 0; from = s.th; side = -side; to = side * 4 * RAD; }
      }
      // the picture
      var x = s.x * 10, hot = mode === "down" ? RED : Math.abs(s.th) > 12 * RAD ? O : BLUE;
      bot.root.pos[0] = x; bot.body.rot[2] = -s.th; bot.wl.rot[2] = bot.wr.rot[2] = -s.x / P.r;
      bot.eyes.forEach(function (e) { e.glow(hot, mode === "down" ? 0.5 : 1.7); });
      ring.pos[0] = home * 10;
      cam.target[0] += (x - cam.target[0]) * (1 - Math.exp(-dt * 3.5));
      cam.dist = S.canvas.clientWidth < S.canvas.clientHeight * 1.2 ? 5.8 : 7.4;      // closer on a square stage: the robot is tall and narrow
      shown -= dt;
      arrow.visible = shown > 0;
      arrow.rot[1] = pushDir > 0 ? 0 : Math.PI;
      arrow.pos = [x - pushDir * (2.1 - 0.6 * ease(1 - shown / 0.4)), 0.42 + 2.0 * Math.cos(s.th), 0];
    });

    view.hud = function (g, w, hh) {
      var cw = Math.min(250, w * 0.5);
      chart(g, 10, 10, cw, 104, [
        { trace: tilt, color: O, range: 25, text: L("inclinazione ", "tilt ") + signed(s.th / RAD, 1) + "°" },
        { trace: drive, color: BLUE, range: 100, text: L("motori ", "motors ") + signed(s.u * 100, 0) + "%" }]);
      label(g, mode === "run" ? fix(upright, 1) + " s" : "—", w - 12, 32, mode === "run" ? K : RED, "right", 22);
      label(g, L("in piedi", "upright"), w - 12, 50, DIM, "right");
      if (best > 0) label(g, L("record ", "best ") + fix(best, 1) + " s", w - 12, 67, DIM, "right");
      if (Math.abs(s.x - home) > 0.15) label(g, fix(Math.abs(s.x - home), 2) + L(" m dalla partenza", " m from the start"), w - 12, hh - 12, DIM, "right");
    };
  };

  // a small robot with two driven wheels and a caster: x forward, right wheel on +z. The pose is (X, Y, ψ) on the floor plan, with Y = −z.
  function rover(S, o) {
    o = o || {};
    GHOST = o.ghost || null;
    var R = 0.33, root = S.add({});
    var right = wheel(S, root, R, 0.26, [0, R, 0.7]), left = wheel(S, root, R, 0.26, [0, R, -0.7]);
    [-1, 1].forEach(function (k) { part(root, S.box(0.62, 0.2, 0.19, 0.03), YELLOW, [0.12, R, k * 0.42], { spec: 0.15 }); });
    part(root, S.box(1.7, 0.05, 1.08, 0.02), o.plate || "#e8edf2", [0.35, R + 0.14, 0], { spec: 0.4, shine: 60 });
    part(root, S.sphere(0.11, 16), STEEL, [1.0, 0.11, 0], { spec: 0.8, shine: 80 });
    part(root, S.cyl(0.13, 0.26, 14, 0.01), BLACK, [1.0, 0.32, 0]);
    part(root, S.box(0.62, 0.2, 0.62, 0.04), "#2b3644", [-0.12, R + 0.265, 0], { spec: 0.3 });
    part(root, S.box(0.63, 0.06, 0.63, 0.01), o.plate === O ? "#e8edf2" : O, [-0.12, R + 0.265, 0]);
    board(S, root, 0.62, 0.56, [0.66, R + 0.18, 0]);
    var leds = [];
    if (o.sensors) {                            // a bar of five reflectance sensors, close to the floor
      part(root, S.box(0.04, 0.38, 0.3, 0.01), BLACK, [1.2, 0.28, 0]);
      part(root, S.box(0.16, 0.03, 0.86, 0.008), BLACK, [1.28, 0.1, 0]);
      for (var i = 0; i < 5; i++) leds.push(part(root, S.box(0.07, 0.02, 0.07, 0.004), "#3a1210", [1.28, 0.125, (i - 2) * 0.15], { shadow: false }));
    }
    if (o.sonar) {                              // an ultrasonic sensor: a board standing at the front, with its two cans
      part(root, S.box(0.05, 0.44, 0.96, 0.01), PCB, [1.17, R + 0.42, 0], { spec: 0.35 });
      [-1, 1].forEach(function (k) { part(root, S.cyl(0.17, 0.16, 22, 0.015), "#c8cdd3", [1.27, R + 0.42, k * 0.25], { rot: [0, 0, Math.PI / 2], spec: 0.7, shine: 70 }); });
    }
    GHOST = null;
    return { root: root, left: left, right: right, leds: leds, R: R, W: 1.4, turn: [0, 0] };
  }
  function place(bot, X, Y, psi, dl, dr) {      // put the rover at a pose and roll its wheels by the distances travelled
    bot.root.pos[0] = X; bot.root.pos[2] = -Y; bot.root.rot[1] = psi;
    bot.turn[0] += (dl || 0) / bot.R; bot.turn[1] += (dr || 0) / bot.R;
    bot.left.rot[2] = -bot.turn[0]; bot.right.rot[2] = -bot.turn[1];
  }
  function quad(x0, z0, x1, z1, y) { return [[x0, y, z0, 0, 1, 0, x1, y, z0, 0, 1, 0, x1, y, z1, 0, 1, 0, x0, y, z1, 0, 1, 0], [0, 2, 1, 0, 3, 2]]; }

  // ================================================================ linefollow: five sensors and a PD keep a robot on a line
  function bspline(C, per) {                    // a closed, smooth curve that rounds the corners of its control points
    var pts = [], n = C.length;
    for (var i = 0; i < n; i++) {
      var a = C[i], b = C[(i + 1) % n], c = C[(i + 2) % n], d = C[(i + 3) % n];
      for (var k = 0; k < per; k++) {
        var t = k / per, t2 = t * t, t3 = t2 * t, w0 = (1 - 3 * t + 3 * t2 - t3) / 6, w1 = (4 - 6 * t2 + 3 * t3) / 6, w2 = (1 + 3 * t + 3 * t2 - 3 * t3) / 6, w3 = t3 / 6;
        pts.push([w0 * a[0] + w1 * b[0] + w2 * c[0] + w3 * d[0], w0 * a[1] + w1 * b[1] + w2 * c[1] + w3 * d[1]]);
      }
    }
    return pts;
  }
  var TRACK = [[-7.7, -4.3], [-2.4, -5.3], [2.9, -3.8], [8.2, -5.5], [10.1, -1.7], [6.7, 0.7], [2.9, 0.2], [3.1, 3.1], [7.9, 2.9], [7.4, 6.2], [1.2, 5.3], [-1.2, 1.2], [-3.8, 5.5], [-9.1, 4.8], [-6, 0.2], [-9.6, -1.9]];

  D.linefollow = function (h) {
    var view = stage3d(h, { label: L("Un robot che segue una linea nera su un circuito chiuso", "A robot following a black line around a closed circuit"), fog: [36, 90], pool: 32, shadowSize: 13, groundColor: "#1b232d" });
    if (!view) return;
    var S = view.S, cam = S.camera, pts = bspline(TRACK, 40), N = pts.length;
    cam.target = [0.3, 0, -0.2]; cam.dist = 23.5; cam.az = 0; cam.el = 0.95;
    var table = quad(-10.6, -7.3, 11.2, 6.5, 0.004);
    S.add({ geo: S.mesh(table[0], table[1]), color: "#aab4c0", spec: 0.08, shadow: false });
    S.add({ geo: S.strip(pts.map(function (p) { return [p[0], -p[1]]; }), 0.19, 0.008, true), color: TYRE, double: true, shadow: false, spec: 0.3, shine: 20 });
    S.add({ geo: S.box(0.06, 0.004, 0.9, 0), color: O, pos: [pts[0][0], 0.011, -pts[0][1]], rot: [0, Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]), 0], shadow: false });
    var bot = rover(S, { sensors: true, plate: O }), trail = S.trail(900, 0.05, O, 0.9, 0.014);
    var W = bot.W, A = 1.28, VMAX = 10, TM = 0.16, s, acc = 0, mode = "run", clock = 0, lap = 0, last = 0, best = 0, msg = "";
    var err = new Trace(500), cor = new Trace(500), rode = false;

    h.slider("speed", L("Velocità", "Speed"), 20, 100, 5, 40, function (v) { return v + "%"; });
    h.slider("kp", "Kp", 0, 60, 1, 10);
    h.slider("kd", "Kd", 0, 10, 0.5, 0);
    h.check("chase", L("Telecamera dietro al robot", "Camera behind the robot"), false);
    h.button(L("Mostra una soluzione", "Show a solution"), function () { setSliders(h, [100, 45, 7]); });
    h.caption(L("I cinque sensori dicono dove si trova la linea: quel numero è l'errore del regolatore. Con Kp basso il robot non riesce a chiudere le curve; con Kp alto e Kd a zero zigzaga. Poi alza la velocità e cerca il giro più veloce.",
      "The five sensors say where the line is: that number is the controller's error. With a low Kp the robot cannot make the bends; with a high Kp and no Kd it zigzags. Then raise the speed and go for the fastest lap."));

    function say(t) { if (t !== msg) { msg = t; h.readout(t); } }
    function reset() {
      s = { X: pts[0][0], Y: pts[0][1], psi: Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]), vl: 0, vr: 0, pos: 0, prev: 0, lost: 0, u: 0, seen: [0, 0, 0, 0, 0], corr: 0 };
      lap = 0; mode = "run"; trail.clear(); err.clear(); cor.clear();
    }
    function sense() {                          // where the line crosses the bar of sensors
      var cx = s.X + A * Math.cos(s.psi), cy = s.Y + A * Math.sin(s.psi), nx = -Math.sin(s.psi), ny = Math.cos(s.psi), hit = null, at = 0;
      for (var i = 0; i < N; i++) {
        var p = pts[i], q = pts[(i + 1) % N], dx = q[0] - p[0], dy = q[1] - p[1], den = nx * dy - ny * dx;
        if (Math.abs(den) < 1e-9) continue;
        var wx = p[0] - cx, wy = p[1] - cy, t = (wx * ny - wy * nx) / den, d = (wx * dy - wy * dx) / den;
        if (t >= 0 && t <= 1 && Math.abs(d) < 0.47 && (hit === null || Math.abs(d) < Math.abs(hit))) { hit = d; at = (i + t) / N; }
      }
      var sum = 0, tot = 0;
      for (var k = 0; k < 5; k++) {             // sensor k sits (k − 2) × 1.5 cm to the right of the centre
        var b = hit === null ? 0 : Math.max(0, 1 - Math.abs(-hit - (k - 2) * 0.15) / 0.16);
        s.seen[k] = b; sum += b * (k - 2); tot += b;
      }
      if (tot < 0.3) return false;              // line lost: keep the last position, as the sketch does
      s.pos = sum / tot;
      if (s.u > 0.85 && at < 0.15) { last = lap; best = best ? Math.min(best, lap) : lap; lap = 0; }
      s.u = at;
      return true;
    }
    function step(dt) {                         // one period of the firmware, 10 ms, then the motors and the motion
      var st = h.state;
      if (sense()) s.lost = 0; else s.lost += dt;
      s.corr = st.kp * s.pos + st.kd * (s.pos - s.prev) / dt;
      s.prev = s.pos;
      var l = clamp(st.speed + s.corr, -100, 100), r = clamp(st.speed - s.corr, -100, 100), dl = 0, dr = 0;
      for (var k = 0; k < 2; k++) {
        var hh = dt / 2;
        s.vl += (l / 100 * VMAX - s.vl) * hh / TM; s.vr += (r / 100 * VMAX - s.vr) * hh / TM;
        s.psi += (s.vr - s.vl) / W * hh;
        s.X += (s.vl + s.vr) / 2 * Math.cos(s.psi) * hh; s.Y += (s.vl + s.vr) / 2 * Math.sin(s.psi) * hh;
        dl += s.vl * hh; dr += s.vr * hh;
      }
      place(bot, s.X, s.Y, s.psi, dl, dr);
      lap += dt;
      err.push(s.pos); cor.push(clamp(s.corr, -100, 100));
    }
    reset();
    say(L("Primo giro in corso.", "First lap under way."));
    view.run(function (dt) {
      clock += dt;
      if (mode === "run") {
        acc += dt;
        for (var k = 0; acc >= 0.01 && k < 6; k++, acc -= 0.01) step(0.01);
        if (acc > 0.06) acc = 0;
        trail.push(s.X, -s.Y);
        if (s.lost > 1.2) { mode = "out"; clock = 0; say(L("Linea persa. Il robot riparte dal via: prova con più Kp o meno velocità.", "Line lost. The robot starts again: try more Kp or less speed.")); }
        else if (last && s.lost === 0) say(L("Giro completato in " + num(last, 3) + " s.", "Lap completed in " + num(last, 3) + " s."));
      } else if (clock > 1.1) reset();
      place(bot, s.X, s.Y, s.psi);
      bot.leds.forEach(function (led, k) { led.glow("#ff3b30", 0.15 + 2.6 * s.seen[k]); });
      // the camera: the whole table from above, or a ride behind the robot
      var ride = h.state.chase, e = 1 - Math.exp(-dt * 2.5), want = ride ? [s.X, 0.5, -s.Y, 7.5, 0.5] : [0.3, 0, -0.2, 23.5, 0.95];
      for (var i = 0; i < 3; i++) cam.target[i] += (want[i] - cam.target[i]) * e;
      cam.dist += (want[3] - cam.dist) * e;
      if (ride || rode) cam.el += (want[4] - cam.el) * e;
      if (ride) { var turn = Math.atan2(-Math.cos(s.psi), Math.sin(s.psi)) - cam.az; cam.az += Math.atan2(Math.sin(turn), Math.cos(turn)) * e; }
      else if (rode) { cam.az += Math.atan2(Math.sin(-cam.az), Math.cos(-cam.az)) * e; if (Math.abs(cam.el - 0.95) < 0.01) rode = false; }
      if (ride) rode = true;
    });
    view.hud = function (g, w, hh) {
      chart(g, 10, 10, Math.min(250, w * 0.5), 104, [
        { trace: err, color: O, range: 2.3, text: L("errore ", "error ") + signed(s.pos, 2) },
        { trace: cor, color: BLUE, range: 100, text: L("correzione ", "correction ") + signed(clamp(s.corr, -100, 100), 0) + "%" }]);
      label(g, fix(lap, 1) + " s", w - 12, 32, mode === "run" ? K : RED, "right", 22);
      label(g, L("questo giro", "this lap"), w - 12, 50, DIM, "right");
      if (last) label(g, L("ultimo ", "last ") + fix(last, 1) + " s", w - 12, 67, DIM, "right");
      if (best) label(g, L("migliore ", "best ") + fix(best, 1) + " s", w - 12, 84, GREEN, "right");
    };
  };

  // ================================================================ arm3d: inverse kinematics on a four-joint arm
  D.arm3d = function (h) {
    var view = stage3d(h, { label: L("Un braccio robotico con base rotante, spalla, gomito, polso e pinza", "A robot arm with a rotating base, shoulder, elbow, wrist and gripper"), fog: [18, 46], pool: 13 });
    if (!view) return;
    var S = view.S, cam = S.camera, HS = 1.05, L1 = 2.2, L2 = 2.0, L3 = 0.95, q = [Math.PI / 2, 0, 0], WHITE = "#e8edf2";
    cam.target = [1.1, 1.25, 0]; cam.dist = 9.2; cam.az = 0.55; cam.el = 0.4;
    S.add({ geo: S.cyl(0.95, 0.35, 44, 0.05), color: "#232a33", pos: [0, 0.175, 0], spec: 0.4 });
    S.add({ geo: S.cyl(0.97, 0.06, 44, 0.01), color: O, pos: [0, 0.08, 0] });
    var turret = S.add({ pos: [0, 0.35, 0] });
    part(turret, S.cyl(0.72, 0.12, 40, 0.03), STEEL, [0, 0.06, 0], { spec: 0.7, shine: 70 });
    [-1, 1].forEach(function (k) { part(turret, S.box(0.56, 0.78, 0.07, 0.03), "#232a33", [0, 0.46, k * 0.33], { spec: 0.4 }); });
    part(turret, S.box(0.4, 0.4, 0.52, 0.04), BLACK, [-0.02, 0.36, 0], { spec: 0.4 });
    var shoulder = turret.add({ pos: [0, HS - 0.35, 0] });
    part(shoulder, S.cyl(0.2, 0.82, 24, 0.03), O, null, { rot: q, spec: 0.3 });
    part(shoulder, S.box(L1, 0.26, 0.3, 0.09), WHITE, [L1 / 2, 0, 0], { spec: 0.35, shine: 50 });
    part(shoulder, S.box(0.5, 0.3, 0.4, 0.04), BLACK, [L1 - 0.5, 0, 0], { spec: 0.4 });
    var elbow = shoulder.add({ pos: [L1, 0, 0] });
    part(elbow, S.cyl(0.19, 0.56, 24, 0.03), O, null, { rot: q, spec: 0.3 });
    part(elbow, S.box(L2, 0.22, 0.24, 0.08), WHITE, [L2 / 2, 0, 0], { spec: 0.35, shine: 50 });
    var wrist = elbow.add({ pos: [L2, 0, 0] });
    part(wrist, S.cyl(0.15, 0.44, 20, 0.02), O, null, { rot: q, spec: 0.3 });
    part(wrist, S.box(0.42, 0.26, 0.3, 0.04), BLACK, [0.26, 0, 0], { spec: 0.4 });
    part(wrist, S.box(0.1, 0.22, 0.78, 0.03), "#232a33", [0.5, 0, 0], { spec: 0.4 });
    var fingers = [-1, 1].map(function (k) { return part(wrist, S.box(0.46, 0.2, 0.06, 0.02), STEEL, [L3 - 0.2, 0, k * 0.3], { spec: 0.7, shine: 70 }); });
    var mark = S.add({ geo: S.sphere(0.13, 20), color: O, alpha: 0.55, glow: O, glowPower: 0.5, shadow: false });
    var drop = S.add({ geo: S.rod(0.012, 6), color: O, mode: "flat", alpha: 0.6, shadow: false });
    var pads = [[2.7, -1.7], [2.3, 2.0]].map(function (p, i) {
      S.add({ geo: S.cyl(0.42, 0.02, 32, 0), color: i ? "#2f6fd6" : GREEN, pos: [p[0], 0.011, -p[1]], shadow: false, spec: 0.1 });
      return p;
    });
    var cube = S.add({ geo: S.box(0.42, 0.42, 0.42, 0.04), color: "#e5484d", pos: [pads[0][0], 0.21, -pads[0][1]], spec: 0.3 });
    S.add({ geo: S.strip(circle(L1 + L2, 72), 0.03, 0.012, true), mode: "flat", color: DIM, alpha: 0.5, double: true, shadow: false });

    h.select("mode", L("Comando", "Control"), [["auto", L("prendi e posa, da solo", "pick and place, on its own")], ["hand", L("obiettivo a mano", "target by hand")]], "auto");
    h.slider("x", "X", 6, 38, 1, 26, function (v) { return v + " cm"; });
    h.slider("y", "Y", -30, 30, 1, 8, function (v) { return v + " cm"; });
    h.slider("z", "Z", 0, 32, 1, 10, function (v) { return v + " cm"; });
    h.caption(L("Tu scegli solo il punto in cui deve arrivare la pinza. La base si gira verso il punto, poi spalla e gomito risolvono lo stesso triangolo del caso piano, e il polso tiene la pinza verticale. Trascina per girare la vista.",
      "You choose only the point the gripper has to reach. The base turns towards the point, then shoulder and elbow solve the same triangle as in the flat case, and the wrist keeps the gripper vertical. Drag to look around."));

    function solve(x, y, z) {                   // x forward, y sideways, z up, as in the sketch; the gripper points down
      var rho = Math.hypot(x, y), wz = z + L3 - HS, c2 = (rho * rho + wz * wz - L1 * L1 - L2 * L2) / (2 * L1 * L2), ok = Math.abs(c2) <= 1;
      var t2 = -Math.acos(clamp(c2, -1, 1)), t1 = Math.atan2(wz, rho) - Math.atan2(L2 * Math.sin(t2), L1 + L2 * Math.cos(t2));
      return { yaw: Math.atan2(y, x), t1: t1, t2: t2, t3: -Math.PI / 2 - t1 - t2, ok: ok };
    }
    var j = solve(2.4, 0, 1.6), now = { yaw: j.yaw, t1: j.t1, t2: j.t2, t3: j.t3 }, grip = 0.3, hold = false, msg = "";
    var stepNo = 0, clock = 0, src = 0, tgt = [2.4, 0, 1.6], startAt = [2.4, 0, 1.6], want = 0.3;
    var plan = [[1.6, 1.0, 0], [0.22, 0.6, 0], [0.22, 0.4, 1], [1.6, 0.6, 1], [1.6, 1.2, 2], [0.22, 0.6, 2], [0.22, 0.4, 3], [1.6, 0.6, 3]];   // height, seconds, what happens
    function say(t) { if (t !== msg) { msg = t; h.readout(t); } }

    view.run(function (dt) {
      var st = h.state, goal;
      if (st.mode === "auto") {
        var a = pads[src], b = pads[1 - src], p = plan[stepNo], spot = p[2] >= 2 ? b : a;
        clock += dt;
        var k = ease(clock / p[1]);
        goal = [spot[0], spot[1], p[0]];
        tgt = [startAt[0] + (goal[0] - startAt[0]) * k, startAt[1] + (goal[1] - startAt[1]) * k, startAt[2] + (goal[2] - startAt[2]) * k];
        if (p[2] === 1) want = 0.24; else if (p[2] === 3) want = 0.36;
        if (clock >= p[1]) {
          if (stepNo === 2) hold = true;
          if (stepNo === 6) hold = false;
          startAt = goal; clock = 0; stepNo = (stepNo + 1) % plan.length;
          if (stepNo === 0) src = 1 - src;
        }
        say(L("Il braccio sposta il cubo da una piazzola all'altra, e la pinza viaggia in linea retta.", "The arm moves the cube from one pad to the other, and the gripper travels in a straight line."));
      } else {
        tgt = [st.x / 10, st.y / 10, st.z / 10]; startAt = tgt; clock = 0; stepNo = 0; want = 0.3;
        if (hold) { hold = false; cube.pos = [pads[src][0], 0.21, -pads[src][1]]; cube.rot = [0, 0, 0]; }
      }
      j = solve(tgt[0], tgt[1], tgt[2]);
      if (st.mode !== "auto") say(j.ok ? L("Il punto è raggiungibile: muovi X, Y e Z.", "The point can be reached: move X, Y and Z.") : L("Fuori portata: il braccio si stende verso il punto, ma non ci arriva.", "Out of reach: the arm stretches towards the point, but cannot get there."));
      var f = 1 - Math.exp(-dt * (st.mode === "auto" ? 30 : 7));
      ["yaw", "t1", "t2", "t3"].forEach(function (n) { now[n] += (j[n] - now[n]) * f; });
      grip += (want - grip) * (1 - Math.exp(-dt * 14));
      turret.rot[1] = now.yaw; shoulder.rot[2] = now.t1; elbow.rot[2] = now.t2; wrist.rot[2] = now.t3;
      fingers[0].pos[2] = -grip; fingers[1].pos[2] = grip;
      // where the gripper really is: forward kinematics from the angles of the joints
      var a1 = now.t1, a2 = a1 + now.t2, a3 = a2 + now.t3;
      var rho = L1 * Math.cos(a1) + L2 * Math.cos(a2) + L3 * Math.cos(a3), up = HS + L1 * Math.sin(a1) + L2 * Math.sin(a2) + L3 * Math.sin(a3);
      if (hold) { cube.pos = [rho * Math.cos(now.yaw), up, -rho * Math.sin(now.yaw)]; cube.rot = [0, now.yaw, 0]; }
      else if (st.mode === "auto" && stepNo === 7 && cube.pos[1] !== 0.21) { cube.pos = [pads[1 - src][0], 0.21, -pads[1 - src][1]]; }
      mark.pos = [tgt[0], tgt[2], -tgt[1]]; mark.tint(j.ok ? O : "#e5484d").glow(j.ok ? O : "#e5484d", 0.5);
      S.between(drop, [tgt[0], 0.01, -tgt[1]], [tgt[0], Math.max(0.02, tgt[2]), -tgt[1]]);
    });
    view.hud = function (g, w, hh) {
      var rows = [[L("base", "base"), now.yaw], [L("spalla", "shoulder"), now.t1], [L("gomito", "elbow"), now.t2], [L("polso", "wrist"), now.t3]];
      panel(g, 10, 10, 150, 98);
      rows.forEach(function (r, i) {
        g.font = "12px " + MONO; g.textAlign = "left"; g.fillStyle = DIM; g.fillText(r[0], 20, 30 + i * 16);
        g.textAlign = "right"; g.fillStyle = K; g.fillText(signed(r[1] / RAD, 0) + "°", 150, 30 + i * 16);
      });
      g.textAlign = "left"; g.fillStyle = j.ok ? O : RED;
      g.fillText(j.ok ? "x " + fix(tgt[0] * 10, 0) + "  y " + fix(tgt[1] * 10, 0) + "  z " + fix(tgt[2] * 10, 0) : L("fuori portata", "out of reach"), 20, 98);
    };
  };

  // ================================================================ drive3d: two wheel speeds decide the whole path
  D.drive3d = function (h) {
    var view = stage3d(h, { label: L("Un robot a guida differenziale che lascia una traccia sul pavimento", "A differential-drive robot leaving a trail on the floor"), fog: [22, 60], pool: 17 });
    if (!view) return;
    var S = view.S, cam = S.camera, bot = rover(S), trail = S.trail(1400, 0.07, O, 0.85), VMAX = 6, s = { X: 0, Y: 0, psi: 0.5, vl: 0, vr: 0 };
    cam.target = [0, 0.3, 0]; cam.dist = 15; cam.az = 0.35; cam.el = 0.62;
    var pole = S.add({ geo: S.cyl(0.035, 1.3, 10, 0), color: BLUE, pos: [0, 0.65, 0], glow: BLUE, glowPower: 0.4, shadow: false });
    var cap = pole.add({ geo: S.sphere(0.11, 16), color: BLUE, pos: [0, 0.65, 0], glow: BLUE, glowPower: 0.8, shadow: false });
    var spoke = S.add({ geo: S.rod(0.02, 6), color: BLUE, mode: "flat", alpha: 0.7, shadow: false });
    h.slider("l", L("Ruota sinistra", "Left wheel"), -100, 100, 5, 55, function (v) { return v + "%"; });
    h.slider("r", L("Ruota destra", "Right wheel"), -100, 100, 5, 100, function (v) { return v + "%"; });
    h.button(L("Riporta al centro", "Back to the centre"), function () { s.X = 0; s.Y = 0; s.psi = 0.5; trail.clear(); });
    h.caption(L("Il paletto azzurro è il centro attorno a cui il robot sta girando: sta sulla linea che passa per le due ruote, dalla parte di quella più lenta. Con le ruote uguali scappa all'infinito, con le ruote opposte finisce tra le due.",
      "The blue post is the centre the robot is turning around: it lies on the line through the two wheels, on the side of the slower one. With equal wheels it runs off to infinity, with opposite wheels it ends up between them."));
    var v = 0, om = 0, rad = 0;
    h.readout("");
    view.run(function (dt) {
      var st = h.state, f = 1 - Math.exp(-dt / 0.15);
      s.vl += (st.l / 100 * VMAX - s.vl) * f; s.vr += (st.r / 100 * VMAX - s.vr) * f;
      v = (s.vl + s.vr) / 2; om = (s.vr - s.vl) / bot.W;
      s.psi += om * dt; s.X += v * Math.cos(s.psi) * dt; s.Y += v * Math.sin(s.psi) * dt;
      place(bot, s.X, s.Y, s.psi, s.vl * dt, s.vr * dt);
      trail.push(s.X, -s.Y);
      rad = Math.abs(om) > 1e-3 ? v / om : Infinity;
      var near = Math.abs(rad) < 30, cx = s.X - rad * Math.sin(s.psi), cy = s.Y + rad * Math.cos(s.psi);
      pole.visible = spoke.visible = near;
      if (near) { pole.pos[0] = cx; pole.pos[2] = -cy; S.between(spoke, [cx, 0.03, -cy], [s.X, 0.03, -s.Y]); }
      var e = 1 - Math.exp(-dt * 3);
      cam.target[0] += (s.X - cam.target[0]) * e; cam.target[2] += (-s.Y - cam.target[2]) * e;
    });
    view.hud = function (g, w, hh) {
      panel(g, 10, 10, 178, 66);
      g.font = "12px " + MONO; g.textAlign = "left";
      g.fillStyle = K; g.fillText(L("velocità  ", "speed     ") + signed(v * 10, 0) + " cm/s", 20, 30);
      g.fillText(L("rotazione ", "rotation  ") + signed(om / RAD, 0) + " °/s", 20, 46);
      g.fillStyle = BLUE; g.fillText(L("raggio    ", "radius    ") + (isFinite(rad) && Math.abs(rad) < 1000 ? fix(Math.abs(rad) * 10, 0) + " cm" : "∞"), 20, 62);
    };
  };

  // ================================================================ odometry3d: where the robot is, and where it thinks it is
  D.odometry3d = function (h) {
    var view = stage3d(h, { label: L("Un robot percorre un quadrato usando gli encoder; un robot trasparente mostra dove crede di essere", "A robot drives a square using its encoders; a see-through robot shows where it believes it is"), fog: [30, 80], pool: 24, shadowSize: 12 });
    if (!view) return;
    var S = view.S, cam = S.camera, bot = rover(S), ghost = rover(S, { ghost: BLUE }), SIDE = 8;
    cam.target = [SIDE / 2, 0, -SIDE / 2 + 0.6]; cam.dist = 20; cam.az = 0.3; cam.el = 0.92;
    var real = S.trail(1600, 0.07, O, 0.9), est = S.trail(1600, 0.05, BLUE, 0.9, 0.016), s, laps, phase, done, wait, msg = "", seenL, seenW;
    h.slider("dl", L("Ruota sinistra più piccola del previsto", "Left wheel smaller than expected"), 0, 4, 0.25, 1.5, function (v) { return num(v) + "%"; });
    h.slider("dw", L("Carreggiata più larga del previsto", "Track wider than expected"), 0, 8, 0.5, 0, function (v) { return num(v) + "%"; });
    h.button(L("Riparti", "Start again"), function () { reset(); });
    h.caption(L("Il programma conta gli impulsi degli encoder e si ferma quando i conti dicono che il quadrato è finito: il robot azzurro è la posizione calcolata, quello vero è l'altro. Bastano pochi punti percentuali di differenza perché il quadrato non si chiuda più.",
      "The program counts the encoder pulses and stops when the sums say the square is done: the blue robot is the calculated position, the real one is the other. A difference of a few percent is enough for the square not to close any more."));
    function say(t) { if (t !== msg) { msg = t; h.readout(t); } }
    function reset() {
      s = { X: 0, Y: 0, psi: 0, eX: 0, eY: 0, ePsi: 0 };
      laps = 0; phase = 0; done = 0; wait = 0; real.clear(); est.clear(); seenL = h.state.dl; seenW = h.state.dw;
      say(L("Primo giro in corso.", "First lap under way."));
    }
    function gap() { return Math.hypot(s.X - s.eX, s.Y - s.eY); }
    reset();
    view.run(function (dt) {
      var st = h.state;
      if (st.dl !== seenL || st.dw !== seenW) reset();
      if (laps >= 3) { wait += dt; if (wait > 2.5) reset(); }
      else {
        // what the program asks of the two wheels, and what it believes they did
        var turning = phase % 2 === 1, vl = turning ? -2.2 : 5, vr = turning ? 2.2 : 5, W = bot.W;
        var dEl = vl * dt, dEr = vr * dt, goal = turning ? Math.PI / 2 : SIDE;
        var k = Math.min(1, (goal - done) / (turning ? Math.abs(dEr - dEl) / W : (dEl + dEr) / 2));   // stop exactly at the end of the side or of the turn
        dEl *= k; dEr *= k;
        var dPsiE = (dEr - dEl) / W;
        s.ePsi += dPsiE; s.eX += (dEl + dEr) / 2 * Math.cos(s.ePsi); s.eY += (dEl + dEr) / 2 * Math.sin(s.ePsi);
        done += turning ? Math.abs(dPsiE) : (dEl + dEr) / 2;
        // what really happened: one wheel is smaller, the wheels are further apart
        var dl = dEl * (1 - st.dl / 100), dr = dEr;
        s.psi += (dr - dl) / (W * (1 + st.dw / 100)); s.X += (dl + dr) / 2 * Math.cos(s.psi); s.Y += (dl + dr) / 2 * Math.sin(s.psi);
        place(bot, s.X, s.Y, s.psi, dl, dr); place(ghost, s.eX, s.eY, s.ePsi, dEl, dEr);
        real.push(s.X, -s.Y); est.push(s.eX, -s.eY);
        if (done >= goal - 1e-9) {
          done = 0; phase++;
          if (phase % 8 === 0) {
            laps++;
            say(L("Dopo " + laps + (laps > 1 ? " giri" : " giro") + " il robot è a " + num(gap() * 10, 2) + " cm da dove crede di essere.", "After " + laps + (laps > 1 ? " laps" : " lap") + " the robot is " + num(gap() * 10, 2) + " cm from where it believes it is."));
          }
        }
      }
    });
    view.hud = function (g, w, hh) {
      panel(g, 10, 10, 214, 66);
      g.font = "12px " + MONO; g.textAlign = "left";
      g.fillStyle = O; g.fillText(L("vero      ", "real      ") + fix(s.X * 10, 0) + ", " + fix(s.Y * 10, 0) + " cm", 20, 30);
      g.fillStyle = BLUE; g.fillText(L("calcolato ", "calculated ") + fix(s.eX * 10, 0) + ", " + fix(s.eY * 10, 0) + " cm", 20, 46);
      g.fillStyle = K; g.fillText(L("errore    ", "error     ") + fix(gap() * 10, 1) + " cm, " + fix(Math.abs(s.psi - s.ePsi) / RAD, 1) + "°", 20, 62);
    };
  };

  // ================================================================ imu: accelerometer, gyroscope and the complementary filter
  D.imu = function (h) {
    var view = stage3d(h, { label: L("Tre schede inclinate mostrano l'angolo stimato dall'accelerometro, dal giroscopio e dal filtro complementare", "Three tilting boards show the angle estimated by the accelerometer, by the gyroscope and by the complementary filter"), fog: [20, 50], pool: 13 });
    if (!view) return;
    var S = view.S, cam = S.camera, q = [Math.PI / 2, 0, 0], XS = [-3, 0, 3], PIVOT = 1.45;
    cam.target = [0, 0.95, 0]; cam.dist = 10.4; cam.az = 0; cam.el = 0.3;
    var rigs = XS.map(function (x) {
      S.add({ geo: S.box(2.5, 0.16, 1.9, 0.05), color: "#232a33", pos: [x, 0.08, 0], spec: 0.4 });
      [-1, 1].forEach(function (k) { S.add({ geo: S.box(0.16, PIVOT, 0.12, 0.03), color: "#2b3644", pos: [x, 0.16 + PIVOT / 2, k * 0.86], spec: 0.4 }); });
      S.add({ geo: S.cyl(0.05, 1.9, 14, 0.01), color: STEEL, pos: [x, PIVOT, 0], rot: q, spec: 0.8, shine: 80 });
      var tray = S.add({ pos: [x, PIVOT, 0] });
      part(tray, S.box(2.0, 0.06, 1.3, 0.02), "#6b3fa0", null, { spec: 0.4, shine: 60 });
      part(tray, S.box(0.4, 0.08, 0.4, 0.015), BLACK, [0.1, 0.06, 0], { spec: 0.6, shine: 80 });
      part(tray, S.box(0.12, 0.14, 1.04, 0.01), BRASS, [-0.82, 0.07, 0], { spec: 0.8, shine: 90 });
      part(tray, S.box(0.5, 0.012, 0.06, 0), "#e8edf2", [0.62, 0.037, 0.4], { shadow: false });
      var truth = S.add({ geo: S.box(2.16, 0.02, 1.46, 0), color: O, alpha: 0.45, pos: [x, PIVOT, 0], glow: O, glowPower: 0.35, shadow: false });
      return { tray: tray, truth: truth };
    });
    var names = [L("solo accelerometro", "accelerometer only"), L("solo giroscopio", "gyroscope only"), L("filtro complementare", "complementary filter")], colors = [K, BLUE, GREEN];
    var short = [L("accelerometro", "accelerometer"), L("giroscopio", "gyroscope"), L("filtro", "filter")];
    var t = 0, acc = 0, th = 0, est = [0, 0, 0], shake = 0, traces = [new Trace(420), new Trace(420), new Trace(420)], n = 0;
    h.slider("alpha", L("Alfa del filtro", "Filter alpha"), 0.8, 0.995, 0.005, 0.98, function (v) { return X.dec(v.toFixed(3)); });
    h.slider("vib", L("Vibrazioni", "Vibration"), 0, 100, 5, 40, function (v) { return v + "%"; });
    h.slider("bias", L("Deriva del giroscopio", "Gyroscope drift"), 0, 5, 0.1, 1.5, function (v) { return num(v) + " °/s"; });
    h.button(L("Azzera il giroscopio", "Zero the gyroscope"), function () { est[1] = th; });
    h.caption(L("La lastra arancione trasparente è l'inclinazione vera, la scheda viola è quella stimata. L'accelerometro trema a ogni vibrazione, il giroscopio scivola via piano piano, il filtro prende il lato buono di ciascuno. Alfa più vicino a 1 si fida di più del giroscopio.",
      "The see-through orange plate is the true tilt, the purple board is the estimated one. The accelerometer shakes with every vibration, the gyroscope slowly slides away, the filter takes the good side of each. An alpha closer to 1 trusts the gyroscope more."));
    h.readout("");
    function truthAt(time) { return 22 * Math.sin(0.8 * time) + 10 * Math.sin(1.9 * time + 1.3); }
    view.run(function (dt) {
      var st = h.state;
      acc += dt;
      for (var k = 0; acc >= 0.01 && k < 6; k++, acc -= 0.01) {                 // the sensor is read 100 times a second
        var before = th; t += 0.01; th = truthAt(t);
        shake += (-shake / 0.03 + gauss() * st.vib * 0.26 / Math.sqrt(0.01)) * 0.01;
        var accel = th + shake + gauss() * 0.4, gyro = (th - before) / 0.01 + st.bias + gauss() * 0.3;
        est[0] = accel;
        est[1] += gyro * 0.01;
        est[2] = st.alpha * (est[2] + gyro * 0.01) + (1 - st.alpha) * accel;
        if (++n % 2 === 0) traces.forEach(function (tr, i) { tr.push(est[i] - th); });
      }
      if (acc > 0.06) acc = 0;
      rigs.forEach(function (r, i) { r.tray.rot[2] = est[i] * RAD; r.truth.rot[2] = th * RAD; });
    });
    view.hud = function (g, w, hh) {
      chart(g, 10, 10, Math.min(250, w * 0.56), 112, traces.map(function (tr, i) {
        return { trace: tr, color: colors[i], range: 20, text: short[i] + " " + signed(est[i] - th, 1) + "°" };
      }));
      XS.forEach(function (x, i) {
        var p = S.project([x, -0.15, 1.5]);
        label(g, w > 520 ? names[i] : short[i], p[0], p[1], colors[i], "center", w > 520 ? 12 : 11);
      });
    };
  };

  // ================================================================ avoid: a distance sensor and three states
  D.avoid = function (h) {
    var view = stage3d(h, { label: L("Un robot con un sensore a ultrasuoni che evita gli ostacoli dentro un recinto", "A robot with an ultrasonic sensor avoiding obstacles inside a pen"), fog: [36, 90], pool: 30, shadowSize: 13 });
    if (!view) return;
    var S = view.S, cam = S.camera, HX = 10, HY = 7, VMAX = 6;
    cam.target = [0, 0, 0.8]; cam.dist = 25.5; cam.az = 0.22; cam.el = 0.86;
    [[0, HY + 0.15, 2 * HX + 0.6, 0.3], [0, -HY - 0.15, 2 * HX + 0.6, 0.3], [HX + 0.15, 0, 0.3, 2 * HY], [-HX - 0.15, 0, 0.3, 2 * HY]].forEach(function (w) {
      S.add({ geo: S.box(w[2], 0.9, w[3], 0.04), color: "#3a4654", pos: [w[0], 0.45, -w[1]], spec: 0.2 });
    });
    var boxes = [[-4.5, 2.2, 2.6, 1.6, 1.3, "#2f6fd6"], [3.2, -3.2, 1.6, 3.2, 1.0, O], [0.2, 5.2, 3.2, 1.2, 0.8, GREEN]];   // x, y, width, depth, height
    var rounds = [[5.6, 2.8, 1.0, 1.5, "#e5484d"], [-5.8, -3.6, 0.85, 1.1, YELLOW]];                                        // x, y, radius, height
    boxes.forEach(function (b) { S.add({ geo: S.box(b[2], b[4], b[3], 0.08), color: b[5], pos: [b[0], b[4] / 2, -b[1]], spec: 0.25 }); });
    rounds.forEach(function (c) { S.add({ geo: S.cyl(c[2], c[3], 36, 0.06), color: c[4], pos: [c[0], c[3] / 2, -c[1]], spec: 0.25 }); });
    var bot = rover(S, { sonar: true }), trail = S.trail(1500, 0.05, O, 0.45);
    var beam = bot.root.add({ geo: S.lathe([[0, 0], [0.27, 1]], 24), color: BLUE, mode: "flat", alpha: 0.2, rot: [0, 0, -Math.PI / 2], pos: [1.3, bot.R + 0.42, 0], double: true, shadow: false });
    var echo = S.add({ geo: S.sphere(0.11, 14), color: BLUE, glow: BLUE, glowPower: 1.6, shadow: false });
    var s = { X: -8, Y: 0.4, psi: -0.35, vl: 0, vr: 0 }, state = 0, since = 0, dist = 9, tick = 0, side = 1, bumps = 0, touching = false, calm = 9, msg = "";
    var NAMES = [L("AVANTI", "FORWARD"), L("INDIETRO", "BACKWARD"), L("GIRA", "TURN")], TINT = [GREEN, O, BLUE];

    h.slider("thr", L("Soglia di arresto", "Stop threshold"), 8, 50, 1, 20, function (v) { return v + " cm"; });
    h.slider("speed", L("Velocità", "Speed"), 30, 100, 5, 60, function (v) { return v + "%"; });
    h.check("rand", L("Gira ogni volta da una parte a caso", "Turn to a random side each time"), false);
    h.caption(L("È il programma del capitolo: avanti finché la distanza scende sotto la soglia, indietro per 0,4 secondi, poi gira finché davanti c'è spazio. Il cono azzurro è il fascio del sensore: ciò che resta fuori, il robot non lo vede.",
      "This is the program from the chapter: forward until the distance drops below the threshold, backward for 0.4 seconds, then turn until there is room ahead. The blue cone is the beam of the sensor: what stays outside it, the robot cannot see."));
    function say(t) { if (t !== msg) { msg = t; h.readout(t); } }
    say(L("Il robot esplora il recinto.", "The robot explores the pen."));

    function ray(ox, oy, dx, dy) {              // distance from a point to the first thing along a direction
      var t = Math.min(dx > 0 ? (HX - ox) / dx : dx < 0 ? (-HX - ox) / dx : 1e9, dy > 0 ? (HY - oy) / dy : dy < 0 ? (-HY - oy) / dy : 1e9);
      boxes.forEach(function (b) {
        var t1 = (b[0] - b[2] / 2 - ox) / dx, t2 = (b[0] + b[2] / 2 - ox) / dx, t3 = (b[1] - b[3] / 2 - oy) / dy, t4 = (b[1] + b[3] / 2 - oy) / dy;
        var near = Math.max(Math.min(t1, t2), Math.min(t3, t4)), far = Math.min(Math.max(t1, t2), Math.max(t3, t4));
        if (near <= far && far > 0 && near > 0) t = Math.min(t, near);
      });
      rounds.forEach(function (c) {
        var fx = ox - c[0], fy = oy - c[1], b = fx * dx + fy * dy, disc = b * b - (fx * fx + fy * fy - c[2] * c[2]);
        if (disc > 0 && -b - Math.sqrt(disc) > 0) t = Math.min(t, -b - Math.sqrt(disc));
      });
      return t;
    }
    function sonar() {                          // five rays stand in for the beam, 30 degrees wide
      var ox = s.X + 1.3 * Math.cos(s.psi), oy = s.Y + 1.3 * Math.sin(s.psi), d = 1e9;
      [-0.26, -0.13, 0, 0.13, 0.26].forEach(function (a) { d = Math.min(d, ray(ox, oy, Math.cos(s.psi + a) + 1e-9, Math.sin(s.psi + a) + 1e-9)); });
      return d;
    }
    function collide() {                        // the robot is a disc 19 cm wide: push it out of whatever it has entered
      var r = 0.95, cx = s.X + 0.35 * Math.cos(s.psi), cy = s.Y + 0.35 * Math.sin(s.psi), px = cx, py = cy, hit = false;
      function out(nx, ny, depth) { if (depth > 0) { px += nx * depth; py += ny * depth; hit = true; } }
      out(-1, 0, px + r - HX); out(1, 0, -HX - (px - r)); out(0, -1, py + r - HY); out(0, 1, -HY - (py - r));
      boxes.forEach(function (b) {
        var qx = clamp(px, b[0] - b[2] / 2, b[0] + b[2] / 2), qy = clamp(py, b[1] - b[3] / 2, b[1] + b[3] / 2), d = Math.hypot(px - qx, py - qy);
        if (d < r && d > 1e-6) out((px - qx) / d, (py - qy) / d, r - d);
      });
      rounds.forEach(function (c) { var d = Math.hypot(px - c[0], py - c[1]); if (d < r + c[2] && d > 1e-6) out((px - c[0]) / d, (py - c[1]) / d, r + c[2] - d); });
      s.X += px - cx; s.Y += py - cy;
      if (hit && !touching && calm > 1.5) { bumps++; h.el.dataset.bumps = bumps; say(L("Urto: l'ostacolo era fuori dal fascio del sensore, oppure la soglia è troppo corta per questa velocità.", "Bump: the obstacle was outside the beam of the sensor, or the threshold is too short for this speed.")); }
      if (hit) calm = 0;
      touching = hit;
    }
    view.run(function (dt) {
      var st = h.state, cmd = [0, 0];
      since += dt; tick += dt; calm += dt;
      if (tick >= 0.05) { tick = 0; dist = sonar(); }                      // the sketch measures 20 times a second
      if (state === 0) { cmd = [1, 1]; if (dist * 10 < st.thr) { state = 1; since = 0; } }
      else if (state === 1) { cmd = [-0.85, -0.85]; if (since > 0.4) { state = 2; since = 0; if (st.rand) side = Math.random() < 0.5 ? -1 : 1; else side = 1; } }
      else { cmd = [-0.8 * side, 0.8 * side]; if (since > 0.5 && dist * 10 > 2 * st.thr) { state = 0; since = 0; } }
      var f = 1 - Math.exp(-dt / 0.15), top = st.speed / 100 * VMAX;
      s.vl += (cmd[0] * top - s.vl) * f; s.vr += (cmd[1] * top - s.vr) * f;
      s.psi += (s.vr - s.vl) / bot.W * dt;
      s.X += (s.vl + s.vr) / 2 * Math.cos(s.psi) * dt; s.Y += (s.vl + s.vr) / 2 * Math.sin(s.psi) * dt;
      collide();
      place(bot, s.X, s.Y, s.psi, s.vl * dt, s.vr * dt);
      trail.push(s.X, -s.Y);
      var now = sonar(), len = Math.min(now, 12);
      beam.scale = [len, len, len];
      beam.tint(TINT[state]);
      echo.pos = [s.X + (1.3 + now) * Math.cos(s.psi), bot.R + 0.42, -(s.Y + (1.3 + now) * Math.sin(s.psi))];
    });
    view.hud = function (g, w, hh) {
      panel(g, 10, 10, 168, 70);
      g.font = "600 15px " + MONO; g.textAlign = "left"; g.fillStyle = TINT[state]; g.fillText(NAMES[state], 20, 32);
      g.font = "12px " + MONO; g.fillStyle = K; g.fillText(L("distanza ", "distance ") + fix(dist * 10, 0) + " cm", 20, 51);
      g.fillStyle = bumps ? RED : DIM; g.fillText(L("urti ", "bumps ") + bumps, 20, 67);
    };
  };

  // ================================================================ breadboard3d: what is connected to what, under the plastic
  D.breadboard3d = function (h) {                // here one unit is one centimetre
    var view = stage3d(h, { label: L("Una breadboard con la plastica trasparente, che mostra le lamelle metalliche sotto i fori", "A breadboard with see-through plastic, showing the metal strips under the holes"), fog: [22, 60], pool: 12 });
    if (!view) return;
    var S = view.S, cam = S.camera, P = 0.254, TOP = 0.86, RAILS = [-2.38, -2.126, 2.126, 2.38], MID = 0.888, METAL = "#59636f";
    cam.target = [0, 0.7, 0.2]; cam.dist = 11.6; cam.az = 0.5; cam.el = 0.62;
    function colX(c) { return (c - 14.5) * P; }
    S.add({ geo: S.box(8.3, 0.06, 5.4, 0.02), color: "#232a33", pos: [0, 0.03, 0], shadow: false });
    var strips = [], sel = null;
    for (var c = 0; c < 30; c++) [-1, 1].forEach(function (k) {
      strips.push({ node: S.add({ geo: S.box(0.17, 0.5, 1.2, 0.02), color: METAL, pos: [colX(c), 0.31, k * MID], spec: 0.6, shine: 70, shadow: false }), col: c, half: k });
    });
    RAILS.forEach(function (z, i) { strips.push({ node: S.add({ geo: S.box(7.55, 0.5, 0.17, 0.02), color: METAL, pos: [0, 0.31, z], spec: 0.6, shine: 70, shadow: false }), rail: i }); });
    var lid = S.add({});
    var shell = lid.add({ geo: S.box(8.3, 0.8, 5.4, 0.06), color: "#e4e8ec", pos: [0, 0.46, 0], spec: 0.25, shine: 30 });
    lid.add({ geo: S.box(7.9, 0.012, 0.3, 0), color: "#b9c1ca", pos: [0, TOP + 0.002, 0], shadow: false });
    [[-2.56, "#e5484d"], [-1.95, "#2f6fd6"], [1.95, "#e5484d"], [2.56, "#2f6fd6"]].forEach(function (l) { lid.add({ geo: S.box(7.6, 0.012, 0.035, 0), color: l[1], pos: [0, TOP + 0.002, l[0]], shadow: false }); });
    var v = [], idx = [];
    function hole(x, z) {
      var n = v.length / 6, a = 0.055, y = TOP + 0.004;
      v.push(x - a, y, z - a, 0, 1, 0, x + a, y, z - a, 0, 1, 0, x + a, y, z + a, 0, 1, 0, x - a, y, z + a, 0, 1, 0);
      idx.push(n, n + 2, n + 1, n, n + 3, n + 2);
    }
    for (c = 0; c < 30; c++) {
      for (var r = 0; r < 5; r++) { hole(colX(c), -0.38 - r * P); hole(colX(c), 0.38 + r * P); }
      if (c % 6 !== 5) RAILS.forEach(function (z) { hole(colX(c), z); });
    }
    lid.add({ geo: S.mesh(v, idx), color: "#1d2329", shadow: false, spec: 0 });
    var markCol = lid.add({ geo: S.box(0.2, 0.014, 1.26, 0), color: O, glow: O, glowPower: 1.2, shadow: false });
    var markRail = lid.add({ geo: S.box(7.62, 0.014, 0.2, 0), color: O, glow: O, glowPower: 1.2, shadow: false });

    h.slider("xray", L("Plastica trasparente", "See-through plastic"), 0, 100, 5, 60, function (x) { return x + "%"; });
    h.caption(L("Passa il puntatore sui fori, o toccali: si accende la lamella a cui appartengono. Rendi trasparente la plastica per vedere il metallo: ogni fila corta è un pezzo a sé, le linee lunghe corrono da un capo all'altro. Trascina per girare la vista.",
      "Move the pointer over the holes, or tap them: the strip they belong to lights up. Make the plastic see-through to look at the metal: each short row is a piece of its own, the long lines run from one end to the other. Drag to look around."));
    function choose(st) {
      if (st === sel) return;
      if (sel) sel.node.tint(METAL).glow("#000000", 0);
      sel = st;
      st.node.tint(O).glow(O, 0.9);
      var rail = st.rail != null;
      markCol.visible = !rail; markRail.visible = rail;
      if (rail) {
        markRail.pos = [0, TOP + 0.01, RAILS[st.rail]];
        var plus = st.rail === 0 || st.rail === 2;
        h.readout(L("Linea di alimentazione " + (plus ? "rossa (+)" : "blu (−)") + ": tutti i fori della riga sono collegati, da un capo all'altro.", "Power rail, " + (plus ? "red (+)" : "blue (−)") + ": all the holes of the line are connected, from one end to the other."));
      } else {
        markCol.pos = [colX(st.col), TOP + 0.01, st.half * MID];
        h.readout(L("Fila " + (st.col + 1) + ", " + (st.half < 0 ? "sopra" : "sotto") + " il canale: questi cinque fori sono collegati tra loro, e a nient'altro.",
          "Row " + (st.col + 1) + ", " + (st.half < 0 ? "above" : "below") + " the channel: these five holes are connected to each other, and to nothing else."));
      }
    }
    function point(e) {
      var box = S.canvas.getBoundingClientRect(), p = S.pick(e.clientX - box.left, e.clientY - box.top, TOP + lid.pos[1]);
      if (!p || Math.abs(p[0]) > 3.95) return;
      for (var i = 0; i < 4; i++) if (Math.abs(p[1] - RAILS[i]) < 0.127) return choose(strips[60 + i]);
      var col = Math.round(p[0] / P + 14.5);
      if (Math.abs(p[1]) > 0.25 && Math.abs(p[1]) < 1.53 && col >= 0 && col < 30) choose(strips[col * 2 + (p[1] < 0 ? 0 : 1)]);
    }
    S.canvas.addEventListener("pointermove", point); S.canvas.addEventListener("pointerdown", point);
    choose(strips[16]);
    view.run(function (dt) {
      var t = h.state.xray / 100, k = 1 - Math.exp(-dt * 9);
      shell.alpha += (1 - 0.86 * t - shell.alpha) * k;
      if (shell.alpha > 0.995) shell.alpha = 1;
      lid.pos[1] += (0.5 * t - lid.pos[1]) * k;
    });
  };

  // ---- more demos above this line
  Object.keys(D).forEach(function (k) { if (before.indexOf(k) < 0) D[k].plain = true; });
})();
