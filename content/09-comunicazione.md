# Comunicazione
> UART, I2C e SPI: i tre bus con cui un microcontrollore parla con sensori, display e altre schede.

=== uart | UART
La UART è il modo più semplice per far parlare due dispositivi: un filo per trasmettere, uno per ricevere.
È la "seriale" che hai già usato con `Serial.print()`.
Qui vediamo che cosa succede davvero su quei fili.

## I collegamenti

Servono tre fili.

| Dispositivo A | | Dispositivo B |
| --- | --- | --- |
| TX | → | RX |
| RX | ← | TX |
| GND | — | GND |

I fili dei dati sono **incrociati**: quello che uno trasmette, l'altro riceve.
È l'errore più classico: TX con TX non funziona.

## Asincrona

UART significa *Universal Asynchronous Receiver-Transmitter*.
Asincrona vuol dire che non c'è un filo di clock che scandisce il tempo.

I due dispositivi devono quindi essersi messi d'accordo prima sulla velocità: il **baud rate**, in bit al secondo.
Se non coincidono, il ricevitore legge i bit nei momenti sbagliati e ottiene spazzatura.

## Com'è fatto un byte sul filo

A riposo la linea è a livello alto.
Ogni byte viaggia in una piccola cornice, detta frame.

1. Un **bit di start**, basso: avvisa che sta arrivando un byte.
2. **Otto bit di dati**, a partire dal meno significativo.
3. Un **bit di stop**, alto: riporta la linea a riposo.

{{demo:uart}}

Sono dieci bit per ogni byte.
A 9600 baud passano quindi 960 byte al secondo, a 115200 circa 11 500.

La configurazione più comune si scrive **8N1**: otto bit di dati, nessuna parità, un bit di stop.

## I livelli di tensione

La UART dei microcontrollori lavora ai livelli logici della scheda: 5 V o 3,3 V.
Si parla di livelli **TTL**.

Lo standard **RS-232** dei vecchi computer usa lo stesso formato ma tensioni di ±12 V, con la logica invertita.
Collegarlo direttamente a un microcontrollore lo distrugge: serve un convertitore come il MAX3232.

**RS-485** usa due fili con segnale differenziale, raggiunge centinaia di metri e collega più dispositivi.
È lo standard dell'automazione industriale.

## Più di una porta seriale

L'Arduino Uno ha una sola UART hardware, già usata dall'USB.
Per collegare un modulo si usa `SoftwareSerial`, che la emula su due pin qualunque.

```cpp
#include <SoftwareSerial.h>

SoftwareSerial modulo(10, 11);   // RX = 10, TX = 11

void setup() {
  Serial.begin(9600);            // verso il computer
  modulo.begin(9600);            // verso il modulo
}

void loop() {
  if (modulo.available()) Serial.write(modulo.read());   // dal modulo al computer
  if (Serial.available()) modulo.write(Serial.read());   // dal computer al modulo
}
```

Funziona bene fino a 9600 o 19200 baud.

L'ESP32 ha tre UART hardware, spostabili su qualunque pin.

```cpp
Serial2.begin(9600, SERIAL_8N1, 16, 17);   // RX = 16, TX = 17
```

## Che cosa si collega via UART

- Moduli GPS, che inviano la posizione come righe di testo.
- Moduli GSM e LTE, comandati con istruzioni testuali dette comandi AT.
- Sensori di polveri sottili e di CO₂.
- Lettori di impronte e moduli RFID.
- Un'altra scheda.

## Leggere un GPS

Un modulo GPS trasmette frasi di testo nel formato NMEA.

```
$GPGGA,123519,4528.512,N,00911.360,E,1,08,0.9,122.0,M,46.9,M,,*47
```

La libreria `TinyGPS++` le interpreta.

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

## I limiti

- Collega **due soli dispositivi**.
- Le due parti devono conoscere in anticipo la velocità.
- Non c'è conferma che il dato sia arrivato.
- La distanza è di pochi metri ai livelli TTL.

Quando i dispositivi sono tanti, servono i bus: [I2C](@i2c) e [SPI](@spi).

Q: Come vanno collegati TX e RX tra due dispositivi?
+ Incrociati: il TX dell'uno al RX dell'altro
- TX con TX e RX con RX
- Tutti e quattro insieme
= Quello che uno trasmette, l'altro deve riceverlo. E serve la massa in comune.

## Esercizi

