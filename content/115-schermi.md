# Schermi e interfacce
> Disegnare su un display, leggere un touch, costruire un menu, mostrare immagini e animazioni.

=== disegnare-sullo-schermo | Disegnare sullo schermo
Collegare un display è la parte facile.
Farci comparire quello che hai in mente richiede di capire come è fatto uno schermo dal punto di vista del programma: una griglia di pixel, un sistema di coordinate, e poche funzioni per disegnare.

## La griglia

Uno schermo è una griglia di pixel.
Un OLED da 0,96 pollici ne ha 128 in larghezza e 64 in altezza.
Un TFT comune ne ha 240 × 320.

Ogni pixel ha due coordinate, **x** e **y**.

- L'origine **(0, 0)** è l'angolo in alto a sinistra.
- La **x** cresce verso destra.
- La **y** cresce verso il **basso**, al contrario dei grafici di matematica.

L'ultimo pixel in basso a destra di un 128 × 64 è (127, 63), perché si conta da zero.

{{demo:pixels}}

## Le primitive

Tutte le librerie grafiche offrono le stesse funzioni di base.
Questi sono i nomi usati da Adafruit GFX, la più diffusa.

| Funzione | Disegna |
| --- | --- |
| `drawPixel(x, y, colore)` | Un pixel |
| `drawLine(x0, y0, x1, y1, colore)` | Una linea tra due punti |
| `drawRect(x, y, w, h, colore)` | Il contorno di un rettangolo |
| `fillRect(x, y, w, h, colore)` | Un rettangolo pieno |
| `drawCircle(x, y, r, colore)` | Una circonferenza con centro in (x, y) |
| `fillCircle(x, y, r, colore)` | Un cerchio pieno |
| `drawRoundRect(x, y, w, h, r, colore)` | Un rettangolo con gli angoli arrotondati |
| `fillTriangle(x0, y0, x1, y1, x2, y2, colore)` | Un triangolo pieno |
| `fillScreen(colore)` | Tutto lo schermo |

Per i rettangoli, x e y sono l'angolo in alto a sinistra, w e h la larghezza e l'altezza.

## Il testo

```cpp
display.setTextSize(2);                 // moltiplica il font di base 6 × 8
display.setTextColor(SSD1306_WHITE);
display.setCursor(10, 20);              // angolo in alto a sinistra del testo
display.print("23.5 C");
```

Il font predefinito è largo 6 pixel e alto 8, spazio compreso.
Con `setTextSize(2)` ogni carattere occupa 12 × 16 pixel.
Su 128 pixel di larghezza entrano 21 caratteri a dimensione 1 e 10 a dimensione 2.

Per centrare una scritta bisogna conoscerne la larghezza.

```cpp
void stampaCentrato(const char *testo, int y) {
  int16_t x1, y1;
  uint16_t w, h;
  display.getTextBounds(testo, 0, 0, &x1, &y1, &w, &h);   // misura il testo
  display.setCursor((display.width() - w) / 2, y);
  display.print(testo);
}
```

I font più belli si caricano con `setFont()`.
Con quelli, il cursore indica la **linea di base** del testo e non più l'angolo in alto.

## Il colore

Su un display monocromatico i colori sono due: acceso e spento.

Su un TFT ogni pixel occupa 16 bit, nel formato **RGB565**: 5 bit di rosso, 6 di verde, 5 di blu.
Il verde ne ha uno in più perché l'occhio è più sensibile al verde.

{{demo:rgb565}}

```cpp
uint16_t arancione = tft.color565(254, 139, 60);   // da tre valori a 8 bit a un valore a 16 bit
tft.fillRect(0, 0, 100, 40, arancione);
```

Le librerie definiscono già i colori comuni: `TFT_BLACK`, `TFT_WHITE`, `TFT_RED`, `TFT_GREEN`, `TFT_BLUE`, `TFT_YELLOW`.

## Il buffer

Su un OLED le funzioni di disegno scrivono in una copia dello schermo tenuta in RAM.
Lo schermo vero cambia solo quando chiami `display()`.

Il ciclo è sempre lo stesso.

```cpp
display.clearDisplay();     // 1. cancella il buffer
// ... 2. disegna tutto ...
display.display();          // 3. manda il buffer allo schermo
```

