# Actuators
> Acting on the world: relays, motors, servos, displays and addressable LEDs.

=== relays-and-loads | Relays and Loads
A pin supplies 20 mA at 5 V.
A pump, a lamp or a solenoid valve wants far more, often at a different voltage.
Between the microcontroller and the load there must always be something acting as a controlled switch.

## The three routes

| Solution | Suited to | Limits |
| --- | --- | --- |
| BJT transistor | DC loads up to about 500 mA | Runs hot at high currents |
| MOSFET | DC loads, even many amps, with PWM | DC only |
| Relay | Any load, even 230 V AC | Slow, mechanical, noisy |

For DC loads the [MOSFET](@mosfet) is almost always the best choice.
The relay is for when the load is AC or must stay fully isolated.

## The relay

A relay is a switch operated by an electromagnet.
A small current in the **coil** pulls a reed, which closes or opens the **contacts**.

Coil and contacts are insulated from each other: the control circuit and the power circuit never touch.

The contacts have three terminals.

| Terminal | Name | State |
| --- | --- | --- |
| COM | Common | The terminal that switches |
| NO | Normally open | Connected to COM only when the relay is energized |
| NC | Normally closed | Connected to COM when the relay is at rest |

Choose NO for a load that is usually off, NC for one that must stay on even if the microcontroller hangs.

## Driving the coil

The coil of a 5 V relay draws about 70 mA: too much for a pin.
You need a transistor, and since the coil is an [inductor](@induttori) you also need the flyback diode.

1. One end of the coil to the supply.
2. The other end to the collector of an NPN.
3. Emitter to ground.
4. Base to the pin through a 1 kΩ resistor.
5. A 1N4007 diode in parallel with the coil, cathode toward the supply.

## Relay modules

In practice you buy a module that already holds the transistor, diode, LED and often an optocoupler.
It has three control pins: VCC, GND and IN.

```cpp
const int RELAY = 7;

void setup() {
  digitalWrite(RELAY, HIGH);   // many modules are active low: HIGH = off
  pinMode(RELAY, OUTPUT);      // the pin becomes an output that is already high
}

void loop() {
  digitalWrite(RELAY, LOW);   // relay energized
  delay(2000);
  digitalWrite(RELAY, HIGH);   // relay at rest
  delay(2000);
}
```

{{sim:relay7}}

!!! note "Active low"
    Many modules energize when IN is pulled **LOW**.
    With these it pays to write `HIGH` to the pin before configuring it as an output, so the relay does not click at power-up.

With a 3.3 V ESP32 you need a module stated to be compatible: some 5 V modules do not switch reliably.

## The limits of the contacts

The maximum ratings are printed on the relay, for example `10A 250VAC`.
They hold for resistive loads.

Motors and lamps draw at switch-on a current many times their running current.
For these loads stay below half the stated value.

A relay switches in about ten milliseconds and withstands a few hundred thousand operations.
It is not suited to PWM or continuous switching.

## The solid-state relay

An **SSR** does the same job with no moving parts.
It is silent, fast and does not wear.

There are AC ones and DC ones, and they are not interchangeable.
They run hotter than a mechanical relay, and above a few amps need a heatsink.

## Mains voltage

!!! warning "230 V"
    Mains voltage is a danger to life.
    If you have no experience, do not wire 230 V yourself: use a ready-made smart plug, or get help from an electrician.

If you do work with mains, these are the minimum rules.

- Everything at 230 V sits in a closed, insulated enclosure.
- Cables have a cross-section suited to the current and are secured.
- There is a fuse on the live wire.
- Nothing is touched with the plug in.
- On the PCB, mains tracks and low-voltage tracks are well separated.

## Solenoid valves

A solenoid valve is a coil that opens the way for a liquid or a gas.
It is driven like a relay: transistor or MOSFET, and flyback diode.
Many work at 12 V DC or 24 V AC, and in the latter case you need a relay.