E: Hai collegato TX con TX e RX con RX e non ricevi niente. Perché?
S: I fili dei dati vanno incrociati: il TX di un dispositivo va all'RX dell'altro.

E: A 115200 baud con formato 8N1, quanto tempo serve per trasmettere 1000 byte?
S: Ogni byte occupa 10 bit, quindi 10 000 bit. 10 000 / 115 200 ≈ 87 ms.

E: Un modulo GPS a 3,3 V è collegato a un Arduino Uno a 5 V. Quale dei due fili di dati richiede attenzione?
S: Il TX dell'Arduino verso l'RX del GPS: porta 5 V a un ingresso a 3,3 V e va abbassato con un partitore. Il TX del GPS a 3,3 V viene letto correttamente come alto dall'Arduino.

=== i2c | I2C
L'I2C collega molti dispositivi usando due soli fili.
È il bus della maggior parte dei sensori moderni e dei piccoli display.

## Due fili per tutti

| Linea | Nome | Funzione |
| --- | --- | --- |
| SDA | Serial Data | I dati, in entrambe le direzioni |
| SCL | Serial Clock | Il segnale di sincronismo |

Tutti i dispositivi si collegano in parallelo alle stesse due linee, più alimentazione e massa.

| Scheda | SDA | SCL |
| --- | --- | --- |
| Arduino Uno | A4 | A5 |
| ESP32 | 21 | 22 |

{{fig:i2cbus}}

## Controller e dispositivi

Sul bus c'è un **controller**, il microcontrollore, che decide quando si parla e genera il clock.
Gli altri sono **dispositivi** che rispondono solo quando vengono chiamati.

Nella documentazione più vecchia li trovi come master e slave.

## Gli indirizzi

Ogni dispositivo ha un **indirizzo** a 7 bit.
Il controller comincia ogni comunicazione dicendo con chi vuole parlare, e solo quel dispositivo risponde.

| Dispositivo | Indirizzo tipico |
| --- | --- |
| Display OLED SSD1306 | 0x3C |
| BME280 (temperatura, umidità, pressione) | 0x76 o 0x77 |
| MPU6050 (accelerometro e giroscopio) | 0x68 |
| ADS1115 (ADC a 16 bit) | 0x48 |
| LCD con adattatore PCF8574 | 0x27 o 0x3F |

Due dispositivi con lo stesso indirizzo sullo stesso bus entrano in conflitto.
Molti hanno un ponticello per sceglierne uno alternativo.

## Come avviene uno scambio

1. Il controller genera la condizione di **start**.
2. Invia l'indirizzo e un bit che indica se vuole scrivere o leggere.
3. Il dispositivo chiamato risponde con un **ACK**, un bit di conferma.
4. Seguono i byte di dati, ognuno confermato da un ACK.
5. Il controller genera la condizione di **stop**.

Se nessuno risponde all'indirizzo, il controller riceve un **NACK**: il dispositivo non c'è, o l'indirizzo è sbagliato.

Qui sotto c'è uno scambio completo, disegnato bit per bit.

{{demo:i2cframe}}

Cambia l'indirizzo e guarda il primo byte: i sette bit dell'indirizzo vengono spostati a sinistra, e l'ottavo dice se si scrive o si legge.
Poi togli la spunta a «Il dispositivo c'è».
Nessuno tiene bassa SDA al nono colpo di clock, e lo scambio finisce lì: è così che il controller capisce che a quell'indirizzo non c'è nessuno.

## Le resistenze di pull-up

Sul bus I2C nessun dispositivo spinge mai una linea verso l'alto.
Possono solo tirarla a massa, oppure lasciarla libera.

Il livello alto è dato da due resistenze di [pull-up](@pull-up-e-pull-down), una su SDA e una su SCL.
Senza, il bus non funziona.

Il valore tipico è **4,7 kΩ**.
Quasi tutti i moduli su schedina le hanno già a bordo, quindi di solito non devi aggiungerle.

!!! warning "A quale tensione sono collegati i pull-up"
    Con un ESP32 i pull-up devono andare a 3,3 V.
    Un modulo alimentato a 5 V con i pull-up a 5 V porta quella tensione sui pin dell'ESP32.
    Si alimenta il modulo a 3,3 V, se lo accetta, oppure si usa un level shifter.

## Trovare i dispositivi

Il primo programma da caricare quando colleghi qualcosa di nuovo è lo scanner.

