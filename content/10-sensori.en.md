# Sensors
> Measuring the world: temperature, light, distance and motion, and how to turn a reading into a number you can trust.

=== how-a-sensor-works | How a Sensor Works
A sensor turns a physical quantity into an electrical signal.
There are thousands of them, but from the microcontroller's point of view they come down to a few cases.
Recognizing them lets you connect a sensor you have never seen before.

## The four families

| Output type | How it is read | Examples |
| --- | --- | --- |
| Varying resistance | Divider + `analogRead()` | Photoresistor, thermistor, flex sensor |
| Analog voltage | `analogRead()` | TMP36, MQ gas sensors, potentiometer |
| Two-level digital signal | `digitalRead()` | PIR, limit switch, Hall sensor |
| Data on a bus | I2C, SPI, UART or 1-Wire library | BME280, MPU6050, DS18B20, GPS |

The first step with a new sensor is working out which family it belongs to.
The datasheet says so, and often so does the number of pins.

## What to look for in the datasheet

**Supply voltage.** 3.3 V, 5 V or both.

**Measuring range.** The interval over which the sensor works, for example −40 to 85 °C.

**Accuracy.** How far the measurement can be from the true value: ±0.5 °C, ±3% humidity.

**Resolution.** The smallest change the sensor can tell apart.

**Response time.** How long the output takes to follow a change.

**Consumption.** Important in battery projects.

## Accuracy and resolution

They are two different things, and constantly confused.

A thermometer showing 23.47 °C has a resolution of a hundredth of a degree.
If the true temperature is 24.5 °C, though, its accuracy is poor.

Resolution says how many digits you see.
Accuracy says how true those digits are.

## Converting the reading

An analog sensor gives a voltage.
Its relation to the physical quantity is in the datasheet.

The TMP36, for example, gives 10 mV per degree, with 500 mV at 0 °C.

```cpp
float readTemperature() {
  float volts = analogRead(A0) * 5.0 / 1024.0;
  return (volts - 0.5) * 100.0;   // 0.5 V offset, 10 mV per degree
}
```

When the relation is not a straight line, as for a thermistor, you need a formula or a table.

## Calibrating

No cheap sensor leaves the factory perfect.
Calibrating means comparing it with a reliable reference and correcting the difference.

**One point.** If the sensor is always off by the same amount, adding a constant is enough.

```cpp
const float CORRECTION = -1.3;
float temperature = readTemperature() + CORRECTION;
```

**Two points.** If the error changes along the scale, you measure two known values and build the line joining them.
For temperature the two classic points are ice water at 0 °C and boiling water at 100 °C.

## Filtering noise

Readings always wobble a little.
Three techniques, from the simplest to the most effective.

**The average.** Add up several readings and divide.

**The exponential moving average.** Each new reading nudges the filtered value a little.
It takes a single variable.

```cpp
float filtered = 0;
const float ALPHA = 0.1;   // smaller: smoother but slower

void loop() {
  float reading = analogRead(A0);
  filtered = ALPHA * reading + (1 - ALPHA) * filtered;
}
```

**The median.** Take a few readings, sort them and keep the middle one.
It removes isolated, completely wrong values, which an average would drag along.

Here you can try three filters on the same series of readings.

{{demo:smooth}}

Raise the strength of the filter: the orange curve gets smoother, but it follows the step later and later.
There is no perfect filter: you choose a compromise between cleanliness and quickness.
Then switch on the stray spikes, the kind that arrive when a motor starts or a contact sparks.
The average smears them over the neighbouring readings; the median throws them away completely.

## How often to read

Reading more often than the sensor can update is pointless.
A DHT22 gives a new value every two seconds: polling it ten times a second returns errors.

The temperature of a room changes over minutes.
One reading every thirty seconds is already plenty, and saves battery.

## Capacitive sensors

Many sensors exploit [capacitance](@condensatori).
A finger, water or damp soil, coming near a conductor, changes its capacitance to ground.

