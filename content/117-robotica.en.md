# Robotics
> Putting sensors, motors and program together: wheels, PID control, odometry, behaviours and robot arms.

=== anatomy-of-a-robot | Anatomy of a Robot
A robot is a machine that senses, decides and acts.
No new components are needed: they are the same sensors, motors and microcontrollers of the earlier chapters.
What changes is that they now work together, in a cycle that never stops.

## Sense, decide, act

Every robot, from a vacuum cleaner to a drone, repeats this cycle tens or hundreds of times a second.

1. **Sense**: read the sensors.
2. **Decide**: work out what to do.
3. **Act**: command the motors.

```cpp
void loop() {
  readSensors();
  decide();
  driveMotors();
}
```

What matters is that the cycle never blocks.
A `delay(1000)` in a robot means a whole second in which it drives blind.
Everything is written with [millis()](@millis) and state machines.

## The parts

| Part | Role | Examples |
| --- | --- | --- |
| Chassis | Holds everything together | 3D printed, plywood, acrylic kit |
| Actuators | Produce movement | Gear motors, servos, steppers |
| Drivers | Give the motors power | TB6612FNG, DRV8833, PCA9685 |
| Sensors | Gather information | Encoders, IMU, distance, line |
| Controller | Runs the program | Arduino, ESP32 |
| Power | Feeds everything | Battery, regulators |

{{fig:robotblocks}}

## Types of robot

| Type | How it moves | Difficulty |
| --- | --- | --- |
| Differential drive | Two driven wheels and a support | Low: the starting point |
| Car-like | Drive plus steering | Medium |
| Omnidirectional | Mecanum or omni wheels | Medium |
| Balancing | Two wheels, stays upright with a PID | High |
| Legged | Four or six legs with many servos | High |
| Arm | Joints in series, fixed base | Medium |
| Drone | Propellers | High |

## Degrees of freedom

A **degree of freedom** is an independent movement.
An arm with three joints has three.
A hexapod with three servos per leg has eighteen.

More degrees of freedom mean more possibilities, but also more motors, more weight, more current and harder control.

## Powering a robot

It is the most frequent cause of inexplicable behaviour.

Motors draw current spikes that make the voltage dip, and the microcontroller resets.
The fix is to separate the two supplies.

- The **motors** straight from the battery, through the driver.
- The **logic** from a dedicated regulator.
- The **grounds** joined at a single point.
- A large capacitor near the driver and a 100 nF one on every motor.

A typical setup for a small robot: two lithium cells in series (7.4 V) for the motors, and a 5 V buck converter for the board and sensors.

## Choosing the motors

Two numbers matter: **torque** and **speed**.

The torque needed to move a wheeled robot is estimated like this.

```
torque per wheel = (mass × g × friction × wheel radius) / number of driven wheels
```

A 500 g robot with 3 cm radius wheels and a friction coefficient of 0.1 needs about 0.075 kg·cm per wheel.
Choose a motor with at least two or three times that, for starts and slopes.

Speed follows from the rpm.

```
speed = rpm × 2π × radius / 60
```

A 200 rpm motor with 3 cm radius wheels does about 63 cm per second.

Here the sums are already done: put in the numbers of your robot.

{{demo:motorpick}}

Double the mass and the torque doubles.
Double the diameter of the wheels and two things happen together: you need twice the torque, but half the revs are enough.

## The centre of gravity

A stable robot keeps its weight low and near the centre of its supports.
The battery is the heaviest part: put it as low as possible, between the wheels.

## A program that never blocks

The skeleton of almost every robot.

```cpp
const unsigned long PERIOD = 20;   // the control cycle runs 50 times a second
unsigned long lastCycle = 0;

enum State { STOPPED, FORWARD, TURN, BACKWARD };
State state = STOPPED;

void loop() {
  unsigned long now = millis();
  if (now - lastCycle < PERIOD) return;
  lastCycle = now;

  int distance = readDistance();   // sense

  switch (state) {   // decide
    case FORWARD:
      if (distance < 20) state = TURN;
      break;
    case TURN:
      if (distance > 40) state = FORWARD;
      break;
    default:
      state = FORWARD;
  }

  apply(state);   // act
}
```

A fixed period matters: the control calculations of the next chapters assume the same time always passes between one pass and the next.

## Building in stages

A robot is not switched on all at once.

1. Make one motor spin by itself.
2. Then two, forward and back.
3. Add a sensor and print its readings.
4. Link sensor and motors with a simple rule.
5. Only then add the next feature.

