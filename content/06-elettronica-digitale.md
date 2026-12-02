# Elettronica digitale
> Bit, livelli logici, porte, e i due ponti tra il mondo analogico e quello dei numeri: ADC e PWM.

=== binario-ed-esadecimale | Binario ed esadecimale
Un circuito digitale conosce solo due stati: acceso e spento.
Tutto il resto, dai numeri al testo alle immagini, è costruito mettendo in fila tanti di questi stati.

## Il bit

Un **bit** è una cifra che può valere 0 o 1.
In un circuito corrisponde a una tensione bassa o alta.

Con un bit distingui due cose.
Con due bit ne distingui quattro, con tre otto.
Con *n* bit hai 2ⁿ combinazioni.

| Bit | Combinazioni | Valore massimo |
| --- | --- | --- |
| 8 | 256 | 255 |
| 10 | 1024 | 1023 |
| 12 | 4096 | 4095 |
| 16 | 65 536 | 65 535 |
| 32 | circa 4,3 miliardi | 4 294 967 295 |

Otto bit formano un **byte**.

## Contare in binario

Nel sistema decimale ogni posizione vale dieci volte quella alla sua destra.
In binario ogni posizione vale il **doppio**.

```
posizione   128  64  32  16   8   4   2   1
bit           0   0   1   0   1   0   1   0     →  32 + 8 + 2 = 42
```

{{demo:bits}}

Il bit più a destra è il **meno significativo** (LSB), quello più a sinistra il **più significativo** (MSB).

## L'esadecimale

Il binario è scomodo da leggere.
L'esadecimale lo compatta: usa sedici cifre, da 0 a 9 e poi da A a F.

Il trucco è che una cifra esadecimale corrisponde esattamente a quattro bit.

| Decimale | Binario | Esadecimale |
| --- | --- | --- |
| 0 | 0000 | 0 |
| 5 | 0101 | 5 |
| 9 | 1001 | 9 |
| 10 | 1010 | A |
| 12 | 1100 | C |
| 15 | 1111 | F |

Un byte si scrive con due cifre: `1010 1100` diventa `AC`.

## Nel codice

In C e in Arduino i prefissi indicano la base.

```cpp
int a = 42;          // decimale
int b = 0b00101010;  // binario
int c = 0x2A;        // esadecimale
```

Sono tre modi di scrivere lo stesso numero.
Gli indirizzi dei dispositivi I2C, i registri dei sensori e i colori si scrivono quasi sempre in esadecimale.

## Le operazioni sui bit

Quando si lavora con registri e protocolli bisogna maneggiare i singoli bit.

| Operatore | Nome | Che cosa fa |
| --- | --- | --- |
| `&` | AND | 1 solo se entrambi i bit sono 1 |
| `\|` | OR | 1 se almeno uno dei due è 1 |
| `^` | XOR | 1 se i due bit sono diversi |
| `~` | NOT | Inverte tutti i bit |
| `<<` | Scorrimento a sinistra | Sposta i bit, moltiplica per 2 |
| `>>` | Scorrimento a destra | Sposta i bit, divide per 2 |

I quattro usi che servono davvero:

```cpp
x |= (1 << 3);          // mette a 1 il bit 3
x &= ~(1 << 3);         // mette a 0 il bit 3
x ^= (1 << 3);          // inverte il bit 3
bool acceso = x & (1 << 3);   // legge il bit 3
```

## I numeri negativi

Per rappresentare i numeri negativi si usa il **complemento a due**.
Il bit più significativo vale come gli altri, ma con il segno meno.

Un byte con segno va da −128 a +127 invece che da 0 a 255.
È il motivo per cui in Arduino `int8_t` e `uint8_t` occupano lo stesso spazio ma hanno intervalli diversi.

## I tipi di dato

| Tipo | Bit | Intervallo |
| --- | --- | --- |
| `uint8_t`, `byte` | 8 | 0 … 255 |
| `int16_t` | 16 | −32 768 … 32 767 |
| `uint16_t` | 16 | 0 … 65 535 |
| `int32_t` | 32 | circa ±2,1 miliardi |
| `uint32_t` | 32 | 0 … circa 4,3 miliardi |

Su Arduino Uno un `int` è a 16 bit, su ESP32 è a 32.
Quando la dimensione conta, usa i tipi con il numero nel nome.

