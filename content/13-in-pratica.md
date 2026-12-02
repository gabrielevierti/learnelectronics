# In pratica
> Dal prototipo al circuito stampato, il metodo per trovare i guasti e un progetto completo dall'inizio alla fine.

=== dal-prototipo-al-pcb | Dal prototipo al PCB
Un circuito su breadboard funziona finché nessuno lo tocca.
Per farlo durare bisogna saldarlo, e ci sono tre gradini: la millefori, la scheda di sviluppo su misura e il circuito stampato.

## La basetta millefori

È una piastra con una griglia di fori e piazzole di rame.
I componenti si saldano e si collegano tra loro con fili o con ponti di stagno.

| Tipo | Piazzole | Adatta a |
| --- | --- | --- |
| A piazzole isolate | Ogni foro è separato | Massima libertà, più lavoro |
| A strisce | File di fori collegate | Circuiti semplici e lineari |
| Formato breadboard | Stessa disposizione della breadboard | Trasferire un prototipo così com'è |

Quella in formato breadboard è la più comoda per cominciare: copi i collegamenti uno a uno.

Consigli pratici.

- Usa **zoccoli e connettori femmina** per le schede e i moduli: potrai recuperarli.
- Disegna prima la disposizione su carta a quadretti.
- Tieni le linee di alimentazione più grosse delle altre.

## Perché un circuito stampato

Un **PCB**, *Printed Circuit Board*, sostituisce i fili con piste di rame.

- È compatto e ripetibile: dieci schede identiche costano poco più di una.
- Non ha fili che si staccano.
- Permette di usare componenti a montaggio superficiale.
- Si comporta meglio dal punto di vista elettrico.

Oggi far produrre cinque schede costa pochi euro, più la spedizione.

{{fig:pcblayers}}

## Il percorso

1. **Schema.** Disegni il circuito con i simboli.
2. **Impronte.** A ogni simbolo associ la forma fisica del componente.
3. **Disposizione.** Posizioni i componenti sulla scheda.
4. **Sbroglio.** Disegni le piste che li collegano.
5. **Controllo.** Il programma verifica le regole di progetto.
6. **Produzione.** Esporti i file e li invii al produttore.

## Il programma

**KiCad** è gratuito, open source e usato anche a livello professionale.
È la scelta consigliata.

**EasyEDA** funziona nel browser ed è integrato con un produttore e un catalogo di componenti: è la via più rapida per la prima scheda.

## Lo schema

Uno schema fatto bene evita metà degli errori.

- Dai un nome ai segnali con le etichette invece di tirare fili ovunque.
- Metti un condensatore da 100 nF accanto a ogni integrato.
- Aggiungi i **punti di test** sui segnali importanti.
- Fai girare il controllo elettrico, **ERC**, e risolvi ogni avviso.

## Le impronte

L'**impronta**, o footprint, è il disegno delle piazzole su cui il componente viene saldato.
Deve corrispondere esattamente al componente reale.

Un'impronta sbagliata è l'errore più comune e più costoso: la scheda arriva e il componente non ci entra.

Stampa il progetto su carta in scala reale e appoggiaci sopra i componenti prima di ordinare.

## La disposizione

- Parti dai componenti con una posizione obbligata: connettori, pulsanti, display.
- Metti il microcontrollore al centro e il resto attorno, vicino ai pin a cui è collegato.
- I condensatori di disaccoppiamento vanno **attaccati** ai piedini di alimentazione.
- Tieni lontani i regolatori switching e i motori dai segnali analogici.
- Lascia libera la zona dell'antenna di un ESP32: niente rame sotto e ai lati.

## Le piste

| Corrente | Larghezza minima, rame da 35 µm |
| --- | --- |
| Segnali | 0,2 – 0,25 mm |
| 1 A | 0,5 mm |
| 2 A | 1 mm |
| 5 A | 3 mm |

- Evita gli angoli retti: usa tratti a 45 gradi.
- Tieni corte le piste dei segnali veloci.
- Fai più larghe le piste di alimentazione.

Quanto larga deve essere una pista dipende dalla corrente che porta.

{{demo:trace}}

