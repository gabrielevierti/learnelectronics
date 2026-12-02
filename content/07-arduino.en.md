# Arduino
> The first microcontroller: writing a sketch, reading inputs, driving outputs, managing time.

=== microcontrollers | Microcontrollers
So far the circuits did one thing, decided by their components.
A microcontroller does what you write for it, and changing the program is enough to change the behaviour.

## What it is

A microcontroller is a complete computer inside a single chip.
It holds everything it needs.

| Part | Role |
| --- | --- |
| CPU | Executes the program's instructions |
| Flash memory | Keeps the program, even without power |
| RAM | Holds the variables while the program runs |
| GPIO | The pins you can use as inputs or outputs |
| Peripherals | ADC, timers, PWM, serial ports, I2C, SPI |

Compared with a computer it is very slow and has very little memory.
In return it costs a few euros, draws very little, starts instantly and talks directly to electronics.

Inside that black chip are all the pieces of a computer.

{{demo:mcu}}

## Microcontroller and microprocessor

A **microprocessor**, like the one in a PC or a Raspberry Pi, is just the CPU.
It needs external memory and peripherals, and runs an operating system.

A **microcontroller** has everything on board and runs a single program, yours, from power-up onward.

| | Arduino Uno | Raspberry Pi 4 |
| --- | --- | --- |
| Type | Microcontroller | Computer with an operating system |
| Start-up | Instant | Tens of seconds |
| Consumption | About 50 mA | From 600 mA up |
| Precise timing | Yes | Difficult |
| Suited to | Reading sensors, driving motors | Video, networking, heavy processing |

## What Arduino is

Arduino is three things at once.

- A **board**: a microcontroller already mounted with a regulator, a USB connector and convenient pins.
- A **development environment**, the Arduino IDE, for writing and uploading programs.
- A set of **libraries** that hide the chip's details behind simple functions.

It was born in Ivrea, Italy, in 2005, so that design students could use electronics without being engineers.

## The Arduino Uno

It is the reference board, the one to start with.

| Feature | Value |
| --- | --- |
| Microcontroller | ATmega328P, 8 bit |
| Clock | 16 MHz |
| Flash memory | 32 kB |
| RAM | 2 kB |
| Logic voltage | 5 V |
| Digital pins | 14, of which 6 with PWM |
| Analog inputs | 6, 10 bit |
| Current per pin | 20 mA recommended |

Two kilobytes of RAM is not much: one long string is enough to fill it.
For learning, though, it is a limit you will not hit soon.

## The board's pins

**Digital pins 0 to 13.** Two-level inputs or outputs.
Pins 0 and 1 are used by serial communication with the computer: best left free.
Pin 13 is connected to the on-board LED.

**Analog pins A0 to A5.** Inputs for measuring voltages.
They can also be used as digital pins.

**Power pins.**

| Pin | Function |
| --- | --- |
| 5V | Regulated 5 V output, for powering sensors and modules |
| 3.3V | 3.3 V output, with little current available |
| GND | Ground |
| VIN | Input for an external 7 to 12 V supply |

{{fig:unopinout}}

## The other boards

| Board | For |
| --- | --- |
| Nano | Like the Uno, but small and breadboard-friendly |
| Mega 2560 | Many more pins and more memory |
| Uno R4 | The modern Uno, 32 bit, still 5 V |
| ESP32 | Wi-Fi, Bluetooth and far more power, at 3.3 V |

The code you learn on the Uno runs almost unchanged on all of them.

## Installing the environment

1. Download the Arduino IDE from the official site and install it.
2. Connect the board with the USB cable.
3. In **Tools → Board** choose the model.
4. In **Tools → Port** choose the port that appears when you plug the board in.

Compatible boards often use a CH340 USB converter.
If the port does not appear, its driver must be installed.

With the board recognized, you are ready for the [first sketch](@primo-sketch).

Q: Where does the sketch go when you upload it to the board?
- Into the RAM
+ Into the flash memory
- Into the EEPROM
= Flash keeps the program even without power; RAM holds the variables while it runs.

=== first-sketch | The First Sketch
A program for Arduino is called a sketch.
The first one you write blinks an LED: it is the electronic equivalent of "Hello, world".

## The structure

Every sketch has two mandatory functions.

```cpp
void setup() {
  // runs once, at power-up
}

void loop() {
  // runs continuously, forever
}
```

`setup()` prepares the board.
`loop()` holds the behaviour, and when it reaches the end it starts again, thousands of times a second.

## Blink

```cpp
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);   // the LED pin is an output
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);   // turns the LED on
  delay(1000);                       // waits one second
  digitalWrite(LED_BUILTIN, LOW);    // turns the LED off
  delay(1000);                       // waits one second
}
```

{{sim:uno}}

The thing above is not a picture: it is a simulated Arduino Uno, and the sketch can be edited.
Press **Run** and watch the “L” LED on the board.

