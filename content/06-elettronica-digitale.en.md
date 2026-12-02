# Digital Electronics
> Bits, logic levels, gates, and the two bridges between the analog world and the world of numbers: ADC and PWM.

=== binary-and-hexadecimal | Binary and Hexadecimal
A digital circuit knows only two states: on and off.
Everything else, from numbers to text to images, is built by lining up many of these states.

## The bit

A **bit** is a digit that can be 0 or 1.
In a circuit it corresponds to a low or a high voltage.

With one bit you tell two things apart.
With two bits four, with three eight.
With *n* bits you have 2ⁿ combinations.

| Bits | Combinations | Maximum value |
| --- | --- | --- |
| 8 | 256 | 255 |
| 10 | 1024 | 1023 |
| 12 | 4096 | 4095 |
| 16 | 65 536 | 65 535 |
| 32 | about 4.3 billion | 4 294 967 295 |

Eight bits make a **byte**.

## Counting in binary

In decimal each position is worth ten times the one to its right.
In binary each position is worth **twice** as much.

```
position    128  64  32  16   8   4   2   1
bit           0   0   1   0   1   0   1   0     →  32 + 8 + 2 = 42
```

{{demo:bits}}

The rightmost bit is the **least significant** (LSB), the leftmost the **most significant** (MSB).

## Hexadecimal

Binary is awkward to read.
Hexadecimal compacts it: it uses sixteen digits, 0 to 9 and then A to F.

The trick is that one hexadecimal digit corresponds to exactly four bits.

| Decimal | Binary | Hexadecimal |
| --- | --- | --- |
| 0 | 0000 | 0 |
| 5 | 0101 | 5 |
| 9 | 1001 | 9 |
| 10 | 1010 | A |
| 12 | 1100 | C |
| 15 | 1111 | F |

A byte is written with two digits: `1010 1100` becomes `AC`.

## In code

In C and Arduino, prefixes indicate the base.

```cpp
int a = 42;           // decimal
int b = 0b00101010;   // binary
int c = 0x2A;         // hexadecimal
```

These are three ways of writing the same number.
I2C device addresses, sensor registers and colours are nearly always written in hexadecimal.

## Bit operations

When working with registers and protocols you have to handle single bits.

| Operator | Name | What it does |
| --- | --- | --- |
| `&` | AND | 1 only if both bits are 1 |
| `\|` | OR | 1 if at least one of the two is 1 |
| `^` | XOR | 1 if the two bits differ |
| `~` | NOT | Inverts every bit |
| `<<` | Left shift | Moves the bits, multiplies by 2 |
| `>>` | Right shift | Moves the bits, divides by 2 |

The four uses you really need:

```cpp
x |= (1 << 3);              // sets bit 3 to 1
x &= ~(1 << 3);             // clears bit 3 to 0
x ^= (1 << 3);              // toggles bit 3
bool isOn = x & (1 << 3);   // reads bit 3
```

## Negative numbers

Negative numbers are represented in **two's complement**.
The most significant bit is worth what it would otherwise be, but with a minus sign.

A signed byte goes from −128 to +127 instead of 0 to 255.
That is why in Arduino `int8_t` and `uint8_t` take the same space but have different ranges.

## Data types

| Type | Bits | Range |
| --- | --- | --- |
| `uint8_t`, `byte` | 8 | 0 … 255 |
| `int16_t` | 16 | −32 768 … 32 767 |
| `uint16_t` | 16 | 0 … 65 535 |
| `int32_t` | 32 | about ±2.1 billion |
| `uint32_t` | 32 | 0 … about 4.3 billion |

On an Arduino Uno an `int` is 16 bits, on an ESP32 it is 32.
When size matters, use the types with the number in their name.

Q: What is 0x1F in decimal?
+ 31
- 15
- 115
= 1 × 16 + 15 = 31.

## Exercises

E: Convert 0b11001000 to decimal and hexadecimal.
S: 128 + 64 + 8 = 200. In hexadecimal 1100 = C and 1000 = 8, so 0xC8.

E: What is 0xFF? And 0x3C in binary?
S: 0xFF is 255, all bits set. 0x3C is 0011 1100.