Il vantaggio è che lo schermo passa da un'immagine completa alla successiva, senza far vedere le fasi intermedie.

Su un TFT di solito non c'è buffer: ogni funzione scrive subito sullo schermo.
Cancellare tutto e ridisegnare produce uno sfarfallio evidente.
Come evitarlo lo vediamo nel capitolo su [immagini e animazioni](@immagini-e-animazioni).

## Ruotare lo schermo

```cpp
display.setRotation(1);   // 0, 1, 2 o 3: passi di 90 gradi
```

La rotazione cambia anche larghezza e altezza: usa sempre `display.width()` e `display.height()` invece dei numeri fissi.

## Un indicatore a barra

```cpp
void barra(int x, int y, int w, int h, int percento) {
  display.drawRect(x, y, w, h, SSD1306_WHITE);                         // il contorno
  int pieno = (w - 4) * constrain(percento, 0, 100) / 100;
  display.fillRect(x + 2, y + 2, pieno, h - 4, SSD1306_WHITE);         // il riempimento
}
```

## Un grafico che scorre

Per mostrare l'andamento di un sensore si tiene un array con le ultime letture, una per colonna.

```cpp
const int LARGHEZZA = 128;
uint8_t storia[LARGHEZZA];      // un valore da 0 a 63 per ogni colonna
int posizione = 0;

void aggiungi(int lettura) {    // lettura da 0 a 1023
  storia[posizione] = map(lettura, 0, 1023, 63, 0);    // la y è capovolta: 0 è in alto
  posizione = (posizione + 1) % LARGHEZZA;
}

void disegnaGrafico() {
  display.clearDisplay();
  for (int x = 1; x < LARGHEZZA; x++) {
    int a = storia[(posizione + x - 1) % LARGHEZZA];
    int b = storia[(posizione + x) % LARGHEZZA];
    display.drawLine(x - 1, a, x, b, SSD1306_WHITE);
  }
  display.display();
}
```

L'array è usato come un anello: la posizione più vecchia viene sovrascritta dalla nuova lettura.

## Le librerie

| Libreria | Per | Note |
| --- | --- | --- |
| Adafruit GFX + driver | OLED, TFT, e-paper | La più semplice, uguale su tutti i display |
| U8g2 | Display monocromatici | Moltissimi controller e font, può usare poca RAM |
| TFT_eSPI | TFT a colori su ESP32 | Molto veloce, con gli sprite |
| LovyanGFX | TFT a colori | Veloce, riconosce molte schede con display integrato |
| LVGL | Interfacce complete | Pulsanti, liste, grafici, animazioni, temi |

Q: Dov'è il punto (0, 0) su un display?
+ Nell'angolo in alto a sinistra
- Al centro
- Nell'angolo in basso a sinistra
= La x cresce verso destra e la y verso il basso, al contrario dei grafici di matematica.

## Esercizi

E: Su uno schermo 128 × 64, quali sono le coordinate del pixel al centro e di quello in basso a sinistra?
S: Il centro è circa (64, 32). In basso a sinistra c'è (0, 63).

E: Quanti caratteri del font predefinito entrano in una riga con `setTextSize(3)` su 128 pixel?
S: Ogni carattere è largo 6 × 3 = 18 pixel. 128 / 18 dà 7 caratteri.

E: Disegni su un OLED ma lo schermo mostra anche i resti del disegno precedente. Che cosa manca?
S: La chiamata a `clearDisplay()` all'inizio di ogni ciclo di disegno.

=== touch-e-menu | Touch e menu
Uno schermo che mostra dati è utile.
Uno schermo con cui si può interagire diventa un'interfaccia.
Servono un modo per ricevere i comandi, cioè pulsanti, encoder o touch, e un modo ordinato per decidere che cosa mostrare.

## I tre ingressi

| Ingresso | Pin | Adatto a |
| --- | --- | --- |
| Tre pulsanti (su, giù, OK) | 3 | Menu semplici, robusto |
| Encoder rotativo con pulsante | 3 | Scorrere liste e regolare valori |
| Touch | bus SPI o I2C | Interfacce con pulsanti a schermo |