Q: Why can an Arduino pin not drive the coil of a relay directly?
- Because the relay only works at 3.3 V
+ Because the coil wants more current than the pin can give
- Because the pin is too fast
= It takes a transistor in between, with a flyback diode: relay modules already have them.

## Exercises

E: You want a safety pump to stay on even if the microcontroller hangs or loses power. Do you connect the pump to NO or NC?
S: To NC. With the relay unenergized the NC contact is closed and the pump runs. The microcontroller energizes the relay only to switch it off.

E: Why is a diode needed in parallel with the relay coil?
S: The coil is an inductor. When the transistor switches off it produces a voltage spike that would damage it: the diode absorbs it.

E: You must dim a 12 V LED strip with PWM. Relay or MOSFET?
S: MOSFET. A relay is too slow for PWM and would wear out quickly.

=== dc-motors | DC Motors
The DC motor is the simplest way to turn electricity into motion.
Two wires, a voltage, and it spins.
To control it from a microcontroller you need a power switch and, to reverse it, an H-bridge.

## How it works

Inside the motor a coil rotates in a magnetic field.
Brushes carry current to the coil and reverse it every half turn, so the push always has the same direction.

- **Speed** depends on voltage.
- **Torque**, the turning force, depends on current.
- Swapping the two wires makes the motor spin the other way.

## The three currents

| Current | When | Typical value for a hobby motor |
| --- | --- | --- |
| No-load | Spinning freely | 70 – 200 mA |
| Under load | Doing work | 300 – 800 mA |
| Stall | Blocked and powered | 1 – 3 A |

At start-up the motor is stationary, and for an instant it draws the stall current.
The supply and the driver must be sized for that.

## Never from the pin, never from the board's 5 V

A motor is not connected to a pin.
Nor is it powered from the Arduino's 5 V pin: the current spikes make the voltage collapse and reset the microcontroller.

The motor wants a **separate supply**, with its ground shared with the board.

## One direction only

To switch it on and off and set its speed a [MOSFET](@mosfet) is enough.

1. Motor positive to the motor supply.
2. Motor negative to the drain.
3. Source to ground.
4. Gate to the PWM pin with 220 Ω in series and 10 kΩ to ground.
5. Flyback diode in parallel with the motor, cathode toward the positive.

```cpp
const int MOTOR = 9;

void setup() {
  pinMode(MOTOR, OUTPUT);
}

void loop() {
  for (int v = 80; v <= 255; v += 5) {   // speeds up
    analogWrite(MOTOR, v);
    delay(50);
  }
  delay(1000);
  analogWrite(MOTOR, 0);   // stops
  delay(2000);
}
```

{{sim:motor9}}

Below a certain duty cycle the motor does not start: it lacks the torque to overcome friction.
That is why the ramp starts from 80 and not from zero.

## The H-bridge

To reverse direction you must swap the polarity on the motor.
The **H-bridge** does it with four switches arranged around the motor, in the shape of an H.

Closing one diagonal sends current through the motor one way.
Closing the other sends it the opposite way.

{{demo:hbridge}}

Nobody builds an H-bridge from loose parts: you use an integrated driver.

| Driver | Current per channel | Notes |
| --- | --- | --- |
| L298N | 2 A | Very common but old: it loses about 2 V and runs hot |
| TB6612FNG | 1.2 A | MOSFET-based, efficient, small |
| DRV8833 | 1.5 A | For 3 to 10 V motors |
| BTS7960 | 43 A | For large motors |

For a new project, the TB6612FNG or DRV8833 are better choices than the L298N.

## Using a driver

Each motor has two direction inputs and a speed input.

| IN1 | IN2 | Result |
| --- | --- | --- |
| HIGH | LOW | Forward |
| LOW | HIGH | Reverse |
| LOW | LOW | Coast: slows by inertia |
| HIGH | HIGH | Brake: stops at once |