Q: Quanto vale 0x1F in decimale?
+ 31
- 15
- 115
= 1 × 16 + 15 = 31.

## Esercizi

E: Converti 0b11001000 in decimale e in esadecimale.
S: 128 + 64 + 8 = 200. In esadecimale è 1100 = C e 1000 = 8, quindi 0xC8.

E: Quanto vale 0xFF? E 0x3C in binario?
S: 0xFF è 255, tutti i bit a 1. 0x3C è 0011 1100.

E: Scrivi l'espressione che controlla se il bit 5 della variabile `stato` è a 1.
S: `stato & (1 << 5)`, che vale zero se il bit è spento e un valore diverso da zero se è acceso.

=== livelli-logici-e-porte | Livelli logici e porte
Un bit è un'idea astratta.
Su un filo diventa una tensione, e servono delle regole per decidere quale tensione vale 0 e quale vale 1.

## I livelli logici

Un'uscita digitale produce una tensione vicina a 0 V per il livello basso e vicina all'alimentazione per quello alto.
Un ingresso non pretende valori esatti: accetta degli intervalli.

Per un Arduino Uno a 5 V:

| | Tensione |
| --- | --- |
| Letto sicuramente come LOW | sotto 1,5 V |
| Zona non definita | tra 1,5 V e 3 V |
| Letto sicuramente come HIGH | sopra 3 V |

Nella zona di mezzo il risultato non è garantito.
I segnali digitali devono attraversarla in fretta, senza fermarsi.

## 5 V e 3,3 V

Le due famiglie più diffuse lavorano a tensioni diverse.

| Scheda | Tensione logica |
| --- | --- |
| Arduino Uno, Nano, Mega | 5 V |
| ESP32, ESP8266, Raspberry Pi Pico, Arduino Nano 33 | 3,3 V |

Collegarle tra loro richiede attenzione.

**Da 3,3 V a 5 V.** Di solito funziona: 3,3 V sono sopra la soglia di 3 V che un ingresso a 5 V considera alto.

**Da 5 V a 3,3 V.** È pericoloso.
Un ingresso a 3,3 V non è fatto per ricevere 5 V, e può danneggiarsi.

## Adattare i livelli

Per portare un segnale da 5 V a 3,3 V ci sono tre strade.

- Un [partitore di tensione](@partitore-di-tensione) con 1 kΩ e 2 kΩ. Semplice, va bene per segnali lenti e in una sola direzione.
- Un **level shifter**, un modulo con dei MOSFET che converte in entrambe le direzioni. È la soluzione giusta per I2C.
- Un integrato dedicato come il 74LVC245, per segnali veloci.

## Le porte logiche

Una porta logica prende uno o più bit in ingresso e ne produce uno in uscita secondo una regola fissa.
Sono i mattoni con cui è costruito ogni circuito digitale, processori compresi.

| Porta | L'uscita è 1 quando |
| --- | --- |
| NOT | L'ingresso è 0 |
| AND | Tutti gli ingressi sono 1 |
| OR | Almeno un ingresso è 1 |
| XOR | Gli ingressi sono diversi |
| NAND | Non tutti gli ingressi sono 1 |
| NOR | Nessun ingresso è 1 |

{{demo:gates}}

Con le sole porte NAND si può costruire qualunque altra porta, e quindi qualunque circuito digitale.

## Le stesse operazioni nel codice

Le porte corrispondono agli operatori logici che usi nelle condizioni.

```cpp
if (portaAperta && allarmeInserito) { suona(); }     // AND
if (pulsanteA || pulsanteB) { accendi(); }           // OR
if (!sensoreAttivo) { aspetta(); }                   // NOT
```

## I circuiti integrati logici

Le porte si comprano già fatte, in integrati della serie **74**.
Un 74HC08 contiene quattro porte AND, un 74HC04 sei NOT.

Oggi le porte singole si usano poco, perché un microcontrollore fa lo stesso lavoro via software.
Restano molto utili due integrati.

**74HC595, registro a scorrimento.** Con tre pin del microcontrollore comandi otto uscite, e collegandone più di uno in cascata ne comandi quante vuoi.

**74HC165.** Fa il contrario: legge otto ingressi usando tre pin.

## Combinatorio e sequenziale