The ESP32's touch pins measure exactly this.
The same principle is used by capacitive soil moisture sensors, which last much longer than resistive ones because the electrodes do not touch the water and do not corrode.

## Ready-made modules

Most sensors are bought mounted on a small board, called a **breakout**.
It carries the sensor, the capacitors it needs and often a regulator and pull-ups.

Always check what voltage the breakout wants, which may differ from that of the bare sensor.

Q: What is the difference between resolution and accuracy?
+ Resolution is the smallest step you can tell apart, accuracy is how close the measurement is to the truth
- They are the same thing
- Resolution concerns digital sensors only
= A sensor can show many decimals and still be a degree off.

## Exercises

E: A sensor shows temperature with two decimals but is off by 2 °C. Is its problem resolution or accuracy?
S: Accuracy. The resolution, a hundredth of a degree, is excellent, but the value is far from the true one.

E: A TMP36 connected to an Arduino Uno gives a reading of 154. What temperature is that?
S: The voltage is 154 × 5 / 1024 ≈ 0.752 V. The temperature is (0.752 − 0.5) × 100 ≈ 25.2 °C.

E: Among a sensor's readings an absurd value shows up now and then. Is the average or the median better?
S: The median. It discards isolated values, whereas the average would be dragged by them.

=== temperature-and-humidity | Temperature and Humidity
Temperature is the quantity measured most often.
There are many sensors for it, differing in accuracy, cost and how they connect.

## Which to choose

| Sensor | Measures | Accuracy | Interface |
| --- | --- | --- | --- |
| NTC thermistor | Temperature | ±1 °C, if calibrated | Analog |
| TMP36, LM35 | Temperature | ±1 – 2 °C | Analog |
| DS18B20 | Temperature | ±0.5 °C | 1-Wire |
| DHT11 | Temperature and humidity | ±2 °C, ±5% | One wire, proprietary |
| DHT22 | Temperature and humidity | ±0.5 °C, ±2 – 5% | One wire, proprietary |
| BME280 | Temperature, humidity, pressure | ±1 °C, ±3%, ±1 hPa | I2C or SPI |
| SHT31, SHT40 | Temperature and humidity | ±0.2 °C, ±2% | I2C |

For a new project, the BME280 or a sensor of the SHT series is the most convenient choice.

## The NTC thermistor

An NTC is a resistor whose value falls as temperature rises.
It costs very little and responds quickly.

It goes in a [divider](@partitore-di-tensione) with a fixed resistor of the same nominal value, usually 10 kΩ.
The relation between resistance and temperature is not linear, and is computed with the **B**-parameter equation.

```cpp
const float R_FIXED = 10000.0;     // divider resistor
const float R_NOMINAL = 10000.0;   // NTC resistance at 25 °C
const float B = 3950.0;            // from the NTC's datasheet

float readNTC() {
  int reading = analogRead(A0);
  float resistance = R_FIXED * reading / (1023.0 - reading);   // NTC to ground

  float kelvin = 1.0 / (1.0 / 298.15 + log(resistance / R_NOMINAL) / B);
  return kelvin - 273.15;
}
```

The circuit is 5 V, fixed resistor, A0, NTC, GND.

{{demo:ntc}}

## The DS18B20

It is an accurate digital sensor, also available as a waterproof probe on a cable.
It uses the 1-Wire bus: a single data wire, with a 4.7 kΩ pull-up resistor to the supply.

Each sensor has a unique serial number, so many can share the same wire.

```cpp
#include <OneWire.h>
#include <DallasTemperature.h>

OneWire bus(4);   // data wire on pin 4
DallasTemperature sensors(&bus);

void setup() {
  Serial.begin(115200);
  sensors.begin();
}

void loop() {
  sensors.requestTemperatures();   // conversion takes up to 750 ms
  Serial.println(sensors.getTempCByIndex(0));
  delay(2000);
}
```

{{sim:ds18b20}}

## DHT11 and DHT22