```cpp
const int IN1 = 7;
const int IN2 = 8;
const int PWM = 9;

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(PWM, OUTPUT);
}

void move(int speed) {   // from −255 to 255
  digitalWrite(IN1, speed > 0);
  digitalWrite(IN2, speed < 0);
  analogWrite(PWM, abs(speed));
}

void loop() {
  move(200);    delay(2000);   // forward
  move(0);      delay(500);
  move(-200);   delay(2000);   // reverse
  move(0);      delay(500);
}
```

{{sim:hbridge}}

The driver has two supplies: the logic one, at the board's voltage, and the motor one.

## Noise

Brushes make sparks, and sparks make electrical noise.
A motor can throw sensors and communications into chaos.

- A 100 nF ceramic capacitor soldered directly across the motor's two terminals.
- An electrolytic of a few hundred microfarads on the motor supply.
- Motor wires twisted together and kept away from signal wires.

## Gear motors

A DC motor spins at thousands of rpm with very little torque.
A **gearbox** trades speed for torque.

The yellow gear motors in robot kits do about 200 rpm at 6 V.
The metal N20 micro gear motors are smaller, sturdier and come in many ratios.

## Knowing how far it has turned

A DC motor by itself does not know where it is.
With an [encoder](@movimento) on the shaft you can count turns, measure speed and hold it constant with a feedback control, the **PID**.

## Brushless motors

**Brushless** motors have no brushes: an electronic circuit, the **ESC**, does the commutation.
They are more efficient, more powerful and longer-lived.
They are the motors of drones, and the ESC is commanded with a signal like a servo's.

Q: How do you reverse the direction of a DC motor?
+ By reversing the direction of the current, with an H-bridge
- By lowering the voltage
- By changing the PWM frequency
= The H-bridge has four switches that connect the motor one way or the other.

## Exercises

E: A motor has a 2.5 A stall current. Is a DRV8833, which handles 1.5 A per channel, suitable?
S: No. At start-up and when blocked the motor draws 2.5 A and the driver would go into protection. You need a more capable driver, or the two channels of the DRV8833 wired in parallel.

E: With which levels on IN1 and IN2 does the motor brake?
S: Both HIGH: the driver shorts the motor terminals, and it stops quickly.

E: Every time the motor starts, the Arduino resets. What are the likely causes?
S: The motor is powered from the same source as the board and makes its voltage collapse, or the filter capacitors are missing. Use a separate supply for the motor, with a common ground.

=== servos-and-steppers | Servos and Steppers
A DC motor just spins.
When you need a precise **position** two other kinds of motor are used: the servo, which goes to an angle, and the stepper, which advances one step at a time.

## The servo motor

A hobby servo holds in a small box a DC motor, a gearbox, a potentiometer measuring the shaft angle and a control circuit.

You tell it the angle.
The circuit compares the requested angle with the real one and drives the motor until they match.
If an outside force tries to move it, it resists.

## Three wires

| Colour | Function |
| --- | --- |
| Brown or black | Ground |
| Red | Supply, 4.8 to 6 V |
| Orange or yellow | Signal |

## The signal

The servo is commanded with a pulse repeated every 20 ms.
The **width** of the pulse gives the angle.

| Pulse width | Position |
| --- | --- |
| about 1 ms | 0° |
| 1.5 ms | 90°, the centre |
| about 2 ms | 180° |

{{demo:servo}}

The exact values vary between models: many servos use pulses from 0.5 to 2.4 ms to cover the full 180 degrees.

{{fig:servosignal}}

## With Arduino

```cpp
#include <Servo.h>

Servo servo;

void setup() {
  servo.attach(9);   // signal wire on pin 9
}

void loop() {
  servo.write(0);    delay(1000);
  servo.write(90);   delay(1000);
  servo.write(180);  delay(1000);
}
```

{{sim:servo9}}

On ESP32 use the `ESP32Servo` library, with the same functions.

For a slow movement you advance one degree at a time.

```cpp
for (int angle = 0; angle <= 180; angle++) {
  servo.write(angle);
  delay(15);
}
```

## The supply

An SG90 micro servo draws 100-250 mA when moving and up to 700 mA under strain.
A standard servo easily exceeds one amp.

