# Semiconduttori
> Diodi, LED, transistor, MOSFET e amplificatori operazionali: i componenti che decidono dove va la corrente.

=== diodi | Diodi
Il diodo è una valvola a senso unico.
Lascia passare la corrente in un verso e la blocca nell'altro.
È il più semplice dei semiconduttori, e il punto di partenza per capire tutti gli altri.

## Il silicio drogato

Il silicio puro conduce poco.
Aggiungendo piccole quantità di altri elementi, cioè drogandolo, si ottengono due varianti.

- Il tipo **N** ha elettroni in eccesso, liberi di muoversi.
- Il tipo **P** ha delle "lacune", posti vuoti che si comportano come cariche positive.

Unendo un pezzo P e un pezzo N si ottiene una **giunzione PN**: il diodo.

## Anodo e catodo

Il diodo ha due terminali.
L'**anodo** è il lato P, il **catodo** è il lato N.
Sul componente il catodo è segnato con una fascia.

Nel simbolo, il triangolo indica il verso in cui la corrente può passare: dall'anodo al catodo.

## Polarizzazione diretta e inversa

**Diretta**: anodo più positivo del catodo.
Il diodo conduce, ma solo dopo che la tensione ha superato una soglia.

**Inversa**: catodo più positivo dell'anodo.
Il diodo blocca, e passa solo una corrente trascurabile.

## La caduta di tensione

Quando conduce, un diodo al silicio si tiene ai suoi capi circa **0,7 V**.
Questa caduta resta quasi costante qualunque sia la corrente.

| Tipo | Caduta diretta | Note |
| --- | --- | --- |
| Silicio (1N4007, 1N4148) | 0,6 – 0,7 V | Il diodo normale |
| Schottky (1N5819) | 0,2 – 0,4 V | Meno perdite, molto veloce |
| LED | 1,8 – 3,3 V | Dipende dal colore |

Un diodo non segue la legge di Ohm.
Sotto la soglia non passa quasi niente, sopra la soglia la corrente sale ripidissima.
Per questo va sempre limitata da qualcos'altro nel circuito.

## La curva di un diodo

Un diodo non segue la legge di Ohm: la sua corrente non cresce in proporzione alla tensione.
Sotto la soglia non passa quasi nulla; appena sopra, la corrente sale ripidissima.

{{demo:diode}}

Porta la tensione da 0,5 a 0,8 V con il diodo al silicio: in tre decimi di volt si passa da quasi niente al fondo scala.
Ecco perché un LED collegato direttamente a una batteria si brucia: non c'è niente che fermi la corrente.
Prova poi i LED: la soglia del blu è molto più alta di quella del rosso.
Con lo Zener vai in negativo: a 5,1 V in inversa comincia a condurre, ed è proprio lì che lo si fa lavorare.

## I limiti

Ogni diodo ha due valori massimi da rispettare.

- La **corrente diretta massima**: 1 A per un 1N4007, 200 mA per un 1N4148.
- La **tensione inversa massima**: oltre quella il diodo cede e conduce anche al contrario. Per un 1N4007 sono 1000 V.

## A che cosa serve

**Protezione dall'inversione di polarità.** Un diodo in serie all'alimentazione impedisce danni se colleghi la batteria al contrario.
Il prezzo sono i 0,7 V di caduta, o 0,3 V con uno Schottky.

**Diodo di ricircolo.** In parallelo a un relè o a un motore, assorbe il picco di tensione allo spegnimento.
L'abbiamo visto parlando degli [induttori](@induttori).

**Raddrizzatore.** Quattro diodi collegati a ponte trasformano l'alternata in una tensione che ha sempre lo stesso segno.
È il primo stadio di ogni alimentatore.

**Unire due alimentazioni.** Due diodi permettono di alimentare un circuito da USB o da batteria senza che una sorgente spinga corrente nell'altra.

## Il diodo Zener

Lo Zener è un diodo progettato per lavorare in inversa.
Superata una tensione precisa, scritta nella sua sigla, comincia a condurre e mantiene quella tensione ai suoi capi.

