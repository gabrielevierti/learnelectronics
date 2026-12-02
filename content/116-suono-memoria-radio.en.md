# Sound, Memory and Radio
> Making noise, remembering data after power-off and talking wirelessly even where Wi-Fi does not reach.

=== sound | Sound
A sound is a vibration of the air.
To make one you just move a membrane back and forth, and for that a square wave on a pin is enough.
From there to real music is a longer step, but the ESP32 makes it easy.

## Two kinds of buzzer

They look alike, but behave differently.

| | Active buzzer | Passive buzzer |
| --- | --- | --- |
| Inside | An oscillator | Only the vibrating element |
| Driven with | A DC voltage | A square wave |
| Sound | One fixed note | The frequency you send it |
| Recognized by | Sealed base, sticker on top | Circuit board visible on the base |

An active buzzer connected to 5 V sounds by itself.
A passive one only clicks.

## tone()

```cpp
const int BUZZER = 8;

void setup() {
  tone(BUZZER, 440);   // an A at 440 Hz
  delay(500);
  noTone(BUZZER);
}

void loop() {}
```

{{sim:buzzer8}}

`tone()` generates a square wave at the given frequency.
A third parameter sets the duration in milliseconds.

{{demo:tone}}

## The notes

A note's frequency doubles with each octave.
Between one note and the next of the twelve in an octave the ratio is always the same, about 1.06.

| Note | C4 | D4 | E4 | F4 | G4 | A4 | B4 | C5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hz | 262 | 294 | 330 | 349 | 392 | 440 | 494 | 523 |

## A melody

```cpp
const int BUZZER = 8;

const int NOTES[]   = {262, 262, 392, 392, 440, 440, 392};
const int DURATIONS[] = {300, 300, 300, 300, 300, 300, 600};

void setup() {
  for (int i = 0; i < 7; i++) {
    tone(BUZZER, NOTES[i], DURATIONS[i]);
    delay(DURATIONS[i] * 1.3);   // a short pause separates the notes
  }
}

void loop() {}
```

{{sim:buzzer8}}

## Volume

A pin supplies a few milliamps: fine for a piezo buzzer, not for a loudspeaker.
An 8 Ω speaker connected straight to a pin overloads it.

You need at least a transistor, or better a small amplifier.

## Real audio

A square wave sounds harsh.
To play music or speech you need samples: thousands of values per second describing the shape of the wave.

| Quality | Samples per second | Bits |
| --- | --- | --- |
| Telephone speech | 8 000 | 8 |
| Clear speech | 16 000 | 16 |
| CD | 44 100 | 16 |

One second of stereo CD audio takes 176 kB.
That is why compressed files such as MP3 are used, decoded while playing.

## I2S

**I2S** is a bus made for digital audio.
Despite the name, it has nothing to do with [I2C](@i2c).

| Line | Function |
| --- | --- |
| BCLK | The bit clock |
| LRCLK or WS | Says whether the sample is for the left or right channel |
| DIN / DOUT | The data |

The ESP32 has I2S built in.
Connected to a **MAX98357A**, which holds a DAC and an amplifier, it drives a speaker directly with three signal wires.

```cpp
#include <Audio.h>   // ESP32-audioI2S library

Audio audio;

void setup() {
  // ... Wi-Fi connection ...
  audio.setPinout(26, 25, 22);   // BCLK, LRCLK, DIN
  audio.setVolume(12);           // from 0 to 21
  audio.connecttohost("http://stream.example.com/radio.mp3");
}

void loop() {
  audio.loop();   // decodes and sends the samples
}
```

With an SD card instead of the network, the same library plays MP3 and WAV files.

## Ready-made modules

The **DFPlayer Mini** is a complete MP3 player with its own microSD slot and a 3 W amplifier.
It is controlled over [UART](@uart) with simple commands: play track 3, turn the volume up.
It is the quickest way to make an Arduino Uno project talk.

## Microphones

| Microphone | Output | Notes |
| --- | --- | --- |
| MAX4466, MAX9814 | Analog | Electret with amplifier, read with `analogRead()` |
| INMP441 | Digital I2S | Much better quality, only with ESP32 and the like |
| KY-038 | Analog and digital threshold | Detects a noise, does not record |