A single small one with no load can be powered from the Arduino's 5 V.
For anything else you need a separate 5-6 V supply, with a common ground and a 470 µF capacitor close to the servos.

A twitching servo or a resetting board is nearly always a supply problem.

## Many servos

The **PCA9685** board drives sixteen servos over I2C, with just two microcontroller pins.
It is the solution for robot arms, hexapods and animatronics.

## Continuous-rotation servos

These are modified servos, with no potentiometer.
The signal no longer gives an angle but a **speed**: 1.5 ms is stopped, above it turns one way, below it the other.

## The stepper motor

A **stepper** does not spin continuously: it advances by a small fixed angle at every pulse.
The most common make 200 steps per turn, that is 1.8 degrees per step.

Counting steps you always know where the shaft is, with no sensor.
It is the motor of 3D printers and CNC machines.

## How it works

Inside are two coils and a magnetized rotor with many teeth.
Energizing the coils in sequence makes the rotor line up each time on the next position.

A stepper holds its position even at rest, as long as it stays powered.
That is why it warms up even when not moving.

## The driver

A stepper is not connected directly: it needs a driver to manage the currents in the two coils.

| Driver | Current | Notes |
| --- | --- | --- |
| ULN2003 | 0.5 A | For the small 28BYJ-48 in kits |
| A4988 | 1 A without heatsink | The classic |
| DRV8825 | 1.5 A | Up to 32 microsteps |
| TMC2209 | 2 A | Silent, the one in modern 3D printers |

Modern drivers are commanded with just two signals.

- **STEP**: every pulse advances the motor one step.
- **DIR**: its level sets the direction.

```cpp
const int STEP = 3;
const int DIR = 4;

void setup() {
  pinMode(STEP, OUTPUT);
  pinMode(DIR, OUTPUT);
}

void rotate(long steps, bool clockwise) {
  digitalWrite(DIR, clockwise);
  for (long i = 0; i < steps; i++) {
    digitalWrite(STEP, HIGH);
    delayMicroseconds(800);   // the duration sets the speed
    digitalWrite(STEP, LOW);
    delayMicroseconds(800);
  }
}

void loop() {
  rotate(200, true);   // one full turn clockwise
  delay(1000);
  rotate(200, false);   // one turn the other way
  delay(1000);
}
```

{{sim:stepper}}

For movements with acceleration use the `AccelStepper` library.

## Setting the current

The driver has a small trimmer that sets the maximum coil current.
Adjust it to the motor's rated current.

Too low, and the motor loses steps.
Too high, and motor and driver overheat.

!!! warning "Never unplug the motor with the driver powered"
    Disconnecting a stepper while the driver is on produces a voltage spike that can destroy the driver.
    Always remove the power before touching the motor wires.

## Microstepping

Drivers can split each step into fractions: a half, a quarter, down to a thirty-second and beyond.
Movement becomes smoother and quieter, at the cost of a little torque.

## How many pulses you need

The number of pulses for each millimetre of travel depends on the motor, the microstepping and the mechanics.

```
steps per mm = steps per turn × microsteps / travel per turn
```

{{demo:stepper}}

## Losing steps

A stepper works open loop: the microcontroller assumes every pulse became a step.
If the load is too great or the acceleration too abrupt, the motor skips steps and the computed position is no longer the real one.

That is why machines home themselves at power-up, by going to touch an endstop.

## Which motor

| You need | Choose |
| --- | --- |
| To spin, with adjustable speed | DC motor |
| An angle within 180° | Servo |
| A precise position over many turns | Stepper |
| Lots of power and little weight | Brushless |

## Challenges in the simulator

E: In the servo sketch, make the horn move gently, one degree at a time.
S: Replace the contents of `loop` with two loops: `for (int a = 0; a <= 180; a++) { servo.write(a); delay(15); }` and then the same backwards, from 180 to 0.