When something stops working, you know the last thing you added is to blame.

Q: What are the three steps a robot repeats all the time?
- Switch on, move, switch off
+ Sense, decide, act
- Upload, compile, run
= It reads the sensors, chooses what to do, drives the motors. And starts again.

## Exercises

E: Why is `delay()` avoided in a robot?
S: During a `delay()` the program reads no sensors and corrects no motors. The robot keeps doing the last thing it was told, even if an obstacle has appeared meanwhile.

E: What speed does a robot reach with 120 rpm motors and 6.5 cm diameter wheels?
S: The radius is 3.25 cm. Speed = 120 × 2π × 3.25 / 60 ≈ 41 cm per second.

E: Your robot resets every time it sets off. What do you check?
S: The power: motors must be powered separately from the logic, with common grounds and capacitors close to the driver.

=== differential-drive | Differential Drive
Two driven wheels, one each side, and a caster or ball for support.
No steering: to turn, the two wheels spin at different speeds.
It is the simplest and most common layout, from a desktop robot to a vacuum cleaner.

## How it turns

- Wheels at the **same speed**: the robot goes straight.
- Right wheel **faster**: it turns left.
- Wheels at **opposite** speeds: it spins in place.
- One wheel **stopped**: it pivots around that wheel.

{{demo:diffdrive}}

## The kinematics

The robot's motion is described by two numbers.

- **v**, the forward speed.
- **ω** (omega), the rate of rotation, positive anticlockwise.

They follow from the speeds of the two wheels and the **track width** L, the distance between the wheels.

```
v = (v right + v left) / 2
ω = (v right − v left) / L
```

And the reverse path, which is what the program needs.

```
v left  = v − ω × L / 2
v right = v + ω × L / 2
```

You decide how much to go forward and how much to turn.
The formulas say what to ask of each motor.

## The turning radius

```
R = v / ω
```

With ω equal to zero the radius is infinite: a straight line.
With v equal to zero the radius is zero: a rotation in place.
The centre of the turn always lies on the line through the two wheels.

{{demo:drive3d}}

## In code

```cpp
const int IN1 = 7, IN2 = 8, PWMA = 9;   // left motor
const int IN3 = 4, IN4 = 5, PWMB = 6;   // right motor

void motor(int in1, int in2, int pwm, int speed) {   // from −255 to 255
  digitalWrite(in1, speed > 0);
  digitalWrite(in2, speed < 0);
  analogWrite(pwm, min(abs(speed), 255));
}

void drive(int forward, int turn) {   // both from −255 to 255
  motor(IN1, IN2, PWMA, forward - turn);
  motor(IN3, IN4, PWMB, forward + turn);
}

const int MOTOR_PINS[] = {IN1, IN2, PWMA, IN3, IN4, PWMB};

void setup() {
  for (int pin : MOTOR_PINS) pinMode(pin, OUTPUT);
}

void loop() {
  drive(180, 0);     delay(2000);   // straight
  drive(120, 60);    delay(1500);   // curve left
  drive(0, 150);     delay(700);    // spin in place
  drive(0, 0);       delay(1000);   // stopped
}
```

{{sim:rover}}

This example uses `delay()` only to show the moves one at a time.

## Why it does not go straight

Give both motors the same value and the robot still curves.
That is normal: two "identical" motors never are, and neither are the wheels or the friction.

There are three levels of remedy.

**A fixed coefficient.** Slow the faster motor a little.
It works until the battery runs down or the floor changes.

```cpp
const float RIGHT_CORRECTION = 0.93;
```

**Encoders.** Measure how much each wheel really turns and correct the difference.
It is the real solution, covered in the next two chapters.

**A compass or a gyroscope.** Measure the robot's heading and hold it with a [PID](@controllo-pid).

## The dead zone

Below a certain PWM value the motors do not start: they hum and stay put.
Every non-zero command must be shifted above that threshold.

```cpp
int compensate(int speed) {
  const int MINIMUM = 70;   // found by trial
  if (speed == 0) return 0;
  int sign = speed > 0 ? 1 : -1;
  return sign * map(abs(speed), 1, 255, MINIMUM, 255);
}
```

## Ramps

Going from standstill to full speed in one jump makes the wheels slip and the robot rear up.
Bring the speed toward the wanted value a little at a time.

```cpp
int current = 0;

void update(int target) {   // called on every control cycle
  const int INCREMENT = 8;
  if (current < target) current = min(current + INCREMENT, target);
  if (current > target) current = max(current - INCREMENT, target);
}
```

