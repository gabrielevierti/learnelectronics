# Sensori
> Misurare il mondo: temperatura, luce, distanza e movimento, e come trasformare una lettura in un numero di cui fidarsi.

=== come-funziona-un-sensore | Come funziona un sensore
Un sensore trasforma una grandezza fisica in un segnale elettrico.
Ne esistono migliaia, ma dal punto di vista del microcontrollore si riducono a pochi casi.
Riconoscerli ti permette di collegare anche un sensore che non hai mai visto.

## Le quattro famiglie

| Tipo di uscita | Come si legge | Esempi |
| --- | --- | --- |
| Resistenza che varia | Partitore + `analogRead()` | Fotoresistenza, termistore, sensore di flessione |
| Tensione analogica | `analogRead()` | TMP36, sensori di gas MQ, potenziometro |
| Segnale digitale a due livelli | `digitalRead()` | PIR, finecorsa, sensore Hall |
| Dati su un bus | Libreria I2C, SPI, UART o 1-Wire | BME280, MPU6050, DS18B20, GPS |

Il primo passo con un sensore nuovo è capire a quale famiglia appartiene.
Lo dice il datasheet, e spesso il numero di pin.

## Che cosa guardare nel datasheet

**Tensione di alimentazione.** 3,3 V, 5 V o entrambe.

**Campo di misura.** L'intervallo entro cui il sensore funziona, per esempio da −40 a 85 °C.

**Accuratezza.** Quanto la misura può scostarsi dal valore vero: ±0,5 °C, ±3% di umidità.

**Risoluzione.** La più piccola variazione che il sensore distingue.

**Tempo di risposta.** Quanto impiega l'uscita ad adeguarsi a un cambiamento.

**Consumo.** Importante nei progetti a batteria.

## Accuratezza e risoluzione

Sono due cose diverse, e si confondono di continuo.

Un termometro che mostra 23,47 °C ha una risoluzione di un centesimo di grado.
Se però la temperatura vera è 24,5 °C, la sua accuratezza è scarsa.

La risoluzione dice quante cifre vedi.
L'accuratezza dice quanto quelle cifre sono vere.

## Convertire la lettura

Un sensore analogico dà una tensione.
La relazione con la grandezza fisica è nel datasheet.

Il TMP36, per esempio, dà 10 mV per ogni grado, con 500 mV a 0 °C.

```cpp
float leggiTemperatura() {
  float volt = analogRead(A0) * 5.0 / 1024.0;
  return (volt - 0.5) * 100.0;        // 0,5 V di offset, 10 mV per grado
}
```

Quando la relazione non è una retta, come per un termistore, serve una formula o una tabella.

## Calibrare

Nessun sensore economico esce di fabbrica perfetto.
Calibrare vuol dire confrontarlo con un riferimento affidabile e correggere la differenza.

**Un punto.** Se il sensore sbaglia sempre della stessa quantità, basta sommare una costante.

```cpp
const float CORREZIONE = -1.3;
float temperatura = leggiTemperatura() + CORREZIONE;
```

**Due punti.** Se l'errore cambia lungo la scala, si misurano due valori noti e si costruisce la retta che li unisce.
Per la temperatura i due punti classici sono acqua e ghiaccio a 0 °C e acqua in ebollizione a 100 °C.

## Filtrare il rumore

Le letture oscillano sempre un po'.
Tre tecniche, dalla più semplice alla più efficace.

**La media.** Si sommano più letture e si divide.

**La media mobile esponenziale.** Ogni nuova lettura sposta di poco il valore filtrato.
Occupa una sola variabile.

```cpp
float filtrato = 0;
const float ALFA = 0.1;    // più piccolo: più liscio ma più lento

void loop() {
  float lettura = analogRead(A0);
  filtrato = ALFA * lettura + (1 - ALFA) * filtrato;
}
```

**La mediana.** Si prendono alcune letture, si ordinano e si tiene quella centrale.
Elimina i valori isolati completamente sbagliati, che la media invece si porterebbe dietro.

Qui puoi provare tre filtri sulla stessa serie di letture.

{{demo:smooth}}