```cpp
#include <Wire.h>

void setup() {
  Serial.begin(115200);
  Wire.begin();

  Serial.println("Scansione del bus I2C");
  for (byte indirizzo = 1; indirizzo < 127; indirizzo++) {
    Wire.beginTransmission(indirizzo);
    if (Wire.endTransmission() == 0) {          // qualcuno ha risposto con un ACK
      Serial.print("Trovato a 0x");
      if (indirizzo < 16) Serial.print("0");
      Serial.println(indirizzo, HEX);
    }
  }
  Serial.println("Fine");
}

void loop() {}
```

{{sim:i2c}}

Se non trova niente, il problema è nei collegamenti e non nel tuo codice.

## Leggere un registro

I sensori I2C espongono i loro dati in **registri**, celle di memoria numerate.
Per leggere si scrive prima il numero del registro, poi si chiedono i byte.

```cpp
byte leggiRegistro(byte dispositivo, byte registro) {
  Wire.beginTransmission(dispositivo);
  Wire.write(registro);                 // quale registro voglio
  Wire.endTransmission(false);          // non rilascia il bus
  Wire.requestFrom(dispositivo, (byte)1);
  return Wire.read();
}
```

Nella pratica quasi ogni sensore ha una libreria che fa questo lavoro.
Sapere che cosa succede sotto serve quando la libreria non c'è, o non funziona.

## Velocità e distanza

| Modalità | Velocità |
| --- | --- |
| Standard | 100 kHz |
| Fast | 400 kHz |

```cpp
Wire.setClock(400000);
```

L'I2C è pensato per collegamenti sulla stessa scheda.
Con fili lunghi più di qualche decina di centimetri cominciano gli errori: si abbassa la velocità o si riduce il valore dei pull-up.

## Più dispositivi uguali

Se servono più sensori con lo stesso indirizzo, si usa un **multiplexer** come il TCA9548A.
Divide il bus in otto rami, e si sceglie di volta in volta con quale parlare.

Q: Come fa il controller I2C a scegliere con quale dispositivo parlare?
- Con un filo dedicato a ogni dispositivo
+ Con l'indirizzo, mandato all'inizio di ogni scambio
- Parla sempre con tutti
= Sui due fili ci sono tutti: risponde solo chi riconosce il proprio indirizzo.

## Esercizi

E: Lo scanner non trova nessun dispositivo. Elenca tre possibili cause.
S: SDA e SCL scambiati, alimentazione o massa del modulo mancanti, assenza delle resistenze di pull-up.

E: Vuoi collegare due sensori BME280 allo stesso bus. Come fai?
S: Si imposta su uno dei due l'indirizzo alternativo con il ponticello previsto: uno risponde a 0x76 e l'altro a 0x77.

E: Perché sul bus I2C servono le resistenze di pull-up?
S: I dispositivi possono solo portare le linee a massa. Il livello alto è fornito dalle resistenze: senza, le linee non tornerebbero mai alte.

=== spi | SPI
L'SPI è il bus veloce.
Usa più fili dell'I2C, ma trasferisce i dati decine di volte più in fretta.
È quello dei display a colori, delle schede SD e dei moduli radio.

## Quattro fili

| Linea | Nome | Direzione |
| --- | --- | --- |
| SCK | Serial Clock | Dal controller ai dispositivi |
| MOSI | Controller Out, Device In | Dal controller ai dispositivi |
| MISO | Controller In, Device Out | Dai dispositivi al controller |
| CS | Chip Select | Uno per ogni dispositivo |

Sui moduli i nomi cambiano spesso: MOSI può chiamarsi SDI, DIN o SDA, MISO può chiamarsi SDO o DOUT, CS può chiamarsi SS o CE.

| Scheda | MOSI | MISO | SCK | CS |
| --- | --- | --- | --- | --- |
| Arduino Uno | 11 | 12 | 13 | 10 |
| ESP32 | 23 | 19 | 18 | 5 |

{{fig:spibus}}

## Come si sceglie il dispositivo

Non ci sono indirizzi.
Ogni dispositivo ha la sua linea **CS**, e ascolta solo quando è a livello basso.

SCK, MOSI e MISO sono condivisi da tutti.
Per ogni dispositivo in più serve un pin in più.

## Uno scambio

1. Il controller porta basso il CS del dispositivo scelto.
2. Genera il clock su SCK.
3. A ogni colpo di clock un bit esce su MOSI e, nello stesso istante, un bit entra da MISO.
4. Alla fine riporta alto il CS.

Trasmissione e ricezione avvengono insieme: per ogni byte inviato se ne riceve uno.

## Le modalità

