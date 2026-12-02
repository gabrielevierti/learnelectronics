# Attuatori
> Agire sul mondo: relè, motori, servo, display e LED indirizzabili.

=== rele-e-carichi | Relè e carichi
Un pin eroga 20 mA a 5 V.
Una pompa, una lampada o un'elettrovalvola vogliono molto di più, spesso a tensioni diverse.
Tra il microcontrollore e il carico serve sempre qualcosa che faccia da interruttore comandato.

## Le tre strade

| Soluzione | Adatta a | Limiti |
| --- | --- | --- |
| Transistor BJT | Carichi in continua fino a circa 500 mA | Scalda con correnti alte |
| MOSFET | Carichi in continua, anche molti ampere, con PWM | Solo continua |
| Relè | Qualunque carico, anche a 230 V in alternata | Lento, meccanico, rumoroso |

Per i carichi in continua il [MOSFET](@mosfet) è quasi sempre la scelta migliore.
Il relè serve quando il carico è in alternata o deve restare completamente isolato.

## Il relè

Un relè è un interruttore azionato da un elettromagnete.
Una piccola corrente nella **bobina** attira una lamella, che chiude o apre i **contatti**.

Bobina e contatti sono isolati tra loro: il circuito di comando e quello di potenza non si toccano.

I contatti hanno tre terminali.

| Terminale | Nome | Stato |
| --- | --- | --- |
| COM | Comune | Il terminale che commuta |
| NO | Normalmente aperto | Collegato a COM solo a relè eccitato |
| NC | Normalmente chiuso | Collegato a COM a relè a riposo |

Si sceglie NO per un carico che di solito è spento, NC per uno che deve restare acceso anche se il microcontrollore si blocca.

## Comandare la bobina

La bobina di un relè a 5 V assorbe circa 70 mA: troppo per un pin.
Serve un transistor, ed essendo la bobina un [induttore](@induttori) serve anche il diodo di ricircolo.

1. Un capo della bobina all'alimentazione.
2. L'altro capo al collettore di un NPN.
3. Emettitore a massa.
4. Base al pin attraverso una resistenza da 1 kΩ.
5. Un diodo 1N4007 in parallelo alla bobina, con il catodo verso l'alimentazione.

## I moduli relè

Nella pratica si compra un modulo che contiene già transistor, diodo, LED e spesso un optoisolatore.
Ha tre pin di comando: VCC, GND e IN.

```cpp
const int RELE = 7;

void setup() {
  digitalWrite(RELE, HIGH);   // molti moduli sono attivi a livello basso: HIGH = spento
  pinMode(RELE, OUTPUT);      // il pin diventa uscita già a livello alto
}

void loop() {
  digitalWrite(RELE, LOW);    // relè eccitato
  delay(2000);
  digitalWrite(RELE, HIGH);   // relè a riposo
  delay(2000);
}
```

{{sim:relay7}}

!!! note "Attivo basso"
    Molti moduli si eccitano portando IN a **LOW**.
    Con questi conviene scrivere `HIGH` sul pin prima di configurarlo come uscita, per evitare che il relè scatti all'accensione.

Con un ESP32 a 3,3 V serve un modulo dichiarato compatibile: alcuni moduli a 5 V non scattano in modo affidabile.

## I limiti dei contatti

Sul relè sono stampati i valori massimi, per esempio `10A 250VAC`.
Valgono per carichi resistivi.

Motori e lampade assorbono all'accensione una corrente molte volte superiore a quella di regime.
Per questi carichi conviene restare sotto la metà del valore dichiarato.

Un relè commuta in una decina di millisecondi e regge qualche centinaio di migliaia di manovre.
Non è adatto al PWM né ad accensioni continue.

## Il relè a stato solido

Un **SSR** fa lo stesso lavoro senza parti in movimento.
È silenzioso, veloce e non si consuma.

Ne esistono per alternata e per continua, e non sono intercambiabili.
Scaldano più di un relè meccanico, e sopra qualche ampere richiedono un dissipatore.

## La tensione di rete

!!! warning "230 V"
    La tensione di rete è pericolosa per la vita.
    Se non hai esperienza, non collegare tu i 230 V: usa una presa intelligente già pronta, o fatti aiutare da un elettricista.

Se lavori con la rete, le regole minime sono queste.