Alza la forza del filtro: la curva arancione diventa più liscia, ma segue il gradino sempre più in ritardo.
Non esiste il filtro perfetto: si sceglie un compromesso tra pulizia e prontezza.
Attiva poi i disturbi isolati, quelli che arrivano quando un motore parte o un contatto fa una scintilla.
La media li spalma sulle letture vicine; la mediana li scarta del tutto.

## Ogni quanto leggere

Leggere più spesso di quanto il sensore riesca ad aggiornarsi non serve.
Un DHT22 dà un valore nuovo ogni due secondi: interrogarlo dieci volte al secondo restituisce errori.

La temperatura di una stanza cambia in minuti.
Una lettura ogni trenta secondi è già abbondante, e fa risparmiare batteria.

## I sensori capacitivi

Molti sensori sfruttano la [capacità](@condensatori).
Un dito, l'acqua o il terreno umido, avvicinandosi a un conduttore, ne cambiano la capacità verso massa.

I pin touch dell'ESP32 misurano proprio questo.
Lo stesso principio è usato dai sensori di umidità del terreno capacitivi, che durano molto più di quelli resistivi perché gli elettrodi non sono a contatto con l'acqua e non si corrodono.

## I moduli già pronti

La maggior parte dei sensori si compra montata su una schedina, detta **breakout**.
Sopra ci sono il sensore, i condensatori che gli servono e spesso un regolatore e i pull-up.

Controlla sempre a quale tensione va alimentata la schedina, che può essere diversa da quella del sensore nudo.

Q: Che differenza c'è tra risoluzione e accuratezza?
+ La risoluzione è il passo più piccolo che si distingue, l'accuratezza quanto la misura è vicina al vero
- Sono la stessa cosa
- La risoluzione riguarda solo i sensori digitali
= Un sensore può mostrare molti decimali ed essere comunque sbagliato di un grado.

## Esercizi

E: Un sensore mostra la temperatura con due decimali ma sbaglia di 2 °C. Ha un problema di risoluzione o di accuratezza?
S: Di accuratezza. La risoluzione, un centesimo di grado, è ottima, ma il valore è lontano da quello vero.

E: Un TMP36 collegato a un Arduino Uno dà una lettura di 154. Che temperatura corrisponde?
S: La tensione è 154 × 5 / 1024 ≈ 0,752 V. La temperatura è (0,752 − 0,5) × 100 ≈ 25,2 °C.

E: Tra le letture di un sensore compare ogni tanto un valore assurdo. Conviene la media o la mediana?
S: La mediana. Scarta i valori isolati, mentre la media ne verrebbe trascinata.

=== temperatura-e-umidita | Temperatura e umidità
La temperatura è la grandezza che si misura più spesso.
Ci sono molti sensori per farlo, diversi per precisione, costo e modo di collegarli.

## Quale scegliere

| Sensore | Misura | Accuratezza | Interfaccia |
| --- | --- | --- | --- |
| Termistore NTC | Temperatura | ±1 °C, se calibrato | Analogica |
| TMP36, LM35 | Temperatura | ±1 – 2 °C | Analogica |
| DS18B20 | Temperatura | ±0,5 °C | 1-Wire |
| DHT11 | Temperatura e umidità | ±2 °C, ±5% | Un filo, proprietaria |
| DHT22 | Temperatura e umidità | ±0,5 °C, ±2 – 5% | Un filo, proprietaria |
| BME280 | Temperatura, umidità, pressione | ±1 °C, ±3%, ±1 hPa | I2C o SPI |
| SHT31, SHT40 | Temperatura e umidità | ±0,2 °C, ±2% | I2C |

Per un progetto nuovo, il BME280 o un sensore della serie SHT sono la scelta più comoda.

## Il termistore NTC

Un NTC è una resistenza che diminuisce quando la temperatura sale.
Costa pochissimo e risponde in fretta.

Si collega in un [partitore](@partitore-di-tensione) con una resistenza fissa dello stesso valore nominale, di solito 10 kΩ.
La relazione tra resistenza e temperatura non è lineare, e si calcola con l'equazione del parametro **B**.

