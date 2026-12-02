# In laboratorio
> Gli attrezzi del mestiere: breadboard, multimetro, saldatore, schemi, datasheet e oscilloscopio.

=== breadboard | Breadboard
La breadboard è una basetta piena di fori in cui infili i componenti per collegarli senza saldare.
È il posto in cui nasce quasi ogni circuito.
Usarla bene vuol dire sapere quali fori sono collegati tra loro.

## Come è collegata dentro

Sotto la plastica ci sono delle lamelle metalliche.

**Le file centrali.** Ogni fila corta di cinque fori è collegata insieme.
Le file sono indipendenti l'una dall'altra.

**Il canale centrale.** Il solco al centro separa le due metà: i cinque fori di sinistra non sono collegati ai cinque di destra.
È largo quanto un circuito integrato, che si monta a cavallo del canale con una fila di piedini per lato.

**Le linee di alimentazione.** Le righe lunghe sui bordi, segnate in rosso e blu, sono collegate per tutta la lunghezza.
Servono a distribuire alimentazione e massa.

!!! warning "Le linee interrotte"
    Su molte breadboard da 830 fori le linee di alimentazione sono divise a metà.
    Se la riga rossa disegnata si interrompe al centro, anche il collegamento si interrompe.
    Servono due ponticelli per unire le due metà.

Guarda dentro: la demo rende trasparente la plastica e accende la lamella a cui appartiene ogni foro.

{{demo:breadboard3d}}

{{fig:breadboardmap}}

## Il primo montaggio

Un LED con la sua resistenza.

1. Collega il 5 V della scheda alla linea rossa e il GND alla linea blu.
2. Inserisci la resistenza tra la linea rossa e una fila libera.
3. Inserisci l'anodo del LED, il terminale lungo, nella stessa fila della resistenza.
4. Inserisci il catodo in un'altra fila.
5. Collega quella fila alla linea blu con un ponticello.

Due terminali nella stessa fila sono collegati.
Due terminali in file diverse non lo sono, finché non li unisci tu.

{{fig:polarity}}

## Le regole per non impazzire

**Un colore, un significato.** Rosso per il positivo, nero o blu per la massa, altri colori per i segnali.
Quando il circuito cresce è l'unica cosa che ti salva.

**Fili corti e aderenti.** Un nido di fili lunghi è difficile da controllare e raccoglie disturbi.

**Non cortocircuitare i componenti.** Se infili i due terminali di una resistenza nella stessa fila, la corrente passa per la lamella e la resistenza è come se non ci fosse.

**Alimentazione staccata mentre monti.**

## I limiti

La breadboard è fatta per i prototipi.

- I contatti reggono al massimo circa un ampere.
- Ogni fila aggiunge qualche picofarad di capacità: i circuiti oltre qualche megahertz si comportano in modo strano.
- I contatti si allentano con l'uso, e un contatto incerto è il guasto più difficile da trovare.
- Basta un urto per staccare un filo.

Quando il circuito funziona e deve durare, è il momento di passare a qualcosa di saldato.
Ne parliamo in [dal prototipo al PCB](@dal-prototipo-al-pcb).

## Se non funziona

Nove volte su dieci è uno di questi.

1. Un filo è nella fila accanto a quella giusta.
2. Le due metà della linea di alimentazione non sono unite.
3. Un componente polarizzato è al contrario.
4. Le masse di due schede non sono collegate.
5. Un terminale non è entrato bene nel foro.

Con il [multimetro](@multimetro) in modalità continuità si trovano tutti in pochi minuti.

Q: Come sono collegati i cinque fori di una colonna?
+ Tra loro
- Con tutta la riga orizzontale
- Non sono collegati
= Ogni colonna da cinque è un unico punto elettrico; le due metà sono separate dal canale centrale.

=== multimetro | Multimetro
Il multimetro è gli occhi dell'elettronico.
La corrente non si vede, e senza uno strumento stai solo tirando a indovinare.
Imparare a usarlo bene è il miglior investimento di tempo che puoi fare.

## Com'è fatto