Un circuito **combinatorio** ha un'uscita che dipende solo dagli ingressi di quel momento.
Le porte sono combinatorie.

Un circuito **sequenziale** ha memoria: l'uscita dipende anche da ciò che è successo prima.
L'elemento base è il **flip-flop**, che memorizza un bit e lo aggiorna a ogni colpo di un segnale di sincronismo, il **clock**.

Mettendo insieme flip-flop e porte si costruiscono contatori, registri, memorie e alla fine processori.

Q: Quando è alta l'uscita di una porta AND a due ingressi?
- Quando ne è alto almeno uno
- Quando sono diversi tra loro
+ Solo quando sono alti tutti e due
= AND vuol dire « e »: servono il primo e il secondo.

## Esercizi

E: Un sensore alimentato a 5 V ha un'uscita digitale. Puoi collegarlo direttamente a un pin di un ESP32?
S: No. L'uscita alta è a 5 V, oltre il massimo dei pin dell'ESP32. Serve un partitore o un level shifter.

E: Qual è l'uscita di una porta XOR con ingressi 1 e 1? E di una NAND con ingressi 1 e 0?
S: XOR dà 0, perché gli ingressi sono uguali. NAND dà 1, perché non tutti gli ingressi sono a 1.

E: Hai bisogno di comandare 16 LED ma ti restano liberi solo tre pin. Come fai?
S: Con due registri a scorrimento 74HC595 collegati in cascata: tre pin comandano tutte e sedici le uscite.

=== pull-up-e-pull-down | Pull-up e pull-down
Un ingresso digitale deve sempre sapere a che livello si trova.
Sembra ovvio, ma è la causa di uno dei problemi più frequenti di chi comincia: il pin che legge valori a caso.

## Il pin flottante

Collega un pulsante tra un pin e massa.
Quando lo premi, il pin è collegato a GND e legge LOW.

E quando lo rilasci?
Il pin non è collegato a niente.
Un ingresso ha una resistenza altissima, e si comporta come una piccola antenna: raccoglie i disturbi dell'ambiente e la lettura salta tra HIGH e LOW.

Un pin in questo stato si dice **flottante**.

{{demo:pullup}}

## La resistenza di pull-up

La soluzione è una resistenza che collega il pin all'alimentazione.

- A pulsante rilasciato, la resistenza "tira" il pin a livello alto.
- A pulsante premuto, il pin è collegato direttamente a massa e legge basso.

La resistenza serve a questo: quando premi, tra alimentazione e massa non c'è un cortocircuito, ma solo la piccola corrente che la attraversa.

Con il pull-up la logica è invertita: **premuto = LOW**.

## La resistenza di pull-down

È la versione speculare.
La resistenza collega il pin a massa, e il pulsante lo collega all'alimentazione.
Rilasciato legge LOW, premuto legge HIGH.

## Che valore usare

Il valore classico è **10 kΩ**.

Una resistenza troppo piccola spreca corrente ogni volta che il pulsante è premuto.
Una troppo grande tiene il pin in modo debole, e i disturbi tornano a farsi sentire.
Tra 4,7 kΩ e 47 kΩ va quasi sempre bene.

## I pull-up interni

I microcontrollori hanno resistenze di pull-up già dentro il chip, attivabili dal codice.
Non serve nessun componente esterno.

```cpp
const int PULSANTE = 2;

void setup() {
  pinMode(PULSANTE, INPUT_PULLUP);   // attiva il pull-up interno
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  bool premuto = digitalRead(PULSANTE) == LOW;   // logica invertita
  digitalWrite(LED_BUILTIN, premuto);
}
```

{{sim:button2}}

Il pulsante va collegato tra il pin e GND.
È il modo più semplice e più usato.

L'ESP32 ha anche i pull-down interni, con `INPUT_PULLDOWN`.

## I rimbalzi

Un pulsante è un oggetto meccanico.
Quando lo premi, i contatti rimbalzano per qualche millisecondo prima di assestarsi.
Il microcontrollore è abbastanza veloce da vedere ogni rimbalzo come una pressione separata.

Il risultato è un contatore che avanza di tre o quattro unità con una sola pressione.

## Eliminare i rimbalzi

La soluzione, il **debounce**, consiste nell'accettare un cambiamento solo se il segnale resta stabile per un certo tempo.

