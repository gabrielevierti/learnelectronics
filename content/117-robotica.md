# Robotica
> Mettere insieme sensori, motori e programma: ruote, controllo PID, odometria, comportamenti e bracci robotici.

=== anatomia-di-un-robot | Anatomia di un robot
Un robot è una macchina che percepisce, decide e agisce.
Non servono componenti nuovi: sono gli stessi sensori, motori e microcontrollori dei capitoli precedenti.
Quello che cambia è che ora lavorano insieme, in un ciclo che non si ferma mai.

## Percepire, decidere, agire

Ogni robot, da un aspirapolvere a un drone, ripete questo ciclo decine o centinaia di volte al secondo.

1. **Percepire**: leggere i sensori.
2. **Decidere**: calcolare che cosa fare.
3. **Agire**: comandare i motori.

```cpp
void loop() {
  leggiSensori();
  decidi();
  comandaMotori();
}
```

La cosa importante è che il ciclo non si blocchi mai.
Un `delay(1000)` in un robot vuol dire un secondo intero in cui va avanti alla cieca.
Tutto si scrive con [millis()](@millis) e le macchine a stati.

## Le parti

| Parte | Ruolo | Esempi |
| --- | --- | --- |
| Telaio | Tiene insieme tutto | Stampato in 3D, compensato, kit in acrilico |
| Attuatori | Producono il movimento | Motoriduttori, servo, stepper |
| Driver | Danno potenza ai motori | TB6612FNG, DRV8833, PCA9685 |
| Sensori | Raccolgono informazioni | Encoder, IMU, distanza, linea |
| Controllore | Esegue il programma | Arduino, ESP32 |
| Alimentazione | Dà energia a tutto | Batteria, regolatori |

{{fig:robotblocks}}

## I tipi di robot

| Tipo | Come si muove | Difficoltà |
| --- | --- | --- |
| A guida differenziale | Due ruote motrici e un appoggio | Bassa: il punto di partenza |
| Tipo automobile | Trazione più uno sterzo | Media |
| Omnidirezionale | Ruote mecanum o omni | Media |
| In equilibrio | Due ruote, resta in piedi con un PID | Alta |
| A zampe | Quattro o sei zampe con molti servo | Alta |
| Braccio | Giunti in serie, base fissa | Media |
| Drone | Eliche | Alta |

## I gradi di libertà

Un **grado di libertà** è un movimento indipendente.
Un braccio con tre giunti ne ha tre.
Un esapode con tre servo per zampa ne ha diciotto.

Più gradi di libertà vogliono dire più possibilità, ma anche più motori, più peso, più corrente e un controllo più difficile.

## L'alimentazione di un robot

È la causa più frequente di comportamenti inspiegabili.

I motori assorbono picchi di corrente che fanno calare la tensione, e il microcontrollore si resetta.
La soluzione è separare le due alimentazioni.

- I **motori** direttamente dalla batteria, attraverso il driver.
- La **logica** da un regolatore dedicato.
- Le **masse** unite in un solo punto.
- Un condensatore grosso vicino al driver e uno da 100 nF su ogni motore.

Una configurazione tipica per un piccolo robot: due celle al litio in serie (7,4 V) per i motori, e un convertitore buck a 5 V per la scheda e i sensori.

## Scegliere i motori

Due numeri contano: la **coppia** e la **velocità**.

La coppia necessaria per muovere un robot su ruote si stima così.

```
coppia per ruota = (massa × g × attrito × raggio della ruota) / numero di ruote motrici
```

Un robot da 500 g con ruote da 3 cm di raggio e un coefficiente di attrito di 0,1 richiede circa 0,075 kg·cm per ruota.
Conviene scegliere un motore con almeno il doppio o il triplo, per le partenze e le salite.

La velocità si ricava dai giri al minuto.

```
velocità = giri al minuto × 2π × raggio / 60
```

Un motore da 200 giri al minuto con ruote da 3 cm di raggio fa circa 63 cm al secondo.

Qui il conto è già fatto: metti i numeri del tuo robot.

{{demo:motorpick}}

Raddoppia la massa e la coppia raddoppia.
Raddoppia il diametro delle ruote e succedono due cose insieme: serve il doppio della coppia, ma bastano metà dei giri.

## Il baricentro

Un robot stabile ha il peso in basso e vicino al centro degli appoggi.
La batteria è la parte più pesante: va messa il più in basso possibile, tra le ruote.

## Un programma che non si blocca

Lo scheletro di quasi ogni robot.

```cpp
const unsigned long PERIODO = 20;      // il ciclo di controllo gira 50 volte al secondo
unsigned long ultimoCiclo = 0;

enum Stato { FERMO, AVANTI, GIRA, INDIETRO };
Stato stato = FERMO;

void loop() {
  unsigned long adesso = millis();
  if (adesso - ultimoCiclo < PERIODO) return;
  ultimoCiclo = adesso;

  int distanza = leggiDistanza();      // percepire

  switch (stato) {                     // decidere
    case AVANTI:
      if (distanza < 20) stato = GIRA;
      break;
    case GIRA:
      if (distanza > 40) stato = AVANTI;
      break;
    default:
      stato = AVANTI;
  }

  applica(stato);                      // agire
}
```

Un periodo fisso è importante: i calcoli di controllo dei prossimi capitoli danno per scontato che tra un giro e l'altro passi sempre lo stesso tempo.

## Costruire per gradi

Un robot non si accende tutto insieme.

