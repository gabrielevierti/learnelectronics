# Semiconductors
> Diodes, LEDs, transistors, MOSFETs, op-amps and the 555: the components that decide where current goes.

=== diodes | Diodes
The diode is a one-way valve.
It lets current through in one direction and blocks it in the other.
It is the simplest semiconductor, and the starting point for understanding all the others.

## Doped silicon

Pure silicon conducts poorly.
Adding small amounts of other elements, that is doping it, gives two variants.

- **N** type has excess electrons, free to move.
- **P** type has "holes", empty places that behave like positive charges.

Joining a P piece and an N piece gives a **PN junction**: the diode.

## Anode and cathode

The diode has two terminals.
The **anode** is the P side, the **cathode** is the N side.
On the part the cathode is marked with a band.

In the symbol, the triangle shows the direction in which current can flow: from anode to cathode.

## Forward and reverse bias

**Forward**: anode more positive than cathode.
The diode conducts, but only once the voltage has passed a threshold.

**Reverse**: cathode more positive than anode.
The diode blocks, and only a negligible current flows.

## The voltage drop

When it conducts, a silicon diode keeps about **0.7 V** across itself.
This drop stays nearly constant whatever the current.

| Type | Forward drop | Notes |
| --- | --- | --- |
| Silicon (1N4007, 1N4148) | 0.6 – 0.7 V | The ordinary diode |
| Schottky (1N5819) | 0.2 – 0.4 V | Lower losses, very fast |
| LED | 1.8 – 3.3 V | Depends on the colour |

A diode does not follow Ohm's law.
Below the threshold almost nothing flows, above it the current rises very steeply.
That is why it must always be limited by something else in the circuit.

## The curve of a diode

A diode does not follow Ohm's law: its current does not grow in proportion to the voltage.
Below the threshold almost nothing flows; just above it, the current climbs very steeply.

{{demo:diode}}

Take the voltage from 0.5 to 0.8 V with the silicon diode: in three tenths of a volt you go from almost nothing to full scale.
That is why an LED connected straight to a battery burns out: nothing stops the current.
Then try the LEDs: the threshold of the blue one is much higher than that of the red one.
With the Zener go negative: at 5.1 V in reverse it starts to conduct, and that is exactly where it is made to work.

## The limits

Every diode has two maximum ratings to respect.

- The **maximum forward current**: 1 A for a 1N4007, 200 mA for a 1N4148.
- The **maximum reverse voltage**: beyond it the diode gives way and conducts backwards too. For a 1N4007 it is 1000 V.

## What it is for

**Reverse-polarity protection.** A diode in series with the supply prevents damage if you connect the battery backwards.
The price is the 0.7 V drop, or 0.3 V with a Schottky.

**Flyback diode.** In parallel with a relay or a motor, it absorbs the voltage spike at switch-off.
We saw it when discussing [inductors](@induttori).

**Rectifier.** Four diodes wired as a bridge turn AC into a voltage that always has the same sign.
It is the first stage of every power supply.

**Joining two supplies.** Two diodes let you power a circuit from USB or from a battery without one source pushing current into the other.

## The Zener diode

A Zener is a diode designed to work in reverse.
Above a precise voltage, written in its part number, it starts to conduct and holds that voltage across itself.

A 3.3 V Zener with a series resistor clips any higher voltage to 3.3 V.
It is used to protect an input and to make voltage references.

Q: Which terminal is the band printed on a diode at?
- The anode
- It means nothing
+ The cathode
= Current flows from anode to cathode: the band marks the side it leaves from.

Q: How much voltage drops across a silicon diode that is conducting?
+ About 0.7 V
- About 5 V
- Zero
= That is its threshold: below it the diode does not conduct, above it the voltage stays almost fixed there.

## Exercises

E: A 5 V circuit is protected by a 1N4007 in series. How much voltage reaches the circuit?
S: About 4.3 V: the diode keeps 0.7. With a Schottky about 4.7 V would arrive.

E: How do you recognize the cathode of a diode?
S: By the band printed on the body. In the symbol it is the bar the triangle points to.

E: Why is a Schottky diode preferred for protecting a battery circuit?
S: It has a lower voltage drop, so it wastes less of the little voltage available and dissipates less power.