## Driving it from afar

The two quantities `forward` and `turn` map to the two axes of a joystick.
With an ESP32 they come from a web page, an app over [Bluetooth LE](@bluetooth-le) or a second ESP32 with [ESP-NOW](@radio).

A **safety timeout** is always wise: if no command has arrived for half a second, the robot stops.

```cpp
if (millis() - lastCommand > 500) drive(0, 0);
```

## Other layouts

**Ackermann**, car steering: one drive and a servo turning the front wheels.
More efficient at speed, but it cannot spin in place.

**Mecanum wheels**: four wheels with rollers angled at 45 degrees.
By combining the directions of rotation the robot moves any way, sideways included.

**Tracks**: commanded exactly like a differential drive.

Q: How does a differential-drive robot turn?
+ By running its two wheels at different speeds
- By steering the front wheels
- By leaning over
= If the wheels turn in opposite directions, it spins on the spot.

## Exercises

E: A robot has a 12 cm track. The left wheel runs at 20 cm/s and the right at 30 cm/s. Compute v, ω and the turning radius.
S: v = 25 cm/s. ω = (30 − 20) / 12 ≈ 0.83 radians per second. R = 25 / 0.83 ≈ 30 cm, turning left.

E: You want the same robot to spin in place at 2 radians per second. What speeds do you give the wheels?
S: With v = 0: left = −2 × 12 / 2 = −12 cm/s, right = +12 cm/s.

E: You give both motors the same PWM but the robot curves right. Which motor is slower, and how do you fix it without encoders?
S: The right one. Reduce the left motor's PWM with a coefficient found by trial, knowing it will need retouching when the battery or the surface changes.

=== pid-control | PID Control
Telling a motor "go at 60%" guarantees nothing: the real speed depends on load, battery, floor.
To really get what you ask for you must measure the result and keep correcting.
PID is the most widely used way to do it.

## Open loop and closed loop

In **open loop** you give a command and hope.

In **closed loop** you measure what happens, compare it with what you wanted and correct.
This is **feedback**.

Three words to fix in mind.

| Term | Meaning | Example |
| --- | --- | --- |
| Setpoint | The wanted value | 100 rpm |
| Measurement | The real value | 85 rpm |
| Error | Setpoint − measurement | 15 |

The controller turns the error into a command for the motor.

## P: proportional

The simplest idea: the bigger the error, the stronger the correction.

```
command = Kp × error
```

With a low **Kp** the system is slow.
With a high Kp it is quick, but overshoots the target and oscillates.

The proportional term alone has a flaw: when the error becomes small, so does the command, and it may not be enough to overcome friction and load.
The system stops near the target without reaching it.
This is called **steady-state error**.

## I: integral

The integral term adds up the error over time.

```
integral = integral + error × dt
command = Kp × error + Ki × integral
```

As long as even a small error remains, the sum grows and the command increases, until it is cancelled.
That is what removes steady-state error.

Too much **Ki** causes slow, wide oscillations.

## D: derivative

The derivative term looks at how fast the error is changing.

```
derivative = (error − previous error) / dt
```

If you are approaching the target fast, it brakes in advance.
It damps oscillations and reduces overshoot.

Too much **Kd** makes the system jittery, because it amplifies measurement noise.

## Try it

{{demo:pid}}

Start with Ki and Kd at zero.
Raise Kp until the response is quick but oscillates.
Add Kd to damp it.
Add Ki to remove the final error.

## The code

```cpp
struct PID {
  float kp, ki, kd;
  float integral;
  float previousMeasurement;

  float compute(float setpoint, float measurement, float dt) {
    float error = setpoint - measurement;

    integral += error * dt;
    integral = constrain(integral, -200, 200);   // anti-windup

    float derivative = -(measurement - previousMeasurement) / dt;   // derivative on measurement
    previousMeasurement = measurement;

    return constrain(kp * error + ki * integral + kd * derivative, -255, 255);
  }
};

PID speed = {2.0, 5.0, 0.05, 0, 0};   // kp, ki, kd, then the two internal values at zero

void loop() {
  static unsigned long last = 0;
  unsigned long now = millis();
  if (now - last < 20) return;   // 50 times a second
  float dt = (now - last) / 1000.0;
  last = now;

  float measurement = readRpm();
  int command = speed.compute(100, measurement, dt);
  motor(command);
}
```

## Two details that matter

