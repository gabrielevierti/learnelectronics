/* learnelectronics: the Arduino simulator, part 1 of 2. A compiler for the subset of C++ that sketches use,
   and the machine that runs the result: pins, time, serial port, libraries and the parts wired to the board.
   Nothing is evaluated as text: a sketch becomes a tree of JavaScript closures. It runs in the browser and in Node. */
(function (root) {
  "use strict";
  var EN = false;
  function T(it, en) { return EN ? en : it; }
  function SimError(line, message) { this.line = line; this.message = message; }

  // ---------------------------------------------------------------- types
  // Numbers are bool, byte, char, int, uint, long, ulong, float, with the sizes they have on an Arduino Uno.
  // The rest: "String", "void", { a: element, n: length } arrays, { s: name } structs, { o: class } library objects.
  var RANK = { bool: 1, char: 1, byte: 1, int: 1, uint: 2, long: 3, ulong: 4, float: 5 }, BYRANK = [0, "int", "uint", "long", "ulong", "float"];
  var SIZE = { bool: 1, char: 1, byte: 1, int: 2, uint: 2, long: 4, ulong: 4, float: 4 };
  var WRAP = {
    bool: function (x) { return x ? 1 : 0; }, byte: function (x) { return x & 255; }, char: function (x) { return x << 24 >> 24; },
    int: function (x) { return x << 16 >> 16; }, uint: function (x) { return x & 65535; }, long: function (x) { return x | 0; },
    ulong: function (x) { return x >>> 0; }, float: function (x) { return +x; }
  };
  var BASE = { void: "void", bool: "bool", boolean: "bool", byte: "byte", uint8_t: "byte", int8_t: "char", int16_t: "int", uint16_t: "uint", word: "uint", size_t: "uint",
    int32_t: "long", uint32_t: "ulong", int64_t: "long", uint64_t: "ulong", float: "float", double: "float", String: "String" };
  var FITS = { long: "bool byte char int uint long", ulong: "bool byte uint ulong", int: "bool byte char int", uint: "bool byte uint", byte: "bool byte", char: "bool char", bool: "bool" };
  var NAMES = { bool: "bool", byte: "byte", char: "char", int: "int", uint: "unsigned int", long: "long", ulong: "unsigned long", float: "float", String: "String", void: "void" };
  function isNum(t) { return typeof t === "string" && RANK[t] !== undefined; }
  function isArr(t) { return !!t && typeof t === "object" && "a" in t; }
  function isStruct(t) { return !!t && typeof t === "object" && "s" in t; }
  function isObj(t) { return !!t && typeof t === "object" && "o" in t; }
  function promote(a, b) { return BYRANK[Math.max(RANK[a], RANK[b])]; }
  function same(a, b) { return a === b || (isArr(a) && isArr(b) && same(a.a, b.a)) || (isStruct(a) && isStruct(b) && a.s === b.s) || (isObj(a) && isObj(b) && a.o === b.o); }
  function typeName(t) { return isArr(t) ? typeName(t.a) + "[]" : isStruct(t) ? t.s : isObj(t) ? t.o : NAMES[t] || String(t); }
  function sizeOf(t) { return isNum(t) ? SIZE[t] : isArr(t) ? (t.n || 1) * sizeOf(t.a) : t === "String" ? 32 : 2; }
  function str(x, type, arg) {                  // a value as Serial.print would write it
    if (type === "String" || typeof x === "string") return String(x);
    if (type === "float") return x !== x ? "nan" : !isFinite(x) ? "inf" : x.toFixed(arg == null ? 2 : Math.max(0, Math.min(8, arg)));
    if (type === "char") return String.fromCharCode(x & 255);
    if (arg && arg !== 10) return (x < 0 ? x >>> 0 : x).toString(arg).toUpperCase();
    return String(x);
  }
  function sprintf(fmt, args) {
    var i = 0;
    return String(fmt).replace(/%([-0]*)(\d*)(?:\.(\d+))?(l{0,2})([diuxXcsf%])/g, function (m, flags, width, prec, l, k) {
      if (k === "%") return "%";
      var v = args[i++], s = k === "c" ? String.fromCharCode(v) : k === "s" ? String(v) : k === "f" ? (+v).toFixed(prec === undefined ? 6 : +prec) : k === "x" ? (v >>> 0).toString(16) : k === "X" ? (v >>> 0).toString(16).toUpperCase() : String(Math.trunc(v));
      while (s.length < +width) s = flags.indexOf("-") >= 0 ? s + " " : (flags.indexOf("0") >= 0 ? "0" : " ") + s;
      return s;
    });
  }

  // ---------------------------------------------------------------- words into tokens
  var ID = /[A-Za-z_]\w*/y, NUM = /(0[xX][0-9a-fA-F]+|0[bB][01]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)([uUlLfF]*)/y;
  var TWO = ["==", "!=", "<=", ">=", "&&", "||", "++", "--", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<", ">>", "->", "::"];
  function lex(src, macros) {
    var toks = [], i = 0, line = 1, n = src.length, includes = [], m;
    macros = macros || {};
    function push(t, v, ty) { toks.push({ t: t, v: v, ty: ty, line: line }); }
    while (i < n) {
      var c = src[i], d = src[i + 1];
      if (c === "\n") { line++; i++; continue; }
      if (c <= " " || c === " ") { i++; continue; }
      if (c === "/" && d === "/") { while (i < n && src[i] !== "\n") i++; continue; }
      if (c === "/" && d === "*") {
        var e = src.indexOf("*/", i + 2);
        if (e < 0) throw new SimError(line, T("c'è un commento /* che non viene mai chiuso da */", "there is a /* comment that is never closed by */"));
        for (; i < e + 2; i++) if (src[i] === "\n") line++;
        continue;
      }
      if (c === "#") {                          // #include is noted, #define replaces a name with its value
        var end = src.indexOf("\n", i);
        if (end < 0) end = n;
        var text = src.slice(i, end).replace(/\/\/.*$/, "");
        if ((m = /^#\s*include\s*[<"]([^>"]+)[>"]/.exec(text))) includes.push({ name: m[1], line: line });
        else if ((m = /^#\s*define\s+([A-Za-z_]\w*)(\(?)(.*)$/.exec(text))) {
          if (m[2]) throw new SimError(line, T("il simulatore non capisce le macro con i parametri: scrivi una funzione", "the simulator does not understand macros with parameters: write a function"));
          var body = lex(m[3], macros).toks;
          body.pop(); macros[m[1]] = body;
        }
        i = end; continue;
      }
      ID.lastIndex = i;
      if ((m = ID.exec(src))) {
        i += m[0].length;
        if (Object.prototype.hasOwnProperty.call(macros, m[0])) macros[m[0]].forEach(function (t) { push(t.t, t.v, t.ty); });
        else push("id", m[0]);
        continue;
      }
      NUM.lastIndex = i;
      if ((m = NUM.exec(src))) {
        i += m[0].length;
        var b = m[1], suf = m[2].toLowerCase(), hex = /^0[xXbB]/.test(b), v = /^0[bB]/.test(b) ? parseInt(b.slice(2), 2) : hex ? parseInt(b, 16) : parseFloat(b);
        var u = suf.indexOf("u") >= 0, l = suf.indexOf("l") >= 0;
        push("num", v, !hex && (/[.eE]/.test(b) || suf.indexOf("f") >= 0) ? "float" : v <= 32767 && !u && !l ? "int" : v <= 65535 && !l && (u || hex) ? "uint" : v <= 2147483647 && !u ? "long" : "ulong");
        continue;
      }
      if (c === '"' || c === "'") {
        var s = "", j = i + 1;
        for (;; j++) {
          if (j >= n || src[j] === "\n") throw new SimError(line, c === '"' ? T("mancano le virgolette di chiusura", "the closing quotes are missing") : T("manca l'apice di chiusura", "the closing apostrophe is missing"));
          if (src[j] === c) break;
          if (src[j] === "\\") { j++; s += { n: "\n", t: "\t", r: "\r", 0: "\0" }[src[j]] || src[j]; } else s += src[j];
        }
        i = j + 1;
        if (c === '"') push("str", s);
        else {
          if (s.length !== 1) throw new SimError(line, T("tra gli apici ' ' ci sta un solo carattere: per un testo usa le virgolette \" \"", "single quotes ' ' hold one character only: for text use double quotes \" \""));
          push("num", s.charCodeAt(0), "char");
        }
        continue;
      }
      var three = src.substr(i, 3), two = three.slice(0, 2);
      if (three === "<<=" || three === ">>=") { push("op", three); i += 3; }
      else if (TWO.indexOf(two) >= 0) { push("op", two); i += 2; }
      else if ("+-*/%=<>!&|^~?:;,.(){}[]".indexOf(c) >= 0) { push("op", c); i++; }
      else throw new SimError(line, T("qui c'è un carattere che non capisco: ", "there is a character here that I do not understand: ") + c);
    }
    push("eof");
    return { toks: toks, includes: includes };
  }

  // ---------------------------------------------------------------- constants every sketch can use
  var CONST = { HIGH: [1, "int"], LOW: [0, "int"], INPUT: [0, "int"], OUTPUT: [1, "int"], INPUT_PULLUP: [2, "int"], LED_BUILTIN: [13, "int"], true: [1, "bool"], false: [0, "bool"],
    A0: [14, "int"], A1: [15, "int"], A2: [16, "int"], A3: [17, "int"], A4: [18, "int"], A5: [19, "int"], SDA: [18, "int"], SCL: [19, "int"],
    PI: [Math.PI, "float"], TWO_PI: [2 * Math.PI, "float"], HALF_PI: [Math.PI / 2, "float"], DEG_TO_RAD: [Math.PI / 180, "float"], RAD_TO_DEG: [180 / Math.PI, "float"],
    CHANGE: [1, "int"], FALLING: [2, "int"], RISING: [3, "int"], DEC: [10, "int"], HEX: [16, "int"], OCT: [8, "int"], BIN: [2, "int"], MSBFIRST: [1, "int"], LSBFIRST: [0, "int"], NULL: [0, "int"],
    DHT11: [11, "int"], DHT22: [22, "int"], NEO_GRB: [1, "int"], NEO_RGB: [0, "int"], NEO_KHZ800: [0, "int"], WS2812B: [0, "int"], WS2812: [0, "int"], NEOPIXEL: [0, "int"], GRB: [1, "int"], RGB: [0, "int"],
    SSD1306_SWITCHCAPVCC: [2, "int"], SSD1306_WHITE: [1, "int"], SSD1306_BLACK: [0, "int"], WHITE: [1, "int"], BLACK: [0, "int"] };
  var COLORS = { Black: 0, White: 0xffffff, Red: 0xff0000, Green: 0x008000, Lime: 0x00ff00, Blue: 0x0000ff, Yellow: 0xffff00, Orange: 0xffa500, Purple: 0x800080, Cyan: 0x00ffff, Aqua: 0x00ffff,
    Magenta: 0xff00ff, Pink: 0xffc0cb, Gold: 0xffd700, Violet: 0xee82ee, Teal: 0x008080 };
  function rgb(code) { return { r: code >> 16 & 255, g: code >> 8 & 255, b: code & 255 }; }
  function hsv(h, s, v) {                       // FastLED's "rainbow" hue: 0 to 255 goes once around the wheel
    h = (h & 255) / 255 * 6; s = (s & 255) / 255; v = (v & 255);
    var i = Math.floor(h) % 6, f = h - Math.floor(h), p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    var c = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i];
    return { r: Math.round(c[0]), g: Math.round(c[1]), b: Math.round(c[2]) };
  }

  // ---------------------------------------------------------------- the libraries the simulator knows: methods and what they return
  // "p:" marks the methods that print, which also receive the type of the value
  var CLASSES = {
    Serial: { begin: "void", end: "void", print: "p:void", println: "p:void", write: "void", available: "int", read: "int", peek: "int", readString: "String", readStringUntil: "String", parseInt: "long", parseFloat: "float", flush: "void", setTimeout: "void" },
    Wire: { begin: "void", beginTransmission: "void", endTransmission: "byte", setClock: "void" },
    EEPROM: { read: "byte", write: "void", update: "void", length: "int" },
    FastLED: { addLeds: "void", show: "void", clear: "void", setBrightness: "void" },
    Servo: { attach: "void", write: "void", writeMicroseconds: "void", read: "int", attached: "bool", detach: "void" },
    LiquidCrystal_I2C: { init: "void", begin: "void", backlight: "void", noBacklight: "void", clear: "void", home: "void", setCursor: "void", print: "p:void", write: "void", display: "void", noDisplay: "void", cursor: "void", noCursor: "void", blink: "void", noBlink: "void" },
    Adafruit_SSD1306: { begin: "bool", clearDisplay: "void", display: "void", setTextSize: "void", setTextColor: "void", setCursor: "void", print: "p:void", println: "p:void", drawPixel: "void", drawLine: "void", drawRect: "void", fillRect: "void",
      drawCircle: "void", fillCircle: "void", drawFastHLine: "void", drawFastVLine: "void", width: "int", height: "int", invertDisplay: "void", setRotation: "void" },
    DHT: { begin: "void", readTemperature: "float", readHumidity: "float" },
    OneWire: {},
    DallasTemperature: { begin: "void", requestTemperatures: "void", getTempCByIndex: "float", getDeviceCount: "int", setResolution: "void" },
    Adafruit_BME280: { begin: "bool", readTemperature: "float", readPressure: "float", readHumidity: "float", readAltitude: "float" },
    BH1750: { begin: "bool", readLightLevel: "float" },
    Adafruit_NeoPixel: { begin: "void", show: "void", clear: "void", setPixelColor: "void", setBrightness: "void", numPixels: "int", Color: "ulong", ColorHSV: "ulong", fill: "void" }
  };
  var GLOBALS = ["Serial", "Wire", "EEPROM", "FastLED"];
  var HEADERS = ["Arduino.h", "Wire.h", "EEPROM.h", "Servo.h", "LiquidCrystal_I2C.h", "Adafruit_GFX.h", "Adafruit_SSD1306.h", "DHT.h", "OneWire.h", "DallasTemperature.h", "Adafruit_BME280.h", "Adafruit_Sensor.h", "BH1750.h", "Adafruit_NeoPixel.h", "FastLED.h", "math.h", "avr/pgmspace.h"];
  var STRING = { length: "int", toInt: "long", toFloat: "float", charAt: "char", indexOf: "int", substring: "String", equals: "bool", equalsIgnoreCase: "bool", startsWith: "bool", endsWith: "bool", c_str: "String", isEmpty: "bool",
    trim: "=", toUpperCase: "=", toLowerCase: "=", replace: "=", concat: "=", remove: "=" };

  // ---------------------------------------------------------------- the compiler
  var BRK = { brk: 1 }, CNT = { cnt: 1 }, PREC = { "||": 1, "&&": 2, "|": 3, "^": 4, "&": 5, "==": 6, "!=": 6, "<": 7, ">": 7, "<=": 7, ">=": 7, "<<": 8, ">>": 8, "+": 9, "-": 9, "*": 10, "/": 10, "%": 10 };
  var ASSIGN = { "=": "", "+=": "+", "-=": "-", "*=": "*", "/=": "/", "%=": "%", "&=": "&", "|=": "|", "^=": "^", "<<=": "<<", ">>=": ">>" };
  var CMP = { "==": function (x, y) { return x == y ? 1 : 0; }, "!=": function (x, y) { return x != y ? 1 : 0; }, "<": function (x, y) { return x < y ? 1 : 0; },
    ">": function (x, y) { return x > y ? 1 : 0; }, "<=": function (x, y) { return x <= y ? 1 : 0; }, ">=": function (x, y) { return x >= y ? 1 : 0; } };

  function compile(src, M) {
    var lx = lex(src), toks = lx.toks, p = 0, cur = null, scope = { v: Object.create(null), up: null }, funcs = Object.create(null), structs = Object.create(null), userTypes = Object.create(null);
    var ginit = [], G = M.G = [], watch = [], warnings = [];
    structs.CRGB = { f: { r: "byte", g: "byte", b: "byte" }, order: ["r", "g", "b"] }; userTypes.CRGB = { s: "CRGB" };

    function tk(k) { return toks[p + (k || 0)]; }
    function isOp(v, k) { var t = toks[p + (k || 0)]; return t.t === "op" && t.v === v; }
    function isId(v, k) { var t = toks[p + (k || 0)]; return t.t === "id" && t.v === v; }
    function eat(v) { if (isOp(v)) { p++; return true; } return false; }
    function fail(msg, line) { throw new SimError(line || toks[Math.min(p, toks.length - 1)].line, msg); }
    function show(t) { return t.t === "eof" ? T("la fine del programma", "the end of the program") : t.t === "str" ? '"' + t.v + '"' : String(t.v); }
    function need(v) {
      if (eat(v)) return;
      var prev = toks[Math.max(0, p - 1)];
      if (v === ";") fail(T("manca il punto e virgola ; alla fine dell'istruzione", "the semicolon ; at the end of the statement is missing"), prev.line);
      fail(T("qui mi aspettavo ", "here I expected ") + v + T(" e invece c'è ", " and instead there is ") + show(tk()), tk().t === "eof" ? prev.line : tk().line);
    }
    function near(name) {                       // a known name that differs only by case or by one letter
      var all = Object.keys(CONST).concat(Object.keys(BI), Object.keys(funcs), GLOBALS), low = name.toLowerCase(), i, s;
      for (s = scope; s; s = s.up) all = all.concat(Object.keys(s.v));
      for (i = 0; i < all.length; i++) if (all[i].toLowerCase() === low) return all[i];
      for (i = 0; i < all.length; i++) {
        var a = all[i], d = 0;
        if (a.length === name.length && name.length > 3) { for (var k = 0; k < a.length; k++) if (a[k] !== name[k]) d++; if (d === 1) return a; }
      }
      return null;
    }
    function hint(name) { var n = near(name); return n ? T(". Forse volevi scrivere ", ". Did you mean ") + n + T("? Maiuscole e minuscole contano", "? Upper and lower case matter") : ""; }

    // ---- names
    function declare(name, type, line, isConst) {
      if (name in scope.v) fail(T("il nome ", "the name ") + name + T(" è già usato qui: scegline un altro", " is already used here: choose another one"), line);
      if (CONST[name] || BI[name]) fail(name + T(" è un nome di Arduino: per la tua variabile scegline un altro", " is an Arduino name: choose another one for your variable"), line);
      var sym = cur ? { k: "l", i: cur.nslots++, type: type, ro: isConst } : { k: "g", i: G.length, type: type, ro: isConst };
      if (!cur) G.push(0);
      scope.v[name] = sym;
      return sym;
    }
    function lookup(name) {
      for (var s = scope; s; s = s.up) if (name in s.v) return s.v[name];
      if (Object.prototype.hasOwnProperty.call(CONST, name)) return { k: "c", v: CONST[name][0], type: CONST[name][1] };
      if (GLOBALS.indexOf(name) >= 0) return { k: "c", v: M.objects[name], type: { o: name } };
      return null;
    }

    // ---- types
    function tryType() {                        // reads a type if there is one here; otherwise leaves everything as it was
      var save = p, isConst = false, isStatic = false, uns = false, words = [], single = null, t;
      for (;;) {
        t = tk();
        if (t.t !== "id") break;
        var v = t.v;
        if (v === "const" || v === "constexpr") isConst = true;
        else if (v === "static") isStatic = true;
        else if (v === "unsigned") uns = true;
        else if (v === "volatile" || v === "signed" || v === "PROGMEM" || v === "inline") { /* nothing to remember */ }
        else if (v === "struct" && tk(1).t === "id" && userTypes[tk(1).v] && !isOp("{", 2)) { /* "struct Name x" */ }
        else if (v === "long" || v === "short" || v === "int" || v === "char") { if (single) break; words.push(v); }
        else if (!single && !words.length && (BASE[v] || userTypes[v] || (CLASSES[v] && GLOBALS.indexOf(v) < 0))) single = v;
        else break;
        p++;
      }
      var type;
      if (single) type = userTypes[single] || BASE[single] || { o: single };
      else if (words.length) type = words[0] === "char" ? (uns ? "byte" : "char") : words.indexOf("long") >= 0 ? (uns ? "ulong" : "long") : uns ? "uint" : "int";
      else if (uns) type = "uint";
      else { p = save; return null; }
      if (isOp("*")) { p++; if (isId("const")) p++; type = type === "char" ? "String" : { a: type, n: null }; }
      return { type: type, isConst: isConst, isStatic: isStatic };
    }
    function zero(type, line) {                 // a function that makes a fresh "empty" value of a type
      if (isNum(type)) return function () { return 0; };
      if (type === "String") return function () { return ""; };
      if (isArr(type)) {
        if (type.n == null) fail(T("manca la dimensione dell'array", "the size of the array is missing"), line);
        var el = zero(type.a, line), n = type.n;
        return function () { var a = new Array(n); for (var i = 0; i < n; i++) a[i] = el(); return a; };
      }
      if (isStruct(type)) {
        var st = structs[type.s], mk = st.order.map(function (k) { return zero(st.f[k], line); });
        return function () { var o = {}; for (var i = 0; i < mk.length; i++) o[st.order[i]] = mk[i](); return o; };
      }
      if (isObj(type)) return function () { return M.make(type.o, []); };
      fail(T("non posso creare una variabile di tipo ", "I cannot create a variable of type ") + typeName(type), line);
    }

    // ---- building blocks for expressions: { ev, type, gen, c (constant), v (its value), lv (how to store into it) }
    function K(v, type) { return { ev: function () { return v; }, type: type, c: true, v: v }; }
    function compose(kids, fn, type, pure) {
      var n = kids.length, i, gen = false, cst = pure;
      for (i = 0; i < n; i++) { if (kids[i].gen) gen = true; if (!kids[i].c) cst = false; }
      if (gen) return { gen: true, type: type, ev: function* (f) { var v = [f]; for (var i = 0; i < n; i++) v.push(kids[i].gen ? yield* kids[i].ev(f) : kids[i].ev(f)); return fn.apply(null, v); } };
      var a = n > 0 && kids[0].ev, b = n > 1 && kids[1].ev, c = n > 2 && kids[2].ev, d = n > 3 && kids[3].ev, ev;
      if (n === 0) ev = function (f) { return fn(f); };
      else if (n === 1) ev = function (f) { return fn(f, a(f)); };
      else if (n === 2) ev = function (f) { return fn(f, a(f), b(f)); };
      else if (n === 3) ev = function (f) { return fn(f, a(f), b(f), c(f)); };
      else if (n === 4) ev = function (f) { return fn(f, a(f), b(f), c(f), d(f)); };
      else ev = function (f) { var v = [f]; for (var i = 0; i < n; i++) v.push(kids[i].ev(f)); return fn.apply(null, v); };
      if (cst && n) { M.line = tk().line; return K(ev(null), type); }
      return { ev: ev, type: type };
    }
    function conv(e, to, line) {                // the same value, as another type
      var from = e.type;
      if (same(from, to)) return isStruct(to) ? compose([e], function (f, x) { return Object.assign({}, x); }, to) : e;
      if (isNum(to) && isNum(from)) {
        if (to === "float" || FITS[to].indexOf(from) >= 0) return { ev: e.ev, gen: e.gen, type: to, c: e.c, v: e.v };   // every value of the old type fits in the new one
        var w = WRAP[to];
        return compose([e], function (f, x) { return w(x); }, to, true);
      }
      if (to === "String" && isNum(from)) return compose([e], function (f, x) { return str(x, from); }, "String", true);
      fail(T("qui serve un valore di tipo ", "a value of type ") + typeName(to) + T(", ma questo è di tipo ", " is needed here, but this one is of type ") + typeName(from), line);
    }
    function rawop(op, t, line) {               // the arithmetic of C on one type, overflow included
      var w = WRAP[t], fl = t === "float";
      switch (op) {
        case "+": return fl ? function (x, y) { return x + y; } : function (x, y) { return w(x + y); };
        case "-": return fl ? function (x, y) { return x - y; } : function (x, y) { return w(x - y); };
        case "*": return fl ? function (x, y) { return x * y; } : RANK[t] >= 3 ? function (x, y) { return w(Math.imul(x, y)); } : function (x, y) { return w(x * y); };
        case "/": return fl ? function (x, y) { return x / y; } : function (x, y) { if (y === 0) M.fail(T("divisione per zero", "division by zero")); return w(x / y); };
        case "%": if (fl) fail(T("l'operatore % funziona solo con i numeri interi", "the % operator only works with whole numbers"), line);
          return function (x, y) { if (y === 0) M.fail(T("divisione per zero", "division by zero")); return w(x % y); };
        case "&": return function (x, y) { return w(x & y); };
        case "|": return function (x, y) { return w(x | y); };
        case "^": return function (x, y) { return w(x ^ y); };
        case "<<": return function (x, y) { return w(x << y); };
        case ">>": return t === "ulong" ? function (x, y) { return x >>> y; } : function (x, y) { return w(x >> y); };
      }
      fail(T("operatore non supportato: ", "unsupported operator: ") + op, line);
    }
    function binop(op, a, b, line) {
      var ae = a.ev, be = b.ev;
      if (op === "&&" || op === "||") {
        var and = op === "&&";
        if (a.gen || b.gen) return { gen: true, type: "bool", ev: function* (f) { var x = a.gen ? yield* ae(f) : ae(f); if (and ? !x : x) return and ? 0 : 1; return (b.gen ? yield* be(f) : be(f)) ? 1 : 0; } };
        return { type: "bool", ev: and ? function (f) { return ae(f) && be(f) ? 1 : 0; } : function (f) { return ae(f) || be(f) ? 1 : 0; } };
      }
      var sa = a.type === "String", sb = b.type === "String", ta = a.type, tb = b.type;
      if (sa || sb) {
        if (!(sa || isNum(ta)) || !(sb || isNum(tb))) fail(T("non posso unire questi due valori", "I cannot join these two values"), line);
        if (op === "+") return compose([a, b], function (f, x, y) { return (sa ? x : str(x, ta)) + (sb ? y : str(y, tb)); }, "String", true);
        if (CMP[op]) { var cs = CMP[op]; return compose([a, b], function (f, x, y) { return cs(sa ? x : str(x, ta), sb ? y : str(y, tb)); }, "bool", true); }
        fail(T("l'operatore ", "the operator ") + op + T(" non funziona con i testi", " does not work with text"), line);
      }
      if (!isNum(ta) || !isNum(tb)) fail(T("l'operatore ", "the operator ") + op + T(" vuole due numeri, non ", " needs two numbers, not ") + typeName(isNum(ta) ? tb : ta), line);
      var t = promote(ta, tb);
      if (CMP[op]) {
        if (t === "ulong" || t === "uint") { a = conv(a, t, line); b = conv(b, t, line); }
        var cf = CMP[op];
        return compose([a, b], function (f, x, y) { return cf(x, y); }, "bool", true);
      }
      if (op === "<<" || op === ">>") t = promote(ta, "int");
      var fn = rawop(op, t, line);
      return compose([a, b], function (f, x, y) { return fn(x, y); }, t, true);
    }
    function store(left, right, op, line) {     // left = right, or left op= right
      var lv = left.lv;
      if (!lv) fail(left.ro ? left.name + T(" è una costante: il suo valore non si può cambiare", " is a constant: its value cannot be changed") : T("a sinistra di = ci vuole una variabile", "the left side of = must be a variable"), line);
      if (lv.ro) fail(left.name + T(" è dichiarata const: il suo valore non si può cambiare", " is declared const: its value cannot be changed"), line);
      var fn = null, rhs = right, lt = left.type;
      if (!op) rhs = conv(right, lt, line);
      else if (lt === "String") { if (op !== "+") fail(T("con i testi funziona solo +=", "only += works with text"), line); var rt = right.type; fn = function (old, v) { return old + (rt === "String" ? v : str(v, rt)); }; }
      else {
        if (!isNum(lt) || !isNum(right.type)) fail(T("l'operatore ", "the operator ") + op + T("= vuole due numeri", "= needs two numbers"), line);
        var t = op === "<<" || op === ">>" ? promote(lt, "int") : promote(lt, right.type), raw = rawop(op, t, line), w = WRAP[lt];
        fn = function (old, v) { return w(raw(old, v)); };
      }
      var rd = lv.read, wr = lv.write, q = lv.parts, out;
      if (q.length === 0) out = compose([rhs], fn ? function (f, v) { return wr(f, fn(rd(f), v)); } : function (f, v) { return wr(f, v); }, lt);
      else if (q.length === 1) out = compose([q[0], rhs], fn ? function (f, a, v) { return wr(f, a, fn(rd(f, a), v)); } : function (f, a, v) { return wr(f, a, v); }, lt);
      else out = compose([q[0], q[1], rhs], fn ? function (f, a, b, v) { return wr(f, a, b, fn(rd(f, a, b), v)); } : function (f, a, b, v) { return wr(f, a, b, v); }, lt);
      out.assigned = !op;
      return out;
    }
    function incdec(e, op, pre, line) {
      var lv = e.lv;
      if (!lv || lv.ro || !isNum(e.type)) fail(op + T(" funziona solo su una variabile numerica", " only works on a numeric variable"), line);
      var w = WRAP[e.type], d = op === "++" ? 1 : -1, rd = lv.read, wr = lv.write, q = lv.parts;
      if (q.length === 0) return compose([], pre ? function (f) { return wr(f, w(rd(f) + d)); } : function (f) { var o = rd(f); wr(f, w(o + d)); return o; }, e.type);
      if (q.length === 1) return compose([q[0]], pre ? function (f, a) { return wr(f, a, w(rd(f, a) + d)); } : function (f, a) { var o = rd(f, a); wr(f, a, w(o + d)); return o; }, e.type);
      return compose([q[0], q[1]], pre ? function (f, a, b) { return wr(f, a, b, w(rd(f, a, b) + d)); } : function (f, a, b) { var o = rd(f, a, b); wr(f, a, b, w(o + d)); return o; }, e.type);
    }
    function withLv(parts, read, write, type, name) {
      var e = compose(parts, read, type);
      e.lv = { parts: parts, read: read, write: write }; e.name = name;
      return e;
    }
    function symExpr(sym, name) {
      if (sym.k === "c") { var k = K(sym.v, sym.type); k.name = name; k.ro = true; return k; }
      var i = sym.i, e = sym.k === "g"
        ? withLv([], function () { return G[i]; }, function (f, v) { return (G[i] = v); }, sym.type, name)
        : withLv([], function (f) { return f[i]; }, function (f, v) { return (f[i] = v); }, sym.type, name);
      e.lv.ro = sym.ro;
      if (sym.cst) { e.c = true; e.v = sym.v; }
      return e;
    }
    function index(e, ix, line) {
      if (!isNum(ix.type) || ix.type === "float") fail(T("l'indice tra parentesi quadre deve essere un numero intero", "the index between square brackets must be a whole number"), line);
      var name = e.name || "array";
      if (e.type === "String") return compose([e, ix], function (f, s, i) { return i >= 0 && i < s.length ? s.charCodeAt(i) : 0; }, "char");
      if (!isArr(e.type)) fail(name + T(" non è un array: le parentesi quadre non si possono usare", " is not an array: square brackets cannot be used"), line);
      function at(a, i) {
        if (i < 0 || i >= a.length) M.fail(T("indice " + i + " fuori da " + name + ": ha " + a.length + " elementi, numerati da 0 a " + (a.length - 1), "index " + i + " is outside " + name + ": it has " + a.length + " elements, numbered 0 to " + (a.length - 1)));
        return i;
      }
      return withLv([e, ix], function (f, a, i) { return a[at(a, i)]; }, function (f, a, i, v) { return (a[at(a, i)] = v); }, e.type.a, name);
    }
    function member(e, tok) {
      var st = isStruct(e.type) && structs[e.type.s], name = tok.v;
      if (!st) fail(T("non posso leggere ." + name + " da un valore di tipo ", "I cannot read ." + name + " from a value of type ") + typeName(e.type), tok.line);
      if (!st.f[name]) fail(e.type.s + T(" non ha un campo che si chiama ", " has no field called ") + name, tok.line);
      return withLv([e], function (f, o) { return o[name]; }, function (f, o, v) { return (o[name] = v); }, st.f[name], name);
    }
    function method(e, tok) {
      var name = tok.v, line = tok.line, targs = null, args, kids;
      if (isObj(e.type) && e.type.o === "FastLED" && name === "addLeds" && eat("<")) { targs = []; do targs.push(unary()); while (eat(",")); need(">"); }
      need("(");
      args = argList();
      if (e.type === "String") {
        var sm = STRING[name];
        if (!sm) fail(T("i testi non hanno il metodo ", "text has no method called ") + name + "()", line);
        var a0 = args[0], a1 = args[1], t0 = a0 && a0.type;
        function txt(x) { return typeof x === "number" ? (t0 === "char" ? String.fromCharCode(x) : str(x, t0)) : x; }
        var ops = { length: function (f, s) { return s.length; }, toInt: function (f, s) { return parseInt(s, 10) | 0; }, toFloat: function (f, s) { return parseFloat(s) || 0; },
          charAt: function (f, s, i) { return i >= 0 && i < s.length ? s.charCodeAt(i) : 0; }, indexOf: function (f, s, x) { return s.indexOf(txt(x)); }, substring: function (f, s, a, b) { return s.substring(a, b === undefined ? s.length : b); },
          equals: function (f, s, x) { return s === x ? 1 : 0; }, equalsIgnoreCase: function (f, s, x) { return s.toLowerCase() === String(x).toLowerCase() ? 1 : 0; }, startsWith: function (f, s, x) { return s.indexOf(x) === 0 ? 1 : 0; },
          endsWith: function (f, s, x) { return s.slice(-String(x).length) === x ? 1 : 0; }, c_str: function (f, s) { return s; }, isEmpty: function (f, s) { return s.length ? 0 : 1; },
          trim: function (f, s) { return s.trim(); }, toUpperCase: function (f, s) { return s.toUpperCase(); }, toLowerCase: function (f, s) { return s.toLowerCase(); },
          replace: function (f, s, a, b) { return s.split(txt(a)).join(typeof b === "number" ? String.fromCharCode(b) : b); }, concat: function (f, s, x) { return s + txt(x); }, remove: function (f, s, i, n) { return s.slice(0, i) + (n === undefined ? "" : s.slice(i + n)); } };
        var val = compose([e].concat(args), ops[name], sm === "=" ? "String" : sm);
        return sm === "=" ? store(e, val, "", line) : val;
      }
      if (!isObj(e.type)) fail(T("non posso chiamare ." + name + "() su un valore di tipo ", "I cannot call ." + name + "() on a value of type ") + typeName(e.type), line);
      var ret = CLASSES[e.type.o][name];
      if (ret === undefined) fail(T("il simulatore non conosce ", "the simulator does not know ") + (e.name || e.type.o) + "." + name + "()", line);
      if (ret.slice(0, 2) === "p:") {
        var tag = args[0] ? args[0].type : "String";
        if (typeof tag !== "string") fail(T("non si può stampare un intero array o una struct in un colpo solo: stampa un elemento alla volta", "an array or a struct cannot be printed in one go: print one element at a time"), line);
        return compose([e].concat(args), function (f, o, a, b) { return o[name](a, tag, b); }, "void");
      }
      kids = [e].concat(targs || [], args);
      return compose(kids, function (f, o, a, b, c, d, g, h) { return o[name](a, b, c, d, g, h); }, ret);
    }
    function argList() {                        // after "(": the values up to ")"
      var args = [];
      if (eat(")")) return args;
      do {
        if (tk().t === "id" && funcs[tk().v] && (isOp(",", 1) || isOp(")", 1))) args.push(K(funcs[toks[p++].v], "fn"));   // the name of a function, as attachInterrupt wants it
        else args.push(assign());
      } while (eat(","));
      need(")");
      return args;
    }
    function call(name, args, line) {
      var fn = funcs[name], i;
      if (fn) {
        if (args.length !== fn.params.length) fail(T("la funzione " + name + "() vuole " + fn.params.length + " valori tra parentesi, qui ce ne sono " + args.length, "the function " + name + "() takes " + fn.params.length + " values in brackets, here there are " + args.length), line);
        var n = args.length, kids = args.map(function (a, i) { return fn.params[i].ref ? a : conv(a, fn.params[i].type, line); });
        return { gen: true, type: fn.ret, ev: function* (f) {
          var nf = new Array(fn.nslots);
          for (var i = 0; i < n; i++) nf[i] = kids[i].gen ? yield* kids[i].ev(f) : kids[i].ev(f);
          if (++M.depth > 120) M.fail(T("la funzione " + name + "() continua a richiamare se stessa senza fermarsi mai", "the function " + name + "() keeps calling itself and never stops"));
          var r = yield* fn.body(nf);
          M.depth--;
          return r === undefined ? 0 : r.v;
        } };
      }
      var b = BI[name];
      if (!b) fail(T("non conosco nessuna funzione che si chiama ", "I do not know any function called ") + name + "()" + hint(name), line);
      var min = b[2], max = b[3] === undefined ? min : b[3];
      if (args.length < min || args.length > max) fail(name + "()" + T(" vuole " + (min === max ? min : "da " + min + " a " + max) + " valori tra parentesi, qui ce ne sono ", " takes " + (min === max ? min : min + " to " + max) + " values in brackets, here there are ") + args.length, line);
      for (i = 0; i < args.length; i++) if (!isNum(args[i].type) && !b[4]) fail(name + "()" + T(" vuole dei numeri tra parentesi", " takes numbers in brackets"), line);
      var impl = b[1], ret = typeof b[0] === "function" ? b[0](args.map(function (a) { return a.type; })) : b[0];
      return compose(args, function (f, a, c, d, g, h) { return impl(a, c, d, g, h); }, ret);
    }
    function construct(type, args, line) {      // int(x), String(x, 2), CRGB(255, 0, 0)
      if (isNum(type)) { if (args.length !== 1) fail(typeName(type) + "()" + T(" vuole un solo valore", " takes one value only"), line); return conv(args[0], type, line); }
      if (type === "String") {
        if (!args.length) return K("", "String");
        var t = args[0].type;
        if (t === "String") return args[0];
        if (!isNum(t)) fail(T("non posso trasformare in testo un valore di tipo ", "I cannot turn into text a value of type ") + typeName(t), line);
        return compose(args, function (f, x, n) { return str(x, t, n); }, "String", true);
      }
      if (isStruct(type) && type.s === "CRGB") return args.length === 1 ? compose(args, function (f, c) { return rgb(c); }, type) : compose(args, function (f, r, g, b) { return { r: r & 255, g: g & 255, b: b & 255 }; }, type);
      fail(T("qui non posso creare un valore di tipo ", "I cannot create a value of type ") + typeName(type) + T(" in questo modo", " here in this way"), line);
    }

    // ---- expressions, from the loosest operator to the tightest
    function expr() { return assign(); }
    function assign() {
      var left = ternary(), t = tk();
      if (t.t === "op" && Object.prototype.hasOwnProperty.call(ASSIGN, t.v)) { p++; return store(left, assign(), ASSIGN[t.v], t.line); }
      return left;
    }
    function ternary() {
      var c = binary(1), line = tk().line;
      if (!eat("?")) return c;
      var a = assign(); need(":");
      var b = ternary(), type = isNum(a.type) && isNum(b.type) ? promote(a.type, b.type) : a.type;
      if (!isNum(a.type)) b = conv(b, a.type, line);
      var ce = c.ev, ae = a.ev, be = b.ev;
      if (c.gen || a.gen || b.gen) return { gen: true, type: type, ev: function* (f) { return (c.gen ? yield* ce(f) : ce(f)) ? (a.gen ? yield* ae(f) : ae(f)) : (b.gen ? yield* be(f) : be(f)); } };
      return { type: type, ev: function (f) { return ce(f) ? ae(f) : be(f); } };
    }
    function binary(min) {
      var left = unary();
      for (;;) {
        var t = tk(), prec = t.t === "op" ? PREC[t.v] : 0;
        if (!prec || prec < min) return left;
        p++;
        left = binop(t.v, left, binary(prec + 1), t.line);
      }
    }
    function unary() {
      var t = tk(), e, w;
      if (t.t === "op") {
        if (t.v === "-" || t.v === "+" || t.v === "~") {
          p++; e = unary();
          if (!isNum(e.type)) fail(T("l'operatore ", "the operator ") + t.v + T(" vuole un numero", " needs a number"), t.line);
          var ty = promote(e.type, "int"); w = WRAP[ty];
          return compose([e], t.v === "-" ? function (f, x) { return w(-x); } : t.v === "~" ? function (f, x) { return w(~x); } : function (f, x) { return x; }, ty, true);
        }
        if (t.v === "!") { p++; e = unary(); return compose([e], function (f, x) { return x ? 0 : 1; }, "bool", true); }
        if (t.v === "++" || t.v === "--") { p++; return incdec(unary(), t.v, true, t.line); }
        if (t.v === "&") { p++; return unary(); }                              // the address of an object: here objects already travel by reference
        if (t.v === "*") fail(T("il simulatore non gestisce i puntatori (*): usa un array o una variabile", "the simulator does not handle pointers (*): use an array or a variable"), t.line);
        if (t.v === "(") {                                                     // (float) x
          var save = p; p++;
          var cast = tryType();
          if (cast && eat(")")) return construct(cast.type, [unary()], t.line);
          p = save;
        }
      }
      if (t.t === "id" && t.v === "sizeof") {
        p++;
        var paren = eat("("), st = paren ? tryType() : null, size = st ? sizeOf(st.type) : sizeOf((paren ? expr() : unary()).type);
        if (paren) need(")");
        return K(size, "uint");
      }
      return postfix();
    }
    function postfix() {
      var e = primary();
      for (;;) {
        var t = tk();
        if (t.t !== "op") return e;
        if (t.v === "[") { p++; var ix = expr(); need("]"); e = index(e, ix, t.line); }
        else if (t.v === "." || t.v === "->") {
          p++;
          var nm = tk();
          if (nm.t !== "id") fail(T("dopo il punto ci vuole un nome", "a name is needed after the dot"), nm.line);
          p++;
          e = isOp("(") || (isOp("<") && nm.v === "addLeds") ? method(e, nm) : member(e, nm);
        }
        else if (t.v === "++" || t.v === "--") { p++; e = incdec(e, t.v, false, t.line); }
        else return e;
      }
    }
    function primary() {
      var t = tk();
      if (t.t === "num") { p++; return K(t.v, t.ty); }
      if (t.t === "str") { p++; var s = t.v; while (tk().t === "str") s += toks[p++].v; return K(s, "String"); }
      if (t.t === "op" && t.v === "(") { p++; var e = expr(); need(")"); return e; }
      if (t.t !== "id") fail(T("qui mi aspettavo un valore e invece c'è ", "here I expected a value and instead there is ") + show(t), t.t === "eof" ? toks[Math.max(0, p - 1)].line : t.line);
      var ty = tryType();
      if (ty) {
        if (eat("(")) return construct(ty.type, argList(), t.line);
        if (eat("::")) {
          var m = toks[p++];
          if (!isStruct(ty.type) || ty.type.s !== "CRGB" || !(m.v in COLORS)) fail(T("non conosco ", "I do not know ") + t.v + "::" + m.v, t.line);
          return compose([], function () { return rgb(COLORS[m.v]); }, ty.type);
        }
        fail(t.v + T(" è il nome di un tipo: qui serviva un valore", " is the name of a type: a value was needed here"), t.line);
      }
      p++;
      if (eat("(")) return call(t.v, argList(), t.line);
      var sym = lookup(t.v);
      if (!sym) fail(funcs[t.v] ? t.v + T(" è una funzione: per chiamarla servono le parentesi, ", " is a function: calling it takes brackets, ") + t.v + "()" : T("non conosco ", "I do not know ") + t.v + T(": è una variabile mai dichiarata", ": it is a variable that was never declared") + hint(t.v), t.line);
      return symExpr(sym, t.v);
    }

    // ---- Arduino's own functions: [type returned, what it does, fewest values, most values, accepts text]
    function first(types) { return isNum(types[0]) ? types[0] : "int"; }
    function wide(types) { return types.reduce(function (a, b) { return isNum(b) ? promote(a, b) : a; }, "int"); }
    var math = function (fn, n) { return ["float", fn, n || 1]; };
    var BI = {
      pinMode: ["void", function (a, b) { M.pinMode(a, b); }, 2], digitalWrite: ["void", function (a, b) { M.digitalWrite(a, b); }, 2], digitalRead: ["int", function (a) { return M.digitalRead(a); }, 1],
      analogRead: ["int", function (a) { return M.analogRead(a); }, 1], analogWrite: ["void", function (a, b) { M.analogWrite(a, b); }, 2], analogReference: ["void", function () {}, 1],
      delay: ["void", function (a) { M.t += (a >>> 0) * 1000; }, 1], delayMicroseconds: ["void", function (a) { M.t += a & 65535; }, 1],   // a negative time, taken as unsigned as on the board, is a very long one
      millis: ["ulong", function () { return Math.floor(M.t / 1000) >>> 0; }, 0], micros: ["ulong", function () { return (Math.floor(M.t / 4) * 4) >>> 0; }, 0],
      tone: ["void", function (a, b, c) { M.tone(a, b, c); }, 2, 3], noTone: ["void", function (a) { M.tone(a, 0); }, 1], pulseIn: ["ulong", function (a, b, c) { return M.pulseIn(a, b, c); }, 2, 3],
      shiftOut: ["void", function (d, c, o, v) { for (var i = 0; i < 8; i++) { M.digitalWrite(d, o ? v >> (7 - i) & 1 : v >> i & 1); M.digitalWrite(c, 1); M.digitalWrite(c, 0); } }, 4],
      attachInterrupt: ["void", function (a, b, c) { M.attach(a, b, c); }, 3, 3, true], detachInterrupt: ["void", function (a) { M.attach(a, null); }, 1],
      digitalPinToInterrupt: ["int", function (a) { return a === 2 ? 0 : a === 3 ? 1 : -1; }, 1], interrupts: ["void", function () {}, 0], noInterrupts: ["void", function () {}, 0],
      map: ["long", function (x, a, b, c, d) { if ((b | 0) === (a | 0)) M.fail(T("map(): i due estremi di partenza sono uguali, quindi divide per zero", "map(): the two starting bounds are equal, so it divides by zero")); return (Math.trunc(((x | 0) - (a | 0)) * ((d | 0) - (c | 0)) / ((b | 0) - (a | 0))) + (c | 0)) | 0; }, 5],
      constrain: [wide, function (x, a, b) { return x < a ? a : x > b ? b : x; }, 3], min: [wide, function (a, b) { return a < b ? a : b; }, 2], max: [wide, function (a, b) { return a > b ? a : b; }, 2],
      abs: [first, function (x) { return x < 0 ? -x : x; }, 1], sq: [first, function (x) { return x * x; }, 1], round: ["long", function (x) { return Math.round(x) | 0; }, 1],
      sqrt: math(Math.sqrt), sin: math(Math.sin), cos: math(Math.cos), tan: math(Math.tan), asin: math(Math.asin), acos: math(Math.acos), atan: math(Math.atan), atan2: math(Math.atan2, 2), pow: math(Math.pow, 2),
      exp: math(Math.exp), log: math(Math.log), log10: math(function (x) { return Math.log(x) / Math.LN10; }), floor: math(Math.floor), ceil: math(Math.ceil), fabs: math(Math.abs), fmod: math(function (a, b) { return a % b; }, 2),
      radians: math(function (x) { return x * Math.PI / 180; }), degrees: math(function (x) { return x * 180 / Math.PI; }),
      isnan: ["bool", function (x) { return x !== x ? 1 : 0; }, 1], isinf: ["bool", function (x) { return x === Infinity || x === -Infinity ? 1 : 0; }, 1],
      random: ["long", function (a, b) { if (b === undefined) { b = a; a = 0; } return b <= a ? a : a + Math.floor(Math.random() * (b - a)); }, 1, 2], randomSeed: ["void", function () {}, 1],
      bitRead: ["int", function (x, n) { return x >> n & 1; }, 2], bit: ["ulong", function (n) { return (1 << n) >>> 0; }, 1], lowByte: ["byte", function (x) { return x & 255; }, 1], highByte: ["byte", function (x) { return x >> 8 & 255; }, 1],
      isDigit: ["bool", function (c) { return c >= 48 && c <= 57 ? 1 : 0; }, 1], isAlpha: ["bool", function (c) { return (c >= 65 && c <= 90) || (c >= 97 && c <= 122) ? 1 : 0; }, 1], isSpace: ["bool", function (c) { return c === 32 || (c >= 9 && c <= 13) ? 1 : 0; }, 1],
      toupper: ["int", function (c) { return c >= 97 && c <= 122 ? c - 32 : c; }, 1], tolower: ["int", function (c) { return c >= 65 && c <= 90 ? c + 32 : c; }, 1],
      F: [function (t) { return t[0]; }, function (x) { return x; }, 1, 1, true], pgm_read_byte: [function (t) { return t[0]; }, function (x) { return x; }, 1, 1, true], pgm_read_word: [function (t) { return t[0]; }, function (x) { return x; }, 1, 1, true],
      CHSV: [function () { return userTypes.CRGB; }, function (h, s, v) { return hsv(h, s, v); }, 3],
      fill_solid: ["void", function (leds, n, c) { for (var i = 0; i < n && i < leds.length; i++) leds[i] = Object.assign({}, c); }, 3, 3, true],
      fill_rainbow: ["void", function (leds, n, h, d) { for (var i = 0; i < n && i < leds.length; i++) leds[i] = hsv(h + i * d, 255, 255); }, 4, 4, true]
    };

    // ---- declarations
    function initValue(type, line) {            // one value, or a { list } for an array or a struct
      if (!eat("{")) return conv(assign(), type, line);
      var kids = [], st = isStruct(type) && structs[type.s];
      if (!isArr(type) && !st) fail(T("le parentesi graffe servono solo per dare i valori a un array o a una struct", "curly brackets are only for giving values to an array or a struct"), line);
      while (!eat("}")) {
        if (st && kids.length >= st.order.length) fail(T("troppi valori per ", "too many values for ") + type.s, line);
        kids.push(initValue(st ? st.f[st.order[kids.length]] : type.a, line));
        if (!eat(",") && !isOp("}")) fail(T("tra i valori ci vuole una virgola", "a comma is needed between the values"), tk().line);
      }
      kids.forEach(function (k) { if (k.gen) fail(T("dentro una lista di valori non si può chiamare una funzione", "a function cannot be called inside a list of values"), line); });
      var n = kids.length, evs = kids.map(function (k) { return k.ev; });
      if (st) { var rest = st.order.slice(n).map(function (k) { return zero(st.f[k], line); }); return { type: type, ev: function (f) { var o = {}; for (var i = 0; i < st.order.length; i++) o[st.order[i]] = i < n ? evs[i](f) : rest[i - n](); return o; } }; }
      if (type.n == null) type.n = n;
      if (n > type.n) fail(T("l'array ha " + type.n + " posti, ma tra le graffe ci sono " + n + " valori", "the array has " + type.n + " places, but there are " + n + " values between the brackets"), line);
      var size = type.n, fill = n < size ? zero(type.a, line) : null;
      return { type: type, ev: function (f) { var a = new Array(size); for (var i = 0; i < size; i++) a[i] = i < n ? evs[i](f) : fill(); return a; } };
    }
    function setter(sym, init, line) {         // the statement that gives a variable its first value
      var slot = sym.i, ie = init.ev;
      if (sym.k === "g") return init.gen ? { gen: true, run: function* (f) { G[slot] = yield* ie(f); }, line: line } : { run: function (f) { G[slot] = ie(f); }, line: line };
      return init.gen ? { gen: true, run: function* (f) { f[slot] = yield* ie(f); }, line: line } : { run: function (f) { f[slot] = ie(f); }, line: line };
    }
    function declarators(ty, line) {            // "int a = 1, b[3];" after the type: returns the statements that give the first values
      var out = [];
      do {
        eat("&");
        var nt = tk();
        if (nt.t !== "id") fail(T("dopo il tipo ci vuole il nome della variabile", "the name of the variable is needed after the type"), nt.line);
        p++;
        var type = ty.type, dims = [], init, isObject = isObj(type);
        while (eat("[")) {
          if (eat("]")) { dims.push(null); continue; }
          var d = expr();
          if (!d.c) fail(T("la dimensione di un array deve essere un numero fisso: usa un numero o una costante const", "the size of an array must be a fixed number: use a number or a const constant"), nt.line);
          dims.push(d.v); need("]");
        }
        if (type === "char" && dims.length === 1) type = "String";            // char text[20] is handled as a piece of text
        else for (var i = dims.length - 1; i >= 0; i--) type = { a: type, n: dims[i] };
        if (isObject && !dims.length) {         // a library object: Servo motor; or LiquidCrystal_I2C lcd(0x27, 16, 2);
          var args = eat("(") ? argList() : [], cls = type.o;
          init = compose(args, function (f, a, b, c, d2, g) { return M.make(cls, [a, b, c, d2, g]); }, type);
        }
        else if (eat("=")) init = initValue(type, nt.line);
        else if (isOp("{")) init = initValue(type, nt.line);
        else { var z = zero(type, nt.line); init = { type: type, ev: z }; }
        var isStatic = ty.isStatic && cur, keep = cur;
        if (isStatic) cur = null;               // a static local lives with the globals, but only this block can see it
        var sym = declare(nt.v, type, nt.line, ty.isConst);
        if (isStatic) { delete scope.v[nt.v]; cur = keep; scope.v[nt.v] = sym; }
        if (ty.isConst && init.c && isNum(type)) { sym.cst = true; sym.v = init.v; }
        var stmt = setter(sym, init, nt.line);
        if (sym.k === "g") { ginit.push(stmt); if (!isObject && !ty.isConst && !isStatic) watch.push({ name: nt.v, i: sym.i, type: type }); }
        else out.push(stmt);
      } while (eat(","));
      return out;
    }

    // ---- statements: { run, gen, line }
    function runner(list) {                     // a sequence of statements; this is where time passes and where the program can be paused
      var n = list.length;
      return { gen: true, run: function* (f) {
        for (var i = 0; i < n; i++) {
          var s = list[i];
          M.line = s.line;
          if ((M.t += 2) >= M.lim) yield -1;
          var r = s.gen ? yield* s.run(f) : s.run(f);
          if (r !== undefined) return r;
        }
      } };
    }
    function block(open) {                      // after "{"
      scope = { v: Object.create(null), up: scope };
      var list = [];
      while (!eat("}")) {
        if (tk().t === "eof") fail(T("manca una parentesi graffa } per chiudere quella aperta qui", "a curly bracket } is missing to close the one opened here"), open);
        list.push(statement());
      }
      scope = scope.up;
      var r = runner(list);
      r.line = open;
      return r;
    }
    function body() {                           // the statement controlled by an if or a loop, always as a runner
      var line = tk().line;
      if (eat("{")) return block(line);
      if (isOp(";")) warnings.push({ line: line, message: T("c'è un punto e virgola subito dopo la parentesi: l'istruzione che segue non è controllata da questa riga", "there is a semicolon right after the bracket: the statement that follows is not controlled by this line") });
      scope = { v: Object.create(null), up: scope };
      var s = statement();
      scope = scope.up;
      return runner([s]);
    }
    function condition() {
      need("(");
      var line = tk().line, c = expr();
      need(")");
      if (c.assigned) warnings.push({ line: line, message: T("qui c'è un = da solo, che assegna un valore: per confrontare ci vuole ==", "there is a single = here, which assigns a value: comparing takes ==") });
      return c;
    }
    function exprList(stop) {                   // "i++, j--" in the header of a for
      var list = [];
      if (!isOp(stop)) do list.push(expr()); while (eat(","));
      return list;
    }
    function runAll(list) {
      var n = list.length;
      if (list.some(function (e) { return e.gen; })) return { gen: true, run: function* (f) { for (var i = 0; i < n; i++) { if (list[i].gen) yield* list[i].ev(f); else list[i].ev(f); } } };
      if (n === 1) { var only = list[0].ev; return { run: function (f) { only(f); } }; }
      return { run: function (f) { for (var i = 0; i < n; i++) list[i].ev(f); } };
    }
    function statement() {
      var t = tk(), line = t.line, c, b, s;
      if (t.t === "op" && t.v === "{") { p++; return block(line); }
      if (t.t === "op" && t.v === ";") { p++; return { run: function () {}, line: line }; }
      if (t.t === "id") switch (t.v) {
        case "if":
          p++; c = condition(); b = body();
          var el = null;
          if (isId("else")) { p++; el = body(); }
          var ce = c.ev, cg = c.gen, th = b.run, er = el && el.run;
          return { gen: true, line: line, run: function* (f) { if (cg ? yield* ce(f) : ce(f)) return yield* th(f); if (er) return yield* er(f); } };
        case "while":
          p++; c = condition(); b = body();
          return loop(null, c, null, b, line, false);
        case "do":
          p++; b = body();
          if (!isId("while")) fail(T("dopo il blocco di un do ci vuole while (...);", "after the block of a do there must be while (...);"), tk().line);
          p++; c = condition(); need(";");
          return loop(null, c, null, b, line, true);
        case "for":
          p++; need("(");
          scope = { v: Object.create(null), up: scope };
          var ty = tryType();
          if (ty && tk().t === "id" && isOp(":", 1)) {                          // for (int pin : PINS): once for every element of an array
            var vn = toks[p].v;
            p += 2;
            var arr = expr();
            need(")");
            if (!isArr(arr.type)) fail(T("dopo i due punti ci vuole un array", "an array is needed after the colon"), line);
            var slot = declare(vn, ty.type, line).i, ae = arr.ev, cv = isNum(ty.type) && isNum(arr.type.a) ? WRAP[ty.type] : function (x) { return x; };
            b = body();
            scope = scope.up;
            var each = b.run;
            return { gen: true, line: line, run: function* (f) {
              var a = ae(f);
              for (var i = 0; i < a.length; i++) {
                f[slot] = cv(a[i]);
                var r = yield* each(f);
                if (r !== undefined) { if (r === BRK) return; if (r !== CNT) return r; }
                M.line = line;
                if ((M.t += 1) >= M.lim) yield -1;
              }
            } };
          }
          var init = ty ? declarators(ty, line) : [runAll(exprList(";"))];
          need(";");
          c = isOp(";") ? null : expr(); need(";");
          var upd = runAll(exprList(")")); need(")");
          b = body();
          scope = scope.up;
          return loop(init, c, upd, b, line, false);
        case "switch":
          p++; need("(");
          var disc = expr(); need(")"); need("{");
          if (disc.gen) fail(T("tra le parentesi di switch non si può chiamare una funzione: salva prima il valore in una variabile", "a function cannot be called in the brackets of switch: store the value in a variable first"), line);
          scope = { v: Object.create(null), up: scope };
          var list = [], cases = [], dflt = -1;
          while (!eat("}")) {
            if (tk().t === "eof") fail(T("manca la } che chiude lo switch", "the } that closes the switch is missing"), line);
            if (isId("case")) { p++; var k = expr(); if (!k.c) fail(T("dopo case ci vuole un valore fisso", "case needs a fixed value"), tk().line); need(":"); cases.push([k.v, list.length]); }
            else if (isId("default")) { p++; need(":"); dflt = list.length; }
            else list.push(statement());
          }
          scope = scope.up;
          var de = disc.ev, nl = list.length;
          return { gen: true, line: line, run: function* (f) {
            var v = de(f), start = dflt, i;
            for (i = 0; i < cases.length; i++) if (cases[i][0] === v) { start = cases[i][1]; break; }
            if (start < 0) return;
            for (i = start; i < nl; i++) {
              var s = list[i];
              M.line = s.line;
              if ((M.t += 2) >= M.lim) yield -1;
              var r = s.gen ? yield* s.run(f) : s.run(f);
              if (r !== undefined) return r === BRK ? undefined : r;
            }
          } };
        case "return":
          p++;
          if (eat(";")) { var none = { v: 0 }; return { line: line, run: function () { return none; } };  }
          var e = conv(expr(), cur.ret === "void" ? fail(T("questa funzione è void: non può restituire un valore", "this function is void: it cannot return a value"), line) : cur.ret, line), ee = e.ev;
          need(";");
          return e.gen ? { gen: true, line: line, run: function* (f) { return { v: yield* ee(f) }; } } : { line: line, run: function (f) { return { v: ee(f) }; } };
        case "break": p++; need(";"); return { line: line, run: function () { return BRK; } };
        case "continue": p++; need(";"); return { line: line, run: function () { return CNT; } };
        case "else": fail(T("questo else non ha un if a cui attaccarsi: controlla le parentesi graffe", "this else has no if to attach to: check the curly brackets"), line); break;
        case "void":
          fail(T("qui comincia una nuova funzione, ma quella di prima non è ancora chiusa: manca una } più sopra", "a new function starts here, but the one before is not closed yet: a } is missing above"), line); break;
        case "struct": case "enum": case "class":
          if (t.v !== "struct" || isOp("{", 2)) fail(T("questo va scritto fuori dalle funzioni, in cima al programma", "this must be written outside the functions, at the top of the program"), line);
      }
      var dt = tryType();
      if (dt) {
        if (isOp("(", 1) && tk().t === "id" && !isObj(dt.type)) fail(T("una funzione non si può scrivere dentro un'altra: forse manca una } più sopra", "a function cannot be written inside another one: maybe a } is missing above"), line);
        var inits = declarators(dt, line);
        need(";");
        if (inits.length === 1) return inits[0];
        return inits.some(function (x) { return x.gen; })
          ? { gen: true, line: line, run: function* (f) { for (var i = 0; i < inits.length; i++) { if (inits[i].gen) yield* inits[i].run(f); else inits[i].run(f); } } }
          : { line: line, run: function (f) { for (var i = 0; i < inits.length; i++) inits[i].run(f); } };
      }
      var x = expr();
      need(";");
      s = runAll([x]); s.line = line;
      return s;
    }
    function loop(init, c, upd, b, line, bodyFirst) {
      var ce = c && c.ev, cg = c && c.gen, br = b.run, n = init ? init.length : 0;
      return { gen: true, line: line, run: function* (f) {
        for (var i = 0; i < n; i++) { if (init[i].gen) yield* init[i].run(f); else init[i].run(f); }
        for (var first = bodyFirst;; first = false) {
          if (!first && ce && !(cg ? yield* ce(f) : ce(f))) return;
          var r = yield* br(f);
          if (r !== undefined) { if (r === BRK) return; if (r !== CNT) return r; }
          if (upd) { if (upd.gen) yield* upd.run(f); else upd.run(f); }
          M.line = line;
          if ((M.t += 1) >= M.lim) yield -1;
        }
      } };
    }

    // ---- the top of the program: structs, enums, global variables, functions
    function params() {                         // after "(": the list of parameters
      var list = [];
      if (eat(")")) return list;
      if (isId("void") && isOp(")", 1)) { p += 2; return list; }
      do {
        var ty = tryType();
        if (!ty) fail(T("qui ci vuole il tipo di un parametro, come int o float", "the type of a parameter is needed here, such as int or float"), tk().line);
        var ref = eat("&"), name = tk().t === "id" ? toks[p++].v : "", type = ty.type;
        if (eat("[")) { while (!eat("]")) p++; type = { a: type, n: null }; }
        if (ref && isNum(type)) fail(T("il simulatore non gestisce i parametri passati per riferimento (&) quando sono numeri: restituisci il valore con return", "the simulator does not handle parameters passed by reference (&) when they are numbers: give the value back with return"), tk().line);
        list.push({ name: name, type: type, ref: ref || isArr(type) || isObj(type) });
      } while (eat(","));
      need(")");
      return list;
    }
    function prescan() {                        // the names of the types and of the functions, so that they can be used before they are written
      var depth = 0, i;
      for (i = 0; i < toks.length - 2; i++) if (toks[i].t === "id" && (toks[i].v === "struct" || toks[i].v === "enum") && toks[i + 1].t === "id" && toks[i + 2].t === "op" && toks[i + 2].v === "{")
        userTypes[toks[i + 1].v] = toks[i].v === "enum" ? "int" : { s: toks[i + 1].v };
      for (p = 0; tk().t !== "eof";) {
        var t = tk();
        if (t.t === "op" && (t.v === "{" || t.v === "}")) { depth += t.v === "{" ? 1 : -1; p++; continue; }
        if (depth === 0 && t.t === "id" && t.v !== "struct" && t.v !== "enum") {
          var save = p, ty = tryType();
          if (ty && tk().t === "id" && isOp("(", 1) && !isObj(ty.type)) {
            var name = toks[p].v, line = toks[p].line;
            p += 2;
            var ps = params();
            if (isOp("{") || isOp(";")) funcs[name] = { name: name, ret: ty.type, params: ps, nslots: 0, body: null, line: line };
            continue;
          }
          p = ty ? p : save + 1;
          continue;
        }
        p++;
      }
      p = 0;
    }
    function top() {
      var t = tk(), line = t.line;
      if (t.t === "op" && t.v === ";") { p++; return; }
      if (isId("typedef")) fail(T("il simulatore non gestisce typedef: scrivi direttamente struct Nome { ... };", "the simulator does not handle typedef: write struct Name { ... }; directly"), line);
      if (isId("class")) fail(T("il simulatore non gestisce le classi scritte da te: usa struct e funzioni", "the simulator does not handle classes you write yourself: use struct and functions"), line);
      if (isId("struct") && isOp("{", 2)) {
        p++;
        var name = toks[p++].v, st = structs[name] = { f: {}, order: [] };
        p++;
        while (!eat("}")) {
          var fty = tryType();
          if (!fty) fail(T("dentro una struct ci vanno solo i campi, ognuno con il suo tipo", "a struct holds only fields, each with its type"), tk().line);
          do {
            var fn = toks[p++], ft = fty.type;
            if (fn.t !== "id") fail(T("qui ci vuole il nome di un campo", "the name of a field is needed here"), fn.line);
            if (eat("[")) { var d = expr(); need("]"); ft = ft === "char" ? "String" : { a: ft, n: d.v }; }
            if (eat("=")) assign();
            st.f[fn.v] = ft; st.order.push(fn.v);
          } while (eat(","));
          need(";");
        }
        need(";");
        return;
      }
      if (isId("enum")) {
        p++;
        if (tk().t === "id") p++;
        need("{");
        var val = 0;
        while (!eat("}")) {
          var en = toks[p++];
          if (en.t !== "id") fail(T("dentro un enum ci vanno solo dei nomi separati da virgole", "an enum holds only names separated by commas"), en.line);
          if (eat("=")) { var ev = expr(); if (!ev.c) fail(T("il valore di un nome dell'enum deve essere fisso", "the value of an enum name must be fixed"), en.line); val = ev.v; }
          scope.v[en.v] = { k: "c", v: val++, type: "int" };
          if (!eat(",") && !isOp("}")) fail(T("tra i nomi dell'enum ci vuole una virgola", "a comma is needed between the names of the enum"), tk().line);
        }
        need(";");
        return;
      }
      var ty = tryType();
      if (!ty) fail(T("qui, fuori dalle funzioni, ci possono stare solo variabili e funzioni: non capisco ", "here, outside the functions, there can only be variables and functions: I do not understand ") + show(t) + (t.t === "id" ? hint(t.v) : ""), line);
      if (tk().t === "id" && isOp("(", 1) && !isObj(ty.type)) {
        var fname = toks[p].v;
        p += 2;
        var ps = params(), fnc = funcs[fname];
        if (eat(";")) return;                   // only a prototype
        if (fnc.body) fail(T("la funzione " + fname + "() è scritta due volte", "the function " + fname + "() is written twice"), line);
        cur = fnc; fnc.nslots = 0; fnc.params = ps;
        scope = { v: Object.create(null), up: scope };
        ps.forEach(function (q) { if (q.name) declare(q.name, q.type, line); else cur.nslots++; });
        var open = tk().line;
        need("{");
        fnc.body = block(open).run;
        scope = scope.up; cur = null;
        return;
      }
      declarators(ty, line);
      need(";");
    }

    lx.includes.forEach(function (inc) {
      if (HEADERS.indexOf(inc.name) < 0) fail(T("il simulatore non ha la libreria " + inc.name + ". Qui dentro ci sono Servo, LiquidCrystal_I2C, Adafruit_SSD1306, DHT, DallasTemperature, Adafruit_BME280, BH1750, Adafruit_NeoPixel, FastLED, Wire ed EEPROM",
        "the simulator does not have the library " + inc.name + ". In here there are Servo, LiquidCrystal_I2C, Adafruit_SSD1306, DHT, DallasTemperature, Adafruit_BME280, BH1750, Adafruit_NeoPixel, FastLED, Wire and EEPROM"), inc.line);
    });
    prescan();
    while (tk().t !== "eof") top();
    ["setup", "loop"].forEach(function (n) {
      if (!funcs[n] || !funcs[n].body) fail(T("manca la funzione " + n + "(): ogni sketch deve avere void setup() e void loop()", "the function " + n + "() is missing: every sketch must have void setup() and void loop()"), 1);
    });
    Object.keys(funcs).forEach(function (n) { if (!funcs[n].body) fail(T("la funzione " + n + "() è annunciata ma non è mai scritta", "the function " + n + "() is announced but never written"), funcs[n].line); });
    return { funcs: funcs, ginit: ginit, watch: watch, warnings: warnings, includes: lx.includes };
  }

  // ---------------------------------------------------------------- the machine: an Arduino Uno with things wired to it
  var PWM = { 3: 1, 5: 1, 6: 1, 9: 1, 10: 1, 11: 1 };
  function pinNo(x) { return typeof x === "string" ? (x[0] === "A" ? 14 + +x.slice(1) : +x) : x; }
  function Machine(circuit) {
    this.parts = (circuit || []).map(function (c) { var o = {}; for (var k in c) o[k] = c[k]; o.s = {}; return o; });
    this.eeprom = new Uint8Array(1024);
    this.reset();
  }
  var P = Machine.prototype;
  P.reset = function () {                       // as when the reset button is pressed: the parts stay, the program starts from nothing
    var M = this;
    M.t = 0; M.target = 0; M.lim = 0; M.line = 0; M.depth = 0; M.halt = false; M.main = null; M.G = [];
    M.mode = new Uint8Array(20); M.outv = new Uint8Array(20); M.pwm = new Int16Array(20).fill(-1);
    M.acc = new Float64Array(20); M.since = new Float64Array(20); M.level = new Float32Array(20); M.frameAt = 0;
    M.drive = {}; M.adc = {}; M.listen = {}; M.wave = {}; M.i2c = {}; M.isr = {};
    M.out = ""; M.rx = []; M.serialOn = false; M.txAt = -1e12; M.rxAt = -1e12; M.notes = [];
    M.objects = objects(M);
    M.parts.forEach(function (c) { var keep = c.s; c.s = {}; (PARTS[c.t] || function () {})(c, M, keep); });
  };
  P.fail = function (msg) { throw new SimError(this.line, msg); };
  P.note = function (key, msg) { for (var i = 0; i < this.notes.length; i++) if (this.notes[i].key === key) return; this.notes.push({ key: key, message: msg, line: this.line }); };
  P.now = function () { return Math.min(this.t, this.target); };
  P.chk = function (pin) { if (!(pin >= 0 && pin <= 19) || pin !== (pin | 0)) this.fail(T("il pin " + pin + " non esiste su Arduino Uno: i pin vanno da 0 a 13 e da A0 ad A5", "pin " + pin + " does not exist on an Arduino Uno: the pins go from 0 to 13 and from A0 to A5")); return pin; };
  P.find = function (type, key) {
    for (var i = 0; i < this.parts.length; i++) { var c = this.parts[i]; if (c.t === type && (key === undefined || pinNo(c.pin) === key || c.addr === key || pinNo(c.trig) === key)) return c; }
    return null;
  };
  P.cur = function (pin) { return this.pwm[pin] >= 0 ? this.pwm[pin] / 255 : this.outv[pin]; };
  P.setOut = function (pin, v, pwm) {
    if (this.outv[pin] === v && this.pwm[pin] === pwm) return;
    var t = this.t, was = this.outv[pin], ls = this.listen[pin];
    this.acc[pin] += this.cur(pin) * (t - this.since[pin]); this.since[pin] = t;
    this.outv[pin] = v; this.pwm[pin] = pwm;
    if (ls && was !== v) for (var i = 0; i < ls.length; i++) ls[i](v, t);
  };
  P.pinMode = function (pin, m) {
    this.chk(pin);
    if (m !== 0 && m !== 1 && m !== 2) this.fail(T("il secondo valore di pinMode deve essere INPUT, OUTPUT o INPUT_PULLUP", "the second value of pinMode must be INPUT, OUTPUT or INPUT_PULLUP"));
    var was = this.mode[pin];
    this.mode[pin] = m;
    if (m !== 1) this.setOut(pin, 0, -1);
    else if (was === 2) { this.setOut(pin, 1, -1); this.notes = this.notes.filter(function (n) { return n.key !== "mode" + pin; }); }   // a pin written HIGH while it was an input comes out HIGH
  };
  P.digitalWrite = function (pin, v) {
    this.chk(pin); v = v ? 1 : 0;
    if (this.mode[pin] !== 1) {
      this.mode[pin] = v ? 2 : 0;
      this.note("mode" + pin, T("Hai usato digitalWrite sul pin " + pin + " senza pinMode(" + pin + ", OUTPUT): il pin resta un ingresso e non accende niente.", "You used digitalWrite on pin " + pin + " without pinMode(" + pin + ", OUTPUT): the pin stays an input and lights nothing."));
      return;
    }
    this.setOut(pin, v, -1);
  };
  P.analogWrite = function (pin, v) {
    this.chk(pin); this.mode[pin] = 1; v = v < 0 ? 0 : v > 255 ? 255 : v | 0;
    if (!PWM[pin]) {
      this.note("pwm" + pin, T("Il pin " + pin + " non ha il PWM: analogWrite lo mette solo tutto acceso o tutto spento. I pin con il PWM sono 3, 5, 6, 9, 10 e 11.", "Pin " + pin + " has no PWM: analogWrite only turns it fully on or fully off. The pins with PWM are 3, 5, 6, 9, 10 and 11."));
      return this.setOut(pin, v >= 128 ? 1 : 0, -1);
    }
    this.setOut(pin, v > 0 ? 1 : 0, v === 0 || v === 255 ? -1 : v);
  };
  P.digitalRead = function (pin) {
    this.chk(pin);
    if (this.mode[pin] === 1) return this.outv[pin];
    var w = this.wave[pin];
    if (w) return this.t >= w[0] && this.t < w[1] ? 1 : 0;
    var d = this.drive[pin], v = d ? d() : null;
    if (v !== null && v !== undefined) return v;
    if (this.mode[pin] === 2) return 1;
    this.note("float" + pin, T("Il pin " + pin + " è un ingresso lasciato per aria: senza una resistenza di pull-up o di pull-down legge valori a caso.", "Pin " + pin + " is an input left floating: without a pull-up or pull-down resistor it reads random values."));
    return Math.random() < 0.5 ? 1 : 0;
  };
  P.analogRead = function (pin) {
    if (pin >= 0 && pin < 6) pin += 14;
    if (!(pin >= 14 && pin <= 19)) this.fail(T("analogRead funziona solo sui pin da A0 ad A5", "analogRead only works on pins A0 to A5"));
    this.t += 100;                              // a conversion takes about a tenth of a millisecond
    var a = this.adc[pin], d = this.drive[pin], v = a ? a() + (Math.random() - 0.5) * 1.6 : d && d() !== null ? d() * 1023 : 380 + 160 * Math.sin(this.t / 9e4 + pin) + Math.random() * 40;
    if (!a && !d) this.note("afloat" + pin, T("Al pin A" + (pin - 14) + " non è collegato niente: analogRead legge valori che vagano.", "Nothing is connected to pin A" + (pin - 14) + ": analogRead reads values that wander."));
    return v < 0 ? 0 : v > 1023 ? 1023 : Math.round(v);
  };
  P.pulseIn = function (pin, level, timeout) {
    this.chk(pin);
    var w = this.wave[pin];
    if (w && level && w[1] > this.t) { this.t = Math.max(this.t, w[1]); return Math.round(w[1] - w[0]) >>> 0; }
    this.t += timeout || 1e6;
    return 0;
  };
  P.tone = function (pin, f, dur) {
    this.chk(pin);
    var c = this.find("buzzer", pin);
    if (!c) return this.note("tone" + pin, T("tone() sul pin " + pin + ": lì non c'è collegato nessun buzzer.", "tone() on pin " + pin + ": no buzzer is connected there."));
    c.s.f = f > 0 ? f : 0; c.s.until = f > 0 && dur ? this.t + dur * 1000 : Infinity;
  };
  P.attach = function (n, fn, mode) {
    var pin = n === 0 ? 2 : n === 1 ? 3 : -1;
    if (pin < 0) this.fail(T("su Arduino Uno gli interrupt esterni sono solo sui pin 2 e 3: usa digitalPinToInterrupt(2) o digitalPinToInterrupt(3)", "on an Arduino Uno the external interrupts are only on pins 2 and 3: use digitalPinToInterrupt(2) or digitalPinToInterrupt(3)"));
    if (!fn) { delete this.isr[pin]; return; }
    if (!fn.body) this.fail(T("il secondo valore di attachInterrupt deve essere il nome di una tua funzione, senza parentesi", "the second value of attachInterrupt must be the name of one of your functions, without brackets"));
    this.isr[pin] = { fn: fn, mode: mode, last: this.digitalRead(pin) };
  };
  P.poke = function (pin, at) {                 // an input changed: if an interrupt watches that pin, its function runs now
    var q = this.isr[pin];
    if (!q || this.halt) return;
    var keep = this.t;
    if (at !== undefined) this.t = at;
    var v = this.digitalRead(pin), was = q.last;
    this.t = keep; q.last = v;
    if (v === was || !(q.mode === 1 || (q.mode === 3 && v) || (q.mode === 2 && !v))) return;
    var t = this.t, line = this.line, lim = this.lim;
    this.t = at === undefined ? this.now() : at; this.lim = Infinity;
    try { var g = q.fn.body(new Array(q.fn.nslots)); while (!g.next().done) { /* run to the end */ } }
    finally { this.t = t; this.line = line; this.lim = lim; }
  };
  P.press = function (c, down) {                // a button goes down or up: its contacts bounce, and an interrupt sees every bounce
    var pin = pinNo(c.pin), now = this.now();
    c.s.down = down; c.s.at = now; c.s.n = !down || c.bounce === false ? 1 : 1 + 2 * Math.floor(Math.random() * 3);   // closing, the contacts change level 1, 3 or 5 times within a few milliseconds; opening is clean
    for (var k = 0; k < c.s.n; k++) this.poke(pin, now + k * 800 + 1);
  };
  P.make = function (cls, args) { return LIBS[cls](this, args); };
  P.boot = function (prog) {
    var M = this;
    M.prog = prog;
    M.main = (function* () {
      for (var i = 0; i < prog.ginit.length; i++) { var s = prog.ginit[i]; M.line = s.line; if (s.gen) yield* s.run(null); else s.run(null); }
      yield* prog.funcs.setup.body(new Array(prog.funcs.setup.nslots));
      for (;;) {
        yield* prog.funcs.loop.body(new Array(prog.funcs.loop.nslots));
        M.line = prog.funcs.loop.line;
        if ((M.t += 4) >= M.lim) yield -1;
      }
    })();
  };
  P.advance = function (us) {                   // let simulated time pass, and the program run until it has caught up
    this.target += us;
    while (this.t < this.target && !this.halt) { this.lim = this.target; if (this.main.next().done) this.halt = true; }
  };
  P.step = function () {                        // run exactly one statement
    this.lim = -1;
    if (this.main.next().done) this.halt = true;
    if (this.target < this.t) this.target = this.t;
  };
  P.frame = function () {                       // how much each output was on, on average, since the last call
    var t = this.t, span = t - this.frameAt;
    for (var p = 0; p < 20; p++) {
      var c = this.cur(p);
      this.level[p] = span > 0 ? (this.acc[p] + c * (t - this.since[p])) / span : c;
      this.acc[p] = 0; this.since[p] = t;
    }
    this.frameAt = t;
  };
  P.send = function (text) { for (var i = 0; i < text.length; i++) this.rx.push(text.charCodeAt(i) & 255); this.rxAt = this.now(); };
  P.peek = function () {                        // the global variables, for the panel that shows them
    var G = this.G;
    return this.prog ? this.prog.watch.map(function (w) { return { name: w.name, type: w.type, value: G[w.i] }; }) : [];
  };

  // ---------------------------------------------------------------- the objects of the libraries
  function objects(M) {
    var wireTo = 0;
    function num(M2, pred) { var s = ""; while (M.rx.length && !pred(M.rx[0])) M.rx.shift(); while (M.rx.length && pred(M.rx[0])) s += String.fromCharCode(M.rx.shift()); return s; }
    return {
      Serial: {
        begin: function () { M.serialOn = true; }, end: function () { M.serialOn = false; }, flush: function () {}, setTimeout: function () {},
        print: function (v, tag, arg) {
          if (!M.serialOn) return M.note("serial", T("Serial.print non scrive niente finché nel setup non c'è Serial.begin(9600).", "Serial.print writes nothing until there is a Serial.begin(9600) in setup."));
          if (v !== undefined) M.out += str(v, tag, arg);
          M.txAt = M.t;
        },
        println: function (v, tag, arg) { this.print(v, tag, arg); if (M.serialOn) M.out += "\n"; },
        write: function (v) { if (M.serialOn) { M.out += typeof v === "string" ? v : String.fromCharCode(v & 255); M.txAt = M.t; } },
        available: function () { return M.rx.length; }, read: function () { return M.rx.length ? M.rx.shift() : -1; }, peek: function () { return M.rx.length ? M.rx[0] : -1; },
        readString: function () { var s = String.fromCharCode.apply(null, M.rx); M.rx.length = 0; return s; },
        readStringUntil: function (c) { var s = ""; while (M.rx.length) { var x = M.rx.shift(); if (x === c) break; s += String.fromCharCode(x); } return s; },
        parseInt: function () { return parseInt(num(M, function (c) { return (c >= 48 && c <= 57) || c === 45; }), 10) | 0; },
        parseFloat: function () { return parseFloat(num(M, function (c) { return (c >= 48 && c <= 57) || c === 45 || c === 46; })) || 0; }
      },
      Wire: { begin: function () {}, setClock: function () {}, beginTransmission: function (a) { wireTo = a; }, endTransmission: function () { return M.i2c[wireTo] ? 0 : 2; } },
      EEPROM: { read: function (a) { return M.eeprom[a & 1023]; }, write: function (a, v) { M.eeprom[a & 1023] = v; M.t += 3300; }, update: function (a, v) { if (M.eeprom[a & 1023] !== (v & 255)) { M.eeprom[a & 1023] = v; M.t += 3300; } }, length: function () { return 1024; } },
      FastLED: {
        leds: null, strip: null, bright: 255,
        addLeds: function (chip, pin, order, leds) { this.leds = leds; this.strip = M.find("neopixel", pin); if (!this.strip) M.note("np" + pin, T("Al pin " + pin + " non è collegata nessuna striscia di LED.", "No LED strip is connected to pin " + pin + ".")); },
        setBrightness: function (b) { this.bright = b & 255; }, clear: function () { if (this.leds) for (var i = 0; i < this.leds.length; i++) this.leds[i] = { r: 0, g: 0, b: 0 }; },
        show: function () { var k = this.bright / 255, s = this.strip; if (s && this.leds) s.s.px = this.leds.slice(0, s.n).map(function (c) { return [c.r * k, c.g * k, c.b * k]; }); M.t += 30 * (this.leds ? this.leds.length : 0); }
      }
    };
  }
  function missing(M, what, where) { M.note(what + where, T("Il programma usa " + what + ", ma nel circuito non c'è (" + where + ").", "The program uses " + what + ", but it is not in the circuit (" + where + ").")); }
  var LIBS = {
    Servo: function (M) {
      var c = null, angle = 90;
      return { attach: function (pin) { c = M.find("servo", pin); if (!c) missing(M, "un servo", "pin " + pin); else c.s.on = true; }, detach: function () { if (c) c.s.on = false; c = null; }, attached: function () { return c ? 1 : 0; },
        write: function (a) { angle = a < 0 ? 0 : a > 180 ? 180 : a; if (c) c.s.target = angle; }, writeMicroseconds: function (us) { this.write((us - 544) / (2400 - 544) * 180); }, read: function () { return Math.round(angle); } };
    },
    LiquidCrystal_I2C: function (M, a) {
      var c = M.i2c[a[0]], cols = a[1] || 16, rows = a[2] || 2, col = 0, row = 0;
      if (!c || c.t !== "lcd") { missing(M, "un display LCD", "I2C 0x" + (a[0] || 0).toString(16)); c = { s: {} }; }
      function clear() { c.s.rows = []; for (var r = 0; r < rows; r++) c.s.rows.push(new Array(cols + 1).join(" ")); col = row = 0; }
      function put(text) { for (var i = 0; i < text.length && col < cols; i++, col++) { var line = c.s.rows[row]; c.s.rows[row] = line.slice(0, col) + text[i] + line.slice(col + 1); } }
      var o = { init: function () { clear(); c.s.on = true; }, begin: function () { clear(); c.s.on = true; }, backlight: function () { c.s.light = true; }, noBacklight: function () { c.s.light = false; }, clear: function () { clear(); M.t += 2000; }, home: function () { col = row = 0; },
        setCursor: function (x, y) { col = x < 0 ? 0 : x; row = y < 0 ? 0 : y >= rows ? rows - 1 : y; }, print: function (v, tag, arg) { if (c.s.rows) put(str(v, tag, arg)); }, write: function (v) { if (c.s.rows) put(String.fromCharCode(v)); },
        display: function () { c.s.on = true; }, noDisplay: function () { c.s.on = false; }, cursor: function () {}, noCursor: function () {}, blink: function () {}, noBlink: function () {} };
      return o;
    },
    Adafruit_SSD1306: function (M, a) {
      var w = a[0] || 128, h = a[1] || 64, c = M.find("oled"), list = [], x = 0, y = 0, size = 1, color = 1;
      if (!c) { missing(M, "un display OLED", "I2C 0x3C"); c = { s: {} }; }
      function text(v, tag, arg, nl) { var s = v === undefined ? "" : str(v, tag, arg); list.push(["t", x, y, size, s, color]); x += s.length * 6 * size; if (nl) { x = 0; y += 8 * size; } }
      return { begin: function () { c.s.on = true; return 1; }, clearDisplay: function () { list = []; x = y = 0; }, display: function () { c.s.list = list.slice(); M.t += 25000; },
        setTextSize: function (s) { size = s < 1 ? 1 : s; }, setTextColor: function (k) { color = k ? 1 : 0; }, setCursor: function (cx, cy) { x = cx; y = cy; }, setRotation: function () {}, invertDisplay: function (i) { c.s.inv = !!i; },
        print: function (v, tag, arg) { text(v, tag, arg, false); }, println: function (v, tag, arg) { text(v, tag, arg, true); }, width: function () { return w; }, height: function () { return h; },
        drawPixel: function (px, py, k) { list.push(["f", px, py, 1, 1, k]); }, drawLine: function (x0, y0, x1, y1, k) { list.push(["l", x0, y0, x1, y1, k]); }, drawFastHLine: function (x0, y0, n, k) { list.push(["f", x0, y0, n, 1, k]); },
        drawFastVLine: function (x0, y0, n, k) { list.push(["f", x0, y0, 1, n, k]); }, drawRect: function (rx, ry, rw, rh, k) { list.push(["r", rx, ry, rw, rh, k]); }, fillRect: function (rx, ry, rw, rh, k) { list.push(["f", rx, ry, rw, rh, k]); },
        drawCircle: function (cx, cy, r, k) { list.push(["c", cx, cy, r, 0, k]); }, fillCircle: function (cx, cy, r, k) { list.push(["c", cx, cy, r, 1, k]); } };
    },
    DHT: function (M, a) {
      var c = M.find("dht", a[0]);
      if (!c) missing(M, "un sensore DHT", "pin " + a[0]);
      return { begin: function () {}, readTemperature: function () { return c ? c.s.temp : NaN; }, readHumidity: function () { return c ? c.s.hum : NaN; } };
    },
    OneWire: function (M, a) { return { pin: a[0] }; },
    DallasTemperature: function (M, a) {
      var c = M.find("ds18b20", a[0] && a[0].pin), last = -127;
      if (!c) missing(M, "una sonda DS18B20", "pin " + (a[0] && a[0].pin));
      return { begin: function () {}, setResolution: function () {}, getDeviceCount: function () { return c ? 1 : 0; }, requestTemperatures: function () { M.t += 750000; last = c ? Math.round(c.s.temp * 16) / 16 : -127; }, getTempCByIndex: function (i) { return i === 0 ? last : -127; } };
    },
    Adafruit_BME280: function (M) {
      var c = null;
      return { begin: function (addr) { c = M.i2c[addr === undefined ? 0x77 : addr]; if (c && c.t !== "bme280") c = null; return c ? 1 : 0; }, readTemperature: function () { return c ? c.s.temp : NaN; }, readHumidity: function () { return c ? c.s.hum : NaN; },
        readPressure: function () { return c ? c.s.press * 100 : NaN; }, readAltitude: function (sea) { return c ? 44330 * (1 - Math.pow(c.s.press / (sea || 1013.25), 0.1903)) : NaN; } };
    },
    BH1750: function (M) { var c = null; return { begin: function () { c = M.find("bh1750"); return c ? 1 : 0; }, readLightLevel: function () { return c ? c.s.lux : -1; } }; },
    Adafruit_NeoPixel: function (M, a) {
      var n = a[0] || 0, c = M.find("neopixel", a[1]), buf = [], bright = 255, i;
      if (!c) missing(M, "una striscia di LED", "pin " + a[1]);
      for (i = 0; i < n; i++) buf.push([0, 0, 0]);
      var o = { begin: function () {}, numPixels: function () { return n; }, setBrightness: function (b) { bright = b & 255; }, clear: function () { for (var i = 0; i < n; i++) buf[i] = [0, 0, 0]; },
        Color: function (r, g, b) { return ((r & 255) << 16 | (g & 255) << 8 | (b & 255)) >>> 0; }, ColorHSV: function (h, s, v) { var k = hsv(h >> 8, s === undefined ? 255 : s, v === undefined ? 255 : v); return (k.r << 16 | k.g << 8 | k.b) >>> 0; },
        setPixelColor: function (i, r, g, b) { if (i < 0 || i >= n) return; buf[i] = g === undefined ? [r >> 16 & 255, r >> 8 & 255, r & 255] : [r & 255, g & 255, b & 255]; },
        fill: function (k, from, count) { for (var i = from || 0; i < n && (!count || i < (from || 0) + count); i++) buf[i] = [k >> 16 & 255, k >> 8 & 255, k & 255]; },
        show: function () { var k = bright / 255; if (c) c.s.px = buf.slice(0, c.n).map(function (q) { return [q[0] * k, q[1] * k, q[2] * k]; }); M.t += 30 * n; } };
      return o;
    }
  };

  // ---------------------------------------------------------------- the parts: what each one does to the pins. Their state is in c.s
  function listen(M, pin, fn) { (M.listen[pin] = M.listen[pin] || []).push(fn); }
  var PARTS = {
    button: function (c, M) {                   // to: "gnd" (needs a pull-up) or "5v" (needs a pull-down); pull: true when the resistor is on the board
      var pin = pinNo(c.pin), on = c.to === "5v" ? 1 : 0;
      c.s.down = false; c.s.at = -1e12; c.s.n = 0;
      M.drive[pin] = function () {
        var idle = c.pull ? 1 - on : null, age = M.t - c.s.at;
        if (age >= 0 && age < c.s.n * 800) return Math.floor(age / 800) % 2 ? (c.s.down ? idle : on) : c.s.down ? on : idle;   // the contacts bounce for a few milliseconds
        return c.s.down ? on : idle;
      };
    },
    toggle: function (c, M, old) { var pin = pinNo(c.pin); c.s.on = old && old.on || false; M.drive[pin] = function () { return c.s.on ? (c.to === "5v" ? 1 : 0) : c.pull ? (c.to === "5v" ? 0 : 1) : null; }; },
    pir: function (c, M) { c.s.on = false; M.drive[pinNo(c.pin)] = function () { return c.s.on ? 1 : 0; }; },
    pot: function (c, M, old) { c.s.v = old && old.v !== undefined ? old.v : c.v === undefined ? 512 : c.v; M.adc[pinNo(c.pin)] = function () { return c.s.v; }; },
    ldr: function (c, M, old) {                 // a photoresistor towards 5 V and 10 kΩ towards ground: more light, higher reading
      c.s.light = old && old.light !== undefined ? old.light : c.light === undefined ? 60 : c.light;
      M.adc[pinNo(c.pin)] = function () { var r = 1200 + 1e6 / (1 + 150 * Math.pow(c.s.light / 100, 1.5)); return 1023 * 10000 / (10000 + r); };
    },
    ntc: function (c, M, old) {                 // a 10 kΩ thermistor (B 3950) towards 5 V and 10 kΩ towards ground, or the other way round with c.low
      c.s.temp = old && old.temp !== undefined ? old.temp : c.temp === undefined ? 22 : c.temp;
      M.adc[pinNo(c.pin)] = function () { var r = 10000 * Math.exp(3950 * (1 / (c.s.temp + 273.15) - 1 / 298.15)); return 1023 * (c.low ? r / (10000 + r) : 10000 / (10000 + r)); };
    },
    tmp36: function (c, M, old) { c.s.temp = old && old.temp !== undefined ? old.temp : c.temp === undefined ? 22 : c.temp; M.adc[pinNo(c.pin)] = function () { return (0.5 + 0.01 * c.s.temp) / 5 * 1023; }; },
    dht: function (c, M, old) { c.s.temp = old && old.temp !== undefined ? old.temp : 22; c.s.hum = old && old.hum !== undefined ? old.hum : 55; },
    ds18b20: function (c, M, old) { c.s.temp = old && old.temp !== undefined ? old.temp : 21; },
    bme280: function (c, M, old) { c.s.temp = old && old.temp !== undefined ? old.temp : 22; c.s.hum = old && old.hum !== undefined ? old.hum : 50; c.s.press = old && old.press !== undefined ? old.press : 1013; M.i2c[c.addr || 0x76] = c; },
    bh1750: function (c, M, old) { c.s.lux = old && old.lux !== undefined ? old.lux : 320; M.i2c[c.addr || 0x23] = c; },
    lcd: function (c, M) { c.s.rows = null; c.s.light = false; c.s.on = false; M.i2c[c.addr || 0x27] = c; },
    oled: function (c, M) { c.s.list = null; c.s.on = false; M.i2c[c.addr || 0x3c] = c; },
    neopixel: function (c) { c.s.px = []; },
    buzzer: function (c, M) {                   // tone() sets the frequency; a pin toggled by hand is measured from its edges
      var pin = pinNo(c.pin), rise = -1;
      c.s.f = 0; c.s.until = Infinity; c.s.edge = -1e12; c.s.hand = 0;
      listen(M, pin, function (v, t) { if (v) { if (rise >= 0 && t - rise > 40 && t - rise < 50000) c.s.hand = 1e6 / (t - rise); rise = t; } c.s.edge = t; });
    },
    servo: function (c, M) {                    // Servo.write sets the target; pulses made by hand are measured too
      var pin = pinNo(c.pin), rise = 0;
      c.s.angle = 90; c.s.target = 90; c.s.on = false;
      listen(M, pin, function (v, t) { if (v) rise = t; else if (t - rise > 400 && t - rise < 2700) { c.s.target = Math.max(0, Math.min(180, (t - rise - 544) / (2400 - 544) * 180)); c.s.on = true; } });
    },
    sonar: function (c, M, old) {               // HC-SR04: 10 µs on TRIG, then ECHO stays high for 58 µs per centimetre
      var trig = pinNo(c.trig), echo = pinNo(c.echo), rise = 0;
      c.s.cm = old && old.cm !== undefined ? old.cm : c.cm === undefined ? 60 : c.cm;
      listen(M, trig, function (v, t) { if (v) rise = t; else if (t - rise >= 8) { M.wave[echo] = c.s.cm > 400 ? null : [t + 460, t + 460 + c.s.cm * 58.31]; c.s.ping = t; } });
      M.drive[echo] = function () { return 0; };
    },
    stepper: function (c, M) {                  // a driver with STEP and DIR: one step for every rising edge
      c.s.steps = 0;
      listen(M, pinNo(c.step), function (v) { if (v) c.s.steps += M.outv[pinNo(c.dir)] ? 1 : -1; });
    }
  };

  var api = { compile: compile, Machine: Machine, SimError: SimError, pinNo: pinNo, PARTS: PARTS, CLASSES: CLASSES, lang: function (en) { EN = !!en; },
    run: function (src, circuit, seconds, en) {  // compile and run for a while: used by the tests
      EN = !!en;
      var M = new Machine(circuit), prog = compile(src, M);
      M.boot(prog);
      for (var i = 0; i < seconds * 100 && !M.halt; i++) { M.advance(10000); M.frame(); }
      return M;
    } };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.LE_simcore = api;
})(typeof window !== "undefined" ? window : this);
