# Power
> Batteries, regulators and battery life: giving the circuit the right voltage, for as long as it is needed.

=== batteries | Batteries
A project that only works plugged into the computer is half a project.
Choosing the right battery, and treating it well, is what makes it portable.

## A battery's numbers

**Nominal voltage.** The average voltage during discharge.
The real one starts higher and falls as it goes.

**Capacity.** How much charge it holds, in milliamp-hours.

**Maximum current.** How much it can supply without damage.
For lithium batteries it is given in **C**: a 2000 mAh cell rated 2C can supply 4 A.

**Energy.** Capacity times voltage, in watt-hours: the number that allows honest comparisons.

## The chemistries

| Type | Voltage per cell | Rechargeable | Notes |
| --- | --- | --- | --- |
| Alkaline (AA, AAA) | 1.5 V | No | Cheap, found everywhere |
| NiMH (AA, AAA) | 1.2 V | Yes | Sturdy and safe |
| Lithium coin (CR2032) | 3 V | No | Tiny, for very low currents |
| Lithium-ion (18650) | 3.7 V | Yes | Lots of energy, needs protection |
| Lithium polymer (LiPo) | 3.7 V | Yes | Light and flat |
| LiFePO4 | 3.2 V | Yes | Very safe, lasts thousands of cycles |
| Lead-acid | 2 V (12 V as a block) | Yes | Heavy, cheap |

## How a battery empties

The voltage of a battery does not stay still: it falls as the battery empties, and every chemistry does it in its own way.
The dashed curve is the battery at rest; the orange one is the same battery while it delivers current.

{{demo:discharge}}

The more current you ask for, the more the voltage sags: that is the internal resistance.
Move the threshold below which your circuit switches off.
If it is too high, the circuit stops working while there is still a lot of charge in the battery.
Try the alkaline cell with a heavy load, then the coin cell: you will see why they are no good for motors.

## Lithium cells

They are the most used, for the amount of energy they hold.
Their voltage goes from 4.2 V fully charged down to about 3.0 V when flat.

| Voltage | State |
| --- | --- |
| 4.2 V | 100% charged |
| 3.7 V | About half |
| 3.3 V | Nearly flat |
| 3.0 V | Flat: stop here |
| below 2.5 V | Damaged |

!!! warning "Lithium does not forgive"
    A lithium cell that is shorted, charged above 4.2 V or punctured can catch fire.
    A swollen cell must be disposed of, not used.
    Never leave a battery charging unattended, and carry it so the contacts cannot touch metal objects.

## The four protections

A lithium cell needs a circuit protecting it from four things.

1. **Overcharge**, above 4.2 V.
2. **Over-discharge**, below 2.5-3 V.
3. **Excessive current**.
4. **Short circuit**.

Many LiPos and some 18650s already have a protection board.
Bare 18650s do not.

## Charging a cell

Lithium is charged in two stages: first at constant current, then at a constant 4.2 V until the current falls almost to zero.

The **TP4056** module does all this from a USB socket and costs under a euro.
The six-pad version also includes protection, based on the DW01.

| Pad | Connection |
| --- | --- |
| B+ and B− | The cell |
| OUT+ and OUT− | Your circuit |
| USB | The charging supply |

The module charges at 1 A.
For cells under 1000 mAh the current must be reduced by swapping a resistor, because as a rule you do not charge above 1C.

## Cells in series and parallel

In pack names, **S** means cells in series and **P** cells in parallel.

| Pack | Nominal voltage | Fully charged |
| --- | --- | --- |
| 1S | 3.7 V | 4.2 V |
| 2S | 7.4 V | 8.4 V |
| 3S | 11.1 V | 12.6 V |
| 4S | 14.8 V | 16.8 V |

Packs with several cells in series need a **BMS**, which protects every cell, and a **balance** charger, which brings them all to the same voltage.

## From the cell to the circuit

A lithium cell gives between 3.0 and 4.2 V.
That is neither 3.3 V nor 5 V.

- For **3.3 V** you need a very low dropout regulator, or a buck-boost converter.
- For **5 V** you need a boost converter.

We cover this in the chapter on [regulators](@regolatori-di-tensione).

## Measuring the charge