These are the sensors in beginner kits.
The DHT22 is clearly better than the DHT11.

Three connections: supply, ground and data, with a 10 kΩ pull-up on the data line if the breakout does not already have one.

```cpp
#include <DHT.h>

DHT dht(4, DHT22);   // pin 4, model DHT22

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();

  if (isnan(temperature) || isnan(humidity)) {   // the reading can fail
    Serial.println("Reading failed");
  } else {
    Serial.print(temperature);
    Serial.print(" C   ");
    Serial.print(humidity);
    Serial.println(" %");
  }

  delay(2500);   // the DHT22 must not be polled more than once every 2 seconds
}
```

{{sim:dht4}}

## The BME280

It measures temperature, humidity and atmospheric pressure in a chip a few millimetres across, over I2C.
It is the typical weather-station sensor.

```cpp
#include <Wire.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 bme;

void setup() {
  Serial.begin(115200);
  if (!bme.begin(0x76)) {   // try 0x77 if it does not answer
    Serial.println("BME280 not found");
    while (true) delay(10);
  }
}

void loop() {
  Serial.print(bme.readTemperature());        Serial.print(" C   ");
  Serial.print(bme.readHumidity());           Serial.print(" %   ");
  Serial.print(bme.readPressure() / 100.0);   Serial.println(" hPa");
  delay(2000);
}
```

{{sim:bme280}}

!!! warning "BME280 or BMP280?"
    They are almost identical, and often sold one for the other.
    The BMP280 does not measure humidity.
    If the humidity reading is always zero, you have a BMP280.

## From pressure to altitude

Pressure falls with height, by about 1 hPa every 8 metres near sea level.

```cpp
float altitude = bme.readAltitude(1013.25);   // sea-level pressure, in hPa
```

The reference value changes with the weather: for an accurate altitude update it with the day's pressure.

## The dew point

From temperature and humidity you get the dew point, the temperature at which the air would start to condense.

```cpp
float dewPoint(float t, float rh) {
  float a = 17.62, b = 243.12;
  float gamma = log(rh / 100.0) + a * t / (b + t);
  return b * gamma / (a - gamma);
}
```

## Measuring well

- **Away from heat sources.** A sensor stuck to an ESP32 measures the ESP32. The regulator and the chip warm things up by a few degrees.
- **In the shade with moving air**, for outdoor measurements.
- **Let it settle.** After power-up many sensors take a few minutes to stabilize.
- **Humidity drifts.** Humidity sensors lose accuracy over time, especially if left for long in very damp places.

Q: How often can a DHT22 be read?
- A thousand times a second
+ No more than once every two seconds
- Only once a minute
= It is a slow sensor: read too quickly, the measurements fail.

## Exercises

E: You must measure the water temperature of an aquarium. Which sensor do you choose?
S: A waterproof DS18B20: it is digital, accurate and made to be immersed.

E: Your humidity sensor always reads 0%. What is the most likely cause?
S: The module is a BMP280 and not a BME280: it measures temperature and pressure but not humidity.

E: A battery weather station reads its BME280 every second. Is that a good idea?
S: No. Temperature, humidity and pressure change slowly: a reading per minute, or every ten minutes, gives the same data and makes the battery last far longer.

=== light | Light
Light sensors range from the simple photoresistor to digital sensors that measure lux.
They are used to switch a lamp on at dusk, set a display's brightness, or build a beam that detects something passing.

## Which to choose

| Sensor | Output | Speed | Typical use |
| --- | --- | --- | --- |
| Photoresistor (LDR) | Resistance | Slow | Telling day from night |
| Photodiode | Current | Very fast | Measurements, receiving signals |
| Phototransistor | Amplified current | Fast | Beams, line detectors |
| BH1750 | Lux, over I2C | Slow | Measuring ambient light |
| TSL2591, VEML7700 | Lux, over I2C | Slow | Measuring over a very wide range |

## The photoresistor

It is a resistor whose value falls as light increases.
In the dark it is a few megohms, in full light a few hundred ohms.

