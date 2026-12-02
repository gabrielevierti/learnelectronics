# Communication
> UART, I2C and SPI: the three buses a microcontroller uses to talk to sensors, displays and other boards.

=== uart | UART
The UART is the simplest way to make two devices talk: one wire to transmit, one to receive.
It is the "serial" you already used with `Serial.print()`.
Here we look at what really happens on those wires.

## The connections

You need three wires.

| Device A | | Device B |
| --- | --- | --- |
| TX | → | RX |
| RX | ← | TX |
| GND | — | GND |

The data wires are **crossed**: what one transmits, the other receives.
It is the classic mistake: TX to TX does not work.

## Asynchronous

UART stands for *Universal Asynchronous Receiver-Transmitter*.
Asynchronous means there is no clock wire marking time.

The two devices must therefore have agreed on the speed beforehand: the **baud rate**, in bits per second.
If they do not match, the receiver reads the bits at the wrong moments and gets garbage.

## What a byte looks like on the wire

At rest the line is high.
Each byte travels in a small frame.

1. A **start bit**, low: it warns that a byte is coming.
2. **Eight data bits**, least significant first.
3. A **stop bit**, high: it returns the line to idle.

{{demo:uart}}

That is ten bits for every byte.
At 9600 baud 960 bytes pass per second, at 115200 about 11 500.

The most common configuration is written **8N1**: eight data bits, no parity, one stop bit.

## Voltage levels

The UART of microcontrollers works at the board's logic levels: 5 V or 3.3 V.
These are called **TTL** levels.

The **RS-232** standard of old computers uses the same format but voltages of ±12 V, with inverted logic.
Connecting it straight to a microcontroller destroys it: you need a converter such as the MAX3232.

**RS-485** uses two wires with a differential signal, reaches hundreds of metres and connects several devices.
It is the standard of industrial automation.

## More than one serial port

The Arduino Uno has a single hardware UART, already used by USB.
To connect a module you use `SoftwareSerial`, which emulates one on any two pins.

```cpp
#include <SoftwareSerial.h>

SoftwareSerial mod(10, 11);   // RX = 10, TX = 11

void setup() {
  Serial.begin(9600);   // to the computer
  mod.begin(9600);      // to the module
}

void loop() {
  if (mod.available()) Serial.write(mod.read());      // from the module to the computer
  if (Serial.available()) mod.write(Serial.read());   // from the computer to the module
}
```

It works well up to 9600 or 19200 baud.

The ESP32 has three hardware UARTs, movable to any pins.

```cpp
Serial2.begin(9600, SERIAL_8N1, 16, 17);   // RX = 16, TX = 17
```

## What connects over UART

- GPS modules, which send position as lines of text.
- GSM and LTE modules, controlled with text instructions called AT commands.
- Particulate and CO₂ sensors.
- Fingerprint readers and RFID modules.
- Another board.

## Reading a GPS

A GPS module transmits text sentences in NMEA format.

```
$GPGGA,123519.4528.512,N,00911.360,E,1.08.0.9.122.0,M,46.9,M,,*47
```

The `TinyGPS++` library interprets them.

```cpp
#include <TinyGPS++.h>

TinyGPSPlus gps;

void setup() {
  Serial.begin(115200);
  Serial2.begin(9600, SERIAL_8N1, 16, 17);
}

void loop() {
  while (Serial2.available()) gps.encode(Serial2.read());

  if (gps.location.isUpdated()) {
    Serial.print(gps.location.lat(), 6);
    Serial.print(", ");
    Serial.println(gps.location.lng(), 6);
  }
}
```

## The limits

- It connects **only two devices**.
- Both sides must know the speed in advance.
- There is no confirmation that the data arrived.
- The distance is a few metres at TTL levels.

When there are many devices, you need buses: [I2C](@i2c) and [SPI](@spi).

Q: How must TX and RX be connected between two devices?
+ Crossed: the TX of one to the RX of the other
- TX to TX and RX to RX
- All four together
= What one transmits, the other has to receive. And the ground must be shared.

## Exercises

E: You connected TX to TX and RX to RX and receive nothing. Why?
S: The data wires must be crossed: one device's TX goes to the other's RX.

E: At 115200 baud with 8N1 format, how long does it take to send 1000 bytes?
S: Each byte takes 10 bits, so 10 000 bits. 10 000 / 115 200 ≈ 87 ms.

E: A 3.3 V GPS module is connected to a 5 V Arduino Uno. Which of the two data wires needs care?
S: The Arduino's TX to the GPS's RX: it carries 5 V to a 3.3 V input and must be lowered with a divider. The GPS's 3.3 V TX is read correctly as high by the Arduino.

=== i2c | I2C
I2C connects many devices using just two wires.
It is the bus of most modern sensors and small displays.

## Two wires for everyone