**Anti-windup.**
If the motor is already at maximum and the error does not go away, the integral keeps growing.
When the error finally changes sign, it takes a long time to work off that sum, and the system overshoots badly.
Limiting the integral avoids the problem.

**Derivative on measurement.**
If you change the setpoint abruptly, the error jumps and its derivative spikes enormously.
Computing the derivative on the measurement, which never jumps, removes the spike.

## Tuning by hand

A method that nearly always works.

1. Set Ki and Kd to zero.
2. Raise Kp until the system oscillates steadily, then cut it to about half.
3. Raise Kd until the oscillations die out quickly.
4. Raise Ki until the residual error disappears in an acceptable time.
5. Test with real disturbances: a load, a slope, an almost flat battery.

Print setpoint and measurement to the Serial Plotter: tuning is done by watching the curves.

| Symptom | Remedy |
| --- | --- |
| Slow response | Raise Kp |
| Oscillates around the target | Lower Kp or raise Kd |
| Stops short of the target | Raise Ki |
| Overshoots a lot and returns slowly | Lower Ki, check the anti-windup |
| Vibrates and makes noise | Lower Kd, filter the measurement |

## The real test: a balancing robot

A robot on two wheels is an inverted pendulum: left alone, it falls in about half a second.
To stay up it has to keep bringing its wheels back under its own centre of mass.
The error of the PID is the tilt, the command is the power to the motors.

{{demo:balance}}

Follow the method above, and watch what each term does.

- With a low **Kp** the robot falls at once; raise it and the robot starts to hold itself up, but it rocks.
- **Kd** stops the rocking. Too much, and the motors buzz.
- Without **Ki** the robot stays tilted by a hair, just enough to keep accelerating until the motors cannot keep up. The integral removes that error.

The robot now stays up, but it does not know where it is: after a push it stops further away.
Bringing it back to the start takes a **second loop**, a slower one, that reads the encoders and decides how many degrees to lean the robot to come back.
A loop that sets the setpoint of another one is called **cascade control**: the checkbox under the demo turns it on.

## The cycle time

PID assumes the calculations happen at regular intervals.
For a motor 50-100 cycles a second is enough.
For a balancing robot or a drone you need from 200 to several thousand.

## Where it is used

- **Motor speed**, with an encoder as the measurement.
- **Robot heading**, with a gyroscope: the error becomes the speed difference between the two wheels.
- **Line following**: the error is the line's position relative to the centre.
- **Balancing on two wheels**: the error is the tilt.
- **Temperature** of an oven or a 3D printer nozzle.
- **Drone attitude**: three PIDs, one per axis.

## You do not always need all of it

Many systems work well with a **PI** controller, no derivative: the typical case for motor speed.
Others with a **PD**, no integral: a line follower, for instance.
Add a term only when the symptom calls for it.

Q: What does the integral term of a PID do?
- It damps the oscillations
- It reacts to the error of this instant
+ It removes the error left in the steady state, by accumulating it over time
= The proportional looks at the present, the integral at the past, the derivative at the trend.

## Exercises

E: The setpoint is 200 and the measurement 170. With Kp = 1.5 and no other terms, what is the command?
S: The error is 30, the command 1.5 × 30 = 45.

E: A motor controlled with the P term alone settles at 190 rpm instead of the 200 requested. Which term do you add, and why?
S: The integral term. It adds up the residual error over time and raises the command until the error is cancelled.

E: After the wheel has been blocked for a long time, the motor restarts and far exceeds the wanted speed. What is the cause?
S: Integral windup: during the block the sum of errors grew out of all proportion. It must be limited.

E: In the balancing robot demo, with Kp = 8, Kd = 0.3 and Ki = 0 the robot holds for a few seconds, then speeds up and falls. Why?
S: Making the motors spin at a given speed takes a command, and with the P term alone there is a command only if there is an error. So the robot stays tilted slightly forward, and a tilted pendulum keeps accelerating. The integral term supplies that command without needing the error.

=== odometry | Encoders and Odometry
A robot that knows only the commands it gave its motors does not know where it is.
With an encoder on each wheel it can count how far it has moved, and from that estimate position and heading.
This estimate is called odometry.

## Encoders

An encoder turns rotation into pulses.

| Type | Principle | Notes |
| --- | --- | --- |
| Slotted optical | A slotted disc breaks a light beam | Simple, few pulses per turn |
| Hall-effect magnetic | A magnet spins past two sensors | Sturdy, the kind on gear motors with encoders |
| Absolute magnetic (AS5600) | Measures the magnet's angle | Knows the position even after power-off |