```cpp
const float R_FISSA = 10000.0;      // resistenza del partitore
const float R_NOMINALE = 10000.0;   // resistenza dell'NTC a 25 °C
const float B = 3950.0;             // dal datasheet dell'NTC

float leggiNTC() {
  int lettura = analogRead(A0);
  float resistenza = R_FISSA * lettura / (1023.0 - lettura);   // NTC verso massa

  float kelvin = 1.0 / (1.0 / 298.15 + log(resistenza / R_NOMINALE) / B);
  return kelvin - 273.15;
}
```

Lo schema è 5 V, resistenza fissa, A0, NTC, GND.

{{demo:ntc}}

## Il DS18B20

È un sensore digitale preciso, disponibile anche in versione impermeabile con cavo.
Usa il bus 1-Wire: un solo filo di dati, con una resistenza di pull-up da 4,7 kΩ verso l'alimentazione.

Ogni sensore ha un numero di serie unico, quindi se ne possono mettere molti sullo stesso filo.

```cpp
#include <OneWire.h>
#include <DallasTemperature.h>

OneWire bus(4);                       // filo dei dati sul pin 4
DallasTemperature sensori(&bus);

void setup() {
  Serial.begin(115200);
  sensori.begin();
}

void loop() {
  sensori.requestTemperatures();      // la conversione richiede fino a 750 ms
  Serial.println(sensori.getTempCByIndex(0));
  delay(2000);
}
```

{{sim:ds18b20}}

## DHT11 e DHT22

Sono i sensori dei kit per principianti.
Il DHT22 è nettamente migliore del DHT11.

Tre collegamenti: alimentazione, massa e dati, con una resistenza di pull-up da 10 kΩ sulla linea dei dati se non è già sulla schedina.

```cpp
#include <DHT.h>

DHT dht(4, DHT22);     // pin 4, modello DHT22

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  float temperatura = dht.readTemperature();
  float umidita = dht.readHumidity();

  if (isnan(temperatura) || isnan(umidita)) {    // la lettura può fallire
    Serial.println("Lettura non riuscita");
  } else {
    Serial.print(temperatura);
    Serial.print(" C   ");
    Serial.print(umidita);
    Serial.println(" %");
  }

  delay(2500);    // il DHT22 non va interrogato più di una volta ogni 2 secondi
}
```

{{sim:dht4}}

## Il BME280

Misura temperatura, umidità e pressione atmosferica in un chip di pochi millimetri, via I2C.
È il sensore tipico delle stazioni meteo.

```cpp
#include <Wire.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 bme;

void setup() {
  Serial.begin(115200);
  if (!bme.begin(0x76)) {                 // prova 0x77 se non risponde
    Serial.println("BME280 non trovato");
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

!!! warning "BME280 o BMP280?"
    Sono quasi identici, e spesso vengono venduti l'uno per l'altro.
    Il BMP280 non misura l'umidità.
    Se la lettura dell'umidità è sempre zero, hai un BMP280.

## Dalla pressione all'altitudine

La pressione diminuisce con la quota, di circa 1 hPa ogni 8 metri vicino al livello del mare.

```cpp
float altitudine = bme.readAltitude(1013.25);   // pressione al livello del mare, in hPa
```

Il valore di riferimento cambia con il meteo: per un'altitudine precisa va aggiornato con la pressione del giorno.

## Il punto di rugiada

Da temperatura e umidità si ricava il punto di rugiada, cioè la temperatura alla quale l'aria comincerebbe a condensare.

```cpp
float puntoDiRugiada(float t, float u) {
  float a = 17.62, b = 243.12;
  float gamma = log(u / 100.0) + a * t / (b + t);
  return b * gamma / (a - gamma);
}
```

## Misurare bene

- **Lontano dalle fonti di calore.** Un sensore attaccato a un ESP32 misura l'ESP32. Il regolatore e il chip scaldano di qualche grado.
- **All'ombra e con aria che circola**, per le misure all'esterno.
- **Lascia assestare.** Dopo l'accensione molti sensori impiegano qualche minuto a stabilizzarsi.
- **L'umidità deriva.** I sensori di umidità perdono precisione col tempo, soprattutto se restano a lungo in ambienti molto umidi.

Q: Ogni quanto si può leggere un DHT22?
- Mille volte al secondo
+ Non più di una volta ogni due secondi
- Solo una volta al minuto
= È un sensore lento: lette troppo in fretta, le misure falliscono.

## Esercizi

E: Devi misurare la temperatura dell'acqua di un acquario. Quale sensore scegli?
S: Un DS18B20 in versione impermeabile: è digitale, preciso e fatto per essere immerso.

E: Il tuo sensore di umidità legge sempre 0%. Qual è la causa più probabile?
S: Il modulo è un BMP280 e non un BME280: misura temperatura e pressione ma non l'umidità.

E: Una stazione meteo a batteria legge il BME280 ogni secondo. È una buona idea?
S: No. Temperatura, umidità e pressione cambiano lentamente: una lettura al minuto, o ogni dieci minuti, dà gli stessi dati e fa durare la batteria molto di più.

=== luce | Luce
I sensori di luce vanno dalla semplice fotoresistenza ai sensori digitali che misurano i lux.
Servono per accendere una lampada al tramonto, regolare la luminosità di un display, o costruire una barriera che rileva un passaggio.

## Quale scegliere

| Sensore | Uscita | Velocità | Uso tipico |
| --- | --- | --- | --- |
| Fotoresistenza (LDR) | Resistenza | Lenta | Distinguere giorno e notte |
| Fotodiodo | Corrente | Molto veloce | Misure, ricezione di segnali |
| Fototransistor | Corrente amplificata | Veloce | Barriere, rilevatori di linea |
| BH1750 | Lux, via I2C | Lenta | Misura della luce ambiente |
| TSL2591, VEML7700 | Lux, via I2C | Lenta | Misura su un intervallo molto ampio |

## La fotoresistenza

È una resistenza che diminuisce quando aumenta la luce.
Al buio vale qualche megaohm, in piena luce poche centinaia di ohm.

Si legge con un partitore.

1. Fotoresistenza tra l'alimentazione e l'ingresso analogico.
2. Resistenza da 10 kΩ tra l'ingresso analogico e massa.

```cpp
void setup() {
  Serial.begin(9600);
}