Per i segnali va bene quasi qualsiasi larghezza: le correnti sono di pochi milliampere.
Per l'alimentazione di un motore o di una striscia di LED no: una pista sottile scalda, e fa cadere tensione lungo la strada.
Nel dubbio, falla più larga: sul circuito stampato lo spazio di solito c'è, e il rame in più non costa nulla.

## Il piano di massa

Su una scheda a due strati conviene riempire uno strato intero con un'area di rame collegata a massa.

Ogni componente ha così un ritorno di corrente corto e diretto, i disturbi diminuiscono e lo sbroglio si semplifica: per collegare un pin a massa basta un foro.

Un foro metallizzato che collega i due strati si chiama **via**.

## Il controllo delle regole

Il **DRC**, *Design Rule Check*, verifica che il progetto rispetti i limiti del produttore: larghezza minima delle piste, distanze, diametro dei fori.
Segnala anche i collegamenti dimenticati.

Non si ordina una scheda con errori di DRC.

## La produzione

Al produttore si inviano i file **Gerber**, uno per strato, e il file di foratura.
Le impostazioni standard vanno bene per quasi tutto: due strati, spessore 1,6 mm, rame da 35 µm.

Molti produttori offrono anche l'**assemblaggio**: saldano loro i componenti a montaggio superficiale.
Servono due file in più, la distinta dei componenti e le loro posizioni.

## Prima di ordinare

- Le impronte corrispondono ai componenti che hai?
- I connettori sono nel verso giusto?
- La polarità di diodi, elettrolitici e integrati è indicata sulla serigrafia?
- Ci sono i fori di fissaggio?
- I pin di programmazione sono accessibili?
- C'è scritto il nome della scheda e la versione?

## La prima scheda

La prima versione ha sempre un errore.
È normale, ed è il motivo per cui si scrive la versione sulla serigrafia.

Un filo volante e una pista tagliata con il cutter sistemano la maggior parte dei problemi.
Poi si corregge il progetto e si ordina la versione successiva.

## Il contenitore

Un circuito senza scatola resta un prototipo.
Con una stampante 3D il contenitore si disegna su misura attorno alla scheda: KiCad esporta il modello tridimensionale del PCB, da importare nel programma di modellazione.

Q: Che cos'è una via?
+ Un foro metallizzato che collega le piste di due strati
- Una pista molto larga
- Il bordo della scheda
= Permette a una pista di cambiare strato per scavalcarne un'altra.

=== debug | Debug
Un circuito che non funziona al primo colpo è la norma.
Quello che distingue chi ha esperienza è il metodo con cui trova il guasto.

## L'atteggiamento

Il circuito fa esattamente quello che gli hai detto, con i collegamenti e con il codice.
Se non fa quello che volevi, una delle tue convinzioni è sbagliata.

Il debug consiste nel trovare quale, verificandole una per una invece di darle per buone.

## Dividere il problema

Un sistema ha tre parti: l'alimentazione, i collegamenti, il programma.
E ogni progetto è fatto di blocchi: il sensore, il display, la rete.

La tecnica fondamentale è **isolare**.

- Prova ogni blocco da solo, con uno sketch di esempio della sua libreria.
- Quando qualcosa smette di funzionare, torna all'ultima versione che andava e aggiungi una cosa alla volta.
- Se due blocchi funzionano da soli ma non insieme, il problema è nella loro interazione: un pin in comune, l'alimentazione, la memoria.

## Prima l'alimentazione

È la prima cosa da misurare, sempre.

- La tensione è quella giusta, **misurata sui piedini del componente** e non all'uscita dell'alimentatore?
- Regge quando il carico si accende, o crolla?
- Le masse di tutte le schede sono collegate tra loro?

Una quantità sorprendente di guasti "inspiegabili" è un'alimentazione che cede per qualche millisecondo.

## Poi i collegamenti

- Il filo è nel foro giusto? Sulla breadboard basta sbagliare di una fila.
- I pin del modulo sono quelli che pensi? L'ordine cambia da un produttore all'altro.
- TX e RX sono incrociati? SDA e SCL sono al loro posto?
- I componenti polarizzati sono nel verso giusto?
- Le saldature sono buone?

Il multimetro in continuità, a circuito spento, risponde a quasi tutte queste domande.