To measure **loudness** just sample for a few tens of milliseconds and take the difference between maximum and minimum.

```cpp
int soundLevel() {
  int lowest = 1023, highest = 0;
  unsigned long start = millis();
  while (millis() - start < 50) {   // 50 ms: long enough for low-pitched sounds
    int v = analogRead(A0);
    lowest = min(lowest, v);
    highest = max(highest, v);
  }
  return highest - lowest;   // peak-to-peak amplitude
}
```

To find **which frequencies** a sound contains you need the Fourier transform, with a library such as `arduinoFFT`.
It is the basis of a tuner or of lights that follow music.

## Challenges in the simulator

E: In the melody sketch change the notes to play the C major scale: 262, 294, 330, 349, 392, 440, 494.
S: Replace the seven values of the `NOTES` array. If you also change how many notes there are, update the 7 in the `for` loop and the `DURATIONS` array.

E: Make the melody twice as fast.
S: Halve the values of `DURATIONS`: the `delay` that follows each note uses the same numbers and gets shorter by itself.

Q: What does the pitch of a note made with tone() depend on?
+ The frequency
- The voltage
- The duration
= Concert A is at 440 Hz: doubling the frequency goes up one octave.

## Exercises

E: What is the frequency of the A one octave above the 440 Hz one? And one octave below?
S: 880 Hz and 220 Hz: with each octave the frequency doubles or halves.

E: You connect a buzzer to 5 V and hear only a click. What kind of buzzer is it?
S: Passive. It has no internal oscillator: drive it with a square wave, for example with `tone()`.

E: How much space does one minute of mono audio at 16 000 samples per second and 16 bits take?
S: 16 000 × 2 bytes × 60 s = 1 920 000 bytes, about 1.9 MB.

=== saving-data | Saving Data
A program's variables live in RAM, and RAM empties when you remove the power.
To remember a setting, a calibration or months of measurements you need a memory that does not forget.

## The memories

| Memory | Survives power-off | Writes | Use |
| --- | --- | --- | --- |
| RAM | No | Unlimited | The program's variables |
| Flash | Yes | 10 000 – 100 000 per cell | The program, files, settings |
| EEPROM | Yes | about 100 000 per cell | A few settings |
| SD card | Yes | Many, with wear levelling | Large amounts of data |
| FRAM | Yes | Practically unlimited | Data written very often |

## The write limit

Flash and EEPROM wear out: each cell withstands a limited number of writes.

A hundred thousand sounds like a lot.
But a program that saves a value on every pass of `loop()` uses them up in a few minutes.

- Write **only when the value really changes**.
- Do not save at every step: wait until the user has finished adjusting.
- For data that changes often, use RAM and save now and then, or before switching off.

## Arduino's EEPROM

The Arduino Uno has 1024 bytes of EEPROM.

```cpp
#include <EEPROM.h>

struct Settings {
  int brightness;
  float threshold;
  byte version;
};

Settings settings;

void loadSettings() {
  EEPROM.get(0, settings);       // reads the structure from address 0
  if (settings.version != 1) {   // memory never written, or from another version
    settings = {128, 25.0, 1};   // default values
    EEPROM.put(0, settings);
  }
}

void saveSettings() {
  EEPROM.put(0, settings);   // put writes only the bytes that changed
}
```

The `version` field solves two problems.
A new EEPROM contains all 255s, so it can be recognized.
And when you change the structure, you raise the number and the program restarts from defaults instead of reading nonsense.

See what really ends up in the cells.

{{demo:eeprom}}

An `int` takes two cells, a `float` four: that is why two pieces of data cannot sit at the same address.
Try writing 40000 as an `int`: on an Arduino Uno it does not fit.
Then raise the writes a day: saving a value on every pass of `loop` wears the memory out in a few hours.

## Preferences on ESP32

The ESP32 has no EEPROM: it uses part of the flash.
The `Preferences` library organizes it as name-value pairs, and spreads the writes to wear the cells evenly.