=== led | LEDs
An LED is a diode that emits light.
It is the first component you connect to a microcontroller, and also the first you burn.
Understanding why teaches half of electronics.

## How it is made

LED stands for *Light Emitting Diode*.
It is a PN junction built from materials that, when conducting, release energy as light instead of heat.
The colour depends on the material, not on the plastic around it.

Like every diode, it has a direction.

- The **longer** lead is the anode, the positive.
- The shorter lead is the cathode. On that side the rim of the package is flattened.

Fitted backwards it does not light, and it is not damaged.

{{fig:ledanatomy}}

## The forward voltage

Each colour has its own voltage drop, written **Vf**.

| Colour | Typical Vf |
| --- | --- |
| Infrared | 1.2 V |
| Red | 1.8 – 2.0 V |
| Yellow, orange | 2.0 – 2.2 V |
| Green | 2.0 – 3.0 V |
| Blue, white | 3.0 – 3.3 V |

The typical current of a 5 mm LED is 20 mA at most.
At 5-10 mA modern LEDs are already clearly visible.

## Why the resistor is needed

Above the threshold, the current in a diode rises very steeply.
A tenth of a volt more can double it.

If you connect a red LED straight to 5 V, nothing limits the current.
The LED flashes and dies, or takes the microcontroller pin with it.

The series resistor takes the excess voltage and sets the current.

## The calculation

```
R = (V supply − Vf) / I
```

It is the [voltage law](@leggi-di-kirchhoff) followed by Ohm's law.

A red LED at 5 V with 15 mA.

```
R = (5 − 2) / 0.015 = 200 Ω  →  220 Ω
```

{{demo:led}}

!!! note "The value that nearly always works"
    With 220 Ω or 330 Ω at 5 V, and 100 Ω or 150 Ω at 3.3 V, any common LED lights without risk.
    For an indicator LED, even 1 kΩ is enough.

## With Arduino

```cpp
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);   // the pin goes to 5 V: the LED lights up
  delay(500);
  digitalWrite(LED, LOW);   // the pin goes to 0 V: the LED goes out
  delay(500);
}
```

{{sim:led9}}

The wiring is pin 9, 220 Ω resistor, LED anode, cathode to GND.
The resistor can go before or after the LED: in series the current is the same.

## Several LEDs

**In series** the forward voltages add up.
Three red LEDs need 6 V plus whatever the resistor needs: at 5 V they do not light.

**In parallel** each LED must have its own resistor.
With one shared resistor, the LED with the lowest Vf takes almost all the current.

## RGB LEDs

An RGB LED holds three LEDs in one package: red, green and blue.
It has four leads, one of them common.

- **Common cathode**: the common goes to GND, colours light on HIGH.
- **Common anode**: the common goes to Vcc, colours light on LOW.

You need three resistors, one per colour.
Adjusting the brightness of the three with [PWM](@pwm) gives any colour.

## Power LEDs

LEDs of 1 W and above draw hundreds of milliamps.
They are not driven from a pin and not limited with a resistor: they need a constant-current driver and a heatsink.

Q: Why does an LED need a resistor in series?
- To increase the brightness
+ To limit the current
- To protect it from static electricity
= With nothing to limit it, the current rises until the LED burns out.

Q: Which is the anode of a new LED?
+ The longer lead
- The shorter lead
- The one on the flat side
= Long leg, positive. The flat side of the rim marks the cathode instead.

## Exercises

E: Compute the resistor for a blue LED (Vf = 3.1 V) at 5 V with 10 mA.
S: R = (5 − 3.1) / 0.010 = 190 Ω. The standard value is 220 Ω.

E: The same blue LED powered from an ESP32's 3.3 V with 5 mA?
S: R = (3.3 − 3.1) / 0.005 = 40 Ω, so 47 Ω. The margin is tiny: a small change in Vf changes the current a lot. Blue and white LEDs work at 3.3 V, but at the limit.

E: Why can't you connect two LEDs in parallel with a single resistor?
S: Their forward voltages are never identical. The one with the lower Vf carries nearly all the current, heats up and risks burning out.

=== bjt-transistors | BJT Transistors
A microcontroller pin supplies a few milliamps.
A motor, a relay or an LED strip wants hundreds.
The transistor bridges the gap: a small current controls a large one.

## Three terminals

The BJT, bipolar junction transistor, has three terminals.