It is read with a divider.

1. Photoresistor between the supply and the analog input.
2. 10 kΩ resistor between the analog input and ground.

```cpp
void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println(analogRead(A0));   // more light, higher value
  delay(200);
}
```

{{sim:ldr-a0}}

It costs next to nothing, but it is slow and imprecise.
It is fine for deciding "is there light or not", not for a measurement.

## A dusk switch

```cpp
const int SENSOR = A0;
const int LAMP = 9;
const int DARK = 300;    // below this value it turns on
const int LIGHT = 450;   // above this value it turns off

bool isOn = false;

void setup() {
  pinMode(LAMP, OUTPUT);
}

void loop() {
  int reading = analogRead(SENSOR);

  if (reading < DARK) isOn = true;
  if (reading > LIGHT) isOn = false;
  digitalWrite(LAMP, isOn);

  delay(500);
}
```

{{sim:ldr-led9}}

The two thresholds are the hysteresis seen in the chapter on [analog inputs](@ingressi-analogici).

There is another trap: the lamp must not shine on the sensor.
Otherwise it switches on, the sensor sees light, the lamp switches off, and so on.

## The lux

The **lux** is the unit of illuminance, the light falling on a surface.

| Situation | Lux |
| --- | --- |
| Full-moon night | 0.2 |
| Lit room | 100 – 300 |
| Office | 500 |
| Overcast day | 10 000 |
| Direct sun | 100 000 |

Light varies over six orders of magnitude.
That is why the eye, and serious sensors, work on a logarithmic scale.

## The BH1750

It gives lux directly, over I2C, with no conversion.

```cpp
#include <Wire.h>
#include <BH1750.h>

BH1750 sensor;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  sensor.begin();
}

void loop() {
  Serial.print(sensor.readLightLevel());
  Serial.println(" lx");
  delay(1000);
}
```

{{sim:bh1750}}

## Photodiodes and phototransistors

A **photodiode** produces a current proportional to the light.
It is extremely fast, but the current is tiny and must be amplified with an [op-amp](@amplificatori-operazionali).

A **phototransistor** is a transistor in which light does the job of the base current.
It gives a much larger signal and is wired like a photoresistor, with a resistor to the supply.

## The infrared beam

An infrared LED on one side and a phototransistor on the other.
When something passes between them, the beam is broken and the output changes level.

It is the principle of part counters, the optical endstops of 3D printers and the slotted sensors of encoders.

**Reflective** modules, such as the TCRT5000, have emitter and receiver side by side: they detect whether the surface in front is light or dark.
They are the sensors of line-following robots.

## The infrared remote

A remote control sends pulses of infrared light modulated at 38 kHz.
A receiver such as the TSOP38238 filters them and returns a clean digital signal.

```cpp
#include <IRremote.hpp>

void setup() {
  Serial.begin(115200);
  IrReceiver.begin(11);   // receiver output on pin 11
}

void loop() {
  if (IrReceiver.decode()) {
    Serial.println(IrReceiver.decodedIRData.command, HEX);   // the key's code
    IrReceiver.resume();
  }
}
```

With each key's code you can control your project with an old remote.

## Colour sensors

Sensors such as the TCS34725 measure red, green and blue separately, over I2C.
They are used to recognize a colour or measure the colour temperature of a light.

Q: What happens to the resistance of a photoresistor when the light increases?
+ It decreases
- It increases
- It does not change
= In the dark it is hundreds of kilohms or more, in full light it falls to a few hundred ohms.

## Exercises

E: With a photoresistor between 5 V and A0, and 10 kΩ to ground, does the reading rise or fall as light increases?
S: It rises. With more light the sensor's resistance drops, and a larger share of the voltage stays across the fixed resistor.

E: A dusk switch keeps switching on and off at night. What are the two possible causes?
S: There is no hysteresis, and the reading hovers around a single threshold. Or the lamp shines on the sensor that controls it.