E: In the stepper motor sketch, halve the time between one pulse and the next. What changes?
S: The motor turns twice as fast: change the two `delayMicroseconds(800)` into `400`. Past a certain limit a real motor loses steps and stalls.

Q: What tells a servo which position to move to?
- The supply voltage
- The number of pulses
+ The length of the pulse it receives
= About 1 ms for one end, 2 ms for the other, repeated every 20 ms.

## Exercises

E: What pulse width sends a servo to centre?
S: About 1.5 ms, repeated every 20 ms.

E: A 200-step-per-turn stepper is driven with a 16-microstep driver. How many pulses make one turn?
S: 200 × 16 = 3200 pulses.

E: A stepper moves an axis through a screw that advances 8 mm per turn. With 3200 pulses per turn, how many pulses move it 1 mm?
S: 3200 / 8 = 400 pulses per millimetre.

=== displays | Displays
With a display the project stops depending on the computer.
It can show a measurement, a menu, a status.
There are four main families, very different in cost and complexity.

## Which to choose

| Display | Shows | Interface | Strengths |
| --- | --- | --- | --- |
| 16×2 character LCD | Two lines of text | Parallel or I2C | Cheap, readable, simple |
| 0.96" SSD1306 OLED | 128×64 single-colour graphics | I2C | Very high contrast, few wires |
| Colour TFT (ST7789, ILI9341) | Colour graphics | SPI | Colour, size, touch |
| E-paper | Graphics, image that stays | SPI | Uses power only when it changes |
| 7-segment (TM1637) | Digits | Two wires | Visible from far away |

## The character LCD

The 16×2 LCD shows two lines of sixteen characters.
Wired directly it takes at least six pins.

With the **I2C backpack** soldered on the back two are enough, plus supply and ground.

```cpp
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);   // address, columns, rows

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);   // column 0, row 0
  lcd.print("Temperature");
}

void loop() {
  lcd.setCursor(0, 1);   // second row
  lcd.print(analogRead(A0) * 0.488, 1);
  lcd.print(" C   ");   // the spaces erase the old characters
  delay(500);
}
```

{{sim:lcd-lm35}}

If the screen stays blank but lit, turn the contrast trimmer on the backpack.
If nothing appears at all, the address may be 0x3F: find it with the [I2C scanner](@i2c).

## The OLED

An OLED has no backlight: each pixel emits its own light.
Black is truly black, and the display reads from any angle.

The 0.96 inch model with the SSD1306 controller is small, cheap and uses only two wires.

```cpp
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.setTextColor(SSD1306_WHITE);
}

void loop() {
  display.clearDisplay();   // clears the buffer in memory

  display.setTextSize(1);
  display.setCursor(0, 0);
  display.print("Voltage");

  display.setTextSize(3);
  display.setCursor(0, 24);
  display.print(analogRead(A0) * 5.0 / 1024.0, 2);
  display.print(" V");

  display.drawRect(0, 56, 128, 8, SSD1306_WHITE);   // a bar
  display.fillRect(0, 56, map(analogRead(A0), 0, 1023, 0, 128), 8, SSD1306_WHITE);

  display.display();   // sends the buffer to the screen
  delay(100);
}
```

{{sim:oled-pot}}

## The buffer

Drawing functions do not write to the screen: they write to a copy of the image kept in RAM, the **buffer**.
Only `display()` transfers it to the display.

A 128×64 pixel buffer takes 1024 bytes.
On an Arduino Uno, which has 2 kB of RAM, that is half the memory.
For graphic displays an ESP32 is far more comfortable.

!!! note "Burn-in"
    OLEDs wear: an image left fixed for months leaves a permanent imprint.
    It pays to switch the display off when not needed, or to move the content now and then.

## Colour TFTs

TFT displays have hundreds of thousands of colour pixels.
They connect over SPI, and besides the bus pins they have a **DC** pin, which tells commands from data, and a reset pin.

They are 3.3 V devices: ideal with the ESP32.

