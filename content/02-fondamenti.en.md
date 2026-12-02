# Fundamentals
> Voltage, current, resistance and power: the four quantities and the laws that tie them together.

=== voltage-current-resistance | Voltage, Current, Resistance
All of electronics rests on three quantities.
Before any formula it helps to have a clear picture of what they are.

## Charge

Matter is made of atoms, and atoms contain electrons, particles with a negative charge.
In metals some electrons are free to move from one atom to the next.
When they all move in the same direction we have an electric current.

Charge is measured in **coulombs** (C).
One coulomb is about 6.24 × 10¹⁸ electrons.

## Current

Current is the amount of charge that passes a point of the circuit every second.
Its symbol is **I** and it is measured in **amperes** (A).

One ampere is one coulomb per second.
Microcontroller circuits almost always work in milliamps: an LED draws about fifteen, an ESP32 with Wi-Fi on more than a hundred.

## Voltage

Electrons do not move by themselves: something has to push them.
That push is voltage, or potential difference.
Its symbol is **V** and it is measured in **volts** (V).

The important word is *difference*.
Voltage is always measured between two points.
When we say "this pin is at 5 V" we mean 5 V with respect to ground (GND), the point that by convention is 0 V.

## Resistance

Every material opposes the flow of current a little.
This opposition is resistance.
Its symbol is **R** and it is measured in **ohms** (Ω).

A copper wire has a tiny resistance.
The plastic around it has an enormous one.
In between are resistors, components built to have a precise value.

## The water analogy

Picture a pipe connected to a tank up high.

| Electricity | Water |
| --- | --- |
| Voltage | Pressure, that is the height of the tank |
| Current | Litres per second through the pipe |
| Resistance | A narrowing in the pipe |

The higher the tank, the more water flows.
The tighter the narrowing, the less gets through.
The analogy is not perfect, but for DC circuits it works surprisingly well.

Here the analogy moves.

{{demo:water}}

Raise the pressure: the water runs faster.
Narrow the pipe: it slows down.
At the narrow point the drops speed up, but the flow is the same all along the pipe: the current too is the same at every point of a series circuit.

## The closed circuit

Current flows only if it has a closed path: from the positive terminal, through the components, back to the negative terminal.
If the path is broken at any point, current stops everywhere.
That is what a switch does.

!!! note "Conventional direction"
    Electrons go from negative to positive.
    For historical reasons, though, schematics draw current from positive to negative.
    All the formulas use this conventional direction, and so will we.

{{fig:symbols}}

## Orders of magnitude

Having a few numbers in your head helps you see at once whether a result makes sense.

| Voltage | Where you find it |
| --- | --- |
| 1.5 V | An AA cell |
| 3.3 V | ESP32 and many sensors |
| 3.7 V | A lithium cell |
| 5 V | USB, Arduino Uno |
| 12 V | Car battery, LED strips, many motors |
| 230 V | The wall socket: dangerous |

| Current | What draws it |
| --- | --- |
| 10 µA | An ESP32 in deep sleep |
| 20 mA | A lit LED |
| 100 mA | An ESP32 transmitting over Wi-Fi |
| 500 mA | A small servo while moving |
| 2 A | A motor starting, a phone charging |

Between the first and the last number of the second table there are five orders of magnitude: that is normal in electronics.

## Multiples and submultiples

Real values span many orders of magnitude, so prefixes are used.

| Prefix | Symbol | Factor | Example |
| --- | --- | --- | --- |
| mega | M | 1 000 000 | 1 MΩ |
| kilo | k | 1 000 | 4.7 kΩ |
| milli | m | 0.001 | 20 mA |
| micro | µ | 0.000 001 | 100 µF |
| nano | n | 10⁻⁹ | 100 nF |
| pico | p | 10⁻¹² | 22 pF |

In schematics the prefix often takes the place of the decimal point: `4k7` means 4.7 kΩ and `2R2` means 2.2 Ω.

Q: In the water analogy, what does voltage correspond to?
+ The pressure that pushes the water
- The amount of water flowing
- The narrowing of the pipe
= Voltage is the push, current is the flow, resistance is the narrowing.

Q: How many milliamps is 0.02 A?
- 2 mA
+ 20 mA
- 200 mA
= One amp is a thousand milliamps: 0.02 × 1000 = 20.