## Un menu è una macchina a stati

Un menu sembra complicato finché non lo si guarda come una [macchina a stati](@millis).
Bastano due variabili.

- La **voce selezionata**.
- Lo **stato**: sto scorrendo il menu, o sto modificando un valore?

{{demo:menu}}

```cpp
const char *VOCI[] = {"Luminosita", "Volume", "Wi-Fi", "Info"};
const int NUM_VOCI = 4;

int valori[NUM_VOCI] = {70, 40, 1, 0};
int voce = 0;
bool modifica = false;

void premuto(int tasto) {            // -1 = su, +1 = giù, 0 = OK
  if (tasto == 0) {
    modifica = !modifica;            // OK entra ed esce dalla modifica
  } else if (!modifica) {
    voce = (voce + tasto + NUM_VOCI) % NUM_VOCI;               // scorre, tornando in cima dopo l'ultima
  } else {
    valori[voce] = constrain(valori[voce] - tasto * 10, 0, 100);
  }
  disegnaMenu();                     // ridisegna solo quando qualcosa è cambiato
}

void disegnaMenu() {
  display.clearDisplay();
  for (int i = 0; i < NUM_VOCI; i++) {
    int y = i * 16;
    if (i == voce) {                                           // la voce selezionata è in negativo
      display.fillRect(0, y, 128, 16, SSD1306_WHITE);
      display.setTextColor(SSD1306_BLACK);
    } else {
      display.setTextColor(SSD1306_WHITE);
    }
    display.setCursor(4, y + 4);
    display.print(VOCI[i]);
    display.setCursor(96, y + 4);
    display.print(valori[i]);
  }
  display.display();
}
```

Due cose da notare.
Lo schermo viene ridisegnato solo dopo una pressione, non a ogni giro del `loop()`.
E la logica (che cosa cambia) è separata dal disegno (come appare): è ciò che permette di far crescere l'interfaccia senza perdersi.

## Menu più lunghi dello schermo

Se le voci sono più delle righe disponibili, serve una terza variabile: la prima voce visibile.

```cpp
if (voce < prima) prima = voce;                       // la selezione è uscita in alto
if (voce >= prima + RIGHE) prima = voce - RIGHE + 1;  // o in basso
```

Poi si disegnano solo le voci da `prima` a `prima + RIGHE − 1`.

## L'encoder rotativo

Un encoder ha due uscite, A e B, che cambiano una dopo l'altra a ogni scatto.
Quale delle due cambia per prima dice il verso.

```cpp
const int PIN_A = 2, PIN_B = 3;
volatile int scatti = 0;

void leggiEncoder() {                       // chiamata a ogni fronte di discesa di A
  if (digitalRead(PIN_B) == HIGH) scatti++;
  else scatti--;
}

void setup() {
  pinMode(PIN_A, INPUT_PULLUP);
  pinMode(PIN_B, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_A), leggiEncoder, FALLING);
}
```

Nel `loop()` si confronta `scatti` con il valore precedente e si chiama `premuto(+1)` o `premuto(-1)`.
Gli encoder meccanici rimbalzano: un condensatore da 100 nF tra ogni uscita e massa aiuta molto.

## Il touch resistivo

Due fogli conduttivi trasparenti separati da un sottile strato d'aria.
Premendo, i fogli si toccano in un punto, e un integrato come l'**XPT2046** misura la posizione come due tensioni.

- Funziona con qualunque oggetto, anche con i guanti.
- Riconosce un solo tocco alla volta e richiede una pressione.
- Restituisce valori grezzi da 0 a 4095, che vanno **calibrati**.

## Calibrare

I valori grezzi non corrispondono ai pixel.
Si misura che cosa restituisce il touch toccando due angoli opposti dello schermo, poi si converte con `map()`.

```cpp
#include <XPT2046_Touchscreen.h>

XPT2046_Touchscreen touch(T_CS, T_IRQ);

// valori letti toccando gli angoli: cambiano da un pannello all'altro
const int X_MIN = 300, X_MAX = 3800, Y_MIN = 250, Y_MAX = 3750;

bool leggiTocco(int &x, int &y) {
  if (!touch.touched()) return false;
  TS_Point p = touch.getPoint();
  x = constrain(map(p.x, X_MIN, X_MAX, 0, 319), 0, 319);
  y = constrain(map(p.y, Y_MIN, Y_MAX, 0, 239), 0, 239);
  return true;
}
```