- Tutto ciò che è a 230 V sta in un contenitore isolato e chiuso.
- I cavi hanno la sezione adatta alla corrente e sono fissati.
- C'è un fusibile sulla fase.
- Non si tocca niente con la spina inserita.
- Sul circuito stampato, le piste di rete e quelle a bassa tensione sono ben distanziate.

## Le elettrovalvole

Un'elettrovalvola è una bobina che apre il passaggio a un liquido o a un gas.
Si comanda come un relè: transistor o MOSFET, e diodo di ricircolo.
Molte lavorano a 12 V in continua o a 24 V in alternata, e in quest'ultimo caso serve un relè.

Q: Perché un pin di Arduino non può comandare direttamente la bobina di un relè?
- Perché il relè funziona solo a 3,3 V
+ Perché la bobina vuole più corrente di quanta il pin ne possa dare
- Perché il pin è troppo veloce
= Serve un transistor in mezzo, con un diodo di ricircolo: i moduli relè li hanno già.

## Esercizi

E: Vuoi che una pompa di sicurezza resti accesa anche se il microcontrollore si blocca o perde l'alimentazione. Colleghi la pompa a NO o a NC?
S: A NC. A relè non eccitato il contatto NC è chiuso e la pompa funziona. Il microcontrollore eccita il relè solo per spegnerla.

E: Perché serve un diodo in parallelo alla bobina del relè?
S: La bobina è un induttore. Quando il transistor si spegne genera un picco di tensione che lo danneggerebbe: il diodo lo assorbe.

E: Devi regolare la luminosità di una striscia LED a 12 V con il PWM. Relè o MOSFET?
S: MOSFET. Un relè è troppo lento per il PWM e si consumerebbe in poco tempo.

=== motori-dc | Motori DC
Il motore a corrente continua è il modo più semplice per trasformare elettricità in movimento.
Due fili, una tensione, e gira.
Per controllarlo da un microcontrollore servono un interruttore di potenza e, per invertirne il verso, un ponte H.

## Come funziona

Dentro il motore c'è una bobina che ruota in un campo magnetico.
Delle spazzole portano corrente alla bobina e ne invertono il verso a ogni mezzo giro, così la spinta ha sempre la stessa direzione.

- La **velocità** dipende dalla tensione.
- La **coppia**, cioè la forza di rotazione, dipende dalla corrente.
- Invertendo i due fili, il motore gira al contrario.

## Le tre correnti

| Corrente | Quando | Valore tipico per un motorino da hobby |
| --- | --- | --- |
| A vuoto | Gira libero | 70 – 200 mA |
| Sotto carico | Sta lavorando | 300 – 800 mA |
| Di stallo | È bloccato e alimentato | 1 – 3 A |

All'avvio il motore è fermo, e per un istante assorbe la corrente di stallo.
L'alimentazione e il driver vanno dimensionati su quella.

## Mai dal pin, mai dal 5 V della scheda

Un motore non si collega a un pin.
E non si alimenta nemmeno dal pin 5 V dell'Arduino: i picchi di corrente fanno crollare la tensione e resettano il microcontrollore.

Il motore vuole un'**alimentazione separata**, con la massa in comune con la scheda.

## Un solo verso

Per accendere, spegnere e regolare la velocità basta un [MOSFET](@mosfet).

1. Positivo del motore all'alimentazione del motore.
2. Negativo del motore al drain.
3. Source a massa.
4. Gate al pin PWM con 220 Ω in serie e 10 kΩ verso massa.
5. Diodo di ricircolo in parallelo al motore, catodo verso il positivo.

```cpp
const int MOTORE = 9;

void setup() {
  pinMode(MOTORE, OUTPUT);
}

void loop() {
  for (int v = 80; v <= 255; v += 5) {   // accelera
    analogWrite(MOTORE, v);
    delay(50);
  }
  delay(1000);
  analogWrite(MOTORE, 0);                // si ferma
  delay(2000);
}
```

{{sim:motor9}}

Sotto un certo duty cycle il motore non parte: non ha abbastanza coppia per vincere gli attriti.
Per questo la rampa comincia da 80 e non da zero.

## Il ponte H

Per invertire il verso bisogna scambiare la polarità sul motore.
Il **ponte H** lo fa con quattro interruttori disposti attorno al motore, a forma di H.

