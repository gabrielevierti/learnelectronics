# Suono, memoria e radio
> Fare rumore, ricordare i dati dopo lo spegnimento e parlare senza fili anche dove il Wi-Fi non arriva.

=== suono | Suono
Un suono è una vibrazione dell'aria.
Per produrla basta far muovere una membrana avanti e indietro, e per farlo basta un'onda quadra su un pin.
Da lì alla musica vera il passo è più lungo, ma l'ESP32 lo rende facile.

## Due tipi di buzzer

Si assomigliano, ma si comportano in modo diverso.

| | Buzzer attivo | Buzzer passivo |
| --- | --- | --- |
| Dentro | Un oscillatore | Solo l'elemento che vibra |
| Si comanda con | Una tensione continua | Un'onda quadra |
| Suono | Una nota fissa | La frequenza che gli mandi |
| Si riconosce da | Fondo sigillato, adesivo sopra | Circuito stampato visibile sul fondo |

Un buzzer attivo collegato a 5 V suona da solo.
Uno passivo fa solo un clic.

## tone()

```cpp
const int BUZZER = 8;

void setup() {
  tone(BUZZER, 440);        // un La a 440 Hz
  delay(500);
  noTone(BUZZER);
}

void loop() {}
```

{{sim:buzzer8}}

`tone()` genera un'onda quadra alla frequenza indicata.
Con un terzo parametro si indica la durata in millisecondi.

{{demo:tone}}

## Le note

La frequenza di una nota raddoppia a ogni ottava.
Tra una nota e la successiva delle dodici di un'ottava c'è sempre lo stesso rapporto, circa 1,06.

| Nota | Do4 | Re4 | Mi4 | Fa4 | Sol4 | La4 | Si4 | Do5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Hz | 262 | 294 | 330 | 349 | 392 | 440 | 494 | 523 |

## Una melodia

```cpp
const int BUZZER = 8;

const int NOTE[]   = {262, 262, 392, 392, 440, 440, 392};
const int DURATE[] = {300, 300, 300, 300, 300, 300, 600};

void setup() {
  for (int i = 0; i < 7; i++) {
    tone(BUZZER, NOTE[i], DURATE[i]);
    delay(DURATE[i] * 1.3);      // una breve pausa stacca le note
  }
}

void loop() {}
```

{{sim:buzzer8}}

## Il volume

Un pin eroga pochi milliampere: va bene per un buzzer piezoelettrico, non per un altoparlante.
Un altoparlante da 8 Ω collegato direttamente a un pin lo sovraccarica.

Serve almeno un transistor, o meglio un piccolo amplificatore.

## L'audio vero

Un'onda quadra ha un suono aspro.
Per riprodurre musica o voce servono campioni: migliaia di valori al secondo che descrivono la forma dell'onda.

| Qualità | Campioni al secondo | Bit |
| --- | --- | --- |
| Voce telefonica | 8 000 | 8 |
| Voce chiara | 16 000 | 16 |
| CD | 44 100 | 16 |

Un secondo di audio da CD in stereo occupa 176 kB.
Per questo si usano file compressi come l'MP3, da decodificare mentre si suona.

## I2S

**I2S** è un bus fatto apposta per l'audio digitale.
Nonostante il nome, non ha niente a che vedere con l'[I2C](@i2c).

| Linea | Funzione |
| --- | --- |
| BCLK | Il clock dei bit |
| LRCLK o WS | Indica se il campione è del canale sinistro o destro |
| DIN / DOUT | I dati |

L'ESP32 ha l'I2S integrato.
Collegato a un **MAX98357A**, che contiene DAC e amplificatore, pilota direttamente un altoparlante con tre fili di segnale.

```cpp
#include <Audio.h>          // libreria ESP32-audioI2S

Audio audio;

void setup() {
  // ... connessione al Wi-Fi ...
  audio.setPinout(26, 25, 22);              // BCLK, LRCLK, DIN
  audio.setVolume(12);                      // da 0 a 21
  audio.connecttohost("http://stream.example.com/radio.mp3");
}

void loop() {
  audio.loop();                             // decodifica e manda i campioni
}
```