Uno Zener da 3,3 V con una resistenza in serie taglia qualunque tensione più alta a 3,3 V.
Si usa per proteggere un ingresso e per creare tensioni di riferimento.

Q: Su quale terminale è la fascia stampata su un diodo?
- Sull'anodo
- Non indica niente
+ Sul catodo
= La corrente passa dall'anodo al catodo: la fascia segna il lato da cui esce.

Q: Quanta tensione cade su un diodo al silicio che conduce?
+ Circa 0,7 V
- Circa 5 V
- Zero
= È la sua soglia: sotto non conduce, sopra la tensione resta quasi ferma lì.

## Esercizi

E: Un circuito a 5 V è protetto da un 1N4007 in serie. Quanta tensione arriva al circuito?
S: Circa 4,3 V: il diodo se ne tiene 0,7. Con uno Schottky arriverebbero circa 4,7 V.

E: Come riconosci il catodo su un diodo?
S: Dalla fascia stampata sul corpo. Nel simbolo è la barretta verso cui punta il triangolo.

E: Perché per proteggere un circuito a batteria si preferisce un diodo Schottky?
S: Ha una caduta di tensione più bassa, quindi spreca meno della poca tensione disponibile e dissipa meno potenza.

=== led | LED
Il LED è un diodo che emette luce.
È il primo componente che si collega a un microcontrollore, ed è anche il primo che si brucia.
Capire perché insegna metà dell'elettronica.

## Come è fatto

LED sta per *Light Emitting Diode*.
È una giunzione PN costruita con materiali che, quando conducono, liberano energia sotto forma di luce invece che di calore.
Il colore dipende dal materiale, non dalla plastica che lo ricopre.

Come ogni diodo, ha un verso.

- Il terminale **più lungo** è l'anodo, il positivo.
- Il terminale più corto è il catodo. Dallo stesso lato il bordo della capsula è appiattito.

Montato al contrario non si accende, e non si rompe.

{{fig:ledanatomy}}

## La tensione diretta

Ogni colore ha la sua caduta di tensione, indicata con **Vf**.

| Colore | Vf tipica |
| --- | --- |
| Infrarosso | 1,2 V |
| Rosso | 1,8 – 2,0 V |
| Giallo, arancione | 2,0 – 2,2 V |
| Verde | 2,0 – 3,0 V |
| Blu, bianco | 3,0 – 3,3 V |

La corrente tipica di un LED da 5 mm è 20 mA al massimo.
Con 5-10 mA i LED moderni sono già ben visibili.

## Perché serve la resistenza

Sopra la soglia, la corrente in un diodo sale ripidissima.
Un decimo di volt in più può raddoppiarla.

Se colleghi un LED rosso direttamente a 5 V, niente limita la corrente.
Il LED fa un lampo e muore, oppure si porta dietro il pin del microcontrollore.

La resistenza in serie si prende la tensione in eccesso e fissa la corrente.

## Il calcolo

```
R = (V alimentazione − Vf) / I
```

È la [legge delle maglie](@leggi-di-kirchhoff) seguita dalla legge di Ohm.

Un LED rosso a 5 V con 15 mA.

```
R = (5 − 2) / 0,015 = 200 Ω  →  220 Ω
```

{{demo:led}}

!!! note "Il valore che va quasi sempre bene"
    Con 220 Ω o 330 Ω a 5 V, e 100 Ω o 150 Ω a 3,3 V, qualunque LED comune si accende senza rischi.
    Per un LED spia, anche 1 kΩ basta.

## Con Arduino

```cpp
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  digitalWrite(LED, HIGH);   // il pin va a 5 V: il LED si accende
  delay(500);
  digitalWrite(LED, LOW);    // il pin va a 0 V: il LED si spegne
  delay(500);
}
```

{{sim:led9}}

Il collegamento è pin 9, resistenza da 220 Ω, anodo del LED, catodo a GND.
La resistenza può stare prima o dopo il LED: in serie la corrente è la stessa.