```cpp
#include <Preferences.h>

Preferences prefs;

void setup() {
  Serial.begin(115200);
  prefs.begin("config", false);   // a namespace, opened for reading and writing

  int boots = prefs.getInt("boots", 0) + 1;   // 0 is the value if the key does not exist
  prefs.putInt("boots", boots);
  Serial.print("Boot number ");
  Serial.println(boots);

  String network = prefs.getString("ssid", "");
  prefs.end();
}

void loop() {}
```

It is the right place for Wi-Fi credentials entered by the user, calibrations and counters.

## A file system in flash

To save whole files, such as a web page, an image or a configuration file, the ESP32 can use part of the flash as a small disk, with **LittleFS**.

```cpp
#include <LittleFS.h>

void setup() {
  Serial.begin(115200);
  LittleFS.begin(true);   // true: format if this is the first time

  File f = LittleFS.open("/log.txt", "a");   // "a": appends at the end
  f.println(millis());
  f.close();

  f = LittleFS.open("/log.txt", "r");
  while (f.available()) Serial.write(f.read());
  f.close();
}

void loop() {}
```

## The SD card

For large amounts of data, or to carry them to a computer, use a microSD.
How to connect it is in the chapter on [SPI](@spi).

The handiest format is **CSV**: one line per measurement, values separated by a comma or a semicolon.
Any spreadsheet opens it.

```cpp
void logReading(float temperature, float humidity) {
  File f = SD.open("/data.csv", FILE_APPEND);
  if (!f) return;
  f.print(millis() / 1000);
  f.print(";");
  f.print(temperature, 1);
  f.print(";");
  f.println(humidity, 0);
  f.close();   // closing after every line protects against power cuts
}
```

Opening and closing on every line is slower, but if the power fails you lose the last measurement at most.

## Date and time

A log with no time is of little use.
`millis()` only says how long it has been since power-up.

- With Wi-Fi, the time comes from an **NTP** server, as seen in the chapter on [Wi-Fi](@wifi).
- Without a network you need an **RTC**, a clock with its own battery.

The **DS3231** is very accurate: it is off by a few seconds a month, and keeps time for years on a coin cell.

```cpp
#include <RTClib.h>

RTC_DS3231 rtc;

void setup() {
  Serial.begin(115200);
  rtc.begin();
  if (rtc.lostPower()) {
    rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));   // sets the compile time
  }
}

void loop() {
  DateTime timeNow = rtc.now();
  char text[20];
  snprintf(text, sizeof(text), "%04d-%02d-%02d %02d:%02d:%02d",
           timeNow.year(), timeNow.month(), timeNow.day(), timeNow.hour(), timeNow.minute(), timeNow.second());
  Serial.println(text);
  delay(1000);
}
```

The year-month-day format has an advantage: alphabetical order matches chronological order.

## JSON

For configurations and for exchanging data with a server, **JSON** is used, with the `ArduinoJson` library.

```cpp
#include <ArduinoJson.h>

JsonDocument doc;
doc["sensor"] = "livingroom";
doc["temperature"] = 21.5;
doc["alarm"] = false;

String text;
serializeJson(doc, text);   // {"sensor":"livingroom","temperature":21.5,"alarm":false}
```

The same library goes the other way with `deserializeJson()`.

Q: Why do you not write to the EEPROM on every pass of loop()?
- Because it is too slow to read
- Because it erases itself
+ Because every cell withstands a limited number of writes
= About a hundred thousand per cell: you write only when a value really changes.

## Exercises

E: A program writes to EEPROM once a second. With cells good for 100 000 writes, how long until they wear out?
S: After 100 000 seconds, less than 28 hours.

E: How do you tell a never-written EEPROM from one holding your settings?
S: By saving a version number or a known value along with the data. A blank EEPROM holds 255 in every cell.

E: Why does it pay to close the file after every line in a data logger?
S: Data is really written to the card only on close or when the buffer is flushed. If the power fails with the file open, the last lines and sometimes the whole file are lost.

=== radio | Radio
Wi-Fi and Bluetooth are not the only ways to communicate wirelessly.
When you need more distance, less consumption or no router, there are other radios, each with its own trade-off between range, speed and energy.