Con una scheda SD al posto della rete, la stessa libreria riproduce file MP3 e WAV.

## I moduli già pronti

Il **DFPlayer Mini** è un lettore MP3 completo con il suo slot per la microSD e un amplificatore da 3 W.
Si comanda via [UART](@uart) con comandi semplici: riproduci il brano 3, alza il volume.
È la strada più rapida per far parlare un progetto con un Arduino Uno.

## I microfoni

| Microfono | Uscita | Note |
| --- | --- | --- |
| MAX4466, MAX9814 | Analogica | Elettrete con amplificatore, si legge con `analogRead()` |
| INMP441 | I2S digitale | Qualità molto migliore, solo con ESP32 e simili |
| KY-038 | Analogica e soglia digitale | Rileva un rumore, non registra |

Per misurare il **volume** basta campionare per qualche decina di millisecondi e prendere la differenza tra massimo e minimo.

```cpp
int livelloSonoro() {
  int minimo = 1023, massimo = 0;
  unsigned long inizio = millis();
  while (millis() - inizio < 50) {          // 50 ms: abbastanza per i suoni gravi
    int v = analogRead(A0);
    minimo = min(minimo, v);
    massimo = max(massimo, v);
  }
  return massimo - minimo;                  // ampiezza picco-picco
}
```

Per sapere **quali frequenze** contiene un suono serve la trasformata di Fourier, con una libreria come `arduinoFFT`.
È la base di un accordatore o di luci che seguono la musica.

## Sfide nel simulatore

E: Nello sketch della melodia cambia le note per suonare la scala di Do: 262, 294, 330, 349, 392, 440, 494.
S: Sostituisci i sette valori dell'array `NOTE`. Se cambi anche il numero delle note, aggiorna il 7 nel ciclo `for` e l'array `DURATE`.

E: Raddoppia la velocità della melodia.
S: Dimezza i valori di `DURATE`: il `delay` che segue ogni nota usa gli stessi numeri e si accorcia da solo.

Q: Da che cosa dipende l'altezza di una nota prodotta con tone()?
+ Dalla frequenza
- Dalla tensione
- Dalla durata
= Il La del diapason è a 440 Hz: raddoppiando la frequenza si sale di un'ottava.

## Esercizi

E: Che frequenza ha il La dell'ottava sopra a quello a 440 Hz? E quello dell'ottava sotto?
S: 880 Hz e 220 Hz: a ogni ottava la frequenza raddoppia o si dimezza.

E: Colleghi un buzzer a 5 V e senti solo un clic. Che tipo di buzzer è?
S: Passivo. Non ha oscillatore interno: va pilotato con un'onda quadra, per esempio con `tone()`.

E: Quanto spazio occupa un minuto di audio mono a 16 000 campioni al secondo e 16 bit?
S: 16 000 × 2 byte × 60 s = 1 920 000 byte, circa 1,9 MB.

=== salvare-i-dati | Salvare i dati
Le variabili di un programma vivono nella RAM, e la RAM si svuota quando togli l'alimentazione.
Per ricordare un'impostazione, una calibrazione o mesi di misure serve una memoria che non dimentica.

## Le memorie

| Memoria | Sopravvive allo spegnimento | Scritture | Uso |
| --- | --- | --- | --- |
| RAM | No | Illimitate | Variabili del programma |
| Flash | Sì | 10 000 – 100 000 per cella | Il programma, file, impostazioni |
| EEPROM | Sì | circa 100 000 per cella | Poche impostazioni |
| Scheda SD | Sì | Molte, con livellamento dell'usura | Grandi quantità di dati |
| FRAM | Sì | Praticamente illimitate | Dati scritti molto spesso |

## Il limite delle scritture

Flash ed EEPROM si consumano: ogni cella regge un numero limitato di scritture.

Centomila sembrano tante.
Ma un programma che salva un valore a ogni giro del `loop()` le esaurisce in pochi minuti.

- Scrivi **solo quando il valore cambia davvero**.
- Non salvare a ogni passo: aspetta che l'utente abbia finito di regolare.
- Per i dati che cambiano spesso, usa la RAM e salva ogni tanto, o prima di spegnere.