## Più LED

**In serie** le tensioni dirette si sommano.
Tre LED rossi richiedono 6 V più quelli per la resistenza: a 5 V non si accendono.

**In parallelo** ogni LED deve avere la sua resistenza.
Con una sola resistenza in comune, il LED con la Vf più bassa si prende quasi tutta la corrente.

## LED RGB

Un LED RGB contiene tre LED in una sola capsula: rosso, verde e blu.
Ha quattro terminali, uno in comune.

- **Catodo comune**: il comune va a GND, i colori si accendono con HIGH.
- **Anodo comune**: il comune va a Vcc, i colori si accendono con LOW.

Servono tre resistenze, una per colore.
Regolando la luminosità dei tre con il [PWM](@pwm) si ottiene qualunque colore.

## LED di potenza

I LED da 1 W in su assorbono centinaia di milliampere.
Non si pilotano da un pin e non si limitano con una resistenza: servono un driver a corrente costante e un dissipatore.

Q: Perché un LED ha bisogno di una resistenza in serie?
- Per aumentare la luminosità
+ Per limitare la corrente
- Per proteggerlo dall'elettricità statica
= Senza qualcosa che la limiti, la corrente sale finché il LED si brucia.

Q: Qual è l'anodo di un LED nuovo?
+ Il terminale più lungo
- Il terminale più corto
- Quello dal lato piatto
= Gambo lungo, positivo. Il lato piatto del bordo segna invece il catodo.

## Esercizi

E: Calcola la resistenza per un LED blu (Vf = 3,1 V) a 5 V con 10 mA.
S: R = (5 − 3,1) / 0,010 = 190 Ω. Il valore standard è 220 Ω.

E: Lo stesso LED blu alimentato dai 3,3 V di un ESP32 con 5 mA?
S: R = (3,3 − 3,1) / 0,005 = 40 Ω, quindi 47 Ω. Il margine è piccolissimo: basta una piccola variazione della Vf per cambiare molto la corrente. I LED blu e bianchi a 3,3 V funzionano, ma al limite.

E: Perché non si possono collegare due LED in parallelo con una sola resistenza?
S: Le loro tensioni dirette non sono mai identiche. Quello con la Vf più bassa conduce quasi tutta la corrente, si scalda e rischia di bruciarsi.

=== transistor-bjt | Transistor BJT
Un pin di un microcontrollore eroga pochi milliampere.
Un motore, un relè o una striscia di LED ne vogliono centinaia.
Il transistor è il componente che colma la distanza: una piccola corrente ne comanda una grande.

## Tre terminali

Il BJT, transistor a giunzione bipolare, ha tre terminali.

| Terminale | Sigla | Ruolo |
| --- | --- | --- |
| Base | B | L'ingresso di comando |
| Collettore | C | Dove entra la corrente del carico |
| Emettitore | E | Dove esce, verso massa |

Esistono due versioni.
L'**NPN** si accende portando la base a una tensione positiva.
Il **PNP** si accende portando la base verso massa.
Con i microcontrollori si usa quasi sempre l'NPN: 2N2222, BC547, BC337.

## Come funziona

Una piccola corrente che entra in base permette a una corrente molto più grande di scorrere dal collettore all'emettitore.

```
Ic = hFE × Ib
```

**hFE** è il guadagno di corrente, e vale tipicamente tra 100 e 300.
Con hFE = 100, un milliampere in base lascia passare 100 mA nel collettore.

Tra base ed emettitore c'è una giunzione PN, quindi si comporta come un diodo: quando conduce, la base sta circa 0,7 V sopra l'emettitore.

## Tre zone di funzionamento

- **Interdizione**: nessuna corrente in base, il transistor è spento. È un interruttore aperto.
- **Zona attiva**: la corrente di collettore è proporzionale a quella di base. È il funzionamento da amplificatore.
- **Saturazione**: la base riceve più corrente del necessario e il transistor è completamente acceso. È un interruttore chiuso, con solo 0,2 V circa tra collettore ed emettitore.

