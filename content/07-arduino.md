# Arduino
> Il primo microcontrollore: scrivere uno sketch, leggere ingressi, comandare uscite, gestire il tempo.

=== microcontrollori | Microcontrollori
Fin qui i circuiti facevano una cosa sola, decisa dai componenti.
Un microcontrollore fa quello che gli scrivi tu, e basta cambiare il programma per cambiare il comportamento.

## Che cos'è

Un microcontrollore è un computer completo dentro un solo chip.
Contiene tutto il necessario.

| Parte | Ruolo |
| --- | --- |
| CPU | Esegue le istruzioni del programma |
| Memoria flash | Conserva il programma, anche senza alimentazione |
| RAM | Contiene le variabili mentre il programma gira |
| GPIO | I piedini che puoi usare come ingressi o uscite |
| Periferiche | ADC, timer, PWM, porte seriali, I2C, SPI |

Rispetto a un computer è lentissimo e ha pochissima memoria.
In cambio costa pochi euro, consuma pochissimo, parte in un istante e parla direttamente con l'elettronica.

Dentro quel chip nero ci sono tutti i pezzi di un computer.

{{demo:mcu}}

## Microcontrollore e microprocessore

Un **microprocessore**, come quello di un PC o di un Raspberry Pi, è solo la CPU.
Ha bisogno di memoria e periferiche esterne, e fa girare un sistema operativo.

Un **microcontrollore** ha tutto a bordo ed esegue un solo programma, il tuo, dall'accensione in poi.

| | Arduino Uno | Raspberry Pi 4 |
| --- | --- | --- |
| Tipo | Microcontrollore | Computer con sistema operativo |
| Avvio | Immediato | Decine di secondi |
| Consumo | Circa 50 mA | Da 600 mA in su |
| Tempi precisi | Sì | Difficile |
| Adatto a | Leggere sensori, comandare motori | Video, reti, elaborazioni pesanti |

## Che cos'è Arduino

Arduino è tre cose insieme.

- Una **scheda**: un microcontrollore già montato con regolatore, connettore USB e pin comodi da usare.
- Un **ambiente di sviluppo**, l'Arduino IDE, per scrivere e caricare i programmi.
- Un insieme di **librerie** che nascondono i dettagli del chip dietro funzioni semplici.

È nato a Ivrea nel 2005, per permettere a studenti di design di usare l'elettronica senza essere ingegneri.

## L'Arduino Uno

È la scheda di riferimento, quella con cui conviene cominciare.

| Caratteristica | Valore |
| --- | --- |
| Microcontrollore | ATmega328P, 8 bit |
| Frequenza | 16 MHz |
| Memoria flash | 32 kB |
| RAM | 2 kB |
| Tensione logica | 5 V |
| Pin digitali | 14, di cui 6 con PWM |
| Ingressi analogici | 6, a 10 bit |
| Corrente per pin | 20 mA consigliati |

Due chilobyte di RAM sono pochi: una stringa lunga basta a riempirli.
Per imparare, però, è un limite che non incontrerai presto.

## I pin della scheda

**Pin digitali da 0 a 13.** Ingressi o uscite a due livelli.
I pin 0 e 1 sono usati dalla comunicazione seriale con il computer: meglio lasciarli liberi.
Il pin 13 è collegato al LED sulla scheda.

**Pin analogici da A0 ad A5.** Ingressi per misurare tensioni.
Si possono usare anche come pin digitali.

**Pin di alimentazione.**

| Pin | Funzione |
| --- | --- |
| 5V | Uscita a 5 V regolati, per alimentare sensori e moduli |
| 3.3V | Uscita a 3,3 V, con poca corrente disponibile |
| GND | Massa |
| VIN | Ingresso per un'alimentazione esterna da 7 a 12 V |

{{fig:unopinout}}

## Le altre schede

| Scheda | Per che cosa |
| --- | --- |
| Nano | Come la Uno, ma piccola e adatta alla breadboard |
| Mega 2560 | Molti più pin e più memoria |
| Uno R4 | La Uno moderna, a 32 bit, sempre a 5 V |
| ESP32 | Wi-Fi, Bluetooth e molta più potenza, a 3,3 V |

Il codice che imparerai sulla Uno funziona quasi identico su tutte.

## Installare l'ambiente

1. Scarica l'Arduino IDE dal sito ufficiale e installalo.
2. Collega la scheda con il cavo USB.
3. Nel menu **Strumenti → Scheda** scegli il modello.
4. Nel menu **Strumenti → Porta** scegli la porta che compare quando colleghi la scheda.

Le schede compatibili usano spesso un convertitore USB CH340.
Se la porta non compare, va installato il suo driver.

Con la scheda riconosciuta, sei pronto per il [primo sketch](@primo-sketch).

Q: Dove finisce lo sketch quando lo carichi sulla scheda?
- Nella RAM
+ Nella memoria flash
- Nella EEPROM
= La flash conserva il programma anche senza alimentazione; la RAM tiene le variabili mentre gira.

=== primo-sketch | Il primo sketch
Un programma per Arduino si chiama sketch.
Il primo che si scrive fa lampeggiare un LED: è l'equivalente elettronico di "Hello, world".

## La struttura

Ogni sketch ha due funzioni obbligatorie.

```cpp
void setup() {
  // eseguita una volta sola, all'accensione
}

void loop() {
  // eseguita in continuazione, per sempre
}
```

`setup()` prepara la scheda.
`loop()` contiene il comportamento, e quando arriva alla fine ricomincia da capo, migliaia di volte al secondo.

## Blink

```cpp
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);      // il pin del LED è un'uscita
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);   // accende il LED
  delay(1000);                       // aspetta un secondo
  digitalWrite(LED_BUILTIN, LOW);    // spegne il LED
  delay(1000);                       // aspetta un secondo
}
```

{{sim:uno}}

Quello qui sopra non è un'immagine: è un Arduino Uno simulato, e lo sketch si può modificare.
Premi **Avvia** e guarda il LED «L» sulla scheda.