## La EEPROM di Arduino

L'Arduino Uno ha 1024 byte di EEPROM.

```cpp
#include <EEPROM.h>

struct Impostazioni {
  int luminosita;
  float soglia;
  byte versione;
};

Impostazioni imp;

void carica() {
  EEPROM.get(0, imp);                 // legge la struttura dall'indirizzo 0
  if (imp.versione != 1) {            // memoria mai scritta, o di un'altra versione
    imp = {128, 25.0, 1};             // valori predefiniti
    EEPROM.put(0, imp);
  }
}

void salva() {
  EEPROM.put(0, imp);                 // put scrive solo i byte che sono cambiati
}
```

Il campo `versione` risolve due problemi.
Una EEPROM nuova contiene tutti 255, e così si riconosce.
E quando cambi la struttura, aumenti il numero e il programma riparte dai valori predefiniti invece di leggere dati senza senso.

Guarda che cosa finisce davvero nelle celle.

{{demo:eeprom}}

Un `int` occupa due celle, un `float` quattro: per questo due dati non possono stare allo stesso indirizzo.
Prova a scrivere 40000 come `int`: su un Arduino Uno non ci sta.
Poi alza le scritture al giorno: salvare un valore a ogni giro di `loop` consuma la memoria in poche ore.

## Preferences su ESP32

L'ESP32 non ha una EEPROM: usa una parte della flash.
La libreria `Preferences` la organizza come coppie nome-valore, e distribuisce le scritture per consumare le celle in modo uniforme.

```cpp
#include <Preferences.h>

Preferences prefs;

void setup() {
  Serial.begin(115200);
  prefs.begin("config", false);                    // uno spazio dei nomi, in lettura e scrittura

  int avvii = prefs.getInt("avvii", 0) + 1;        // 0 è il valore se la chiave non esiste
  prefs.putInt("avvii", avvii);
  Serial.print("Avvio numero ");
  Serial.println(avvii);

  String rete = prefs.getString("ssid", "");
  prefs.end();
}

void loop() {}
```

È il posto giusto per le credenziali del Wi-Fi inserite dall'utente, le calibrazioni e i contatori.

## Un file system nella flash

Per salvare file interi, come una pagina web, un'immagine o un file di configurazione, l'ESP32 può usare una parte della flash come un piccolo disco, con **LittleFS**.

```cpp
#include <LittleFS.h>

void setup() {
  Serial.begin(115200);
  LittleFS.begin(true);                            // true: formatta se è la prima volta

  File f = LittleFS.open("/registro.txt", "a");    // "a": aggiunge in coda
  f.println(millis());
  f.close();

  f = LittleFS.open("/registro.txt", "r");
  while (f.available()) Serial.write(f.read());
  f.close();
}

void loop() {}
```

## La scheda SD

Per grandi quantità di dati, o per portarli su un computer, si usa una microSD.
Come collegarla è nel capitolo sull'[SPI](@spi).

Il formato più comodo è il **CSV**: una riga per misura, valori separati da una virgola o da un punto e virgola.
Lo apre qualunque foglio di calcolo.

```cpp
void registra(float temperatura, float umidita) {
  File f = SD.open("/dati.csv", FILE_APPEND);
  if (!f) return;
  f.print(millis() / 1000);
  f.print(";");
  f.print(temperatura, 1);
  f.print(";");
  f.println(umidita, 0);
  f.close();                       // chiudere a ogni riga protegge dai blackout
}
```

Aprire e chiudere a ogni riga è più lento, ma se manca la corrente perdi al massimo l'ultima misura.

## Data e ora

Un registro senza l'ora serve a poco.
`millis()` dice solo quanto tempo è passato dall'accensione.

- Con il Wi-Fi, l'ora arriva da un server **NTP**, come visto nel capitolo sul [Wi-Fi](@wifi).
- Senza rete serve un **RTC**, un orologio con la sua batteria.

Il **DS3231** è molto preciso: sbaglia di pochi secondi al mese, e mantiene l'ora per anni con una pila a bottone.