Per comandare un carico interessano solo la prima e la terza.

## Il transistor come interruttore

Il circuito è sempre lo stesso.

1. L'emettitore va a massa.
2. Il carico va tra l'alimentazione e il collettore.
3. Il pin del microcontrollore va alla base attraverso una resistenza.

Il carico sta "sopra" il transistor, che chiude il circuito verso massa.
Il carico può avere un'alimentazione diversa e più alta di quella del microcontrollore, purché le masse siano unite.

## Calcolare la resistenza di base

Per essere sicuri della saturazione si dà alla base circa tre volte la corrente minima.

```
Ib = 3 × Ic / hFE
Rb = (V pin − 0,7) / Ib
```

Un carico da 200 mA, hFE = 100, pin a 5 V.

```
Ib = 3 × 200 / 100 = 6 mA
Rb = (5 − 0,7) / 0,006 ≈ 717 Ω  →  680 Ω
```

{{demo:bjt}}

Nel dubbio, 1 kΩ va bene per carichi fino a un centinaio di milliampere.

!!! warning "Mai senza resistenza di base"
    La giunzione base-emettitore è un diodo.
    Senza resistenza, il pin vedrebbe quasi un cortocircuito verso massa.

## I limiti

Dal datasheet servono tre numeri.

| Parametro | Significato | 2N2222 |
| --- | --- | --- |
| Ic max | Corrente massima di collettore | 600 mA |
| Vceo | Tensione massima tra collettore ed emettitore | 40 V |
| P tot | Potenza massima dissipabile | 500 mW |

In saturazione il transistor dissipa poco: 0,2 V × 0,2 A fanno 40 mW.

## Quando non basta

Per carichi sopra il mezzo ampere il BJT comincia a chiedere troppa corrente di base.
A quel punto si passa al [MOSFET](@mosfet), che non ne chiede affatto.

Q: In un transistor NPN usato come interruttore, che cosa comanda la corrente tra collettore ed emettitore?
+ Una piccola corrente nella base
- La tensione sul collettore
- La temperatura
= Poca corrente in base ne controlla molta nel collettore.

Q: A che cosa serve la resistenza sulla base?
- A rendere il transistor più veloce
- A proteggere il carico
+ A limitare la corrente che esce dal pin del microcontrollore
= Senza, tra base ed emettitore c'è quasi un cortocircuito.

## Esercizi

E: Un transistor con hFE = 150 deve accendere un carico da 300 mA. Qual è la corrente di base minima, e quella con margine?
S: La minima è 300 / 150 = 2 mA. Con il margine di tre volte, 6 mA.

E: Calcola la resistenza di base per quel carico con un pin a 3,3 V.
S: Rb = (3,3 − 0,7) / 0,006 ≈ 433 Ω. Si sceglie 390 Ω o 470 Ω.

E: Perché il carico si mette tra l'alimentazione e il collettore, e non tra l'emettitore e massa?
S: Con l'emettitore a massa la tensione di base è riferita a un punto fisso, e il transistor satura bene. Con il carico sotto l'emettitore, la tensione di emettitore salirebbe insieme alla corrente e il transistor non si accenderebbe mai del tutto.

=== mosfet | MOSFET
Il MOSFET fa lo stesso lavoro del BJT, ma si comanda con una tensione invece che con una corrente.
Per accendere carichi grossi da un microcontrollore è quasi sempre la scelta migliore.

## Tre terminali

| Terminale | Sigla | Corrisponde nel BJT a |
| --- | --- | --- |
| Gate | G | Base |
| Drain | D | Collettore |
| Source | S | Emettitore |

Il **canale N** si accende con una tensione positiva sul gate, e si usa con il source a massa.
Il **canale P** fa il contrario, e si usa per interrompere il positivo.
Il canale N è il più comune.

## Comandato in tensione

Il gate è isolato dal resto del transistor da uno strato sottilissimo di ossido.
Non ci scorre corrente: si comporta come un piccolo condensatore.