1. Fai girare un motore da solo.
2. Poi due, in avanti e indietro.
3. Aggiungi un sensore e stampa le letture.
4. Collega sensore e motori con una regola semplice.
5. Solo allora aggiungi la funzione successiva.

Quando qualcosa smette di funzionare, sai che è colpa dell'ultima cosa aggiunta.

Q: Quali sono i tre passi che un robot ripete di continuo?
- Accendere, muovere, spegnere
+ Percepire, decidere, agire
- Caricare, compilare, eseguire
= Legge i sensori, sceglie che cosa fare, comanda i motori. E ricomincia.

## Esercizi

E: Perché in un robot si evita `delay()`?
S: Durante un `delay()` il programma non legge i sensori e non corregge i motori. Il robot continua a fare l'ultima cosa che gli è stata ordinata, anche se nel frattempo è comparso un ostacolo.

E: Che velocità raggiunge un robot con motori da 120 giri al minuto e ruote di 6,5 cm di diametro?
S: Il raggio è 3,25 cm. Velocità = 120 × 2π × 3,25 / 60 ≈ 41 cm al secondo.

E: Il tuo robot si resetta ogni volta che parte. Che cosa controlli?
S: L'alimentazione: i motori vanno alimentati separatamente dalla logica, con le masse in comune e dei condensatori vicino al driver.

=== guida-differenziale | Guida differenziale
Due ruote motrici, una per lato, e un ruotino o una sfera di appoggio.
Niente sterzo: per curvare si fanno girare le due ruote a velocità diverse.
È lo schema più semplice e più diffuso, dal robottino da tavolo all'aspirapolvere.

## Come curva

- Ruote alla **stessa velocità**: il robot va dritto.
- Ruota destra **più veloce**: curva a sinistra.
- Ruote a velocità **opposte**: gira su se stesso.
- Una ruota **ferma**: gira attorno a quella ruota.

{{demo:diffdrive}}

## La cinematica

Il movimento del robot si descrive con due numeri.

- **v**, la velocità in avanti.
- **ω** (omega), la velocità di rotazione, positiva in senso antiorario.

Si ricavano dalle velocità delle due ruote e dalla **carreggiata** L, cioè la distanza tra le ruote.

```
v = (v destra + v sinistra) / 2
ω = (v destra − v sinistra) / L
```

E il percorso inverso, che è quello che serve nel programma.

```
v sinistra = v − ω × L / 2
v destra   = v + ω × L / 2
```

Tu decidi quanto andare avanti e quanto girare.
Le formule dicono che cosa chiedere a ogni motore.

## Il raggio di curva

```
R = v / ω
```

Con ω uguale a zero il raggio è infinito: una linea retta.
Con v uguale a zero il raggio è zero: una rotazione sul posto.
Il centro della curva sta sempre sulla linea che passa per le due ruote.

{{demo:drive3d}}

## Nel codice

```cpp
const int IN1 = 7, IN2 = 8, PWMA = 9;      // motore sinistro
const int IN3 = 4, IN4 = 5, PWMB = 6;      // motore destro

void motore(int in1, int in2, int pwm, int velocita) {    // da −255 a 255
  digitalWrite(in1, velocita > 0);
  digitalWrite(in2, velocita < 0);
  analogWrite(pwm, min(abs(velocita), 255));
}

void guida(int avanti, int rotazione) {    // entrambi da −255 a 255
  motore(IN1, IN2, PWMA, avanti - rotazione);
  motore(IN3, IN4, PWMB, avanti + rotazione);
}

const int PIN_MOTORI[] = {IN1, IN2, PWMA, IN3, IN4, PWMB};

void setup() {
  for (int pin : PIN_MOTORI) pinMode(pin, OUTPUT);
}

void loop() {
  guida(180, 0);     delay(2000);    // dritto
  guida(120, 60);    delay(1500);    // curva a sinistra
  guida(0, 150);     delay(700);     // gira sul posto
  guida(0, 0);       delay(1000);    // fermo
}
```

{{sim:rover}}

Questo esempio usa `delay()` solo per mostrare i movimenti uno alla volta.

## Perché non va dritto

Dai lo stesso valore ai due motori e il robot curva lo stesso.
È normale: due motori "uguali" non lo sono mai, e nemmeno le ruote e gli attriti.

Ci sono tre livelli di rimedio.

**Un coefficiente fisso.** Si riduce un po' il motore più veloce.
Funziona finché la batteria non si scarica o il pavimento non cambia.

```cpp
const float CORREZIONE_DESTRA = 0.93;
```

**Gli encoder.** Si misura quanto gira davvero ogni ruota e si corregge la differenza.
È la soluzione vera, e la vediamo nei prossimi due capitoli.

**Una bussola o un giroscopio.** Si misura la direzione del robot e la si mantiene con un [PID](@controllo-pid).

## La zona morta

Sotto un certo valore di PWM i motori non partono: ronzano e restano fermi.
Ogni comando diverso da zero va spostato sopra quella soglia.

```cpp
int compensa(int velocita) {
  const int MINIMO = 70;                       // trovato per prova
  if (velocita == 0) return 0;
  int segno = velocita > 0 ? 1 : -1;
  return segno * map(abs(velocita), 1, 255, MINIMO, 255);
}
```

## Le rampe

Passare di colpo da fermo alla massima velocità fa slittare le ruote e impennare il robot.
Si avvicina la velocità al valore voluto un po' alla volta.

```cpp
int attuale = 0;

void aggiorna(int obiettivo) {                 // chiamata a ogni ciclo di controllo
  const int PASSO = 8;
  if (attuale < obiettivo) attuale = min(attuale + PASSO, obiettivo);
  if (attuale > obiettivo) attuale = max(attuale - PASSO, obiettivo);
}
```