## The trade-off

With the same power you can go far or go fast, not both.

| Technology | Typical range | Speed | Consumption | Needs infrastructure |
| --- | --- | --- | --- | --- |
| Wi-Fi | 30 – 50 m | Very high | High | Router |
| Bluetooth LE | 10 – 30 m | Low | Very low | No |
| ESP-NOW | 100 – 200 m | Medium | Low | No |
| nRF24L01 | 30 – 100 m | Medium | Low | No |
| LoRa | 2 – 10 km | Very low | Low | No (or a LoRaWAN gateway) |
| 433 MHz OOK | 20 – 100 m | Very low | Low | No |

Ranges are for open air with no obstacles.
Walls cut them a great deal.

## The frequencies

The radios in our projects use licence-free bands.

| Band | Used by | Notes |
| --- | --- | --- |
| 433 MHz | Remotes, weather stations | Passes through walls well |
| 868 MHz | LoRa in Europe | Long range |
| 2.4 GHz | Wi-Fi, Bluetooth, nRF24, ESP-NOW | Crowded, more speed |

Low frequencies travel farther and get past obstacles better.
High ones carry more data.

Licence-free does not mean rule-free.
In Europe, on the 868 MHz band, each device may transmit only for a small fraction of the time, 1% in many sub-channels.

## ESP-NOW

**ESP-NOW** is an Espressif protocol that lets ESP32s talk directly to each other, with no router.

- There is no connection to set up: the message leaves at once.
- Each message carries up to 250 bytes.
- Devices recognize each other by **MAC address**.

Because the board stays awake for a few milliseconds instead of several seconds, it is ideal for battery sensors.

The transmitter.

```cpp
#include <WiFi.h>
#include <esp_now.h>

uint8_t RECEIVER[] = {0x24, 0x6F, 0x28, 0xAA, 0xBB, 0xCC};   // the receiver's MAC

struct Message { float temperature; int battery; };

void setup() {
  WiFi.mode(WIFI_STA);
  esp_now_init();

  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, RECEIVER, 6);
  esp_now_add_peer(&peer);

  Message m = {21.5, 87};
  esp_now_send(RECEIVER, (uint8_t *)&m, sizeof(m));
}

void loop() {}
```

The receiver.

```cpp
#include <WiFi.h>
#include <esp_now.h>

struct Message { float temperature; int battery; };

void onReceive(const esp_now_recv_info_t *info, const uint8_t *data, int length) {
  Message m;
  memcpy(&m, data, sizeof(m));
  Serial.print(m.temperature);
  Serial.print(" C, battery ");
  Serial.println(m.battery);
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  Serial.println(WiFi.macAddress());   // the address to copy into the transmitter
  esp_now_init();
  esp_now_register_recv_cb(onReceive);
}

void loop() {}
```

The signature of the receive function is that of the ESP32 core from version 3.0.
Transmitter and receiver must use the same data structure.

## nRF24L01

It is a 2.4 GHz radio that costs very little and connects over SPI to any microcontroller.
Each module can listen to up to six transmitters.

```cpp
#include <SPI.h>
#include <RF24.h>

RF24 radio(9, 10);   // CE, CSN
const byte ADDRESS[6] = "node1";

void setup() {
  radio.begin();
  radio.setPALevel(RF24_PA_LOW);   // low power: enough for bench tests
  radio.openWritingPipe(ADDRESS);
  radio.stopListening();   // transmitter mode
}

void loop() {
  int reading = analogRead(A0);
  radio.write(&reading, sizeof(reading));
  delay(1000);
}
```

The receiver uses `openReadingPipe()`, `startListening()` and `radio.read()`.

!!! warning "Power"
    The module runs at 3.3 V and is damaged by 5 V.
    An Arduino Uno's 3.3 V pin struggles with the transmit peaks: a 10 µF capacitor soldered across the module's VCC and GND fixes most malfunctions.

## LoRa

**LoRa** trades speed for distance.
It uses a modulation that stays readable even when the signal is far weaker than the noise.