Quando la tensione tra gate e source supera una soglia, tra drain e source si forma un canale conduttore.
Per tenere acceso un MOSFET non serve corrente, serve solo tensione.

## I parametri che contano

**Vgs(th)**, la tensione di soglia.
È la tensione alla quale il MOSFET *comincia* ad accendersi, non quella alla quale è acceso del tutto.

**Rds(on)**, la resistenza tra drain e source quando è acceso.
Nei MOSFET di potenza vale pochi milliohm, quindi il calore prodotto è minimo.

```
P = Rds(on) × I²
```

Un MOSFET con 20 mΩ che conduce 5 A dissipa solo mezzo watt.

**Vds max** e **Id max**, tensione e corrente massime.

## Logic-level

Qui si nasconde l'errore più comune.

Molti MOSFET sono progettati per essere comandati a 10 V.
Con i 5 V di un Arduino, o peggio i 3,3 V di un ESP32, si accendono solo in parte: la loro resistenza resta alta, scaldano e il carico riceve poca tensione.

Servono i MOSFET **logic-level**, che sono completamente accesi già a 4,5 V o meno.
Sul datasheet la Rds(on) deve essere dichiarata a una Vgs che tu sei in grado di fornire.

| MOSFET | Si accende bene a | Adatto a |
| --- | --- | --- |
| IRF540N, IRFZ44N | 10 V | No, non con un pin logico |
| IRLZ44N, IRL540N | 5 V | Arduino a 5 V |
| IRLB8721, AO3400 | 2,5 – 4,5 V | Anche ESP32 a 3,3 V |

## Tutto acceso o tutto spento

Un MOSFET usato come interruttore deve stare in uno di due stati.
Spento non passa corrente, quindi non scalda.
Acceso del tutto ha una resistenza di pochi millesimi di ohm, e scalda pochissimo.
Il guaio è la via di mezzo: lì la tensione è alta e la corrente pure, e tutta quella potenza finisce in calore dentro il MOSFET.

{{demo:mosfet}}

Scegli l'IRF540N e porta il gate a 3,3 V, la tensione di un ESP32: resta spento.
A 5 V si accende, ma non del tutto se il carico è pesante.
L'IRLZ44N invece è già pienamente acceso a 3,3 V: è questo che vuol dire logic level.
La curva azzurra è la potenza che il MOSFET deve smaltire: è alta solo nella zona di passaggio.

## Il circuito

1. Source a massa.
2. Carico tra l'alimentazione e il drain.
3. Gate al pin attraverso una resistenza da circa 100-220 Ω.
4. Una resistenza da 10 kΩ tra gate e massa.

La resistenza in serie al gate limita il picco di corrente che carica la capacità del gate.
Quella da 10 kΩ verso massa è un [pull-down](@pull-up-e-pull-down): tiene il MOSFET spento finché il microcontrollore, durante l'avvio, non ha ancora configurato il pin.
Senza di lei il gate resterebbe flottante e il carico potrebbe accendersi da solo.

Se il carico è induttivo, come un motore o un relè, serve anche il diodo di ricircolo.

## Con il PWM

Un MOSFET commuta molto in fretta.
Collegando il gate a un pin PWM regoli la velocità di un motore o la luminosità di una striscia LED da molti ampere.

```cpp
const int MOSFET = 9;

void setup() {
  pinMode(MOSFET, OUTPUT);
}

void loop() {
  analogWrite(MOSFET, 64);    // carico al 25%
  delay(2000);
  analogWrite(MOSFET, 255);   // carico al 100%
  delay(2000);
}
```

{{sim:motor9}}

## BJT o MOSFET?

| | BJT | MOSFET |
| --- | --- | --- |
| Si comanda in | Corrente | Tensione |
| Corrente richiesta al pin | Qualche mA, sempre | Praticamente zero |
| Perdite ad alta corrente | 0,2 V fissi o più | Molto basse |
| Sensibile all'elettricità statica | Poco | Sì |
| Uso tipico | Carichi piccoli, sotto 500 mA | Motori, strisce LED, carichi di potenza |