void loop() {
  Serial.println(analogRead(A0));   // più luce, valore più alto
  delay(200);
}
```

{{sim:ldr-a0}}

Costa pochissimo, ma è lenta e imprecisa.
Va bene per decidere "c'è luce o no", non per una misura.

## Un interruttore crepuscolare

```cpp
const int SENSORE = A0;
const int LAMPADA = 9;
const int BUIO = 300;      // sotto questo valore si accende
const int LUCE = 450;      // sopra questo valore si spegne

bool accesa = false;

void setup() {
  pinMode(LAMPADA, OUTPUT);
}

void loop() {
  int lettura = analogRead(SENSORE);

  if (lettura < BUIO) accesa = true;
  if (lettura > LUCE) accesa = false;
  digitalWrite(LAMPADA, accesa);

  delay(500);
}
```

{{sim:ldr-led9}}

Le due soglie sono l'isteresi vista nel capitolo sugli [ingressi analogici](@ingressi-analogici).

C'è un'altra trappola: la lampada non deve illuminare il sensore.
Altrimenti si accende, il sensore vede luce, la lampada si spegne, e così via.

## Il lux

Il **lux** è l'unità di misura dell'illuminamento, cioè della luce che arriva su una superficie.

| Situazione | Lux |
| --- | --- |
| Notte di luna piena | 0,2 |
| Stanza illuminata | 100 – 300 |
| Ufficio | 500 |
| Giornata nuvolosa | 10 000 |
| Sole diretto | 100 000 |

La luce varia di sei ordini di grandezza.
Per questo l'occhio, e i sensori seri, lavorano su scala logaritmica.

## Il BH1750

Dà direttamente i lux, via I2C, senza conversioni.

```cpp
#include <Wire.h>
#include <BH1750.h>

BH1750 sensore;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  sensore.begin();
}