- Il codice è tuo: cambia un numero, premi di nuovo Avvia e vedi subito l'effetto.
- **Al rallentatore** esegue un'istruzione alla volta ed evidenzia la riga su cui si trova il programma.
- **Pausa** e **Un passo** fanno lo stesso a mano, un'istruzione per clic.
- Se sbagli a scrivere, il simulatore indica la riga e spiega l'errore, come fa il compilatore ma con parole più semplici.
- **Ripristina il codice** rimette lo sketch della lezione.

Lo ritroverai in molte lezioni, ogni volta con i componenti giusti già collegati.
Nella pagina del [simulatore](@simulatore) puoi invece costruire il circuito che vuoi.

!!! note "Che cosa è simulato e che cosa no"
    Il simulatore esegue davvero il tuo programma, con i tempi e i limiti di un Arduino Uno: un `int` arriva a 32 767, un ingresso lasciato scollegato legge valori a caso, i pulsanti rimbalzano.
    Non simula le correnti e le tensioni del circuito: un LED senza resistenza qui non si brucia.
    Per quello ci sono le leggi dei primi capitoli, e il tester.

`LED_BUILTIN` è il nome del pin a cui è collegato il LED sulla scheda, il 13 sulla Uno.

{{demo:blink}}

## Riga per riga

`pinMode(pin, modo)` dice al microcontrollore come usare un pin.
I modi sono `OUTPUT`, `INPUT` e `INPUT_PULLUP`.

`digitalWrite(pin, valore)` porta un'uscita a livello alto (`HIGH`, 5 V) o basso (`LOW`, 0 V).

`delay(millisecondi)` ferma il programma per il tempo indicato.

## Caricare lo sketch

1. Premi **Verifica** per compilare: l'IDE controlla che il codice sia corretto.
2. Premi **Carica**: il programma viene compilato e trasferito alla scheda.
3. I LED TX e RX lampeggiano durante il trasferimento.
4. Finito il caricamento, il programma parte da solo.

Il programma resta nella memoria flash.
Staccando e riattaccando l'alimentazione, riparte.

## Gli errori di compilazione

Prima o poi l'IDE ti mostrerà un errore in rosso.
I più comuni sono banali.

| Messaggio | Causa probabile |
| --- | --- |
| `expected ';' before ...` | Manca un punto e virgola alla riga precedente |
| `'x' was not declared in this scope` | Nome scritto male, o variabile non dichiarata |
| `expected '}' at end of input` | Manca una parentesi graffa di chiusura |

Leggi sempre il primo errore dell'elenco: gli altri sono spesso una sua conseguenza.

## Variabili e costanti

```cpp
const int LED = 9;          // una costante: non cambia mai
int luminosita = 0;         // una variabile intera
float tensione = 3.3;       // un numero con la virgola
bool acceso = false;        // vero o falso
```

Dai sempre un nome ai pin con una costante.
Se un giorno sposti il LED dal pin 9 al pin 6, cambi una riga sola.

## Decisioni e ripetizioni

```cpp
if (temperatura > 30) {
  digitalWrite(VENTOLA, HIGH);
} else {
  digitalWrite(VENTOLA, LOW);
}

for (int i = 0; i < 5; i++) {
  // eseguito cinque volte, con i che vale 0, 1, 2, 3, 4
}
```

## Le funzioni

Quando un pezzo di codice si ripete, diventa una funzione.

```cpp
void lampeggia(int pin, int volte) {
  for (int i = 0; i < volte; i++) {
    digitalWrite(pin, HIGH);
    delay(200);
    digitalWrite(pin, LOW);
    delay(200);
  }
}

void loop() {
  lampeggia(LED_BUILTIN, 3);
  delay(2000);
}
```

## Un LED esterno

Ora lo stesso programma con un LED sulla breadboard.

1. Pin 9 → resistenza da 220 Ω.
2. Resistenza → anodo del LED, il terminale lungo.
3. Catodo del LED → GND.

Nel codice sostituisci `LED_BUILTIN` con `9`.
Il perché dei 220 Ω è nel capitolo sui [LED](@led).

Q: Quante volte viene eseguita la funzione `setup()`?
- A ogni giro del programma
+ Una volta sola, all'accensione o dopo un reset
- Mai: serve solo al compilatore
= `setup` prepara la scheda una volta sola; poi `loop` si ripete all'infinito.

## Sfide nel simulatore

Torna allo sketch del LED che lampeggia e prova a modificarlo.

E: Fai lampeggiare il LED cinque volte al secondo.
S: Un lampeggio completo deve durare 200 ms: cambia i due `delay(1000)` in `delay(100)`.

E: Fai un lampeggio «a battito»: un lampo breve, poi una pausa lunga.
S: Usa due tempi diversi: `delay(100)` dopo `HIGH` e `delay(900)` dopo `LOW`.

E: Cancella il secondo `delay` e premi Avvia. Il LED sembra sempre acceso: perché?
S: Non è sempre acceso: viene spento e riacceso dopo pochi milionesimi di secondo, troppo in fretta perché l'occhio se ne accorga. Al rallentatore lo vedi succedere.

## Esercizi

E: Modifica Blink in modo che il LED resti acceso 100 ms e spento 900 ms.
S: Basta cambiare i due delay: `delay(100)` dopo `HIGH` e `delay(900)` dopo `LOW`.

E: Che differenza c'è tra `setup()` e `loop()`?
S: `setup()` viene eseguita una sola volta all'accensione o dopo un reset. `loop()` viene eseguita ripetutamente, senza fine.

E: Scrivi un `loop()` che fa lampeggiare il messaggio SOS in codice Morse: tre lampi brevi, tre lunghi, tre brevi.
S: Tre cicli `for`: il primo e il terzo con il LED acceso per 200 ms, il secondo per 600 ms, sempre con 200 ms di pausa tra un lampo e l'altro, e una pausa lunga alla fine. Con una funzione `lampo(durata)` il codice resta di poche righe.