The cell's voltage tells you, roughly, how much charge is left.
It is read with a [divider](@partitore-di-tensione) and an analog input.

```cpp
const int BATTERY_PIN = 34;
const float RATIO = 2.0;   // divider with two equal 100 kΩ resistors

float batteryVoltage() {
  return analogReadMilliVolts(BATTERY_PIN) / 1000.0 * RATIO;
}

int percentage(float volts) {
  return constrain((volts - 3.0) / (4.2 - 3.0) * 100, 0, 100);   // linear estimate, rough
}
```

The 100 kΩ resistors limit the current wasted in the divider to about 20 µA.
With values that high a 100 nF capacitor on the analog input is a good idea.

Lithium's discharge curve is flat in the middle, so the estimate is not very accurate.
For a real measurement use a dedicated circuit such as the MAX17048.

## Batteries that do not recharge

For a sensor that draws very little, two alkaline AAs or a primary lithium cell can last years, with no charging circuit and no risk.

The **CR2032** holds about 220 mAh but gladly supplies only a few milliamps.
It is fine for a BLE sensor, not for an ESP32 with Wi-Fi.

Q: What does the capacity of a battery, in mAh, tell you?
- The maximum voltage
- The maximum current
+ How much charge it holds: the current it gives multiplied by the time
= A 2000 mAh battery gives 2000 mA for one hour, or 200 mA for ten.

## Exercises

E: How much energy does a 3000 mAh 18650 hold?
S: 3 Ah × 3.7 V = 11.1 Wh.

E: What voltage does a 3S pack have fully charged, and at what voltage should it be disconnected?
S: 12.6 V fully charged. Disconnect it around 9 V, that is 3.0 V per cell.

E: Should a 500 mAh LiPo be charged with a TP4056 set to 1 A?
S: No. 1 A is 2C for that cell. Reduce the charge current to 500 mA or less, by changing the module's programming resistor.

=== voltage-regulators | Voltage Regulators
A battery changes voltage as it discharges, a power supply is never exact.
Circuits, though, want a fixed, clean voltage.
The regulator is the component that provides it.

## Two families

| | Linear | Switching |
| --- | --- | --- |
| How it works | Turns the excess voltage into heat | Switches fast and stores energy in an inductor |
| Efficiency | Low, if the voltage difference is large | 85 – 95% |
| Noise | Very clean output | High-frequency ripple |
| Components | Two capacitors | Inductor, diode, capacitors |
| Can raise the voltage | No | Yes |

## The linear regulator

It behaves like a variable resistor that adjusts itself to keep the output fixed.
The excess voltage becomes heat.

```
P dissipated = (Vin − Vout) × I
```

The efficiency is simply the ratio of the two voltages.

```
η = Vout / Vin
```

From 12 V to 5 V the efficiency is 42%: more than half the energy is lost.

{{demo:regulator}}

## Dropout

A linear regulator needs its input to be higher than its output by a certain amount, the **dropout voltage**.

| Regulator | Output | Dropout | Current |
| --- | --- | --- | --- |
| 7805 | 5 V | 2 V | 1 A |
| AMS1117-3.3 | 3.3 V | 1.1 V | 1 A |
| MCP1700-3302 | 3.3 V | 0.18 V | 250 mA |
| HT7333 | 3.3 V | 0.09 V | 250 mA |
| AP2112K-3.3 | 3.3 V | 0.25 V | 600 mA |

Regulators with a low dropout are called **LDO**, *Low Dropout*.

The 7805 wants at least 7 V on its input.
An AMS1117-3.3 wants at least 4.4 V: with a lithium cell, which drops below 4 V almost at once, it soon stops regulating.

## The capacitors

Every regulator wants a capacitor on its input and one on its output, close to its pins.
The values are in the datasheet, and they are not a suggestion: without them, many regulators oscillate.

## Heat

A regulator in a TO-220 package with no heatsink sheds about 1-1.5 W.
Small surface-mount packages far less.

When it overheats, the regulator goes into thermal protection and switches the output off.
The circuit resets, the regulator cools, and the cycle starts again.

## The buck converter

A **buck**, or step-down, lowers the voltage.

An electronic switch connects and disconnects the input hundreds of thousands of times a second.
An inductor and a capacitor smooth the result.
Adjusting the duty cycle adjusts the output voltage.