Q: Che cosa vuol dire che un MOSFET è logic level?
- Che funziona solo con segnali digitali
+ Che si accende del tutto già con 3,3 o 5 V sul gate
- Che sopporta al massimo 5 V
= Gli altri vogliono 10 V sul gate: con un microcontrollore restano accesi a metà e scaldano.

Q: Rispetto a un BJT, un MOSFET si comanda…
+ in tensione, senza assorbire corrente a regime
- in corrente, come il BJT
- con la luce
= Il gate è isolato: assorbe corrente solo nell'istante in cui cambia stato.

## Esercizi

E: Un MOSFET con Rds(on) = 50 mΩ conduce 3 A. Che potenza dissipa?
S: P = 0,05 × 9 = 0,45 W. Senza dissipatore si scalda ma regge.

E: Perché un IRF540N non va bene con un ESP32?
S: Ha bisogno di circa 10 V sul gate per accendersi del tutto. Con 3,3 V resta quasi spento, con una resistenza alta: scalda e non alimenta bene il carico.

E: A che cosa serve la resistenza da 10 kΩ tra gate e massa?
S: Tiene il gate a 0 V quando il pin del microcontrollore non è ancora configurato come uscita, per esempio durante l'avvio. Senza, il gate flottante potrebbe accendere il carico.

=== amplificatori-operazionali | Amplificatori operazionali
L'amplificatore operazionale, per gli amici op-amp, è un circuito integrato che amplifica la differenza tra due tensioni.
Con due resistenze attorno diventa un amplificatore di precisione, un filtro, un comparatore.

## Il simbolo

Un triangolo con due ingressi e un'uscita.

- L'ingresso **non invertente**, segnato con +.
- L'ingresso **invertente**, segnato con −.
- L'**uscita**.
- Due terminali di alimentazione.

## Che cosa fa

```
Vout = A × (V+ − V−)
```

Il guadagno A è enorme, dell'ordine di centomila.
Basta una differenza di qualche microvolt tra gli ingressi per mandare l'uscita al massimo o al minimo.

Usato così, senza altro, l'op-amp è un **comparatore**: l'uscita va tutta su se V+ è maggiore di V−, tutta giù nel caso contrario.

## La retroazione

Per ottenere un guadagno utile e preciso si riporta una parte dell'uscita sull'ingresso invertente.
È la **retroazione negativa**.

Con la retroazione, l'op-amp regola continuamente l'uscita in modo che i due ingressi si trovino alla stessa tensione.
Da qui vengono le due regole d'oro, che bastano per analizzare quasi tutti i circuiti.

1. **Negli ingressi non entra corrente.**
2. **Con retroazione negativa, i due ingressi sono alla stessa tensione.**

## Amplificatore non invertente

Il segnale entra sul +.
Un partitore formato da Rf e R1 riporta una frazione dell'uscita sul −.

```
Guadagno = 1 + Rf / R1
```

Con Rf = 10 kΩ e R1 = 1 kΩ il guadagno è 11.
L'uscita ha lo stesso segno dell'ingresso, e il guadagno non può scendere sotto 1.

## Amplificatore invertente

Il segnale entra sul − attraverso R1, mentre il + va a massa.

```
Guadagno = −Rf / R1
```

Il segno meno dice che l'uscita è capovolta rispetto all'ingresso.

{{demo:opamp}}

## L'inseguitore di tensione

Collega l'uscita direttamente all'ingresso invertente.
Il guadagno è esattamente 1: l'uscita copia l'ingresso.

Sembra inutile, ma non lo è.
L'ingresso non assorbe corrente, mentre l'uscita può erogarne.
L'inseguitore, o buffer, separa una sorgente debole dal carico.

Messo dopo un [partitore di tensione](@partitore-di-tensione) risolve il problema del carico che ne abbassa l'uscita.

## I limiti reali