| Line | Name | Function |
| --- | --- | --- |
| SDA | Serial Data | The data, in both directions |
| SCL | Serial Clock | The synchronizing signal |

All devices connect in parallel to the same two lines, plus supply and ground.

| Board | SDA | SCL |
| --- | --- | --- |
| Arduino Uno | A4 | A5 |
| ESP32 | 21 | 22 |

{{fig:i2cbus}}

## Controller and devices

On the bus there is a **controller**, the microcontroller, which decides when to talk and generates the clock.
The others are **devices** that answer only when called.

In older documentation you find them as master and slave.

## Addresses

Every device has a 7-bit **address**.
The controller starts each exchange by saying whom it wants to talk to, and only that device answers.

| Device | Typical address |
| --- | --- |
| SSD1306 OLED display | 0x3C |
| BME280 (temperature, humidity, pressure) | 0x76 or 0x77 |
| MPU6050 (accelerometer and gyroscope) | 0x68 |
| ADS1115 (16-bit ADC) | 0x48 |
| LCD with PCF8574 backpack | 0x27 or 0x3F |

Two devices with the same address on the same bus conflict.
Many have a jumper to select an alternative one.

## How an exchange goes

1. The controller generates the **start** condition.
2. It sends the address and a bit saying whether it wants to write or read.
3. The called device answers with an **ACK**, an acknowledge bit.
4. Data bytes follow, each acknowledged with an ACK.
5. The controller generates the **stop** condition.

If nobody answers the address, the controller gets a **NACK**: the device is absent, or the address is wrong.

Below is a complete exchange, drawn bit by bit.

{{demo:i2cframe}}

Change the address and look at the first byte: the seven bits of the address are shifted left, and the eighth says whether this is a write or a read.
Then untick “The device is there”.
Nobody holds SDA low on the ninth clock pulse, and the exchange ends there: this is how the controller learns that nobody is at that address.

## Pull-up resistors

On the I2C bus no device ever drives a line high.
They can only pull it to ground, or let go of it.

The high level comes from two [pull-up](@pull-up-e-pull-down) resistors, one on SDA and one on SCL.
Without them, the bus does not work.

The typical value is **4.7 kΩ**.
Nearly every breakout module already has them on board, so usually you do not need to add any.

!!! warning "What voltage the pull-ups go to"
    With an ESP32 the pull-ups must go to 3.3 V.
    A module powered at 5 V with pull-ups to 5 V puts that voltage on the ESP32's pins.
    Power the module at 3.3 V, if it accepts it, or use a level shifter.

## Finding devices

The first program to upload when you connect something new is the scanner.

```cpp
#include <Wire.h>

void setup() {
  Serial.begin(115200);
  Wire.begin();

  Serial.println("Scanning the I2C bus");
  for (byte address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {   // someone answered with an ACK
      Serial.print("Found at 0x");
      if (address < 16) Serial.print("0");
      Serial.println(address, HEX);
    }
  }
  Serial.println("Done");
}

void loop() {}
```

{{sim:i2c}}

If it finds nothing, the problem is in the wiring and not in your code.

## Reading a register

I2C sensors expose their data in **registers**, numbered memory cells.
To read, you first write the register number, then request the bytes.

```cpp
byte readRegister(byte device, byte reg) {
  Wire.beginTransmission(device);
  Wire.write(reg);               // which register I want
  Wire.endTransmission(false);   // does not release the bus
  Wire.requestFrom(device, (byte)1);
  return Wire.read();
}
```

In practice almost every sensor has a library that does this job.
Knowing what happens underneath helps when there is no library, or it does not work.

## Speed and distance

| Mode | Speed |
| --- | --- |
| Standard | 100 kHz |
| Fast | 400 kHz |

```cpp
Wire.setClock(400000);
```

I2C is designed for connections on the same board.
With wires longer than a few tens of centimetres errors begin: lower the speed or reduce the pull-up value.

## Several identical devices

If you need several sensors with the same address, use a **multiplexer** such as the TCA9548A.
It splits the bus into eight branches, and you choose which to talk to each time.

Q: How does the I2C controller choose which device to talk to?
- With a dedicated wire for each device
+ With the address, sent at the start of every exchange
- It always talks to all of them
= Everyone is on the two wires: only the one that recognises its own address answers.

## Exercises

E: The scanner finds no device. List three possible causes.
S: SDA and SCL swapped, the module's supply or ground missing, no pull-up resistors.

E: You want to connect two BME280 sensors to the same bus. How?
S: Set the alternative address on one of them with the jumper provided: one answers at 0x76 and the other at 0x77.

E: Why are pull-up resistors needed on the I2C bus?
S: Devices can only pull the lines to ground. The high level is supplied by the resistors: without them, the lines would never go back high.

=== spi | SPI
SPI is the fast bus.
It uses more wires than I2C, but moves data tens of times faster.
It is the bus of colour displays, SD cards and radio modules.