## Comandarlo da lontano

Le due grandezze `avanti` e `rotazione` corrispondono ai due assi di un joystick.
Con un ESP32 arrivano da una pagina web, da un'app via [Bluetooth LE](@bluetooth-le) o da un secondo ESP32 con [ESP-NOW](@radio).

Conviene sempre un **timeout di sicurezza**: se non arriva un comando da mezzo secondo, il robot si ferma.

```cpp
if (millis() - ultimoComando > 500) guida(0, 0);
```

## Altri schemi

**Ackermann**, lo sterzo delle automobili: una trazione e un servo che orienta le ruote anteriori.
Più efficiente in velocità, ma non gira sul posto.

**Ruote mecanum**: quattro ruote con rullini inclinati a 45 gradi.
Combinando i versi di rotazione il robot si sposta in qualunque direzione, anche di lato.

**Cingoli**: si comandano esattamente come una guida differenziale.

Q: Come fa a girare un robot a guida differenziale?
+ Facendo andare le due ruote a velocità diverse
- Sterzando le ruote davanti
- Inclinandosi
= Se le ruote girano in versi opposti, ruota su se stesso.

## Esercizi

E: Un robot ha una carreggiata di 12 cm. La ruota sinistra va a 20 cm/s e la destra a 30 cm/s. Calcola v, ω e il raggio di curva.
S: v = 25 cm/s. ω = (30 − 20) / 12 ≈ 0,83 radianti al secondo. R = 25 / 0,83 ≈ 30 cm, con la curva verso sinistra.

E: Vuoi che lo stesso robot giri sul posto a 2 radianti al secondo. Che velocità dai alle ruote?
S: Con v = 0: sinistra = −2 × 12 / 2 = −12 cm/s, destra = +12 cm/s.

E: Dai lo stesso PWM ai due motori ma il robot curva a destra. Quale motore è più lento, e come rimedi senza encoder?
S: Il destro. Si riduce il PWM del motore sinistro con un coefficiente trovato per prova, sapendo che andrà ritoccato quando cambiano batteria o superficie.

=== controllo-pid | Controllo PID
Dire a un motore "vai al 60%" non garantisce niente: la velocità reale dipende dal carico, dalla batteria, dal pavimento.
Per ottenere davvero ciò che si chiede bisogna misurare il risultato e correggere di continuo.
Il PID è il modo più usato per farlo.

## Anello aperto e anello chiuso

In **anello aperto** si dà un comando e si spera.

In **anello chiuso** si misura ciò che succede, lo si confronta con ciò che si voleva e si corregge.
Questa è la **retroazione**.

Tre parole da fissare.

| Termine | Significato | Esempio |
| --- | --- | --- |
| Riferimento (setpoint) | Il valore voluto | 100 giri al minuto |
| Misura | Il valore reale | 85 giri al minuto |
| Errore | Riferimento − misura | 15 |

Il regolatore trasforma l'errore in un comando per il motore.

## P: proporzionale

L'idea più semplice: più grande è l'errore, più forte la correzione.

```
comando = Kp × errore
```

Con un **Kp** basso il sistema è lento.
Con un Kp alto è rapido, ma supera il bersaglio e oscilla.

Il solo termine proporzionale ha un difetto: quando l'errore diventa piccolo, anche il comando diventa piccolo, e può non bastare a vincere attriti e carichi.
Il sistema si ferma vicino al bersaglio senza raggiungerlo.
Si chiama **errore a regime**.

## I: integrale

Il termine integrale somma l'errore nel tempo.

```
integrale = integrale + errore × dt
comando = Kp × errore + Ki × integrale
```

Finché resta anche un piccolo errore, la somma cresce e il comando aumenta, fino ad annullarlo.
È ciò che elimina l'errore a regime.

Troppo **Ki** provoca oscillazioni lente e ampie.

## D: derivativo

Il termine derivativo guarda quanto in fretta sta cambiando l'errore.

```
derivata = (errore − errore precedente) / dt
```

Se ci si sta avvicinando velocemente al bersaglio, frena in anticipo.
Smorza le oscillazioni e riduce il superamento.

Troppo **Kd** rende il sistema nervoso, perché amplifica il rumore della misura.

## Provalo

{{demo:pid}}

Parti con Ki e Kd a zero.
Alza Kp finché la risposta è rapida ma oscilla.
Aggiungi Kd per smorzare.
Aggiungi Ki per eliminare l'errore finale.

## Il codice

```cpp
struct PID {
  float kp, ki, kd;
  float integrale;
  float misuraPrecedente;

  float calcola(float riferimento, float misura, float dt) {
    float errore = riferimento - misura;

    integrale += errore * dt;
    integrale = constrain(integrale, -200, 200);             // anti-windup

    float derivata = -(misura - misuraPrecedente) / dt;      // derivata sulla misura
    misuraPrecedente = misura;

    return constrain(kp * errore + ki * integrale + kd * derivata, -255, 255);
  }
};

PID velocita = {2.0, 5.0, 0.05, 0, 0};       // kp, ki, kd, poi i due valori interni a zero

void loop() {
  static unsigned long ultimo = 0;
  unsigned long adesso = millis();
  if (adesso - ultimo < 20) return;                          // 50 volte al secondo
  float dt = (adesso - ultimo) / 1000.0;
  ultimo = adesso;

  float misura = leggiGiriAlMinuto();
  int comando = velocita.calcola(100, misura, dt);
  motore(comando);
}
```