**L'uscita non supera l'alimentazione.** Se il guadagno chiede più tensione di quella disponibile, il segnale viene tagliato: è il clipping.
Molti op-amp non arrivano nemmeno fino all'alimentazione, e si fermano uno o due volt prima.

**Rail-to-rail.** Gli op-amp con questa dicitura arrivano con l'uscita quasi fino ai due estremi dell'alimentazione.
Con un'alimentazione singola a 3,3 V o 5 V sono praticamente obbligatori.

**Alimentazione singola o duale.** I circuiti classici usano un'alimentazione positiva e una negativa.
Con una sola alimentazione, il segnale deve essere centrato a metà tensione.

**Banda passante.** Più alto è il guadagno, più bassa è la frequenza massima amplificabile.

## Quali usare

| Op-amp | Caratteristiche |
| --- | --- |
| LM358 | Doppio, economico, alimentazione singola, non rail-to-rail |
| MCP6002 | Doppio, rail-to-rail, da 1,8 a 6 V: ideale con i microcontrollori |
| TL072 | Doppio, basso rumore, per audio, vuole alimentazione duale |
| LM393 | Doppio comparatore |

## Dove si usano

Per amplificare il segnale debole di un microfono, di una termocoppia o di una cella di carico prima di mandarlo a un ADC.
Per costruire filtri attivi.
Per confrontare una tensione con una soglia e far scattare qualcosa.

Q: Che cosa fa un operazionale usato come comparatore?
- Somma due tensioni
- Raddrizza una tensione alternata
+ Confronta due tensioni e manda l'uscita tutta alta o tutta bassa
= Senza retroazione basta una differenza minuscola per mandare l'uscita a fine corsa.

Q: In un amplificatore con retroazione negativa, l'operazionale cerca di…
+ tenere uguali le tensioni dei due ingressi
- tenere l'uscita a zero
- dare la massima tensione possibile
= È la regola che permette di calcolare quasi tutti i circuiti con gli operazionali.

## Esercizi

E: Che guadagno ha un amplificatore non invertente con Rf = 47 kΩ e R1 = 4,7 kΩ?
S: 1 + 47 / 4,7 = 11.

E: Un amplificatore invertente con Rf = 100 kΩ e R1 = 10 kΩ riceve 0,2 V. Quanto vale l'uscita?
S: Il guadagno è −10, quindi l'uscita è −2 V. Serve un'alimentazione duale, perché l'uscita è negativa.

E: Un sensore dà 0-50 mV e l'ADC legge 0-3,3 V. Che guadagno serve, e con quali resistenze?
S: Serve un guadagno di 3,3 / 0,05 = 66. Con un non invertente, Rf / R1 = 65: per esempio Rf = 68 kΩ e R1 = 1 kΩ, che dà 69. Meglio scendere un po', per esempio a 56 kΩ, per non mandare l'uscita in clipping.

=== timer-555 | Timer 555
Il 555 è il circuito integrato più venduto della storia.
Con due resistenze e un condensatore produce ritardi e onde quadre, senza una riga di codice.
Oggi un microcontrollore fa lo stesso lavoro, ma il 555 resta il modo migliore per capire come nasce un oscillatore.

## Che cosa c'è dentro

Otto piedini e pochi blocchi.

- Un **partitore** di tre resistenze uguali, che crea due soglie: un terzo e due terzi dell'alimentazione.
- Due **comparatori**, che confrontano la tensione esterna con le due soglie.
- Un **flip-flop**, che ricorda lo stato dell'uscita.
- Un **transistor di scarica**, che collega a massa il piedino 7 quando l'uscita è bassa.

| Piedino | Nome | Funzione |
| --- | --- | --- |
| 1 | GND | Massa |
| 2 | TRIG | Sotto un terzo di Vcc porta l'uscita alta |
| 3 | OUT | L'uscita, fino a 200 mA |
| 4 | RESET | A massa azzera l'uscita: di solito va collegato a Vcc |
| 5 | CTRL | Accesso alla soglia alta: 10 nF verso massa |
| 6 | THR | Sopra due terzi di Vcc porta l'uscita bassa |
| 7 | DIS | Scarica il condensatore |
| 8 | VCC | Alimentazione, da 4,5 a 16 V |