=== ingressi-e-uscite-digitali | Ingressi e uscite digitali
I pin digitali sono il modo più diretto in cui un microcontrollore tocca il mondo.
Come uscite accendono e spengono, come ingressi leggono se una tensione è alta o bassa.

## Le uscite

Un pin configurato come `OUTPUT` viene collegato dal chip all'alimentazione o a massa.

```cpp
pinMode(8, OUTPUT);
digitalWrite(8, HIGH);   // il pin è a 5 V
digitalWrite(8, LOW);    // il pin è a 0 V
```

## Quanta corrente può dare un pin

È il limite che conta di più.

| Scheda | Per pin, consigliati | Per pin, massimo assoluto | Totale del chip |
| --- | --- | --- | --- |
| Arduino Uno | 20 mA | 40 mA | 200 mA |
| ESP32 | circa 20 mA | 40 mA | dipende dal modulo |

Un LED con la sua resistenza va bene.
Un motore, un relè, una striscia LED no: bruciano il pin.
Per quelli serve un [transistor](@transistor-bjt) o un [MOSFET](@mosfet).

Un pin può sia **erogare** corrente, quando è alto e il carico va a massa, sia **assorbirla**, quando è basso e il carico va all'alimentazione.

## Gli ingressi

Un pin configurato come `INPUT` non fornisce niente: osserva soltanto.

```cpp
pinMode(2, INPUT_PULLUP);
int stato = digitalRead(2);   // HIGH oppure LOW
```

Un ingresso deve sempre avere un livello definito.
Per questo con i pulsanti si usa `INPUT_PULLUP`, come spiegato nel capitolo su [pull-up e pull-down](@pull-up-e-pull-down).

## Un pulsante che accende un LED

Pulsante tra il pin 2 e GND, LED con resistenza sul pin 9.

```cpp
const int PULSANTE = 2;
const int LED = 9;

void setup() {
  pinMode(PULSANTE, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(PULSANTE) == LOW) {   // premuto: con il pull-up la logica è invertita
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}
```

{{sim:button2-led9}}

## Riconoscere la pressione

Il programma precedente tiene acceso il LED finché tieni premuto.
Spesso serve altro: fare qualcosa **una volta sola** nel momento in cui il pulsante viene premuto.

Per farlo si confronta lo stato attuale con quello del giro precedente.

```cpp
const int PULSANTE = 2;
const int LED = 9;

bool statoPrecedente = HIGH;
bool ledAcceso = false;

void setup() {
  pinMode(PULSANTE, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  bool stato = digitalRead(PULSANTE);

  if (statoPrecedente == HIGH && stato == LOW) {   // era rilasciato, ora è premuto
    ledAcceso = !ledAcceso;                        // inverte lo stato del LED
    digitalWrite(LED, ledAcceso);
    delay(30);                                     // un debounce minimo
  }

  statoPrecedente = stato;
}
```

{{sim:button2-led9}}

Ogni pressione inverte il LED.
Il passaggio da un livello all'altro si chiama **fronte**: di discesa da HIGH a LOW, di salita da LOW a HIGH.

## Altri ingressi digitali

Qualunque cosa che dia due livelli si legge allo stesso modo.

- Un interruttore o un finecorsa.
- Un sensore di movimento PIR, che porta l'uscita alta quando rileva qualcuno.
- Un sensore a effetto Hall, che reagisce a un magnete.
- Un contatto magnetico da porta.

!!! warning "Attenzione alle tensioni"
    Un ingresso sopporta solo tensioni tra 0 V e la sua alimentazione.
    Un segnale a 12 V va prima abbassato con un partitore o isolato con un optoisolatore.

Q: Con `INPUT_PULLUP` e un pulsante collegato a massa, che cosa legge `digitalRead` mentre tieni premuto?
+ LOW
- HIGH
- Un valore a caso
= Il pulsante collega il pin a massa. A riposo è la resistenza interna a tenerlo a HIGH: per questo la logica è invertita.

## Sfide nel simulatore

E: Nel primo sketch con il simulatore inverti il comportamento: LED acceso a riposo, spento mentre tieni premuto.
S: Scambia `HIGH` e `LOW` nei due `digitalWrite`. Oppure sostituisci tutto l'`if` con `digitalWrite(LED, digitalRead(PULSANTE));`.

E: Nel secondo sketch cancella `delay(30);` e premi il pulsante una decina di volte. Ogni tanto il LED non cambia: che cosa è successo?
S: I contatti del pulsante rimbalzano, e il simulatore lo riproduce: in pochi millisecondi il programma vede due pressioni e inverte il LED due volte. Il `delay(30)` serviva a lasciar passare i rimbalzi.

E: Nel primo sketch, fai lampeggiare il LED solo mentre il pulsante è premuto.
S: Dentro l'`if` scrivi `digitalWrite(LED, HIGH); delay(150); digitalWrite(LED, LOW); delay(150);` e lascia l'`else` com'è.

## Esercizi

E: Perché non puoi collegare un motorino da 200 mA direttamente a un pin?
S: Un pin regge 20 mA, 40 al massimo assoluto. Con 200 mA si danneggia. Serve un transistor o un MOSFET che commuti la corrente del motore.

E: Modifica il primo esempio in modo che il LED sia acceso quando il pulsante è rilasciato e spento quando è premuto.
S: Basta invertire i due `digitalWrite`, oppure scrivere `digitalWrite(LED, digitalRead(PULSANTE));`: con il pull-up il pin legge HIGH a pulsante rilasciato.

E: Scrivi un programma che conta le pressioni e, dopo la quinta, accende il LED.
S: Si usa il riconoscimento del fronte di discesa per incrementare una variabile `conteggio`, e nel `loop()` si accende il LED quando `conteggio >= 5`.

=== ingressi-analogici | Ingressi analogici
Un ingresso digitale distingue due livelli.
Un ingresso analogico misura una tensione e restituisce un numero.
È così che un microcontrollore legge un potenziometro, una fotoresistenza o un sensore di temperatura.

## analogRead

```cpp
int valore = analogRead(A0);   // da 0 a 1023 su Arduino Uno
```

