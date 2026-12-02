# Getting Started
> What you will learn, what you need on your desk and how to stay safe.

=== introduction | Introduction
Electronics is the art of making electric current do what you want.
Lighting an LED, reading a temperature, spinning a motor, sending data over Wi-Fi: underneath there is always the same handful of ideas.

This site walks through all of them, one at a time, starting from zero.
You do not need to have studied electrical engineering and you do not need to know how to program.
You only need the wish to build something and to understand why it works.

## How it is organized

The path is split into parts that build on each other.

| Part | What you learn |
| --- | --- |
| Fundamentals | Voltage, current, resistance, power and the laws that tie them together |
| Passive components | Resistors, capacitors, inductors and the first filters |
| Semiconductors | Diodes, LEDs, transistors, MOSFETs and op-amps |
| In the lab | Breadboard, multimeter, soldering iron, schematics, datasheets and oscilloscope |
| Digital electronics | Bits, logic levels, gates, ADC and PWM |
| Arduino | The first microcontroller: inputs, outputs, serial, time and interrupts |
| ESP32 | The next step: more power, Wi-Fi, Bluetooth and low consumption |
| Communication | UART, I2C and SPI, the three buses that connect almost everything |
| Sensors and actuators | Measuring the world and acting on it |
| Displays and interfaces | Drawing on a display, reading a touch panel, building a menu |
| Sound, memory and radio | Buzzers and audio, saving data, talking wirelessly without Wi-Fi |
| Robotics | Wheels, PID, odometry, behaviours and robot arms |
| Power | Batteries, regulators and battery life |
| In practice | From prototype to printed circuit board, debugging and a complete project |

{{fig:roadmap}}

## Theory or practice?

Both, always together.
A formula with no circuit in front of you is forgotten in a week.
A circuit copied without understanding the formula stops working at the first change.

That is why every chapter follows the same pattern: the idea, the formula, an example with real numbers and, where it makes sense, an interactive demo to play with.

## How to use the demos

The demos are the dark boxes with sliders.
They run in your browser and cannot break anything.
Move a control, watch what changes and try to predict the result before moving it again.
It is the fastest way to build intuition.

Here is one: it is Ohm's law, the first thing you learn.

{{demo:ohm}}

## The simulator, the questions, the drawings

Where there is a sketch for Arduino, there is almost always a simulator too: a board with the parts already connected, which runs that code in the browser.
Press Run, see what happens, then change a number and try again.
The code can be edited freely: if you make a mistake, the simulator tells you on which line and why.
On the [simulator](@simulator) page you can also choose the parts yourself and write a program from scratch.

Along the chapters you will also find quick questions.
They give no mark: they are there to tell you whether the idea you just read has landed.
The exercises at the end ask for a little more work, and have a hidden solution: always try to answer before opening it.

## What you will be able to do

You will be able to read a schematic and a datasheet.
You will be able to choose the value of a resistor, a capacitor or a transistor without guessing.
You will be able to connect a sensor to an Arduino or an ESP32, read it, and drive a real load.
And you will know where to look when the circuit does not work, which is the skill you need most often.

The next chapter is the shopping list: [what you need](@attrezzatura).

Q: What is the best way to use an interactive demo?
- Look at it without touching anything
+ Change one value at a time and watch what happens
- Move all the controls together
= By changing one thing at a time you see which effect it produces.

=== equipment | Equipment
You need very little to start, and almost all of it comes in a twenty or thirty euro kit.
This is the list in order of importance.

## The essentials

| Item | What it is for |
| --- | --- |
| 830-point breadboard | Building circuits without soldering |
| Jumper wires (male-male and male-female) | Connecting parts to each other and to the board |
| Arduino Uno or compatible | The first microcontroller, sturdy and 5 V |
| USB cable for the board | Powering and programming it |
| Assortment of ¼ W resistors | From 10 Ω to 1 MΩ, you will use them in every circuit |
| LEDs in several colours | The simplest way to see what is happening |
| Push buttons and a 10 kΩ potentiometer | The first inputs |
| Digital multimeter | Measuring voltage, current, resistance and continuity |

The multimeter is the most important purchase after the board.
A fifteen euro one is fine for everything you will do at low voltage.

## The next step

Once the first circuits work, these items widen what you can do a great deal.