void loop() {
  Serial.print(sensore.readLightLevel());
  Serial.println(" lx");
  delay(1000);
}
```

{{sim:bh1750}}

## Fotodiodi e fototransistor

Un **fotodiodo** produce una corrente proporzionale alla luce.
È velocissimo, ma la corrente è minuscola e va amplificata con un [operazionale](@amplificatori-operazionali).

Un **fototransistor** è un transistor in cui la luce fa il lavoro della corrente di base.
Dà un segnale molto più grande e si collega come una fotoresistenza, con una resistenza verso l'alimentazione.

## La barriera a infrarossi

Un LED infrarosso da una parte e un fototransistor dall'altra.
Quando qualcosa passa in mezzo, il fascio si interrompe e l'uscita cambia livello.

È il principio dei contapezzi, dei finecorsa ottici delle stampanti 3D e dei sensori a forcella degli encoder.

I moduli a **riflessione**, come il TCRT5000, hanno emettitore e ricevitore affiancati: rilevano se davanti c'è una superficie chiara o scura.
Sono i sensori dei robot che seguono una linea.

## Il telecomando a infrarossi

Un telecomando trasmette impulsi di luce infrarossa modulati a 38 kHz.
Un ricevitore come il TSOP38238 li filtra e restituisce un segnale digitale pulito.

```cpp
#include <IRremote.hpp>

void setup() {
  Serial.begin(115200);
  IrReceiver.begin(11);                 // uscita del ricevitore sul pin 11
}

void loop() {
  if (IrReceiver.decode()) {
    Serial.println(IrReceiver.decodedIRData.command, HEX);   // il codice del tasto
    IrReceiver.resume();
  }
}
```

Con il codice di ogni tasto puoi comandare il tuo progetto con un vecchio telecomando.

## I sensori di colore

Sensori come il TCS34725 misurano separatamente rosso, verde e blu, via I2C.
Servono per riconoscere un colore o misurare la temperatura di colore di una luce.

Q: Che cosa succede alla resistenza di una fotoresistenza quando aumenta la luce?
+ Diminuisce
- Aumenta
- Non cambia
= Al buio vale centinaia di kiloohm o più, in piena luce scende a poche centinaia di ohm.

## Esercizi

E: In una fotoresistenza collegata tra 5 V e A0, con 10 kΩ verso massa, la lettura sale o scende quando aumenta la luce?
S: Sale. Con più luce la resistenza del sensore scende, e una parte maggiore della tensione resta sulla resistenza fissa.

E: Un interruttore crepuscolare continua ad accendersi e spegnersi di notte. Quali sono le due cause possibili?
S: Manca l'isteresi, e la lettura oscilla intorno a una sola soglia. Oppure la lampada illumina il sensore che la comanda.

E: Perché per misurare con precisione l'illuminazione di una serra si preferisce un BH1750 a una fotoresistenza?
S: Il BH1750 è calibrato e restituisce direttamente i lux. La fotoresistenza ha una risposta non lineare, diversa da un esemplare all'altro e sensibile alla temperatura.

=== distanza | Distanza
Misurare una distanza senza toccare l'oggetto serve ai robot per non sbattere, ai parcheggi per contare le auto, a un serbatoio per sapere quanto è pieno.
Ci sono tre tecnologie principali, ognuna con i suoi punti deboli.

## Quale scegliere

| Sensore | Tecnologia | Portata | Note |
| --- | --- | --- | --- |
| HC-SR04 | Ultrasuoni | 2 – 400 cm | Economico, fascio largo |
| JSN-SR04T | Ultrasuoni | 25 – 450 cm | Impermeabile |
| Sharp GP2Y0A21 | Infrarossi, triangolazione | 10 – 80 cm | Uscita analogica non lineare |
| VL53L0X | Laser a tempo di volo | fino a 2 m | Preciso, fascio stretto, I2C |
| VL53L1X | Laser a tempo di volo | fino a 4 m | Come sopra, più portata |
| TF-Luna | Lidar | fino a 8 m | Veloce, UART o I2C |

## Il tempo di volo

Ultrasuoni e laser usano lo stesso principio.
Si emette un impulso, si aspetta che torni dopo essere rimbalzato sull'oggetto, e si misura quanto ci ha messo.

```
distanza = velocità × tempo / 2
```

Si divide per due perché l'impulso fa il percorso di andata e ritorno.

## L'HC-SR04

Ha quattro pin: alimentazione a 5 V, massa, **Trig** e **Echo**.

1. Si manda un impulso di 10 µs su Trig.
2. Il sensore emette un treno di ultrasuoni a 40 kHz.
3. Il pin Echo va alto, e ci resta finché l'eco non torna.
4. La durata di quell'impulso è il tempo di volo.

{{demo:sonar}}

Il suono viaggia a circa 343 m/s a 20 °C, cioè 0,0343 cm per microsecondo.

```cpp
const int TRIG = 9;
const int ECHO = 10;