Chiudendo una diagonale la corrente attraversa il motore in un verso.
Chiudendo l'altra, nel verso opposto.

{{demo:hbridge}}

Nessuno costruisce un ponte H con componenti sciolti: si usa un driver integrato.

| Driver | Corrente per canale | Note |
| --- | --- | --- |
| L298N | 2 A | Diffusissimo ma vecchio: perde circa 2 V e scalda |
| TB6612FNG | 1,2 A | A MOSFET, efficiente, piccolo |
| DRV8833 | 1,5 A | Per motori da 3 a 10 V |
| BTS7960 | 43 A | Per motori grossi |

Per un progetto nuovo, TB6612FNG o DRV8833 sono scelte migliori dell'L298N.

## Usare un driver

Ogni motore ha due ingressi di direzione e un ingresso di velocità.

| IN1 | IN2 | Risultato |
| --- | --- | --- |
| HIGH | LOW | Avanti |
| LOW | HIGH | Indietro |
| LOW | LOW | Libero: rallenta per inerzia |
| HIGH | HIGH | Freno: si ferma subito |

```cpp
const int IN1 = 7;
const int IN2 = 8;
const int PWM = 9;

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(PWM, OUTPUT);
}

void muovi(int velocita) {             // da −255 a 255
  digitalWrite(IN1, velocita > 0);
  digitalWrite(IN2, velocita < 0);
  analogWrite(PWM, abs(velocita));
}

void loop() {
  muovi(200);    delay(2000);   // avanti
  muovi(0);      delay(500);
  muovi(-200);   delay(2000);   // indietro
  muovi(0);      delay(500);
}
```

{{sim:hbridge}}

Il driver ha due alimentazioni: quella logica, alla tensione della scheda, e quella dei motori.

## I disturbi

Le spazzole producono scintille, e le scintille producono disturbi elettrici.
Un motore può far impazzire sensori e comunicazioni.

- Un condensatore ceramico da 100 nF saldato direttamente tra i due terminali del motore.
- Un elettrolitico da qualche centinaio di microfarad sull'alimentazione dei motori.
- Fili del motore intrecciati e lontani da quelli dei segnali.

## I motoriduttori

Un motore DC gira a migliaia di giri al minuto con pochissima coppia.
Un **riduttore** a ingranaggi scambia velocità con coppia.

I motoriduttori gialli dei kit robot fanno circa 200 giri al minuto a 6 V.
I micro motoriduttori metallici N20 sono più piccoli, più robusti e disponibili con molti rapporti.

## Sapere quanto ha girato

Un motore DC da solo non sa dove si trova.
Con un [encoder](@movimento) sull'albero puoi contare i giri, misurare la velocità e mantenerla costante con un controllo in retroazione, il **PID**.

## I motori brushless

I motori **brushless** non hanno spazzole: la commutazione la fa un circuito elettronico, l'**ESC**.
Sono più efficienti, più potenti e durano di più.
Sono i motori dei droni, e l'ESC si comanda con un segnale simile a quello di un servo.

Q: Come si inverte il senso di rotazione di un motore DC?
+ Invertendo il verso della corrente, con un ponte H
- Abbassando la tensione
- Cambiando la frequenza del PWM
= Il ponte H ha quattro interruttori che collegano il motore in un verso o nell'altro.

## Esercizi

E: Un motore ha una corrente di stallo di 2,5 A. Va bene un driver DRV8833, che regge 1,5 A per canale?
S: No. All'avvio e in caso di blocco il motore assorbe 2,5 A e il driver andrebbe in protezione. Serve un driver più capace, oppure i due canali del DRV8833 collegati in parallelo.

E: Con quali livelli su IN1 e IN2 il motore frena?
S: Entrambi HIGH: il driver mette in corto i terminali del motore, che si ferma rapidamente.

E: Ogni volta che il motore parte, l'Arduino si resetta. Quali sono le cause probabili?
S: Il motore è alimentato dalla stessa sorgente della scheda e ne fa crollare la tensione, oppure mancano i condensatori di filtro. Serve un'alimentazione separata per il motore, con la massa in comune.

=== servo-e-stepper | Servo e stepper
Un motore DC gira e basta.
Quando serve una **posizione** precisa si usano due altri tipi di motore: il servo, che va a un angolo, e lo stepper, che avanza di un passo alla volta.