La funzione usa l'[ADC](@adc-e-dac) interno.
Su Arduino Uno 0 corrisponde a 0 V e 1023 a circa 5 V.
Ogni lettura richiede circa un decimo di millisecondo.

## Leggere un potenziometro

Collega i due estremi del potenziometro a 5 V e GND, e il cursore centrale ad A0.

```cpp
void setup() {
  Serial.begin(9600);
}

void loop() {
  int valore = analogRead(A0);
  float tensione = valore * 5.0 / 1024.0;

  Serial.print(valore);
  Serial.print("  ->  ");
  Serial.print(tensione);
  Serial.println(" V");

  delay(200);
}
```

{{sim:pot-a0}}

Apri il **Monitor seriale** e gira la manopola: i valori vanno da 0 a 1023.

## Cambiare scala con map

Spesso la lettura va convertita in un altro intervallo.

```cpp
int valore = analogRead(A0);                    // 0 … 1023
int luminosita = map(valore, 0, 1023, 0, 255);  // 0 … 255
analogWrite(9, luminosita);
```

Con queste tre righe il potenziometro regola la luminosità di un LED.

`map()` lavora con i numeri interi e non limita il risultato.
Se il valore può uscire dall'intervallo, aggiungi `constrain()`.

```cpp
luminosita = constrain(luminosita, 0, 255);
```

## Leggere un sensore resistivo

Una fotoresistenza cambia resistenza con la luce, ma l'ADC misura tensioni.
Si mette in un [partitore](@partitore-di-tensione) con una resistenza fissa.

1. Fotoresistenza tra 5 V e A0.
2. Resistenza da 10 kΩ tra A0 e GND.

Con più luce la resistenza del sensore scende e la tensione su A0 sale.

```cpp
const int SENSORE = A0;
const int LED = 9;
const int SOGLIA = 400;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  int luce = analogRead(SENSORE);
  digitalWrite(LED, luce < SOGLIA);   // si accende quando fa buio
  delay(100);
}
```

{{sim:ldr-led9}}

## L'isteresi

Il programma qui sopra ha un difetto.
Quando la luce è vicina alla soglia, la lettura oscilla sopra e sotto e il LED sfarfalla.

Si risolve con due soglie invece di una.

```cpp
const int ACCENDI = 350;   // sotto questo valore si accende
const int SPEGNI = 450;    // sopra questo valore si spegne
bool acceso = false;

void loop() {
  int luce = analogRead(A0);
  if (luce < ACCENDI) acceso = true;
  if (luce > SPEGNI) acceso = false;
  digitalWrite(9, acceso);
  delay(100);
}
```

Tra le due soglie lo stato non cambia.
È lo stesso principio del termostato di casa.

## Letture più stabili

- Fai la **media** di più letture.
- Metti un **condensatore** da 100 nF tra l'ingresso e massa.
- Tieni corti i fili del segnale.
- Se il sensore ha un'impedenza alta, scarta la prima lettura dopo aver cambiato canale.

## I limiti da ricordare

- La tensione sul pin non deve mai uscire dall'intervallo tra 0 V e l'alimentazione.
- La precisione dipende dal riferimento, che di solito è l'alimentazione stessa.
- Un ingresso analogico lasciato scollegato dà valori casuali, come un pin digitale flottante.

Q: Su un Arduino Uno alimentato a 5 V, `analogRead` restituisce 512. Che tensione c'è sul pin?
- 5 V
+ Circa 2,5 V
- 512 mV
= 512 è la metà di 1024, quindi la tensione è la metà di 5 V.

## Sfide nel simulatore

E: Nello sketch del potenziometro gira la manopola finché il monitor seriale scrive 2.50 V. Che numero legge `analogRead`?
S: 512, cioè metà di 1024: la manopola è a metà corsa.

E: Sempre lì, attiva «grafico» nel monitor seriale e muovi la manopola avanti e indietro. Le linee sono due: quali?
S: Una è il valore letto, da 0 a 1023. L'altra è la tensione, da 0 a 5: sembra piatta perché condivide la scala con la prima.

E: Nello sketch della fotoresistenza abbassa la luce: a che punto si accende il LED? Poi fai in modo che si accenda solo quando è quasi buio.
S: Si accende quando la lettura scende sotto `SOGLIA`, cioè sotto 400: succede con la luce attorno al 60%. Per il buio abbassa la soglia, per esempio a 100.

## Esercizi

E: Un potenziometro collegato ad A0 dà 256. Che tensione c'è sul cursore?
S: 256 × 5 / 1024 = 1,25 V, un quarto della corsa.

E: Scrivi la riga che converte una lettura da 0 a 1023 in un angolo da 0 a 180 gradi.
S: `int angolo = map(analogRead(A0), 0, 1023, 0, 180);`

E: Un termostato accende il riscaldamento sotto i 19,5 °C e lo spegne sopra i 20,5 °C. Come si chiama questa tecnica, e a che cosa serve?
S: Isteresi. Evita che l'uscita si accenda e si spenga continuamente quando la misura oscilla intorno a una sola soglia.

=== seriale | Comunicazione seriale
Un microcontrollore non ha uno schermo.
La porta seriale è il modo più semplice per fargli dire che cosa sta succedendo, ed è lo strumento di debug che userai di più.

## Aprire la porta

```cpp
void setup() {
  Serial.begin(9600);          // velocità in bit al secondo
  Serial.println("Pronto");
}
```

Il numero è il **baud rate**.
Deve essere lo stesso nel programma e nel Monitor seriale, altrimenti vedi caratteri senza senso.

9600 è il valore storico.
115200 è dodici volte più veloce ed è il più usato oggi, soprattutto su ESP32.

## Scrivere

```cpp
Serial.print("Temperatura: ");   // scrive senza andare a capo
Serial.print(23.456, 1);         // un decimale: 23.5
Serial.println(" C");            // scrive e va a capo
```

Per i numeri interi puoi scegliere la base.

