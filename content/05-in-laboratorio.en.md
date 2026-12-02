# In the Lab
> The tools of the trade: breadboard, multimeter, soldering iron, schematics, datasheets and oscilloscope.

=== breadboard | Breadboard
A breadboard is a board full of holes where you push in components to connect them without soldering.
It is where nearly every circuit is born.
Using it well means knowing which holes are connected to each other.

## How it is wired inside

Under the plastic there are metal strips.

**The central rows.** Each short row of five holes is connected together.
Rows are independent of one another.

**The centre channel.** The groove in the middle separates the two halves: the five holes on the left are not connected to the five on the right.
It is as wide as an integrated circuit, which straddles the channel with one row of pins on each side.

**The power rails.** The long lines along the edges, marked red and blue, are connected along their whole length.
They distribute supply and ground.

!!! warning "Split rails"
    On many 830-point breadboards the power rails are split in the middle.
    If the printed red line breaks at the centre, so does the connection.
    You need two jumpers to join the halves.

Look inside: the demo makes the plastic see-through and lights up the strip each hole belongs to.

{{demo:breadboard3d}}

{{fig:breadboardmap}}

## The first build

An LED with its resistor.

1. Connect the board's 5 V to the red rail and GND to the blue rail.
2. Insert the resistor between the red rail and a free row.
3. Insert the LED's anode, the long lead, in the same row as the resistor.
4. Insert the cathode in another row.
5. Connect that row to the blue rail with a jumper.

Two leads in the same row are connected.
Two leads in different rows are not, until you join them.

{{fig:polarity}}

## Rules for staying sane

**One colour, one meaning.** Red for positive, black or blue for ground, other colours for signals.
When the circuit grows it is the only thing that saves you.

**Short, flat wires.** A nest of long wires is hard to check and picks up noise.

**Do not short components.** If you push both leads of a resistor into the same row, the current flows through the strip and the resistor might as well not be there.

**Power off while you build.**

## The limits

A breadboard is made for prototypes.

- The contacts handle about one amp at most.
- Each row adds a few picofarads of capacitance: circuits above a few megahertz behave oddly.
- Contacts loosen with use, and an uncertain contact is the hardest fault to find.
- One knock is enough to pull a wire out.

When the circuit works and must last, it is time to move to something soldered.
We cover that in [from prototype to PCB](@dal-prototipo-al-pcb).

## If it does not work

Nine times out of ten it is one of these.

1. A wire is in the row next to the right one.
2. The two halves of the power rail are not joined.
3. A polarized component is backwards.
4. The grounds of two boards are not connected.
5. A lead did not go properly into its hole.

With the [multimeter](@multimetro) in continuity mode you find them all in minutes.

Q: How are the five holes of a column connected?
+ To each other
- To the whole horizontal row
- They are not connected
= Every column of five is a single electrical point; the two halves are separated by the centre channel.

=== multimeter | Multimeter
The multimeter is the electronics hobbyist's eyes.
Current is invisible, and without an instrument you are only guessing.
Learning to use it well is the best investment of time you can make.

## How it is built

A rotary selector, a display and two probes.
The **black** probe always goes in the **COM** socket.
The **red** one goes in the **VΩ** socket for nearly all measurements.

For current there is a separate socket, often two: one for milliamps and one for currents up to 10 A.

## Measuring voltage

This is the measurement you will make most often.

1. Selector on **V⎓**, DC voltage.
2. Black probe on the circuit's ground.
3. Red probe on the point to measure.

Voltage is measured **in parallel**: you touch the probes to the two points without changing the circuit.

If the multimeter is not auto-ranging, pick the range just above the value you expect: for 5 V, the 20 V range.
A minus sign on the display only means the probes are swapped.

## Measuring continuity

Selector on the buzzer symbol.
If there is a connection between the two probes, the meter beeps.

It is used to check a wire, a solder joint, a track, or to find out which breadboard holes are joined.
Always do it with the circuit **off**.

## Measuring resistance

Selector on **Ω**.
The component must be measured out of circuit, or at least with one lead free.
Otherwise you also measure everything in parallel with it.

Do not touch both probes with your fingers: on high values your body's resistance skews the reading.

## Measuring current

This is the most delicate measurement, because the multimeter goes **in series**.

1. Switch the circuit off.
2. Move the red probe to the **mA** or **A** socket.
3. Selector on the current range.
4. Break the circuit at one point and close it through the multimeter.
5. Switch back on.

The current must flow through the instrument.

!!! warning "The mistake that blows the fuse"
    In current mode the multimeter is almost a short circuit.
    If you leave the red probe in the amps socket and then try to measure a voltage, you short the supply.
    After every current measurement, put the probe straight back in the VΩ socket.