## Poi il programma

La seriale è il primo strumento.

```cpp
Serial.println("1: inizio setup");
sensore.begin();
Serial.println("2: sensore avviato");
WiFi.begin(SSID, PASSWORD);
Serial.println("3: wifi avviato");
```

L'ultima riga stampata dice dove il programma si è fermato.

Poi si stampano i valori.

```cpp
Serial.print("lettura=");
Serial.print(lettura);
Serial.print(" soglia=");
Serial.println(soglia);
```

Quasi sempre, il valore che vedi non è quello che ti aspettavi.
È lì che c'è l'errore.

## Un percorso guidato

Quando non sai da dove cominciare, comincia da qui.

{{demo:debugtree}}

## Prova: trova il guasto

Questo sketch dovrebbe accendere il LED al buio e spegnerlo quando c'è luce.
Invece il LED resta sempre acceso.

```cpp
const int SENSORE = A0, LED = 9;
const int SOGLIA = 2000;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int luce = analogRead(SENSORE);
  if (luce > SOGLIA) digitalWrite(LED, LOW);    // tanta luce: spento
  else digitalWrite(LED, HIGH);                 // buio: acceso
  delay(100);
}
```

{{sim:ldr-led9}}

Non tirare a indovinare: fai parlare il programma.
Aggiungi `Serial.println(luce);` dopo la lettura, avvia e muovi il cursore della luce.

E: Qual è il guasto, e come si ripara?
S: `analogRead` su un Arduino Uno restituisce valori da 0 a 1023: la lettura non può mai superare 2000, quindi il LED non si spegne mai. Guarda sul monitor seriale che valori arrivano al buio e alla luce, e scegli una soglia a metà strada.

## I sintomi tipici

| Sintomo | Cause più probabili |
| --- | --- |
| La scheda si resetta da sola | Alimentazione insufficiente, picchi di un motore o della radio, watchdog |
| Un sensore I2C non risponde | SDA e SCL scambiati, indirizzo sbagliato, pull-up mancanti |
| Letture analogiche instabili | Pin flottante, massa non comune, manca un condensatore di filtro |
| Caratteri strani sulla seriale | Baud rate diverso tra scheda e monitor |
| Un pulsante conta più volte | Rimbalzi dei contatti |
| Funziona da USB ma non a batteria | Tensione troppo bassa, dropout del regolatore, batteria che non regge i picchi |
| Funziona per ore e poi si blocca | Memoria esaurita, variabile che trabocca, connessione persa e non ripristinata |
| Lo sketch non si carica | Porta o scheda sbagliata nell'IDE, cavo USB di sola ricarica, pin di avvio occupato |
| Un componente scotta | Polarità invertita, cortocircuito, corrente oltre i limiti |

## I messaggi di errore dell'ESP32

Quando un ESP32 va in crisi, scrive il motivo sulla seriale.

| Messaggio | Significato |
| --- | --- |
| `Brownout detector was triggered` | La tensione è scesa sotto la soglia |
| `Guru Meditation Error ... LoadProhibited` | Accesso a memoria non valida, di solito un puntatore nullo |
| `Task watchdog got triggered` | Un task ha tenuto occupata la CPU troppo a lungo |
| `Stack canary watchpoint triggered` | Un task ha esaurito il suo stack |
| `rst:0x10 (RTCWDT_RTC_RESET)` | Riavvio da watchdog, spesso per un pin di avvio forzato |

Nell'IDE, lo strumento **ESP Exception Decoder** traduce gli indirizzi stampati dopo un crash nei nomi delle funzioni e nei numeri di riga.

## La memoria

Su un Arduino Uno la RAM è il limite più frequente.
Quando finisce, il programma non dà errori: comincia a comportarsi in modo assurdo.

- Tieni le stringhe fisse nella flash con la macro `F()`.

```cpp
Serial.println(F("Questa scritta non occupa RAM"));
```

- Evita l'uso intensivo di `String`, che frammenta la memoria.
- Controlla il messaggio del compilatore: sopra il 75% di RAM usata dalle variabili globali, sei a rischio.

Su ESP32 puoi chiedere quanta memoria resta.