| Terminal | Symbol | Role |
| --- | --- | --- |
| Base | B | The control input |
| Collector | C | Where the load current enters |
| Emitter | E | Where it leaves, toward ground |

There are two versions.
The **NPN** turns on when the base is brought to a positive voltage.
The **PNP** turns on when the base is pulled toward ground.
With microcontrollers the NPN is used almost always: 2N2222, BC547, BC337.

## How it works

A small current entering the base lets a much larger current flow from collector to emitter.

```
Ic = hFE × Ib
```

**hFE** is the current gain, typically between 100 and 300.
With hFE = 100, one milliamp into the base lets 100 mA through the collector.

Between base and emitter there is a PN junction, so it behaves like a diode: when conducting, the base sits about 0.7 V above the emitter.

## Three regions

- **Cutoff**: no base current, the transistor is off. It is an open switch.
- **Active region**: collector current is proportional to base current. This is amplifier operation.
- **Saturation**: the base gets more current than needed and the transistor is fully on. It is a closed switch, with only about 0.2 V between collector and emitter.

For switching a load only the first and the third matter.

## The transistor as a switch

The circuit is always the same.

1. The emitter goes to ground.
2. The load goes between the supply and the collector.
3. The microcontroller pin goes to the base through a resistor.

The load sits "above" the transistor, which closes the circuit to ground.
The load can have a different, higher supply than the microcontroller, as long as the grounds are joined.

## Calculating the base resistor

To be sure of saturation the base is given about three times the minimum current.

```
Ib = 3 × Ic / hFE
Rb = (V pin − 0.7) / Ib
```

A 200 mA load, hFE = 100, 5 V pin.

```
Ib = 3 × 200 / 100 = 6 mA
Rb = (5 − 0.7) / 0.006 ≈ 717 Ω  →  680 Ω
```

{{demo:bjt}}

When in doubt, 1 kΩ is fine for loads up to about a hundred milliamps.

!!! warning "Never without a base resistor"
    The base-emitter junction is a diode.
    Without a resistor, the pin would see almost a short circuit to ground.

## The limits

Three numbers from the datasheet matter.

| Parameter | Meaning | 2N2222 |
| --- | --- | --- |
| Ic max | Maximum collector current | 600 mA |
| Vceo | Maximum collector-emitter voltage | 40 V |
| P tot | Maximum power dissipation | 500 mW |

In saturation the transistor dissipates little: 0.2 V × 0.2 A is 40 mW.

## When it is not enough

For loads above half an amp the BJT starts asking for too much base current.
At that point you move to the [MOSFET](@mosfet), which asks for none at all.

Q: In an NPN transistor used as a switch, what controls the current between collector and emitter?
+ A small current into the base
- The voltage on the collector
- The temperature
= A little current in the base controls a lot in the collector.

Q: What is the resistor on the base for?
- To make the transistor faster
- To protect the load
+ To limit the current that leaves the microcontroller pin
= Without it there is almost a short circuit between base and emitter.

## Exercises

E: A transistor with hFE = 150 must switch a 300 mA load. What is the minimum base current, and the one with margin?
S: The minimum is 300 / 150 = 2 mA. With the threefold margin, 6 mA.

E: Compute the base resistor for that load with a 3.3 V pin.
S: Rb = (3.3 − 0.7) / 0.006 ≈ 433 Ω. Choose 390 Ω or 470 Ω.

E: Why does the load go between the supply and the collector, and not between the emitter and ground?
S: With the emitter at ground the base voltage refers to a fixed point, and the transistor saturates well. With the load under the emitter, the emitter voltage would rise with the current and the transistor would never turn fully on.

=== mosfet | MOSFETs
The MOSFET does the same job as the BJT, but it is controlled by a voltage instead of a current.
For switching big loads from a microcontroller it is almost always the best choice.

## Three terminals

| Terminal | Symbol | BJT equivalent |
| --- | --- | --- |
| Gate | G | Base |
| Drain | D | Collector |
| Source | S | Emitter |

The **N-channel** turns on with a positive gate voltage, and is used with the source at ground.
The **P-channel** does the opposite, and is used to switch the positive side.
N-channel is the most common.

## Voltage controlled

The gate is insulated from the rest of the transistor by a very thin oxide layer.
No current flows into it: it behaves like a small capacitor.