## Exercises

E: How many milliamps is 0.02 A? And how many microamps?
S: 0.02 A is 20 mA, that is 20 000 µA. Each prefix is worth a thousand times the next one.

E: 3 coulombs pass through a wire in 2 seconds. What is the current?
S: Current is charge divided by time: 3 C / 2 s = 1.5 A.

E: What value does `2M2` mean on a schematic?
S: 2.2 MΩ, that is 2 200 000 Ω. The prefix letter stands where the decimal point would be.

=== ohms-law | Ohm's Law
Ohm's law ties voltage, current and resistance together in a single line.
It is the formula you will use more than all the others combined.

## The formula

```
V = R × I
```

The voltage across a resistor equals its resistance multiplied by the current through it.
Rearranging the formula gives the other two forms.

```
I = V / R        R = V / I
```

The units must be consistent: volts, ohms and amperes.
If you use kΩ, the current comes out in mA: a handy shortcut, because in our circuits the values are nearly always of that order.

## Try it

{{demo:ohm}}

With 9 V and 470 Ω about 19 mA flows.
Double the resistance and the current halves.
Double the voltage and the current doubles.

## An example

You have a 9 V battery and a 1 kΩ resistor.

```
I = V / R = 9 V / 1000 Ω = 0.009 A = 9 mA
```

Now the reverse problem: you want 20 mA to flow from a 5 V supply.

```
R = V / I = 5 V / 0.020 A = 250 Ω
```

250 Ω is not a value you can buy.
You pick the nearest standard value, usually the next one up: 270 Ω.

## Three questions, one formula

The same formula answers three different questions, depending on what you know.

**How much current flows?**
A 1 kΩ resistor connected to 5 V: I = V / R = 5 / 1000 = 5 mA.

**What resistance is needed?**
You want 20 mA to flow with a drop of 3 V: R = V / I = 3 / 0.02 = 150 Ω.
This is the sum you will do most often, every time you put a resistor in series with an LED.

**How much voltage is lost?**
A long thin cable has a resistance of 0.5 Ω and carries 2 A: V = R × I = 0.5 × 2 = 1 V.
On a 5 V supply that means arriving at the far end with 4 V: enough to make a board restart.

A trick to avoid mistakes: before doing the sum turn everything into volts, amps and ohms.
20 mA is 0.02 A; 4.7 kΩ is 4700 Ω.

## What it really says

Ohm's law is applied to a single component.
*V* is the voltage across that resistor, not the battery voltage.
*I* is the current through that resistor.

In a circuit with one resistor the two coincide.
As soon as there are two components they no longer do, and that is the most common beginner's mistake.

## The short circuit

What happens if the resistance tends to zero?
The formula says the current tends to infinity.
In reality the current rises to whatever the source can deliver: wires heat up, the battery suffers, the regulator shuts down.

Connecting positive directly to negative is a short circuit, and must always be avoided.

## Not everything is ohmic

A resistor follows Ohm's law: double the voltage and the current doubles.
An LED, a diode or a transistor does not.
For them the relation between voltage and current is a curve, not a straight line.
Ohm's law stays useful all the same, because it applies to the resistors you place around those components.

Q: A 500 Ω resistor is connected to 5 V. How much current flows?
- 100 mA
+ 10 mA
- 2.5 A
= I = V / R = 5 / 500 = 0.01 A, that is 10 mA.

Q: If you double the resistance and keep the same voltage, the current…
- doubles
- stays the same
+ halves
= Current and resistance are inversely proportional.

## Exercises

E: A 220 Ω resistor is connected to 3.3 V. How much current flows?
S: I = 3.3 V / 220 Ω = 0.015 A, that is 15 mA.

E: 2 mA flows through a resistor and you measure 9.4 V across it. What is its value?
S: R = 9.4 V / 0.002 A = 4700 Ω, that is 4.7 kΩ.

E: A 5 V Arduino pin can safely supply at most 20 mA. What is the smallest resistor you can connect between the pin and ground?
S: R = 5 V / 0.020 A = 250 Ω. With lower values the current would exceed the pin's limit.

=== power-and-energy | Power and Energy
Knowing how much current flows is not enough.
You also need to know how much heat it produces, because heat is what burns components.

## Power