- The code is yours: change a number, press Run again and see the effect at once.
- **Slow motion** runs one statement at a time and highlights the line the program is on.
- **Pause** and **One step** do the same by hand, one statement per click.
- If you make a typing mistake, the simulator points at the line and explains the error, as the compiler does but in plainer words.
- **Restore the code** puts back the sketch of the lesson.

You will find it again in many lessons, each time with the right parts already wired.
On the [simulator](@simulator) page you can instead build the circuit you want.

!!! note "What is simulated and what is not"
    The simulator really runs your program, with the timing and the limits of an Arduino Uno: an `int` goes up to 32,767, an input left unconnected reads random values, buttons bounce.
    It does not simulate the currents and voltages of the circuit: an LED without a resistor does not burn out here.
    For that there are the laws of the first chapters, and the multimeter.

`LED_BUILTIN` is the name of the pin the on-board LED is connected to, 13 on the Uno.

{{demo:blink}}

## Line by line

`pinMode(pin, mode)` tells the microcontroller how to use a pin.
The modes are `OUTPUT`, `INPUT` and `INPUT_PULLUP`.

`digitalWrite(pin, value)` sets an output high (`HIGH`, 5 V) or low (`LOW`, 0 V).

`delay(milliseconds)` halts the program for the given time.

## Uploading the sketch

1. Press **Verify** to compile: the IDE checks that the code is correct.
2. Press **Upload**: the program is compiled and transferred to the board.
3. The TX and RX LEDs flicker during the transfer.
4. When the upload ends, the program starts by itself.

The program stays in flash memory.
Unplug and replug the power, and it starts again.

## Compile errors

Sooner or later the IDE will show you an error in red.
The most common ones are trivial.

| Message | Likely cause |
| --- | --- |
| `expected ';' before ...` | A semicolon is missing on the previous line |
| `'x' was not declared in this scope` | A misspelt name, or an undeclared variable |
| `expected '}' at end of input` | A closing brace is missing |

Always read the first error in the list: the others are often a consequence of it.

## Variables and constants

```cpp
const int LED = 9;     // a constant: it never changes
int brightness = 0;    // an integer variable
float voltage = 3.3;   // a number with a decimal point
bool isOn = false;     // true or false
```

Always name pins with a constant.
If one day you move the LED from pin 9 to pin 6, you change a single line.

## Decisions and repetition

```cpp
if (temperature > 30) {
  digitalWrite(FAN, HIGH);
} else {
  digitalWrite(FAN, LOW);
}

for (int i = 0; i < 5; i++) {
  // runs five times, with i equal to 0, 1, 2, 3, 4
}
```

## Functions

When a piece of code repeats, it becomes a function.

```cpp
void blink(int pin, int times) {
  for (int i = 0; i < times; i++) {
    digitalWrite(pin, HIGH);
    delay(200);
    digitalWrite(pin, LOW);
    delay(200);
  }
}

void loop() {
  blink(LED_BUILTIN, 3);
  delay(2000);
}
```

## An external LED

Now the same program with an LED on the breadboard.

1. Pin 9 → 220 Ω resistor.
2. Resistor → LED anode, the long lead.
3. LED cathode → GND.

In the code replace `LED_BUILTIN` with `9`.
The reason for 220 Ω is in the chapter on [LEDs](@led).

Q: How many times does the `setup()` function run?
- On every pass of the program
+ Once only, at power-up or after a reset
- Never: it is only for the compiler
= `setup` prepares the board once; then `loop` repeats forever.

## Challenges in the simulator

Go back to the sketch of the blinking LED and try changing it.

E: Make the LED blink five times a second.
S: A whole blink has to last 200 ms: change the two `delay(1000)` into `delay(100)`.

E: Make a “heartbeat” blink: a short flash, then a long pause.
S: Use two different times: `delay(100)` after `HIGH` and `delay(900)` after `LOW`.

E: Delete the second `delay` and press Run. The LED looks always on: why?
S: It is not always on: it is switched off and back on a few millionths of a second later, too fast for the eye to notice. In slow motion you can see it happen.

## Exercises

E: Change Blink so the LED stays on for 100 ms and off for 900 ms.
S: Just change the two delays: `delay(100)` after `HIGH` and `delay(900)` after `LOW`.

E: What is the difference between `setup()` and `loop()`?
S: `setup()` runs once at power-up or after a reset. `loop()` runs repeatedly, without end.

E: Write a `loop()` that blinks SOS in Morse code: three short flashes, three long, three short.
S: Three `for` loops: the first and third with the LED on for 200 ms, the second for 600 ms, always with a 200 ms gap between flashes, and a long pause at the end. With a `flash(duration)` function the code stays just a few lines long.

=== digital-inputs-and-outputs | Digital Inputs and Outputs
Digital pins are the most direct way a microcontroller touches the world.
As outputs they switch on and off, as inputs they read whether a voltage is high or low.