## Due dettagli che contano

**L'anti-windup.**
Se il motore è già al massimo e l'errore non si annulla, l'integrale continua a crescere.
Quando finalmente l'errore cambia segno, serve molto tempo per smaltire quella somma, e il sistema supera il bersaglio di molto.
Limitare l'integrale evita il problema.

**La derivata sulla misura.**
Se cambi di colpo il riferimento, l'errore fa un salto e la sua derivata un picco enorme.
Calcolando la derivata sulla misura, che non salta mai, il picco sparisce.

## Tarare a mano

Un metodo che funziona quasi sempre.

1. Metti Ki e Kd a zero.
2. Aumenta Kp finché il sistema oscilla in modo regolare, poi riducilo circa alla metà.
3. Aumenta Kd finché le oscillazioni si smorzano in fretta.
4. Aumenta Ki finché l'errore residuo sparisce in un tempo accettabile.
5. Prova con disturbi veri: un carico, una salita, la batteria quasi scarica.

Stampa riferimento e misura sul Plotter seriale: la taratura si fa guardando le curve.

| Sintomo | Rimedio |
| --- | --- |
| Risposta lenta | Aumenta Kp |
| Oscilla intorno al bersaglio | Riduci Kp o aumenta Kd |
| Si ferma prima del bersaglio | Aumenta Ki |
| Supera di molto e torna lentamente | Riduci Ki, controlla l'anti-windup |
| Vibra e fa rumore | Riduci Kd, filtra la misura |

## La prova vera: un robot in equilibrio

Un robot su due ruote è un pendolo capovolto: lasciato a se stesso, cade in circa mezzo secondo.
Per restare in piedi deve riportare di continuo le ruote sotto il proprio baricentro.
L'errore del PID è l'inclinazione, il comando è la potenza dei motori.

{{demo:balance}}

Segui il metodo di prima, e guarda che cosa fa ogni termine.

- Con **Kp** basso il robot cade subito; alzandolo comincia a reggersi, ma dondola.
- **Kd** ferma il dondolio. Se esageri, i motori vibrano.
- Senza **Ki** il robot resta inclinato di un soffio, quanto basta per accelerare finché i motori non ce la fanno più. L'integrale cancella quell'errore.

Il robot ora sta in piedi, ma non sa dove si trova: dopo una spinta si ferma più in là.
Per riportarlo al punto di partenza serve un **secondo anello**, più lento, che legge gli encoder e decide di quanti gradi inclinare il robot per tornare indietro.
Un anello che comanda il riferimento di un altro si chiama **controllo in cascata**: la casella sotto la demo lo accende.

## Il tempo di ciclo

Il PID dà per scontato che i calcoli avvengano a intervalli regolari.
Per un motore bastano 50-100 cicli al secondo.
Per un robot in equilibrio o un drone ne servono da 200 a diverse migliaia.

## Dove si usa

- **Velocità di un motore**, con un encoder come misura.
- **Direzione di un robot**, con un giroscopio: l'errore diventa la differenza di velocità tra le due ruote.
- **Segui-linea**: l'errore è la posizione della linea rispetto al centro.
- **Equilibrio su due ruote**: l'errore è l'inclinazione.
- **Temperatura** di un forno o dell'ugello di una stampante 3D.
- **Assetto di un drone**: tre PID, uno per asse.

## Non sempre serve tutto

Molti sistemi funzionano bene con un regolatore **PI**, senza derivata: è il caso tipico della velocità di un motore.
Altri con un **PD**, senza integrale: per esempio un segui-linea.
Si aggiunge un termine solo quando il sintomo lo richiede.

Q: Che cosa fa il termine integrale di un PID?
- Frena le oscillazioni
- Reagisce all'errore di questo istante
+ Elimina l'errore che resta a regime, accumulandolo nel tempo
= Il proporzionale guarda il presente, l'integrale il passato, il derivativo la tendenza.

## Esercizi

E: Il riferimento è 200 e la misura 170. Con Kp = 1,5 e senza gli altri termini, quanto vale il comando?
S: L'errore è 30, il comando 1,5 × 30 = 45.

E: Un motore controllato con il solo termine P si stabilizza a 190 giri invece dei 200 richiesti. Quale termine aggiungi, e perché?
S: Il termine integrale. Somma nel tempo l'errore residuo e aumenta il comando finché l'errore si annulla.

E: Dopo un lungo blocco della ruota, il motore riparte e supera di molto la velocità voluta. Qual è la causa?
S: Il windup dell'integrale: durante il blocco la somma degli errori è cresciuta a dismisura. Va limitata.

E: Nella demo del robot in equilibrio, con Kp = 8, Kd = 0,3 e Ki = 0 il robot regge qualche secondo, poi accelera e cade. Perché?
S: Per far girare i motori a una certa velocità serve un comando, e con il solo termine P un comando esiste solo se c'è un errore. Il robot resta quindi un po' inclinato in avanti, e un pendolo inclinato continua ad accelerare. Il termine integrale fornisce quel comando senza bisogno dell'errore.

=== odometria | Encoder e odometria
Un robot che conosce solo i comandi che ha dato ai motori non sa dove si trova.
Con un encoder su ogni ruota può contare di quanto si è mosso, e da lì stimare posizione e direzione.
Questa stima si chiama odometria.

## Gli encoder

Un encoder trasforma una rotazione in impulsi.

