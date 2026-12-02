# In Practice
> From prototype to printed circuit board, the method for finding faults and a complete project from start to finish.

=== from-prototype-to-pcb | From Prototype to PCB
A circuit on a breadboard works until somebody touches it.
To make it last you must solder it, and there are three steps: perfboard, a custom development board and the printed circuit board.

## Perfboard

It is a board with a grid of holes and copper pads.
Components are soldered on and joined with wires or solder bridges.

| Type | Pads | Suited to |
| --- | --- | --- |
| Isolated pads | Every hole is separate | Maximum freedom, more work |
| Stripboard | Rows of connected holes | Simple, linear circuits |
| Breadboard layout | Same arrangement as a breadboard | Moving a prototype across as it is |

The breadboard-layout kind is the easiest to start with: you copy the connections one by one.

Practical tips.

- Use **sockets and female headers** for boards and modules: you can recover them later.
- Draw the layout on squared paper first.
- Make the power lines thicker than the rest.

## Why a printed circuit board

A **PCB**, *Printed Circuit Board*, replaces wires with copper tracks.

- It is compact and repeatable: ten identical boards cost little more than one.
- It has no wires to come loose.
- It lets you use surface-mount components.
- It behaves better electrically.

Today having five boards made costs a few euros, plus shipping.

{{fig:pcblayers}}

## The path

1. **Schematic.** You draw the circuit with symbols.
2. **Footprints.** You assign each symbol the physical shape of the part.
3. **Placement.** You position the components on the board.
4. **Routing.** You draw the tracks connecting them.
5. **Checking.** The program verifies the design rules.
6. **Manufacturing.** You export the files and send them to the fab.

## The software

**KiCad** is free, open source and used professionally too.
It is the recommended choice.

**EasyEDA** runs in the browser and is integrated with a manufacturer and a parts catalogue: the quickest route to a first board.

## The schematic

A well-made schematic avoids half the mistakes.

- Name signals with labels instead of running wires everywhere.
- Put a 100 nF capacitor next to every IC.
- Add **test points** on the important signals.
- Run the electrical check, **ERC**, and resolve every warning.

## Footprints

The **footprint** is the drawing of the pads the part is soldered to.
It must match the real component exactly.

A wrong footprint is the most common and most expensive mistake: the board arrives and the part does not fit.

Print the design on paper at full scale and lay the components on it before ordering.

## Placement

- Start with the parts that have a forced position: connectors, buttons, displays.
- Put the microcontroller in the middle and the rest around it, near the pins it connects to.
- Decoupling capacitors go **right against** the power pins.
- Keep switching regulators and motors away from analog signals.
- Leave an ESP32's antenna area clear: no copper under it or beside it.

## Tracks

| Current | Minimum width, 35 µm copper |
| --- | --- |
| Signals | 0.2 – 0.25 mm |
| 1 A | 0.5 mm |
| 2 A | 1 mm |
| 5 A | 3 mm |

- Avoid right angles: use 45-degree segments.
- Keep fast signal tracks short.
- Make power tracks wider.

How wide a trace has to be depends on the current it carries.

{{demo:trace}}

For signals almost any width will do: the currents are a few milliamps.
Not so for the supply of a motor or of an LED strip: a thin trace heats up, and drops voltage along the way.
When in doubt, make it wider: on a printed board there is usually room, and the extra copper costs nothing.

## The ground plane

On a two-layer board it pays to fill one whole layer with an area of copper connected to ground.

Every component then has a short, direct current return, noise falls and routing gets simpler: to connect a pin to ground you just need a hole.

A plated hole joining the two layers is called a **via**.

## The design rule check

The **DRC**, *Design Rule Check*, verifies that the design respects the manufacturer's limits: minimum track width, clearances, hole diameters.
It also flags forgotten connections.

You do not order a board with DRC errors.

## Manufacturing

You send the manufacturer the **Gerber** files, one per layer, and the drill file.
The standard settings are fine for almost everything: two layers, 1.6 mm thick, 35 µm copper.

Many manufacturers also offer **assembly**: they solder the surface-mount parts for you.
Two more files are needed, the bill of materials and the part positions.

## Before ordering

- Do the footprints match the parts you have?
- Are the connectors the right way round?
- Is the polarity of diodes, electrolytics and ICs marked on the silkscreen?
- Are there mounting holes?
- Are the programming pins accessible?
- Are the board's name and version written on it?

## The first board