```cpp
Serial.println(42, BIN);   // 101010
Serial.println(42, HEX);   // 2A
```

## Il Monitor seriale

Nell'IDE, **Strumenti → Monitor seriale** mostra tutto quello che la scheda invia.
Scegli in basso a destra lo stesso baud rate del programma.

## Il Plotter seriale

**Strumenti → Plotter seriale** disegna un grafico dei numeri ricevuti.
Basta stampare un valore per riga.

```cpp
void loop() {
  Serial.println(analogRead(A0));
  delay(20);
}
```

Per più curve, stampa i valori sulla stessa riga separati da una virgola.
Per vedere un sensore che si muove è molto più utile di una colonna di numeri.

## Leggere

La comunicazione funziona anche nell'altro verso.

```cpp
void setup() {
  Serial.begin(9600);
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  if (Serial.available() > 0) {        // è arrivato almeno un carattere?
    char c = Serial.read();            // lo legge
    if (c == '1') digitalWrite(LED_BUILTIN, HIGH);
    if (c == '0') digitalWrite(LED_BUILTIN, LOW);
  }
}
```

{{sim:uno}}

Scrivi `1` o `0` nel Monitor seriale e premi Invio: il LED obbedisce.

## Leggere numeri e comandi

```cpp
void loop() {
  if (Serial.available() > 0) {
    int valore = Serial.parseInt();              // legge un numero intero
    if (Serial.read() == '\n') {                 // la riga è finita
      analogWrite(9, constrain(valore, 0, 255));
      Serial.print("Luminosita: ");
      Serial.println(valore);
    }
  }
}
```

Per i comandi di testo si legge la riga intera.

```cpp
String riga = Serial.readStringUntil('\n');
riga.trim();
if (riga == "accendi") digitalWrite(LED_BUILTIN, HIGH);
```

## Il debug con la seriale

Quando un programma non fa quello che ti aspetti, falla parlare.

```cpp
Serial.print("lettura = ");
Serial.print(lettura);
Serial.print("  soglia = ");
Serial.println(soglia);
```

Stampare i valori nei punti chiave mostra subito dove la realtà si allontana da quello che pensavi.

!!! note "La seriale costa tempo"
    A 9600 baud ogni carattere richiede circa un millisecondo.
    Stampare molte righe in un ciclo veloce rallenta tutto il programma.
    Usa 115200 e stampa solo quello che serve.

## I pin 0 e 1

Sulla Uno la seriale usa i pin 0 (RX) e 1 (TX), gli stessi collegati al convertitore USB.
Se ci colleghi altro, il caricamento degli sketch può fallire.

Come funziona il protocollo sul filo, bit per bit, lo vediamo nel capitolo sulla [UART](@uart).

Q: Nel monitor seriale compaiono simboli strani al posto del testo. Qual è la causa più probabile?
+ La velocità del monitor è diversa da quella scritta in `Serial.begin`
- Il cavo USB è troppo lungo
- Nello sketch manca un punto e virgola
= Chi trasmette e chi riceve devono usare la stessa velocità, per esempio 9600 baud. Senza un punto e virgola lo sketch non si caricherebbe nemmeno.

## Sfide nel simulatore

E: Avvia lo sketch con il simulatore, scrivi 1 nel campo sotto il monitor seriale e premi Invio. Poi prova con 0. Che cosa fa il LED «L» sulla scheda?
S: Con 1 si accende, con 0 si spegne: ogni carattere che scrivi arriva al programma, che lo legge con `Serial.read()`.

E: Aggiungi un comando: con la lettera t il LED cambia stato.
S: Dopo i due `if` aggiungi `if (c == 't') digitalWrite(LED_BUILTIN, !digitalRead(LED_BUILTIN));`. Su un pin di uscita `digitalRead` restituisce l'ultimo valore scritto.

E: Fai rispondere il programma: dopo ogni comando deve scrivere «acceso» oppure «spento».
S: Trasforma ogni `if` in un blocco con le graffe e aggiungi dentro `Serial.println("acceso");` oppure `Serial.println("spento");`.

## Esercizi

E: Nel Monitor seriale vedi solo simboli strani. Qual è la causa più probabile?
S: Il baud rate del Monitor è diverso da quello passato a `Serial.begin()`.

E: Che differenza c'è tra `Serial.print()` e `Serial.println()`?
S: `println()` aggiunge alla fine i caratteri di ritorno a capo, `print()` no.

E: Scrivi un programma che ogni mezzo secondo stampa la tensione letta su A0 con due decimali.
S: Nel `loop()`: `Serial.println(analogRead(A0) * 5.0 / 1024.0, 2); delay(500);`, con `Serial.begin(9600)` nel `setup()`.

=== millis | Fare più cose con millis
`delay()` è comodo, ma ha un difetto grave: mentre aspetta, il programma non fa nient'altro.
Non legge i pulsanti, non aggiorna i sensori, non risponde.
Per fare più cose insieme serve un altro modo di gestire il tempo.

## Il problema

```cpp
void loop() {
  digitalWrite(LED, HIGH);
  delay(1000);
  digitalWrite(LED, LOW);
  delay(1000);

  if (digitalRead(PULSANTE) == LOW) {   // controllato una volta ogni due secondi
    // ...
  }
}
```

Se premi il pulsante durante un `delay()`, il programma non se ne accorge.

## millis()

`millis()` restituisce il numero di millisecondi trascorsi dall'accensione.
Non ferma niente: guarda l'orologio e torna subito.

L'idea è smettere di dire "aspetta un secondo" e cominciare a chiedersi "è già passato un secondo?".

## Blink senza delay

```cpp
const int LED = 9;
const unsigned long INTERVALLO = 1000;

unsigned long ultimoCambio = 0;
bool acceso = false;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  unsigned long adesso = millis();

  if (adesso - ultimoCambio >= INTERVALLO) {   // è passato abbastanza tempo?
    ultimoCambio = adesso;                     // segna il momento del cambio
    acceso = !acceso;
    digitalWrite(LED, acceso);
  }

  // qui il programma è libero di fare altro, migliaia di volte al secondo
}
```