## Il servomotore

Un servo da modellismo contiene in una scatoletta un motore DC, un riduttore, un potenziometro che misura l'angolo dell'albero e un circuito di controllo.

Tu gli dici l'angolo.
Il circuito confronta l'angolo richiesto con quello reale e muove il motore finché coincidono.
Se una forza esterna prova a spostarlo, lui resiste.

## Tre fili

| Colore | Funzione |
| --- | --- |
| Marrone o nero | Massa |
| Rosso | Alimentazione, da 4,8 a 6 V |
| Arancione o giallo | Segnale |

## Il segnale

Il servo si comanda con un impulso ripetuto ogni 20 ms.
La **larghezza** dell'impulso indica l'angolo.

| Larghezza dell'impulso | Posizione |
| --- | --- |
| circa 1 ms | 0° |
| 1,5 ms | 90°, il centro |
| circa 2 ms | 180° |

{{demo:servo}}

I valori esatti cambiano da un modello all'altro: molti servo usano impulsi da 0,5 a 2,4 ms per coprire tutti i 180 gradi.

{{fig:servosignal}}

## Con Arduino

```cpp
#include <Servo.h>

Servo servo;

void setup() {
  servo.attach(9);          // filo del segnale sul pin 9
}

void loop() {
  servo.write(0);    delay(1000);
  servo.write(90);   delay(1000);
  servo.write(180);  delay(1000);
}
```

{{sim:servo9}}

Su ESP32 si usa la libreria `ESP32Servo`, con le stesse funzioni.

Per un movimento lento si avanza di un grado alla volta.

```cpp
for (int angolo = 0; angolo <= 180; angolo++) {
  servo.write(angolo);
  delay(15);
}
```

## L'alimentazione

Un micro servo SG90 assorbe 100-250 mA in movimento e fino a 700 mA sotto sforzo.
Un servo standard supera facilmente l'ampere.

Uno solo, piccolo e senza carico, si può alimentare dal 5 V dell'Arduino.
Per qualunque altra cosa serve un'alimentazione separata a 5-6 V, con la massa in comune e un condensatore da 470 µF vicino ai servo.

Un servo che trema o una scheda che si resetta sono quasi sempre un problema di alimentazione.

## Molti servo

La scheda **PCA9685** comanda sedici servo via I2C, con due soli pin del microcontrollore.
È la soluzione per bracci robotici, esapodi e animatronica.

## Servo a rotazione continua

Sono servo modificati, senza potenziometro.
Il segnale non indica più un angolo ma una **velocità**: 1,5 ms è fermo, sopra gira in un verso, sotto nell'altro.

## Il motore passo-passo

Uno **stepper** non gira in modo continuo: avanza di un piccolo angolo fisso a ogni impulso.
I più comuni fanno 200 passi per giro, cioè 1,8 gradi per passo.

Contando i passi sai sempre dove si trova l'albero, senza nessun sensore.
È il motore delle stampanti 3D e delle macchine a controllo numerico.

## Come funziona

Dentro ci sono due bobine e un rotore magnetizzato con molti denti.
Alimentando le bobine in sequenza, il rotore si allinea ogni volta sulla posizione successiva.

Uno stepper tiene la posizione anche da fermo, purché resti alimentato.
Per questo scalda anche quando non si muove.

## Il driver

Uno stepper non si collega direttamente: serve un driver che gestisca le correnti nelle due bobine.

| Driver | Corrente | Note |
| --- | --- | --- |
| ULN2003 | 0,5 A | Per il piccolo 28BYJ-48 dei kit |
| A4988 | 1 A senza dissipatore | Il classico |
| DRV8825 | 1,5 A | Fino a 32 micropassi |
| TMC2209 | 2 A | Silenzioso, quello delle stampanti 3D moderne |

I driver moderni si comandano con due soli segnali.

- **STEP**: ogni impulso fa avanzare il motore di un passo.
- **DIR**: il livello decide il verso.

```cpp
const int STEP = 3;
const int DIR = 4;

void setup() {
  pinMode(STEP, OUTPUT);
  pinMode(DIR, OUTPUT);
}

void ruota(long passi, bool orario) {
  digitalWrite(DIR, orario);
  for (long i = 0; i < passi; i++) {
    digitalWrite(STEP, HIGH);
    delayMicroseconds(800);        // la durata decide la velocità
    digitalWrite(STEP, LOW);
    delayMicroseconds(800);
  }
}

void loop() {
  ruota(200, true);     // un giro completo in senso orario
  delay(1000);
  ruota(200, false);    // un giro al contrario
  delay(1000);
}
```