E: Write the expression that checks whether bit 5 of the variable `state` is 1.
S: `state & (1 << 5)`, which is zero if the bit is clear and non-zero if it is set.

=== logic-levels-and-gates | Logic Levels and Gates
A bit is an abstract idea.
On a wire it becomes a voltage, and rules are needed to decide which voltage counts as 0 and which as 1.

## Logic levels

A digital output produces a voltage near 0 V for low and near the supply for high.
An input does not demand exact values: it accepts ranges.

For a 5 V Arduino Uno:

| | Voltage |
| --- | --- |
| Definitely read as LOW | below 1.5 V |
| Undefined zone | between 1.5 V and 3 V |
| Definitely read as HIGH | above 3 V |

In the middle zone the result is not guaranteed.
Digital signals must cross it quickly, without lingering.

## 5 V and 3.3 V

The two most widespread families work at different voltages.

| Board | Logic voltage |
| --- | --- |
| Arduino Uno, Nano, Mega | 5 V |
| ESP32, ESP8266, Raspberry Pi Pico, Arduino Nano 33 | 3.3 V |

Connecting them together needs care.

**From 3.3 V to 5 V.** It usually works: 3.3 V is above the 3 V threshold a 5 V input treats as high.

**From 5 V to 3.3 V.** It is dangerous.
A 3.3 V input is not made to receive 5 V, and can be damaged.

## Level shifting

There are three ways to bring a signal from 5 V down to 3.3 V.

- A [voltage divider](@partitore-di-tensione) with 1 kΩ and 2 kΩ. Simple, fine for slow, one-way signals.
- A **level shifter**, a module with MOSFETs that converts in both directions. The right solution for I2C.
- A dedicated IC such as the 74LVC245, for fast signals.

## Logic gates

A logic gate takes one or more bits in and produces one bit out according to a fixed rule.
They are the bricks every digital circuit is built from, processors included.

| Gate | The output is 1 when |
| --- | --- |
| NOT | The input is 0 |
| AND | All inputs are 1 |
| OR | At least one input is 1 |
| XOR | The inputs differ |
| NAND | Not all inputs are 1 |
| NOR | No input is 1 |

{{demo:gates}}

With NAND gates alone you can build any other gate, and so any digital circuit.

## The same operations in code

Gates correspond to the logical operators you use in conditions.

```cpp
if (doorOpen && alarmArmed) { soundAlarm(); }   // AND
if (buttonA || buttonB) { turnOn(); }           // OR
if (!sensorActive) { standBy(); }               // NOT
```

## Logic ICs

Gates can be bought ready-made, in ICs of the **74** series.
A 74HC08 contains four AND gates, a 74HC04 six NOT gates.

Single gates are little used today, because a microcontroller does the same job in software.
Two ICs remain very useful.

**74HC595, shift register.** Three microcontroller pins drive eight outputs, and chaining several drives as many as you like.

**74HC165.** It does the opposite: it reads eight inputs using three pins.

## Combinational and sequential

A **combinational** circuit has an output that depends only on the inputs at that moment.
Gates are combinational.

A **sequential** circuit has memory: the output also depends on what happened before.
The basic element is the **flip-flop**, which stores one bit and updates it at every tick of a synchronizing signal, the **clock**.

Putting flip-flops and gates together builds counters, registers, memories and finally processors.

Q: When is the output of a two-input AND gate high?
- When at least one is high
- When they differ from each other
+ Only when both are high
= AND means “and”: it takes the first and the second.

## Exercises

E: A sensor powered at 5 V has a digital output. Can you connect it straight to an ESP32 pin?
S: No. Its high output is 5 V, above the maximum for ESP32 pins. You need a divider or a level shifter.

E: What is the output of an XOR gate with inputs 1 and 1? And of a NAND with inputs 1 and 0?
S: XOR gives 0, because the inputs are equal. NAND gives 1, because not all inputs are 1.

E: You need to drive 16 LEDs but have only three free pins. What do you do?
S: Use two 74HC595 shift registers chained together: three pins drive all sixteen outputs.