## Quadrature

An encoder with a single channel says how much, but not which way.

**Quadrature** encoders have two channels, A and B, a quarter period apart.
Looking at B at the instant A changes tells you the direction.

```cpp
const int ENC_A = 2, ENC_B = 4;
volatile long pulses = 0;

void countPulse() {   // on every rising edge of A
  if (digitalRead(ENC_B) == LOW) pulses++;
  else pulses--;
}

void setup() {
  pinMode(ENC_A, INPUT_PULLUP);
  pinMode(ENC_B, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(ENC_A), countPulse, RISING);
}

long readPulses() {
  noInterrupts();   // reading a long must be protected
  long copy = pulses;
  interrupts();
  return copy;
}
```

The ESP32 has a dedicated hardware counter, which does not miss pulses even at very high speeds.

## From pulses to distance

You need three numbers.

- The encoder's pulses per turn, on the motor shaft.
- The gear ratio.
- The wheel diameter.

```
pulses per wheel turn = encoder pulses × gear ratio
distance per pulse = π × diameter / pulses per wheel turn
```

An encoder with 7 pulses per turn, a 1:50 gearbox and a 65 mm wheel.

```
pulses per wheel turn = 7 × 50 = 350
distance per pulse = 3.1416 × 65 / 350 ≈ 0.58 mm
```

## Measuring speed

```cpp
const float MM_PER_PULSE = 0.58;

float speed() {   // called at regular intervals of dt seconds
  static long previous = 0;
  long current = readPulses();
  float v = (current - previous) * MM_PER_PULSE / dt;   // mm per second
  previous = current;
  return v;
}
```

This is the measurement to feed the speed [PID](@controllo-pid).
With one PID per wheel, the robot finally goes straight.

## Odometry

On every cycle you read how far each wheel advanced, and update the robot's **pose**: its position (x, y) and heading θ.

```
d  = (d right + d left) / 2          advance of the centre
dθ = (d right − d left) / L          rotation, in radians

x = x + d × cos(θ + dθ / 2)
y = y + d × sin(θ + dθ / 2)
θ = θ + dθ
```

L is the track width.

```cpp
const float TRACK_WIDTH = 120.0;   // mm

float x = 0, y = 0, theta = 0;
long prevLeft = 0, prevRight = 0;

void updatePose() {
  long left = readLeft(), right = readRight();
  float dL = (left - prevLeft) * MM_PER_PULSE;
  float dR = (right - prevRight) * MM_PER_PULSE;
  prevLeft = left;
  prevRight = right;

  float d = (dR + dL) / 2;
  float dTheta = (dR - dL) / TRACK_WIDTH;

  x += d * cos(theta + dTheta / 2);
  y += d * sin(theta + dTheta / 2);
  theta += dTheta;
}
```

## Error accumulates

Odometry is an estimate, and every step adds a small error to the last.

- Wheels **slip**.
- The two diameters are not identical.
- The real track depends on where the wheel touches the ground.
- The floor has bumps.

**Heading** errors are the worst: one degree of error, after one metre, shifts the robot almost two centimetres sideways.

After a few metres the estimate is no longer reliable.
That is why a robot also needs external references.

In the demo the robot has to drive a square, three times.
The program believes that the wheels are identical and that the track width is the one measured with a ruler.

{{demo:odometry3d}}

## Calibrating

Two simple tests improve the result a great deal.

**Distance.** Have the robot travel two metres in a straight line, measure with a tape and correct the millimetres-per-pulse value.

**Rotation.** Have it spin in place for ten full turns, compare with the computed angle and correct the track width.

## Going to a point

With the pose known, you can ask the robot to reach a position.

```cpp
void goTo(float targetX, float targetY) {
  float dx = targetX - x, dy = targetY - y;
  float distance = sqrt(dx * dx + dy * dy);
  float heading = atan2(dy, dx);

  float angleError = heading - theta;
  while (angleError > PI) angleError -= 2 * PI;   // wraps to between −π and π
  while (angleError < -PI) angleError += 2 * PI;

  if (distance < 10) { drive(0, 0); return; }   // arrived: within 1 cm

  float forward = constrain(distance * 1.5, 0, 200);
  if (abs(angleError) > 0.5) forward = 0;   // turn first, then advance
  drive(forward, constrain(angleError * 150, -150, 150));
}
```

These are two proportional controllers: one on distance and one on angle.
Normalizing the angle stops the robot turning a full circle to correct a few degrees.