Since the switch is always fully on or fully off, almost nothing is lost as heat.
Power is conserved, so lowering the voltage **raises the available current**.

```
I input ≈ I output × Vout / (Vin × η)
```

To get 5 V and 1 A from 12 V about 0.46 A on the input is enough.

Common modules: **MP1584** and **LM2596**, adjustable with a trimmer.

## The boost converter

A **boost**, or step-up, raises the voltage.
It takes the 3.7 V of a lithium cell to the 5 V of a USB port.

Here it is the input current that goes up: for 5 V and 1 A on the output, the cell must supply about 1.6 A.

Common module: **MT3608**.

## The buck-boost

A lithium cell goes from 4.2 to 3.0 V: first above and then below 3.3 V.
A **buck-boost** holds 3.3 V over the whole range, and uses the battery to the very end.

## Which to use

| Situation | Choice |
| --- | --- |
| From 5 V to 3.3 V, little current | LDO |
| From 12 V or more to 5 V or 3.3 V | Buck |
| From a lithium cell to 3.3 V, low power | LDO with low dropout and minimal quiescent current |
| From a lithium cell to 5 V | Boost |
| Sensitive analog circuits | Buck followed by an LDO |

## Quiescent current

Even with the load off, a regulator consumes something.
That is the **quiescent current**.

| Regulator | Quiescent current |
| --- | --- |
| AMS1117 | about 5 mA |
| AP2112K | 55 µA |
| MCP1700 | 1.6 µA |
| HT7333 | 4 µA |

In a battery project in deep sleep, the 5 mA of an AMS1117 is five hundred times the consumption of the sleeping ESP32.
That is why ordinary DevKits do not last long on a battery.

## Protections

A good power input has three defences.

- **Against reverse polarity**: a Schottky diode in series, or better a P-channel MOSFET, which wastes no voltage.
- **Against overcurrent**: a fuse, possibly a resettable one.
- **Against voltage spikes**: a TVS diode, which clips them.

Q: Where does the extra voltage go in a linear regulator?
+ Into heat
- Back to the battery
- Into the output capacitor
= It dissipates the voltage difference multiplied by the current: with big steps a switching regulator is better.

## Exercises

E: A 7805 powered from 12 V supplies 500 mA. How much power does it dissipate?
S: (12 − 5) × 0.5 = 3.5 W. It needs a good heatsink, or better a buck converter.

E: A 90% efficient buck supplies 3.3 V and 1 A from 12 V. How much current does it draw?
S: Output power is 3.3 W, input power 3.3 / 0.9 ≈ 3.67 W. The current is 3.67 / 12 ≈ 0.31 A.

E: Why is an AMS1117-3.3 not suitable for powering an ESP32 from a lithium cell?
S: Its dropout is about 1.1 V: it needs 4.4 V on its input, more than the cell can give. It also draws about 5 mA even at rest.

=== battery-life | Battery Life
How long does the battery last?
It is the question that decides whether a project is usable.
The answer can be calculated, and it can nearly always be improved a great deal.

## The basic calculation

```
battery life (hours) = capacity (mAh) / average current (mA)
```

A circuit drawing 80 mA from a 2000 mAh battery lasts 25 hours in theory.

In practice about 80% of the capacity counts as usable: batteries deliver less at high currents and in the cold, and it is unwise to run them right down.

## Average current

Few circuits always consume the same.
What counts is the average, weighted by the time spent in each state.

```
I average = (I1 × t1 + I2 × t2 + ...) / (t1 + t2 + ...)
```

A weather station that wakes every ten minutes.

| Phase | Current | Duration |
| --- | --- | --- |
| Reading the sensor | 40 mA | 1 s |
| Wi-Fi and sending | 150 mA | 4 s |
| Deep sleep | 0.02 mA | 595 s |

```
I average = (40 × 1 + 150 × 4 + 0.02 × 595) / 600 ≈ 1.09 mA
```

With a 2000 mAh cell, and 80% usable, that is about 1470 hours: two months.
Always on, the same board would last less than a day.

{{demo:battery}}

## Where to look

The table shows something important.
The four seconds of Wi-Fi account for 600 mA·s out of 652: more than 90% of the total.