{{sim:stepper}}

Per movimenti con accelerazione si usa la libreria `AccelStepper`.

## Regolare la corrente

Sul driver c'è un piccolo trimmer che fissa la corrente massima nelle bobine.
Va regolato secondo la corrente nominale del motore.

Troppo bassa, il motore perde passi.
Troppo alta, motore e driver surriscaldano.

!!! warning "Mai scollegare il motore a driver alimentato"
    Staccare uno stepper mentre il driver è acceso genera un picco di tensione che può distruggere il driver.
    Togli sempre l'alimentazione prima di toccare i fili del motore.

## I micropassi

I driver possono dividere ogni passo in frazioni: un mezzo, un quarto, fino a un trentaduesimo e oltre.
Il movimento diventa più fluido e silenzioso, al prezzo di un po' di coppia.

## Quanti impulsi servono

Il numero di impulsi per ogni millimetro di spostamento dipende dal motore, dai micropassi e dalla meccanica.

```
passi per mm = passi per giro × micropassi / avanzamento per giro
```

{{demo:stepper}}

## La perdita di passi

Lo stepper lavora ad anello aperto: il microcontrollore presume che ogni impulso sia diventato un passo.
Se il carico è troppo o l'accelerazione troppo brusca, il motore salta dei passi e la posizione calcolata non è più quella vera.

Per questo le macchine fanno una ricerca dello zero all'accensione, andando a toccare un finecorsa.

## Quale motore

| Ti serve | Scegli |
| --- | --- |
| Girare, con velocità regolabile | Motore DC |
| Un angolo entro 180° | Servo |
| Una posizione precisa su molti giri | Stepper |
| Tanta potenza e poco peso | Brushless |

## Sfide nel simulatore

E: Nello sketch del servo, fai muovere la squadretta dolcemente, un grado alla volta.
S: Sostituisci il contenuto di `loop` con due cicli: `for (int a = 0; a <= 180; a++) { servo.write(a); delay(15); }` e poi lo stesso al contrario, da 180 a 0.

E: Nello sketch del motore passo-passo, dimezza il tempo tra un impulso e l'altro. Che cosa cambia?
S: Il motore gira al doppio della velocità: porta i due `delayMicroseconds(800)` a `400`. Un motore vero, oltre un certo limite, perde passi e si ferma.

Q: Che cosa dice a un servo in quale posizione mettersi?
- La tensione di alimentazione
- Il numero di impulsi
+ La durata dell'impulso che riceve
= Circa 1 ms per un estremo, 2 ms per l'altro, ripetuti ogni 20 ms.

## Esercizi

E: Che larghezza di impulso manda un servo al centro?
S: Circa 1,5 ms, ripetuto ogni 20 ms.

E: Uno stepper da 200 passi per giro è comandato con un driver a 16 micropassi. Quanti impulsi servono per un giro?
S: 200 × 16 = 3200 impulsi.

E: Uno stepper muove un asse tramite una vite che avanza di 8 mm a ogni giro. Con 3200 impulsi per giro, quanti impulsi servono per spostarsi di 1 mm?
S: 3200 / 8 = 400 impulsi per millimetro.

=== display | Display
Con un display il progetto smette di dipendere dal computer.
Può mostrare una misura, un menu, uno stato.
Ci sono quattro famiglie principali, molto diverse per costo e complessità.

## Quale scegliere

| Display | Mostra | Interfaccia | Punti di forza |
| --- | --- | --- | --- |
| LCD a caratteri 16×2 | Due righe di testo | Parallela o I2C | Economico, leggibile, semplice |
| OLED 0,96" SSD1306 | Grafica 128×64 a un colore | I2C | Contrasto altissimo, pochi fili |
| TFT a colori (ST7789, ILI9341) | Grafica a colori | SPI | Colori, dimensioni, touch |
| E-paper | Grafica, immagine che resta | SPI | Consuma solo quando cambia |
| 7 segmenti (TM1637) | Cifre | Due fili | Visibile da lontano |

## L'LCD a caratteri