```cpp
Serial.println(ESP.getFreeHeap());
```

Se quel numero scende col tempo, c'è una perdita di memoria.

## Gli strumenti

- **Multimetro**: tensioni, continuità, correnti.
- **Analizzatore logico**: che cosa viaggia davvero su un bus.
- **Oscilloscopio**: la forma dei segnali, i disturbi, i cali dell'alimentazione.
- **Un secondo esemplare**: sostituire un modulo con uno uguale dice subito se era guasto.

## Scambiare i pezzi

Quando hai un sospetto, sostituisci un solo elemento alla volta con uno che sai essere funzionante: il cavo, il sensore, la scheda, l'alimentatore.

Se il problema segue il pezzo, il colpevole è quello.
Se resta, hai escluso un'ipotesi.

Il cavo USB merita un sospetto in più di quanto sembri: molti sono di sola ricarica, senza i fili dei dati.

## Spiegarlo a qualcuno

Descrivere il problema ad alta voce, passo per passo, fa emergere l'ipotesi che non avevi controllato.
Funziona anche con un collega immaginario.

Quando chiedi aiuto in un forum, indica sempre queste cose.

1. Che cosa volevi ottenere.
2. Che cosa succede invece.
3. Lo schema dei collegamenti, anche fotografato.
4. Il codice completo, ridotto al minimo che mostra il problema.
5. Che cosa hai già provato.

Preparare questa lista, molto spesso, basta a trovare la soluzione da soli.

## Costruire per il debug

I progetti che si sistemano in fretta sono quelli pensati per essere controllati.

- Un LED di stato che lampeggia in modo diverso a seconda della fase.
- Messaggi sulla seriale all'avvio, con la versione del programma.
- Punti di test sulle alimentazioni e sui segnali importanti.
- Un controllo all'accensione che verifica la presenza di ogni sensore e lo dichiara.

Q: Qual è la prima cosa da controllare quando un circuito non funziona?
- Il programma
- Il sensore più costoso
+ L'alimentazione
= Tensione giusta nel posto giusto e masse collegate: molti guasti finiscono qui.

=== stazione-meteo | Progetto: stazione meteo
Questo progetto mette insieme quasi tutto quello che hai visto.
Una stazione meteo a batteria che misura temperatura, umidità e pressione, le mostra su una pagina web e dura mesi.

## Che cosa serve

| Componente | Ruolo |
| --- | --- |
| Scheda ESP32 | Microcontrollore e Wi-Fi |
| BME280 su schedina I2C | Temperatura, umidità, pressione |
| Cella 18650 con portabatteria | Alimentazione |
| Modulo TP4056 con protezione | Carica e protezione della cella |
| Regolatore LDO a 3,3 V (HT7333 o MCP1700) | Alimentazione dell'ESP32 |
| Due resistenze da 1 MΩ, un condensatore da 100 nF | Misura della batteria |

## Lo schema

**Alimentazione.**

1. Cella → piazzole B+ e B− del TP4056.
2. OUT+ del TP4056 → ingresso del regolatore.
3. Uscita del regolatore → pin 3V3 dell'ESP32.
4. Tutte le masse insieme.
5. Un condensatore da 10 µF all'ingresso e uno all'uscita del regolatore, più 470 µF vicino all'ESP32 per i picchi del Wi-Fi.

**Sensore.**

| BME280 | ESP32 |
| --- | --- |
| VCC | 3V3 |
| GND | GND |
| SDA | GPIO 21 |
| SCL | GPIO 22 |

**Misura della batteria.**

Due resistenze da 1 MΩ in serie tra il positivo della cella e massa.
Il punto di mezzo va al GPIO 34, con 100 nF verso massa.

Si usa il GPIO 34 perché appartiene all'ADC1, che funziona anche con il Wi-Fi acceso.

{{fig:weatherblocks}}

## I conti

Prima di costruire, i numeri.

**Il partitore.** Con due resistenze uguali la tensione si dimezza: 4,2 V diventano 2,1 V, dentro il campo dell'ADC.
La corrente sprecata è 4,2 V / 2 MΩ ≈ 2 µA.

**Il regolatore.** L'HT7333 ha un dropout di circa 0,1 V: regola finché la cella è sopra 3,4 V.
A riposo consuma 4 µA.