```cpp
#include <TFT_eSPI.h>

TFT_eSPI tft;

void setup() {
  tft.init();
  tft.setRotation(1);
  tft.fillScreen(TFT_BLACK);
  tft.setTextColor(TFT_WHITE, TFT_BLACK);   // white text on a black background
  tft.drawString("Hello", 10, 10, 4);       // text, x, y, font
  tft.fillCircle(160, 120, 40, TFT_ORANGE);
}

void loop() {}
```

The `TFT_eSPI` library must be configured once with the display's controller and the pins used.

## Colours

Almost all TFTs use 16 bits per pixel, in **RGB565** format: five bits for red, six for green, five for blue.
That is 65 536 colours.

A 320×240 pixel screen holds 153 600 bytes of image.
Redrawing it all on every pass is slow and flickers.

## Updating without flicker

- **Redraw only what changes.**
- **Write text with a background colour**, so the new value covers the old one without erasing first.
- **Use a sprite**: draw into a RAM buffer and transfer it in one go.

For complete interfaces, with buttons, charts and animations, there is the **LVGL** library.

How to really draw on these screens, read a touch panel and build a menu is covered in the part [Displays and interfaces](@disegnare-sullo-schermo).

## Boards with a built-in display

There are ESP32 boards with the display already fitted, such as the TTGO T-Display series and the "Cheap Yellow Display" boards.
They spare you all the wiring and are a great way to start with graphics.

## E-paper

An e-paper display holds its image while using no power.
It uses power only during a refresh, which however takes from one to a few seconds.

Paired with [deep sleep](@deep-sleep) it is perfect for battery projects: the board wakes, refreshes the screen and goes back to sleep, while the last image stays visible.

## Challenges in the simulator

E: In the LCD sketch, write your name on the first row in place of the word that is there.
S: Change the text inside the first `lcd.print("...")`. You have 16 characters per row: the extra ones are not shown.

E: Delete the spaces after the C in `" C   "`, then use the slider to take the temperature from 12 degrees to 8. What is left on the screen?
S: One letter too many: the number lost a digit, the new text is shorter and the last old character stays there. The display erases nothing by itself: that is what the spaces are for.

E: In the OLED sketch turn the knob: what does the bar at the bottom stand for?
S: The same voltage written above, in proportion: at 5 V the bar is full.

Q: How many signal wires does an I2C display need?
+ Two: SDA and SCL
- Eight
- Just one
= Plus power and ground. That is why I2C displays are so convenient.

## Exercises

E: An LCD with an I2C backpack lights up but shows no text. What do you check first?
S: The contrast trimmer on the backpack, then the I2C address, which may be 0x27 or 0x3F.

E: You draw on an OLED but the screen stays black. What have you probably forgotten?
S: The call to `display.display()`, which transfers the buffer to the screen.

E: You want a wall thermometer that runs a year on a battery and is always readable. Which display do you choose?
S: An e-paper. It holds its image with no power, and the board can stay in deep sleep between refreshes.

=== addressable-leds | Addressable LEDs
A strip of addressable LEDs has hundreds of RGB LEDs, each controllable separately, from a single microcontroller pin.
It is one of the most fun and easiest components to use.

## How they work

Each LED holds, in one package, three coloured LEDs and a tiny integrated circuit.
The LEDs are chained together.

The microcontroller sends the colour data for the whole strip, one after another.
The first LED keeps the first three bytes, and passes everything else on to the next.
The second does the same, and so on.

Each LED keeps its colour until it receives new data.

## The types

| Type | Voltage | Data wires | Notes |
| --- | --- | --- | --- |
| WS2812B | 5 V | 1 | The most common, known as NeoPixel |
| SK6812 RGBW | 5 V | 1 | With a fourth, white LED |
| WS2815 | 12 V | 1 + backup | Less voltage drop on long strips |
| APA102, SK9822 | 5 V | 2 (data and clock) | Faster and less timing-critical |

Strips are sold with 30, 60 or 144 LEDs per metre, and are cut at the marked points.

## The connections