{{sim:led9}}

Il `loop()` gira velocissimo.
Quasi sempre la condizione è falsa e non succede niente.
Una volta al secondo diventa vera, e il LED cambia stato.

## Più attività insieme

Ogni attività ha il suo cronometro.

```cpp
unsigned long ultimoLed = 0;
unsigned long ultimaLettura = 0;

void loop() {
  unsigned long adesso = millis();

  if (adesso - ultimoLed >= 500) {          // ogni mezzo secondo
    ultimoLed = adesso;
    digitalWrite(LED, !digitalRead(LED));
  }

  if (adesso - ultimaLettura >= 2000) {     // ogni due secondi
    ultimaLettura = adesso;
    Serial.println(analogRead(A0));
  }

  if (digitalRead(PULSANTE) == LOW) {       // a ogni giro: risposta immediata
    // ...
  }
}
```

Nessuna attività blocca le altre.

## Il traboccamento

`millis()` restituisce un `unsigned long`, che arriva a circa 4,3 miliardi.
Dopo quasi 50 giorni il contatore torna a zero.

Se scrivi il confronto come sottrazione, funziona comunque.

```cpp
if (millis() - ultimoCambio >= INTERVALLO)    // corretto, sempre
if (millis() >= ultimoCambio + INTERVALLO)    // sbagliato al traboccamento
```

Con i numeri senza segno la sottrazione dà il risultato giusto anche quando il contatore è ripartito da zero.
Usa sempre `unsigned long` per i tempi.

## La macchina a stati

Quando il comportamento ha più fasi, conviene dargli un nome.
Una **macchina a stati** è una variabile che ricorda in quale fase ti trovi, e un `switch` che decide che cosa fare in ognuna.

Un semaforo.

```cpp
enum Stato { VERDE, GIALLO, ROSSO };
Stato stato = VERDE;
unsigned long inizioStato = 0;

void cambia(Stato nuovo) {
  stato = nuovo;
  inizioStato = millis();
  digitalWrite(PIN_VERDE, nuovo == VERDE);
  digitalWrite(PIN_GIALLO, nuovo == GIALLO);
  digitalWrite(PIN_ROSSO, nuovo == ROSSO);
}

void loop() {
  unsigned long trascorso = millis() - inizioStato;

  switch (stato) {
    case VERDE:  if (trascorso >= 5000) cambia(GIALLO); break;
    case GIALLO: if (trascorso >= 1500) cambia(ROSSO);  break;
    case ROSSO:  if (trascorso >= 5000) cambia(VERDE);  break;
  }

  // il resto del programma continua a girare
}
```

Quasi ogni programma che fa più cose nel tempo si scrive bene in questo modo.

## micros()

Per tempi più brevi esiste `micros()`, che conta i microsecondi.
Su Arduino Uno ha una risoluzione di 4 µs e torna a zero dopo circa 70 minuti.

## Quando delay va ancora bene

Nei programmi semplici, nel `setup()`, e per le pause brevissime.
Un `delay(10)` non ha mai fatto male a nessuno.
Il problema sono i `delay()` lunghi dentro il `loop()`.

Q: Perché `delay()` diventa un problema quando il programma deve fare due cose insieme?
+ Perché mentre aspetta non controlla nient'altro
- Perché consuma più corrente
- Perché dopo un po' si blocca
= Durante un `delay` il programma è fermo: non legge i pulsanti e non aggiorna niente.

## Sfide nel simulatore

E: Attiva «al rallentatore» e guarda le variabili globali mentre il programma gira. Quali cambiano solo una volta al secondo?
S: `ultimoCambio` e `acceso`: cambiano solo quando la condizione dell'`if` è vera. Per il resto del tempo `loop` gira a vuoto, ed è questo che lo lascia libero di fare altro.

E: Scrivi `int ultimoCambio` al posto di `unsigned long ultimoCambio` e lascia girare il programma per quaranta secondi. Che cosa succede?
S: Per mezzo minuto tutto funziona. Poi `millis()` supera 32 767, il valore non entra più in un `int` e diventa negativo: la differenza risulta sempre enorme, la condizione è sempre vera e il LED cambia stato a ogni giro, così in fretta da sembrare acceso a metà.

E: Aggiungi un secondo LED che lampeggia per conto suo ogni 300 ms. Per provarlo apri il [simulatore](@simulatore) e metti due LED sui pin 9 e 10.
S: Servono una seconda coppia di variabili, per esempio `ultimoCambio2` e `acceso2`, e un secondo `if` uguale al primo con l'intervallo di 300. I due `if` non si aspettano a vicenda.

## Esercizi

E: Perché si scrive `millis() - ultimo >= intervallo` e non `millis() >= ultimo + intervallo`?
S: La prima forma resta corretta anche quando `millis()` trabocca e riparte da zero, la seconda no.

E: Scrivi un programma che fa lampeggiare due LED, uno ogni 300 ms e uno ogni 700 ms.
S: Due variabili `unsigned long`, una per LED, e due `if` nel `loop()`, ognuno con il suo intervallo, come nell'esempio delle attività insieme.

E: In un programma con `delay(5000)` nel `loop()`, quanto può passare al massimo prima che la pressione di un pulsante venga notata?
S: Cinque secondi, e una pressione più breve di così può andare persa del tutto.

=== interrupt | Interrupt
Con `millis()` il programma controlla i suoi ingressi molte volte al secondo.
A volte non basta: l'evento è troppo breve o troppo urgente.
Un interrupt permette all'hardware di interrompere il programma nel momento esatto in cui qualcosa succede.

## L'idea

Normalmente il programma chiede di continuo "è successo qualcosa?".
Questa tecnica si chiama **polling**.

Con un interrupt è il contrario: il programma fa altro, e quando l'evento arriva il microcontrollore sospende quello che stava facendo, esegue una funzione apposita e poi riprende da dove era rimasto.

È la differenza tra controllare la porta ogni dieci secondi e avere un campanello.

## I pin di interrupt