When the gate-source voltage passes a threshold, a conducting channel forms between drain and source.
Keeping a MOSFET on takes no current, only voltage.

## The parameters that matter

**Vgs(th)**, the threshold voltage.
It is the voltage at which the MOSFET *begins* to turn on, not the one at which it is fully on.

**Rds(on)**, the drain-source resistance when on.
In power MOSFETs it is a few milliohms, so very little heat is produced.

```
P = Rds(on) × I²
```

A 20 mΩ MOSFET carrying 5 A dissipates only half a watt.

**Vds max** and **Id max**, maximum voltage and current.

## Logic-level

The most common mistake hides here.

Many MOSFETs are designed to be driven at 10 V.
With an Arduino's 5 V, or worse an ESP32's 3.3 V, they turn on only partially: their resistance stays high, they heat up and the load gets little voltage.

You need **logic-level** MOSFETs, which are fully on at 4.5 V or less.
In the datasheet Rds(on) must be specified at a Vgs you are able to supply.

| MOSFET | Turns on well at | Suitable |
| --- | --- | --- |
| IRF540N, IRFZ44N | 10 V | No, not with a logic pin |
| IRLZ44N, IRL540N | 5 V | 5 V Arduino |
| IRLB8721, AO3400 | 2.5 – 4.5 V | 3.3 V ESP32 too |

## Fully on or fully off

A MOSFET used as a switch has to be in one of two states.
Off, no current flows, so it does not heat up.
Fully on, it has a resistance of a few thousandths of an ohm, and it heats up very little.
The trouble is the middle ground: there the voltage is high and so is the current, and all that power ends up as heat inside the MOSFET.

{{demo:mosfet}}

Choose the IRF540N and take the gate to 3.3 V, the voltage of an ESP32: it stays off.
At 5 V it turns on, but not completely if the load is heavy.
The IRLZ44N instead is already fully on at 3.3 V: that is what logic level means.
The blue curve is the power the MOSFET has to get rid of: it is high only in the zone of transition.

## The circuit

1. Source to ground.
2. Load between the supply and the drain.
3. Gate to the pin through a resistor of about 100-220 Ω.
4. A 10 kΩ resistor between gate and ground.

The series gate resistor limits the current spike that charges the gate capacitance.
The 10 kΩ to ground is a [pull-down](@pull-up-e-pull-down): it keeps the MOSFET off while the microcontroller, during start-up, has not yet configured the pin.
Without it the gate would float and the load could switch on by itself.

If the load is inductive, such as a motor or a relay, the flyback diode is needed too.

## With PWM

A MOSFET switches very fast.
Connecting the gate to a PWM pin regulates the speed of a motor or the brightness of an LED strip drawing many amps.

```cpp
const int MOSFET = 9;

void setup() {
  pinMode(MOSFET, OUTPUT);
}

void loop() {
  analogWrite(MOSFET, 64);   // load at 25%
  delay(2000);
  analogWrite(MOSFET, 255);   // load at 100%
  delay(2000);
}
```

{{sim:motor9}}

## BJT or MOSFET?

| | BJT | MOSFET |
| --- | --- | --- |
| Controlled by | Current | Voltage |
| Current needed from the pin | A few mA, always | Practically zero |
| Losses at high current | A fixed 0.2 V or more | Very low |
| Sensitive to static | Not much | Yes |
| Typical use | Small loads, under 500 mA | Motors, LED strips, power loads |

Q: What does it mean that a MOSFET is logic level?
- That it only works with digital signals
+ That it turns fully on with just 3.3 or 5 V on the gate
- That it withstands 5 V at most
= The others want 10 V on the gate: with a microcontroller they stay half on and heat up.

Q: Compared with a BJT, a MOSFET is driven…
+ by voltage, drawing no current in the steady state
- by current, like the BJT
- by light
= The gate is insulated: it draws current only at the instant it changes state.

## Exercises

E: A MOSFET with Rds(on) = 50 mΩ carries 3 A. What power does it dissipate?
S: P = 0.05 × 9 = 0.45 W. Without a heatsink it gets warm but copes.

E: Why is an IRF540N not suitable with an ESP32?
S: It needs about 10 V on the gate to turn fully on. With 3.3 V it stays nearly off, with a high resistance: it heats up and does not power the load properly.