```cpp
const int PULSANTE = 2;
const unsigned long RITARDO = 30;   // millisecondi

bool statoStabile = HIGH;
bool ultimaLettura = HIGH;
unsigned long ultimoCambio = 0;
int conteggio = 0;

void setup() {
  pinMode(PULSANTE, INPUT_PULLUP);
  Serial.begin(9600);
}

void loop() {
  bool lettura = digitalRead(PULSANTE);

  if (lettura != ultimaLettura) {
    ultimoCambio = millis();          // il segnale si è mosso: riparte il cronometro
    ultimaLettura = lettura;
  }

  if (millis() - ultimoCambio > RITARDO && lettura != statoStabile) {
    statoStabile = lettura;           // è rimasto fermo abbastanza a lungo
    if (statoStabile == LOW) {
      conteggio++;
      Serial.println(conteggio);
    }
  }
}
```

{{sim:button2}}

In alternativa si può mettere un condensatore da 100 nF in parallelo al pulsante: insieme al pull-up forma un [circuito RC](@circuiti-rc-e-filtri) che smorza i rimbalzi.

## Non solo pulsanti

I pull-up servono ovunque una linea può restare senza nessuno che la comanda.

- Le linee del bus [I2C](@i2c) hanno bisogno di pull-up per funzionare.
- Il gate di un [MOSFET](@mosfet) vuole un pull-down per restare spento durante l'avvio.
- I pin di reset e di abilitazione degli integrati sono quasi sempre tenuti a un livello da una resistenza.

## Sfide nel simulatore

E: Nel primo sketch cambia `INPUT_PULLUP` in `INPUT` e premi Avvia senza toccare il pulsante. Che cosa fa il LED «L» sulla scheda?
S: Si accende e si spegne a caso: senza resistenza il pin non è collegato a niente e legge il rumore. Il simulatore lo segnala anche con un avviso.

E: Nel secondo sketch porta `RITARDO` a 0 e premi il pulsante una ventina di volte. Il conteggio è giusto? Poi prova con 5.
S: Con 0 qualche pressione viene contata due volte, perché ogni rimbalzo sembra una pressione nuova. Già con pochi millisecondi il conteggio torna giusto; con un pulsante vero conviene restare tra 20 e 50.

Q: Che cosa legge un ingresso non collegato a niente?
- Sempre LOW
+ Valori a caso
- Sempre HIGH
= È flottante: raccoglie i disturbi. Una resistenza di pull-up o pull-down gli dà un livello certo.

## Esercizi

E: Con `INPUT_PULLUP` e il pulsante verso massa, che cosa legge `digitalRead()` a pulsante rilasciato?
S: HIGH. Il pull-up interno tiene il pin a livello alto finché il pulsante non lo collega a massa.

E: Con un pull-up da 10 kΩ a 5 V, quanta corrente scorre mentre il pulsante è premuto?
S: I = 5 V / 10 000 Ω = 0,5 mA.

E: Premi un pulsante una volta e il tuo contatore aumenta di tre. Che cosa sta succedendo?
S: I contatti rimbalzano e il programma conta ogni rimbalzo. Serve un debounce, via software o con un condensatore.

=== adc-e-dac | ADC e DAC
Il mondo è analogico: una temperatura, una luce, un suono possono assumere qualunque valore.
Un microcontrollore lavora con i numeri.
L'ADC e il DAC sono i due ponti tra queste due realtà.

## L'ADC

ADC sta per *Analog to Digital Converter*.
Misura una tensione e restituisce un numero intero.

Lo fa dividendo l'intervallo tra 0 V e una **tensione di riferimento** in tanti gradini uguali.
Il numero che ottieni è quello del gradino in cui cade la tensione.

## La risoluzione

Il numero di gradini dipende dai bit dell'ADC.

| Scheda | Bit | Livelli | Riferimento | Un gradino vale |
| --- | --- | --- | --- | --- |
| Arduino Uno | 10 | 1024 | 5 V | 4,9 mV |
| ESP32 | 12 | 4096 | 3,3 V | 0,8 mV |

Più bit significano gradini più piccoli e misure più fini.

{{demo:adc}}

## Dalla lettura alla tensione

```
tensione = lettura × Vref / numero di livelli
```

```cpp
int lettura = analogRead(A0);
float tensione = lettura * 5.0 / 1024.0;
```