## Outputs

A pin configured as `OUTPUT` is connected by the chip to the supply or to ground.

```cpp
pinMode(8, OUTPUT);
digitalWrite(8, HIGH);   // the pin is at 5 V
digitalWrite(8, LOW);    // the pin is at 0 V
```

## How much current a pin can give

This is the limit that matters most.

| Board | Per pin, recommended | Per pin, absolute maximum | Whole chip |
| --- | --- | --- | --- |
| Arduino Uno | 20 mA | 40 mA | 200 mA |
| ESP32 | about 20 mA | 40 mA | depends on the module |

An LED with its resistor is fine.
A motor, a relay, an LED strip is not: they burn the pin.
For those you need a [transistor](@transistor-bjt) or a [MOSFET](@mosfet).

A pin can both **source** current, when it is high and the load goes to ground, and **sink** it, when it is low and the load goes to the supply.

## Inputs

A pin configured as `INPUT` supplies nothing: it only observes.

```cpp
pinMode(2, INPUT_PULLUP);
int state = digitalRead(2);   // HIGH or LOW
```

An input must always have a defined level.
That is why buttons are used with `INPUT_PULLUP`, as explained in the chapter on [pull-up and pull-down](@pull-up-e-pull-down).

## A button that lights an LED

Button between pin 2 and GND, LED with resistor on pin 9.

```cpp
const int BUTTON = 2;
const int LED = 9;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(BUTTON) == LOW) {   // pressed: with the pull-up the logic is inverted
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}
```

{{sim:button2-led9}}

## Detecting the press

The program above keeps the LED on while you hold the button.
Often you need something else: to do something **once** at the moment the button is pressed.

To do that you compare the current state with that of the previous pass.

```cpp
const int BUTTON = 2;
const int LED = 9;

bool previousState = HIGH;
bool ledOn = false;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  bool state = digitalRead(BUTTON);

  if (previousState == HIGH && state == LOW) {   // it was released, now it is pressed
    ledOn = !ledOn;                              // toggles the LED state
    digitalWrite(LED, ledOn);
    delay(30);   // a minimal debounce
  }

  previousState = state;
}
```

{{sim:button2-led9}}

Each press toggles the LED.
The change from one level to the other is called an **edge**: falling from HIGH to LOW, rising from LOW to HIGH.

## Other digital inputs

Anything that gives two levels is read the same way.

- A switch or a limit switch.
- A PIR motion sensor, which sets its output high when it detects someone.
- A Hall-effect sensor, which reacts to a magnet.
- A magnetic door contact.

!!! warning "Mind the voltages"
    An input only withstands voltages between 0 V and its supply.
    A 12 V signal must first be lowered with a divider or isolated with an optocoupler.

Q: With `INPUT_PULLUP` and a button wired to ground, what does `digitalRead` read while you hold the button down?
+ LOW
- HIGH
- A random value
= The button connects the pin to ground. At rest it is the internal resistor that keeps it HIGH: that is why the logic is inverted.

## Challenges in the simulator

E: In the first sketch with the simulator, reverse the behaviour: LED on at rest, off while you hold the button.
S: Swap `HIGH` and `LOW` in the two `digitalWrite` calls. Or replace the whole `if` with `digitalWrite(LED, digitalRead(BUTTON));`.

E: In the second sketch delete `delay(30);` and press the button ten times or so. Now and then the LED does not change: what happened?
S: The contacts of the button bounce, and the simulator reproduces it: within a few milliseconds the program sees two presses and flips the LED twice. The `delay(30)` was there to let the bounces pass.

E: In the first sketch, make the LED blink only while the button is pressed.
S: Inside the `if` write `digitalWrite(LED, HIGH); delay(150); digitalWrite(LED, LOW); delay(150);` and leave the `else` as it is.

## Exercises

E: Why can't you connect a 200 mA motor directly to a pin?
S: A pin handles 20 mA, 40 at the absolute maximum. At 200 mA it is damaged. You need a transistor or a MOSFET to switch the motor current.

E: Change the first example so the LED is on when the button is released and off when it is pressed.
S: Swap the two `digitalWrite` calls, or write `digitalWrite(LED, digitalRead(BUTTON));`: with the pull-up the pin reads HIGH when the button is released.

E: Write a program that counts presses and lights the LED after the fifth.
S: Use falling-edge detection to increment a `count` variable, and in `loop()` light the LED when `count >= 5`.

=== analog-inputs | Analog Inputs
A digital input tells two levels apart.
An analog input measures a voltage and returns a number.
This is how a microcontroller reads a potentiometer, a photoresistor or a temperature sensor.

## analogRead

```cpp
int value = analogRead(A0);   // from 0 to 1023 on an Arduino Uno
```