Un selettore rotante, un display e due puntali.
Il puntale **nero** va sempre nella boccola **COM**.
Il **rosso** va nella boccola **VΩ** per quasi tutte le misure.

Per le correnti c'è una boccola separata, spesso due: una per i milliampere e una per correnti fino a 10 A.

## Misurare la tensione

È la misura che farai più spesso.

1. Selettore su **V⎓**, tensione continua.
2. Puntale nero sulla massa del circuito.
3. Puntale rosso sul punto da misurare.

La tensione si misura **in parallelo**: appoggi i puntali ai due punti senza modificare il circuito.

Se il multimetro non è automatico, scegli la portata subito superiore al valore che ti aspetti: per 5 V, la portata da 20 V.
Un segno meno sul display vuol dire solo che i puntali sono invertiti.

## Misurare la continuità

Selettore sul simbolo del cicalino.
Se tra i due puntali c'è un collegamento, lo strumento suona.

Si usa per controllare un filo, una saldatura, una pista, o per capire quali fori della breadboard sono uniti.
Va fatta sempre a circuito **spento**.

## Misurare la resistenza

Selettore su **Ω**.
Il componente va misurato scollegato dal circuito, o almeno con un terminale libero.
Altrimenti misuri anche tutto quello che gli sta in parallelo.

Non toccare entrambi i puntali con le dita: sui valori alti la resistenza del tuo corpo falsa la lettura.

## Misurare la corrente

È la misura più delicata, perché il multimetro va messo **in serie**.

1. Spegni il circuito.
2. Sposta il puntale rosso nella boccola **mA** o **A**.
3. Selettore sulla portata di corrente.
4. Interrompi il circuito in un punto e chiudilo attraverso il multimetro.
5. Riaccendi.

La corrente deve passare dentro lo strumento.

!!! warning "L'errore che brucia il fusibile"
    In modalità corrente il multimetro è quasi un cortocircuito.
    Se dimentichi il puntale rosso nella boccola degli ampere e poi provi a misurare una tensione, metti in corto l'alimentazione.
    Dopo ogni misura di corrente, rimetti subito il puntale nella boccola VΩ.

{{fig:multimeter}}

## Dove vanno i puntali

Gli errori con il multimetro sono quasi sempre gli stessi: il selettore sulla grandezza sbagliata, oppure i puntali nel posto sbagliato.
Qui puoi farli tutti senza bruciare niente.

{{demo:multimeter}}

Misura la tensione ai capi di R1 e poi di R2: sommate danno quella della batteria.
Poi passa alla corrente e lascia i puntali ai capi della batteria.
È l'errore più pericoloso: in corrente il multimetro si comporta come un filo, e messo così fa un cortocircuito.
Infine scollega la batteria e prova la continuità su un filo: è la misura che userai più spesso.

## Il test dei diodi

Selettore sul simbolo del diodo.
Lo strumento mostra la caduta di tensione diretta: circa 0,6 V per un diodo al silicio.
Invertendo i puntali deve indicare circuito aperto.

Funziona anche per trovare il verso di un LED, che spesso si accende debolmente durante il test.

## Che cosa misurare quando un circuito non va

Un ordine che funziona.

1. **L'alimentazione.** C'è davvero tensione tra Vcc e GND, e ha il valore giusto?
2. **L'alimentazione sul componente.** Arriva anche ai piedini dell'integrato?
3. **I segnali.** Il pin che dovrebbe essere alto, è alto?
4. **La continuità**, a circuito spento, dei collegamenti sospetti.

Quasi tutti i guasti si trovano prima di arrivare al punto quattro.

Q: Come si collega il multimetro per misurare una corrente?
- In parallelo, come per la tensione
+ In serie, aprendo il circuito
- Con un solo puntale
= La corrente deve passare attraverso lo strumento.

## Esercizi

E: Misuri una resistenza da 10 kΩ montata nel circuito e leggi 3,2 kΩ. È guasta?
S: Probabilmente no. Stai misurando anche gli altri componenti collegati in parallelo. Va misurata con almeno un terminale scollegato.