Power is the energy transferred every second.
Its symbol is **P** and it is measured in **watts** (W).

```
P = V × I
```

Combining this formula with Ohm's law gives two very handy forms.

```
P = R × I²        P = V² / R
```

In a resistor all the power becomes heat.

## An example

A 100 Ω resistor connected to 5 V.

```
P = V² / R = 25 / 100 = 0.25 W
```

The most common resistors are rated for exactly ¼ watt.
Here you would be right at the limit: the resistor would be too hot to touch.
The rule of thumb is to choose a part rated for at least twice the calculated power.

## The square makes the difference

In the formula `P = V² / R` the voltage is squared.
Doubling the voltage across a resistor quadruples the heat.
The same 100 Ω resistor that dissipates 0.25 W at 5 V dissipates 1.44 W at 12 V.

## How hot a resistor gets

Every resistor has a power rating: the power it can get rid of without being damaged.
The most common ones, the small ones with leads, are rated a quarter of a watt.
If the power they dissipate goes above that value they heat up, change colour and in the end burn.

{{demo:power}}

With 5 V and 220 Ω you are safe.
Take the voltage to 12 V and see what happens: the voltage has little more than doubled, but the power is almost six times as much.
That is the effect of the square in the formula.
The demo also works out the energy: a small circuit that is always on uses very little, and in a year it costs a few cents.

## Energy

Energy is power multiplied by time.

```
E = P × t
```

The official unit is the **joule** (J), one watt for one second.
In practice the **watt-hour** (Wh) is used: one watt for one hour, equal to 3600 J.
It is the unit on your electricity bill, where it appears as the kilowatt-hour.

## Battery capacity

Batteries are marked in **milliamp-hours** (mAh).
A 2000 mAh battery can supply 2000 mA for one hour, or 200 mA for ten hours.

To compare batteries of different voltages you need watt-hours.

```
Wh = Ah × V
```

A 2000 mAh lithium cell at 3.7 V holds 7.4 Wh.
A "10 000 mAh" power bank holds about 37 Wh, because the mAh are stated at the cell voltage and not at the 5 V of the USB output.

## Efficiency

No circuit passes on all the power it receives.
The ratio of useful power to power drawn is the efficiency.

```
η = P out / P in
```

A regulator that draws 1 W and delivers 0.9 W to the load is 90% efficient.
The rest is heat.
We return to this in the chapter on [voltage regulators](@regolatori-di-tensione).

Q: An LED draws 20 mA at 2 V. How much power does it use?
+ 40 mW
- 10 mW
- 400 mW
= P = V × I = 2 × 0.02 = 0.04 W.

Q: If you double the voltage across a resistor, the power it dissipates…
- doubles
- stays the same
+ becomes four times as much
= P = V² / R: the voltage counts squared.

## Exercises

E: An LED draws 20 mA with 2 V across it. What power does it dissipate?
S: P = 2 V × 0.020 A = 0.04 W, that is 40 mW.

E: You want 100 mA through a 47 Ω resistor. Is a ¼ W one enough?
S: No. P = R × I² = 47 × 0.01 = 0.47 W. You need a resistor rated for at least 1 W.

E: A circuit draws 50 mA on average from a 2500 mAh battery. How long does it last?
S: 2500 mAh / 50 mA = 50 hours, in theory. In practice a little less, because not all the capacity is usable.

=== series-and-parallel | Series and Parallel
Components can be connected in two fundamental ways.
Any circuit, however complicated, is a combination of these two.

## In series

Two components are in series when they are connected one after the other, on the same path.
The current has no alternative: it must pass through all of them.

- The **current** is the same in all the components.
- The **voltage** is shared between them.
- The **resistances** add up.

```
R series = R1 + R2 + R3 + ...
```

## In parallel

Two components are in parallel when both their terminals are connected together.
The current splits between several paths.

- The **voltage** is the same across all the components.
- The **current** is shared between them.
- The total resistance is **smaller** than the smallest one.

```
1 / R parallel = 1 / R1 + 1 / R2 + 1 / R3 + ...
```

For just two resistors there is a handier form.

```
R parallel = (R1 × R2) / (R1 + R2)
```

Two equal resistors in parallel are worth half of one.

## Try it

{{demo:series}}