L'LCD 16×2 mostra due righe da sedici caratteri.
Collegato direttamente richiede almeno sei pin.

Con l'**adattatore I2C** saldato sul retro ne bastano due, più alimentazione e massa.

```cpp
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);   // indirizzo, colonne, righe

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 0);                // colonna 0, riga 0
  lcd.print("Temperatura");
}

void loop() {
  lcd.setCursor(0, 1);                // seconda riga
  lcd.print(analogRead(A0) * 0.488, 1);
  lcd.print(" C   ");                 // gli spazi cancellano i caratteri vecchi
  delay(500);
}
```

{{sim:lcd-lm35}}

Se lo schermo resta vuoto ma illuminato, gira il trimmer del contrasto sull'adattatore.
Se non compare niente, l'indirizzo può essere 0x3F: lo trovi con lo [scanner I2C](@i2c).

## L'OLED

Un OLED non ha retroilluminazione: ogni pixel emette la propria luce.
Il nero è davvero nero, e il display si legge da qualunque angolo.

Il modello da 0,96 pollici con controller SSD1306 è piccolo, economico e usa solo due fili.

```cpp
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.setTextColor(SSD1306_WHITE);
}

void loop() {
  display.clearDisplay();               // cancella il buffer in memoria

  display.setTextSize(1);
  display.setCursor(0, 0);
  display.print("Tensione");

  display.setTextSize(3);
  display.setCursor(0, 24);
  display.print(analogRead(A0) * 5.0 / 1024.0, 2);
  display.print(" V");

  display.drawRect(0, 56, 128, 8, SSD1306_WHITE);                              // una barra
  display.fillRect(0, 56, map(analogRead(A0), 0, 1023, 0, 128), 8, SSD1306_WHITE);

  display.display();                    // manda il buffer allo schermo
  delay(100);
}
```

{{sim:oled-pot}}

## Il buffer

Le funzioni di disegno non scrivono sullo schermo: scrivono in una copia dell'immagine tenuta in RAM, il **buffer**.
Solo `display()` la trasferisce al display.

Un buffer da 128×64 pixel occupa 1024 byte.
Su un Arduino Uno, che ha 2 kB di RAM, è la metà della memoria.
Per i display grafici un ESP32 è molto più comodo.

!!! note "Il burn-in"
    Gli OLED si consumano: un'immagine fissa per mesi lascia un'impronta permanente.
    Conviene spegnere il display quando non serve, o spostare ogni tanto il contenuto.

## I TFT a colori

I display TFT hanno centinaia di migliaia di pixel a colori.
Si collegano in SPI, e oltre ai pin del bus hanno un pin **DC**, che distingue i comandi dai dati, e un pin di reset.

Sono dispositivi a 3,3 V: ideali con l'ESP32.

```cpp
#include <TFT_eSPI.h>

TFT_eSPI tft;

void setup() {
  tft.init();
  tft.setRotation(1);
  tft.fillScreen(TFT_BLACK);
  tft.setTextColor(TFT_WHITE, TFT_BLACK);   // testo bianco su sfondo nero
  tft.drawString("Ciao", 10, 10, 4);        // testo, x, y, font
  tft.fillCircle(160, 120, 40, TFT_ORANGE);
}

void loop() {}
```

La libreria `TFT_eSPI` va configurata una volta indicando il controller del display e i pin usati.

## I colori

Quasi tutti i TFT usano 16 bit per pixel, nel formato **RGB565**: cinque bit per il rosso, sei per il verde, cinque per il blu.
Sono 65 536 colori.

Uno schermo da 320×240 pixel contiene 153 600 byte di immagine.
Ridisegnarlo tutto a ogni giro è lento e produce sfarfallio.

## Aggiornare senza sfarfallio

- **Ridisegna solo ciò che cambia.**
- **Scrivi il testo con il colore di sfondo**, così il nuovo valore copre il vecchio senza cancellare prima.
- **Usa uno sprite**: disegni in un buffer in RAM e lo trasferisci in un colpo solo.

Per interfacce complete, con pulsanti, grafici e animazioni, esiste la libreria **LVGL**.

Come si disegna davvero su questi schermi, come si legge un touch e come si costruisce un menu lo vediamo nella parte [Schermi e interfacce](@disegnare-sullo-schermo).

## Le schede con display integrato