E: Why is a BH1750 preferred to a photoresistor for accurately measuring the light in a greenhouse?
S: The BH1750 is calibrated and returns lux directly. A photoresistor's response is non-linear, differs from one unit to the next and depends on temperature.

=== distance | Distance
Measuring a distance without touching the object lets robots avoid collisions, car parks count cars, and a tank report how full it is.
There are three main technologies, each with its weak points.

## Which to choose

| Sensor | Technology | Range | Notes |
| --- | --- | --- | --- |
| HC-SR04 | Ultrasound | 2 – 400 cm | Cheap, wide beam |
| JSN-SR04T | Ultrasound | 25 – 450 cm | Waterproof |
| Sharp GP2Y0A21 | Infrared, triangulation | 10 – 80 cm | Non-linear analog output |
| VL53L0X | Time-of-flight laser | up to 2 m | Accurate, narrow beam, I2C |
| VL53L1X | Time-of-flight laser | up to 4 m | As above, longer range |
| TF-Luna | Lidar | up to 8 m | Fast, UART or I2C |

## Time of flight

Ultrasound and laser use the same principle.
A pulse is emitted, you wait for it to come back after bouncing off the object, and you measure how long it took.

```
distance = speed × time / 2
```

You divide by two because the pulse travels there and back.

## The HC-SR04

It has four pins: 5 V supply, ground, **Trig** and **Echo**.

1. A 10 µs pulse is sent on Trig.
2. The sensor emits a burst of 40 kHz ultrasound.
3. The Echo pin goes high, and stays high until the echo returns.
4. The length of that pulse is the time of flight.

{{demo:sonar}}

Sound travels at about 343 m/s at 20 °C, that is 0.0343 cm per microsecond.

```cpp
const int TRIG = 9;
const int ECHO = 10;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

float measureCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);   // 10 µs start pulse
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  long duration = pulseIn(ECHO, HIGH, 30000);   // waits 30 ms at most
  if (duration == 0) return -1;                 // no echo: out of range
  return duration * 0.0343 / 2;
}

void loop() {
  Serial.println(measureCm());
  delay(100);
}
```

{{sim:sonar}}

!!! warning "With the ESP32"
    The HC-SR04's Echo pin outputs 5 V.
    It must be lowered to 3.3 V with a divider before reaching the ESP32.
    Alternatively there is the HC-SR04P version, which works directly at 3.3 V.

## The limits of ultrasound

- **The beam is wide**, about 15 degrees each side: the sensor also sees objects to the side.
- **Slanted surfaces** deflect the echo elsewhere, and the object vanishes.
- **Soft materials**, such as fabric and foam, absorb sound.
- **Temperature** changes the speed of sound by about 0.17% per degree.
- **Below 2 cm** it does not measure: the echo returns before emission has finished.
- **Several sensors close together** disturb each other, and must be fired one at a time.

## Time-of-flight laser sensors

The VL53L0X does the same thing with a pulse of infrared laser light.
Light is a million times faster than sound, so the time has to be measured in picoseconds: the chip does it, and returns the distance in millimetres over I2C.

```cpp
#include <Wire.h>
#include <VL53L0X.h>

VL53L0X sensor;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  sensor.setTimeout(500);
  if (!sensor.init()) {
    Serial.println("VL53L0X not found");
    while (true) delay(10);
  }
}

void loop() {
  Serial.print(sensor.readRangeSingleMillimeters());
  Serial.println(" mm");
  delay(100);
}
```

The beam is narrow, the measurement accurate to the millimetre, the sensor tiny.
It does suffer in direct sunlight and with very dark or transparent surfaces.

## Sharp infrared sensors

They measure by triangulation: the angle at which the reflected ray returns depends on the distance.
The output is an analog voltage that **falls** as distance grows, along a curve.

They have a trap: below the minimum distance the voltage drops again, and a very near object looks far away.

## Detecting without measuring

Sometimes you do not need the distance, only to know whether something is there.