{{fig:multimeter}}

## Where the probes go

The mistakes with a multimeter are almost always the same: the dial on the wrong quantity, or the probes in the wrong place.
Here you can make all of them without burning anything.

{{demo:multimeter}}

Measure the voltage across R1 and then across R2: added together they give the voltage of the battery.
Then switch to current and leave the probes across the battery.
It is the most dangerous mistake: when measuring current the multimeter behaves like a wire, and placed like this it makes a short circuit.
Finally disconnect the battery and try continuity on a wire: it is the measurement you will use most often.

## The diode test

Selector on the diode symbol.
The meter shows the forward voltage drop: about 0.6 V for a silicon diode.
With the probes swapped it must show open circuit.

It also works for finding an LED's polarity, which often glows dimly during the test.

## What to measure when a circuit fails

An order that works.

1. **The supply.** Is there really voltage between Vcc and GND, and is it the right value?
2. **The supply at the component.** Does it reach the IC's pins too?
3. **The signals.** Is the pin that should be high actually high?
4. **Continuity**, with the circuit off, of the suspect connections.

Almost every fault is found before reaching step four.

Q: How do you connect the multimeter to measure a current?
- In parallel, as for voltage
+ In series, opening the circuit
- With one probe only
= The current has to pass through the instrument.

## Exercises

E: You measure a 10 kΩ resistor in circuit and read 3.2 kΩ. Is it faulty?
S: Probably not. You are also measuring the other components connected in parallel. Measure it with at least one lead disconnected.

E: You want to know how much current your board draws. Where does the multimeter go?
S: In series with the supply: disconnect the positive wire and route it through the meter, with the red probe in the milliamp socket.

E: In continuity mode the meter beeps between two neighbouring breadboard rows that should not be connected. What can it be?
S: A component or jumper joining them, the leads of two components touching, or a very low-value resistor between the two.

=== soldering | Soldering
Soldering means joining two metals with a third, solder, which melts at a low temperature.
A good joint is an electrical and mechanical connection that lasts decades.
You can learn it in an afternoon.

## What you need

- A temperature-controlled **soldering iron**.
- **Solder** with a flux core, 0.7 or 0.8 mm.
- **Brass wool** for cleaning the tip.
- A **stand** for the iron.
- **Flush cutters** for trimming leads.
- **Desoldering braid** or a solder sucker for mistakes.

Leaded solder melts at a lower temperature and is easier to use.
Lead-free is less toxic and needs about 30 °C more.

| Solder | Tip temperature |
| --- | --- |
| Leaded (60/40) | 320 – 350 °C |
| Lead-free | 350 – 380 °C |

## Flux

Metal exposed to air becomes coated in oxide, and solder does not stick to oxide.
Flux dissolves it while you solder.
It is already inside the solder wire, and it is what makes the smoke.

That is why solder is fed to the joint, not carried on the tip: on the tip the flux burns off before it can do its job.

## The technique

There is one principle: **heat the joint, not the solder**.

1. Clean the tip and wet it with a film of solder.
2. Place the tip so it touches the pad and the lead together.
3. Wait a second or two.
4. Bring the solder to the joint, on the side opposite the tip. It should melt on the hot metal.
5. Remove the solder.
6. Remove the iron.
7. Do not move anything for a couple of seconds.

Three or four seconds in all.

Temperature and time go together: try changing them and see how the joint turns out.

{{demo:solder}}

With too little temperature or too little time the solder does not stick.
With too much heat the board gets damaged.
In between there is a comfortable zone, and that is where you have to learn to stay.

## Recognizing a good joint

A good joint is shiny, smooth and shaped like a small cone climbing the lead.

| Appearance | Problem | Remedy |
| --- | --- | --- |
| A ball that does not wet the pad | Pad not heated | Reheat touching pad and lead together |
| Dull and grainy | Cold joint, or moved while cooling | Reheat with a little fresh solder |
| Bridge between two pads | Too much solder | Remove it with braid |
| Lifted pad | Too much heat, for too long | Less time, a cleaner tip |

The cold joint is the most treacherous: it looks fine, but makes contact intermittently.

{{fig:solderjoints}}

## Assembly order

Solder the lowest components first and the tallest last.
Resistors and diodes, then sockets and ceramic capacitors, then electrolytics and connectors.
That way, with the board turned over, the parts rest on the desk and do not fall out.

## Soldering headers

Boards and modules often arrive with loose pins.
Push the headers into a breadboard, rest the module on top and solder there: they come out perfectly straight.

## Desoldering

To remove a component you heat the joint and take the solder away.

- With **braid**: lay it on the joint and press the iron onto it. The copper soaks up the solder.
- With a **solder sucker**: melt the joint and suck up the liquid solder.

