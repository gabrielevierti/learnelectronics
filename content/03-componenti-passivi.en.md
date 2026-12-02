# Passive Components
> Resistors, capacitors and inductors: how they are made, how to read them and how to choose them.

=== resistors | Resistors
The resistor is the most common component there is.
It limits current, divides voltages, sets logic levels.
In this chapter you learn to read one and to choose one.

## The colour code

Through-hole resistors are too small to print a number on.
The value is written with coloured bands.

| Colour | Digit | Multiplier |
| --- | --- | --- |
| Black | 0 | ×1 |
| Brown | 1 | ×10 |
| Red | 2 | ×100 |
| Orange | 3 | ×1 k |
| Yellow | 4 | ×10 k |
| Green | 5 | ×100 k |
| Blue | 6 | ×1 M |
| Violet | 7 | |
| Grey | 8 | |
| White | 9 | |
| Gold | | ×0.1 |
| Silver | | ×0.01 |

With four bands, the first two are the digits, the third the multiplier and the fourth the tolerance.
Yellow, violet, red means 4, 7, ×100: that is 4700 Ω.

{{demo:colorcode}}

Precision resistors have five bands: three digits, multiplier and tolerance.
If in doubt, measure with the multimeter: it takes less time than deciphering a brown that looks red.

## Tolerance

No resistor has exactly its stated value.
The tolerance says how far off it can be.

A 1 kΩ resistor at 5% (gold band) can be anywhere from 950 to 1050 Ω.
For nearly every use that is fine.
The 1% ones (brown band) are for when the value matters, for example in a measuring divider.

## Standard values

Not every possible value is manufactured.
There are series, and the most widespread is **E12**: twelve values per decade.

```
10  12  15  18  22  27  33  39  47  56  68  82
```

The same numbers repeat multiplied by 10, 100, 1000 and so on.
When a calculation gives 250 Ω, choose 270 Ω.
The values are spaced about 20% apart, so each value with its tolerance covers the gap to the next one.

## Power

Every resistor has a maximum power.
Ordinary through-hole ones handle ¼ W.
There are ½ W, 1 W, 2 W and larger ones, progressively bigger.

Always compute the power with `P = V² / R` or `P = R × I²` and stay at half the maximum or below.

## SMD resistors

On modern printed circuit boards resistors are tiny rectangles with no leads.
The value is printed as three digits: the first two are the value, the third the number of zeros.

`103` means 10 followed by three zeros: 10 000 Ω, that is 10 kΩ.
`4R7` means 4.7 Ω.

## The potentiometer

A potentiometer is a resistor with a third terminal, the wiper, that slides along the track.
Between the two ends you always measure the nominal value.
Between one end and the wiper you measure part of that value, which changes as you turn the knob.

Wired with one end to Vcc, the other to ground and the wiper to an analog input, it is an adjustable [voltage divider](@partitore-di-tensione).
The trimmer is the small version, set once with a screwdriver.

Q: What is the last band of a resistor, often gold, for?
- It shows the power rating
- It shows which way round to fit it
+ It shows the tolerance
= Gold means the real value can be off by 5%.

Q: Does a resistor have a right way round?
+ No, it works the same both ways
- Yes, the gold band goes towards positive
- Yes, but only above 1 kΩ
= Resistors have no polarity.

## Exercises

E: What value is a resistor with brown, black, orange, gold bands?
S: 1, 0, ×1000: 10 kΩ, with 5% tolerance.

E: What colours does a 220 Ω 5% resistor have?
S: Red, red, brown, gold.

E: A calculation gives you 138 Ω. Which E12 value do you choose to limit an LED's current?
S: 150 Ω. To limit a current you round up, so the real current is a little lower than calculated.

=== capacitors | Capacitors
A capacitor stores electric charge.
It is a kind of tiny battery that charges and discharges in an instant.
You find one in every circuit, almost always next to the supply.

## How it is made

Two conducting surfaces, the plates, separated by an insulator.
When a voltage is applied, charges build up on the plates and stay there even when the voltage is removed.

**Capacitance** says how much charge it stores per volt.
It is measured in **farads** (F).

```
Q = C × V
```

One farad is enormous.
Real values range from picofarads to millifarads.

## How it behaves

A capacitor's behaviour fits in one sentence: **it opposes changes in voltage**.

- On DC, once charged, it lets no current through: it is an open circuit.
- Faced with a fast change it lets current through: it is almost a short circuit.

That is why it blocks DC and passes AC.
And that is why it smooths a supply: it absorbs the peaks and fills the dips.

## The main types

| Type | Typical values | Polarized | Use |
| --- | --- | --- | --- |
| Ceramic | 1 pF – 10 µF | No | Decoupling, filters, high frequency |
| Electrolytic | 1 µF – 10 000 µF | Yes | Smoothing the supply, energy reserve |
| Tantalum | 0.1 µF – 100 µF | Yes | Like the electrolytic, but smaller and more stable |
| Film | 1 nF – 10 µF | No | Audio, precise timing |
| Supercapacitor | 0.1 F – 100 F | Yes | Keeping a circuit powered for seconds or minutes |