Cutting the sleep current from 20 to 10 µA would change almost nothing.
Halving the connection time would nearly double the battery life.

First measure where the energy goes, then optimize that item.

## Measuring consumption

**With a multimeter**, in series with the supply.
Fine for steady currents, but it does not follow brief peaks and its internal resistance can make the board restart.

**With a USB tester**, for USB-powered devices: it shows current and accumulated charge.

**With a dedicated instrument**, such as the Nordic Power Profiler Kit: it measures from nanoamps to an amp and draws the graph over time.
For anyone serious about battery projects it is the right purchase.

## Reducing awake consumption

- **Stay awake less.** This is the strongest lever.
- **Fixed IP address** instead of DHCP.
- **Read sensors with the radio off**, and turn Wi-Fi on only to transmit.
- **Lower the CPU frequency** when you do not need all the power.

```cpp
setCpuFrequencyMhz(80);   // on ESP32: from 240 down to 80 MHz
```

- **Transmit in batches**: ten measurements in one connection instead of ten connections.
- **Pick a light protocol**: ESP-NOW and BLE connect in milliseconds.

## Reducing sleep consumption

Over long periods, the sleep current decides.

- **The regulator.** One with a quiescent current of a few microamps.
- **The power LED.** By itself it draws 1-2 mA: desolder it.
- **The USB converter.** On DevKits it stays powered. Boards designed for batteries switch it off.
- **The sensors.** Many have a sleep mode. Otherwise power them from a pin, which switches them off when not needed.

```cpp
const int SENSOR_POWER = 25;

pinMode(SENSOR_POWER, OUTPUT);
digitalWrite(SENSOR_POWER, HIGH);   // turns the sensor on
delay(50);                          // gives it time to start up
// ... reading ...
digitalWrite(SENSOR_POWER, LOW);   // turns it off
```

- **Dividers.** A 10 kΩ + 10 kΩ divider on the battery wastes 200 µA forever. With 1 MΩ + 1 MΩ, 2 µA.
- **Pull-ups.** A 10 kΩ resistor to a pin held low consumes 330 µA.

## Choosing the hardware

With ordinary DevKits it is hard to get below a few milliamps in sleep.

For battery projects there are boards designed for the purpose, with efficient regulators and a built-in charging circuit: for example DFRobot's FireBeetle or Seeed Studio's XIAO.
In deep sleep they draw from 10 to 50 µA.

## Self-discharge

Even a battery powering nothing runs down.
Lithium cells lose 2-3% a month, traditional NiMH far more.

Below 10 µA of average consumption, it is the battery's self-discharge that decides the battery life, not the circuit.

## The solar panel

A small panel can make a project self-sufficient.

```
daily energy ≈ panel power × equivalent sun hours × 0.7
```

In Italy the equivalent sun hours range from about 1.5 in winter to 5 or more in summer.

A 1 W panel in winter produces about 1 Wh a day.
The weather station in the example uses 1.09 mA × 3.7 V × 24 h ≈ 0.1 Wh a day: the panel is more than enough.

Between panel and battery you need a suitable charger.
The CN3791 module also tracks the panel's maximum power point.

## A method

1. List the circuit's states and measure the current of each.
2. Compute the average current.
3. Find the item that weighs most.
4. Reduce that.
5. Repeat.

Q: What extends battery life most in a sensor that measures every ten minutes?
- Using a smaller LED
+ Sleeping between one measurement and the next
- Shortening the wires
= What counts is the average current: a few seconds awake and the rest in deep sleep cut it by hundreds of times.

## Exercises

E: A device draws 60 mA for 2 seconds every minute and 0.1 mA the rest of the time. What is the average current?
S: (60 × 2 + 0.1 × 58) / 60 ≈ 2.1 mA.

E: With that current, how long does a 1200 mAh battery last, taking 80% of the capacity?
S: 960 mAh / 2.1 mA ≈ 457 hours, about 19 days.

E: In the same device, is it better to halve the sleep consumption or halve the awake time?
S: Halve the awake time. The active phase weighs 120 mA·s out of 125.8: halving it brings the average down to about 1.1 mA. Halving the sleep consumption saves only 0.05 mA.