Three wires: **5 V**, **GND** and **DIN**, the data input.
The strip has a direction, shown by an arrow: data enters at DIN and leaves at DOUT.

Three precautions avoid nearly every problem.

1. A **330 Ω resistor** in series with the data wire, close to the strip.
2. A **1000 µF capacitor** between 5 V and GND at the strip's input.
3. A **common ground** between the strip's power supply and the microcontroller.

## The code

```cpp
#include <FastLED.h>

const int DATA_PIN = 6;
const int NUM_LED = 30;

CRGB led[NUM_LED];

void setup() {
  FastLED.addLeds<WS2812B, DATA_PIN, GRB>(led, NUM_LED);
  FastLED.setBrightness(60);   // from 0 to 255: keeping it low saves current
}

void loop() {
  static uint8_t hue = 0;

  for (int i = 0; i < NUM_LED; i++) {
    led[i] = CHSV(hue + i * 8, 255, 255);   // a scrolling rainbow
  }
  FastLED.show();   // sends the colours to the strip

  hue++;
  delay(20);
}
```

{{sim:strip30}}

As with displays, you modify an array in memory and then `show()` transmits it.

## RGB and HSV

A colour can be described in two ways.

**RGB**: how much red, green and blue, each from 0 to 255.

```cpp
led[0] = CRGB(255, 80, 0);   // orange
```

**HSV**: hue, saturation and value.
Hue runs around the colour wheel.

```cpp
led[0] = CHSV(160, 255, 255);   // full blue
```

{{demo:hsv}}

For animations HSV is far more convenient: to scroll a rainbow you just increase the hue.

## The power supply

This is the point people get wrong most often.

Each LED, lit full white, draws up to **60 mA**.

```
maximum current = number of LEDs × 60 mA
```

A 60-LED strip can ask for 3.6 A.
A 300-LED one, 18 A.

{{demo:strip}}

In practice colour animations use about a third of that figure, but the power supply must be chosen with margin.

- **Do not power the strip from the board's 5 V pin**, if there are more than about ten LEDs.
- Connect the power supply directly to the strip.
- Limit the current from code.

```cpp
FastLED.setMaxPowerInVoltsAndMilliamps(5, 2000);   // never more than 2 A
```

## Voltage drop

A strip's copper tracks are thin.
On a long strip the voltage sags along the way, and the last LEDs turn reddish: blue and green, which want more voltage, fade first.

The fix is **power injection**: connect 5 V and GND at the end of the strip too, and every metre or two on longer ones.

## The signal level

5 V WS2812Bs expect a high data level of at least 3.5 V.
An ESP32's 3.3 V is below the threshold.

It often works anyway, especially with short wires.
When random colours or flicker appear, you need a level shifter such as the 74AHCT125 between the pin and the strip.

## Matrices

An 8×8 or 16×16 matrix is a strip folded in a zigzag.
To light the pixel at column x and row y you must work out its position in the chain.

```cpp
int idx(int x, int y, int width) {
  if (y % 2 == 0) return y * width + x;   // even rows: left to right
  return y * width + (width - 1 - x);     // odd rows: right to left
}
```

## WLED

If you care about the lights and not the programming, **WLED** is a ready-made firmware for ESP32.
You flash it to the board, connect the strip and control dozens of effects from an app or a web page.

Q: How many pins does it take to drive a strip of 60 WS2812 LEDs?
- Sixty
+ One
- Three for every LED
= The data pass from one LED to the next: each keeps its own and forwards the rest.

## Exercises

E: What maximum current can a 144-LED strip draw?
S: 144 × 60 mA = 8.64 A at full white. You need a 5 V supply of at least 10 A, or a limit set from code.

E: The last LEDs of a five-metre strip are yellowish-red instead of white. Why, and how do you fix it?
S: The voltage sags along the tracks and is no longer enough for the blue and green LEDs. Fix it by injecting power at the end and at intermediate points.

E: What is the 330 Ω resistor on the data wire for?
S: It damps reflections and spikes on the signal, and protects the input of the first LED.