Esistono schede ESP32 con il display già montato, come la serie TTGO T-Display e le schede "Cheap Yellow Display".
Evitano tutti i collegamenti e sono un ottimo modo per cominciare con la grafica.

## L'e-paper

Un display e-paper mantiene l'immagine senza consumare niente.
Consuma solo durante l'aggiornamento, che però richiede da uno a qualche secondo.

Abbinato al [deep sleep](@deep-sleep) è perfetto per i progetti a batteria: la scheda si sveglia, aggiorna lo schermo e si riaddormenta, mentre l'ultima immagine resta visibile.

## Sfide nel simulatore

E: Nello sketch dell'LCD, scrivi il tuo nome sulla prima riga al posto di «Temperatura».
S: Cambia il testo dentro `lcd.print("Temperatura")`. Hai 16 caratteri per riga: quelli in più non si vedono.

E: Cancella gli spazi dopo la C in `" C   "`, poi con il cursore porta la temperatura da 12 gradi a 8. Che cosa resta sullo schermo?
S: Una lettera di troppo: il numero ha perso una cifra, il testo nuovo è più corto e l'ultimo carattere vecchio resta lì. Il display non cancella niente da solo: per questo servono gli spazi.

E: Nello sketch dell'OLED gira la manopola: che cosa rappresenta la barra in basso?
S: La stessa tensione scritta sopra, in proporzione: a 5 V la barra è piena.

Q: Quanti fili di segnale servono per un display I2C?
+ Due: SDA e SCL
- Otto
- Uno solo
= Più alimentazione e massa. È il motivo per cui i display I2C sono così comodi.

## Esercizi

E: Un LCD con adattatore I2C si illumina ma non mostra testo. Che cosa controlli per primo?
S: Il trimmer del contrasto sull'adattatore, poi l'indirizzo I2C, che può essere 0x27 o 0x3F.

E: Disegni su un OLED ma lo schermo resta nero. Che cosa hai probabilmente dimenticato?
S: La chiamata a `display.display()`, che trasferisce il buffer allo schermo.

E: Vuoi un termometro da parete che funzioni un anno a batteria e sia sempre leggibile. Quale display scegli?
S: Un e-paper. Mantiene l'immagine senza consumare, e la scheda può restare in deep sleep tra un aggiornamento e l'altro.

=== led-indirizzabili | LED indirizzabili
Una striscia di LED indirizzabili ha centinaia di LED RGB, ognuno comandabile separatamente, con un solo pin del microcontrollore.
È uno dei componenti più divertenti e più facili da usare.

## Come funzionano

Ogni LED contiene, nella stessa capsula, tre LED colorati e un minuscolo circuito integrato.
I LED sono collegati in catena.

Il microcontrollore invia i dati di colore di tutta la striscia, uno dopo l'altro.
Il primo LED si tiene i primi tre byte, e passa tutto il resto al successivo.
Il secondo fa lo stesso, e così via.

Ogni LED mantiene il proprio colore finché non riceve nuovi dati.

## I tipi

| Tipo | Tensione | Fili di dati | Note |
| --- | --- | --- | --- |
| WS2812B | 5 V | 1 | Il più diffuso, noto come NeoPixel |
| SK6812 RGBW | 5 V | 1 | Con un quarto LED bianco |
| WS2815 | 12 V | 1 + riserva | Meno caduta di tensione sulle strisce lunghe |
| APA102, SK9822 | 5 V | 2 (dati e clock) | Più veloce e meno critico nei tempi |

Le strisce si vendono con 30, 60 o 144 LED al metro, e si tagliano nei punti segnati.

## I collegamenti

Tre fili: **5 V**, **GND** e **DIN**, l'ingresso dei dati.
La striscia ha un verso, indicato da una freccia: i dati entrano da DIN ed escono da DOUT.

Tre accorgimenti evitano quasi tutti i problemi.

1. Una **resistenza da 330 Ω** in serie al filo dei dati, vicino alla striscia.
2. Un **condensatore da 1000 µF** tra 5 V e GND all'ingresso della striscia.
3. La **massa in comune** tra alimentatore della striscia e microcontrollore.

## Il codice

