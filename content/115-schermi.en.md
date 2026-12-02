# Displays and Interfaces
> Drawing on a display, reading a touch panel, building a menu, showing images and animations.

=== drawing-on-the-screen | Drawing on the Screen
Wiring a display is the easy part.
Making it show what you have in mind means understanding what a screen looks like to a program: a grid of pixels, a coordinate system, and a few drawing functions.

## The grid

A screen is a grid of pixels.
A 0.96 inch OLED has 128 across and 64 down.
A common TFT has 240 × 320.

Every pixel has two coordinates, **x** and **y**.

- The origin **(0, 0)** is the top left corner.
- **x** grows to the right.
- **y** grows **downward**, the opposite of maths graphs.

The last pixel at the bottom right of a 128 × 64 is (127, 63), because counting starts at zero.

{{demo:pixels}}

## The primitives

All graphics libraries offer the same basic functions.
These are the names used by Adafruit GFX, the most widespread.

| Function | Draws |
| --- | --- |
| `drawPixel(x, y, colour)` | One pixel |
| `drawLine(x0, y0, x1, y1, colour)` | A line between two points |
| `drawRect(x, y, w, h, colour)` | The outline of a rectangle |
| `fillRect(x, y, w, h, colour)` | A filled rectangle |
| `drawCircle(x, y, r, colour)` | A circle outline centred on (x, y) |
| `fillCircle(x, y, r, colour)` | A filled circle |
| `drawRoundRect(x, y, w, h, r, colour)` | A rectangle with rounded corners |
| `fillTriangle(x0, y0, x1, y1, x2, y2, colour)` | A filled triangle |
| `fillScreen(colour)` | The whole screen |

For rectangles, x and y are the top left corner, w and h the width and height.

## Text

```cpp
display.setTextSize(2);   // scales the base 6 × 8 font
display.setTextColor(SSD1306_WHITE);
display.setCursor(10, 20);   // top left corner of the text
display.print("23.5 C");
```

The default font is 6 pixels wide and 8 high, spacing included.
With `setTextSize(2)` each character takes 12 × 16 pixels.
128 pixels of width fit 21 characters at size 1 and 10 at size 2.

To centre a string you need its width.

```cpp
void printCentered(const char *text, int y) {
  int16_t x1, y1;
  uint16_t w, h;
  display.getTextBounds(text, 0, 0, &x1, &y1, &w, &h);   // measures the text
  display.setCursor((display.width() - w) / 2, y);
  display.print(text);
}
```

Nicer fonts are loaded with `setFont()`.
With those, the cursor marks the text's **baseline** and no longer its top corner.

## Colour

On a monochrome display there are two colours: on and off.

On a TFT each pixel takes 16 bits, in **RGB565** format: 5 bits of red, 6 of green, 5 of blue.
Green gets one more because the eye is more sensitive to green.

{{demo:rgb565}}

```cpp
uint16_t orange = tft.color565(254, 139, 60);   // from three 8-bit values to one 16-bit value
tft.fillRect(0, 0, 100, 40, orange);
```

Libraries already define the common colours: `TFT_BLACK`, `TFT_WHITE`, `TFT_RED`, `TFT_GREEN`, `TFT_BLUE`, `TFT_YELLOW`.

## The buffer

On an OLED the drawing functions write to a copy of the screen kept in RAM.
The real screen changes only when you call `display()`.

The cycle is always the same.

```cpp
display.clearDisplay();   // 1. clear the buffer
// ... 2. draw everything ...
display.display();   // 3. send the buffer to the screen
```

The benefit is that the screen goes from one complete image to the next, never showing the stages in between.

On a TFT there is usually no buffer: each function writes to the screen at once.
Erasing everything and redrawing produces obvious flicker.
How to avoid it is in the chapter on [images and animations](@immagini-e-animazioni).

## Rotating the screen

```cpp
display.setRotation(1);   // 0, 1, 2 or 3: steps of 90 degrees
```

Rotation also changes width and height: always use `display.width()` and `display.height()` rather than fixed numbers.

## A bar gauge