| Tipo | Principio | Note |
| --- | --- | --- |
| Ottico a forcella | Un disco forato interrompe un fascio di luce | Semplice, pochi impulsi per giro |
| Magnetico a effetto Hall | Un magnete ruota davanti a due sensori | Robusto, è quello dei motoriduttori con encoder |
| Magnetico assoluto (AS5600) | Misura l'angolo del magnete | Conosce la posizione anche dopo lo spegnimento |

## La quadratura

Un encoder con un solo canale dice quanto, ma non in che verso.

Gli encoder **in quadratura** hanno due canali, A e B, sfasati di un quarto di periodo.
Guardando B nell'istante in cui A cambia si capisce il verso.

```cpp
const int ENC_A = 2, ENC_B = 4;
volatile long impulsi = 0;

void contaImpulso() {                    // a ogni fronte di salita di A
  if (digitalRead(ENC_B) == LOW) impulsi++;
  else impulsi--;
}

void setup() {
  pinMode(ENC_A, INPUT_PULLUP);
  pinMode(ENC_B, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(ENC_A), contaImpulso, RISING);
}

long leggiImpulsi() {
  noInterrupts();                        // la lettura di un long va protetta
  long copia = impulsi;
  interrupts();
  return copia;
}
```

L'ESP32 ha un contatore hardware apposta, che non perde impulsi nemmeno a velocità molto alte.

## Dagli impulsi alla distanza

Servono tre numeri.

- Gli impulsi per giro dell'encoder, sull'albero del motore.
- Il rapporto di riduzione.
- Il diametro della ruota.

```
impulsi per giro di ruota = impulsi dell'encoder × rapporto di riduzione
distanza per impulso = π × diametro / impulsi per giro di ruota
```

Un encoder da 7 impulsi per giro, un riduttore 1:50 e una ruota da 65 mm.

```
impulsi per giro di ruota = 7 × 50 = 350
distanza per impulso = 3,1416 × 65 / 350 ≈ 0,58 mm
```

## Misurare la velocità

```cpp
const float MM_PER_IMPULSO = 0.58;

float velocita() {                       // chiamata a intervalli regolari di dt secondi
  static long precedenti = 0;
  long attuali = leggiImpulsi();
  float v = (attuali - precedenti) * MM_PER_IMPULSO / dt;   // mm al secondo
  precedenti = attuali;
  return v;
}
```

È la misura da dare al [PID](@controllo-pid) di velocità.
Con un PID per ruota, il robot va finalmente dritto.

## L'odometria

A ogni ciclo si legge di quanto è avanzata ciascuna ruota, e si aggiorna la **posa** del robot: la posizione (x, y) e la direzione θ.

```
d  = (d destra + d sinistra) / 2          avanzamento del centro
dθ = (d destra − d sinistra) / L          rotazione, in radianti

x = x + d × cos(θ + dθ / 2)
y = y + d × sin(θ + dθ / 2)
θ = θ + dθ
```

L è la carreggiata.

```cpp
const float CARREGGIATA = 120.0;         // mm

float x = 0, y = 0, theta = 0;
long precSinistra = 0, precDestra = 0;

void aggiornaPosa() {
  long sinistra = leggiSinistra(), destra = leggiDestra();
  float dS = (sinistra - precSinistra) * MM_PER_IMPULSO;
  float dD = (destra - precDestra) * MM_PER_IMPULSO;
  precSinistra = sinistra;
  precDestra = destra;

  float d = (dD + dS) / 2;
  float dTheta = (dD - dS) / CARREGGIATA;

  x += d * cos(theta + dTheta / 2);
  y += d * sin(theta + dTheta / 2);
  theta += dTheta;
}
```

## L'errore si accumula

L'odometria è una stima, e ogni passo aggiunge un piccolo errore al precedente.

- Le ruote **slittano**.
- I due diametri non sono identici.
- La carreggiata reale dipende da dove la ruota tocca terra.
- Il pavimento ha dislivelli.

Gli errori di **direzione** sono i più gravi: un grado di errore, dopo un metro, sposta il robot di quasi due centimetri di lato.

Dopo qualche metro la stima non è più affidabile.
È il motivo per cui un robot ha bisogno anche di riferimenti esterni.

Nella demo il robot deve percorrere un quadrato, tre volte.
Il programma crede che le ruote siano identiche e che la carreggiata sia quella misurata con il righello.

{{demo:odometry3d}}

## Calibrare

Due prove semplici migliorano molto il risultato.

**La distanza.** Fai percorrere al robot due metri in linea retta, misura con un metro e correggi il valore dei millimetri per impulso.

**La rotazione.** Fallo ruotare sul posto di dieci giri completi, confronta con l'angolo calcolato e correggi la carreggiata.

## Andare in un punto

Con la posa nota, si può chiedere al robot di raggiungere una posizione.

```cpp
void vaiA(float xObiettivo, float yObiettivo) {
  float dx = xObiettivo - x, dy = yObiettivo - y;
  float distanza = sqrt(dx * dx + dy * dy);
  float direzione = atan2(dy, dx);

  float erroreAngolo = direzione - theta;
  while (erroreAngolo > PI) erroreAngolo -= 2 * PI;      // riporta tra −π e π
  while (erroreAngolo < -PI) erroreAngolo += 2 * PI;

  if (distanza < 10) { guida(0, 0); return; }            // arrivato: entro 1 cm

  float avanti = constrain(distanza * 1.5, 0, 200);
  if (abs(erroreAngolo) > 0.5) avanti = 0;               // prima si gira, poi si avanza
  guida(avanti, constrain(erroreAngolo * 150, -150, 150));
}
```

Sono due regolatori proporzionali: uno sulla distanza e uno sull'angolo.
La normalizzazione dell'angolo evita che il robot faccia un giro intero per correggere pochi gradi.