The function uses the internal [ADC](@adc-e-dac).
On an Arduino Uno 0 corresponds to 0 V and 1023 to about 5 V.
Each reading takes about a tenth of a millisecond.

## Reading a potentiometer

Connect the two ends of the potentiometer to 5 V and GND, and the centre wiper to A0.

```cpp
void setup() {
  Serial.begin(9600);
}

void loop() {
  int value = analogRead(A0);
  float voltage = value * 5.0 / 1024.0;

  Serial.print(value);
  Serial.print("  ->  ");
  Serial.print(voltage);
  Serial.println(" V");

  delay(200);
}
```

{{sim:pot-a0}}

Open the **Serial Monitor** and turn the knob: the values go from 0 to 1023.

## Rescaling with map

Often the reading must be converted to another range.

```cpp
int value = analogRead(A0);                     // 0 … 1023
int brightness = map(value, 0, 1023, 0, 255);   // 0 … 255
analogWrite(9, brightness);
```

With these three lines the potentiometer sets the brightness of an LED.

`map()` works with integers and does not clamp the result.
If the value can fall outside the range, add `constrain()`.

```cpp
brightness = constrain(brightness, 0, 255);
```

## Reading a resistive sensor

A photoresistor changes resistance with light, but the ADC measures voltages.
You put it in a [divider](@partitore-di-tensione) with a fixed resistor.

1. Photoresistor between 5 V and A0.
2. 10 kΩ resistor between A0 and GND.

With more light the sensor's resistance drops and the voltage on A0 rises.

```cpp
const int SENSOR = A0;
const int LED = 9;
const int THRESHOLD = 400;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  int light = analogRead(SENSOR);
  digitalWrite(LED, light < THRESHOLD);   // turns on when it gets dark
  delay(100);
}
```

{{sim:ldr-led9}}

## Hysteresis

The program above has a flaw.
When the light is near the threshold, the reading wobbles above and below it and the LED flickers.

The fix is two thresholds instead of one.

```cpp
const int ON_BELOW = 350;    // below this value it turns on
const int OFF_ABOVE = 450;   // above this value it turns off
bool isOn = false;

void loop() {
  int light = analogRead(A0);
  if (light < ON_BELOW) isOn = true;
  if (light > OFF_ABOVE) isOn = false;
  digitalWrite(9, isOn);
  delay(100);
}
```

Between the two thresholds the state does not change.
It is the same principle as a home thermostat.

## Steadier readings

- **Average** several readings.
- Put a 100 nF **capacitor** between the input and ground.
- Keep the signal wires short.
- If the sensor has a high impedance, discard the first reading after changing channel.

## Limits to remember

- The voltage on the pin must never leave the range between 0 V and the supply.
- Accuracy depends on the reference, which is usually the supply itself.
- An analog input left unconnected gives random values, like a floating digital pin.

Q: On an Arduino Uno powered at 5 V, `analogRead` returns 512. What voltage is on the pin?
- 5 V
+ About 2.5 V
- 512 mV
= 512 is half of 1024, so the voltage is half of 5 V.

## Challenges in the simulator

E: In the potentiometer sketch turn the knob until the serial monitor writes 2.50 V. What number does `analogRead` read?
S: 512, that is half of 1024: the knob is halfway.

E: Still there, tick “plot” in the serial monitor and move the knob back and forth. There are two lines: which ones?
S: One is the value read, from 0 to 1023. The other is the voltage, from 0 to 5: it looks flat because it shares the scale with the first.

E: In the photoresistor sketch lower the light: at what point does the LED come on? Then make it come on only when it is almost dark.
S: It comes on when the reading drops below `THRESHOLD`, that is below 400: that happens with the light around 60%. For darkness lower the threshold, to 100 for example.

## Exercises

E: A potentiometer on A0 gives 256. What voltage is on the wiper?
S: 256 × 5 / 1024 = 1.25 V, a quarter of the travel.

E: Write the line that converts a 0 to 1023 reading into an angle from 0 to 180 degrees.
S: `int angle = map(analogRead(A0), 0, 1023, 0, 180);`

E: A thermostat switches the heating on below 19.5 °C and off above 20.5 °C. What is this technique called, and what is it for?
S: Hysteresis. It stops the output switching on and off continuously when the measurement hovers around a single threshold.

=== serial | Serial Communication
A microcontroller has no screen.
The serial port is the simplest way to make it tell you what is going on, and it is the debugging tool you will use most.

## Opening the port

```cpp
void setup() {
  Serial.begin(9600);   // speed in bits per second
  Serial.println("Ready");
}
```

The number is the **baud rate**.
It must be the same in the program and in the Serial Monitor, otherwise you see meaningless characters.

9600 is the historical value.
115200 is twelve times faster and the most used today, especially on ESP32.

## Writing

```cpp
Serial.print("Temperature: ");   // prints without a line break
Serial.print(23.456, 1);         // one decimal: 23.5
Serial.println(" C");            // prints and ends the line
```