Adding a little fresh solder before desoldering helps: it brings new flux and transfers heat better.

## Looking after the tip

An oxidized tip does not transfer heat.
Clean it often on the brass wool and always leave it covered with a film of solder, especially before switching the iron off.

## Surface-mount components

SMD parts can be hand-soldered too, at least the larger ones.
Put a little solder on one pad, position the part with tweezers while keeping the solder molten, then solder the other side.
For small ones you need gel flux and, later on, a hot-air station.

Q: Where do you feed the solder while soldering?
- Onto the tip of the iron
- Onto the body of the part
+ Onto the pad and the lead, already heated
= The solder has to melt on the hot metal: only then does it wet it.

=== schematics-and-datasheets | Schematics and Datasheets
A schematic is the language circuits are written in.
A datasheet is a component's instruction manual.
Being able to read them frees you from tutorials.

## What a schematic is

A schematic shows **how the components are connected**, not where they physically sit.
The position of the symbols on the page is chosen for clarity, and has nothing to do with the layout on the board.

## The main symbols

| Component | Symbol | Designator |
| --- | --- | --- |
| Resistor | A rectangle (European style) or a zigzag line (American style) | R |
| Capacitor | Two parallel bars; a + on the positive side if polarized | C |
| Inductor | A row of arcs | L |
| Diode | A triangle pointing at a bar | D |
| LED | A diode with two small arrows leaving it | D or LED |
| NPN transistor | A circle with three leads and an arrow leaving the emitter | Q |
| Integrated circuit | A rectangle with numbered pins | U or IC |
| Push button | Two contacts with a raised bridge | SW |
| Ground | Three horizontal bars getting shorter | GND |

Each component has a designator with a number, such as R1 or C3, and a value.

Symbols are learnt like letters: by seeing them many times.
This game shows you one at a time.

{{demo:symbols}}

## The conventions

**Wires.** A line is a connection.
Two crossing lines are connected only if there is a dot at the crossing.

**Labels.** Two points with the same name are connected, even with no line between them on the page.
All `GND` symbols are the same node, and so are all `VCC` or `3V3`.

**Reading direction.** Usually inputs are on the left, outputs on the right, supply at the top and ground at the bottom.

## Reading a schematic

You do not read it all at once.

1. Find the supply: where it comes in and what voltages it is turned into.
2. Find the main component, usually the microcontroller.
3. Follow one signal at a time, from the pin to wherever it goes.
4. Recognize the blocks you already know: a divider, a resistor with an LED, a transistor with its load.

After a while you will see that almost every schematic is made of a few repeating blocks.

## What a datasheet is

It is the document in which the manufacturer describes a component.
You find it by searching for the part number followed by "datasheet".

It can be two pages long or two hundred, but the structure is always similar.

## The parts that matter

**The first page.** It sums up what the component does and its main features.
It is often enough to tell whether it suits you.

**Pinout.** The drawing that says what each pin does.
It is the page you will consult most.

**Absolute Maximum Ratings.** The values beyond which the component is damaged.
They are limits never to be reached, not operating conditions.

**Recommended Operating Conditions.** The values within which the component works as promised.
This is where you must stay.

**Electrical Characteristics.** The tables with minimum, typical and maximum values of the parameters.
When designing, use the worst case and not the typical value.

**Typical Application.** An example schematic from the manufacturer.
It is almost always the best starting point.

## An example: the AMS1117-3.3 regulator

| Item | Value | What it means for you |
| --- | --- | --- |
| Output voltage | 3.3 V | What comes out |
| Maximum input voltage | 15 V | Never exceed it |
| Dropout voltage | 1.1 V typical at 800 mA | The input needs at least 4.4 V |
| Output current | 1 A | The maximum current, if it can shed the heat |

The typical application circuit asks for a capacitor on the input and one on the output.
Without the output one, this regulator oscillates: that is written in the datasheet, and nowhere else.

!!! note "The most common abbreviations"
    `Vcc` and `Vdd` are the positive supply, `GND` and `Vss` ground.
    `Typ`, `Min` and `Max` are typical, minimum and maximum values.
    `NC` means not connected.
    A bar over a pin name, or an `n` in front of it, means it is active low.

Q: In a datasheet, what are the Absolute Maximum Ratings?
+ The limits beyond which the part breaks
- The values recommended for normal use
- The dimensions of the package
= They are not values to work at: you have to stay well away from them.

## Exercises

E: On a schematic two wires cross with no dot. Are they connected?
S: No. Without the dot the two wires simply pass over each other.