E: What is the 10 kΩ resistor between gate and ground for?
S: It holds the gate at 0 V when the microcontroller pin is not yet configured as an output, for example during start-up. Without it, the floating gate could switch the load on.

=== op-amps | Op-Amps
The operational amplifier, op-amp for short, is an integrated circuit that amplifies the difference between two voltages.
With two resistors around it, it becomes a precision amplifier, a filter, a comparator.

## The symbol

A triangle with two inputs and one output.

- The **non-inverting** input, marked +.
- The **inverting** input, marked −.
- The **output**.
- Two power terminals.

## What it does

```
Vout = A × (V+ − V−)
```

The gain A is enormous, on the order of a hundred thousand.
A difference of a few microvolts between the inputs is enough to send the output to its maximum or minimum.

Used like this, with nothing else, the op-amp is a **comparator**: the output goes all the way up if V+ is greater than V−, all the way down otherwise.

## Feedback

To get a useful, precise gain, part of the output is fed back to the inverting input.
This is **negative feedback**.

With feedback, the op-amp continuously adjusts its output so that the two inputs sit at the same voltage.
From this come the two golden rules, enough to analyse almost every circuit.

1. **No current flows into the inputs.**
2. **With negative feedback, the two inputs are at the same voltage.**

## Non-inverting amplifier

The signal enters on +.
A divider made of Rf and R1 feeds a fraction of the output back to −.

```
Gain = 1 + Rf / R1
```

With Rf = 10 kΩ and R1 = 1 kΩ the gain is 11.
The output has the same sign as the input, and the gain cannot go below 1.

## Inverting amplifier

The signal enters on − through R1, while + goes to ground.

```
Gain = −Rf / R1
```

The minus sign says the output is flipped with respect to the input.

{{demo:opamp}}

## The voltage follower

Connect the output directly to the inverting input.
The gain is exactly 1: the output copies the input.

It looks useless, but it is not.
The input draws no current, while the output can supply it.
The follower, or buffer, separates a weak source from the load.

Placed after a [voltage divider](@partitore-di-tensione) it solves the problem of the load pulling its output down.

## Real limits

**The output cannot exceed the supply.** If the gain asks for more voltage than is available, the signal is cut off: that is clipping.
Many op-amps do not even reach the supply, and stop a volt or two short.

**Rail-to-rail.** Op-amps with this label swing their output almost to both ends of the supply.
With a single 3.3 V or 5 V supply they are practically mandatory.

**Single or dual supply.** Classic circuits use a positive and a negative supply.
With one supply only, the signal must be centred at half the voltage.

**Bandwidth.** The higher the gain, the lower the highest frequency that can be amplified.

## Which to use

| Op-amp | Characteristics |
| --- | --- |
| LM358 | Dual, cheap, single supply, not rail-to-rail |
| MCP6002 | Dual, rail-to-rail, 1.8 to 6 V: ideal with microcontrollers |
| TL072 | Dual, low noise, for audio, wants a dual supply |
| LM393 | Dual comparator |

## Where they are used

To amplify the weak signal of a microphone, a thermocouple or a load cell before sending it to an ADC.
To build active filters.
To compare a voltage with a threshold and trigger something.

Q: What does an op-amp used as a comparator do?
- It adds two voltages
- It rectifies an alternating voltage
+ It compares two voltages and sends the output fully high or fully low
= Without feedback a tiny difference is enough to send the output to the limit.

Q: In an amplifier with negative feedback, the op-amp tries to…
+ keep the voltages of its two inputs equal
- keep the output at zero
- give the highest possible voltage
= It is the rule that lets you work out almost every op-amp circuit.

## Exercises

E: What is the gain of a non-inverting amplifier with Rf = 47 kΩ and R1 = 4.7 kΩ?
S: 1 + 47 / 4.7 = 11.

E: An inverting amplifier with Rf = 100 kΩ and R1 = 10 kΩ receives 0.2 V. What is the output?
S: The gain is −10, so the output is −2 V. A dual supply is needed, because the output is negative.

E: A sensor gives 0-50 mV and the ADC reads 0-3.3 V. What gain is needed, and with which resistors?
S: A gain of 3.3 / 0.05 = 66. With a non-inverting stage, Rf / R1 = 65: for example Rf = 68 kΩ and R1 = 1 kΩ, which gives 69. Better to go a little lower, for example 56 kΩ, so the output does not clip.