E: Vuoi sapere quanta corrente assorbe la tua scheda. Dove metti il multimetro?
S: In serie all'alimentazione: stacchi il filo positivo e lo fai passare attraverso lo strumento, con il puntale rosso nella boccola dei milliampere.

E: Il multimetro in continuità suona tra due file vicine della breadboard che non dovrebbero essere collegate. Che cosa può essere?
S: Un componente o un ponticello che le unisce, i terminali di due componenti che si toccano, oppure una resistenza di valore molto basso tra le due.

=== saldatura | Saldatura
Saldare significa unire due metalli con un terzo, lo stagno, che fonde a bassa temperatura.
Una buona saldatura è un collegamento elettrico e meccanico che dura decenni.
Si impara in un pomeriggio.

## Che cosa serve

- **Saldatore** a temperatura regolabile.
- **Stagno** con anima di flussante, diametro 0,7 o 0,8 mm.
- **Spugnetta metallica** per pulire la punta.
- **Supporto** per il saldatore.
- **Tronchesine** per tagliare i terminali.
- **Treccia dissaldante** o succhiastagno per gli errori.

Lo stagno con piombo fonde a temperatura più bassa ed è più facile da usare.
Quello senza piombo è meno tossico e richiede circa 30 °C in più.

| Stagno | Temperatura della punta |
| --- | --- |
| Con piombo (60/40) | 320 – 350 °C |
| Senza piombo | 350 – 380 °C |

## Il flussante

Il metallo all'aria si ricopre di ossido, e lo stagno non si attacca all'ossido.
Il flussante lo scioglie mentre saldi.
È già dentro il filo di stagno, ed è lui che fa il fumo.

Per questo lo stagno va portato sul giunto, e non trasportato sulla punta: sulla punta il flussante brucia prima di servire.

## La tecnica

Il principio è uno solo: **scalda il giunto, non lo stagno**.

1. Pulisci la punta e bagnala con un velo di stagno.
2. Appoggia la punta in modo che tocchi insieme la piazzola e il terminale.
3. Aspetta un secondo o due.
4. Avvicina lo stagno al giunto, dal lato opposto alla punta. Deve fondere sul metallo caldo.
5. Togli lo stagno.
6. Togli il saldatore.
7. Non muovere niente per un paio di secondi.

In tutto, tre o quattro secondi.

Temperatura e tempo vanno insieme: prova a cambiarli e guarda come viene la saldatura.

{{demo:solder}}

Con poca temperatura o poco tempo lo stagno non si attacca.
Con troppo calore si rovina la scheda.
In mezzo c'è una zona comoda, ed è lì che devi imparare a stare.

## Riconoscere una buona saldatura

Una buona saldatura è lucida, liscia e a forma di piccolo cono che sale lungo il terminale.

| Aspetto | Problema | Rimedio |
| --- | --- | --- |
| Pallina che non bagna la piazzola | Piazzola non scaldata | Riscalda toccando piazzola e terminale insieme |
| Opaca e granulosa | Saldatura fredda, o mossa durante il raffreddamento | Riscalda con un po' di stagno nuovo |
| Ponte tra due piazzole | Troppo stagno | Rimuovilo con la treccia |
| Piazzola sollevata | Troppo calore, troppo a lungo | Meno tempo, punta più pulita |

La saldatura fredda è la più insidiosa: sembra a posto, ma fa contatto a intermittenza.

{{fig:solderjoints}}

## L'ordine di montaggio

Si saldano prima i componenti più bassi e poi quelli più alti.
Resistenze e diodi, poi zoccoli e condensatori ceramici, poi elettrolitici e connettori.
Così, capovolgendo la scheda, i componenti restano appoggiati al tavolo e non cadono.

## Saldare gli header

Le schede e i moduli arrivano spesso con i pin da saldare.
Infila gli header nella breadboard, appoggia sopra il modulo e salda lì: restano perfettamente dritti.

## Dissaldare

Per rimuovere un componente si scalda la saldatura e si toglie lo stagno.

- Con la **treccia**: la appoggi sulla saldatura e ci premi sopra il saldatore. Lo stagno viene assorbito dal rame.
- Con il **succhiastagno**: fondi la saldatura e aspiri lo stagno liquido.