void setup() {
  Serial.begin(9600);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
}

float misuraCm() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);            // impulso di avvio da 10 µs
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  long durata = pulseIn(ECHO, HIGH, 30000);   // attende al massimo 30 ms
  if (durata == 0) return -1;                 // nessuna eco: fuori portata
  return durata * 0.0343 / 2;
}

void loop() {
  Serial.println(misuraCm());
  delay(100);
}
```

{{sim:sonar}}

!!! warning "Con l'ESP32"
    Il pin Echo dell'HC-SR04 esce a 5 V.
    Va abbassato a 3,3 V con un partitore prima di entrare nell'ESP32.
    In alternativa esiste la versione HC-SR04P, che funziona direttamente a 3,3 V.

## I limiti degli ultrasuoni

- **Il fascio è largo**, circa 15 gradi per lato: il sensore vede anche gli oggetti ai lati.
- **Le superfici inclinate** deviano l'eco altrove, e l'oggetto sparisce.
- **I materiali morbidi**, come tessuti e gommapiuma, assorbono il suono.
- **La temperatura** cambia la velocità del suono di circa lo 0,17% per grado.
- **Sotto i 2 cm** non misura: l'eco torna prima che l'emissione sia finita.
- **Più sensori vicini** si disturbano tra loro, e vanno attivati uno alla volta.

## I sensori laser a tempo di volo

Il VL53L0X fa la stessa cosa con un impulso di luce laser infrarossa.
La luce è un milione di volte più veloce del suono, quindi il tempo va misurato in picosecondi: lo fa il chip, e ti restituisce la distanza in millimetri via I2C.

```cpp
#include <Wire.h>
#include <VL53L0X.h>

VL53L0X sensore;

void setup() {
  Serial.begin(115200);
  Wire.begin();
  sensore.setTimeout(500);
  if (!sensore.init()) {
    Serial.println("VL53L0X non trovato");
    while (true) delay(10);
  }
}

void loop() {
  Serial.print(sensore.readRangeSingleMillimeters());
  Serial.println(" mm");
  delay(100);
}
```

Il fascio è stretto, la misura precisa al millimetro, il sensore minuscolo.
Soffre però la luce solare diretta e le superfici molto scure o trasparenti.

## I sensori a infrarossi Sharp

Misurano per triangolazione: l'angolo con cui torna il raggio riflesso dipende dalla distanza.
L'uscita è una tensione analogica che **scende** all'aumentare della distanza, lungo una curva.

Hanno una trappola: sotto la distanza minima la tensione torna a scendere, e un oggetto vicinissimo sembra lontano.

## Rilevare senza misurare

A volte non serve la distanza, basta sapere se c'è qualcosa.

- Un **sensore a riflessione** infrarosso rileva ostacoli a pochi centimetri.
- Un **sensore induttivo** rileva solo i metalli, a pochi millimetri: è il finecorsa delle stampanti 3D.
- Un **sensore capacitivo** rileva quasi qualunque materiale, liquidi compresi.

## Misurare un livello

Un sensore a ultrasuoni puntato verso il basso, in cima a un serbatoio, misura la distanza dalla superficie del liquido.

```cpp
const float ALTEZZA_SERBATOIO = 120.0;    // cm, dal sensore al fondo