Se un asse risulta capovolto, si scambiano i due valori MIN e MAX di quell'asse.

## Il touch capacitivo

È quello dei telefoni.
Una griglia di elettrodi sotto il vetro rileva la variazione di [capacità](@come-funziona-un-sensore) causata dal dito.

- Basta sfiorare, e riconosce più dita insieme.
- Non funziona con i guanti normali né con le gocce d'acqua.
- Il controller, per esempio un FT6236 o un GT911, restituisce via I2C le coordinate già in pixel.

## I pulsanti a schermo

Un pulsante è un rettangolo disegnato e un controllo sulle coordinate.

```cpp
struct Pulsante { int x, y, w, h; const char *etichetta; };

Pulsante accendi = {20, 180, 120, 44, "Accendi"};

void disegna(const Pulsante &p, uint16_t colore) {
  tft.fillRoundRect(p.x, p.y, p.w, p.h, 8, colore);
  tft.setTextColor(TFT_WHITE);
  tft.drawCentreString(p.etichetta, p.x + p.w / 2, p.y + p.h / 2 - 8, 2);
}

bool dentro(const Pulsante &p, int x, int y) {
  return x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h;
}
```

Tre regole rendono un'interfaccia touch usabile.

- **Bersagli grandi**: almeno 40 pixel di lato su uno schermo da 2,8 pollici.
- **Risposta visiva**: il pulsante cambia colore mentre è premuto.
- **Agire al rilascio**, non alla pressione, e una volta sola per tocco.

## Più schermate

Quando l'interfaccia ha più pagine, la schermata corrente è uno stato.

```cpp
enum Schermata { PRINCIPALE, IMPOSTAZIONI, GRAFICO };
Schermata schermata = PRINCIPALE;

void vaiA(Schermata nuova) {
  schermata = nuova;
  tft.fillScreen(TFT_BLACK);      // si cancella tutto solo al cambio di pagina
  disegnaSchermata();
}
```

## LVGL

Disegnare a mano ogni pulsante va bene per interfacce piccole.
Per qualcosa di più ricco esiste **LVGL**, una libreria che fornisce pulsanti, cursori, liste, grafici, tastiere e animazioni già pronti.

Tu descrivi gli oggetti e che cosa succede quando vengono toccati.
La libreria si occupa di disegnarli, di aggiornare solo le parti cambiate e di gestire il tocco.
Richiede più memoria: è adatta all'ESP32, non a un Arduino Uno.

Q: Perché conviene gestire un menu come macchina a stati?
- Perché usa meno memoria
- Perché è obbligatorio con i display touch
+ Perché in ogni momento si sa in quale schermata si è e quali comandi valgono
= Ogni schermata è uno stato, ogni tocco un passaggio da uno stato all'altro.

## Esercizi

E: In un menu con 6 voci, che espressione fa tornare la selezione alla prima voce dopo l'ultima?
S: `voce = (voce + 1) % 6;`. Per andare all'indietro senza numeri negativi: `voce = (voce + 5) % 6;`.

E: Il tuo touch resistivo restituisce coordinate con la x capovolta. Come rimedi?
S: Scambiando i valori di calibrazione X_MIN e X_MAX nella chiamata a `map()`.

E: Un pulsante a schermo esegue la sua azione dieci volte con un solo tocco. Perché?
S: Il programma agisce a ogni giro del `loop()` in cui il dito è appoggiato. Bisogna agire solo sul passaggio da "non toccato" a "toccato", o al rilascio.

=== immagini-e-animazioni | Immagini e animazioni
Testo e rettangoli bastano per un termometro.
Per un'icona, un logo o una faccia che si muove servono le immagini, e per muoverle senza sfarfallio servono un paio di tecniche.

## Le bitmap monocromatiche

Su un display a un colore un'immagine è una sequenza di bit: 1 acceso, 0 spento.
Ogni riga è impacchettata in byte.