For integers you can choose the base.

```cpp
Serial.println(42, BIN);   // 101010
Serial.println(42, HEX);   // 2A
```

## The Serial Monitor

In the IDE, **Tools → Serial Monitor** shows everything the board sends.
Pick the same baud rate as the program at the bottom right.

## The Serial Plotter

**Tools → Serial Plotter** draws a graph of the numbers received.
Just print one value per line.

```cpp
void loop() {
  Serial.println(analogRead(A0));
  delay(20);
}
```

For several curves, print the values on the same line separated by commas.
For watching a sensor move it is far more useful than a column of numbers.

## Reading

Communication works the other way too.

```cpp
void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  if (Serial.available() > 0) {   // has at least one character arrived?
    char c = Serial.read();       // reads it
    if (c == '1') digitalWrite(LED_BUILTIN, HIGH);
    if (c == '0') digitalWrite(LED_BUILTIN, LOW);
  }
}
```

{{sim:uno}}

Type `1` or `0` in the Serial Monitor and press Enter: the LED obeys.

## Reading numbers and commands

```cpp
void loop() {
  if (Serial.available() > 0) {
    int value = Serial.parseInt();   // reads an integer
    if (Serial.read() == '\n') {     // the line is complete
      analogWrite(9, constrain(value, 0, 255));
      Serial.print("Brightness: ");
      Serial.println(value);
    }
  }
}
```

For text commands you read the whole line.

```cpp
String line = Serial.readStringUntil('\n');
line.trim();
if (line == "on") digitalWrite(LED_BUILTIN, HIGH);
```

## Debugging with serial

When a program does not do what you expect, make it talk.

```cpp
Serial.print("reading = ");
Serial.print(reading);
Serial.print("  threshold = ");
Serial.println(threshold);
```

Printing values at key points shows at once where reality departs from what you thought.

!!! note "Serial costs time"
    At 9600 baud each character takes about a millisecond.
    Printing many lines in a fast loop slows the whole program.
    Use 115200 and print only what you need.

## Pins 0 and 1

On the Uno serial uses pins 0 (RX) and 1 (TX), the same ones connected to the USB converter.
If you connect something else to them, uploading sketches can fail.

How the protocol works on the wire, bit by bit, is covered in the chapter on the [UART](@uart).

Q: Strange symbols appear in the serial monitor instead of text. What is the most likely cause?
+ The speed of the monitor differs from the one written in `Serial.begin`
- The USB cable is too long
- A semicolon is missing in the sketch
= Whoever sends and whoever receives must use the same speed, 9600 baud for example. Without a semicolon the sketch would not even upload.

## Challenges in the simulator

E: Run the sketch with the simulator, type 1 in the field under the serial monitor and press Enter. Then try 0. What does the “L” LED on the board do?
S: With 1 it turns on, with 0 it turns off: every character you type reaches the program, which reads it with `Serial.read()`.

E: Add a command: with the letter t the LED changes state.
S: After the two `if` lines add `if (c == 't') digitalWrite(LED_BUILTIN, !digitalRead(LED_BUILTIN));`. On an output pin `digitalRead` returns the last value written.

E: Make the program answer: after every command it has to write “on” or “off”.
S: Turn each `if` into a block with curly brackets and add `Serial.println("on");` or `Serial.println("off");` inside.

## Exercises

E: In the Serial Monitor you see only strange symbols. What is the most likely cause?
S: The Monitor's baud rate differs from the one passed to `Serial.begin()`.

E: What is the difference between `Serial.print()` and `Serial.println()`?
S: `println()` adds the line-ending characters at the end, `print()` does not.

E: Write a program that prints the voltage read on A0 with two decimals every half second.
S: In `loop()`: `Serial.println(analogRead(A0) * 5.0 / 1024.0, 2); delay(500);`, with `Serial.begin(9600)` in `setup()`.

=== millis | Doing Several Things with millis
`delay()` is convenient, but it has a serious flaw: while it waits, the program does nothing else.
It does not read buttons, update sensors or respond.
To do several things at once you need another way of handling time.

## The problem

```cpp
void loop() {
  digitalWrite(LED, HIGH);
  delay(1000);
  digitalWrite(LED, LOW);
  delay(1000);

  if (digitalRead(BUTTON) == LOW) {   // checked once every two seconds
    // ...
  }
}
```

If you press the button during a `delay()`, the program does not notice.

## millis()

`millis()` returns the number of milliseconds elapsed since power-up.
It halts nothing: it looks at the clock and returns at once.

The idea is to stop saying "wait one second" and start asking "has one second passed yet?".

## Blink without delay