Aggiungere un po' di stagno nuovo prima di dissaldare aiuta: porta flussante fresco e trasmette meglio il calore.

## La cura della punta

Una punta ossidata non trasmette calore.
Puliscila spesso sulla spugnetta metallica e lasciala sempre coperta da un velo di stagno, soprattutto prima di spegnere il saldatore.

## I componenti a montaggio superficiale

Anche gli SMD si saldano a mano, almeno quelli più grandi.
Si mette un po' di stagno su una piazzola, si posiziona il componente con le pinzette tenendo fuso lo stagno, poi si salda l'altro lato.
Per quelli piccoli servono flussante in gel e, più avanti, una stazione ad aria calda.

Q: Dove si appoggia lo stagno mentre si salda?
- Sulla punta del saldatore
- Sul corpo del componente
+ Sulla piazzola e sul reoforo già scaldati
= Lo stagno deve fondere sul metallo caldo: solo così lo bagna.

=== schemi-e-datasheet | Schemi e datasheet
Uno schema elettrico è la lingua in cui si scrivono i circuiti.
Un datasheet è il manuale di istruzioni di un componente.
Saperli leggere ti rende indipendente dai tutorial.

## Che cos'è uno schema

Uno schema mostra **come sono collegati** i componenti, non dove si trovano fisicamente.
La posizione dei simboli sulla pagina è scelta per chiarezza, e non ha niente a che vedere con la disposizione sulla scheda.

## I simboli principali

| Componente | Simbolo | Sigla |
| --- | --- | --- |
| Resistenza | Un rettangolo (norma europea) o una linea a zigzag (norma americana) | R |
| Condensatore | Due trattini paralleli; un + sul lato positivo se è polarizzato | C |
| Induttore | Una serie di archi | L |
| Diodo | Un triangolo che punta a una barretta | D |
| LED | Un diodo con due freccette che escono | D o LED |
| Transistor NPN | Un cerchio con tre terminali e una freccia che esce dall'emettitore | Q |
| Circuito integrato | Un rettangolo con i piedini numerati | U o IC |
| Pulsante | Due contatti con un ponticello sollevato | SW |
| Massa | Tre trattini orizzontali sempre più corti | GND |

Ogni componente ha una sigla con un numero, come R1 o C3, e un valore.

I simboli si imparano come le lettere: vedendoli molte volte.
Questo gioco te ne mostra uno alla volta.

{{demo:symbols}}

## Le convenzioni

**I fili.** Una linea è un collegamento.
Due linee che si incrociano sono collegate solo se c'è un pallino nel punto di incrocio.

**Le etichette.** Due punti con lo stesso nome sono collegati, anche se sulla pagina non c'è nessuna linea tra loro.
Tutti i simboli `GND` sono lo stesso nodo, e così tutti i `VCC` o `3V3`.

**Il verso di lettura.** Di solito gli ingressi stanno a sinistra, le uscite a destra, l'alimentazione in alto e la massa in basso.

## Leggere uno schema

Non si legge tutto insieme.

1. Trova l'alimentazione: da dove entra e a quali tensioni viene portata.
2. Trova il componente principale, di solito il microcontrollore.
3. Segui un segnale alla volta, dal pin fino a dove arriva.
4. Riconosci i blocchi già noti: un partitore, una resistenza con un LED, un transistor con il suo carico.

Dopo un po' vedrai che quasi ogni schema è fatto di pochi blocchi che si ripetono.

## Che cos'è un datasheet

È il documento con cui il produttore descrive un componente.
Si trova cercando la sigla seguita da "datasheet".

Può essere lungo due pagine o duecento, ma la struttura è sempre simile.

## Le parti che contano

**La prima pagina.** Riassume che cosa fa il componente e le sue caratteristiche principali.
Spesso basta per capire se fa al caso tuo.

**Pinout.** Il disegno che dice che cosa fa ogni piedino.
È la pagina che consulterai più spesso.

**Absolute Maximum Ratings.** I valori oltre i quali il componente si danneggia.
Sono limiti da non raggiungere mai, non condizioni di lavoro.