## Astabile: un oscillatore

Nella configurazione astabile il 555 non ha uno stato stabile: l'uscita continua a cambiare.

1. R1 tra Vcc e il piedino 7.
2. R2 tra il piedino 7 e i piedini 2 e 6, collegati insieme.
3. C tra i piedini 2 e 6 e massa.

Il condensatore si carica attraverso R1 e R2 fino a due terzi di Vcc.
A quel punto l'uscita va bassa e il piedino 7 lo scarica attraverso la sola R2, fino a un terzo di Vcc.
Poi il ciclo ricomincia.

```
t alto  = 0,693 × (R1 + R2) × C
t basso = 0,693 × R2 × C
f = 1,44 / ((R1 + 2 × R2) × C)
```

{{demo:ne555}}

Il tempo alto è sempre più lungo di quello basso, quindi il duty cycle supera sempre il 50%.
Per avvicinarsi al 50% si sceglie R2 molto più grande di R1.

## Monostabile: un impulso

Nella configurazione monostabile l'uscita è normalmente bassa.
Un impulso verso massa sul piedino 2 la porta alta per un tempo fisso, poi torna bassa da sola.

```
t = 1,1 × R × C
```

Con 100 kΩ e 10 µF l'impulso dura 1,1 secondi.
Si usa per allungare un impulso troppo breve, per un ritardo di spegnimento o per eliminare i rimbalzi di un pulsante.

## Bistabile: una memoria

Senza condensatore il 555 diventa un flip-flop.
Un impulso basso sul piedino 2 accende l'uscita, un impulso basso sul piedino 4 la spegne.

## Le versioni

| Sigla | Tecnologia | Alimentazione | Note |
| --- | --- | --- | --- |
| NE555 | Bipolare | 4,5 – 16 V | L'originale: robusto, ma consuma qualche milliampere e disturba l'alimentazione |
| TLC555, LMC555 | CMOS | 2 – 15 V | Consuma microampere, funziona a 3,3 V |
| NE556 | Bipolare | 4,5 – 16 V | Due 555 nello stesso contenitore |

Con il NE555 serve sempre un condensatore da 100 nF tra alimentazione e massa, vicino all'integrato: a ogni commutazione assorbe un picco di corrente.

## Quando ha ancora senso

- Per un lampeggiatore o un cicalino che deve funzionare senza programma.
- Come **watchdog** esterno, che resetta un microcontrollore bloccato.
- Per generare un clock o un PWM in un circuito senza microcontrollore.
- Per imparare: comparatori, soglie e carica di un condensatore si vedono tutti insieme.

Q: Che cosa produce un 555 in configurazione astabile?
- Un solo impulso
+ Un'onda quadra continua
- Una tensione costante
= Astabile vuol dire che non ha uno stato stabile: continua a oscillare.

Q: Da che cosa dipende la frequenza di un 555 astabile?
+ Dalle resistenze e dal condensatore collegati
- Dalla tensione di alimentazione
- Dal carico in uscita
= Il condensatore si carica e si scarica attraverso le resistenze: sono loro a dare il tempo.

## Esercizi

E: Calcola la frequenza di un astabile con R1 = 1 kΩ, R2 = 10 kΩ e C = 100 nF.
S: f = 1,44 / ((1000 + 20 000) × 0,0000001) ≈ 686 Hz.

E: Che valori servono per un monostabile da circa 5 secondi con un condensatore da 47 µF?
S: R = t / (1,1 × C) = 5 / (1,1 × 0,000047) ≈ 97 kΩ. Il valore standard è 100 kΩ, che dà 5,2 secondi.

E: Perché in un astabile classico il duty cycle non può scendere sotto il 50%?
S: Il condensatore si carica attraverso R1 + R2 e si scarica attraverso la sola R2, quindi il tempo alto è sempre più lungo di quello basso.