```cpp
const int LED = 9;
const unsigned long INTERVAL = 1000;

unsigned long lastChange = 0;
bool isOn = false;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  unsigned long now = millis();

  if (now - lastChange >= INTERVAL) {   // has enough time passed?
    lastChange = now;                   // records the moment of the change
    isOn = !isOn;
    digitalWrite(LED, isOn);
  }

  // here the program is free to do other things, thousands of times a second
}
```

{{sim:led9}}

`loop()` runs extremely fast.
Almost always the condition is false and nothing happens.
Once a second it becomes true, and the LED changes state.

## Several tasks at once

Each task has its own stopwatch.

```cpp
unsigned long lastLed = 0;
unsigned long lastReading = 0;

void loop() {
  unsigned long now = millis();

  if (now - lastLed >= 500) {   // every half second
    lastLed = now;
    digitalWrite(LED, !digitalRead(LED));
  }

  if (now - lastReading >= 2000) {   // every two seconds
    lastReading = now;
    Serial.println(analogRead(A0));
  }

  if (digitalRead(BUTTON) == LOW) {   // on every pass: immediate response
    // ...
  }
}
```

No task blocks the others.

## Overflow

`millis()` returns an `unsigned long`, which goes up to about 4.3 billion.
After almost 50 days the counter wraps back to zero.

If you write the comparison as a subtraction, it still works.

```cpp
if (millis() - lastChange >= INTERVAL)   // correct, always
if (millis() >= lastChange + INTERVAL)   // wrong at overflow
```

With unsigned numbers the subtraction gives the right result even when the counter has wrapped.
Always use `unsigned long` for times.

## The state machine

When behaviour has several phases, it pays to name them.
A **state machine** is a variable that remembers which phase you are in, and a `switch` that decides what to do in each.

A traffic light.

```cpp
enum State { GREEN, YELLOW, RED };
State state = GREEN;
unsigned long stateStart = 0;

void setState(State next) {
  state = next;
  stateStart = millis();
  digitalWrite(GREEN_PIN, next == GREEN);
  digitalWrite(YELLOW_PIN, next == YELLOW);
  digitalWrite(RED_PIN, next == RED);
}

void loop() {
  unsigned long elapsed = millis() - stateStart;

  switch (state) {
    case GREEN:  if (elapsed >= 5000) setState(YELLOW); break;
    case YELLOW: if (elapsed >= 1500) setState(RED);  break;
    case RED:  if (elapsed >= 5000) setState(GREEN);  break;
  }

  // the rest of the program keeps running
}
```

Almost any program that does several things over time is well written this way.

## micros()

For shorter times there is `micros()`, which counts microseconds.
On an Arduino Uno it has a 4 µs resolution and wraps after about 70 minutes.

## When delay is still fine

In simple programs, in `setup()`, and for very short pauses.
A `delay(10)` never hurt anyone.
The problem is long `delay()` calls inside `loop()`.

Q: Why does `delay()` become a problem when the program has to do two things at once?
+ Because while it waits it checks nothing else
- Because it uses more current
- Because after a while it freezes
= During a `delay` the program stands still: it reads no buttons and updates nothing.

## Challenges in the simulator

E: Tick “slow motion” and watch the global variables while the program runs. Which ones change only once a second?
S: `lastChange` and `isOn`: they change only when the condition of the `if` is true. The rest of the time `loop` spins idle, and that is what leaves it free to do other things.

E: Write `int lastChange` instead of `unsigned long lastChange` and let the program run for forty seconds. What happens?
S: For half a minute everything works. Then `millis()` goes past 32,767, the value no longer fits in an `int` and turns negative: the difference always comes out huge, the condition is always true and the LED changes state on every pass, so fast that it looks half lit.

E: Add a second LED that blinks on its own every 300 ms. To try it open the [simulator](@simulator) and put two LEDs on pins 9 and 10.
S: It takes a second pair of variables, for example `lastChange2` and `isOn2`, and a second `if` like the first one with an interval of 300. The two `if` blocks do not wait for each other.

## Exercises

E: Why write `millis() - last >= interval` and not `millis() >= last + interval`?
S: The first form stays correct even when `millis()` overflows and restarts from zero, the second does not.

E: Write a program that blinks two LEDs, one every 300 ms and one every 700 ms.
S: Two `unsigned long` variables, one per LED, and two `if` statements in `loop()`, each with its own interval, as in the several-tasks example.

E: In a program with `delay(5000)` in `loop()`, how long can pass at most before a button press is noticed?
S: Five seconds, and a press shorter than that can be missed entirely.

=== interrupts | Interrupts
With `millis()` the program checks its inputs many times a second.
Sometimes that is not enough: the event is too brief or too urgent.
An interrupt lets the hardware break into the program at the exact moment something happens.

## The idea

Normally the program keeps asking "has anything happened?".
This technique is called **polling**.

With an interrupt it is the other way round: the program does something else, and when the event arrives the microcontroller suspends what it was doing, runs a dedicated function and then resumes where it left off.

It is the difference between checking the door every ten seconds and having a doorbell.