## Correcting the drift

Over long times odometry must be combined with other measurements.

- A **gyroscope** for heading, which is unaffected by slip.
- A **magnetometer**, away from the motors.
- **Known references**: a line on the floor, a wall, a marker.
- On more advanced robots, a **lidar** or a camera, with localization and mapping algorithms.

Q: Why does odometry lose precision over time?
+ Because small errors add up at every step
- Because the encoders run down
- Because the program slows down
= A slip or a badly measured diameter is never corrected, unless there is an external reference.

## Exercises

E: An encoder gives 11 pulses per turn, the gearbox is 1:30 and the wheel has a 43 mm diameter. How many millimetres is one pulse?
S: Pulses per wheel turn: 11 × 30 = 330. Circumference: π × 43 ≈ 135 mm. One pulse is about 0.41 mm.

E: In one cycle the right wheel advances 10 mm and the left 8 mm, with a 100 mm track. How far does the robot advance and turn?
S: It advances 9 mm and turns (10 − 8) / 100 = 0.02 radians, about 1.15 degrees, to the left.

E: Why is a heading error more harmful in odometry than a distance error?
S: A distance error stays the same size. A heading error deflects the whole path that follows, and the sideways offset grows with the distance travelled.

=== robot-behaviours | Behaviours
A robot that follows a line or avoids obstacles does not need a plan.
It only needs a rule linking what it sees to what it does, repeated tens of times a second.
From simple rules come behaviours that look intelligent.

## Avoiding obstacles

A distance sensor in front, and a state machine.

```cpp
enum State { FORWARD, BACKWARD, TURN };
State state = FORWARD;
unsigned long stateStart = 0;

void setState(State next) { state = next; stateStart = millis(); }

void avoidObstacles() {
  float distance = measureCm();
  unsigned long elapsed = millis() - stateStart;

  switch (state) {
    case FORWARD:
      drive(160, 0);
      if (distance > 0 && distance < 20) setState(BACKWARD);
      break;
    case BACKWARD:
      drive(-140, 0);
      if (elapsed > 400) setState(TURN);
      break;
    case TURN:
      drive(0, 150);
      if (elapsed > 500 && distance > 40) setState(FORWARD);
      break;
  }
}
```

The demo runs the same program: three states, a threshold and a sensor that only sees straight ahead.

{{demo:avoid}}

A little goes a long way.

- Slow down in proportion to the distance instead of stopping dead.
- Mount the sensor on a servo, look right and left and pick the freer side.
- Turn the opposite way each time, or at random, so as not to get trapped in a corner.

## Following a line

The line follower is the classic for learning control.
A black line on a white ground, and reflective sensors under the robot: they return a high value on white and a low one on black, or the reverse depending on the module.

## With two sensors

One sensor each side, straddling the line.

| Left | Right | Action |
| --- | --- | --- |
| White | White | Straight |
| Black | White | Turn left |
| White | Black | Turn right |
| Black | Black | Crossing or end: your call |

```cpp
void followLine() {
  bool left = digitalRead(SENSOR_LEFT) == BLACK;
  bool right = digitalRead(SENSOR_RIGHT) == BLACK;

  if (left && !right) drive(100, 120);
  else if (right && !left) drive(100, -120);
  else drive(150, 0);
}
```

It works, but the robot moves in jerks, swerving from side to side.

## With more sensors and a PID

With a row of five or eight analog sensors you can work out **where** the line is, not just which side.

You take a weighted average: each sensor has a position, and counts in proportion to how much black it sees.

```cpp
const int N = 5;
const int PIN[N] = {A0, A1, A2, A3, A4};
const int WEIGHT[N] = {-2, -1, 0, 1, 2};

float linePosition() {   // from −2 (far left) to +2 (far right)
  long sum = 0, total = 0;
  for (int i = 0; i < N; i++) {
    int black = map(analogRead(PIN[i]), WHITE, BLACK_VALUE, 0, 100);   // 0 = white, 100 = black
    black = constrain(black, 0, 100);
    sum += (long)black * WEIGHT[i];
    total += black;
  }
  if (total < 30) return lastPosition;   // line lost: keep the last value
  lastPosition = (float)sum / total;
  return lastPosition;
}
```

The position is the error for a [PID](@controllo-pid), usually a PD.

```cpp
void followLinePD() {
  static float previous = 0;
  float error = linePosition();
  float correction = KP * error + KD * (error - previous);
  previous = error;
  drive(SPEED, -correction);   // line to the right: turn right
}
```