**Recommended Operating Conditions.** I valori entro cui il componente funziona come promesso.
È qui che devi stare.

**Electrical Characteristics.** Le tabelle con i valori minimi, tipici e massimi dei parametri.
Quando progetti, usa il caso peggiore e non il valore tipico.

**Typical Application.** Uno schema di esempio fornito dal produttore.
È quasi sempre il miglior punto di partenza.

## Un esempio: il regolatore AMS1117-3.3

| Voce | Valore | Che cosa significa per te |
| --- | --- | --- |
| Output voltage | 3,3 V | Quello che esce |
| Maximum input voltage | 15 V | Non superarla mai |
| Dropout voltage | 1,1 V tipico a 800 mA | In ingresso servono almeno 4,4 V |
| Output current | 1 A | La corrente massima, se riesce a smaltire il calore |

Lo schema di applicazione tipico chiede un condensatore in ingresso e uno in uscita.
Senza quello in uscita, questo regolatore oscilla: sta scritto nel datasheet, e in nessun altro posto.

!!! note "Le abbreviazioni più comuni"
    `Vcc` e `Vdd` sono l'alimentazione positiva, `GND` e `Vss` la massa.
    `Typ`, `Min` e `Max` sono i valori tipico, minimo e massimo.
    `NC` significa non collegato.
    Una barra sopra il nome di un pin, o una `n` davanti, indica che è attivo a livello basso.

Q: In un datasheet, che cosa sono gli Absolute Maximum Ratings?
+ I limiti oltre i quali il componente si rompe
- I valori consigliati per l'uso normale
- Le dimensioni del contenitore
= Non sono valori a cui lavorare: bisogna restarne ben lontani.

## Esercizi

E: Su uno schema due fili si incrociano senza pallino. Sono collegati?
S: No. Senza il pallino i due fili si scavalcano e basta.

E: Un datasheet indica come tensione massima assoluta 6 V e come tensione raccomandata 2,7-5,5 V. Puoi alimentare il componente a 5,8 V?
S: Non dovresti. Sotto i 6 V non si rompe subito, ma fuori dall'intervallo raccomandato il produttore non garantisce più né il funzionamento né la durata.

E: Un regolatore da 5 V ha un dropout di 2 V. Funziona con una batteria da 6 V?
S: No. Gli servono almeno 7 V in ingresso per regolare a 5 V.

=== oscilloscopio | Oscilloscopio
Il multimetro ti dà un numero.
L'oscilloscopio ti fa vedere come una tensione cambia nel tempo.
Quando un segnale si muove troppo in fretta per un multimetro, è lo strumento che serve.

## Che cosa mostra

Lo schermo è un grafico.
Sull'asse orizzontale c'è il **tempo**, su quello verticale la **tensione**.

Un pin fisso a 5 V è una linea orizzontale.
Un pin che lampeggia è un'onda quadra.
Un segnale PWM si vede esattamente come nella demo del capitolo sul [PWM](@pwm).

## I controlli fondamentali

**Volt per divisione.** La scala verticale: quanti volt vale ogni quadretto.

**Tempo per divisione.** La scala orizzontale: quanto tempo vale ogni quadretto.
Per vedere un segnale da 1 kHz, che ha un periodo di 1 ms, va bene circa 0,2 ms per divisione.

**Trigger.** È il controllo che crea più confusione, ed è il più importante.

## Il trigger

Un segnale periodico scorre senza sosta.
Se lo strumento lo disegnasse a caso, vedresti solo un'immagine tremolante.

Il trigger dice all'oscilloscopio **quando cominciare a disegnare**: ogni volta che il segnale attraversa una certa tensione, in salita o in discesa.
Così ogni passata si sovrappone alla precedente e l'immagine sta ferma.

Se la traccia balla, il livello di trigger è fuori dal segnale: portalo a metà dell'onda.

## Leggere lo schermo

Lo schermo di un oscilloscopio si legge contando i quadretti, che si chiamano divisioni.
In orizzontale ogni divisione vale un certo tempo, in verticale un certo numero di volt.
Per misurare un periodo conti quante divisioni occupa e moltiplichi per il tempo per divisione.
Per l'ampiezza fai lo stesso in verticale, con i volt per divisione.