## Interrupt pins

Not every pin can generate an external interrupt.

| Board | Usable pins |
| --- | --- |
| Arduino Uno, Nano | 2 and 3 |
| Arduino Mega | 2, 3, 18, 19, 20, 21 |
| ESP32 | almost all GPIOs |

## attachInterrupt

```cpp
const int BUTTON = 2;
volatile int count = 0;

void countPress() {   // the function called by the interrupt
  count++;
}

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(BUTTON), countPress, FALLING);
}

void loop() {
  Serial.println(count);
  delay(1000);   // the interrupt fires even during the delay
}
```

{{sim:button2}}

The third parameter says which event fires the interrupt.

| Mode | Fires when the pin |
| --- | --- |
| `RISING` | Goes from low to high |
| `FALLING` | Goes from high to low |
| `CHANGE` | Changes in either direction |
| `LOW` | Is at low level |

## The rules of the ISR

The function called by the interrupt is the **ISR**, *Interrupt Service Routine*.
It must obey strict rules.

**It must be very short.** While it runs, the rest of the program is stopped.
Set a variable and leave.

**No `delay()` and no `Serial.print()`.** They depend in turn on interrupts, which are suspended inside an ISR.

**Shared variables must be `volatile`.** The keyword tells the compiler that the variable can change at any moment, and that it must not make optimizations that assume it is constant.

## The right pattern

The ISR raises a flag, `loop()` does the work.

```cpp
volatile bool event = false;

void flagEvent() {
  event = true;
}

void loop() {
  if (event) {
    event = false;
    Serial.println("Motion detected");   // the long work is done here
  }
}
```

## Reading variables larger than a byte

On an 8-bit microcontroller, reading an `int` or a `long` takes several instructions.
An interrupt can arrive halfway through and hand you a corrupted value.

The read must be protected by briefly suspending interrupts.

```cpp
noInterrupts();
unsigned long copy = pulses;
interrupts();
```

## Bounce

A button connected to an interrupt fires the ISR on every bounce.
You filter it by checking how much time has passed since the last event.

```cpp
volatile unsigned long lastEvent = 0;

void countPress() {
  unsigned long now = millis();
  if (now - lastEvent > 50) {   // ignores whatever arrives within 50 ms
    count++;
    lastEvent = now;
  }
}
```

Inside an ISR `millis()` can be read, even though it does not advance.

## When they are really needed

- To count fast pulses: a rotary encoder, a flow meter, an anemometer.
- To react at once to an event that lasts a very short time.
- To wake the microcontroller from sleep.

For a simple button, polling with `millis()` is enough, and easier to get right.

## On ESP32

The code is the same, with two differences.
The ISR must be marked `IRAM_ATTR`, which keeps it in RAM so it starts faster.
And almost every pin can generate an interrupt.

```cpp
void IRAM_ATTR countPress() {
  count++;
}
```

## Challenges in the simulator

E: Press the button just once and look at the count. Did it always go up by one?
S: No: it often goes up by two or three. They are the bounces of the contacts, and the interrupt sees them all.

E: Make the ISR ignore presses that come too close together.
S: Add a variable `volatile unsigned long last = 0;` at the top, and in the ISR count only if enough time has passed: `if (millis() - last > 50) { count++; last = millis(); }`.

Q: Why must a variable used inside an interrupt be declared volatile?
+ Because it can change at any moment, and the compiler has to know
- Because it takes less memory
- Because it becomes faster
= Without volatile the compiler may use an old copy of the value.

## Exercises

E: Why must a variable modified in an ISR be declared `volatile`?
S: Without it, the compiler may assume the variable never changes in `loop()` and keep a copy in a register, never re-reading the value updated by the ISR.

E: Why is `Serial.print()` not used inside an ISR?
S: Serial printing is slow and itself relies on interrupts, which are suspended during an ISR: the program can lock up.

E: A sensor sends one pulse per wheel revolution. How do you measure revolutions per minute?
S: An ISR on `RISING` increments a `volatile` counter. In `loop()`, once a second, copy the counter with interrupts suspended, clear it and multiply the value by 60.

=== common-mistakes | The most common mistakes

Every program has mistakes in it, even those written by people who have been programming for twenty years.
The difference between a beginner and an expert is how fast they find them.
This chapter collects the ones everybody runs into with Arduino: each has a sketch that reproduces it in the simulator.

## Mistakes the compiler finds

These are the easiest: the program does not even start, and a message says where to look.

| Message | What happened |
| --- | --- |
| A semicolon is missing | Every statement ends with `;`. The line reported is sometimes the one after the mistake |
| A variable was never declared | A misspelt name, or one with different capitals: `Led` and `led` are two different names |
| A curly bracket is missing | Every `{` needs its `}`. Indenting the code well makes them visible at a glance |
| Unknown function | `digitalwrite` does not exist: it is `digitalWrite`, with a capital W |