=== 555-timer | The 555 Timer
The 555 is the best-selling integrated circuit in history.
With two resistors and a capacitor it produces delays and square waves, without a line of code.
Today a microcontroller does the same job, but the 555 remains the best way to understand how an oscillator comes about.

## What is inside

Eight pins and a few blocks.

- A **divider** of three equal resistors, which creates two thresholds: one third and two thirds of the supply.
- Two **comparators**, which compare the external voltage with the two thresholds.
- A **flip-flop**, which remembers the state of the output.
- A **discharge transistor**, which connects pin 7 to ground when the output is low.

| Pin | Name | Function |
| --- | --- | --- |
| 1 | GND | Ground |
| 2 | TRIG | Below one third of Vcc it sets the output high |
| 3 | OUT | The output, up to 200 mA |
| 4 | RESET | Grounding it clears the output: usually tied to Vcc |
| 5 | CTRL | Access to the upper threshold: 10 nF to ground |
| 6 | THR | Above two thirds of Vcc it sets the output low |
| 7 | DIS | Discharges the capacitor |
| 8 | VCC | Supply, 4.5 to 16 V |

## Astable: an oscillator

In the astable configuration the 555 has no stable state: the output keeps changing.

1. R1 between Vcc and pin 7.
2. R2 between pin 7 and pins 2 and 6, tied together.
3. C between pins 2 and 6 and ground.

The capacitor charges through R1 and R2 up to two thirds of Vcc.
At that point the output goes low and pin 7 discharges it through R2 alone, down to one third of Vcc.
Then the cycle starts again.

```
t high = 0.693 × (R1 + R2) × C
t low  = 0.693 × R2 × C
f = 1.44 / ((R1 + 2 × R2) × C)
```

{{demo:ne555}}

The high time is always longer than the low time, so the duty cycle is always above 50%.
To get close to 50% choose R2 much larger than R1.

## Monostable: a pulse

In the monostable configuration the output is normally low.
A pulse to ground on pin 2 sets it high for a fixed time, then it goes back low by itself.

```
t = 1.1 × R × C
```

With 100 kΩ and 10 µF the pulse lasts 1.1 seconds.
It is used to stretch a pulse that is too short, for a switch-off delay or to debounce a push button.

## Bistable: a memory

With no capacitor the 555 becomes a flip-flop.
A low pulse on pin 2 turns the output on, a low pulse on pin 4 turns it off.

## The versions

| Part | Technology | Supply | Notes |
| --- | --- | --- | --- |
| NE555 | Bipolar | 4.5 – 16 V | The original: sturdy, but it draws a few milliamps and disturbs the supply |
| TLC555, LMC555 | CMOS | 2 – 15 V | Draws microamps, works at 3.3 V |
| NE556 | Bipolar | 4.5 – 16 V | Two 555s in one package |

With the NE555 you always need a 100 nF capacitor between supply and ground, close to the chip: at every transition it draws a current spike.

## When it still makes sense

- For a flasher or a buzzer that must work with no program.
- As an external **watchdog**, resetting a stuck microcontroller.
- To generate a clock or a PWM in a circuit with no microcontroller.
- For learning: comparators, thresholds and capacitor charging all show up together.

Q: What does a 555 in the astable configuration produce?
- A single pulse
+ A continuous square wave
- A constant voltage
= Astable means it has no stable state: it keeps oscillating.

Q: What does the frequency of an astable 555 depend on?
+ The resistors and the capacitor connected to it
- The supply voltage
- The load on the output
= The capacitor charges and discharges through the resistors: they set the timing.

## Exercises

E: Compute the frequency of an astable with R1 = 1 kΩ, R2 = 10 kΩ and C = 100 nF.
S: f = 1.44 / ((1000 + 20 000) × 0.0000001) ≈ 686 Hz.

E: What values give a monostable of about 5 seconds with a 47 µF capacitor?
S: R = t / (1.1 × C) = 5 / (1.1 × 0.000047) ≈ 97 kΩ. The standard value is 100 kΩ, which gives 5.2 seconds.

E: Why can the duty cycle of a classic astable not go below 50%?
S: The capacitor charges through R1 + R2 and discharges through R2 alone, so the high time is always longer than the low time.