Switch from series to parallel and watch the equivalent resistance.
In series it is always larger than the largest.
In parallel it is always smaller than the smallest.

## Why resistance drops in parallel

Go back to the water analogy.
Adding a pipe in parallel opens one more route.
Even if the new pipe is narrow, the total water flowing increases.

## Where you meet them

The lamps in a house are in parallel: each gets 230 V and if you switch one off the others stay on.
Old Christmas lights were in series: one bulb burnt out and they all went dark.

On a breadboard, a resistor and an LED go in series.
Several sensors on the same supply are in parallel.

## Mixed circuits

A mixed circuit is solved one piece at a time.
Find a group that is all in series or all in parallel, replace it with its equivalent resistance and repeat until only one is left.

## Two quick checks

Before trusting a calculation, do two checks in your head.

In series the total is always bigger than the biggest resistor.
If you have 1 kΩ and 10 Ω in series, the result is 1010 Ω: the small one hardly counts.

In parallel the total is always smaller than the smallest resistor.
If you have 1 kΩ and 10 Ω in parallel, the result is 9.9 Ω: this time it is the big one that hardly counts.

Two equal resistors in parallel are worth half of one.
Ten equal ones are worth a tenth.
It is a handy way to get a value you do not have in the drawer, or to spread the power over several resistors.

## Batteries in series and parallel

The same holds for sources.
Two batteries in series add their voltages: two 1.5 V AA cells give 3 V.
Two identical batteries in parallel keep the voltage and add their capacities.

Q: Two 1 kΩ resistors in parallel are worth…
- 2 kΩ
+ 500 Ω
- 1 kΩ
= Two equal resistors in parallel are worth half of one.

Q: In a series circuit, what is the same for all the parts?
+ The current
- The voltage
- The power
= There is only one path: the same current goes through all the parts.

## Exercises

E: What is a 1 kΩ and a 2.2 kΩ resistor in series?
S: 3.2 kΩ: in series they add.

E: What are two 10 kΩ resistors in parallel? And a 10 kΩ with a 100 Ω?
S: Two 10 kΩ give 5 kΩ. A 10 kΩ with a 100 Ω gives about 99 Ω: in parallel the smallest always dominates.

E: You need a 500 Ω resistor but only have 1 kΩ ones. What do you do?
S: Put two in parallel: (1000 × 1000) / 2000 = 500 Ω. As a bonus the power is shared between the two.

=== kirchhoffs-laws | Kirchhoff's Laws
With Ohm's law and the series and parallel rules you can solve many circuits.
Kirchhoff's two laws explain why those rules work, and solve all the others too.

## The current law

A node is a point where three or more wires meet.

> The sum of the currents entering a node equals the sum of the currents leaving it.

It is conservation of charge: electrons neither pile up nor vanish.

```
I in = I1 + I2 + I3
```

If 30 mA enters a node and two branches leave it, one carrying 10 mA, the other must carry 20.
This is where the parallel rule comes from: the total current is the sum of the branch currents.

## The voltage law

A loop is any closed path in the circuit.

> Going around a loop, the sum of all the voltages is zero.

Put more practically: all the voltage supplied by the source is "spent" across the components along the path.

```
V source = V1 + V2 + V3
```

This is where the series rule comes from: the voltages across the components add up to the supply voltage.

## A complete example

A 5 V source feeds a red LED in series with a resistor.
About 2 V drops across the LED.

By the voltage law, the remaining volts drop across the resistor.

```
V resistor = 5 V − 2 V = 3 V
```

Now you want 15 mA in the LED.
It is a series circuit, so the same current flows in the resistor, and Ohm's law applies to it.

```
R = 3 V / 0.015 A = 200 Ω
```

You have just sized an LED resistor using only Kirchhoff and Ohm.
We will do it again properly in the chapter on [LEDs](@led).

## Watch them at work

Here the two laws work together on a circuit with three resistors.
R1 is in series with the battery; then the current reaches node A and splits between R2 and R3.

{{demo:kirchhoff}}

Lower R3 until it is much smaller than R2: almost all the current chooses that branch.
The sum never changes, though: what enters the node is what leaves it.
Look at the voltages too.
R2 and R3 are in parallel, so the voltage across them is the same, and added to the one across R1 it always gives the voltage of the battery.

## Ground