```cpp
#include <RTClib.h>

RTC_DS3231 rtc;

void setup() {
  Serial.begin(115200);
  rtc.begin();
  if (rtc.lostPower()) {
    rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));   // imposta l'ora di compilazione
  }
}

void loop() {
  DateTime ora = rtc.now();
  char testo[20];
  snprintf(testo, sizeof(testo), "%04d-%02d-%02d %02d:%02d:%02d",
           ora.year(), ora.month(), ora.day(), ora.hour(), ora.minute(), ora.second());
  Serial.println(testo);
  delay(1000);
}
```

Il formato anno-mese-giorno ha un vantaggio: l'ordine alfabetico coincide con quello cronologico.

## JSON

Per le configurazioni e per scambiare dati con un server si usa il **JSON**, con la libreria `ArduinoJson`.

```cpp
#include <ArduinoJson.h>

JsonDocument doc;
doc["sensore"] = "salotto";
doc["temperatura"] = 21.5;
doc["allarme"] = false;

String testo;
serializeJson(doc, testo);      // {"sensore":"salotto","temperatura":21.5,"allarme":false}
```

La stessa libreria fa il percorso inverso con `deserializeJson()`.

Q: Perché non si scrive nella EEPROM a ogni giro di loop()?
- Perché è troppo lenta da leggere
- Perché si cancella da sola
+ Perché ogni cella sopporta un numero limitato di scritture
= Circa centomila per cella: si scrive solo quando un valore cambia davvero.

## Esercizi

E: Un programma scrive in EEPROM una volta al secondo. Con celle da 100 000 scritture, dopo quanto si consumano?
S: Dopo 100 000 secondi, cioè meno di 28 ore.

E: Come distingui una EEPROM mai scritta da una che contiene le tue impostazioni?
S: Salvando insieme ai dati un numero di versione o un valore noto. Una EEPROM vergine contiene 255 in ogni cella.

E: Perché in un datalogger conviene chiudere il file dopo ogni riga?
S: I dati vengono scritti davvero sulla scheda solo alla chiusura o allo svuotamento del buffer. Se manca l'alimentazione con il file aperto, le ultime righe e a volte l'intero file vanno persi.

=== radio | Radio
Il Wi-Fi e il Bluetooth non sono gli unici modi per comunicare senza fili.
Quando serve più distanza, meno consumo o nessun router, ci sono altre radio, ognuna con il suo compromesso tra portata, velocità ed energia.

## Il compromesso

Con la stessa potenza si può andare lontano oppure veloci, non tutte e due.

| Tecnologia | Portata tipica | Velocità | Consumo | Serve un'infrastruttura |
| --- | --- | --- | --- | --- |
| Wi-Fi | 30 – 50 m | Molto alta | Alto | Router |
| Bluetooth LE | 10 – 30 m | Bassa | Molto basso | No |
| ESP-NOW | 100 – 200 m | Media | Basso | No |
| nRF24L01 | 30 – 100 m | Media | Basso | No |
| LoRa | 2 – 10 km | Bassissima | Basso | No (o gateway LoRaWAN) |
| 433 MHz OOK | 20 – 100 m | Bassissima | Basso | No |

Le portate valgono all'aperto e senza ostacoli.
I muri le riducono molto.

## Le frequenze

Le radio dei nostri progetti usano bande libere, per le quali non serve una licenza.

| Banda | Usata da | Note |
| --- | --- | --- |
| 433 MHz | Telecomandi, stazioni meteo | Attraversa bene i muri |
| 868 MHz | LoRa in Europa | Lunga portata |
| 2,4 GHz | Wi-Fi, Bluetooth, nRF24, ESP-NOW | Affollata, più velocità |

Le frequenze basse viaggiano più lontano e passano meglio gli ostacoli.
Quelle alte trasportano più dati.

Libere non vuol dire senza regole.
In Europa, sulla banda a 868 MHz, ogni dispositivo può trasmettere solo per una piccola frazione del tempo, in molti sottocanali l'1%.

## ESP-NOW