Non tutti i pin possono generare un interrupt esterno.

| Scheda | Pin utilizzabili |
| --- | --- |
| Arduino Uno, Nano | 2 e 3 |
| Arduino Mega | 2, 3, 18, 19, 20, 21 |
| ESP32 | quasi tutti i GPIO |

## attachInterrupt

```cpp
const int PULSANTE = 2;
volatile int conteggio = 0;

void contaPressione() {     // la funzione chiamata dall'interrupt
  conteggio++;
}

void setup() {
  Serial.begin(9600);
  pinMode(PULSANTE, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PULSANTE), contaPressione, FALLING);
}

void loop() {
  Serial.println(conteggio);
  delay(1000);              // l'interrupt scatta anche durante il delay
}
```

{{sim:button2}}

Il terzo parametro dice quale evento fa scattare l'interrupt.

| Modo | Scatta quando il pin |
| --- | --- |
| `RISING` | Passa da basso ad alto |
| `FALLING` | Passa da alto a basso |
| `CHANGE` | Cambia in qualunque direzione |
| `LOW` | È a livello basso |

## Le regole della ISR

La funzione chiamata dall'interrupt si chiama **ISR**, *Interrupt Service Routine*.
Deve rispettare regole precise.

**Deve essere brevissima.** Mentre è in esecuzione, il resto del programma è fermo.
Imposta una variabile ed esci.

**Niente `delay()` e niente `Serial.print()`.** Dipendono a loro volta da interrupt, che dentro una ISR sono sospesi.

**Le variabili condivise devono essere `volatile`.** La parola dice al compilatore che la variabile può cambiare in qualunque momento, e che non deve fare ottimizzazioni che la darebbero per costante.

## Lo schema corretto

La ISR alza una bandierina, il `loop()` fa il lavoro.

```cpp
volatile bool evento = false;

void segnala() {
  evento = true;
}

void loop() {
  if (evento) {
    evento = false;
    Serial.println("Movimento rilevato");   // il lavoro lungo si fa qui
  }
}
```

## Leggere variabili più grandi di un byte

Su un microcontrollore a 8 bit, leggere un `int` o un `long` richiede più istruzioni.
Un interrupt può arrivare a metà lettura e darti un valore corrotto.

La lettura va protetta sospendendo per un istante gli interrupt.

```cpp
noInterrupts();
unsigned long copia = impulsi;
interrupts();
```

## I rimbalzi

Un pulsante collegato a un interrupt fa scattare la ISR a ogni rimbalzo.
Si filtra controllando quanto tempo è passato dall'ultimo evento.

```cpp
volatile unsigned long ultimoEvento = 0;

void contaPressione() {
  unsigned long adesso = millis();
  if (adesso - ultimoEvento > 50) {   // ignora ciò che arriva entro 50 ms
    conteggio++;
    ultimoEvento = adesso;
  }
}
```

Dentro una ISR `millis()` si può leggere, anche se non avanza.

## Quando servono davvero

- Per contare impulsi veloci: un encoder rotativo, un flussimetro, un anemometro.
- Per reagire subito a un evento che dura pochissimo.
- Per risvegliare il microcontrollore dal sonno.

Per un semplice pulsante il polling con `millis()` basta, ed è più facile da far funzionare bene.

## Su ESP32

Il codice è lo stesso, con due differenze.
La ISR va marcata con `IRAM_ATTR`, che la tiene in RAM per farla partire più in fretta.
E quasi tutti i pin possono generare un interrupt.

```cpp
void IRAM_ATTR contaPressione() {
  conteggio++;
}
```

## Sfide nel simulatore

E: Premi il pulsante una volta sola e guarda il conteggio. È sempre aumentato di uno?
S: No: spesso aumenta di due o di tre. Sono i rimbalzi dei contatti, e l'interrupt li vede tutti.

E: Fai ignorare alla ISR le pressioni troppo ravvicinate.
S: Aggiungi in cima una variabile `volatile unsigned long ultima = 0;` e nella ISR conta solo se è passato abbastanza tempo: `if (millis() - ultima > 50) { conteggio++; ultima = millis(); }`.

Q: Perché una variabile usata dentro un interrupt va dichiarata volatile?
+ Perché può cambiare in qualsiasi momento, e il compilatore deve saperlo
- Perché occupa meno memoria
- Perché diventa più veloce
= Senza volatile il compilatore può usare una copia vecchia del valore.

## Esercizi

E: Perché una variabile modificata in una ISR va dichiarata `volatile`?
S: Senza, il compilatore può supporre che la variabile non cambi mai nel `loop()` e tenersi una copia in un registro, senza più rileggere il valore aggiornato dalla ISR.

E: Perché non si usa `Serial.print()` dentro una ISR?
S: La stampa seriale è lenta e si appoggia a sua volta agli interrupt, che durante una ISR sono sospesi: il programma può bloccarsi.

E: Un sensore manda un impulso a ogni giro di una ruota. Come misuri i giri al minuto?
S: Una ISR su `RISING` incrementa un contatore `volatile`. Nel `loop()`, una volta al secondo, si copia il contatore con gli interrupt sospesi, lo si azzera e si moltiplica il valore per 60.

=== errori-comuni | Gli errori più comuni

Tutti i programmi contengono errori, anche quelli di chi programma da vent'anni.
La differenza tra un principiante e un esperto è la velocità con cui li trova.
Questo capitolo raccoglie quelli che capitano a tutti con Arduino: ognuno ha uno sketch che lo riproduce nel simulatore.

## Errori che il compilatore trova

Sono i più facili: il programma non parte nemmeno, e un messaggio dice dove guardare.

| Messaggio | Che cosa è successo |
| --- | --- |
| Manca il punto e virgola | Ogni istruzione finisce con `;`. La riga indicata è a volte quella dopo l'errore |
| Variabile mai dichiarata | Un nome scritto male, oppure con maiuscole diverse: `Led` e `led` sono due nomi diversi |
| Manca una parentesi graffa | Ogni `{` vuole la sua `}`. Rientrare bene il codice le fa vedere a colpo d'occhio |
| Funzione sconosciuta | `digitalwrite` non esiste: è `digitalWrite`, con la W maiuscola |