**L'autonomia.** Una misura ogni dieci minuti.

| Fase | Corrente | Durata |
| --- | --- | --- |
| Avvio e lettura | 40 mA | 0,5 s |
| Wi-Fi e invio | 130 mA | 3 s |
| Deep sleep, tutto compreso | 0,03 mA | 596,5 s |

```
I media = (40 × 0,5 + 130 × 3 + 0,03 × 596,5) / 600 ≈ 0,71 mA
```

Con una cella da 2500 mAh e l'80% utilizzabile: 2000 / 0,71 ≈ 2800 ore, quasi quattro mesi.

Con questa demo puoi rifare il conto con i tuoi numeri.

{{demo:battery}}

## Il programma

La scheda si sveglia, legge, trasmette e si riaddormenta.
Tutto avviene nel `setup()`.

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <Adafruit_BME280.h>

const char *SSID = "nome-della-rete";
const char *PASSWORD = "password";
const char *SERVER = "http://192.168.1.50:8080/misure";

const int PIN_BATTERIA = 34;
const uint64_t INTERVALLO_SECONDI = 600;

RTC_DATA_ATTR int numeroMisura = 0;     // sopravvive al deep sleep

Adafruit_BME280 bme;

void dormi() {
  esp_sleep_enable_timer_wakeup(INTERVALLO_SECONDI * 1000000ULL);
  Serial.flush();
  esp_deep_sleep_start();
}

bool connetti() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(SSID, PASSWORD);
  unsigned long inizio = millis();
  while (WiFi.status() != WL_CONNECTED) {
    if (millis() - inizio > 10000) return false;    // dopo 10 secondi rinuncia
    delay(100);
  }
  return true;
}

void setup() {
  Serial.begin(115200);
  numeroMisura++;

  // 1. Le misure, con la radio ancora spenta
  Wire.begin();
  if (!bme.begin(0x76)) {
    Serial.println("BME280 non trovato");
    dormi();
  }
  bme.setSampling(Adafruit_BME280::MODE_FORCED);    // una misura sola, poi il sensore dorme
  bme.takeForcedMeasurement();

  float temperatura = bme.readTemperature();
  float umidita = bme.readHumidity();
  float pressione = bme.readPressure() / 100.0;
  float batteria = analogReadMilliVolts(PIN_BATTERIA) / 1000.0 * 2.0;

  // 2. Il messaggio
  String corpo = "{";
  corpo += "\"n\":" + String(numeroMisura);
  corpo += ",\"temperatura\":" + String(temperatura, 1);
  corpo += ",\"umidita\":" + String(umidita, 0);
  corpo += ",\"pressione\":" + String(pressione, 1);
  corpo += ",\"batteria\":" + String(batteria, 2);
  corpo += "}";
  Serial.println(corpo);

  // 3. L'invio
  if (connetti()) {
    HTTPClient http;
    http.begin(SERVER);
    http.addHeader("Content-Type", "application/json");
    int codice = http.POST(corpo);
    Serial.print("Risposta del server: ");
    Serial.println(codice);
    http.end();
  } else {
    Serial.println("Rete non disponibile, riprovo al prossimo giro");
  }

  // 4. A dormire
  dormi();
}