{{demo:scope}}

Prova con un segnale da 50 Hz: per vedere due o tre periodi servono 5 o 10 ms per divisione.
Poi togli il trigger.
L'onda è la stessa, ma ogni passata parte da un punto diverso e l'immagine non sta ferma.
Il trigger serve proprio a questo: far partire il disegno sempre dallo stesso punto dell'onda.

## Le modalità

- **Auto**: disegna sempre, anche senza trigger. È la modalità normale.
- **Normal**: disegna solo quando il trigger scatta.
- **Single**: cattura un solo evento e si ferma. Serve per i fenomeni che capitano una volta, come il rimbalzo di un pulsante.

## La sonda

La sonda ha un puntale e un coccodrillo di massa.
Il coccodrillo va sempre collegato alla massa del circuito.

Quasi tutte le sonde hanno un selettore **×1 / ×10**.
In ×10 il segnale viene diviso per dieci, ma la sonda disturba molto meno il circuito.
Si usa quasi sempre ×10, ricordandosi di impostare lo stesso valore sullo strumento.

!!! warning "La massa è collegata a terra"
    Sugli oscilloscopi da banco il coccodrillo di massa è collegato alla terra dell'impianto elettrico.
    Appoggiarlo a un punto che non è la massa del circuito può creare un cortocircuito.
    Non misurare mai direttamente la tensione di rete.

## Che cosa si misura

- **Ampiezza**: la tensione di picco e quella picco-picco.
- **Periodo e frequenza**.
- **Duty cycle**: la percentuale di tempo in cui un'onda quadra è alta.
- **Tempi di salita e discesa**: quanto ci mette un fronte a cambiare livello.
- **Disturbi**: picchi, oscillazioni e rumore che un multimetro non vede.

Gli strumenti digitali calcolano questi valori da soli.

## La banda passante

Ogni oscilloscopio ha una frequenza massima, la banda passante.
Per vedere bene un'onda quadra, la banda deve essere almeno cinque volte la sua frequenza.

Per Arduino ed ESP32, uno strumento da 50-100 MHz basta per quasi tutto.

## L'analizzatore logico

Per i segnali digitali esiste un'alternativa molto più economica.
Un analizzatore logico USB da pochi euro registra otto canali, ma distingue solo alto e basso.

Il suo punto di forza è la decodifica: con il software giusto mostra direttamente i byte che viaggiano su una linea [UART](@uart), [I2C](@i2c) o [SPI](@spi).
Per chi lavora con i microcontrollori, spesso serve prima dell'oscilloscopio.

| | Oscilloscopio | Analizzatore logico |
| --- | --- | --- |
| Mostra | La forma reale del segnale | Solo livelli alti e bassi |
| Canali | 2 o 4 | 8 o più |
| Decodifica dei protocolli | Solo sui modelli migliori | Sempre |
| Serve per | Segnali analogici, disturbi, alimentazioni | Bus digitali, temporizzazioni |

Q: A che cosa serve il trigger?
- Ad aumentare la luminosità dello schermo
+ A tenere ferma l'immagine, facendo partire ogni passata dallo stesso punto dell'onda
- A misurare la corrente
= Senza trigger l'onda scorre sullo schermo.

## Esercizi

E: Un'onda quadra occupa 4 divisioni in orizzontale per ogni ciclo, con la base dei tempi a 50 µs per divisione. Qual è la frequenza?
S: Il periodo è 4 × 50 µs = 200 µs, quindi la frequenza è 1 / 0,0002 = 5 kHz.

E: La traccia scorre e non sta ferma. Qual è la prima cosa da controllare?
S: Il livello di trigger: deve trovarsi dentro l'escursione del segnale, e il canale di trigger deve essere quello su cui stai misurando.

E: Devi capire perché un sensore I2C non risponde. Quale strumento è più adatto?
S: Un analizzatore logico: decodifica indirizzi e dati, e mostra subito se il sensore non conferma il proprio indirizzo.
