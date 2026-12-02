/* learnelectronics: the drawings of the lessons. Each one is a function that returns an SVG picture and its caption,
   in the language of the page. {{fig:name}} in a chapter puts one on the page. */
(function () {
  "use strict";
  var F = {}, EN = false, K = "#dfe6ee", O = "#fe8b3c", DIM = "#7f8fa0", GREEN = "#32d74b", BLUE = "#4c9bff", YELLOW = "#f5c542", RED = "#ff453a";
  function L(it, en) { return EN ? en : it; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function t(x, y, s, cls, anchor, fill) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || "fig-s") + '"' + (anchor ? ' text-anchor="' + anchor + '"' : "") + (fill ? ' style="fill:' + fill + '"' : "") + ">" + esc(s) + "</text>"; }
  function ln(d, color, w, dash) { return '<path d="' + d + '" fill="none" stroke="' + (color || K) + '" stroke-width="' + (w || 2) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : "") + ' stroke-linecap="round" stroke-linejoin="round"/>'; }
  function dot(x, y, c, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 3.2) + '" fill="' + (c || O) + '"/>'; }
  function box(x, y, w, h, fill, stroke, r) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r === undefined ? 6 : r) + '" fill="' + fill + '" stroke="' + (stroke || "none") + '"/>'; }
  function note(fx, fy, lx, ly, title, sub, anchor) {     // a label with a thin line to the thing it names
    var a = anchor || "start", ex = a === "end" ? lx + 6 : a === "middle" ? lx : lx - 6;
    return ln("M" + fx + " " + fy + " L" + ex + " " + (a === "middle" ? ly + (fy > ly ? 22 : -14) : ly - 4), O, 1.2) + dot(fx, fy, O, 2.6) + t(lx, ly, title, "fig-t", a) + (sub ? t(lx, ly + 15, sub, "fig-s", a) : "");
  }
  function at(x, y, s) { return '<g transform="translate(' + x + " " + y + ')">' + s + "</g>"; }
  var ZIG = "M-40 0 H-24 l4 -8 l8 16 l8 -16 l8 16 l8 -16 l8 16 l4 -8 H40";

  F.unopinout = function () {
    var kit = window.LE_simkit, s = 1.2, bx = 178, by = 104;
    function X(x) { return bx + x * s; }
    function Y(y) { return by + y * s; }
    var g = '<g transform="translate(' + bx + " " + by + ") scale(" + s + ')">' + (kit ? kit.boardSvg() : "") + "</g>";
    g += ln("M" + X(126) + " 86 V78 H" + X(294) + " V86", O, 1.4) + t(X(210), 46, L("Pin digitali da 0 a 13", "Digital pins 0 to 13"), "fig-t", "middle") + t(X(210), 62, L("ingressi o uscite: 0 V oppure 5 V", "inputs or outputs: 0 V or 5 V"), "fig-s", "middle") + ln("M" + X(210) + " 78 V68", O, 1.4);
    g += note(X(90), Y(10), 150, 46, L("I2C", "I2C"), "SDA, SCL", "end");
    g += note(X(60), Y(24), 150, 104, L("Reset", "Reset"), L("riavvia il programma", "restarts the program"), "end");
    g += note(X(-6), Y(57), 150, 170, L("Presa USB", "USB socket"), L("dati e alimentazione", "data and power"), "end");
    g += note(X(-4), Y(172), 150, 300, L("Alimentazione", "External power"), L("esterna, da 7 a 12 V", "from 7 to 12 V"), "end");
    g += note(X(291), Y(10), 590, 118, L("Pin 0 e 1", "Pins 0 and 1"), L("seriale: RX e TX", "serial: RX and TX"));
    g += note(X(128), Y(110), 590, 196, L("LED « L »", "“L” LED"), L("è collegato al pin 13", "it is wired to pin 13"));
    g += note(X(272), Y(138), 590, 262, "ATmega328P", L("il microcontrollore", "the microcontroller"));
    g += ln("M" + X(118) + " " + (Y(212) + 8) + " v8 H" + X(210) + " v-8", O, 1.4) + ln("M" + X(164) + " " + (Y(212) + 16) + " v10", O, 1.4) + t(X(204), Y(212) + 42, L("Alimentazione", "Power"), "fig-t", "end") + t(X(204), Y(212) + 57, "5 V, 3,3 V, GND, Vin".replace(",3", EN ? ".3" : ",3"), "fig-s", "end");
    g += ln("M" + X(224) + " " + (Y(212) + 8) + " v8 H" + X(292) + " v-8", O, 1.4) + ln("M" + X(258) + " " + (Y(212) + 16) + " v10", O, 1.4) + t(X(226), Y(212) + 42, L("Ingressi analogici A0–A5", "Analog inputs A0–A5"), "fig-t") + t(X(226), Y(212) + 57, L("da 0 a 5 V, in 1024 livelli", "0 to 5 V, in 1024 levels"), "fig-s");
    return { w: 760, h: 430, svg: g, alt: L("Una scheda Arduino Uno con le parti principali indicate", "An Arduino Uno board with its main parts labelled"),
      cap: L("Arduino Uno. I pin con la tilde (~) sanno fare il PWM: sono il 3, 5, 6, 9, 10 e 11. I pin analogici si possono usare anche come pin digitali.", "Arduino Uno. The pins with a tilde (~) can do PWM: they are 3, 5, 6, 9, 10 and 11. The analog pins can also be used as digital pins.") };
  };

  F.esp32pinout = function () {
    var C = { ok: "#1f9d55", i: "#2f6fd6", w: "#b77d00", p: "#59616b" }, g = "", y0 = 70, dy = 25;
    var left = [["EN", L("reset", "reset"), "p"], ["36", L("solo ingresso · ADC1", "input only · ADC1"), "i"], ["39", L("solo ingresso · ADC1", "input only · ADC1"), "i"], ["34", L("solo ingresso · ADC1", "input only · ADC1"), "i"], ["35", L("solo ingresso · ADC1", "input only · ADC1"), "i"],
      ["32", "ADC1 · touch", "ok"], ["33", "ADC1 · touch", "ok"], ["25", "DAC · ADC2", "ok"], ["26", "DAC · ADC2", "ok"], ["27", "ADC2 · touch", "ok"], ["14", "ADC2 · touch", "ok"], ["12", L("pin di avvio", "strapping pin"), "w"], ["13", "ADC2 · touch", "ok"], ["GND", L("massa", "ground"), "p"], ["VIN", "5 V", "p"]];
    var right = [["23", "SPI MOSI", "ok"], ["22", "I2C SCL", "ok"], ["1", L("TX verso il computer", "TX to the computer"), "w"], ["3", L("RX dal computer", "RX from the computer"), "w"], ["21", "I2C SDA", "ok"], ["19", "SPI MISO", "ok"], ["18", "SPI SCK", "ok"],
      ["5", L("SPI CS · pin di avvio", "SPI CS · strapping pin"), "w"], ["17", "Serial2 TX", "ok"], ["16", "Serial2 RX", "ok"], ["4", "ADC2 · touch", "ok"], ["2", L("LED · pin di avvio", "LED · strapping pin"), "w"], ["15", L("pin di avvio", "strapping pin"), "w"], ["GND", L("massa", "ground"), "p"], ["3V3", EN ? "3.3 V" : "3,3 V", "p"]];
    g += box(300, 30, 160, 426, "#1b1e22", "#3a4048", 8) + box(322, 86, 116, 150, "#c9ced4", "#8a929b", 4) + t(380, 166, "ESP32", "fig-t", "middle", "#2b3138") + ln("M330 76 V46 H346 V66 H362 V46 H378 V66 H394 V46 H410 V66 H426 V46", "#b08d3c", 3);
    g += box(355, 426, 50, 30, "#c9ced4", "#8a929b", 3) + box(318, 396, 22, 14, "#59616b", "none", 2) + box(420, 396, 22, 14, "#59616b", "none", 2) + t(329, 390, "EN", "fig-s", "middle") + t(431, 390, "BOOT", "fig-s", "middle");
    function row(d, i, side) {
      var y = y0 + i * dy, x = side ? 468 : 292, w = 40;
      return dot(side ? 452 : 308, y, "#b08d3c", 4) + box(side ? x : x - w, y - 9, w, 18, C[d[2]], "none", 4) + t(side ? x + w / 2 : x - w / 2, y + 4, d[0], "fig-m", "middle") + t(side ? x + w + 10 : x - w - 10, y + 4, d[1], "fig-s", side ? "start" : "end");
    }
    left.forEach(function (d, i) { g += row(d, i, 0); });
    right.forEach(function (d, i) { g += row(d, i, 1); });
    return { w: 760, h: 470, svg: g, alt: L("Una scheda ESP32 DevKit con il nome e la funzione di ogni pin", "An ESP32 DevKit board with the name and the function of every pin"),
      cap: L("ESP32 DevKit a 30 pin. Verde: liberi per ingressi e uscite. Blu: solo ingresso. Giallo: da usare con cautela, perché servono all'avvio o alla seriale. Grigio: alimentazione. Su altre schede cambia l'ordine dei pin, non i loro numeri.",
        "30-pin ESP32 DevKit. Green: free for inputs and outputs. Blue: input only. Yellow: use with care, because they are needed at boot or by the serial port. Grey: power. On other boards the order of the pins changes, not their numbers.") };
  };

  F.ledanatomy = function () {
    var g = '<path d="M150 170 V100 a45 45 0 0 1 90 0 V170 Z" fill="' + RED + '" fill-opacity=".28" stroke="' + RED + '" stroke-width="2"/><path d="M142 170 H240 V186 H142 Z" fill="' + RED + '" fill-opacity=".45" stroke="' + RED + '" stroke-width="2"/>';
    g += ln("M176 186 V290 M214 186 V258", "#b9c0c8", 5) + '<path d="M168 170 V118 h14 v52 Z" fill="#b9c0c8"/><path d="M196 170 V132 l-10 -8 v-14 h38 v60 Z" fill="#b9c0c8"/>' + ln("M182 124 L190 116", "#f5d9a8", 1.5);
    g += note(176, 270, 110, 250, L("Anodo (+)", "Anode (+)"), L("il gambo più lungo", "the longer leg"), "end") + note(214, 250, 290, 262, L("Catodo (−)", "Cathode (−)"), L("il gambo più corto", "the shorter leg"));
    g += note(240, 178, 290, 190, L("Lato piatto", "Flat side"), L("sta dalla parte del catodo", "it is on the cathode side")) + note(214, 140, 290, 118, L("Dentro", "Inside"), L("la parte grande è il catodo", "the big part is the cathode"));
    var sx = 560, sy = 150;
    g += ln("M" + (sx - 110) + " " + sy + " H" + (sx - 16) + " M" + (sx + 16) + " " + sy + " H" + (sx + 110)) + '<path d="M' + (sx - 16) + " " + (sy - 20) + " L" + (sx + 16) + " " + sy + " L" + (sx - 16) + " " + (sy + 20) + ' Z" fill="none" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/>' + ln("M" + (sx + 16) + " " + (sy - 20) + " V" + (sy + 20));
    g += ln("M" + (sx + 4) + " " + (sy - 28) + " l14 -14 m-8 0 h8 v8 M" + (sx + 20) + " " + (sy - 22) + " l14 -14 m-8 0 h8 v8", O, 1.6);
    g += t(sx - 100, sy - 12, L("anodo +", "anode +"), "fig-s") + t(sx + 100, sy - 12, L("− catodo", "− cathode"), "fig-s", "end") + ln("M" + (sx - 70) + " " + (sy + 46) + " H" + (sx + 62) + " m-8 -6 l8 6 l-8 6", O, 1.6) + t(sx, sy + 70, L("la corrente passa solo in questo verso", "current only flows this way"), "fig-s", "middle") + t(sx, 70, L("Il simbolo sugli schemi", "The symbol on schematics"), "fig-t", "middle");
    return { w: 760, h: 310, svg: g, alt: L("Un LED visto da vicino, con anodo e catodo, e il suo simbolo", "An LED seen up close, with anode and cathode, and its symbol"),
      cap: L("Un LED ha un verso. Se lo monti al contrario non si rompe, ma resta spento. E senza una resistenza in serie si brucia in un istante.", "An LED has a direction. Mounted backwards it does not break, it just stays dark. And without a resistor in series it burns out in an instant.") };
  };

  F.symbols = function () {
    var list = [
      [L("Resistenza", "Resistor"), ln(ZIG)],
      [L("Condensatore", "Capacitor"), ln("M-40 0 H-5 M5 0 H40 M-5 -14 V14 M5 -14 V14")],
      [L("Condensatore elettrolitico", "Electrolytic capacitor"), ln("M-40 0 H-5 M7 0 H40 M-5 -14 V14 M11 -14 Q3 0 11 14") + t(-18, -8, "+", "fig-t", "middle")],
      [L("Diodo", "Diode"), ln("M-40 0 H-10 M10 0 H40 M-10 -12 L10 0 L-10 12 Z M10 -12 V12")],
      ["LED", ln("M-40 0 H-10 M10 0 H40 M-10 -12 L10 0 L-10 12 Z M10 -12 V12") + ln("M2 -18 l10 -10 m-6 0 h6 v6 M14 -14 l10 -10 m-6 0 h6 v6", O, 1.5)],
      [L("Transistor NPN", "NPN transistor"), '<circle r="21" cx="2" fill="none" stroke="' + DIM + '" stroke-width="1.5"/>' + ln("M-40 0 H-8 M-8 -13 V13 M-8 -6 L12 -16 V-34 M-8 6 L12 16 V34") + ln("M4 8 l8 8 l-10 1", K, 2)],
      [L("Pulsante", "Push button"), ln("M-40 0 H-13 M13 0 H40 M-15 -10 H15 M0 -10 V-22") + dot(-13, 0, K, 3) + dot(13, 0, K, 3)],
      [L("Batteria", "Battery"), ln("M-40 0 H-6 M6 0 H40 M-6 -15 V15") + ln("M6 -7 V7", K, 4.5) + t(-16, -10, "+", "fig-t", "middle")],
      [L("Massa (GND)", "Ground (GND)"), ln("M0 -24 V0 M-15 0 H15 M-9 7 H9 M-4 14 H4")],
      [L("Potenziometro", "Potentiometer"), ln(ZIG) + ln("M0 -30 V-12 m-5 -6 l5 6 l5 -6", O, 1.8)]
    ], g = "";
    list.forEach(function (d, i) { var cx = 76 + (i % 5) * 152, cy = 58 + Math.floor(i / 5) * 124; g += at(cx, cy, d[1]) + t(cx, cy + 56, d[0], "fig-s", "middle"); });
    return { w: 760, h: 250, svg: g, alt: L("I simboli dei componenti più comuni negli schemi elettrici", "The symbols of the most common parts on circuit diagrams"),
      cap: L("I simboli che incontrerai negli schemi. Uno schema non dice dove stanno i componenti sulla scheda: dice che cosa è collegato a che cosa.", "The symbols you will meet on schematics. A schematic does not say where the parts sit on the board: it says what is connected to what.") };
  };

  F.multimeter = function () {
    function loop(x, meter) {
      var s = ln("M" + (x + 60) + " 150 V84 H" + (meter === "A" ? x + 130 : x + 280) + (meter === "A" ? " M" + (x + 174) + " 84 H" + (x + 280) : "") + " V118 M" + (x + 280) + " 198 V236 H" + (x + 60) + " V170");
      s += ln("M" + (x + 44) + " 150 H" + (x + 76)) + ln("M" + (x + 52) + " 170 H" + (x + 68), K, 4.5) + t(x + 34, 146, "+", "fig-t", "middle") + t(x + 86, 165, L("batteria", "battery"), "fig-s");
      s += '<g transform="translate(' + (x + 280) + ' 158) rotate(90)">' + ln(ZIG) + "</g>" + t(x + 262, 162, "R", "fig-t", "end");
      if (meter === "V") s += ln("M" + (x + 280) + " 110 H" + (x + 340) + " V138 M" + (x + 280) + " 206 H" + (x + 340) + " V178", O, 2) + dot(x + 280, 110) + dot(x + 280, 206) + '<circle cx="' + (x + 340) + '" cy="158" r="20" fill="#0e1318" stroke="' + O + '" stroke-width="2"/>' + t(x + 340, 163, "V", "fig-t", "middle", O);
      else s += '<circle cx="' + (x + 152) + '" cy="84" r="20" fill="#0e1318" stroke="' + O + '" stroke-width="2"/>' + t(x + 152, 89, "A", "fig-t", "middle", O);
      return s;
    }
    var g = loop(0, "V") + loop(380, "A") + t(190, 40, L("Tensione: in parallelo", "Voltage: in parallel"), "fig-t", "middle") + t(570, 40, L("Corrente: in serie", "Current: in series"), "fig-t", "middle");
    g += t(190, 272, L("i puntali toccano i due capi del componente", "the probes touch the two ends of the part"), "fig-s", "middle") + t(570, 272, L("il circuito si apre e il tester lo richiude", "the circuit is opened and the meter closes it again"), "fig-s", "middle");
    return { w: 760, h: 290, svg: g, alt: L("Due circuiti: a sinistra il tester misura la tensione ai capi di una resistenza, a destra è inserito in serie per misurare la corrente", "Two circuits: on the left the meter measures the voltage across a resistor, on the right it is inserted in series to measure the current"),
      cap: L("Per la tensione il tester si appoggia al circuito. Per la corrente deve diventarne un pezzo: tutta la corrente gli passa attraverso. Se lo metti in parallelo mentre è impostato sugli ampere fai un cortocircuito.",
        "For voltage the meter rests on the circuit. For current it has to become part of it: all the current flows through it. Put it in parallel while it is set to amps and you make a short circuit.") };
  };

  F.i2cbus = function () {
    var g = box(30, 120, 130, 110, "#0f7f8c", "#0a5a64") + t(95, 170, "Arduino", "fig-t", "middle") + t(95, 188, L("comanda il bus", "runs the bus"), "fig-s", "middle");
    g += ln("M160 150 H200 V70 H716", YELLOW, 2.5) + ln("M160 200 H220 V100 H716", BLUE, 2.5) + t(716, 62, "SDA", "fig-m", "end", YELLOW) + t(716, 118, "SCL", "fig-m", "end", BLUE);
    [[L("Display LCD", "LCD display"), "0x27"], [L("Display OLED", "OLED display"), "0x3C"], ["BME280", "0x76"]].forEach(function (d, i) {
      var x = 262 + i * 148;
      g += ln("M" + (x + 36) + " 70 V170", YELLOW, 2.5) + ln("M" + (x + 74) + " 100 V170", BLUE, 2.5) + dot(x + 36, 70, YELLOW) + dot(x + 74, 100, BLUE) + box(x, 170, 110, 70, "#232a33", "#44525f") + t(x + 55, 200, d[0], "fig-t", "middle") + t(x + 55, 220, d[1], "fig-m", "middle", O);
    });
    g += at(250, 36, '<g transform="rotate(90)">' + ln("M-26 0 H-14 l3 -6 l6 12 l6 -12 l6 12 l3 -6 H26", K, 1.6) + "</g>") + at(232, 46, '<g transform="rotate(90)">' + ln("M-36 0 H-14 l3 -6 l6 12 l6 -12 l6 12 l3 -6 H16", K, 1.6) + "</g>");
    g += ln("M250 62 V70 M232 62 V100 M222 10 H260", K, 1.6) + dot(250, 70, YELLOW) + dot(232, 100, BLUE) + t(268, 14, EN ? "5 V" : "5 V", "fig-m") + t(268, 40, L("due resistenze di pull-up", "two pull-up resistors"), "fig-s");
    return { w: 760, h: 262, svg: g, alt: L("Un Arduino e tre dispositivi collegati agli stessi due fili, SDA e SCL", "An Arduino and three devices connected to the same two wires, SDA and SCL"),
      cap: L("Sul bus I2C tutti condividono gli stessi due fili. Il controllore chiama un dispositivo per indirizzo, e solo quello risponde.", "On the I2C bus everyone shares the same two wires. The controller calls a device by address, and only that one answers.") };
  };

  F.spibus = function () {
    var g = box(30, 60, 140, 190, "#0f7f8c", "#0a5a64") + t(100, 150, "Arduino", "fig-t", "middle") + t(100, 168, L("comanda il bus", "runs the bus"), "fig-s", "middle");
    var lines = [["SCK", 90, BLUE], ["MOSI", 120, YELLOW], ["MISO", 150, GREEN]];
    lines.forEach(function (d, i) {
      var x = 330 + i * 30;
      g += ln("M170 " + d[1] + " H" + x + " V" + (58 + i * 22) + " H520 M" + x + " " + d[1] + " V" + (188 + i * 22) + " H520", d[2], 2.5) + dot(x, d[1], d[2]) + t(180, d[1] - 6, d[0], "fig-m", "start", d[2]);
    });
    g += ln("M170 196 H250 V132 H520", O, 2.5) + ln("M170 226 H270 V254 H520", RED, 2.5) + t(180, 190, "CS 1", "fig-m", "start", O) + t(180, 220, "CS 2", "fig-m", "start", RED);
    [[40, L("Scheda SD", "SD card")], [170, L("Display TFT", "TFT display")]].forEach(function (d) { g += box(520, d[0], 150, 100, "#232a33", "#44525f") + t(595, d[0] + 55, d[1], "fig-t", "middle"); });
    return { w: 760, h: 290, svg: g, alt: L("Un Arduino collegato a due dispositivi SPI: tre fili in comune e un filo di selezione per ciascuno", "An Arduino connected to two SPI devices: three shared wires and one select wire for each"),
      cap: L("Nell'SPI tre fili sono in comune: il clock (SCK), i dati in uscita (MOSI) e i dati in ingresso (MISO). Ogni dispositivo ha poi il suo filo CS: parla solo quello con il CS basso.", "In SPI three wires are shared: the clock (SCK), data out (MOSI) and data in (MISO). Each device then has its own CS wire: only the one with its CS low talks.") };
  };

  F.servosignal = function () {
    var g = "", rows = [[1, 0], [1.5, 90], [2, 180]], ms = 21;
    rows.forEach(function (r, i) {
      var y = 84 + i * 74, x0 = 150, w = r[0] * ms;
      g += ln("M" + (x0 - 30) + " " + y + " H" + x0 + " V" + (y - 34) + " H" + (x0 + w) + " V" + y + " H" + (x0 + 20 * ms) + " V" + (y - 34) + " H" + (x0 + 20 * ms + w) + " V" + y + " H" + (x0 + 20 * ms + 60), O, 2.2);
      g += t(x0 - 40, y - 12, (EN ? String(r[0]) : String(r[0]).replace(".", ",")) + " ms", "fig-m", "end") + t(722, y - 12, r[1] + "°", "fig-t", "middle");
      g += '<g transform="translate(672 ' + (y - 8) + ')"><circle r="7" fill="#e8edf2"/><g transform="rotate(' + (r[1] - 90) + ')"><rect x="-3.5" y="-26" width="7" height="28" rx="3.5" fill="#f5f7fa" stroke="#aab2bb"/></g></g>';
    });
    g += ln("M150 256 H" + (150 + 20 * ms) + " M150 250 v12 M" + (150 + 20 * ms) + " 250 v12", DIM, 1.4) + t(150 + 10 * ms, 276, L("un impulso ogni 20 ms", "one pulse every 20 ms"), "fig-s", "middle") + t(698, 30, L("angolo", "angle"), "fig-s", "middle") + t(110, 30, L("impulso", "pulse"), "fig-s", "end");
    return { w: 760, h: 292, svg: g, alt: L("Tre segnali per un servo: impulsi da 1, 1,5 e 2 millisecondi, che corrispondono a 0, 90 e 180 gradi", "Three signals for a servo: pulses of 1, 1.5 and 2 milliseconds, which correspond to 0, 90 and 180 degrees"),
      cap: L("Un servo non guarda quanto spesso arrivano gli impulsi, ma quanto durano. La libreria Servo li genera per te: tu scrivi solo l'angolo.", "A servo does not look at how often the pulses arrive, but at how long they last. The Servo library makes them for you: you only write the angle.") };
  };

  function arrow(x1, y1, x2, y2, c, w) {          // a straight arrow with its head at (x2, y2)
    var a = Math.atan2(y2 - y1, x2 - x1), h = 8;
    return ln("M" + x1 + " " + y1 + " L" + x2 + " " + y2 + " M" + (x2 - h * Math.cos(a - 0.45)) + " " + (y2 - h * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - h * Math.cos(a + 0.45)) + " " + (y2 - h * Math.sin(a + 0.45)), c || O, w || 1.8);
  }
  function card(x, y, w, h, title, lines, fill, stroke) {
    var s = box(x, y, w, h, fill || "#232a33", stroke || "#44525f", 10) + t(x + w / 2, y + 24, title, "fig-t", "middle");
    (lines || []).forEach(function (l, i) { s += t(x + w / 2, y + 44 + i * 16, l, "fig-s", "middle"); });
    return s;
  }

  F.breadboardmap = function () {
    var g = box(50, 50, 660, 330, "#ece7db", "#b9b2a0", 10), X = function (i) { return 80 + i * 20; }, rows = [118, 138, 158, 178, 198, 242, 262, 282, 302, 322], rails = [[74, RED], [92, BLUE], [346, RED], [364, BLUE]], i, r;
    g += box(60, 214, 640, 12, "#d6cfbe", "none", 3);
    rails.forEach(function (q) { g += ln("M" + X(0) + " " + q[0] + " H" + X(29), q[1], 7).replace("/>", ' opacity=".35"/>'); });
    for (i = 0; i < 30; i++) {
      g += ln("M" + X(i) + " 118 V198 M" + X(i) + " 242 V322", i === 6 ? O : "#2f9e6b", i === 6 ? 9 : 7).replace("/>", ' opacity="' + (i === 6 ? 0.85 : 0.3) + '"/>');
      for (r = 0; r < rows.length; r++) g += box(X(i) - 3, rows[r] - 3, 6, 6, "#3a3a3a", "none", 1);
      if (i % 6 !== 5) rails.forEach(function (q) { g += box(X(i) - 3, q[0] - 3, 6, 6, "#3a3a3a", "none", 1); });
    }
    g += box(X(14) - 8, 203, 76, 34, "#1b1e22", "#000", 3) + '<path d="M' + (X(14) - 8) + " 214 a6 6 0 0 1 0 12" + '" fill="#3a4048"/>';
    for (i = 14; i < 18; i++) g += ln("M" + X(i) + " 198 V204 M" + X(i) + " 236 V242", "#b9c0c8", 4);
    g += t(66, 78, "+", "fig-t", "middle", "#c0392b") + t(66, 96, "−", "fig-t", "middle", "#2f6fd6") + t(66, 350, "+", "fig-t", "middle", "#c0392b") + t(66, 368, "−", "fig-t", "middle", "#2f6fd6");
    g += note(X(22), 74, 470, 24, L("Linee di alimentazione", "Power rails"), L("collegate in orizzontale, per tutta la lunghezza", "connected horizontally, along the whole length"));
    g += note(X(6), 322, 150, 410, L("Colonna di 5 fori", "Column of 5 holes"), L("collegati tra loro in verticale", "connected to each other vertically"), "middle");
    g += note(X(16), 220, 400, 410, L("Canale centrale", "Centre channel"), L("separa le due metà: qui stanno gli integrati", "splits the two halves: chips go here"), "middle");
    g += note(X(26), 282, 640, 410, L("Metà di sotto", "Bottom half"), L("non è collegata a quella di sopra", "is not connected to the top one"), "middle");
    return { w: 760, h: 440, svg: g, alt: L("Una breadboard vista dall'alto, con i collegamenti nascosti messi in evidenza", "A breadboard seen from above, with the hidden connections highlighted"),
      cap: L("I collegamenti nascosti di una breadboard. Su molte basette lunghe le linee di alimentazione sono interrotte a metà: nel dubbio, controlla con il tester in continuità.", "The hidden connections of a breadboard. On many long boards the power rails are split in the middle: when in doubt, check with the multimeter in continuity mode.") };
  };

  F.polarity = function () {
    var g = "", cells = [30, 176, 322, 468, 610], c;
    function head(i, title, a, b) { return t(cells[i] + 38, 196, title, "fig-t", "middle") + t(cells[i] + 38, 214, a, "fig-s", "middle") + (b ? t(cells[i] + 38, 229, b, "fig-s", "middle") : ""); }
    c = cells[0];                                                                    // LED
    g += '<path d="M' + (c + 14) + " 96 V62 a24 24 0 0 1 48 0 V96 Z" + '" fill="' + RED + '" fill-opacity=".3" stroke="' + RED + '" stroke-width="2"/>' + box(c + 10, 96, 56, 9, RED, "none", 2).replace('fill="' + RED + '"', 'fill="' + RED + '" fill-opacity=".55"') +
      ln("M" + (c + 28) + " 105 V160 M" + (c + 50) + " 105 V140", "#b9c0c8", 4) + ln("M" + (c + 66) + " 96 V105", K, 2.5) + t(c + 28, 175, "+", "fig-t", "middle", O) + t(c + 50, 156, "−", "fig-t", "middle", O);
    g += head(0, "LED", L("gambo lungo: positivo", "long leg: positive"), L("lato piatto: negativo", "flat side: negative"));
    c = cells[1];                                                                    // electrolytic capacitor
    g += box(c + 12, 36, 52, 76, "#1d2d50", "#0c1730", 6) + box(c + 48, 36, 16, 76, "#c9ced4", "none", 4) + t(c + 56, 62, "−", "fig-t", "middle", "#1d2d50") + t(c + 56, 82, "−", "fig-t", "middle", "#1d2d50") + t(c + 56, 102, "−", "fig-t", "middle", "#1d2d50") +
      ln("M" + (c + 26) + " 112 V160 M" + (c + 52) + " 112 V142", "#b9c0c8", 4) + t(c + 26, 175, "+", "fig-t", "middle", O) + t(c + 52, 158, "−", "fig-t", "middle", O);
    g += head(1, L("Elettrolitico", "Electrolytic"), L("striscia chiara: negativo", "light stripe: negative"), L("al contrario può scoppiare", "reversed, it can burst"));
    c = cells[2];                                                                    // diode
    g += ln("M" + (c - 6) + " 90 H" + (c + 82), "#b9c0c8", 4) + box(c + 12, 76, 52, 28, "#1b1e22", "#000", 5) + box(c + 50, 76, 9, 28, "#c9ced4", "none", 0) + arrow(c + 4, 130, c + 72, 130, O, 2) + t(c + 38, 150, L("la corrente passa così", "current flows this way"), "fig-s", "middle");
    g += head(2, L("Diodo", "Diode"), L("la fascia segna il catodo", "the band marks the cathode"), L("(il lato negativo)", "(the negative side)"));
    c = cells[3];                                                                    // DIP chip
    g += box(c + 14, 40, 48, 110, "#1b1e22", "#000", 4) + '<path d="M' + (c + 30) + " 40 a8 8 0 0 0 16 0" + '" fill="#3a4048"/>' + dot(c + 22, 54, "#c9ced4", 3);
    for (var p = 0; p < 4; p++) g += ln("M" + (c + 2) + " " + (60 + p * 26) + " H" + (c + 14) + " M" + (c + 62) + " " + (60 + p * 26) + " H" + (c + 74), "#b9c0c8", 4) + t(c - 6, 64 + p * 26, String(p + 1), "fig-m", "end") + t(c + 82, 64 + p * 26, String(8 - p), "fig-m");
    g += head(3, L("Integrato", "Chip"), L("tacca in alto: il piedino 1", "notch on top: pin 1"), L("è il primo a sinistra", "is the first on the left"));
    c = cells[4];                                                                    // TO-92 transistor
    g += '<path d="M' + (c + 12) + " 104 V70 a26 26 0 0 1 52 0 V104 Z" + '" fill="#1b1e22" stroke="#000"/>' + ln("M" + (c + 22) + " 104 V158 M" + (c + 38) + " 104 V158 M" + (c + 54) + " 104 V158", "#b9c0c8", 4) +
      t(c + 22, 174, "1", "fig-m", "middle") + t(c + 38, 174, "2", "fig-m", "middle") + t(c + 54, 174, "3", "fig-m", "middle") + t(c + 38, 32, L("visto dal lato piatto", "seen from the flat side"), "fig-s", "middle");
    g += head(4, "Transistor", L("l'ordine dei piedini cambia", "the order of the pins changes"), L("da un modello all'altro", "from one model to another"));
    return { w: 760, h: 244, svg: g, alt: L("Cinque componenti con il verso giusto indicato: LED, condensatore elettrolitico, diodo, circuito integrato, transistor", "Five parts with the right way round marked: LED, electrolytic capacitor, diode, integrated circuit, transistor"),
      cap: L("I componenti che hanno un verso. Resistenze, condensatori ceramici e pulsanti invece si montano in un senso o nell'altro.", "The parts that have a right way round. Resistors, ceramic capacitors and push buttons can go in either way.") };
  };

  F.solderjoints = function () {
    var g = "", xs = [95, 285, 475, 665], SOL = "#cfd6dd";
    function base(x, pads) {
      var s = box(x - 80, 120, 160, 24, "#0d5a3f", "#083b2a", 3);
      pads.forEach(function (p) { s += box(x + p - 4, 40, 8, 136, "#9aa3ad", "none", 2) + box(x + p - 26, 114, 52, 6, "#c9822b", "none", 1) + box(x + p - 26, 144, 52, 4, "#c9822b", "none", 1); });
      return s;
    }
    function cap(i, mark, good, title, sub) { return t(xs[i], 204, mark + " " + title, "fig-t", "middle", good ? GREEN : RED) + t(xs[i], 222, sub, "fig-s", "middle"); }
    g += base(xs[0], [0]) + '<path d="M' + (xs[0] - 26) + " 114 Q" + (xs[0] - 7) + " 108 " + (xs[0] - 4) + " 66 H" + (xs[0] + 4) + " Q" + (xs[0] + 7) + " 108 " + (xs[0] + 26) + ' 114 Z" fill="' + SOL + '"/>' + ln("M" + (xs[0] - 14) + " 108 Q" + (xs[0] - 7) + " 100 " + (xs[0] - 6) + " 82", "#fff", 1.6);
    g += cap(0, "✓", 1, L("Giusta", "Right"), L("un cono lucido che bagna tutto", "a shiny cone that wets everything"));
    g += base(xs[1], [0]) + '<path d="M' + (xs[1] - 11) + " 114 Q" + (xs[1] - 5) + " 111 " + (xs[1] - 4) + " 100 H" + (xs[1] + 4) + " Q" + (xs[1] + 5) + " 111 " + (xs[1] + 11) + ' 114 Z" fill="' + SOL + '"/>';
    g += cap(1, "✗", 0, L("Poco stagno", "Too little solder"), L("il contatto regge per poco", "the contact will not last"));
    g += base(xs[2], [0]) + '<ellipse cx="' + xs[2] + '" cy="92" rx="17" ry="17" fill="#8a929b"/>';
    g += cap(2, "✗", 0, L("Fredda", "Cold joint"), L("una pallina opaca, non attaccata", "a dull ball that has not stuck"));
    g += base(xs[3], [-32, 32]) + '<path d="M' + (xs[3] - 58) + " 114 Q" + (xs[3] - 36) + " 62 " + xs[3] + " 92 Q" + (xs[3] + 36) + " 62 " + (xs[3] + 58) + ' 114 Z" fill="' + SOL + '"/>';
    g += cap(3, "✗", 0, L("Ponte", "Bridge"), L("due piazzole unite per sbaglio", "two pads joined by mistake"));
    g += t(xs[0] + 44, 60, L("reoforo", "lead"), "fig-s") + ln("M" + (xs[0] + 40) + " 57 H" + (xs[0] + 8), DIM, 1) + t(xs[0] + 44, 136, L("scheda", "board"), "fig-s", "start", "#cfe8dc");
    return { w: 760, h: 236, svg: g, alt: L("Quattro saldature viste di lato: una giusta e tre sbagliate", "Four solder joints seen from the side: one right and three wrong"),
      cap: L("Saldature viste in sezione. Quella buona si riconosce a occhio: è lucida, ha la forma di un piccolo vulcano e copre tutta la piazzola.", "Solder joints in cross-section. You can tell the good one by eye: it is shiny, shaped like a small volcano, and covers the whole pad.") };
  };

  F.pcblayers = function () {
    var g = box(60, 122, 440, 84, "#c8b06a", "#a18a46", 0) + box(60, 206, 440, 9, "#0d7a55", "none", 0), CU = "#d9822b";
    g += box(60, 113, 120, 9, "#0d7a55", "none", 0) + box(250, 113, 250, 9, "#0d7a55", "none", 0);                    // the solder mask, open over the pad
    g += box(80, 122, 80, 8, CU, "none", 0) + box(190, 122, 50, 8, CU, "none", 0) + box(280, 122, 120, 8, CU, "none", 0) + box(430, 122, 50, 8, CU, "none", 0);
    g += box(100, 198, 190, 8, CU, "none", 0) + box(330, 198, 140, 8, CU, "none", 0);
    g += box(338, 122, 6, 84, CU, "none", 0) + box(356, 122, 6, 84, CU, "none", 0) + box(344, 113, 12, 102, "#0e1318", "none", 0);     // a via
    g += box(208, 60, 14, 150, "#9aa3ad", "none", 2) + '<path d="M190 122 Q206 116 208 96 H222 Q224 116 240 122 Z" fill="#cfd6dd"/>' + box(96, 108, 44, 5, "#f4f6f8", "none", 0);
    g += note(118, 110, 528, 46, L("Serigrafia", "Silkscreen"), L("le scritte e i contorni dei componenti", "the text and the outlines of the parts"));
    g += note(300, 117, 528, 92, "Solder mask", L("la vernice che protegge il rame", "the coating that protects the copper"));
    g += note(390, 126, 528, 138, L("Rame", "Copper"), L("piste e piazzole, spesse 35 µm", "traces and pads, 35 µm thick"));
    g += note(470, 164, 528, 184, "FR4", L("vetroresina: di solito 1,6 mm", "fibreglass: usually 1.6 mm"));
    g += note(350, 200, 528, 230, "Via", L("un foro metallizzato tra i due strati", "a plated hole between the two layers"));
    g += note(215, 70, 196, 40, L("Reoforo saldato", "Soldered lead"), L("su una piazzola senza vernice", "on a pad with no coating"), "end");
    g += t(280, 246, L("lato inferiore", "bottom side"), "fig-s", "middle") + t(40, 168, L("sezione", "cross-section"), "fig-s", "middle").replace("<text ", '<text transform="rotate(-90 40 168)" ');
    return { w: 760, h: 262, svg: g, alt: L("La sezione di un circuito stampato a due strati, con i nomi delle parti", "The cross-section of a two-layer printed circuit board, with the names of its parts"),
      cap: L("Un circuito stampato a due strati, tagliato a metà. Gli spessori non sono in scala: il rame è cinquanta volte più sottile della vetroresina.", "A two-layer printed circuit board, cut in half. The thicknesses are not to scale: the copper is fifty times thinner than the fibreglass.") };
  };

  F.robotblocks = function () {
    var g = card(290, 20, 180, 62, L("Comunicazione", "Communication"), [L("Bluetooth, Wi-Fi, radio", "Bluetooth, Wi-Fi, radio")]);
    g += card(40, 130, 180, 96, L("Sensori", "Sensors"), [L("distanza, linea,", "distance, line,"), L("encoder, IMU", "encoders, IMU"), L("percepire", "sense")], "#17324a", "#2f6fd6");
    g += card(290, 130, 180, 96, L("Controllore", "Controller"), ["Arduino / ESP32", L("legge, calcola, comanda", "reads, computes, commands"), L("decidere", "decide")], "#0f4a52", "#0f7f8c");
    g += card(540, 130, 180, 96, L("Attuatori", "Actuators"), [L("driver e motori,", "drivers and motors,"), "servo", L("agire", "act")], "#4a2a14", "#fe8b3c");
    g += card(200, 276, 360, 62, L("Alimentazione", "Power"), [L("batteria e regolatori: 5 V alla logica, tensione piena ai motori", "battery and regulators: 5 V to the logic, full voltage to the motors")]);
    g += arrow(220, 178, 286, 178) + arrow(470, 178, 536, 178) + arrow(380, 126, 380, 86) + arrow(380, 86, 380, 126);
    g += arrow(250, 276, 150, 230, DIM, 1.5) + arrow(380, 276, 380, 230, DIM, 1.5) + arrow(510, 276, 610, 230, DIM, 1.5);
    g += ln("M720 178 H744 V372 H16 V178 H34", O, 1.6, "5 5") + arrow(30, 178, 38, 178) + t(380, 366, L("il mondo: quello che il robot fa cambia quello che i sensori misurano", "the world: what the robot does changes what the sensors measure"), "fig-s", "middle");
    return { w: 760, h: 386, svg: g, alt: L("Lo schema a blocchi di un robot: sensori, controllore, attuatori, alimentazione e comunicazione", "The block diagram of a robot: sensors, controller, actuators, power and communication"),
      cap: L("Ogni robot, piccolo o grande, è fatto di questi blocchi. Il giro tratteggiato è quello che conta: si chiama anello di controllo.", "Every robot, small or large, is made of these blocks. The dashed loop is the one that matters: it is called the control loop.") };
  };

  F.weatherblocks = function () {
    var g = card(30, 40, 150, 70, L("Batteria", "Battery"), [L("e regolatore a 3,3 V", "and 3.3 V regulator")]) + card(30, 190, 150, 86, "BME280", [L("temperatura, umidità,", "temperature, humidity,"), L("pressione", "pressure")], "#17324a", "#2f6fd6");
    g += card(270, 100, 180, 120, "ESP32", [L("si sveglia, misura,", "wakes up, measures,"), L("invia, torna a dormire", "sends, goes back to sleep")], "#0f4a52", "#0f7f8c");
    g += card(560, 40, 170, 70, L("Router Wi-Fi", "Wi-Fi router"), [L("la rete di casa", "the home network")]) + card(560, 190, 170, 86, "Server", [L("riceve le misure", "receives the readings"), L("e le conserva", "and stores them")]);
    g += arrow(180, 75, 268, 130, RED, 2) + t(200, 70, "3,3 V".replace(",", EN ? "." : ","), "fig-m", "start", RED);
    g += ln("M180 222 H224 V176 H268", YELLOW, 2.2) + ln("M180 246 H240 V196 H268", BLUE, 2.2) + t(105, 296, "SDA → GPIO 21", "fig-m", "middle", YELLOW) + t(105, 313, "SCL → GPIO 22", "fig-m", "middle", BLUE) + t(214, 268, "I2C", "fig-m", "middle");
    g += ln("M452 130 Q506 96 556 78", O, 2, "2 6") + arrow(548, 81, 558, 77) + t(500, 84, "Wi-Fi", "fig-m", "middle", O) + arrow(645, 112, 645, 186) + t(655, 154, "HTTP", "fig-m", "start", O);
    return { w: 760, h: 326, svg: g, alt: L("Lo schema a blocchi della stazione meteo: batteria, sensore, ESP32, router e server", "The block diagram of the weather station: battery, sensor, ESP32, router and server"),
      cap: L("La stazione meteo in un colpo d'occhio. Tra una misura e l'altra l'ESP32 resta in deep sleep: è così che una batteria dura mesi.", "The weather station at a glance. Between one reading and the next the ESP32 stays in deep sleep: that is how a battery lasts for months.") };
  };

  F.wifiblocks = function () {
    var g = card(30, 110, 150, 80, "ESP32", [L("server web sulla porta 80", "web server on port 80")], "#0f4a52", "#0f7f8c") + card(305, 110, 150, 80, L("Router", "Router"), [L("assegna gli indirizzi IP", "hands out the IP addresses")]);
    g += card(305, 250, 150, 70, L("Telefono", "Phone"), [L("sulla stessa rete", "on the same network")], "#17324a", "#2f6fd6") + card(580, 110, 150, 80, "Internet", [L("server lontani,", "remote servers,"), "MQTT, NTP"]);
    g += ln("M182 150 H300", O, 2, "2 6") + t(241, 140, "Wi-Fi", "fig-m", "middle", O) + ln("M457 150 H576", K, 2) + ln("M380 192 V246", O, 2, "2 6");
    g += arrow(330, 286, 120, 196, BLUE, 1.6) + t(212, 262, "GET /on", "fig-m", "middle", BLUE) + arrow(160, 196, 300, 262, GREEN, 1.6).replace(/stroke="[^"]+"/, 'stroke="' + GREEN + '" stroke-dasharray="6 4"') + t(262, 216, "200 OK", "fig-m", "start", GREEN);
    g += t(105, 96, "192.168.1.50", "fig-m", "middle") + t(380, 96, "192.168.1.1", "fig-m", "middle") + t(380, 340, "192.168.1.23", "fig-m", "middle");
    g += t(380, 40, L("In modalità station l'ESP32 è un dispositivo come gli altri sulla rete di casa", "In station mode the ESP32 is a device like any other on the home network"), "fig-t", "middle");
    return { w: 760, h: 352, svg: g, alt: L("Un ESP32, un router, un telefono e Internet collegati tra loro", "An ESP32, a router, a phone and the Internet connected to each other"),
      cap: L("Il telefono chiede una pagina all'indirizzo dell'ESP32, che risponde. Gli indirizzi sono di esempio: quello vero lo stampa lo sketch sul monitor seriale.", "The phone asks for a page at the address of the ESP32, which answers. The addresses are examples: the sketch prints the real one on the serial monitor.") };
  };

  F.blegatt = function () {
    var g = card(30, 120, 170, 90, L("Telefono", "Phone"), [L("centrale: cerca,", "central: scans,"), L("si collega, chiede", "connects, asks")], "#17324a", "#2f6fd6");
    g += box(330, 30, 400, 290, "#12343a", "#0f7f8c", 12) + t(530, 54, L("ESP32: la periferica", "ESP32: the peripheral"), "fig-t", "middle");
    g += box(354, 70, 352, 230, "#1b2630", "#44525f", 10) + t(530, 94, L("Servizio", "Service"), "fig-t", "middle") + t(530, 110, L("un gruppo di dati che stanno insieme", "a group of data that belong together"), "fig-s", "middle");
    g += card(376, 126, 308, 70, L("Caratteristica: temperatura", "Characteristic: temperature"), [L("si può leggere · avvisa quando cambia", "can be read · notifies when it changes")], "#0f4a52", "#0f7f8c");
    g += card(376, 212, 308, 70, L("Caratteristica: LED", "Characteristic: LED"), [L("si può scrivere", "can be written")], "#4a2a14", "#fe8b3c");
    g += arrow(372, 150, 204, 150, GREEN, 1.8) + t(288, 142, L("notifica: 22,5", "notify: 22.5"), "fig-m", "middle", GREEN) + arrow(204, 190, 372, 246, O, 1.8) + t(276, 236, L("scrive: 1", "write: 1"), "fig-m", "middle", O);
    g += ln("M115 116 V60 H326", DIM, 1.4, "4 4") + arrow(320, 60, 328, 60, DIM, 1.4) + t(220, 52, L("1. annuncio, 2. connessione", "1. advertising, 2. connection"), "fig-s", "middle");
    return { w: 760, h: 340, svg: g, alt: L("Un telefono e un ESP32 collegati in Bluetooth LE: un servizio con due caratteristiche", "A phone and an ESP32 connected over Bluetooth LE: one service with two characteristics"),
      cap: L("In BLE i dati stanno in caratteristiche, raggruppate in servizi. Ognuna ha il suo UUID e dichiara che cosa ci si può fare: leggere, scrivere, ricevere notifiche.", "In BLE the data live in characteristics, grouped into services. Each one has its UUID and declares what can be done with it: read, write, receive notifications.") };
  };

  F.roadmap = function () {
    var steps = [[L("Fondamenti", "Fundamentals"), L("tensione, corrente, Ohm", "voltage, current, Ohm")], [L("Componenti", "Components"), L("resistenze, condensatori, diodi", "resistors, capacitors, diodes")], [L("Laboratorio", "The lab"), L("breadboard, tester, saldatore", "breadboard, meter, soldering")],
      [L("Digitale", "Digital"), L("bit, livelli logici, PWM", "bits, logic levels, PWM")], [L("Arduino ed ESP32", "Arduino and ESP32"), L("il codice incontra i circuiti", "code meets circuits")], [L("Sensori e attuatori", "Sensors and actuators"), L("misurare e muovere", "measuring and moving")],
      [L("Robotica", "Robotics"), L("motori, PID, odometria", "motors, PID, odometry")], [L("Progetti", "Projects"), L("dal prototipo al circuito stampato", "from prototype to printed board")]], g = "", i;
    g += ln("M110 70 H650 a40 40 0 0 1 0 110 H110", "#44525f", 3);
    for (i = 0; i < 8; i++) {
      var top = i < 4, x = top ? 110 + i * 180 : 650 - (i - 4) * 180, y = top ? 70 : 180;
      g += '<circle cx="' + x + '" cy="' + y + '" r="17" fill="' + (i === 0 ? O : "#232a33") + '" stroke="' + O + '" stroke-width="2"/>' + t(x, y + 4.5, String(i + 1), "fig-t", "middle", i === 0 ? "#111" : "#fff");
      g += t(x, y + (top ? -30 : 42), steps[i][0], "fig-t", "middle") + t(x, y + (top ? 40 : 58), steps[i][1], "fig-s", "middle");
    }
    return { w: 760, h: 252, svg: g, alt: L("Il percorso del corso in otto tappe, dai fondamenti ai progetti", "The path of the course in eight stages, from the fundamentals to the projects"),
      cap: L("Il percorso. Ogni tappa usa quello che viene prima: se una lezione ti sembra difficile, di solito manca un pezzo di quelle precedenti.", "The path. Every stage uses what comes before: if a lesson feels hard, a piece of the earlier ones is usually missing.") };
  };

  window.LE_fig = function (el) {
    var f = F[el.dataset.fig];
    if (!f || el.dataset.ready) return;
    el.dataset.ready = "1";
    EN = document.documentElement.lang === "en";
    var r = f();
    el.innerHTML = '<svg viewBox="0 0 ' + r.w + " " + r.h + '" role="img" aria-label="' + esc(r.alt) + '">' + r.svg + "</svg><figcaption>" + esc(r.cap) + "</figcaption>";
  };
})();