The first version always has a mistake.
That is normal, and it is why you write the version on the silkscreen.

A jumper wire and a track cut with a knife fix most problems.
Then you correct the design and order the next version.

## The enclosure

A circuit with no box remains a prototype.
With a 3D printer the enclosure is designed to measure around the board: KiCad exports the PCB's three-dimensional model, to import into your modelling program.

Q: What is a via?
+ A plated hole that connects the traces of two layers
- A very wide trace
- The edge of the board
= It lets a trace change layer to get past another one.

=== debugging | Debugging
A circuit that does not work first time is the norm.
What sets experienced people apart is the method they use to find the fault.

## The attitude

The circuit does exactly what you told it, through the wiring and the code.
If it does not do what you wanted, one of your beliefs is wrong.

Debugging means finding which one, by checking them one at a time instead of taking them for granted.

## Dividing the problem

A system has three parts: the power, the wiring, the program.
And every project is made of blocks: the sensor, the display, the network.

The fundamental technique is to **isolate**.

- Test each block alone, with an example sketch from its library.
- When something stops working, go back to the last version that worked and add one thing at a time.
- If two blocks work alone but not together, the problem is in their interaction: a shared pin, the power, the memory.

## Power first

It is the first thing to measure, always.

- Is the voltage right, **measured at the component's pins** and not at the power supply's output?
- Does it hold when the load switches on, or does it collapse?
- Are the grounds of all the boards connected together?

A surprising number of "inexplicable" faults are a supply that gives way for a few milliseconds.

## Then the wiring

- Is the wire in the right hole? On a breadboard being off by one row is enough.
- Are the module's pins the ones you think? The order changes between manufacturers.
- Are TX and RX crossed? Are SDA and SCL in place?
- Are polarized components the right way round?
- Are the solder joints good?

The multimeter in continuity mode, with the circuit off, answers nearly all these questions.

## Then the program

Serial is the first tool.

```cpp
Serial.println("1: setup started");
sensor.begin();
Serial.println("2: sensor started");
WiFi.begin(SSID, PASSWORD);
Serial.println("3: wifi started");
```

The last line printed tells you where the program stopped.

Then print the values.

```cpp
Serial.print("reading=");
Serial.print(reading);
Serial.print(" threshold=");
Serial.println(threshold);
```

Nearly always, the value you see is not the one you expected.
That is where the mistake is.

## A guided path

When you do not know where to begin, begin here.

{{demo:debugtree}}

## Try it: find the fault

This sketch should switch the LED on in the dark and off when there is light.
Instead the LED stays on all the time.

```cpp
const int SENSOR = A0, LED = 9;
const int THRESHOLD = 2000;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(SENSOR);
  if (light > THRESHOLD) digitalWrite(LED, LOW);    // plenty of light: off
  else digitalWrite(LED, HIGH);                     // dark: on
  delay(100);
}
```

{{sim:ldr-led9}}

Do not guess: make the program talk.
Add `Serial.println(light);` after the reading, run it and move the light slider.

E: What is the fault, and how is it fixed?
S: `analogRead` on an Arduino Uno returns values from 0 to 1023: the reading can never go above 2000, so the LED never switches off. Look on the serial monitor at the values that arrive in the dark and in the light, and choose a threshold halfway between.

## Typical symptoms

| Symptom | Most likely causes |
| --- | --- |
| The board resets by itself | Insufficient power, spikes from a motor or the radio, watchdog |
| An I2C sensor does not answer | SDA and SCL swapped, wrong address, missing pull-ups |
| Unstable analog readings | Floating pin, no common ground, missing filter capacitor |
| Strange characters on serial | Different baud rate on board and monitor |
| A button counts several times | Contact bounce |
| Works from USB but not on battery | Voltage too low, regulator dropout, battery cannot handle the peaks |
| Works for hours and then hangs | Memory exhausted, an overflowing variable, a lost connection never restored |
| The sketch will not upload | Wrong port or board in the IDE, charge-only USB cable, a boot pin in use |
| A component is burning hot | Reversed polarity, short circuit, current beyond its limits |

## The ESP32's error messages

When an ESP32 gets into trouble, it writes the reason to serial.

| Message | Meaning |
| --- | --- |
| `Brownout detector was triggered` | The voltage fell below the threshold |
| `Guru Meditation Error ... LoadProhibited` | Access to invalid memory, usually a null pointer |
| `Task watchdog got triggered` | A task held the CPU for too long |
| `Stack canary watchpoint triggered` | A task ran out of stack |
| `rst:0x10 (RTCWDT_RTC_RESET)` | Watchdog restart, often from a forced boot pin |