```cpp
void drawBar(int x, int y, int w, int h, int percent) {
  display.drawRect(x, y, w, h, SSD1306_WHITE);   // the outline
  int filled = (w - 4) * constrain(percent, 0, 100) / 100;
  display.fillRect(x + 2, y + 2, filled, h - 4, SSD1306_WHITE);   // the fill
}
```

## A scrolling chart

To show a sensor's trend you keep an array of the latest readings, one per column.

```cpp
const int WIDTH = 128;
uint8_t history[WIDTH];   // a value from 0 to 63 for each column
int position = 0;

void addReading(int reading) {                        // reading from 0 to 1023
  history[position] = map(reading, 0, 1023, 63, 0);   // y is flipped: 0 is at the top
  position = (position + 1) % WIDTH;
}

void drawChart() {
  display.clearDisplay();
  for (int x = 1; x < WIDTH; x++) {
    int a = history[(position + x - 1) % WIDTH];
    int b = history[(position + x) % WIDTH];
    display.drawLine(x - 1, a, x, b, SSD1306_WHITE);
  }
  display.display();
}
```

The array is used as a ring: the oldest position is overwritten by the new reading.

## The libraries

| Library | For | Notes |
| --- | --- | --- |
| Adafruit GFX + driver | OLED, TFT, e-paper | The simplest, the same on every display |
| U8g2 | Monochrome displays | A great many controllers and fonts, can use little RAM |
| TFT_eSPI | Colour TFTs on ESP32 | Very fast, with sprites |
| LovyanGFX | Colour TFTs | Fast, recognizes many boards with built-in displays |
| LVGL | Complete interfaces | Buttons, lists, charts, animations, themes |

Q: Where is the point (0, 0) on a display?
+ In the top left corner
- In the centre
- In the bottom left corner
= x grows to the right and y grows downwards, the opposite of graphs in maths.

## Exercises

E: On a 128 × 64 screen, what are the coordinates of the centre pixel and of the bottom left one?
S: The centre is about (64, 32). The bottom left is (0, 63).

E: How many characters of the default font fit on a line with `setTextSize(3)` on 128 pixels?
S: Each character is 6 × 3 = 18 pixels wide. 128 / 18 gives 7 characters.

E: You draw on an OLED but the screen also shows the remains of the previous drawing. What is missing?
S: The call to `clearDisplay()` at the start of each drawing cycle.

=== touch-and-menus | Touch and Menus
A screen that shows data is useful.
A screen you can interact with becomes an interface.
You need a way to receive commands, that is buttons, an encoder or touch, and a tidy way to decide what to show.

## The three inputs

| Input | Pins | Suited to |
| --- | --- | --- |
| Three buttons (up, down, OK) | 3 | Simple menus, sturdy |
| Rotary encoder with push button | 3 | Scrolling lists and setting values |
| Touch | SPI or I2C bus | Interfaces with on-screen buttons |

## A menu is a state machine

A menu looks complicated until you see it as a [state machine](@millis).
Two variables are enough.

- The **selected item**.
- The **state**: am I scrolling the menu, or editing a value?

{{demo:menu}}

```cpp
const char *ITEMS[] = {"Brightness", "Volume", "Wi-Fi", "About"};
const int NUM_ITEMS = 4;

int values[NUM_ITEMS] = {70, 40, 1, 0};
int item = 0;
bool editing = false;

void pressed(int key) {   // -1 = up, +1 = down, 0 = OK
  if (key == 0) {
    editing = !editing;   // OK enters and leaves editing
  } else if (!editing) {
    item = (item + key + NUM_ITEMS) % NUM_ITEMS;   // scrolls, wrapping to the top after the last one
  } else {
    values[item] = constrain(values[item] - key * 10, 0, 100);
  }
  drawMenu();   // redraws only when something has changed
}

void drawMenu() {
  display.clearDisplay();
  for (int i = 0; i < NUM_ITEMS; i++) {
    int y = i * 16;
    if (i == item) {   // the selected item is shown inverted
      display.fillRect(0, y, 128, 16, SSD1306_WHITE);
      display.setTextColor(SSD1306_BLACK);
    } else {
      display.setTextColor(SSD1306_WHITE);
    }
    display.setCursor(4, y + 4);
    display.print(ITEMS[i]);
    display.setCursor(96, y + 4);
    display.print(values[i]);
  }
  display.display();
}
```