The sketch below contains three of them.
Press Run, read the message, fix it and try again until the “L” LED blinks.

```cpp
const int LED = 13;

void setup() {
  pinMode(led, OUTPUT);
}

void loop() {
  digitalwrite(LED, HIGH);
  delay(300);
  digitalWrite(LED, LOW)
  delay(300);
}
```

{{sim:uno}}

## The wrong equals sign

These are worse: the program starts, but does something else.
A single `=` assigns a value; comparing takes two.

```cpp
const int BUTTON = 2;
const int LED = 9;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  int state = digitalRead(BUTTON);
  if (state = LOW) {              // it should be ==
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}
```

{{sim:button2-led9}}

The LED never lights up, whatever you do to the button.
`state = LOW` puts zero into `state`, and zero counts as “false”: the program always ends up in the `else`.
The real compiler does not complain, at most it warns; the simulator points it out.

## Numbers that overflow

On an Arduino Uno an `int` takes 16 bits: it goes from −32,768 to 32,767.
If the result of a calculation goes past the limit there is no error: the number starts again from the other end.

```cpp
void setup() {
  Serial.begin(9600);

  int seconds = 60 * 60;               // 3600: it fits
  int milliseconds = seconds * 1000;   // 3,600,000: it does not fit
  Serial.println(milliseconds);

  long correct = 3600L * 1000;         // the L asks for a 32-bit calculation
  Serial.println(correct);
}

void loop() {}
```

{{sim:uno}}

The first line printed is a meaningless number, the second is right.
For times in milliseconds always use `unsigned long`, which goes beyond four billion.

## Division between whole numbers

If you divide two whole numbers the result is whole: the part after the decimal point is thrown away, not rounded.

```cpp
void setup() {
  Serial.begin(9600);

  int reading = 512;
  float wrong = reading / 1024 * 5;      // 512 / 1024 is 0
  float right = reading * 5.0 / 1024;    // the 5.0 makes the whole calculation decimal

  Serial.println(wrong);
  Serial.println(right);
}

void loop() {}
```

{{sim:uno}}

One number with a decimal point, such as `5.0`, is enough for the calculation to be done with decimals.
The order matters: the conversion has to come before the division.

## The input left floating

An input connected to nothing does not read zero: it reads whatever happens to be there.

```cpp
const int BUTTON = 2;

void setup() {
  pinMode(BUTTON, INPUT);            // the pull-up is missing
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, digitalRead(BUTTON) == LOW);
  delay(100);
}
```

{{sim:button2}}

The “L” LED turns on and off by itself.
The button connects the pin to ground when it is pressed, but when it is released the pin is connected to nothing.
Change `INPUT` into `INPUT_PULLUP` and the LED obeys again.
The chapter on [pull-up resistors](@pull-up-and-pull-down) covers it.

## The forgotten pinMode

```cpp
const int LED = 9;

void setup() {
  // pinMode(LED, OUTPUT); is missing
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}
```

{{sim:led9}}

Without `pinMode` the pin stays an input.
`digitalWrite(LED, HIGH)` on an input only switches on the internal pull-up resistor: on a real board the LED glows faintly, here it stays dark.
It is one of the hardest mistakes to spot, because the code looks right.

## A method for finding them

- **Read the message.** It names the line, and it almost always tells the truth.
- **Make the program talk.** A `Serial.println` in the right place shows what value a variable really has, which is often not the one you think.
- **Split the problem.** If nothing works, try one piece at a time: first the LED alone, then the button alone, then together.
- **Change one thing only.** If you change three and it works, you do not know which one was right.
- **Slow down.** In the simulator, “slow motion” shows line by line which way the program goes.

Q: What does `Serial.println(7 / 2);` print?
- 3.50
+ 3
- 4
= They are two whole numbers: the division throws the decimal part away, without rounding.

Q: On an Arduino Uno, what is `x` after `int x = 32767; x = x + 1;`?
- 32768
- 0
+ −32768
= A 16-bit `int` cannot hold 32,768: the count starts again from the lowest number.

## Exercises

E: A sketch contains `if (temperature = 30)`. What does it really do?
S: It assigns 30 to `temperature` and then takes the condition as true, because 30 is not zero. The block always runs, and the measurement is lost.

E: Why does `delay(30 * 1000)` work while `delay(60 * 1000)` does not?
S: Numbers written in the program are `int`, and the product is worked out in 16 bits: 30,000 fits, 60,000 does not, and it overflows into a negative number that `delay` takes as a very long time. Write `60 * 1000UL`.

E: An LED wired to pin 7 does not change brightness with `analogWrite(7, 100)`. Why?
S: Pin 7 has no PWM: `analogWrite` only takes it all the way to 0 V or all the way to 5 V. Move the LED to a pin with a tilde: 3, 5, 6, 9, 10 or 11.