In the IDE, the **ESP Exception Decoder** tool turns the addresses printed after a crash into function names and line numbers.

## Memory

On an Arduino Uno RAM is the most frequent limit.
When it runs out, the program gives no error: it starts behaving absurdly.

- Keep fixed strings in flash with the `F()` macro.

```cpp
Serial.println(F("This text takes up no RAM"));
```

- Avoid heavy use of `String`, which fragments memory.
- Check the compiler's message: above 75% of RAM used by global variables, you are at risk.

On ESP32 you can ask how much memory is left.

```cpp
Serial.println(ESP.getFreeHeap());
```

If that number falls over time, there is a memory leak.

## The tools

- **Multimeter**: voltages, continuity, currents.
- **Logic analyser**: what really travels on a bus.
- **Oscilloscope**: the shape of signals, noise, supply dips.
- **A second unit**: swapping a module for an identical one tells you at once whether it was faulty.

## Swapping parts

When you have a suspect, replace one element at a time with one you know works: the cable, the sensor, the board, the power supply.

If the problem follows the part, that is the culprit.
If it stays, you have ruled out a hypothesis.

The USB cable deserves more suspicion than it seems: many are charge-only, with no data wires.

## Explaining it to someone

Describing the problem aloud, step by step, brings out the assumption you had not checked.
It works even with an imaginary colleague.

When you ask for help on a forum, always state these things.

1. What you wanted to achieve.
2. What happens instead.
3. The wiring diagram, even as a photo.
4. The complete code, cut down to the minimum that shows the problem.
5. What you have already tried.

Preparing this list, very often, is enough to find the solution yourself.

## Building for debugging

The projects that get fixed quickly are the ones designed to be checked.

- A status LED that blinks differently according to the phase.
- Serial messages at start-up, with the program version.
- Test points on the supplies and the important signals.
- A power-up check that verifies each sensor is present and says so.

Q: What is the first thing to check when a circuit does not work?
- The program
- The most expensive sensor
+ The power supply
= The right voltage in the right place and the grounds connected: many faults end here.

=== weather-station | Project: Weather Station
This project brings together nearly everything you have seen.
A battery weather station that measures temperature, humidity and pressure, shows them on a web page and lasts months.

## What you need

| Component | Role |
| --- | --- |
| ESP32 board | Microcontroller and Wi-Fi |
| BME280 on an I2C breakout | Temperature, humidity, pressure |
| 18650 cell with holder | Power |
| TP4056 module with protection | Charging and protecting the cell |
| 3.3 V LDO regulator (HT7333 or MCP1700) | Powering the ESP32 |
| Two 1 MΩ resistors, one 100 nF capacitor | Measuring the battery |

## The circuit

**Power.**

1. Cell → pads B+ and B− of the TP4056.
2. OUT+ of the TP4056 → regulator input.
3. Regulator output → the ESP32's 3V3 pin.
4. All grounds together.
5. A 10 µF capacitor on the regulator's input and one on its output, plus 470 µF close to the ESP32 for the Wi-Fi peaks.

**Sensor.**

| BME280 | ESP32 |
| --- | --- |
| VCC | 3V3 |
| GND | GND |
| SDA | GPIO 21 |
| SCL | GPIO 22 |

**Battery measurement.**

Two 1 MΩ resistors in series between the cell's positive and ground.
The midpoint goes to GPIO 34, with 100 nF to ground.

GPIO 34 is used because it belongs to ADC1, which works even with Wi-Fi on.

{{fig:weatherblocks}}

## The sums

Before building, the numbers.

**The divider.** With two equal resistors the voltage halves: 4.2 V becomes 2.1 V, within the ADC's range.
The current wasted is 4.2 V / 2 MΩ ≈ 2 µA.

**The regulator.** The HT7333 has a dropout of about 0.1 V: it regulates while the cell is above 3.4 V.
At rest it draws 4 µA.

**The battery life.** One measurement every ten minutes.

| Phase | Current | Duration |
| --- | --- | --- |
| Start-up and reading | 40 mA | 0.5 s |
| Wi-Fi and sending | 130 mA | 3 s |
| Deep sleep, everything included | 0.03 mA | 596.5 s |

```
I average = (40 × 0.5 + 130 × 3 + 0.03 × 596.5) / 600 ≈ 0.71 mA
```