Two things to notice.
The screen is redrawn only after a press, not on every pass of `loop()`.
And the logic (what changes) is separate from the drawing (how it looks): that is what lets the interface grow without getting lost.

## Menus longer than the screen

If there are more items than rows available, you need a third variable: the first visible item.

```cpp
if (item < firstVisible) firstVisible = item;                      // the selection went off the top
if (item >= firstVisible + ROWS) firstVisible = item - ROWS + 1;   // or off the bottom
```

Then you draw only the items from `firstVisible` to `firstVisible + ROWS − 1`.

## The rotary encoder

An encoder has two outputs, A and B, which change one after the other at each click.
Which of the two changes first gives the direction.

```cpp
const int PIN_A = 2, PIN_B = 3;
volatile int clicks = 0;

void readEncoder() {   // called on every falling edge of A
  if (digitalRead(PIN_B) == HIGH) clicks++;
  else clicks--;
}

void setup() {
  pinMode(PIN_A, INPUT_PULLUP);
  pinMode(PIN_B, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_A), readEncoder, FALLING);
}
```

In `loop()` you compare `clicks` with its previous value and call `pressed(+1)` or `pressed(-1)`.
Mechanical encoders bounce: a 100 nF capacitor between each output and ground helps a lot.

## Resistive touch

Two transparent conductive sheets separated by a thin layer of air.
Pressing makes the sheets touch at one point, and an IC such as the **XPT2046** measures the position as two voltages.

- It works with any object, even with gloves.
- It recognizes one touch at a time and needs pressure.
- It returns raw values from 0 to 4095, which must be **calibrated**.

## Calibrating

Raw values do not correspond to pixels.
You measure what the touch returns when you press two opposite corners of the screen, then convert with `map()`.

```cpp
#include <XPT2046_Touchscreen.h>

XPT2046_Touchscreen touch(T_CS, T_IRQ);

// values read by touching the corners: they differ from panel to panel
const int X_MIN = 300, X_MAX = 3800, Y_MIN = 250, Y_MAX = 3750;

bool readTouch(int &x, int &y) {
  if (!touch.touched()) return false;
  TS_Point p = touch.getPoint();
  x = constrain(map(p.x, X_MIN, X_MAX, 0, 319), 0, 319);
  y = constrain(map(p.y, Y_MIN, Y_MAX, 0, 239), 0, 239);
  return true;
}
```

If an axis comes out flipped, swap that axis's MIN and MAX values.

## Capacitive touch

This is the kind on phones.
A grid of electrodes under the glass senses the change in [capacitance](@come-funziona-un-sensore) caused by the finger.

- A light touch is enough, and it recognizes several fingers at once.
- It does not work with ordinary gloves or with water drops.
- The controller, for example an FT6236 or a GT911, returns coordinates over I2C already in pixels.

## On-screen buttons

A button is a drawn rectangle and a check on the coordinates.

```cpp
struct Button { int x, y, w, h; const char *label; };

Button turnOn = {20, 180, 120, 44, "Turn on"};

void draw(const Button &p, uint16_t color) {
  tft.fillRoundRect(p.x, p.y, p.w, p.h, 8, color);
  tft.setTextColor(TFT_WHITE);
  tft.drawCentreString(p.label, p.x + p.w / 2, p.y + p.h / 2 - 8, 2);
}

bool inside(const Button &p, int x, int y) {
  return x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h;
}
```

Three rules make a touch interface usable.

- **Large targets**: at least 40 pixels a side on a 2.8 inch screen.
- **Visual feedback**: the button changes colour while pressed.
- **Act on release**, not on press, and only once per touch.

## Several screens

When the interface has several pages, the current screen is a state.

```cpp
enum Screen { MAIN, SETTINGS, CHART };
Screen screen = MAIN;

void goTo(Screen next) {
  screen = next;
  tft.fillScreen(TFT_BLACK);   // everything is cleared only when the page changes
  drawScreen();
}
```

## LVGL