**ESP-NOW** è un protocollo di Espressif che fa parlare gli ESP32 direttamente tra loro, senza router.

- Non c'è connessione da stabilire: il messaggio parte subito.
- Ogni messaggio porta fino a 250 byte.
- I dispositivi si riconoscono dall'**indirizzo MAC**.

Poiché la scheda resta sveglia pochi millisecondi invece di alcuni secondi, è ideale per i sensori a batteria.

Il trasmettitore.

```cpp
#include <WiFi.h>
#include <esp_now.h>

uint8_t DESTINATARIO[] = {0x24, 0x6F, 0x28, 0xAA, 0xBB, 0xCC};   // il MAC del ricevitore

struct Messaggio { float temperatura; int batteria; };

void setup() {
  WiFi.mode(WIFI_STA);
  esp_now_init();

  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, DESTINATARIO, 6);
  esp_now_add_peer(&peer);

  Messaggio m = {21.5, 87};
  esp_now_send(DESTINATARIO, (uint8_t *)&m, sizeof(m));
}

void loop() {}
```

Il ricevitore.

```cpp
#include <WiFi.h>
#include <esp_now.h>

struct Messaggio { float temperatura; int batteria; };

void ricevuto(const esp_now_recv_info_t *info, const uint8_t *dati, int lunghezza) {
  Messaggio m;
  memcpy(&m, dati, sizeof(m));
  Serial.print(m.temperatura);
  Serial.print(" C, batteria ");
  Serial.println(m.batteria);
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  Serial.println(WiFi.macAddress());      // l'indirizzo da copiare nel trasmettitore
  esp_now_init();
  esp_now_register_recv_cb(ricevuto);
}

void loop() {}
```

La firma della funzione di ricezione è quella del core ESP32 dalla versione 3.0.
Trasmettitore e ricevitore devono usare la stessa struttura dati.

## nRF24L01

È una radio a 2,4 GHz che costa pochissimo e si collega via SPI a qualunque microcontrollore.
Ogni modulo può ascoltare fino a sei trasmettitori.

```cpp
#include <SPI.h>
#include <RF24.h>

RF24 radio(9, 10);                          // CE, CSN
const byte INDIRIZZO[6] = "nodo1";

void setup() {
  radio.begin();
  radio.setPALevel(RF24_PA_LOW);            // potenza bassa: basta per le prove sul tavolo
  radio.openWritingPipe(INDIRIZZO);
  radio.stopListening();                    // modalità trasmettitore
}

void loop() {
  int lettura = analogRead(A0);
  radio.write(&lettura, sizeof(lettura));
  delay(1000);
}
```

Il ricevitore usa `openReadingPipe()`, `startListening()` e `radio.read()`.

!!! warning "Alimentazione"
    Il modulo lavora a 3,3 V e si danneggia con 5 V.
    Il pin 3,3 V di un Arduino Uno fatica a reggere i picchi di trasmissione: un condensatore da 10 µF saldato tra VCC e GND del modulo risolve la maggior parte dei malfunzionamenti.

## LoRa

**LoRa** scambia la velocità con la distanza.
Usa una modulazione che resta leggibile anche quando il segnale è molto più debole del rumore.

Il parametro principale è lo **spreading factor**, da 7 a 12.

| Spreading factor | Velocità | Portata | Tempo in aria di 20 byte |
| --- | --- | --- | --- |
| SF7 | circa 5 kbit/s | Minore | circa 60 ms |
| SF9 | circa 1,7 kbit/s | Media | circa 200 ms |
| SF12 | circa 0,3 kbit/s | Massima | circa 1,5 s |

Ogni passo in più raddoppia circa il tempo di trasmissione, e quindi il consumo.

```cpp
#include <SPI.h>
#include <LoRa.h>

void setup() {
  Serial.begin(115200);
  LoRa.setPins(5, 14, 2);                   // NSS, RESET, DIO0
  if (!LoRa.begin(868E6)) {                 // 868 MHz
    Serial.println("Modulo LoRa non trovato");
    while (true) delay(10);
  }
  LoRa.setSpreadingFactor(9);
}

void loop() {
  LoRa.beginPacket();
  LoRa.print("temperatura=21.5");
  LoRa.endPacket();
  delay(60000);                             // un messaggio al minuto
}
```