!!! warning "Polarity"
    Electrolytic and tantalum capacitors have a positive and a negative.
    On the electrolytic the stripe marks the negative, and the longer lead is the positive.
    Fitted backwards it swells and can burst.

## Reading the value

On electrolytics the value is written out: `100µF 16V`.
On ceramics there is a three-digit code in picofarads.

{{demo:capcode}}

`104` is the value you will meet most often: 100 nF.

## Maximum voltage

Every capacitor has a maximum working voltage.
Exceeding it destroys the part.
Always choose a value with margin: for a 12 V circuit, a 25 V capacitor.

## The decoupling capacitor

This is the most important use, and the most neglected.

An integrated circuit draws current in bursts, thousands of times a second.
Each burst makes the supply voltage dip for an instant, and that dip disturbs everything else.

The fix is a 100 nF ceramic between supply and ground, as close as possible to every IC.
It acts as a local reservoir and supplies the burst current itself.

Near the power input you add a bigger electrolytic, from 10 to 470 µF, for slower variations.
A circuit that resets for no reason often needs exactly this.

## Series and parallel

For capacitors the formulas are the reverse of those for resistors.

```
C parallel = C1 + C2
1 / C series = 1 / C1 + 1 / C2
```

In parallel the capacitances add.

## Stored energy

```
E = ½ × C × V²
```

A 1000 µF capacitor at 5 V holds 12.5 mJ: enough to keep an LED lit for a fraction of a second.

Q: What does a capacitor do with direct current, once it is charged?
- It lets it through freely
+ It blocks it
- It amplifies it
= Once charged it behaves like an open circuit: it lets only changes through.

Q: What do you risk by fitting an electrolytic capacitor the wrong way round?
+ That it gets damaged or bursts
- Nothing: it just has less capacitance
- That the circuit runs slower
= Electrolytics have a right way round: the stripe marks the negative lead.

## Exercises

E: What capacitance does the code `223` mean? And `47`?
S: `223` is 22 followed by three zeros: 22 000 pF, that is 22 nF. `47` with no third digit is 47 pF.

E: You have two 100 µF capacitors. What are they in parallel and in series?
S: 200 µF in parallel, 50 µF in series.

E: Why put a 100 nF capacitor next to every integrated circuit?
S: It supplies the current of the draw peaks locally, so the supply does not dip for an instant and disturb the rest of the circuit.

=== inductors | Inductors
The inductor is the third passive component, and the one beginners use least.
It is a wire wound into a coil, often around a ferrite core.
It behaves like the mirror image of the capacitor.

## How it works

A current flowing in a wire creates a magnetic field.
Winding the wire makes the field of each turn add to that of the others.
The inductor stores energy in that magnetic field.

**Inductance** has the symbol **L** and is measured in **henries** (H).
Typical values range from microhenries to millihenries.

## It opposes changes in current

The capacitor opposes changes in voltage.
The inductor opposes changes in **current**.

- On DC, in steady state, it is a plain wire: it lets everything through.
- Faced with a fast change it resists: it is almost an open circuit.

It passes DC and holds back AC, the exact opposite of the capacitor.

```
V = L × (change in current / time)
```

The voltage across it is higher the faster you try to change the current.

## Flyback

This formula has a very important practical consequence.

If you suddenly interrupt the current in an inductor, the change is extremely fast and the voltage across it shoots up to very high values, even hundreds of volts.
The inductor "wants" the current to keep flowing, and generates whatever voltage it takes.

Motors, relays and solenoid valves are all inductors.
When you switch them off with a transistor, that voltage spike lands on the transistor and destroys it.

The fix is the **flyback diode**: a diode placed in parallel with the load, reversed with respect to the supply.
In normal operation it does not conduct.
At switch-off it gives the current a path to keep circulating and die away harmlessly.

We will see it fitted in the chapter on [relays and loads](@rele-e-carichi).

## Watch it happen

The demo shows a coil, for example the one of a relay, switched on and off by a transistor.
On the left the switch is closed: the current does not jump up at once, but follows a curve that depends on the time constant L / R.
On the right the switch opens.

{{demo:inductor}}

Without a diode the current collapses in an instant, and the voltage on the transistor shoots far above the supply.
Add the flyback diode: the current finds a path to keep circulating and dies away calmly.
More inductance means more stored energy, and so a harder kick.

## Where they are used

**Switching converters.** Efficient regulators store energy in an inductor and release it thousands of times a second.
This is the most common use today.

**Filters.** An inductor in series with the supply blocks high-frequency noise.
The ferrite beads on cables do exactly that.

**Transformers.** Two windings on the same core transfer energy from one to the other, changing the voltage in proportion to the number of turns.
They only work on AC.

**Antennas and radio.** Together with a capacitor, an inductor forms a circuit that resonates at a precise frequency.

## Series and parallel

Inductors combine like resistors.

```
L series = L1 + L2
1 / L parallel = 1 / L1 + 1 / L2
```