## Correggere la deriva

Per tempi lunghi l'odometria va unita ad altre misure.

- Un **giroscopio** per la direzione, che non risente dello slittamento.
- Un **magnetometro**, lontano dai motori.
- **Riferimenti noti**: una linea sul pavimento, un muro, un marcatore.
- Sui robot più evoluti, un **lidar** o una telecamera, con algoritmi di localizzazione e mappatura.

Q: Perché l'odometria perde precisione con il tempo?
+ Perché i piccoli errori si sommano a ogni passo
- Perché gli encoder si scaricano
- Perché il programma rallenta
= Uno slittamento o un diametro misurato male non vengono mai corretti, a meno di un riferimento esterno.

## Esercizi

E: Un encoder dà 11 impulsi per giro, il riduttore è 1:30 e la ruota ha un diametro di 43 mm. Quanti millimetri vale un impulso?
S: Impulsi per giro di ruota: 11 × 30 = 330. Circonferenza: π × 43 ≈ 135 mm. Un impulso vale circa 0,41 mm.

E: In un ciclo la ruota destra avanza di 10 mm e la sinistra di 8 mm, con una carreggiata di 100 mm. Di quanto avanza e ruota il robot?
S: Avanza di 9 mm e ruota di (10 − 8) / 100 = 0,02 radianti, circa 1,15 gradi, verso sinistra.

E: Perché nell'odometria un errore sulla direzione è più dannoso di un errore sulla distanza?
S: Un errore di distanza resta della stessa entità. Un errore di direzione fa deviare tutto il percorso successivo, e lo spostamento laterale cresce con la strada percorsa.

=== comportamenti-robot | Comportamenti
Un robot che segue una linea o evita gli ostacoli non ha bisogno di un piano.
Gli basta una regola che lega quello che vede a quello che fa, ripetuta decine di volte al secondo.
Da regole semplici nascono comportamenti che sembrano intelligenti.

## Evitare gli ostacoli

Un sensore di distanza davanti, e una macchina a stati.

```cpp
enum Stato { AVANTI, INDIETRO, GIRA };
Stato stato = AVANTI;
unsigned long inizioStato = 0;

void cambia(Stato nuovo) { stato = nuovo; inizioStato = millis(); }

void evitaOstacoli() {
  float distanza = misuraCm();
  unsigned long trascorso = millis() - inizioStato;

  switch (stato) {
    case AVANTI:
      guida(160, 0);
      if (distanza > 0 && distanza < 20) cambia(INDIETRO);
      break;
    case INDIETRO:
      guida(-140, 0);
      if (trascorso > 400) cambia(GIRA);
      break;
    case GIRA:
      guida(0, 150);
      if (trascorso > 500 && distanza > 40) cambia(AVANTI);
      break;
  }
}
```

Nella demo gira lo stesso programma: tre stati, una soglia e un sensore che vede solo davanti a sé.

{{demo:avoid}}

Migliora molto con poco.

- Rallentare in proporzione alla distanza invece di fermarsi di colpo.
- Montare il sensore su un servo, guardare a destra e a sinistra e scegliere il lato più libero.
- Girare ogni volta dalla parte opposta, o a caso, per non restare intrappolati in un angolo.

## Seguire una linea

Il segui-linea è il classico per imparare il controllo.
Una linea nera su fondo bianco, e sotto il robot dei sensori a riflessione: restituiscono un valore alto sul bianco e basso sul nero, o il contrario secondo il modulo.

## Con due sensori

Un sensore per lato, a cavallo della linea.

| Sinistro | Destro | Azione |
| --- | --- | --- |
| Bianco | Bianco | Dritto |
| Nero | Bianco | Gira a sinistra |
| Bianco | Nero | Gira a destra |
| Nero | Nero | Incrocio o fine: decidi tu |

```cpp
void seguiLinea() {
  bool sinistra = digitalRead(SENSORE_SX) == NERO;
  bool destra = digitalRead(SENSORE_DX) == NERO;

  if (sinistra && !destra) guida(100, 120);
  else if (destra && !sinistra) guida(100, -120);
  else guida(150, 0);
}
```

Funziona, ma il robot avanza a scatti, sbandando da un lato all'altro.

## Con più sensori e un PID

Con una fila di cinque o otto sensori analogici si può calcolare **dove** si trova la linea, non solo da che parte.

Si fa una media pesata: ogni sensore ha una posizione, e conta in proporzione a quanto nero vede.

```cpp
const int N = 5;
const int PIN[N] = {A0, A1, A2, A3, A4};
const int PESO[N] = {-2, -1, 0, 1, 2};

float posizioneLinea() {                  // da −2 (tutta a sinistra) a +2 (tutta a destra)
  long somma = 0, totale = 0;
  for (int i = 0; i < N; i++) {
    int nero = map(analogRead(PIN[i]), BIANCO, NERO_VALORE, 0, 100);   // 0 = bianco, 100 = nero
    nero = constrain(nero, 0, 100);
    somma += (long)nero * PESO[i];
    totale += nero;
  }
  if (totale < 30) return ultimaPosizione;    // linea persa: tieni l'ultimo valore
  ultimaPosizione = (float)somma / totale;
  return ultimaPosizione;
}
```

La posizione è l'errore di un [PID](@controllo-pid), di solito un PD.

```cpp
void seguiLineaPD() {
  static float precedente = 0;
  float errore = posizioneLinea();
  float correzione = KP * errore + KD * (errore - precedente);
  precedente = errore;
  guida(VELOCITA, -correzione);           // linea a destra: gira a destra
}
```