With a 2500 mAh cell and 80% usable: 2000 / 0.71 ≈ 2800 hours, almost four months.

With this demo you can redo the sums with your own numbers.

{{demo:battery}}

## The program

The board wakes, reads, transmits and goes back to sleep.
Everything happens in `setup()`.

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_BME280.h>

const char *SSID = "network-name";
const char *PASSWORD = "password";
const char *SERVER = "http://192.168.1.50:8080/readings";

const int BATTERY_PIN = 34;
const uint64_t INTERVAL_SECONDS = 600;

RTC_DATA_ATTR int measurementNumber = 0;   // survives deep sleep

Adafruit_BME280 bme;

void goToSleep() {
  esp_sleep_enable_timer_wakeup(INTERVAL_SECONDS * 1000000ULL);
  Serial.flush();
  esp_deep_sleep_start();
}

bool connectWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASSWORD);
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED) {
    if (millis() - start > 10000) return false;   // gives up after 10 seconds
    delay(100);
  }
  return true;
}

void setup() {
  Serial.begin(115200);
  measurementNumber++;

  // 1. The measurements, with the radio still off
  Wire.begin();
  if (!bme.begin(0x76)) {
    Serial.println("BME280 not found");
    goToSleep();
  }
  bme.setSampling(Adafruit_BME280::MODE_FORCED);   // a single measurement, then the sensor sleeps
  bme.takeForcedMeasurement();

  float temperature = bme.readTemperature();
  float humidity = bme.readHumidity();
  float pressure = bme.readPressure() / 100.0;
  float battery = analogReadMilliVolts(BATTERY_PIN) / 1000.0 * 2.0;

  // 2. The message
  String body = "{";
  body += "\"n\":" + String(measurementNumber);
  body += ",\"temperature\":" + String(temperature, 1);
  body += ",\"humidity\":" + String(humidity, 0);
  body += ",\"pressure\":" + String(pressure, 1);
  body += ",\"battery\":" + String(battery, 2);
  body += "}";
  Serial.println(body);

  // 3. Sending
  if (connectWiFi()) {
    HTTPClient http;
    http.begin(SERVER);
    http.addHeader("Content-Type", "application/json");
    int code = http.POST(body);
    Serial.print("Server response: ");
    Serial.println(code);
    http.end();
  } else {
    Serial.println("Network unavailable, retrying next time");
  }

  // 4. Off to sleep
  goToSleep();
}

void loop() {}
```

## What is inside

Every choice comes from a chapter.

- The sensor is read over [I2C](@i2c), in forced mode so it draws nothing between measurements.
- The battery is measured with a [divider](@partitore-di-tensione) on an [ADC1](@gpio-esp32) pin.
- The radio comes on only after the measurements, as suggested in the chapter on [battery life](@autonomia).
- The connection has a time limit: without it, an absent network would keep the board awake until the battery ran flat.
- The counter uses the RTC memory of [deep sleep](@deep-sleep).

## The server side

The program sends JSON to an address on the local network.
At the other end there can be anything able to receive an HTTP request.

- **Home Assistant**, with a webhook or better over MQTT.
- **Node-RED**, which receives the data and saves or shows it with a few blocks.
- A small Python program on a Raspberry Pi, writing it to a CSV file.
- An online service such as ThingSpeak.

## Building it for outdoors

- **The sensor must be in the air but in the shade.** A white louvred screen, 3D printable, shields it from sun and rain while letting air through.
- **Away from the ESP32**, on ten or twenty centimetres of cable: the board's heat would skew the measurement.
- **The electronics box must be watertight**, with cables entering from below.
- **Cold reduces the battery's capacity**: in winter the battery life drops.

## Improving it

These are all exercises you can do with what you know.

E: Add a check that, below 3.3 V of battery, sends the board to sleep for an hour instead of ten minutes.
S: After reading the battery: `if (battery < 3.3) { esp_sleep_enable_timer_wakeup(3600ULL * 1000000ULL); esp_deep_sleep_start(); }`. It protects the cell from too deep a discharge.

E: How would you shorten the Wi-Fi connection time?
S: With a static IP address, set with `WiFi.config()` before `WiFi.begin()`, to skip DHCP negotiation. You can also save the router's channel and address in RTC memory and pass them to `WiFi.begin()`.

E: How would you transmit once an hour while keeping a measurement every ten minutes?
S: By saving the measurements in an array declared `RTC_DATA_ATTR` and turning Wi-Fi on only when `measurementNumber % 6 == 0`, to send the six measurements together. Wi-Fi is the biggest consumer: this extends the battery life a great deal.

E: What would you add to make the station independent of the mains?
S: A small 1-2 W solar panel connected to the charger module's input. Daily consumption is about 0.06 Wh, far less than the panel produces even in winter.

## And now

You have the basics to read a schematic, choose components, write the program and find the mistakes.
The rest is learned by building.

Pick something you really need, even something small.
A project you use is the best way to keep going.

Q: Why does the weather station spend almost all its time in deep sleep?
+ To make the battery last months instead of days
- To avoid heating the sensor
- Because Wi-Fi only works at intervals
= Awake it draws tens of milliamps, asleep a few microamps.

=== projects-in-the-simulator | Five projects to try right away

A real project puts several things together: a sensor, a decision, an output, and almost always time.
Here are five of them, complete and working in the simulator.
Read the sketch, run it, then break it: it is the quickest way to see what every line is for.

## A traffic light with a pedestrian button

Three LEDs and a button.
The light stays green until a pedestrian presses the button; then it goes to yellow, then to red, and back to green.

```cpp
const int RED = 10, YELLOW = 9, GREEN = 8;
const int BUTTON = 2;