Lo sketch qui sotto ne contiene tre.
Premi Avvia, leggi il messaggio, correggi e riprova finché il LED «L» lampeggia.

```cpp
const int LED = 13;

void setup() {
  pinMode(led, OUTPUT);
}

void loop() {
  digitalwrite(LED, HIGH);
  delay(300);
  digitalWrite(LED, LOW)
  delay(300);
}
```

{{sim:uno}}

## Il segno di uguale sbagliato

Questi sono peggiori: il programma parte, ma fa un'altra cosa.
Un solo `=` assegna un valore; per confrontare ne servono due.

```cpp
const int PULSANTE = 2;
const int LED = 9;

void setup() {
  pinMode(PULSANTE, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  int stato = digitalRead(PULSANTE);
  if (stato = LOW) {              // dovrebbe essere ==
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
}
```

{{sim:button2-led9}}

Il LED non si accende mai, qualunque cosa tu faccia al pulsante.
`stato = LOW` mette zero dentro `stato`, e zero vale «falso»: il programma finisce sempre nell'`else`.
Il compilatore vero non protesta, al massimo avvisa; il simulatore te lo fa notare.

## I numeri che traboccano

Su Arduino Uno un `int` occupa 16 bit: va da −32 768 a 32 767.
Se il risultato di un calcolo supera il limite non c'è nessun errore: il numero ricomincia dall'altra parte.

```cpp
void setup() {
  Serial.begin(9600);

  int secondi = 60 * 60;               // 3600: ci sta
  int millisecondi = secondi * 1000;   // 3 600 000: non ci sta
  Serial.println(millisecondi);

  long giusto = 3600L * 1000;          // la L chiede un calcolo a 32 bit
  Serial.println(giusto);
}

void loop() {}
```

{{sim:uno}}

La prima riga stampata è un numero senza senso, la seconda è giusta.
Per i tempi in millisecondi usa sempre `unsigned long`, che arriva oltre i quattro miliardi.

## La divisione tra interi

Se dividi due numeri interi il risultato è intero: la parte dopo la virgola viene buttata via, non arrotondata.

```cpp
void setup() {
  Serial.begin(9600);

  int lettura = 512;
  float sbagliata = lettura / 1024 * 5;    // 512 / 1024 fa 0
  float giusta = lettura * 5.0 / 1024;     // il 5.0 rende decimale tutto il calcolo

  Serial.println(sbagliata);
  Serial.println(giusta);
}

void loop() {}
```

{{sim:uno}}

Basta un numero con il punto decimale, come `5.0`, perché il calcolo si faccia con la virgola.
L'ordine conta: la conversione deve arrivare prima della divisione.

## L'ingresso lasciato per aria

Un ingresso non collegato a niente non legge zero: legge quello che capita.

```cpp
const int PULSANTE = 2;

void setup() {
  pinMode(PULSANTE, INPUT);          // manca il pull-up
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, digitalRead(PULSANTE) == LOW);
  delay(100);
}
```

{{sim:button2}}

Il LED «L» si accende e si spegne da solo.
Il pulsante collega il pin a massa quando è premuto, ma quando è rilasciato il pin non è collegato a niente.
Cambia `INPUT` in `INPUT_PULLUP` e il LED torna a obbedire.
Ne parla il capitolo sulle [resistenze di pull-up](@pull-up-e-pull-down).

## Il pinMode dimenticato

```cpp
const int LED = 9;

void setup() {
  // manca pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);
  delay(500);
  digitalWrite(LED, LOW);
  delay(500);
}
```

{{sim:led9}}

Senza `pinMode` il pin resta un ingresso.
`digitalWrite(LED, HIGH)` su un ingresso attiva solo la resistenza di pull-up interna: su una scheda vera il LED si accende appena, qui resta spento.
È uno degli errori più difficili da vedere, perché il codice sembra giusto.

## Un metodo per trovarli

- **Leggi il messaggio.** Dice la riga, e quasi sempre dice la verità.
- **Fai parlare il programma.** Un `Serial.println` nel punto giusto mostra che valore ha davvero una variabile, che spesso non è quello che pensi.
- **Dividi il problema.** Se non funziona niente, prova un pezzo alla volta: prima il LED da solo, poi il pulsante da solo, poi insieme.
- **Cambia una cosa sola.** Se ne cambi tre e funziona, non sai quale era quella giusta.
- **Rallenta.** Nel simulatore, «al rallentatore» mostra riga per riga che strada prende il programma.

Q: Che cosa stampa `Serial.println(7 / 2);`?
- 3.50
+ 3
- 4
= Sono due numeri interi: la divisione butta via la parte decimale, senza arrotondare.

Q: Su Arduino Uno, quanto vale `x` dopo `int x = 32767; x = x + 1;`?
- 32768
- 0
+ −32768
= Un `int` a 16 bit non può contenere 32 768: il conto ricomincia dal numero più basso.

## Esercizi

E: Uno sketch contiene `if (temperatura = 30)`. Che cosa fa in realtà?
S: Assegna 30 a `temperatura` e poi considera vera la condizione, perché 30 è diverso da zero. Il blocco viene eseguito sempre, e la misura è andata persa.

E: Perché `delay(30 * 1000)` funziona e `delay(60 * 1000)` no?
S: I numeri scritti nel programma sono `int`, e il prodotto viene calcolato a 16 bit: 30 000 ci sta, 60 000 no, e trabocca in un numero negativo che `delay` prende per un tempo lunghissimo. Scrivi `60 * 1000UL`.

E: Un LED collegato al pin 7 non cambia luminosità con `analogWrite(7, 100)`. Perché?
S: Il pin 7 non ha il PWM: `analogWrite` lo porta solo tutto a 0 V o tutto a 5 V. Sposta il LED su un pin con la tilde: 3, 5, 6, 9, 10 oppure 11.