## Four wires

| Line | Name | Direction |
| --- | --- | --- |
| SCK | Serial Clock | From controller to devices |
| MOSI | Controller Out, Device In | From controller to devices |
| MISO | Controller In, Device Out | From devices to controller |
| CS | Chip Select | One per device |

On modules the names often change: MOSI may be called SDI, DIN or SDA, MISO may be SDO or DOUT, CS may be SS or CE.

| Board | MOSI | MISO | SCK | CS |
| --- | --- | --- | --- | --- |
| Arduino Uno | 11 | 12 | 13 | 10 |
| ESP32 | 23 | 19 | 18 | 5 |

{{fig:spibus}}

## How the device is selected

There are no addresses.
Each device has its own **CS** line, and listens only when it is low.

SCK, MOSI and MISO are shared by all.
Each extra device needs one extra pin.

## An exchange

1. The controller pulls the chosen device's CS low.
2. It generates the clock on SCK.
3. At each clock tick one bit goes out on MOSI and, at the same instant, one bit comes in on MISO.
4. At the end it brings CS back high.

Transmission and reception happen together: for every byte sent, one is received.

## The modes

Controller and device must agree on two details of the clock: its idle level and the edge on which data is read.
There are four combinations, numbered 0 to 3.
The most widespread is **mode 0**, and the device's datasheet says which to use.

The demo shows the exchange of one byte in the four modes.

{{demo:spi}}

Advance the clock one pulse at a time and watch the two registers at the bottom.
On every pulse the leftmost bit of the controller goes out on MOSI and into the device, while the one of the device makes the opposite trip on MISO.
After eight pulses the two bytes have swapped places.
Changing the mode changes only the resting level of the clock and the edge on which the bits are read.

## In code

```cpp
#include <SPI.h>

const int CS = 10;

void setup() {
  pinMode(CS, OUTPUT);
  digitalWrite(CS, HIGH);   // device not selected
  SPI.begin();
}

byte transferByte(byte data) {
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));   // 1 MHz, mode 0
  digitalWrite(CS, LOW);                                             // selects the device
  byte response = SPI.transfer(data);                                // sends one byte and receives one
  digitalWrite(CS, HIGH);                                            // releases it
  SPI.endTransaction();
  return response;
}

void loop() {}
```

As with I2C, a library usually takes care of everything.

## An SD card

```cpp
#include <SPI.h>
#include <SD.h>

const int CS = 10;

void setup() {
  Serial.begin(9600);

  if (!SD.begin(CS)) {
    Serial.println("SD card not found");
    return;
  }

  File file = SD.open("data.csv", FILE_WRITE);   // opens for appending
  if (file) {
    file.print(millis());
    file.print(",");
    file.println(analogRead(A0));
    file.close();   // without close the data may be lost
    Serial.println("Line written");
  }
}

void loop() {}
```

SD cards run at 3.3 V.
With a 5 V Arduino you need a module with a built-in level converter.

## The three buses compared

| | UART | I2C | SPI |
| --- | --- | --- | --- |
| Signal wires | 2 | 2 | 3 + 1 per device |
| Devices | 2 | Many, by address | Many, one CS each |
| Typical speed | up to 115 kbit/s | 100 – 400 kbit/s | 1 – 40 Mbit/s |
| Clock | No | Yes | Yes |
| Receipt confirmation | No | Yes (ACK) | No |
| Distance | Metres | Tens of centimetres | Tens of centimetres |
| Typical use | GPS, radio modules, debugging | Sensors, small displays | Colour displays, SD, memories |

## The other buses

**1-Wire.** One wire for data and, optionally, power.
It is the bus of the DS18B20 temperature sensor.

**CAN.** Robust and designed for noisy environments.
It is the bus of cars, and the ESP32 has a built-in CAN controller.

**I2S.** Despite the name it has nothing to do with I2C: it carries digital audio to DACs and from microphones.

**USB.** Much more complex.
Boards with native USB, such as the ESP32-S3 and the Raspberry Pi Pico, can present themselves to the computer as a keyboard, mouse or MIDI device.

Q: What is the CS wire for?
- To give the clock
- To carry the data to the controller
+ To choose the device to talk to
= Every device has its own CS: the active one is the one held low.

## Exercises

E: You have a display and an SD card on the same SPI bus. How many pins do you need in all?
S: Five: SCK, MOSI and MISO shared, plus one CS for the display and one for the SD. Displays often also have a DC pin and a reset pin.

E: Why is SPI faster than I2C?
S: The lines are actively driven in both directions, with no pull-ups slowing the rising edges, and there are no addresses or acknowledge bits to send.

E: You must connect eight temperature sensors spread around a room with as few wires as possible. Which bus do you choose?
S: 1-Wire with DS18B20s: all the sensors sit on the same data wire and each has a unique identifier.