=== pull-up-and-pull-down | Pull-Up and Pull-Down
A digital input must always know what level it is at.
It sounds obvious, but it causes one of the most frequent beginner problems: the pin that reads random values.

## The floating pin

Connect a push button between a pin and ground.
When you press it, the pin is connected to GND and reads LOW.

And when you release it?
The pin is connected to nothing.
An input has a very high resistance, and behaves like a small antenna: it picks up ambient noise and the reading jumps between HIGH and LOW.

A pin in this state is said to be **floating**.

{{demo:pullup}}

## The pull-up resistor

The fix is a resistor connecting the pin to the supply.

- With the button released, the resistor "pulls" the pin high.
- With the button pressed, the pin is connected straight to ground and reads low.

That is what the resistor is for: when you press, there is no short circuit between supply and ground, only the small current through it.

With a pull-up the logic is inverted: **pressed = LOW**.

## The pull-down resistor

It is the mirror image.
The resistor connects the pin to ground, and the button connects it to the supply.
Released it reads LOW, pressed it reads HIGH.

## What value to use

The classic value is **10 kΩ**.

A resistor that is too small wastes current whenever the button is pressed.
One that is too large holds the pin weakly, and noise creeps back in.
Between 4.7 kΩ and 47 kΩ is almost always fine.

## Internal pull-ups

Microcontrollers have pull-up resistors inside the chip, switched on from code.
No external component is needed.

```cpp
const int BUTTON = 2;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);   // enables the internal pull-up
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(BUTTON) == LOW;   // inverted logic
  digitalWrite(LED_BUILTIN, pressed);
}
```

{{sim:button2}}

The button goes between the pin and GND.
It is the simplest and most common way.

The ESP32 also has internal pull-downs, with `INPUT_PULLDOWN`.

## Bounce

A push button is a mechanical object.
When you press it, the contacts bounce for a few milliseconds before settling.
The microcontroller is fast enough to see each bounce as a separate press.

The result is a counter that advances three or four steps on a single press.

## Removing bounce

The fix, **debouncing**, is to accept a change only if the signal stays stable for a certain time.

```cpp
const int BUTTON = 2;
const unsigned long DEBOUNCE_MS = 30;   // milliseconds

bool stableState = HIGH;
bool lastReading = HIGH;
unsigned long lastChange = 0;
int count = 0;

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  bool reading = digitalRead(BUTTON);

  if (reading != lastReading) {
    lastChange = millis();   // the signal moved: restart the stopwatch
    lastReading = reading;
  }

  if (millis() - lastChange > DEBOUNCE_MS && reading != stableState) {
    stableState = reading;   // it has stayed still long enough
    if (stableState == LOW) {
      count++;
      Serial.println(count);
    }
  }
}
```

{{sim:button2}}

Alternatively you can put a 100 nF capacitor in parallel with the button: together with the pull-up it forms an [RC circuit](@circuiti-rc-e-filtri) that smooths out the bounces.

## Not only buttons

Pull-ups are needed wherever a line may be left with nobody driving it.

- The lines of the [I2C](@i2c) bus need pull-ups to work.
- A [MOSFET](@mosfet) gate wants a pull-down to stay off during start-up.
- The reset and enable pins of ICs are nearly always held at a level by a resistor.

## Challenges in the simulator

E: In the first sketch change `INPUT_PULLUP` into `INPUT` and press Run without touching the button. What does the “L” LED on the board do?
S: It turns on and off at random: without a resistor the pin is connected to nothing and reads noise. The simulator also flags it with a warning.

E: In the second sketch set `DEBOUNCE_MS` to 0 and press the button twenty times or so. Is the count right? Then try 5.
S: With 0 some presses are counted twice, because every bounce looks like a new press. A few milliseconds are already enough to get the count right; with a real button it is wise to stay between 20 and 50.

Q: What does an input connected to nothing read?
- Always LOW
+ Random values
- Always HIGH
= It is floating: it picks up noise. A pull-up or pull-down resistor gives it a definite level.

## Exercises

E: With `INPUT_PULLUP` and the button to ground, what does `digitalRead()` return with the button released?
S: HIGH. The internal pull-up holds the pin high until the button connects it to ground.