| Item | What it is for |
| --- | --- |
| ESP32 board (DevKit) | Wi-Fi, Bluetooth and more computing power |
| Ceramic and electrolytic capacitors | Filtering the supply, timing |
| Transistors (2N2222, BC547) and logic-level MOSFETs (IRLZ44N) | Driving loads bigger than an LED |
| 1N4007 and 1N4148 diodes | Protecting and rectifying |
| A few sensors (DHT22, BME280, HC-SR04, photoresistor) | Measuring temperature, pressure, distance, light |
| An SG90 servo and a small DC motor | The first actuators |
| 0.96" I2C OLED display | Showing data without a computer |

## For soldering

Sooner or later a circuit has to leave the breadboard.

- A temperature-controlled soldering iron, 40-60 W.
- 0.7 or 0.8 mm solder with a flux core.
- A brass wool pad for cleaning the tip.
- A solder sucker or desoldering braid for fixing mistakes.
- Flush cutters, long-nose pliers and a wire stripper.

How to use them is covered in the chapter on [soldering](@saldatura).

## What you do not need yet

An oscilloscope is a wonderful instrument, but you do not need one at the beginning.
The same goes for a bench power supply: the board's USB port is enough for the first projects.
Buy them when you notice you are missing them, not before.

!!! note "Kit or loose parts?"
    A "starter" kit for Arduino contains almost everything in the first table plus a few sensors.
    It is the cheapest way to begin.
    Loose parts make sense later, when you already know what you need.

## What you need, depending on what you want to do

There is no need to buy everything at once.
Choose a goal and see what you really need.

{{demo:toolkit}}

Q: Which instrument is worth having from day one?
+ The multimeter
- The oscilloscope
- The 3D printer
= With a multimeter you check voltages, resistances and connections: it is the instrument you will use most.

=== safety | Safety
Low-voltage electronics is a safe hobby.
At 5 V or 12 V you can touch any point of the circuit and feel nothing.
There are a few things that really do hurt, though, and it is better to know them first.

## Mains voltage

The 230 V of a wall socket can kill.
That is not a figure of speech.

Until you have a lot of experience, keep one simple rule: your circuits are powered from USB, from batteries or from a ready-made, certified power supply.
Everything on the 230 V side stays closed in its box.

If a project must switch a mains load, use a relay module or a ready-made smart plug, and enclose everything in an insulated case.
We come back to this in the chapter on [relays and loads](@rele-e-carichi).

What hurts is not the voltage in itself, but the current that crosses the body.
Skin has a high resistance, and Ohm's law does the rest.

{{demo:shock}}

With 12 V and dry skin the current is so small that you do not feel it.
With 230 V and wet hands it goes far beyond the dangerous threshold.
That is why everything in this course works at low voltage.

## Lithium batteries

LiPo cells and 18650s hold a lot of energy in a small space.
A short circuit, a wrong charge or a puncture can make them swell and catch fire.

- Charge them only with a charger made for lithium.
- Do not discharge them below 3 V per cell.
- Do not leave them charging with nobody at home.
- A swollen cell is finished: take it to a recycling centre.

The details are in the chapter on [batteries](@batterie).

## Large capacitors

An electrolytic capacitor stays charged after the power is removed.
The small ones in a 5 V circuit are harmless.
Those in a power supply, a camera flash or a microwave oven are not.
Do not open mains-powered appliances unless you know how to discharge them.

An electrolytic fitted backwards can also burst.
Always check the polarity: the stripe on the body marks the negative lead.

## The soldering iron

The tip works at over 300 °C.

- Always rest it on its stand, never on the desk.
- Work in a ventilated room: flux fumes are irritating.
- Wear safety glasses when clipping leads, which fly off.
- Wash your hands after handling solder, especially leaded solder.

## Protecting the parts

Here the one at risk is not you, but the circuit.

- **Check twice before applying power.** Swapped supply and ground are the number one cause of burnt parts.
- **Disconnect the power before changing the wiring.**
- **Respect the voltages.** An ESP32 runs at 3.3 V: 5 V on one of its pins can damage it.
- **Mind static electricity.** MOSFETs and integrated circuits dislike it: touching a grounded metal object before handling them is enough.

!!! warning "If something gets hot or smells"
    Disconnect the power at once.
    A part that burns your finger is dissipating more power than it was made for, and it is telling you there is a mistake in the circuit.

That is the end of the warnings.
From the next chapter we start with [voltage, current and resistance](@tensione-corrente-resistenza).

Q: Why can you touch a 5 V circuit and not a 230 V socket?
- Because direct current never hurts
- Because 5 V circuits are always insulated
+ Because at 5 V the current that can cross the body is tiny
= It is the current that hurts, and skin limits it: with a few volts too little flows to be felt.