```cpp
#include <FastLED.h>

const int PIN_DATI = 6;
const int NUM_LED = 30;

CRGB led[NUM_LED];

void setup() {
  FastLED.addLeds<WS2812B, PIN_DATI, GRB>(led, NUM_LED);
  FastLED.setBrightness(60);            // da 0 a 255: tenerla bassa risparmia corrente
}

void loop() {
  static uint8_t tinta = 0;

  for (int i = 0; i < NUM_LED; i++) {
    led[i] = CHSV(tinta + i * 8, 255, 255);   // un arcobaleno che scorre
  }
  FastLED.show();                             // invia i colori alla striscia

  tinta++;
  delay(20);
}
```

{{sim:strip30}}

Come con i display, si modifica un array in memoria e poi `show()` lo trasmette.

## RGB e HSV

Un colore si può descrivere in due modi.

**RGB**: quanto rosso, verde e blu, ognuno da 0 a 255.

```cpp
led[0] = CRGB(255, 80, 0);    // arancione
```

**HSV**: tinta, saturazione e luminosità.
La tinta percorre il cerchio dei colori.

```cpp
led[0] = CHSV(160, 255, 255); // blu pieno
```

{{demo:hsv}}

Per le animazioni HSV è molto più comodo: per far scorrere un arcobaleno basta aumentare la tinta.

## L'alimentazione

È il punto che si sbaglia più spesso.

Ogni LED, acceso a bianco pieno, assorbe fino a **60 mA**.

```
corrente massima = numero di LED × 60 mA
```

Una striscia da 60 LED può chiedere 3,6 A.
Una da 300 LED, 18 A.

{{demo:strip}}

Nella pratica le animazioni colorate usano circa un terzo di quel valore, ma l'alimentatore va scelto con margine.

- **Non alimentare la striscia dal pin 5 V della scheda**, se i LED sono più di una decina.
- Collega l'alimentatore direttamente alla striscia.
- Limita la corrente dal codice.

```cpp
FastLED.setMaxPowerInVoltsAndMilliamps(5, 2000);   // mai più di 2 A
```

## La caduta di tensione

Le piste di rame di una striscia sono sottili.
Su una striscia lunga la tensione cala lungo il percorso, e gli ultimi LED diventano rossastri: il blu e il verde, che vogliono più tensione, si affievoliscono per primi.

La soluzione è l'**iniezione di alimentazione**: si collegano 5 V e GND anche alla fine della striscia, e ogni metro o due su quelle più lunghe.

## Il livello del segnale

I WS2812B a 5 V si aspettano un segnale di dati alto di almeno 3,5 V.
I 3,3 V di un ESP32 sono sotto la soglia.

Spesso funziona lo stesso, soprattutto con fili corti.
Quando compaiono colori casuali o sfarfallii, serve un level shifter come il 74AHCT125 tra il pin e la striscia.

## Le matrici

Una matrice 8×8 o 16×16 è una striscia ripiegata a serpentina.
Per accendere il pixel alla colonna x e alla riga y bisogna calcolarne la posizione nella catena.

```cpp
int indice(int x, int y, int larghezza) {
  if (y % 2 == 0) return y * larghezza + x;                   // righe pari: da sinistra a destra
  return y * larghezza + (larghezza - 1 - x);                 // righe dispari: da destra a sinistra
}
```

## WLED

Se ti interessano le luci e non la programmazione, **WLED** è un firmware già pronto per ESP32.
Lo carichi sulla scheda, colleghi la striscia e controlli decine di effetti da un'app o da una pagina web.

Q: Quanti pin servono per comandare una striscia di 60 LED WS2812?
- Sessanta
+ Uno
- Tre per ogni LED
= I dati passano da un LED al successivo: ognuno tiene i suoi e inoltra il resto.

## Esercizi

E: Che corrente massima può assorbire una striscia da 144 LED?
S: 144 × 60 mA = 8,64 A a bianco pieno. Serve un alimentatore da 5 V e almeno 10 A, oppure un limite impostato dal codice.

E: Gli ultimi LED di una striscia di cinque metri sono giallo-rossastri invece che bianchi. Perché, e come si rimedia?
S: La tensione cala lungo le piste e non basta più per i LED blu e verdi. Si rimedia iniettando l'alimentazione anche alla fine e in punti intermedi.

E: A che cosa serve la resistenza da 330 Ω sul filo dei dati?
S: Smorza le riflessioni e i picchi sul segnale, e protegge l'ingresso del primo LED.