E: With a 10 kΩ pull-up at 5 V, how much current flows while the button is pressed?
S: I = 5 V / 10 000 Ω = 0.5 mA.

E: You press a button once and your counter goes up by three. What is happening?
S: The contacts bounce and the program counts each bounce. You need debouncing, in software or with a capacitor.

=== adc-and-dac | ADC and DAC
The world is analog: a temperature, a light, a sound can take any value.
A microcontroller works with numbers.
The ADC and the DAC are the two bridges between these realities.

## The ADC

ADC stands for *Analog to Digital Converter*.
It measures a voltage and returns an integer.

It does so by dividing the range between 0 V and a **reference voltage** into many equal steps.
The number you get is that of the step the voltage falls in.

## Resolution

The number of steps depends on the ADC's bits.

| Board | Bits | Levels | Reference | One step is |
| --- | --- | --- | --- | --- |
| Arduino Uno | 10 | 1024 | 5 V | 4.9 mV |
| ESP32 | 12 | 4096 | 3.3 V | 0.8 mV |

More bits mean smaller steps and finer measurements.

{{demo:adc}}

## From reading to voltage

```
voltage = reading × Vref / number of levels
```

```cpp
int reading = analogRead(A0);
float voltage = reading * 5.0 / 1024.0;
```

On an Arduino Uno, a reading of 512 corresponds to 2.5 V.

## Quantization error

All voltages that fall in the same step give the same number.
Whatever lies inside the step is lost.
This uncertainty is called quantization error, and cannot be removed: it is the price of conversion.

## The reference voltage

The whole measurement is relative to the reference.
If the reference is the supply and that is 4.8 V instead of 5 V, every reading is off by 4%.

On an Arduino Uno you can select a more stable internal reference.

```cpp
analogReference(INTERNAL);   // internal 1.1 V reference
```

With a 1.1 V reference one step is about 1 mV: useful for small signals.

!!! warning "Never above the reference"
    The voltage on an analog input must never exceed the microcontroller's supply.
    For higher voltages you need a [divider](@partitore-di-tensione).

## Sampling

An ADC photographs the signal at regular intervals.
The number of photographs per second is the **sampling rate**.

To reconstruct a signal correctly it must be sampled at no less than twice its highest frequency.
This is the Nyquist theorem.
It is why CD audio is sampled at 44 100 Hz: comfortably twice the 20 000 Hz the ear can hear.

Sampling too slowly produces phantom frequencies that were not in the original signal: this is **aliasing**.

## Noisy readings

An analog reading is never perfectly still.
The simplest remedy is to average several samples.

```cpp
int readAverage(int pin, int samples) {
  long sum = 0;
  for (int i = 0; i < samples; i++) {
    sum += analogRead(pin);
  }
  return sum / samples;
}
```

A 100 nF capacitor between the input and ground helps even more.

## The DAC

DAC stands for *Digital to Analog Converter*.
It goes the other way: it receives a number and produces a voltage.

The Arduino Uno has no DAC.
The classic ESP32 has two 8-bit ones, on pins 25 and 26.

```cpp
dacWrite(25, 128);   // about half of 3.3 V
```

When there is no DAC, [PWM](@pwm) followed by a low-pass filter is used.
For quality audio, external DACs connected over I2S are used.

Q: A 10-bit ADC with a 5 V reference reads 512. Roughly how many volts is that?
+ 2.5 V
- 5 V
- 0.5 V
= 512 is half of 1024, so half of 5 V.

## Exercises

E: An Arduino Uno reads 310 on A0. What voltage is on the pin?
S: 310 × 5 / 1024 ≈ 1.51 V.

E: An ESP32 reads 2048. What voltage is that?
S: 2048 × 3.3 / 4096 = 1.65 V, exactly half the reference.

E: You want to measure a signal containing frequencies up to 500 Hz. How many readings per second do you need at least?
S: At least 1000, twice the maximum frequency. In practice it is best to sample at five or ten times.

=== pwm | PWM
A digital pin can only do two things: fully on or fully off.
Yet a digital pin can set the brightness of an LED and the speed of a motor.
The trick is called PWM.

## The idea

PWM stands for *Pulse Width Modulation*.