- An infrared **reflective sensor** detects obstacles a few centimetres away.
- An **inductive sensor** detects only metals, a few millimetres away: it is the endstop of 3D printers.
- A **capacitive sensor** detects almost any material, liquids included.

## Measuring a level

An ultrasonic sensor pointing down, at the top of a tank, measures the distance to the surface of the liquid.

```cpp
const float TANK_HEIGHT = 120.0;   // cm, from the sensor to the bottom

float level = TANK_HEIGHT - measureCm();
float percentage = level / TANK_HEIGHT * 100.0;
```

For outdoor use take the waterproof JSN-SR04T.

## Challenges in the simulator

E: In the ultrasonic sensor sketch move the obstacle with the slider. Up to what distance does the sensor measure, and what does it print beyond that?
S: Up to about 4 metres. Further away no echo comes back: `pulseIn` waits its 30 ms, returns 0 and the function prints −1.

E: Turn the sketch into a parking sensor: write STOP when the obstacle is closer than 20 cm.
S: In `loop` store the measurement in a variable, `float d = measureCm();`, and add `if (d > 0 && d < 20) Serial.println("STOP");`.

Q: How does an HC-SR04 measure distance?
- It measures the strength of reflected light
- It uses a laser beam
+ It times how long a sound takes to go and come back
= The time has to be halved: the sound covers the distance twice.

## Exercises

E: An HC-SR04 returns a 2900 µs pulse. How far is the object?
S: 2900 × 0.0343 / 2 ≈ 49.7 cm.

E: Why is there a division by two in the formula?
S: The time measured covers the pulse's outward and return trip. The object's distance is half the path.

E: You must measure the distance from a robot to a curtain. Ultrasound or laser?
S: Time-of-flight laser. Fabric absorbs ultrasound and the echo may not come back.

=== motion | Motion
Detecting a person entering a room and measuring how a drone tilts are two different problems.
The first is solved with a passive infrared sensor, the second with an inertial unit.

## The PIR sensor

PIR stands for *Passive Infrared*.
It emits nothing: it measures infrared radiation, that is the heat, given off by bodies.

Inside are two sensitive elements side by side.
When a warm body crosses the field of view, the two elements briefly see different amounts of heat, and the sensor fires.
The white dome is a lens that splits the field into many zones.

A PIR detects the **movement** of heat, not its presence.
A person who stands still disappears after a while.

## Connecting an HC-SR501

Three pins: 5 to 12 V supply, ground and output.
The output is 3.3 V digital: high when it detects movement.

```cpp
const int PIR = 2;
const int LED = 13;

void setup() {
  Serial.begin(9600);
  pinMode(PIR, INPUT);
  pinMode(LED, OUTPUT);
  Serial.println("Waiting for the sensor to settle");
  delay(30000);   // the first start-up takes up to a minute
}

void loop() {
  bool motion = digitalRead(PIR);
  digitalWrite(LED, motion);
  if (motion) Serial.println("Motion");
  delay(200);
}
```

{{sim:pir2}}

The module has two trimmers: one sets the sensitivity, the other how long the output stays high after the last movement.

## The limits of the PIR

- It cannot see through glass, which blocks thermal infrared.
- Warm draughts, radiators and direct sun cause false alarms.
- It detects someone crossing the field better than someone approaching head-on.
- It does not say how many people there are or where.

To detect a person standing still, millimetre-wave radar sensors such as the LD2410 are used.

## Inertial units

An **IMU**, *Inertial Measurement Unit*, measures how an object moves in space.
It contains microscopic sensors carved in silicon, called MEMS.

| Sensor | Measures | Unit |
| --- | --- | --- |
| Accelerometer | Acceleration along three axes, gravity included | g or m/s² |
| Gyroscope | Rate of rotation about three axes | degrees per second |
| Magnetometer | Magnetic field, that is the direction of north | microtesla |

A six-axis IMU has an accelerometer and a gyroscope.
A nine-axis one adds the magnetometer.