void loop() {}
```

## Che cosa c'è dentro

Ogni scelta viene da un capitolo.

- Il sensore si legge via [I2C](@i2c), in modalità forzata per non consumare tra una misura e l'altra.
- La batteria si misura con un [partitore](@partitore-di-tensione) su un pin dell'[ADC1](@gpio-esp32).
- La radio si accende solo dopo le misure, come suggerito nel capitolo sull'[autonomia](@autonomia).
- La connessione ha un tempo massimo: senza, una rete assente terrebbe sveglia la scheda fino a scaricare la batteria.
- Il contatore usa la memoria RTC del [deep sleep](@deep-sleep).

## Il lato server

Il programma invia un JSON a un indirizzo della rete locale.
Dall'altra parte può esserci qualunque cosa sappia ricevere una richiesta HTTP.

- **Home Assistant**, con un webhook o meglio via MQTT.
- **Node-RED**, che riceve i dati e li salva o li mostra con pochi blocchi.
- Un piccolo programma in Python su un Raspberry Pi, che li scrive in un file CSV.
- Un servizio in rete come ThingSpeak.

## Costruirlo per l'esterno

- **Il sensore deve stare all'aria ma all'ombra.** Uno schermo a lamelle bianco, stampabile in 3D, lo protegge da sole e pioggia lasciando circolare l'aria.
- **Lontano dall'ESP32**, con dieci o venti centimetri di cavo: il calore della scheda falserebbe la misura.
- **La scatola dell'elettronica deve essere stagna**, con i cavi che entrano dal basso.
- **Il freddo riduce la capacità** della batteria: d'inverno l'autonomia cala.

## Migliorarlo

Sono tutti esercizi che puoi fare con quello che sai.

E: Aggiungi un controllo che, sotto i 3,3 V di batteria, manda la scheda a dormire per un'ora invece che per dieci minuti.
S: Dopo la lettura della batteria: `if (batteria < 3.3) { esp_sleep_enable_timer_wakeup(3600ULL * 1000000ULL); esp_deep_sleep_start(); }`. Protegge la cella da una scarica troppo profonda.

E: Come ridurresti il tempo di connessione al Wi-Fi?
S: Con un indirizzo IP statico, impostato con `WiFi.config()` prima di `WiFi.begin()`, per saltare la negoziazione DHCP. Si può anche salvare in memoria RTC il canale e l'indirizzo del router e passarli a `WiFi.begin()`.

E: Come faresti a trasmettere una volta all'ora mantenendo una misura ogni dieci minuti?
S: Salvando le misure in un array dichiarato `RTC_DATA_ATTR` e accendendo il Wi-Fi solo quando `numeroMisura % 6 == 0`, per inviare le sei misure insieme. Il Wi-Fi è la voce che consuma di più: così l'autonomia aumenta di molto.

E: Che cosa aggiungeresti per rendere la stazione indipendente dalla presa?
S: Un piccolo pannello solare da 1-2 W collegato all'ingresso del modulo di carica. Il consumo giornaliero è di circa 0,06 Wh, molto meno di quanto il pannello produce anche in inverno.

## E adesso

Hai le basi per leggere uno schema, scegliere i componenti, scrivere il programma e trovare gli errori.
Il resto si impara costruendo.

Scegli qualcosa che ti serve davvero, anche piccolo.
Un progetto che usi è il modo migliore per continuare.

Q: Perché la stazione meteo passa quasi tutto il tempo in deep sleep?
+ Per far durare la batteria mesi invece che giorni
- Per non scaldare il sensore
- Perché il Wi-Fi funziona solo a intervalli
= Sveglia consuma decine di milliampere, addormentata pochi microampere.

=== progetti-nel-simulatore | Cinque progetti da provare subito

Un progetto vero mette insieme più cose: un sensore, una decisione, un'uscita, e quasi sempre il tempo.
Qui ce ne sono cinque, completi e funzionanti nel simulatore.
Leggi lo sketch, fallo girare, poi rompilo: è il modo più rapido per capire a che cosa serve ogni riga.

## Un semaforo con la chiamata pedonale

Tre LED e un pulsante.
Il semaforo resta verde finché un pedone non preme il pulsante; allora passa al giallo, poi al rosso, e torna verde.

```cpp
const int ROSSO = 10, GIALLO = 9, VERDE = 8;
const int PULSANTE = 2;

enum Fase { AUTO_VERDE, AUTO_GIALLO, AUTO_ROSSO };
Fase fase = AUTO_VERDE;
unsigned long inizio = 0;
bool richiesta = false;

void mostra(bool rosso, bool giallo, bool verde) {
  digitalWrite(ROSSO, rosso);
  digitalWrite(GIALLO, giallo);
  digitalWrite(VERDE, verde);
}

void passa(Fase nuova) {
  fase = nuova;
  inizio = millis();          // ogni fase misura il tempo dal proprio inizio
}