The pin is switched on and off very fast, hundreds or thousands of times a second.
What changes is **how long** it stays on in each cycle.

An LED that is on half the time emits half the light.
The eye does not see the flicker, because it is too fast: it sees a dimmer LED.

## The duty cycle

The percentage of time the signal is high is called the **duty cycle**.

```
duty cycle = on time / period × 100
```

The resulting average voltage is proportional.

```
V average = V high × duty cycle
```

At 5 V with a 30% duty cycle the average voltage is 1.5 V.

{{demo:pwm}}

## With Arduino

The function is `analogWrite()`, and it takes a value from 0 to 255.

```cpp
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int value = 0; value <= 255; value++) {   // fade up
    analogWrite(LED, value);
    delay(5);
  }
  for (int value = 255; value >= 0; value--) {   // and down
    analogWrite(LED, value);
    delay(5);
  }
}
```

{{sim:led9}}

On an Arduino Uno PWM is available only on the pins marked with a tilde: 3, 5, 6, 9, 10 and 11.
The frequency is about 490 Hz, and about 980 Hz on pins 5 and 6.

!!! note "The name is misleading"
    `analogWrite()` does not produce an analog voltage.
    It produces a square wave.
    With a multimeter you read the average, with an oscilloscope you see the pulses.

## With ESP32

The ESP32 has a much more flexible PWM generator, called LEDC.
You can choose frequency and resolution, and use it on almost any pin.

```cpp
const int LED = 16;

void setup() {
  ledcAttach(LED, 5000, 8);   // pin, frequency in Hz, resolution in bits
}

void loop() {
  ledcWrite(LED, 64);   // 64 out of 255: about 25%
  delay(1000);
  ledcWrite(LED, 255);
  delay(1000);
}
```

With 12 bits of resolution you have 4096 levels instead of 256: slow fades become much smoother.

`ledcAttach()` is the function of recent versions of the ESP32 core for Arduino, from 3.0 onward.
`analogWrite()` works too, with default settings.

## Choosing the frequency

| Use | Typical frequency | Why |
| --- | --- | --- |
| LEDs | above 200 Hz | Below that the flicker is visible |
| LEDs filmed on video | above 1 kHz | Avoids banding in the footage |
| DC motors | 1 – 20 kHz | Above 20 kHz the whine is inaudible |
| Servos | 50 Hz | It is their protocol |

## From PWM to voltage

An RC low-pass filter turns PWM into an almost steady voltage.
The cutoff must be chosen much lower than the PWM frequency.

With 10 kΩ and 1 µF the cutoff is at 16 Hz: a 5 kHz PWM becomes a clean voltage, which however takes a few tenths of a second to settle.

## Driving real loads

A pin supplies a few milliamps.
For a motor or an LED strip the PWM signal goes to the gate of a [MOSFET](@mosfet), which switches the load current.
The average power follows the duty cycle, and the MOSFET stays cool because it is always fully on or fully off.

Q: `analogWrite(9, 64)` keeps the pin on for about…
+ a quarter of the time
- 64 milliseconds
- all the time, but at 1.25 V
= 64 out of 255 is about 25%. The pin is always at 0 V or at 5 V: only how long it stays on changes.

## Challenges in the simulator

E: Make the fade four times slower.
S: Change the two `delay(5)` into `delay(20)`: every brightness level lasts four times longer.

E: Replace `analogWrite(LED, value)` with `digitalWrite(LED, value)` in both loops. What do you see?
S: The LED stays on almost all the time and goes dark only for an instant: for `digitalWrite` any number other than zero means on.

E: Make a fade that comes on at once and goes out slowly.
S: Delete the first `for` loop: the falling one is left, and it starts from 255.

## Exercises

E: What value do you pass to `analogWrite()` for a 40% duty cycle?
S: 255 × 0.40 = 102.

E: A 3.3 V PWM has a 75% duty cycle. What is the average voltage?
S: 3.3 × 0.75 ≈ 2.48 V.

E: With a 500 Hz PWM and a 20% duty cycle, how long is the pin high in each cycle?
S: The period is 2 ms. 20% of 2 ms is 0.4 ms.