enum Phase { CARS_GREEN, CARS_YELLOW, CARS_RED };
Phase phase = CARS_GREEN;
unsigned long start = 0;
bool request = false;

void show(bool red, bool yellow, bool green) {
  digitalWrite(RED, red);
  digitalWrite(YELLOW, yellow);
  digitalWrite(GREEN, green);
}

void go(Phase next) {
  phase = next;
  start = millis();           // every phase measures time from its own start
}

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(GREEN, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(BUTTON) == LOW) request = true;   // a pedestrian has called
  unsigned long elapsed = millis() - start;

  switch (phase) {
    case CARS_GREEN:
      show(false, false, true);
      if (request && elapsed > 3000) go(CARS_YELLOW);   // at least 3 seconds of green
      break;
    case CARS_YELLOW:
      show(false, true, false);
      if (elapsed > 2000) go(CARS_RED);
      break;
    case CARS_RED:
      show(true, false, false);
      if (elapsed > 5000) {
        request = false;
        go(CARS_GREEN);
      }
      break;
  }
}
```

{{sim:traffic}}

The program is a **state machine**: at every moment it is in one phase, and each phase only knows what to show and when to move on to the next.
There is no `delay`: that is why the button is read thousands of times a second, even during the red.
The `request` variable remembers the press until the light has served it.

E: Make the yellow blink instead of staying on.
S: In the `CARS_YELLOW` phase replace `show(false, true, false)` with `show(false, (elapsed / 250) % 2 == 0, false)`: the yellow changes state every quarter of a second.

## A parking sensor

An ultrasonic sensor, a buzzer and an LED.

```cpp
const int TRIG = 7, ECHO = 6, BUZZER = 8, LED = 4;

float measureCm() {
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long duration = pulseIn(ECHO, HIGH, 30000);
  if (duration == 0) return 999;        // no echo: the way is clear
  return duration * 0.0343 / 2;
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float distance = measureCm();
  Serial.println(distance);

  if (distance > 100) {                 // far: silence
    noTone(BUZZER);
    digitalWrite(LED, LOW);
    delay(200);
  } else if (distance < 10) {           // very close: a steady sound
    tone(BUZZER, 1000);
    digitalWrite(LED, HIGH);
    delay(100);
  } else {                              // in between: beeps closer together the nearer it is
    int pause = map(distance, 10, 100, 60, 600);
    tone(BUZZER, 1000, 50);
    digitalWrite(LED, HIGH);
    delay(50);
    digitalWrite(LED, LOW);
    delay(pause);
  }
}
```

{{sim:parking}}

Three zones, three behaviours.
In the middle one `map` turns the distance into the pause between one beep and the next: 10 cm becomes 60 ms, one metre becomes 600 ms.
Move the obstacle with the slider and listen.

E: The beeps all have the same pitch. Make the note rise too as the obstacle gets closer.
S: Work out the frequency with another `map`, for example `int pitch = map(distance, 10, 100, 2000, 500);`, and use it instead of 1000 in `tone(BUZZER, 1000, 50)`.

## A thermostat

A temperature sensor, a knob, a relay and a display.

```cpp
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);