E: A datasheet gives an absolute maximum of 6 V and a recommended range of 2.7-5.5 V. Can you power the part at 5.8 V?
S: You should not. Below 6 V it does not break at once, but outside the recommended range the manufacturer no longer guarantees operation or lifetime.

E: A 5 V regulator has a 2 V dropout. Does it work with a 6 V battery?
S: No. It needs at least 7 V on the input to regulate to 5 V.

=== oscilloscope | Oscilloscope
A multimeter gives you a number.
An oscilloscope shows you how a voltage changes in time.
When a signal moves too fast for a multimeter, it is the instrument you need.

## What it shows

The screen is a graph.
The horizontal axis is **time**, the vertical one **voltage**.

A pin steady at 5 V is a horizontal line.
A blinking pin is a square wave.
A PWM signal looks exactly like the demo in the [PWM](@pwm) chapter.

## The basic controls

**Volts per division.** The vertical scale: how many volts each square is worth.

**Time per division.** The horizontal scale: how much time each square is worth.
To see a 1 kHz signal, which has a 1 ms period, about 0.2 ms per division works well.

**Trigger.** This is the control that confuses people most, and the most important one.

## The trigger

A periodic signal runs without pause.
If the instrument drew it at random, you would see only a jittering picture.

The trigger tells the oscilloscope **when to start drawing**: every time the signal crosses a certain voltage, rising or falling.
Each sweep then overlays the previous one and the picture stands still.

If the trace dances, the trigger level is outside the signal: move it to the middle of the wave.

## Reading the screen

The screen of an oscilloscope is read by counting the squares, which are called divisions.
Horizontally each division is worth a certain time, vertically a certain number of volts.
To measure a period you count how many divisions it takes up and multiply by the time per division.
For the amplitude you do the same vertically, with the volts per division.

{{demo:scope}}

Try a 50 Hz signal: to see two or three periods you need 5 or 10 ms per division.
Then switch the trigger off.
The wave is the same, but every sweep starts from a different point and the picture will not stay still.
That is exactly what the trigger is for: starting the drawing from the same point of the wave every time.

## The modes

- **Auto**: always draws, even with no trigger. The normal mode.
- **Normal**: draws only when the trigger fires.
- **Single**: captures one event and stops. For things that happen once, such as a button bouncing.

## The probe

The probe has a tip and a ground clip.
The clip always goes to the circuit's ground.

Almost every probe has a **×1 / ×10** switch.
At ×10 the signal is divided by ten, but the probe disturbs the circuit far less.
×10 is used nearly always, remembering to set the same value on the instrument.

!!! warning "The ground clip is earthed"
    On bench oscilloscopes the ground clip is connected to the mains earth.
    Clipping it to a point that is not the circuit's ground can create a short circuit.
    Never measure mains voltage directly.

## What you measure

- **Amplitude**: peak and peak-to-peak voltage.
- **Period and frequency**.
- **Duty cycle**: the percentage of time a square wave is high.
- **Rise and fall times**: how long an edge takes to change level.
- **Disturbances**: spikes, ringing and noise that a multimeter does not see.

Digital instruments work these out by themselves.

## Bandwidth

Every oscilloscope has a maximum frequency, its bandwidth.
To see a square wave properly, the bandwidth must be at least five times its frequency.

For Arduino and ESP32, a 50-100 MHz instrument is enough for nearly everything.

## The logic analyser

For digital signals there is a much cheaper alternative.
A USB logic analyser costing a few euros records eight channels, but only tells high from low.

Its strength is decoding: with the right software it shows directly the bytes travelling on a [UART](@uart), [I2C](@i2c) or [SPI](@spi) line.
For people working with microcontrollers, it is often needed before the oscilloscope.

| | Oscilloscope | Logic analyser |
| --- | --- | --- |
| Shows | The real shape of the signal | Only high and low levels |
| Channels | 2 or 4 | 8 or more |
| Protocol decoding | Only on better models | Always |
| Used for | Analog signals, noise, supplies | Digital buses, timing |

Q: What is the trigger for?
- To increase the brightness of the screen
+ To hold the picture still, by starting every sweep from the same point of the wave
- To measure current
= Without the trigger the wave drifts across the screen.

## Exercises

E: A square wave spans 4 horizontal divisions per cycle, with the timebase at 50 µs per division. What is the frequency?
S: The period is 4 × 50 µs = 200 µs, so the frequency is 1 / 0.0002 = 5 kHz.

E: The trace scrolls and will not stand still. What do you check first?
S: The trigger level: it must lie inside the signal's swing, and the trigger channel must be the one you are measuring on.

E: You need to find out why an I2C sensor does not answer. Which instrument fits best?
S: A logic analyser: it decodes addresses and data, and shows at once whether the sensor fails to acknowledge its address.