## Stored energy

```
E = ½ × L × I²
```

## The comparison

| | Capacitor | Inductor |
| --- | --- | --- |
| Stores energy in | An electric field | A magnetic field |
| Opposes changes in | Voltage | Current |
| On DC, steady state | Open circuit | Short circuit |
| At high frequencies | Passes | Blocks |

Q: What does an inductor oppose?
+ Changes in current
- Changes in voltage
- Direct current
= The current in an inductor cannot change at once. A capacitor does the same with voltage.

Q: Why is a diode placed in parallel with the coil of a relay?
- To make the relay click faster
- To reduce consumption
+ To give the current a path when the transistor switches off
= Without the diode the voltage shoots up and damages the transistor.

## Exercises

E: Why is a diode needed in parallel with a relay coil?
S: When the current is interrupted, the coil generates a very high voltage spike. The diode gives the current a path to die away and protects the transistor driving the relay.

E: How does an ideal inductor connected to a DC voltage behave after a long time?
S: Like a wire: the current no longer changes, so there is no voltage across it.

E: What are two 10 mH inductors in series?
S: 20 mH, as for resistors.

=== rc-circuits-and-filters | RC Circuits and Filters
A resistor and a capacitor together do something new: they bring in time.
An RC circuit does not react at once, and that delay is used for timing and for filtering.

## Charging

Connect a capacitor to a voltage through a resistor.
The capacitor does not charge instantly.
The resistor limits the current, and the voltage rises along a curve that starts fast and then slows down.

## The time constant

The speed of charging depends on a single number, the **time constant**.

```
τ = R × C
```

With R in ohms and C in farads, τ is in seconds.
10 kΩ and 100 µF give 1 second.

| Time elapsed | Charge reached |
| --- | --- |
| 1 τ | 63% |
| 2 τ | 86% |
| 3 τ | 95% |
| 5 τ | 99% |

After 5 τ the capacitor is considered charged.
Discharge follows the same curve in reverse: after 1 τ 37% is left.

{{demo:rc}}

## What the delay is for

**Power-on reset.** Many microcontrollers have an RC on the reset pin: it holds the chip for a few milliseconds, until the supply is stable.

**Debouncing.** An RC on a push button smooths out the mechanical bounce of the contacts.

**From PWM to voltage.** An RC turns a square wave into an almost steady voltage.
It is the simplest way to get an analog output from a digital pin.

## The low-pass filter

Look at the same circuit another way.
Resistor in series, capacitor to ground, output taken across the capacitor.

A slow signal gives the capacitor all the time it needs to charge and discharge: it passes almost intact.
A fast signal does not: the capacitor cannot follow it and the output barely moves.

The circuit passes low frequencies and attenuates high ones.

## The cutoff frequency

The boundary between "passes" and "does not pass" is the **cutoff frequency**.

```
fc = 1 / (2π × R × C)
```

At that frequency the output is about 70% of the input, that is −3 dB.
Beyond it, an RC filter attenuates tenfold every time the frequency increases tenfold: 20 dB per decade.

{{demo:filter}}

## The high-pass filter

Swap the two components: capacitor in series, resistor to ground.
Now high frequencies pass and DC is blocked.
The cutoff frequency is given by the same formula.

It is used to remove the DC component of a signal, for example at the input of an audio amplifier.

## Decibels

Gains and attenuations are expressed in decibels, because they span many orders of magnitude.

```
dB = 20 × log10(Vout / Vin)
```

| Voltage ratio | Decibels |
| --- | --- |
| 1 | 0 dB |
| 0.707 | −3 dB |
| 0.5 | −6 dB |
| 0.1 | −20 dB |
| 0.01 | −40 dB |

## A practical example

An analog sensor gives a reading that "jitters" because of high-frequency noise.
The useful signal changes slowly, a few times a second at most.

A low-pass with 10 kΩ and 1 µF has a cutoff of about 16 Hz.
The useful signal passes, the noise at thousands of hertz is cut.

Q: With R = 10 kΩ and C = 100 µF, what is the time constant?
- 10 milliseconds
+ 1 second
- 100 seconds
= τ = R × C = 10,000 × 0.0001 = 1 s.

Q: What does a low-pass filter let through?
+ Low frequencies
- High frequencies
- Direct current only
= It attenuates what is above the cutoff frequency: it removes fast noise and keeps the slow signal.

## Exercises

E: Compute the time constant of 47 kΩ and 10 µF. After how long is the capacitor charged?
S: τ = 47 000 × 0.00001 = 0.47 s. It is 99% charged after 5 τ, about 2.35 s.

E: What is the cutoff frequency of a filter with 1 kΩ and 100 nF?
S: fc = 1 / (2π × 1000 × 0.0000001) ≈ 1590 Hz.

E: You want to turn a 490 Hz PWM into a DC voltage. Must the cutoff be much higher or much lower than 490 Hz?
S: Much lower, at least ten times: the filter must block the square wave and pass only its average. The price is that the output reacts more slowly.