Su un Arduino Uno, una lettura di 512 corrisponde a 2,5 V.

## L'errore di quantizzazione

Tutte le tensioni che cadono nello stesso gradino danno lo stesso numero.
Quello che sta dentro il gradino è perso.
Questa incertezza si chiama errore di quantizzazione, e non si può eliminare: è il prezzo della conversione.

## La tensione di riferimento

Tutta la misura è relativa al riferimento.
Se il riferimento è l'alimentazione e questa vale 4,8 V invece di 5 V, ogni lettura è sbagliata del 4%.

Su Arduino Uno si può scegliere un riferimento interno più stabile.

```cpp
analogReference(INTERNAL);   // riferimento interno a 1,1 V
```

Con 1,1 V di riferimento un gradino vale circa 1 mV: utile per i segnali piccoli.

!!! warning "Mai oltre il riferimento"
    La tensione su un ingresso analogico non deve mai superare l'alimentazione del microcontrollore.
    Per tensioni più alte serve un [partitore](@partitore-di-tensione).

## Il campionamento

Un ADC fotografa il segnale a intervalli regolari.
Il numero di fotografie al secondo è la **frequenza di campionamento**.

Per ricostruire correttamente un segnale bisogna campionarlo ad almeno il doppio della sua frequenza più alta.
È il teorema di Nyquist.
Per questo l'audio dei CD è campionato a 44 100 Hz: il doppio abbondante dei 20 000 Hz che l'orecchio riesce a sentire.

Campionando troppo lentamente compaiono frequenze fantasma che nel segnale originale non c'erano: è l'**aliasing**.

## Letture rumorose

Una lettura analogica non è mai perfettamente ferma.
Il rimedio più semplice è fare la media di più campioni.

```cpp
int leggiMedia(int pin, int campioni) {
  long somma = 0;
  for (int i = 0; i < campioni; i++) {
    somma += analogRead(pin);
  }
  return somma / campioni;
}
```

Un condensatore da 100 nF tra l'ingresso e massa aiuta ancora di più.

## Il DAC

DAC sta per *Digital to Analog Converter*.
Fa il percorso inverso: riceve un numero e produce una tensione.

L'Arduino Uno non ha un DAC.
L'ESP32 classico ne ha due a 8 bit, sui pin 25 e 26.

```cpp
dacWrite(25, 128);   // circa metà di 3,3 V
```

Quando il DAC manca, si usa il [PWM](@pwm) seguito da un filtro passa-basso.
Per l'audio di qualità si usano DAC esterni collegati via I2S.

Q: Un ADC a 10 bit con riferimento a 5 V legge 512. Quanti volt sono, all'incirca?
+ 2,5 V
- 5 V
- 0,5 V
= 512 è metà di 1024, quindi metà di 5 V.

## Esercizi

E: Un Arduino Uno legge 310 su A0. Che tensione c'è sul pin?
S: 310 × 5 / 1024 ≈ 1,51 V.

E: Un ESP32 legge 2048. Che tensione corrisponde?
S: 2048 × 3,3 / 4096 = 1,65 V, esattamente metà del riferimento.

E: Vuoi misurare un segnale che contiene frequenze fino a 500 Hz. Quante letture al secondo servono come minimo?
S: Almeno 1000, il doppio della frequenza massima. In pratica conviene campionare a cinque o dieci volte.

=== pwm | PWM
Un pin digitale sa fare solo due cose: tutto acceso o tutto spento.
Eppure con un pin digitale si regola la luminosità di un LED e la velocità di un motore.
Il trucco si chiama PWM.

## L'idea

PWM sta per *Pulse Width Modulation*, modulazione della larghezza degli impulsi.

Il pin viene acceso e spento molto velocemente, centinaia o migliaia di volte al secondo.
Quello che cambia è **per quanto tempo** resta acceso in ogni ciclo.

Un LED acceso per metà del tempo emette metà della luce.
L'occhio non vede il lampeggio, perché è troppo veloce: vede un LED meno luminoso.

## Il duty cycle

La percentuale di tempo in cui il segnale è alto si chiama **duty cycle**.

```
duty cycle = tempo acceso / periodo × 100
```

La tensione media che ne risulta è proporzionale.

```
V media = V alta × duty cycle
```

A 5 V con un duty cycle del 30% la tensione media è 1,5 V.

{{demo:pwm}}