In every circuit one node is chosen as the reference and given the value 0 V.
It is ground, labelled GND.
All voltages "at a point" are really measured between that point and ground.

When you connect two boards together, their grounds must be joined.
Without a common reference, the 3.3 V of one board means nothing to the other.
It is one of the most frequent causes of communication that does not work.

## How to reason about a circuit

A method that nearly always works:

1. Mark ground and the voltages you know.
2. Use the voltage law to find the voltage across each component.
3. Use Ohm's law to find the currents in the resistors.
4. Use the current law to find the missing currents.

Q: 30 mA flow into a node and two branches leave it: one carries 10 mA. The other?
- 40 mA
- 30 mA
+ 20 mA
= The current that enters a node equals the current that leaves it.

Q: A 9 V battery powers two resistors in series. 6 V drop across the first. Across the second?
+ 3 V
- 9 V
- 15 V
= Around a loop the voltage drops add up to the voltage of the source.

## Exercises

E: 50 mA enters a node and three branches leave it. Two carry 12 mA and 20 mA. How much flows in the third?
S: 50 − 12 − 20 = 18 mA.

E: Three resistors in series are powered from 12 V. You measure 3 V across the first and 5 V across the second. What do you measure across the third?
S: 12 − 3 − 5 = 4 V, by the voltage law.

E: A blue LED (3.1 V) is powered from 5 V with a 100 Ω resistor in series. How much current flows?
S: 5 − 3.1 = 1.9 V drops across the resistor. The current is 1.9 V / 100 Ω = 19 mA.

=== voltage-divider | Voltage Divider
Two resistors in series are the most useful circuit there is.
It is called a voltage divider, and it gives you a voltage lower than the one you have.

## How it works

Put R1 and R2 in series between the input voltage and ground.
The voltage at the midpoint is a fraction of the input.

```
Vout = Vin × R2 / (R1 + R2)
```

R2 is the resistor to ground, the one across which you take the output.
The formula comes straight from Ohm's law: the current is `Vin / (R1 + R2)`, and the voltage across R2 is that current times R2.

## Try it

{{demo:divider}}

With two equal resistors the output is exactly half the input.
Only the ratio between the two matters: 1 kΩ and 2 kΩ give the same voltage as 10 kΩ and 20 kΩ.
What changes is the current the divider consumes.

## What it is for

**Level shifting.** A sensor with a 5 V output connected to an ESP32, which accepts 3.3 V at most.
With R1 = 1 kΩ and R2 = 2 kΩ the 5 V becomes 3.33 V.

**Reading a voltage that is too high.** To measure a 12 V battery with a 3.3 V ADC you use a divider, for example 30 kΩ and 10 kΩ, which divides by four.
In the code you multiply the reading by four.

**Reading resistive sensors.** A photoresistor or a thermistor changes resistance, but a microcontroller measures voltages.
Placing the sensor in a divider with a fixed resistor turns the change in resistance into a change in voltage.

**The potentiometer.** It is an adjustable divider: a resistive track with a wiper that splits it in two.
Turning the knob changes the ratio between R1 and R2.

## The limit: the load

The formula holds if no current leaves the output.
As soon as you connect a load, it sits in parallel with R2 and pulls the voltage down.

The rule of thumb: the load resistance must be at least ten times larger than R2.
An ADC input has a very high resistance, so it is fine.
A motor or a board is not.

!!! warning "A divider is not a power supply"
    Do not use a divider to power something.
    The voltage would collapse as soon as the load draws current.
    That is what [voltage regulators](@regolatori-di-tensione) are for.

## Choosing the values

Values that are too low waste current.
Values that are too high make the signal weak and sensitive to noise.
For signals going to a microcontroller, resistors between 1 kΩ and 100 kΩ are almost always a good choice.

Q: A divider has two equal resistors and is powered at 5 V. What is the output?
- 5 V
+ 2.5 V
- 1 V
= With two equal resistors the voltage splits in half.

Q: Why is a divider no good for powering a motor?
+ Because as soon as the load draws current the output voltage collapses
- Because it heats the motor
- Because it only works with AC
= A divider is fine for signals, not for delivering power.

## Exercises

E: Vin = 9 V, R1 = 10 kΩ, R2 = 4.7 kΩ. What is Vout?
S: Vout = 9 × 4.7 / 14.7 = 2.88 V.