Drawing every button by hand is fine for small interfaces.
For something richer there is **LVGL**, a library that provides ready-made buttons, sliders, lists, charts, keyboards and animations.

You describe the objects and what happens when they are touched.
The library takes care of drawing them, updating only the parts that changed and handling touch.
It needs more memory: it suits the ESP32, not an Arduino Uno.

Q: Why is it worth handling a menu as a state machine?
- Because it uses less memory
- Because it is compulsory with touch displays
+ Because at every moment you know which screen you are on and which commands apply
= Every screen is a state, every touch a move from one state to another.

## Exercises

E: In a menu with 6 items, which expression makes the selection wrap to the first item after the last?
S: `item = (item + 1) % 6;`. To go backwards without negative numbers: `item = (item + 5) % 6;`.

E: Your resistive touch returns coordinates with x flipped. How do you fix it?
S: By swapping the X_MIN and X_MAX calibration values in the call to `map()`.

E: An on-screen button runs its action ten times on a single touch. Why?
S: The program acts on every pass of `loop()` while the finger is down. Act only on the change from "not touched" to "touched", or on release.

=== images-and-animations | Images and Animations
Text and rectangles are enough for a thermometer.
For an icon, a logo or a face that moves you need images, and to move them without flicker you need a couple of techniques.

## Monochrome bitmaps

On a single-colour display an image is a sequence of bits: 1 lit, 0 dark.
Each row is packed into bytes.

```cpp
// an 8 × 8 heart: each byte is a row, each bit a pixel
const unsigned char HEART[] PROGMEM = {
  0b01100110,
  0b11111111,
  0b11111111,
  0b11111111,
  0b01111110,
  0b00111100,
  0b00011000,
  0b00000000
};

display.drawBitmap(60, 28, HEART, 8, 8, SSD1306_WHITE);   // x, y, data, width, height, colour
```

`PROGMEM` keeps the image in flash memory rather than RAM.
On an Arduino Uno that is essential.

To convert a real image use a tool such as **image2cpp**, which produces the array to paste into the sketch.

Here you can draw an icon and get the array ready-made.

{{demo:bitmap}}

Every row of the grid becomes two bytes, and every lit dot is a bit set to 1.
The first row of the heart, for example, is all off: 0x00, 0x00.
The same drawing, on the right, moves on a display: lower the frames per second and the motion turns jerky.

## How much an image takes

```
monochrome: width × height / 8 bytes
RGB565:     width × height × 2 bytes
```

| Image | Monochrome | RGB565 |
| --- | --- | --- |
| 32 × 32 icon | 128 bytes | 2 kB |
| 128 × 64 | 1 kB | 16 kB |
| 240 × 240 | 7.2 kB | 115 kB |
| 320 × 240 | 9.6 kB | 154 kB |

A full-screen colour image does not fit in the RAM of many microcontrollers.
It is kept in flash, and drawn by reading it from there.

## Colour images

```cpp
// LOGO is a uint16_t array in RGB565 format, 64 wide and 64 high
tft.pushImage(88, 40, 64, 64, LOGO);
```

For photographs the **JPEG** format is better, being far more compact.
Save the file on the SD card or in flash, and a library such as `TJpg_Decoder` decodes it block by block as it draws.

## Flicker

The naive way to animate something is to erase everything and redraw.

```cpp
tft.fillScreen(TFT_BLACK);   // for an instant the screen is black
tft.fillCircle(x, y, 10, TFT_ORANGE);
```

On a TFT every command reaches the screen at once.
Between the erase and the new drawing the eye sees an empty screen: that is flicker.

There are three remedies, from the simplest to the most effective.

## Redrawing only what changes

Erase the object at its old position and redraw it at the new one.

```cpp
tft.fillCircle(oldX, oldY, 10, TFT_BLACK);   // erases only the ball
tft.fillCircle(x, y, 10, TFT_ORANGE);
oldX = x;
oldY = y;
```

For numbers, just write the text with a background colour.

```cpp
tft.setTextColor(TFT_WHITE, TFT_BLACK);   // second colour: the background
tft.setTextPadding(80);                   // the width to cover every time
tft.drawString(String(value), 20, 40, 4);
```