float livello = ALTEZZA_SERBATOIO - misuraCm();
float percentuale = livello / ALTEZZA_SERBATOIO * 100.0;
```

Per l'esterno si usa la versione impermeabile JSN-SR04T.

## Sfide nel simulatore

E: Nello sketch del sensore a ultrasuoni sposta l'ostacolo con il cursore. Fino a che distanza il sensore misura, e che cosa stampa oltre?
S: Fino a 4 metri circa. Più lontano non torna nessuna eco: `pulseIn` aspetta i suoi 30 ms, restituisce 0 e la funzione stampa −1.

E: Trasforma lo sketch in un sensore di parcheggio: scrivi STOP quando l'ostacolo è a meno di 20 cm.
S: Nel `loop` salva la misura in una variabile, `float d = misuraCm();`, e aggiungi `if (d > 0 && d < 20) Serial.println("STOP");`.

Q: Come misura la distanza un HC-SR04?
- Misura l'intensità della luce riflessa
- Usa un raggio laser
+ Cronometra quanto ci mette un suono ad andare e tornare
= Il tempo va diviso per due: il suono fa la strada due volte.

## Esercizi

E: Un HC-SR04 restituisce un impulso di 2900 µs. A che distanza è l'oggetto?
S: 2900 × 0,0343 / 2 ≈ 49,7 cm.

E: Perché nella formula si divide per due?
S: Il tempo misurato comprende l'andata e il ritorno dell'impulso. La distanza dell'oggetto è la metà del percorso.

E: Devi misurare la distanza di una tenda da un robot. Ultrasuoni o laser?
S: Laser a tempo di volo. Il tessuto assorbe gli ultrasuoni e l'eco può non tornare.

=== movimento | Movimento
Rilevare una persona che entra in una stanza e misurare come si inclina un drone sono due problemi diversi.
Il primo si risolve con un sensore a infrarossi passivo, il secondo con un'unità inerziale.

## Il sensore PIR

PIR sta per *Passive Infrared*.
Non emette niente: misura la radiazione infrarossa, cioè il calore, emessa dai corpi.

Dentro ci sono due elementi sensibili affiancati.
Quando un corpo caldo attraversa il campo visivo, i due elementi vedono per un istante quantità diverse di calore, e il sensore scatta.
La cupola bianca è una lente che divide il campo in tante zone.

Il PIR rileva il **movimento** del calore, non la sua presenza.
Una persona ferma dopo un po' scompare.

## Collegare un HC-SR501

Tre pin: alimentazione da 5 a 12 V, massa e uscita.
L'uscita è digitale a 3,3 V: alta quando rileva un movimento.

```cpp
const int PIR = 2;
const int LED = 13;

void setup() {
  Serial.begin(9600);
  pinMode(PIR, INPUT);
  pinMode(LED, OUTPUT);
  Serial.println("Attendo che il sensore si stabilizzi");
  delay(30000);                 // al primo avvio serve fino a un minuto
}

void loop() {
  bool movimento = digitalRead(PIR);
  digitalWrite(LED, movimento);
  if (movimento) Serial.println("Movimento");
  delay(200);
}
```

{{sim:pir2}}

Sul modulo ci sono due trimmer: uno regola la sensibilità, l'altro il tempo per cui l'uscita resta alta dopo l'ultimo movimento.

## I limiti del PIR

- Non vede attraverso il vetro, che blocca l'infrarosso termico.
- Correnti d'aria calda, termosifoni e sole diretto provocano falsi allarmi.
- Rileva meglio chi attraversa il campo che chi si avvicina frontalmente.
- Non dice quante persone ci sono né dove.

Per rilevare una persona ferma si usano i sensori radar a onde millimetriche, come l'LD2410.

## Le unità inerziali

Un'**IMU**, *Inertial Measurement Unit*, misura come un oggetto si muove nello spazio.
Contiene sensori microscopici scavati nel silicio, detti MEMS.

| Sensore | Misura | Unità |
| --- | --- | --- |
| Accelerometro | Accelerazione lungo tre assi, gravità compresa | g o m/s² |
| Giroscopio | Velocità di rotazione attorno a tre assi | gradi al secondo |
| Magnetometro | Campo magnetico, cioè la direzione del nord | microtesla |

Un'IMU a sei assi ha accelerometro e giroscopio.
Una a nove assi aggiunge il magnetometro.

## L'accelerometro

Un accelerometro fermo su un tavolo non misura zero: misura 1 g verso l'alto, la reazione alla gravità.

È una cosa utilissima: dalla direzione della gravità si ricava l'inclinazione.

```cpp
float rollio    = atan2(ay, az) * 180.0 / PI;
float beccheggio = atan2(-ax, sqrt(ay * ay + az * az)) * 180.0 / PI;
```

Il limite è che l'accelerometro misura insieme gravità e movimento.
Ogni scossone falsa l'angolo.

## Il giroscopio

Il giroscopio misura la velocità di rotazione.
Sommando nel tempo tante piccole rotazioni si ottiene l'angolo.

Risponde benissimo ai movimenti rapidi.
Il suo limite è opposto: piccoli errori si accumulano, e l'angolo calcolato **deriva** lentamente.

## Unire i due

L'accelerometro è affidabile nel lungo periodo ma rumoroso.
Il giroscopio è preciso nel breve periodo ma deriva.
Combinandoli si ottiene il meglio di entrambi.

Il metodo più semplice è il **filtro complementare**.

```cpp
const float ALFA = 0.98;