Controller e dispositivo devono essere d'accordo su due dettagli del clock: il livello a riposo e il fronte su cui si leggono i dati.
Le combinazioni sono quattro, numerate da 0 a 3.
La più diffusa è la **modalità 0**, e il datasheet del dispositivo dice quale usare.

La demo mostra uno scambio di un byte nelle quattro modalità.

{{demo:spi}}

Fai avanzare il clock un colpo alla volta e guarda i due registri in basso.
A ogni colpo il bit più a sinistra del controller esce su MOSI ed entra nel dispositivo, mentre quello del dispositivo fa il percorso opposto su MISO.
Dopo otto colpi i due byte si sono scambiati di posto.
Cambiando modalità cambiano solo il livello di riposo del clock e il fronte su cui si legge.

## Nel codice

```cpp
#include <SPI.h>

const int CS = 10;

void setup() {
  pinMode(CS, OUTPUT);
  digitalWrite(CS, HIGH);    // dispositivo non selezionato
  SPI.begin();
}

byte scambia(byte dato) {
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));   // 1 MHz, modalità 0
  digitalWrite(CS, LOW);                // seleziona il dispositivo
  byte risposta = SPI.transfer(dato);   // invia un byte e ne riceve uno
  digitalWrite(CS, HIGH);               // lo rilascia
  SPI.endTransaction();
  return risposta;
}

void loop() {}
```

Come per l'I2C, di solito è una libreria a occuparsi di tutto.

## Una scheda SD

```cpp
#include <SPI.h>
#include <SD.h>

const int CS = 10;

void setup() {
  Serial.begin(9600);

  if (!SD.begin(CS)) {
    Serial.println("Scheda SD non trovata");
    return;
  }

  File file = SD.open("dati.csv", FILE_WRITE);   // apre in aggiunta
  if (file) {
    file.print(millis());
    file.print(",");
    file.println(analogRead(A0));
    file.close();                                // senza close i dati possono andare persi
    Serial.println("Riga scritta");
  }
}

void loop() {}
```

Le schede SD lavorano a 3,3 V.
Con un Arduino a 5 V serve un modulo con il convertitore di livello integrato.

## Il confronto tra i tre bus

| | UART | I2C | SPI |
| --- | --- | --- | --- |
| Fili di segnale | 2 | 2 | 3 + 1 per dispositivo |
| Dispositivi | 2 | Molti, con indirizzo | Molti, con un CS ciascuno |
| Velocità tipica | fino a 115 kbit/s | 100 – 400 kbit/s | 1 – 40 Mbit/s |
| Clock | No | Sì | Sì |
| Conferma di ricezione | No | Sì (ACK) | No |
| Distanza | Metri | Decine di centimetri | Decine di centimetri |
| Uso tipico | GPS, moduli radio, debug | Sensori, piccoli display | Display a colori, SD, memorie |

## Gli altri bus

**1-Wire.** Un solo filo per dati e, volendo, alimentazione.
È il bus del sensore di temperatura DS18B20.

**CAN.** Robusto e pensato per ambienti disturbati.
È il bus delle automobili, e l'ESP32 ha un controller CAN integrato.

**I2S.** Nonostante il nome non c'entra con l'I2C: trasporta audio digitale verso DAC e da microfoni.

**USB.** Molto più complesso.
Le schede con USB nativa, come ESP32-S3 e Raspberry Pi Pico, possono presentarsi al computer come tastiera, mouse o dispositivo MIDI.

Q: A che cosa serve il filo CS?
- A dare il clock
- A portare i dati verso il controller
+ A scegliere il dispositivo con cui parlare
= Ogni dispositivo ha il suo CS: quello attivo è quello tenuto basso.

## Esercizi

E: Hai un display e una scheda SD sullo stesso bus SPI. Quanti pin servono in tutto?
S: Cinque: SCK, MOSI e MISO condivisi, più un CS per il display e uno per la SD. I display hanno spesso anche un pin DC e uno di reset.

E: Perché l'SPI è più veloce dell'I2C?
S: Le linee sono pilotate attivamente in entrambe le direzioni, senza pull-up che rallentano i fronti di salita, e non ci sono indirizzi né bit di conferma da trasmettere.

E: Devi collegare otto sensori di temperatura distribuiti in una stanza con il minor numero di fili possibile. Quale bus scegli?
S: 1-Wire con dei DS18B20: tutti i sensori stanno sullo stesso filo di dati e ognuno ha un identificativo unico.