The derivative term is what lets you go fast: it eases the steering when the line is coming back to the centre.

Try it on a circuit: the goal is the fastest lap without losing the line.

{{demo:linefollow}}

## Calibrating the sensors

Each sensor reads slightly different values, and ambient light changes.
At power-up the robot sweeps its sensors over white and black and stores each one's minimum and maximum.
It is the difference between a robot that works at home and one that also works on competition day.

## Following a wall

A distance sensor pointing sideways.
The error is the difference between the measured distance and the wanted one, and a proportional controller steers to cancel it.

```cpp
float error = 15.0 - sideDistance();   // we want to stay at 15 cm
drive(140, constrain(error * 8, -100, 100));
```

Always following the same wall gets you out of many mazes.

## Following light

Two photoresistors, one each side.
The robot turns toward the one receiving more light.

```cpp
int difference = analogRead(LIGHT_RIGHT) - analogRead(LIGHT_LEFT);
drive(120, -difference / 4);
```

Wire each sensor to the motor on the opposite side, and the robot heads for the light.
Wire it to the motor on the same side, and it flees.
These are *Braitenberg vehicles*: behaviours that look like intentions, obtained with two wires.

## Combining behaviours

A useful robot has more than one, and sometimes they conflict.
The simplest way to combine them is to give them a **priority**.

```cpp
void loop() {
  if (controlCycle()) {
    if (bumpDetected()) backUp();   // highest priority
    else if (obstacleNear()) avoidObstacles();
    else if (lineVisible()) followLinePD();
    else explore();   // when there is nothing else to do
  }
}
```

The most urgent behaviour takes control, and gives it up as soon as its condition is no longer true.

## When you need more

Reactive rules remember nothing and plan nothing.
To go to a precise point, build a map or choose a route you need [odometry](@odometria), a representation of space and planning algorithms.

At that level people often work with an on-board computer, such as a Raspberry Pi, and with **ROS**, a set of tools for robotics.
The microcontroller keeps its place: it reads the encoders and closes the motor PID loops.

Q: In a line follower, what is used as the error?
- The speed of the robot
+ How far the line is from the centre of the robot
- The distance travelled
= The control works on that error: the further the line is from the centre, the harder the robot steers.

## Exercises

E: In a two-sensor line follower, the left one sees black and the right one white. Which side is the line on, and what does the robot do?
S: The line has ended up under the left sensor, so the robot is too far right: it must turn left.

E: With five sensors and weights from −2 to +2, the black values are 0, 0, 20, 80, 0. Where is the line?
S: (20 × 0 + 80 × 1) / 100 = 0.8: a little right of centre.

E: An obstacle-avoiding robot gets stuck in a corner, turning right and left forever. How do you free it?
S: By making it always turn the same way until it finds free space, or by a random angle, instead of choosing each time from the last reading.

=== robot-arms | Robot Arms
A robot arm is a chain of links joined by joints.
Moving the joints is easy.
The interesting problem is the other one: knowing which angles bring the gripper to a precise point.

## Joints and links

A typical hobby arm has four to six servos.

| Joint | Movement |
| --- | --- |
| Base | Rotates the whole arm about the vertical axis |
| Shoulder | Raises and lowers the first link |
| Elbow | Bends the second link |
| Wrist | Orients the gripper |
| Gripper | Opens and closes |

Each joint is a degree of freedom.
The **workspace** is the set of points the gripper can reach.

## Forward kinematics

Given the angles, where is the gripper?
It is a direct calculation, with sine and cosine.

For an arm with two links of length L1 and L2 moving in a plane:

```
x = L1 × cos(θ1) + L2 × cos(θ1 + θ2)
y = L1 × sin(θ1) + L2 × sin(θ1 + θ2)
```

θ1 is the shoulder angle from the horizontal.
θ2 is the elbow angle relative to the first link.

## Inverse kinematics

The problem you really need is the opposite: given the point (x, y), which angles?

For two links the solution comes from the law of cosines.

```
cos(θ2) = (x² + y² − L1² − L2²) / (2 × L1 × L2)
θ1 = atan2(y, x) − atan2(L2 × sin(θ2), L1 + L2 × cos(θ2))
```

{{demo:arm}}

Three remarks.

**There is not always a solution.** If the point is farther than L1 + L2, the cosine value falls outside the range −1 to 1.
The point is outside the workspace.

**Usually there are two.** The same point is reached with the elbow up or down.
Choose the one that hits nothing, or the one nearest the current position.