Il termine derivativo è ciò che permette di andare veloci: frena la sterzata quando la linea sta tornando al centro.

Provalo su un circuito: l'obiettivo è il giro più veloce senza perdere la linea.

{{demo:linefollow}}

## Calibrare i sensori

Ogni sensore legge valori un po' diversi, e la luce dell'ambiente cambia.
All'accensione il robot passa i sensori sopra il bianco e il nero e memorizza minimo e massimo di ciascuno.
È la differenza tra un robot che funziona a casa e uno che funziona anche il giorno della gara.

## Seguire un muro

Un sensore di distanza puntato di lato.
L'errore è la differenza tra la distanza misurata e quella voluta, e un regolatore proporzionale sterza per annullarla.

```cpp
float errore = 15.0 - distanzaLaterale();    // vogliamo stare a 15 cm
guida(140, constrain(errore * 8, -100, 100));
```

Seguendo sempre lo stesso muro si esce da molti labirinti.

## Seguire la luce

Due fotoresistenze, una per lato.
Il robot gira verso quella che riceve più luce.

```cpp
int differenza = analogRead(LUCE_DX) - analogRead(LUCE_SX);
guida(120, -differenza / 4);
```

Collegando ogni sensore al motore del lato opposto, il robot va verso la luce.
Collegandolo al motore dello stesso lato, ne fugge.
Sono i *veicoli di Braitenberg*: comportamenti che sembrano intenzioni, ottenuti con due fili.

## Combinare i comportamenti

Un robot utile ne ha più di uno, e a volte sono in conflitto.
Il modo più semplice di combinarli è dare loro una **priorità**.

```cpp
void loop() {
  if (cicloDiControllo()) {
    if (urtoRilevato()) arretra();                // priorità massima
    else if (ostacoloVicino()) evitaOstacoli();
    else if (lineaVisibile()) seguiLineaPD();
    else esplora();                               // quando non c'è altro da fare
  }
}
```

Il comportamento più urgente prende il controllo, e lo lascia appena la sua condizione non è più vera.

## Quando serve di più

Le regole reattive non ricordano niente e non pianificano.
Per andare in un punto preciso, costruire una mappa o scegliere un percorso servono l'[odometria](@odometria), una rappresentazione dello spazio e algoritmi di pianificazione.

A quel livello si lavora spesso con un computer a bordo, come un Raspberry Pi, e con **ROS**, un insieme di strumenti per la robotica.
Il microcontrollore resta al suo posto: legge gli encoder e chiude i PID dei motori.

Q: In un inseguitore di linea, che cosa viene usato come errore?
- La velocità del robot
+ Quanto la linea è spostata rispetto al centro del robot
- La distanza percorsa
= Su quell'errore lavora il controllo: più la linea è lontana dal centro, più il robot sterza.

## Esercizi

E: In un segui-linea a due sensori, il sinistro vede nero e il destro bianco. Da che parte è la linea, e che cosa fa il robot?
S: La linea è finita sotto il sensore sinistro, quindi il robot è troppo a destra: deve girare a sinistra.

E: Con cinque sensori e pesi da −2 a +2, i valori di nero sono 0, 0, 20, 80, 0. Dov'è la linea?
S: (20 × 0 + 80 × 1) / 100 = 0,8: un po' a destra del centro.

E: Un robot evita-ostacoli resta bloccato in un angolo, girando a destra e a sinistra all'infinito. Come lo sblocchi?
S: Facendolo girare sempre dalla stessa parte finché non trova spazio libero, oppure di un angolo casuale, invece di scegliere ogni volta in base all'ultima lettura.

=== bracci-robotici | Bracci robotici
Un braccio robotico è una catena di segmenti collegati da giunti.
Muovere i giunti è facile.
Il problema interessante è l'altro: sapere quali angoli servono per portare la pinza in un punto preciso.

## Giunti e segmenti

Un braccio hobbistico tipico ha da quattro a sei servo.

| Giunto | Movimento |
| --- | --- |
| Base | Ruota tutto il braccio attorno all'asse verticale |
| Spalla | Alza e abbassa il primo segmento |
| Gomito | Piega il secondo segmento |
| Polso | Orienta la pinza |
| Pinza | Apre e chiude |

Ogni giunto è un grado di libertà.
Lo **spazio di lavoro** è l'insieme dei punti che la pinza può raggiungere.

## Cinematica diretta

Dati gli angoli, dove si trova la pinza?
È un calcolo diretto, con seno e coseno.

Per un braccio con due segmenti lunghi L1 e L2 che si muove su un piano:

```
x = L1 × cos(θ1) + L2 × cos(θ1 + θ2)
y = L1 × sin(θ1) + L2 × sin(θ1 + θ2)
```

θ1 è l'angolo della spalla rispetto all'orizzontale.
θ2 è l'angolo del gomito rispetto al primo segmento.

## Cinematica inversa

Il problema che serve davvero è l'opposto: dato il punto (x, y), quali angoli?

Per due segmenti la soluzione si trova con il teorema del coseno.

```
cos(θ2) = (x² + y² − L1² − L2²) / (2 × L1 × L2)
θ1 = atan2(y, x) − atan2(L2 × sin(θ2), L1 + L2 × cos(θ2))
```

{{demo:arm}}

Tre osservazioni.

**Non sempre c'è una soluzione.** Se il punto è più lontano di L1 + L2, il valore del coseno esce dall'intervallo tra −1 e 1.
Il punto è fuori dallo spazio di lavoro.