## Sprites

A **sprite** is a small screen in memory.
You draw into it at leisure, then transfer it to the display in one go.
The eye sees only the finished image.

```cpp
#include <TFT_eSPI.h>

TFT_eSPI tft;
TFT_eSprite sprite = TFT_eSprite(&tft);

void setup() {
  tft.init();
  tft.fillScreen(TFT_BLACK);
  sprite.createSprite(120, 120);   // 120 × 120 × 2 = 28.8 kB of RAM
}

void loop() {
  static float angle = 0;
  sprite.fillSprite(TFT_BLACK);   // all of this happens in memory
  sprite.drawCircle(60, 60, 55, TFT_WHITE);
  sprite.fillCircle(60 + 45 * cos(angle), 60 + 45 * sin(angle), 8, TFT_ORANGE);
  sprite.pushSprite(60, 100);   // and it reaches the screen all at once
  angle += 0.1;
}
```

This is the **double buffer** technique, the same one an OLED already uses with `display()`.

## How many frames per second

Speed depends above all on how many pixels you send to the display.

A 320 × 240 colour screen is 153 600 bytes.
With SPI at 40 MHz about 5 MB pass per second: in theory some thirty full screens.
In practice fewer, because you also have to work out what to draw.

To measure:

```cpp
unsigned long start = millis();
drawFrame();
Serial.println(1000.0 / (millis() - start));   // frames per second
```

For a smooth animation 20-30 frames per second is enough.

## Moving things well

**Use time, not frames.**
If you move an object 2 pixels per pass, its speed depends on how fast the program runs.
Better to compute the displacement from the elapsed time.

```cpp
unsigned long now = millis();
float dt = (now - lastFrame) / 1000.0;   // seconds since the last frame
lastFrame = now;
x += speed * dt;   // speed in pixels per second
```

**Soften the starts and the stops.**
A constant-speed movement looks mechanical.
An *easing* curve makes it natural.

```cpp
float easeInOut(float t) {   // t from 0 to 1
  return t * t * (3 - 2 * t);
}

float x = start + (finish - start) * easeInOut(progress);
```

## An expressive face

The eyes of a desk robot are two rounded rectangles.
The whole expression lives in a few numbers.

```cpp
struct Eyes { float openness; float gazeX; float tilt; };

void drawEyes(const Eyes &o) {
  sprite.fillSprite(TFT_BLACK);
  int h = 60 * o.openness;   // 1 = open, 0 = closed
  for (int side = -1; side <= 1; side += 2) {
    int cx = 120 + side * 50 + o.gazeX * 15;
    sprite.fillRoundRect(cx - 25, 120 - h / 2, 50, max(h, 6), 12, TFT_CYAN);
  }
  sprite.pushSprite(0, 0);
}
```

For a blink, `openness` drops from 1 to 0 and back in 150 milliseconds, at random intervals between two and six seconds.
To go from one expression to another you interpolate the numbers with easing: that is how a few parameters give the impression of a character.

## Frame animations

For hand-drawn animations you keep a series of bitmaps and show them in sequence.

```cpp
const unsigned char *const FRAMES[] = {WALK_1, WALK_2, WALK_3, WALK_4};

int idx = (millis() / 120) % 4;   // one frame every 120 ms
display.clearDisplay();
display.drawBitmap(48, 16, FRAMES[idx], 32, 32, SSD1306_WHITE);
display.display();
```

The limit is memory: every frame takes space in flash.

Q: How many bytes does a monochrome image of 16 × 16 dots take?
- 256
+ 32
- 16
= Every dot is one bit: 256 bits divided by 8 makes 32 bytes.

## Exercises

E: How much memory does a 100 × 80 pixel RGB565 image take?
S: 100 × 80 × 2 = 16 000 bytes, about 16 kB.

E: A number on a TFT leaves traces of the previous digits. What is the simplest fix?
S: Write the text giving a background colour too, with `setTextColor(colour, background)`, and fix a width with `setTextPadding()`.

E: Why compute movement from elapsed time and not from a fixed value per frame?
S: The length of a frame varies with the program's load. Using time, the object moves at the same speed even when the frame rate changes.