The main parameter is the **spreading factor**, from 7 to 12.

| Spreading factor | Speed | Range | Air time for 20 bytes |
| --- | --- | --- | --- |
| SF7 | about 5 kbit/s | Shorter | about 60 ms |
| SF9 | about 1.7 kbit/s | Medium | about 200 ms |
| SF12 | about 0.3 kbit/s | Longest | about 1.5 s |

Each step up roughly doubles the transmission time, and so the consumption.

```cpp
#include <SPI.h>
#include <LoRa.h>

void setup() {
  Serial.begin(115200);
  LoRa.setPins(5, 14, 2);     // NSS, RESET, DIO0
  if (!LoRa.begin(868E6)) {   // 868 MHz
    Serial.println("LoRa module not found");
    while (true) delay(10);
  }
  LoRa.setSpreadingFactor(9);
}

void loop() {
  LoRa.beginPacket();
  LoRa.print("temperature=21.5");
  LoRa.endPacket();
  delay(60000);   // one message per minute
}
```

!!! warning "Never without an antenna"
    Transmitting with a radio module that has no antenna connected can damage its output stage.

**LoRaWAN** is a protocol built on top of LoRa.
Devices talk to *gateways* connected to the Internet, and a network such as The Things Network forwards the data to your application.

## 433 MHz modules

A transmitter and receiver pair that costs less than a coffee.
They use the simplest modulation there is: carrier on for a 1, off for a 0.

With the `rc-switch` library you can copy the codes of many remotes and control radio-controlled sockets.
There is no receipt confirmation, and interference is common.

## The antenna

An antenna is a conductor whose length is tied to the wavelength.

```
wavelength = 300 / frequency in MHz   (in metres)
```

The simplest antenna is a wire a quarter wavelength long.

| Frequency | Quarter wave |
| --- | --- |
| 433 MHz | 17.3 cm |
| 868 MHz | 8.6 cm |
| 2.4 GHz | 3.1 cm |

For good range.

- Keep the antennas **vertical and parallel** to each other.
- Put them **up high** and away from metal objects.
- Do not shut them in a metal box.

## Will the signal get there?

The question is settled by a subtraction, provided everything is counted in decibels.
You start from the transmitted power, take away what is lost along the way, and see whether what arrives is still above the sensitivity of the receiver.

{{demo:link}}

Doubling the distance costs 6 dB; a wall costs about ten, sometimes many more.
LoRa has receivers so sensitive that they survive enormous losses: that is how it covers kilometres with the same power as a remote control.
The price is speed: the more sensitive the receiver, the slower the data travel.

## Making a link reliable

A radio loses packets.
A well-made system takes that for granted.

- **Acknowledgement**: the receiver answers, and the sender retries if it hears no answer.
- **Sequence number**: to spot duplicate or missing messages.
- **Integrity check**: a CRC code lets corrupted messages be discarded.
- **Random delay** before retrying, so as not to collide again with whoever transmitted at the same time.

## Which to choose

| You need | Choose |
| --- | --- |
| Battery sensors around the house, with ESP32 | ESP-NOW |
| To link Arduinos without Wi-Fi | nRF24L01 |
| A sensor at the far end of a field or up a mountain | LoRa |
| To talk to a phone | Bluetooth LE |
| To control radio-controlled sockets | 433 MHz |
| To send a lot of data or reach the Internet | Wi-Fi |

Q: What do you usually pay to get more range with the same power?
+ Data speed
- The life of the antenna
- Nothing
= Transmitting more slowly makes the signal easier to pick out from the noise.

## Exercises

E: How long is a quarter wave at 868 MHz?
S: The wavelength is 300 / 868 ≈ 0.345 m. A quarter is about 8.6 cm.

E: Why does ESP-NOW suit a battery sensor better than Wi-Fi?
S: It need not join a router or obtain an address: it transmits in a few milliseconds instead of several seconds, and stays awake far less.

E: A LoRa message at SF12 stays on air for 1.5 seconds. With the 1% time limit, how often can you send it?
S: At most once every 150 seconds: 1.5 s is 1% of 150 s.