**Di solito ce ne sono due.** Lo stesso punto si raggiunge con il gomito in alto o in basso.
Si sceglie quella che non urta niente, o la più vicina alla posizione attuale.

**Con più giunti le soluzioni diventano infinite.** Servono allora metodi numerici, o si fissa qualcosa, per esempio l'orientamento della pinza.

## Nel codice

```cpp
const float L1 = 110.0, L2 = 90.0;       // mm

bool cinematicaInversa(float x, float y, float &spalla, float &gomito) {
  float c2 = (x * x + y * y - L1 * L1 - L2 * L2) / (2 * L1 * L2);
  if (c2 < -1 || c2 > 1) return false;                 // punto irraggiungibile

  float t2 = -acos(c2);                                // gomito in alto
  float t1 = atan2(y, x) - atan2(L2 * sin(t2), L1 + L2 * cos(t2));

  spalla = t1 * 180.0 / PI;
  gomito = t2 * 180.0 / PI;
  return true;
}
```

## La terza dimensione

Aggiungere la rotazione della base è semplice.
La base decide in che direzione guarda il braccio, e il resto è lo stesso problema piano di prima.

```cpp
float base = atan2(yObiettivo, xObiettivo);                              // angolo della base
float raggio = sqrt(xObiettivo * xObiettivo + yObiettivo * yObiettivo);  // distanza in orizzontale
cinematicaInversa(raggio, zObiettivo, spalla, gomito);                   // problema piano
```

Qui il braccio ha anche un polso, che compensa gli altri due angoli per tenere la pinza verticale.

{{demo:arm3d}}

## Dagli angoli ai servo

L'angolo calcolato non è quello da mandare al servo.
Ogni servo è montato con un proprio zero e un proprio verso.

```cpp
int angoloServo(float gradi, float zero, int verso) {     // verso: +1 o −1
  return constrain(zero + verso * gradi, 0, 180);
}

servoSpalla.write(angoloServo(spalla, 90, 1));
servoGomito.write(angoloServo(gomito, 90, -1));
```

I valori di zero si trovano portando il braccio in una posizione nota, per esempio tutto verticale, e leggendo che cosa serve a ogni servo per arrivarci.

## Movimenti fluidi

Mandare un servo direttamente alla nuova posizione produce uno scatto violento.
Si interpola tra la posizione attuale e quella finale, con un po' di accelerazione e decelerazione.

```cpp
float easeInOut(float t) { return t * t * (3 - 2 * t); }

void muovi(float daX, float daY, float aX, float aY, unsigned long durata) {
  unsigned long inizio = millis();
  while (millis() - inizio < durata) {
    float t = easeInOut((millis() - inizio) / (float)durata);
    float spalla, gomito;
    if (cinematicaInversa(daX + (aX - daX) * t, daY + (aY - daY) * t, spalla, gomito)) {
      servoSpalla.write(angoloServo(spalla, 90, 1));
      servoGomito.write(angoloServo(gomito, 90, -1));
    }
    delay(15);
  }
}
```

Interpolando le **coordinate** e non gli angoli, la pinza si muove lungo una linea retta.
Interpolando gli angoli percorrerebbe un arco.

## La coppia

È il limite fisico di ogni braccio.

La coppia richiesta a un giunto è il peso sostenuto per la distanza orizzontale dal giunto.

```
coppia = peso × distanza
```

Un carico di 100 g a 20 cm dalla spalla richiede 2 kg·cm, a cui va aggiunto il peso del braccio stesso.
Un SG90 ne offre 1,8: non basta.

La spalla è sempre il giunto più sollecitato.

- Usa servo più forti alla base e più leggeri verso la punta.
- Tieni i segmenti corti e leggeri.
- Una molla o un contrappeso alleggeriscono la spalla.

## L'alimentazione

Quattro o sei servo sotto sforzo assorbono diversi ampere.
Serve un alimentatore dedicato da 5-6 V e almeno 3-5 A, mai il 5 V della scheda.

Una scheda [PCA9685](@servo-e-stepper) comanda tutti i servo con due fili e ha i morsetti per l'alimentazione separata.

## Oltre i servo da modellismo

I servo da modellismo non dicono dove si trovano davvero.
I **servo seriali**, come i Dynamixel o i Feetech, si collegano tutti allo stesso bus, riportano posizione, carico e temperatura, e si possono rendere cedevoli per essere guidati a mano.

Per bracci più precisi si usano **stepper** con riduttori, come nelle stampanti 3D.

Q: Che cosa calcola la cinematica inversa?
+ Gli angoli dei giunti che portano la pinza in un punto voluto
- La posizione della pinza dati gli angoli
- Il peso che il braccio può sollevare
= La cinematica diretta fa il percorso opposto: dagli angoli alla posizione.

## Esercizi

E: Un braccio ha L1 = 100 mm e L2 = 80 mm. Può raggiungere il punto (150, 120)?
S: La distanza dall'origine è √(150² + 120²) ≈ 192 mm, più dei 180 mm di estensione massima. Il punto è irraggiungibile.

E: Con gli stessi segmenti, θ1 = 90° e θ2 = −90°. Dov'è la pinza?
S: x = 100 × cos 90° + 80 × cos 0° = 80. y = 100 × sin 90° + 80 × sin 0° = 100. La pinza è in (80, 100).

E: Un servo deve sostenere 150 g a 15 cm di distanza. Che coppia serve, e basta un MG996R da 10 kg·cm?
S: 0,15 kg × 15 cm = 2,25 kg·cm. Il servo basta, con un buon margine anche per il peso del braccio.