angolo = ALFA * (angolo + velocitaGiroscopio * dt) + (1 - ALFA) * angoloAccelerometro;
```

Il 98% dell'angolo viene dal giroscopio, e il 2% dall'accelerometro lo riporta piano piano al valore giusto.
`dt` è il tempo trascorso dall'ultima lettura, in secondi.

È il cuore di ogni controllore di volo di un drone e di ogni robot in equilibrio su due ruote.

Nella demo le tre stime lavorano fianco a fianco sulla stessa inclinazione.

{{demo:imu}}

## L'MPU6050

È l'IMU a sei assi più diffusa nei kit, via I2C all'indirizzo 0x68.

```cpp
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

Adafruit_MPU6050 mpu;

void setup() {
  Serial.begin(115200);
  if (!mpu.begin()) {
    Serial.println("MPU6050 non trovato");
    while (true) delay(10);
  }
  mpu.setAccelerometerRange(MPU6050_RANGE_4_G);
  mpu.setGyroRange(MPU6050_RANGE_500_DEG);
}

void loop() {
  sensors_event_t acc, giro, temp;
  mpu.getEvent(&acc, &giro, &temp);

  float rollio = atan2(acc.acceleration.y, acc.acceleration.z) * 180.0 / PI;
  Serial.println(rollio);
  delay(50);
}
```

Oggi esistono alternative migliori, come l'ICM-42688 e il BMI270, che si usano allo stesso modo.

## Calibrare un'IMU

Un giroscopio fermo non dà esattamente zero.
All'avvio, con il sensore immobile, si fa la media di qualche centinaio di letture e la si sottrae da tutte le misure successive.

Il magnetometro va calibrato ruotandolo in tutte le direzioni, e risente di qualunque oggetto di ferro o magnete nelle vicinanze.

## Gli encoder

Per misurare la rotazione di un albero si usa un **encoder**.

Quello rotativo dei kit, il KY-040, ha due uscite sfasate tra loro.
Dall'ordine in cui cambiano si capisce il verso di rotazione, e contando gli scatti si ottiene la posizione.
Si legge con gli [interrupt](@interrupt).

Gli encoder magnetici come l'AS5600 misurano l'angolo assoluto di un magnete, con 4096 posizioni per giro, via I2C.

## Altri sensori di movimento

- **Sensore di vibrazione** (SW-420): un contatto che si chiude quando viene scosso.
- **Sensore di inclinazione**: una sferetta metallica che chiude un contatto.
- **Sensore a effetto Hall** (A3144): rileva un magnete, e serve per contare i giri di una ruota.
- **Reed**: un contatto in un'ampolla di vetro che si chiude vicino a un magnete. È il sensore delle porte negli antifurti.

Q: Che cosa misura un giroscopio?
+ La velocità con cui ruota
- L'inclinazione rispetto alla verticale
- La distanza percorsa
= L'angolo si ottiene sommando nel tempo le sue misure, e per questo piano piano deriva.

## Esercizi

E: Un PIR non rileva una persona seduta immobile alla scrivania. È guasto?
S: No. Il PIR reagisce alle variazioni di calore nel suo campo visivo, quindi a un corpo che si muove. Una persona ferma non produce variazioni.

E: Un accelerometro appoggiato in piano legge circa 9,8 m/s² sull'asse Z. Perché non zero?
S: Misura la reazione alla forza di gravità. È grazie a questo che dall'accelerometro si può ricavare l'inclinazione.

E: Perché per stimare un angolo non basta il giroscopio da solo?
S: L'angolo si ottiene sommando nel tempo le velocità di rotazione, e ogni piccolo errore si accumula: il valore deriva. L'accelerometro fornisce un riferimento stabile che corregge la deriva.