## The accelerometer

An accelerometer resting on a table does not read zero: it reads 1 g upward, the reaction to gravity.

That is extremely useful: from the direction of gravity you get the tilt.

```cpp
float roll    = atan2(ay, az) * 180.0 / PI;
float pitch = atan2(-ax, sqrt(ay * ay + az * az)) * 180.0 / PI;
```

The limit is that the accelerometer measures gravity and movement together.
Every jolt corrupts the angle.

## The gyroscope

The gyroscope measures the rate of rotation.
Adding up many small rotations over time gives the angle.

It responds very well to quick movements.
Its limit is the opposite: small errors pile up, and the computed angle slowly **drifts**.

## Fusing the two

The accelerometer is reliable in the long run but noisy.
The gyroscope is precise in the short run but drifts.
Combining them gets the best of both.

The simplest method is the **complementary filter**.

```cpp
const float ALPHA = 0.98;

angle = ALPHA * (angle + gyroRate * dt) + (1 - ALPHA) * accelAngle;
```

98% of the angle comes from the gyroscope, and the 2% from the accelerometer slowly pulls it back to the right value.
`dt` is the time elapsed since the last reading, in seconds.

It is the heart of every drone flight controller and every robot balancing on two wheels.

In the demo the three estimates work side by side on the same tilt.

{{demo:imu}}

## The MPU6050

It is the most common six-axis IMU in kits, over I2C at address 0x68.

```cpp
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

Adafruit_MPU6050 mpu;

void setup() {
  Serial.begin(115200);
  if (!mpu.begin()) {
    Serial.println("MPU6050 not found");
    while (true) delay(10);
  }
  mpu.setAccelerometerRange(MPU6050_RANGE_4_G);
  mpu.setGyroRange(MPU6050_RANGE_500_DEG);
}

void loop() {
  sensors_event_t acc, gyro, temp;
  mpu.getEvent(&acc, &gyro, &temp);

  float roll = atan2(acc.acceleration.y, acc.acceleration.z) * 180.0 / PI;
  Serial.println(roll);
  delay(50);
}
```

Better alternatives exist today, such as the ICM-42688 and the BMI270, used in the same way.

## Calibrating an IMU

A gyroscope at rest does not give exactly zero.
At start-up, with the sensor motionless, average a few hundred readings and subtract that from every later measurement.

The magnetometer is calibrated by rotating it in every direction, and is affected by any iron object or magnet nearby.

## Encoders

To measure the rotation of a shaft you use an **encoder**.

The rotary one in kits, the KY-040, has two phase-shifted outputs.
The order in which they change gives the direction of rotation, and counting the clicks gives the position.
It is read with [interrupts](@interrupt).

Magnetic encoders such as the AS5600 measure the absolute angle of a magnet, with 4096 positions per turn, over I2C.

## Other motion sensors

- **Vibration sensor** (SW-420): a contact that closes when shaken.
- **Tilt sensor**: a metal ball that closes a contact.
- **Hall-effect sensor** (A3144): detects a magnet, and is used to count the turns of a wheel.
- **Reed switch**: a contact in a glass capsule that closes near a magnet. It is the door sensor of burglar alarms.

Q: What does a gyroscope measure?
+ How fast it is rotating
- The tilt from the vertical
- The distance travelled
= The angle is obtained by adding up its readings over time, and that is why it slowly drifts.

## Exercises

E: A PIR does not detect a person sitting still at a desk. Is it faulty?
S: No. A PIR reacts to changes in heat within its field of view, so to a moving body. A person who is still produces no changes.

E: An accelerometer lying flat reads about 9.8 m/s² on the Z axis. Why not zero?
S: It measures the reaction to the force of gravity. Thanks to this, the tilt can be derived from the accelerometer.

E: Why is the gyroscope alone not enough to estimate an angle?
S: The angle comes from adding up rates of rotation over time, and every small error accumulates: the value drifts. The accelerometer gives a stable reference that corrects the drift.