E: You want to read a battery that reaches 16.8 V with an ADC that accepts 3.3 V at most. You have R2 = 10 kΩ. Which R1 do you choose?
S: You need a ratio of at least 16.8 / 3.3 = 5.1. With R1 = 47 kΩ the ratio is 5.7 and the maximum output is 2.95 V: within limits with a little margin.

E: Why can a 1 kΩ + 2 kΩ divider not power a module that draws 50 mA at 3.3 V?
S: The module is equivalent to about 66 Ω in parallel with R2. The output would drop to a few tenths of a volt.

=== dc-and-ac | DC and AC
So far voltage was a fixed number.
It is not always so: there are two families of current, and it pays to tell them apart.

## Direct current

In direct current, **DC** for short, the voltage always keeps the same sign.
Current always flows in the same direction.

It is what batteries, USB ports and power supplies give.
All microcontroller circuits run on DC.

## Alternating current

In alternating current, **AC** for short, the voltage changes sign periodically.
Current goes back and forth.

It is what comes out of a wall socket.
It is used to distribute energy because a transformer can easily raise and lower its voltage, and at high voltage the losses along the cables are much lower.

## The sine wave

The mains waveform is a sine wave.
A few numbers describe it.

| Quantity | Meaning |
| --- | --- |
| Peak voltage (Vp) | The maximum value reached |
| Peak-to-peak (Vpp) | The distance between maximum and minimum, 2 × Vp |
| Period (T) | The duration of one full cycle |
| Frequency (f) | Cycles per second, in hertz: f = 1 / T |

In Europe the mains is 50 Hz: one cycle lasts 20 ms.

## The RMS value

If the voltage keeps changing, which number represents it?
The **RMS** value is used: the DC voltage that would heat a resistor the same way.

For a sine wave this relation holds.

```
Vrms = Vp / √2 ≈ 0.707 × Vp
```

The 230 V of the socket is an RMS value.
The peak is much higher: about 325 V.

{{demo:ac}}

## From AC to DC

A power supply turns AC into DC in four steps.

1. It **lowers** the voltage, with a transformer or a switching circuit.
2. It **rectifies**, letting current through in one direction only, with [diodes](@diodi).
3. It **smooths** the ripples with a [capacitor](@condensatori).
4. It **regulates** the voltage to a precise value with a [regulator](@regolatori-di-tensione).

A phone charger does all this in a few cubic centimetres.

Here you can see the two steps: first the rectifier, then the capacitor that fills the gaps.

{{demo:rectifier}}

Start with no capacitor and go from one diode to the bridge: the negative half waves are flipped over instead of being thrown away.
Then add capacitance.
Between one peak and the next it is the capacitor that powers the circuit, and the voltage drops more the more current you ask of it.
What is left is called ripple.

## Signals

AC does not only mean the mains.
Any voltage that varies in time is a signal: the audio from a microphone, the square wave of a blinking pin, data on a wire.

The four most common shapes are sine, square, triangle and sawtooth.
The square wave belongs to the digital world, and we meet it again in the chapter on [PWM](@pwm).

!!! note "DC with a little AC on top"
    Real signals are often a mixture: a DC voltage with a small ripple riding on it.
    The residual ripple of a power supply is just called ripple.
    A good supply has a few millivolts of it.

Q: What does a rectifier do?
+ It turns AC into a voltage that always has the same direction
- It raises the voltage
- It turns DC into AC
= Diodes let current through in one direction only.

Q: Mains voltage is 230 V RMS. Its peak value is…
- the same, 230 V
+ higher, about 325 V
- lower, about 163 V
= The peak of a sine wave is the RMS value times the square root of two.

## Exercises

E: A signal has a period of 2 ms. What is its frequency?
S: f = 1 / T = 1 / 0.002 s = 500 Hz.

E: A transformer gives 12 V RMS. What is the peak voltage?
S: Vp = 12 × √2 ≈ 17 V. That is why after the rectifier and the capacitor you measure a voltage higher than the stated 12 V.

E: In the United States the mains is 120 V and 60 Hz. What are the peak and the period?
S: The peak is 120 × √2 ≈ 170 V. The period is 1 / 60 ≈ 16.7 ms.