void setup() {
  pinMode(ROSSO, OUTPUT);
  pinMode(GIALLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(PULSANTE, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(PULSANTE) == LOW) richiesta = true;   // un pedone ha chiamato
  unsigned long trascorso = millis() - inizio;

  switch (fase) {
    case AUTO_VERDE:
      mostra(false, false, true);
      if (richiesta && trascorso > 3000) passa(AUTO_GIALLO);   // almeno 3 secondi di verde
      break;
    case AUTO_GIALLO:
      mostra(false, true, false);
      if (trascorso > 2000) passa(AUTO_ROSSO);
      break;
    case AUTO_ROSSO:
      mostra(true, false, false);
      if (trascorso > 5000) {
        richiesta = false;
        passa(AUTO_VERDE);
      }
      break;
  }
}
```

{{sim:traffic}}

Il programma è una **macchina a stati**: in ogni momento si trova in una fase, e ogni fase sa solo che cosa mostrare e quando passare alla successiva.
Non c'è nessun `delay`: per questo il pulsante viene letto migliaia di volte al secondo, anche durante il rosso.
La variabile `richiesta` ricorda la pressione finché il semaforo non l'ha servita.

E: Fai lampeggiare il giallo invece di tenerlo fisso.
S: Nella fase `AUTO_GIALLO` sostituisci `mostra(false, true, false)` con `mostra(false, (trascorso / 250) % 2 == 0, false)`: il giallo cambia stato ogni quarto di secondo.

## Un sensore di parcheggio

Un sensore a ultrasuoni, un buzzer e un LED.

```cpp
const int TRIG = 7, ECHO = 6, BUZZER = 8, LED = 4;

float misuraCm() {
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long durata = pulseIn(ECHO, HIGH, 30000);
  if (durata == 0) return 999;          // nessuna eco: via libera
  return durata * 0.0343 / 2;
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float distanza = misuraCm();
  Serial.println(distanza);

  if (distanza > 100) {                 // lontano: silenzio
    noTone(BUZZER);
    digitalWrite(LED, LOW);
    delay(200);
  } else if (distanza < 10) {           // vicinissimo: suono continuo
    tone(BUZZER, 1000);
    digitalWrite(LED, HIGH);
    delay(100);
  } else {                              // in mezzo: bip tanto più fitti quanto più è vicino
    int pausa = map(distanza, 10, 100, 60, 600);
    tone(BUZZER, 1000, 50);
    digitalWrite(LED, HIGH);
    delay(50);
    digitalWrite(LED, LOW);
    delay(pausa);
  }
}
```

{{sim:parking}}

Tre zone, tre comportamenti.
In quella di mezzo `map` trasforma la distanza nella pausa tra un bip e l'altro: 10 cm diventano 60 ms, un metro diventa 600 ms.
Sposta l'ostacolo con il cursore e ascolta.

E: I bip hanno tutti la stessa altezza. Fai salire anche la nota quando l'ostacolo si avvicina.
S: Calcola la frequenza con un altro `map`, per esempio `int nota = map(distanza, 10, 100, 2000, 500);`, e usala al posto di 1000 in `tone(BUZZER, 1000, 50)`.

## Un termostato

Un sensore di temperatura, una manopola, un relè e un display.

```cpp
#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);

const int SENSORE = A0, MANOPOLA = A1, RELE = 7;
const float ISTERESI = 0.5;        // mezzo grado sopra e sotto
bool riscaldamento = false;

void setup() {
  digitalWrite(RELE, HIGH);        // modulo attivo basso: HIGH = spento
  pinMode(RELE, OUTPUT);
  lcd.init();
  lcd.backlight();
}

void loop() {
  float temperatura = analogRead(SENSORE) * 0.488;                       // LM35: 10 mV per grado
  float voluta = map(analogRead(MANOPOLA), 0, 1023, 100, 300) / 10.0;    // da 10 a 30 gradi

  if (temperatura < voluta - ISTERESI) riscaldamento = true;
  if (temperatura > voluta + ISTERESI) riscaldamento = false;
  digitalWrite(RELE, riscaldamento ? LOW : HIGH);

  lcd.setCursor(0, 0);
  lcd.print("Ora    ");
  lcd.print(temperatura, 1);
  lcd.print(" C  ");
  lcd.setCursor(0, 1);
  lcd.print("Voglio ");
  lcd.print(voluta, 1);
  lcd.print(riscaldamento ? " ON " : " OFF");
  delay(300);
}
```

{{sim:thermostat}}

La manopola sceglie la temperatura voluta, il sensore misura quella vera, il relè accende il riscaldamento.
L'**isteresi** evita che il relè scatti di continuo: si accende mezzo grado sotto la soglia e si spegne mezzo grado sopra.
Porta la temperatura vicino a quella voluta e muovila piano: in mezzo alla fascia il relè non cambia.

E: Che cosa succede se porti `ISTERESI` a zero?
S: Appena la temperatura oscilla attorno alla soglia, anche solo per il rumore della misura, il relè si accende e si spegne a ogni lettura. Un relè vero durerebbe poco, e una caldaia ancora meno.

## Una manopola che guida un servo

```cpp
#include <Servo.h>

Servo servo;
const int MANOPOLA = A0;
float posizione = 90;              // la posizione, filtrata

void setup() {
  servo.attach(9);
  Serial.begin(9600);
}

void loop() {
  int bersaglio = map(analogRead(MANOPOLA), 0, 1023, 0, 180);
  posizione = posizione + (bersaglio - posizione) * 0.1;   // si avvicina di un decimo alla volta
  servo.write(posizione);
  Serial.println(posizione);
  delay(20);
}
```

{{sim:knob-servo}}

Il servo non salta alla nuova posizione: a ogni giro copre un decimo della distanza che manca.
È un **filtro passa-basso** scritto in una riga, e rende il movimento morbido.
Attiva «grafico» nel monitor seriale e gira la manopola di scatto: la curva raggiunge il bersaglio rallentando.

E: Rendi il movimento più pronto, poi più lento.
S: Cambia lo 0.1: con 0.5 il servo arriva quasi subito, con 0.02 impiega un paio di secondi.

## Uno strumento che si suona con la luce

```cpp
const int BUZZER = 8, SENSORE = A0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  int luce = analogRead(SENSORE);
  int nota = map(luce, 0, 600, 120, 1500);   // più luce, nota più acuta
  tone(BUZZER, nota);
  Serial.println(nota);
  delay(30);
}
```

{{sim:theremin}}

Più luce arriva sulla fotoresistenza, più la nota è acuta.
Muovi il cursore della luce: è lo stesso principio del theremin, con l'ombra della mano al posto delle antenne.

E: Fai suonare la nota a gradini, invece di farla scivolare.
S: Arrotonda la frequenza a multipli di 100 con `nota = nota / 100 * 100;` prima di `tone`. La divisione tra interi butta via il resto, e la moltiplicazione riporta il numero al gradino sotto.

## Che cosa hanno in comune

| Progetto | Ingresso | Decisione | Uscita |
| --- | --- | --- | --- |
| Semaforo | Pulsante | Macchina a stati con i tempi | Tre LED |
| Parcheggio | Distanza | Tre zone | Buzzer e LED |
| Termostato | Temperatura e manopola | Confronto con isteresi | Relè e display |
| Servo | Manopola | Filtro | Servo |
| Strumento | Luce | Proporzione | Buzzer |

Leggere, decidere, agire, e ripetere: quasi ogni progetto con un microcontrollore ha questa forma.
Nella pagina del [simulatore](@simulatore) puoi partire da uno di questi e cambiare i componenti.

Q: Perché il semaforo usa millis() invece di delay()?
- Perché delay() è meno preciso
+ Per continuare a leggere il pulsante mentre aspetta
- Perché millis() consuma meno
= Durante un delay il programma è fermo: una pressione breve andrebbe persa.

## Esercizi

E: Nel semaforo, perché la pressione del pulsante viene salvata in `richiesta` invece di essere letta solo quando serve?
S: Perché il pedone preme per un attimo, e in quel momento il semaforo può non essere pronto a cambiare: senza la variabile la pressione andrebbe persa.

E: Nel termostato il relè è collegato «attivo basso». Che cosa succederebbe con `digitalWrite(RELE, riscaldamento)`?
S: Funzionerebbe al contrario: riscaldamento acceso quando fa caldo e spento quando fa freddo. Con un modulo attivo basso il livello va invertito.