## Con Arduino

La funzione è `analogWrite()`, e accetta un valore da 0 a 255.

```cpp
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int valore = 0; valore <= 255; valore++) {   // dissolvenza in salita
    analogWrite(LED, valore);
    delay(5);
  }
  for (int valore = 255; valore >= 0; valore--) {   // e in discesa
    analogWrite(LED, valore);
    delay(5);
  }
}
```

{{sim:led9}}

Su Arduino Uno il PWM è disponibile solo sui pin segnati con la tilde: 3, 5, 6, 9, 10 e 11.
La frequenza è circa 490 Hz, e circa 980 Hz sui pin 5 e 6.

!!! note "Il nome inganna"
    `analogWrite()` non produce una tensione analogica.
    Produce un'onda quadra.
    Con il multimetro leggi la media, con l'oscilloscopio vedi gli impulsi.

## Con ESP32

L'ESP32 ha un generatore PWM molto più flessibile, chiamato LEDC.
Puoi scegliere frequenza e risoluzione, e usarlo su quasi tutti i pin.

```cpp
const int LED = 16;

void setup() {
  ledcAttach(LED, 5000, 8);   // pin, frequenza in Hz, risoluzione in bit
}

void loop() {
  ledcWrite(LED, 64);         // 64 su 255: circa il 25%
  delay(1000);
  ledcWrite(LED, 255);
  delay(1000);
}
```

Con 12 bit di risoluzione hai 4096 livelli invece di 256: le dissolvenze lente diventano molto più fluide.

`ledcAttach()` è la funzione delle versioni recenti del core ESP32 per Arduino, dalla 3.0 in poi.
Anche `analogWrite()` funziona, con le impostazioni predefinite.

## Scegliere la frequenza

| Uso | Frequenza tipica | Perché |
| --- | --- | --- |
| LED | sopra 200 Hz | Sotto si vede lo sfarfallio |
| LED ripresi in video | sopra 1 kHz | Evita le bande nelle riprese |
| Motori DC | 1 – 20 kHz | Sopra i 20 kHz il fischio non si sente |
| Servo | 50 Hz | È il loro protocollo |

## Da PWM a tensione

Un filtro passa-basso RC trasforma il PWM in una tensione quasi continua.
La frequenza di taglio va scelta molto più bassa di quella del PWM.

Con 10 kΩ e 1 µF il taglio è a 16 Hz: un PWM a 5 kHz diventa una tensione pulita, che però impiega qualche decimo di secondo ad assestarsi.

## Comandare carichi veri

Un pin eroga pochi milliampere.
Per un motore o una striscia LED il segnale PWM va mandato al gate di un [MOSFET](@mosfet), che commuta la corrente del carico.
La potenza media segue il duty cycle, e il MOSFET resta freddo perché è sempre tutto acceso o tutto spento.

Q: `analogWrite(9, 64)` tiene il pin acceso per circa…
+ un quarto del tempo
- 64 millisecondi
- sempre, ma a 1,25 V
= 64 su 255 è circa il 25%. Il pin è sempre a 0 V oppure a 5 V: cambia solo per quanto tempo resta acceso.

## Sfide nel simulatore

E: Rendi la dissolvenza quattro volte più lenta.
S: Porta i due `delay(5)` a `delay(20)`: ogni livello di luminosità dura quattro volte di più.

E: Sostituisci `analogWrite(LED, valore)` con `digitalWrite(LED, valore)` in tutti e due i cicli. Che cosa vedi?
S: Il LED resta acceso quasi sempre e si spegne solo per un istante: per `digitalWrite` qualunque numero diverso da zero vuol dire acceso.

E: Fai una dissolvenza che si accende di colpo e si spegne piano.
S: Cancella il primo ciclo `for`: resta quello in discesa, che parte da 255.

## Esercizi

E: Che valore passi ad `analogWrite()` per avere un duty cycle del 40%?
S: 255 × 0,40 = 102.

E: Un PWM a 3,3 V ha un duty cycle del 75%. Qual è la tensione media?
S: 3,3 × 0,75 ≈ 2,48 V.

E: Con un PWM a 500 Hz e un duty cycle del 20%, per quanto tempo il pin resta alto in ogni ciclo?
S: Il periodo è 2 ms. Il 20% di 2 ms è 0,4 ms.