**With more joints the solutions become infinite.** Then you need numerical methods, or you fix something, for example the gripper's orientation.

## In code

```cpp
const float L1 = 110.0, L2 = 90.0;   // mm

bool inverseKinematics(float x, float y, float &shoulder, float &elbow) {
  float c2 = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  if (c2 < -1 || c2 > 1) return false;   // unreachable point

  float t2 = -acos(c2);   // elbow up
  float t1 = atan2(y, x) - atan2(L2 * sin(t2), L1 + L2 * cos(t2));

  shoulder = t1 * 180.0 / PI;
  elbow = t2 * 180.0 / PI;
  return true;
}
```

## The third dimension

Adding the base rotation is simple.
The base decides which way the arm faces, and the rest is the same planar problem as before.

```cpp
float base = atan2(targetY, targetX);                         // base angle
float radius = sqrt(targetX * targetX + targetY * targetY);   // horizontal distance
inverseKinematics(radius, targetZ, shoulder, elbow);          // planar problem
```

Here the arm also has a wrist, which cancels out the other two angles to keep the gripper vertical.

{{demo:arm3d}}

## From angles to servos

The computed angle is not the one to send the servo.
Each servo is mounted with its own zero and its own direction.

```cpp
int servoAngle(float deg, float zero, int dir) {   // dir: +1 or −1
  return constrain(zero + dir * deg, 0, 180);
}

shoulderServo.write(servoAngle(shoulder, 90, 1));
elbowServo.write(servoAngle(elbow, 90, -1));
```

The zero values are found by putting the arm in a known pose, for example fully vertical, and reading what each servo needs to get there.

## Smooth movements

Sending a servo straight to the new position produces a violent jerk.
Interpolate between the current position and the final one, with a little acceleration and deceleration.

```cpp
float easeInOut(float t) { return t * t * (3 - 2 * t); }

void move(float fromX, float fromY, float toX, float toY, unsigned long duration) {
  unsigned long start = millis();
  while (millis() - start < duration) {
    float t = easeInOut((millis() - start) / (float)duration);
    float shoulder, elbow;
    if (inverseKinematics(fromX + (toX - fromX) * t, fromY + (toY - fromY) * t, shoulder, elbow)) {
      shoulderServo.write(servoAngle(shoulder, 90, 1));
      elbowServo.write(servoAngle(elbow, 90, -1));
    }
    delay(15);
  }
}
```

Interpolating the **coordinates** and not the angles moves the gripper along a straight line.
Interpolating the angles would trace an arc.

## Torque

It is the physical limit of every arm.

The torque asked of a joint is the weight supported times the horizontal distance from the joint.

```
torque = weight × distance
```

A 100 g load 20 cm from the shoulder needs 2 kg·cm, plus the weight of the arm itself.
An SG90 offers 1.8: not enough.

The shoulder is always the most stressed joint.

- Use stronger servos at the base and lighter ones toward the tip.
- Keep the links short and light.
- A spring or a counterweight relieves the shoulder.

## The power supply

Four or six servos under strain draw several amps.
You need a dedicated 5-6 V supply of at least 3-5 A, never the board's 5 V.

A [PCA9685](@servo-e-stepper) board drives all the servos over two wires and has terminals for the separate supply.

## Beyond hobby servos

Hobby servos do not report where they really are.
**Serial servos**, such as Dynamixel or Feetech, all connect to the same bus, report position, load and temperature, and can be made compliant so you can guide them by hand.

More precise arms use **steppers** with gearboxes, as in 3D printers.

Q: What does inverse kinematics work out?
+ The joint angles that bring the gripper to a wanted point
- The position of the gripper given the angles
- The weight the arm can lift
= Forward kinematics goes the other way: from the angles to the position.

## Exercises

E: An arm has L1 = 100 mm and L2 = 80 mm. Can it reach the point (150, 120)?
S: The distance from the origin is √(150² + 120²) ≈ 192 mm, more than the 180 mm maximum reach. The point is unreachable.

E: With the same links, θ1 = 90° and θ2 = −90°. Where is the gripper?
S: x = 100 × cos 90° + 80 × cos 0° = 80. y = 100 × sin 90° + 80 × sin 0° = 100. The gripper is at (80, 100).

E: A servo must hold 150 g at a distance of 15 cm. What torque is needed, and is a 10 kg·cm MG996R enough?
S: 0.15 kg × 15 cm = 2.25 kg·cm. The servo is enough, with good margin for the arm's own weight too.