const int SENSOR = A0, KNOB = A1, RELAY = 7;
const float HYSTERESIS = 0.5;      // half a degree above and below
bool heating = false;

void setup() {
  digitalWrite(RELAY, HIGH);       // active-low module: HIGH = off
  pinMode(RELAY, OUTPUT);
  lcd.init();
  lcd.backlight();
}

void loop() {
  float temperature = analogRead(SENSOR) * 0.488;                    // LM35: 10 mV per degree
  float wanted = map(analogRead(KNOB), 0, 1023, 100, 300) / 10.0;    // from 10 to 30 degrees

  if (temperature < wanted - HYSTERESIS) heating = true;
  if (temperature > wanted + HYSTERESIS) heating = false;
  digitalWrite(RELAY, heating ? LOW : HIGH);

  lcd.setCursor(0, 0);
  lcd.print("Now  ");
  lcd.print(temperature, 1);
  lcd.print(" C  ");
  lcd.setCursor(0, 1);
  lcd.print("Want ");
  lcd.print(wanted, 1);
  lcd.print(heating ? " ON " : " OFF");
  delay(300);
}
```

{{sim:thermostat}}

The knob chooses the wanted temperature, the sensor measures the real one, the relay switches the heating on.
The **hysteresis** stops the relay from clicking all the time: it switches on half a degree below the threshold and off half a degree above.
Bring the temperature close to the wanted one and move it slowly: in the middle of the band the relay does not change.

E: What happens if you set `HYSTERESIS` to zero?
S: As soon as the temperature wobbles around the threshold, even just from measurement noise, the relay switches on and off at every reading. A real relay would not last long, and a boiler even less.

## A knob that drives a servo

```cpp
#include <Servo.h>

Servo servo;
const int KNOB = A0;
float position = 90;               // the position, filtered

void setup() {
  servo.attach(9);
  Serial.begin(9600);
}

void loop() {
  int target = map(analogRead(KNOB), 0, 1023, 0, 180);
  position = position + (target - position) * 0.1;   // it gets a tenth closer every time
  servo.write(position);
  Serial.println(position);
  delay(20);
}
```

{{sim:knob-servo}}

The servo does not jump to the new position: on every pass it covers a tenth of the distance left.
It is a **low-pass filter** written in one line, and it makes the movement smooth.
Tick “plot” in the serial monitor and turn the knob sharply: the curve reaches the target while slowing down.

E: Make the movement snappier, then slower.
S: Change the 0.1: with 0.5 the servo gets there almost at once, with 0.02 it takes a couple of seconds.

## An instrument played with light

```cpp
const int BUZZER = 8, SENSOR = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int light = analogRead(SENSOR);
  int pitch = map(light, 0, 600, 120, 1500);   // more light, a higher note
  tone(BUZZER, pitch);
  Serial.println(pitch);
  delay(30);
}
```

{{sim:theremin}}

The more light reaches the photoresistor, the higher the note.
Move the light slider: it is the same principle as the theremin, with the shadow of a hand in place of the antennas.

E: Make the note move in steps, instead of sliding.
S: Round the frequency to multiples of 100 with `pitch = pitch / 100 * 100;` before `tone`. Division between whole numbers throws the remainder away, and the multiplication brings the number back to the step below.

## What they have in common

| Project | Input | Decision | Output |
| --- | --- | --- | --- |
| Traffic light | Button | State machine with timing | Three LEDs |
| Parking | Distance | Three zones | Buzzer and LED |
| Thermostat | Temperature and knob | Comparison with hysteresis | Relay and display |
| Servo | Knob | Filter | Servo |
| Instrument | Light | Proportion | Buzzer |

Read, decide, act, and repeat: almost every project with a microcontroller has this shape.
On the [simulator](@simulator) page you can start from one of these and change the parts.

Q: Why does the traffic light use millis() instead of delay()?
- Because delay() is less precise
+ To keep reading the button while it waits
- Because millis() uses less power
= During a delay the program is stopped: a short press would be lost.

## Exercises

E: In the traffic light, why is the button press stored in `request` instead of being read only when needed?
S: Because the pedestrian presses for a moment, and at that moment the light may not be ready to change: without the variable the press would be lost.

E: In the thermostat the relay is wired “active low”. What would happen with `digitalWrite(RELAY, heating)`?
S: It would work the wrong way round: heating on when it is warm and off when it is cold. With an active-low module the level has to be inverted.