!!! warning "Mai senza antenna"
    Trasmettere con un modulo radio senza antenna collegata può danneggiare lo stadio finale.

**LoRaWAN** è un protocollo costruito sopra LoRa.
I dispositivi parlano con dei *gateway* collegati a Internet, e una rete come The Things Network inoltra i dati alla tua applicazione.

## I moduli a 433 MHz

Una coppia trasmettitore e ricevitore che costa meno di un caffè.
Usano la modulazione più semplice possibile: portante accesa per un 1, spenta per uno 0.

Con la libreria `rc-switch` si possono copiare i codici di molti telecomandi e comandare le prese radiocomandate.
Non c'è conferma di ricezione, e i disturbi sono frequenti.

## L'antenna

Un'antenna è un conduttore la cui lunghezza è legata alla lunghezza d'onda.

```
lunghezza d'onda = 300 / frequenza in MHz   (in metri)
```

L'antenna più semplice è un filo lungo un quarto d'onda.

| Frequenza | Quarto d'onda |
| --- | --- |
| 433 MHz | 17,3 cm |
| 868 MHz | 8,6 cm |
| 2,4 GHz | 3,1 cm |

Per una buona portata.

- Tieni le antenne **verticali e parallele** tra loro.
- Mettile **in alto** e lontane da oggetti metallici.
- Non chiuderle in una scatola di metallo.

## Arriverà il segnale?

La domanda si risolve con una sottrazione, a patto di contare tutto in decibel.
Si parte dalla potenza trasmessa, si toglie quello che si perde per strada, e si guarda se quello che arriva è ancora sopra la sensibilità del ricevitore.

{{demo:link}}

Raddoppiare la distanza costa 6 dB; un muro ne costa una decina, a volte molti di più.
LoRa ha ricevitori così sensibili da reggere perdite enormi: è così che fa chilometri con la stessa potenza di un telecomando.
Il prezzo è la velocità: più il ricevitore è sensibile, più i dati viaggiano lenti.

## Rendere affidabile un collegamento

Una radio perde pacchetti.
Un sistema fatto bene lo dà per scontato.

- **Conferma**: il ricevitore risponde, e chi trasmette ritenta se non sente la risposta.
- **Numero di sequenza**: per riconoscere i messaggi doppi o mancanti.
- **Controllo di integrità**: un codice CRC permette di scartare i messaggi corrotti.
- **Ritardo casuale** prima di ritentare, per non scontrarsi di nuovo con chi ha trasmesso insieme a te.

## Quale scegliere

| Ti serve | Scegli |
| --- | --- |
| Sensori a batteria nella stessa casa, con ESP32 | ESP-NOW |
| Collegare Arduino senza Wi-Fi | nRF24L01 |
| Un sensore in fondo al campo o in montagna | LoRa |
| Parlare con un telefono | Bluetooth LE |
| Comandare prese radiocomandate | 433 MHz |
| Mandare molti dati o raggiungere Internet | Wi-Fi |

Q: Che cosa si paga, di solito, per avere più portata con la stessa potenza?
+ La velocità dei dati
- La durata dell'antenna
- Niente
= Trasmettere più lentamente rende il segnale più facile da riconoscere in mezzo al rumore.

## Esercizi

E: Quanto è lungo un quarto d'onda a 868 MHz?
S: La lunghezza d'onda è 300 / 868 ≈ 0,345 m. Un quarto è circa 8,6 cm.

E: Perché ESP-NOW è più adatto del Wi-Fi a un sensore a batteria?
S: Non deve collegarsi a un router né ottenere un indirizzo: trasmette in pochi millisecondi invece che in alcuni secondi, e resta sveglio molto meno.

E: Un messaggio LoRa a SF12 resta in aria 1,5 secondi. Con il limite dell'1% del tempo, ogni quanto puoi trasmetterlo?
S: Al massimo una volta ogni 150 secondi: 1,5 s sono l'1% di 150 s.