```cpp
// un cuore 8 × 8: ogni byte è una riga, ogni bit un pixel
const unsigned char CUORE[] PROGMEM = {
  0b01100110,
  0b11111111,
  0b11111111,
  0b11111111,
  0b01111110,
  0b00111100,
  0b00011000,
  0b00000000
};

display.drawBitmap(60, 28, CUORE, 8, 8, SSD1306_WHITE);   // x, y, dati, larghezza, altezza, colore
```

`PROGMEM` tiene l'immagine nella memoria flash invece che nella RAM.
Su un Arduino Uno è indispensabile.

Per convertire un'immagine vera si usa uno strumento come **image2cpp**, che produce l'array da incollare nello sketch.

Qui puoi disegnare un'icona e ottenere l'array già pronto.

{{demo:bitmap}}

Ogni riga della griglia diventa due byte, e ogni punto acceso è un bit a 1.
La prima riga del cuore, per esempio, è tutta spenta: 0x00, 0x00.
Lo stesso disegno, a destra, si muove su un display: abbassa i fotogrammi al secondo e il movimento diventa a scatti.

## Quanto occupa un'immagine

```
monocromatica: larghezza × altezza / 8 byte
RGB565:        larghezza × altezza × 2 byte
```

| Immagine | Monocromatica | RGB565 |
| --- | --- | --- |
| Icona 32 × 32 | 128 byte | 2 kB |
| 128 × 64 | 1 kB | 16 kB |
| 240 × 240 | 7,2 kB | 115 kB |
| 320 × 240 | 9,6 kB | 154 kB |

Un'immagine a schermo intero a colori non entra nella RAM di molti microcontrollori.
Si tiene nella flash, e si disegna leggendola da lì.

## Immagini a colori

```cpp
// LOGO è un array di uint16_t in formato RGB565, largo 64 e alto 64
tft.pushImage(88, 40, 64, 64, LOGO);
```

Per le fotografie conviene il formato **JPEG**, molto più compatto.
Si salva il file sulla scheda SD o nella flash, e una libreria come `TJpg_Decoder` lo decodifica a blocchi mentre lo disegna.

## Lo sfarfallio

Il modo ingenuo di animare qualcosa è cancellare tutto e ridisegnare.

```cpp
tft.fillScreen(TFT_BLACK);        // per un istante lo schermo è nero
tft.fillCircle(x, y, 10, TFT_ORANGE);
```

Su un TFT ogni comando arriva subito sullo schermo.
Tra la cancellazione e il nuovo disegno l'occhio vede lo schermo vuoto: è lo sfarfallio.

Ci sono tre rimedi, dal più semplice al più efficace.

## Ridisegnare solo ciò che cambia

Si cancella l'oggetto nella vecchia posizione e lo si ridisegna nella nuova.

```cpp
tft.fillCircle(vecchiaX, vecchiaY, 10, TFT_BLACK);   // cancella solo la pallina
tft.fillCircle(x, y, 10, TFT_ORANGE);
vecchiaX = x;
vecchiaY = y;
```

Per i numeri, basta scrivere il testo con il colore di sfondo.

```cpp
tft.setTextColor(TFT_WHITE, TFT_BLACK);   // secondo colore: lo sfondo
tft.setTextPadding(80);                   // larghezza da coprire sempre
tft.drawString(String(valore), 20, 40, 4);
```

## Gli sprite

Uno **sprite** è un piccolo schermo in memoria.
Ci disegni dentro con calma, poi lo trasferisci sul display in un colpo solo.
L'occhio vede solo l'immagine finita.

```cpp
#include <TFT_eSPI.h>

TFT_eSPI tft;
TFT_eSprite sprite = TFT_eSprite(&tft);

void setup() {
  tft.init();
  tft.fillScreen(TFT_BLACK);
  sprite.createSprite(120, 120);           // 120 × 120 × 2 = 28,8 kB di RAM
}

void loop() {
  static float angolo = 0;
  sprite.fillSprite(TFT_BLACK);            // tutto questo avviene in memoria
  sprite.drawCircle(60, 60, 55, TFT_WHITE);
  sprite.fillCircle(60 + 45 * cos(angolo), 60 + 45 * sin(angolo), 8, TFT_ORANGE);
  sprite.pushSprite(60, 100);              // e arriva sullo schermo tutto insieme
  angolo += 0.1;
}
```

È la tecnica del **doppio buffer**, la stessa che un OLED usa già con `display()`.

## Quanti fotogrammi al secondo

La velocità dipende soprattutto da quanti pixel mandi al display.

Uno schermo 320 × 240 a colori sono 153 600 byte.
Con l'SPI a 40 MHz passano circa 5 MB al secondo: in teoria una trentina di schermi interi.
In pratica meno, perché bisogna anche calcolare che cosa disegnare.

Per misurare:

```cpp
unsigned long inizio = millis();
disegnaFotogramma();
Serial.println(1000.0 / (millis() - inizio));   // fotogrammi al secondo
```

Per un'animazione fluida bastano 20-30 fotogrammi al secondo.

## Muovere le cose bene

**Usa il tempo, non i fotogrammi.**
Se sposti un oggetto di 2 pixel a ogni giro, la sua velocità dipende da quanto è veloce il programma.
Meglio calcolare lo spostamento dal tempo trascorso.

```cpp
unsigned long adesso = millis();
float dt = (adesso - ultimoFotogramma) / 1000.0;   // secondi dall'ultimo fotogramma
ultimoFotogramma = adesso;
x += velocita * dt;                                // velocità in pixel al secondo
```

**Ammorbidisci le partenze e gli arrivi.**
Un movimento a velocità costante sembra meccanico.
Una curva di *easing* lo rende naturale.

```cpp
float easeInOut(float t) {             // t da 0 a 1
  return t * t * (3 - 2 * t);
}

float x = inizio + (fine - inizio) * easeInOut(progresso);
```

## Una faccia espressiva

Gli occhi di un robot da scrivania sono due rettangoli arrotondati.
Tutta l'espressione sta in pochi numeri.

```cpp
struct Occhi { float apertura; float sguardoX; float inclinazione; };

void disegnaOcchi(const Occhi &o) {
  sprite.fillSprite(TFT_BLACK);
  int h = 60 * o.apertura;                          // 1 = aperti, 0 = chiusi
  for (int lato = -1; lato <= 1; lato += 2) {
    int cx = 120 + lato * 50 + o.sguardoX * 15;
    sprite.fillRoundRect(cx - 25, 120 - h / 2, 50, max(h, 6), 12, TFT_CYAN);
  }
  sprite.pushSprite(0, 0);
}
```

Per un battito di ciglia, `apertura` scende da 1 a 0 e risale in 150 millisecondi, a intervalli casuali tra due e sei secondi.
Per passare da un'espressione all'altra si interpolano i numeri con l'easing: è così che pochi parametri danno l'impressione di un carattere.

## Le animazioni a fotogrammi

Per animazioni disegnate a mano si tiene una serie di bitmap e le si mostra in sequenza.

```cpp
const unsigned char *const FOTOGRAMMI[] = {CAMMINA_1, CAMMINA_2, CAMMINA_3, CAMMINA_4};

int indice = (millis() / 120) % 4;      // un fotogramma ogni 120 ms
display.clearDisplay();
display.drawBitmap(48, 16, FOTOGRAMMI[indice], 32, 32, SSD1306_WHITE);
display.display();
```

Il limite è la memoria: ogni fotogramma occupa spazio nella flash.

Q: Quanti byte occupa un'immagine monocromatica di 16 × 16 punti?
- 256
+ 32
- 16
= Ogni punto è un bit: 256 bit diviso 8 fa 32 byte.

## Esercizi

E: Quanta memoria occupa un'immagine RGB565 da 100 × 80 pixel?
S: 100 × 80 × 2 = 16 000 byte, circa 16 kB.

E: Un numero su un TFT lascia tracce delle cifre precedenti. Qual è il rimedio più semplice?
S: Scrivere il testo indicando anche il colore di sfondo, con `setTextColor(colore, sfondo)`, e fissare una larghezza con `setTextPadding()`.

E: Perché conviene calcolare il movimento dal tempo trascorso e non da un valore fisso per fotogramma?
S: La durata di un fotogramma cambia con il carico del programma. Usando il tempo, l'oggetto si muove alla stessa velocità anche se i fotogrammi al secondo variano.
