# Per iniziare
> Che cosa imparerai, che cosa ti serve sul tavolo e come non farti male.

=== introduzione | Introduzione
L'elettronica è l'arte di far fare alla corrente elettrica quello che vuoi tu.
Accendere un LED, leggere una temperatura, far girare un motore, mandare un dato via Wi-Fi: sotto c'è sempre la stessa manciata di idee.

Questo sito le percorre tutte, una alla volta, partendo da zero.
Non serve aver studiato elettrotecnica e non serve saper programmare.
Serve solo la voglia di costruire qualcosa e di capire perché funziona.

## Come è organizzato

Il percorso è diviso in parti che si appoggiano l'una sull'altra.

| Parte | Che cosa impari |
| --- | --- |
| Fondamenti | Tensione, corrente, resistenza, potenza e le leggi che le legano |
| Componenti passivi | Resistenze, condensatori, induttori e i primi filtri |
| Semiconduttori | Diodi, LED, transistor, MOSFET e amplificatori operazionali |
| In laboratorio | Breadboard, multimetro, saldatore, schemi, datasheet e oscilloscopio |
| Elettronica digitale | Bit, livelli logici, porte, ADC e PWM |
| Arduino | Il primo microcontrollore: ingressi, uscite, seriale, tempo e interrupt |
| ESP32 | Il passo successivo: più potenza, Wi-Fi, Bluetooth e basso consumo |
| Comunicazione | UART, I2C e SPI, i tre bus che collegano quasi tutto |
| Sensori e attuatori | Misurare il mondo e agire su di esso |
| Schermi e interfacce | Disegnare su un display, leggere un touch, costruire un menu |
| Suono, memoria e radio | Buzzer e audio, salvare i dati, parlare senza fili e senza Wi-Fi |
| Robotica | Ruote, PID, odometria, comportamenti e bracci robotici |
| Alimentazione | Batterie, regolatori e autonomia |
| In pratica | Dal prototipo al circuito stampato, il debug e un progetto completo |

{{fig:roadmap}}

## Teoria o pratica?

Tutte e due, sempre insieme.
Una formula senza un circuito davanti si dimentica in una settimana.
Un circuito copiato senza capire la formula smette di funzionare alla prima modifica.

Per questo ogni capitolo segue lo stesso schema: l'idea, la formula, un esempio con numeri veri e, dove ha senso, una demo interattiva da toccare.

## Come usare le demo

Le demo sono i riquadri scuri con gli slider.
Girano nel browser e non possono rompere niente.
Muovi un controllo, guarda che cosa cambia e prova a prevedere il risultato prima di muoverlo di nuovo.
È il modo più veloce per farsi un'intuizione.

Eccone una: è la legge di Ohm, la prima cosa che si impara.

{{demo:ohm}}

## Il simulatore, le domande, i disegni

Dove c'è uno sketch per Arduino, quasi sempre c'è anche un simulatore: una scheda con i componenti già collegati, che esegue quel codice nel browser.
Premi Avvia, guarda che cosa succede, poi cambia un numero e riprova.
Il codice si può modificare liberamente: se sbagli, il simulatore ti dice a che riga e perché.
Nella pagina del [simulatore](@simulatore) puoi anche scegliere tu i componenti e scrivere un programma da zero.

Lungo i capitoli trovi poi delle domande a risposta rapida.
Non danno un voto: servono a capire se l'idea appena letta è arrivata.
Gli esercizi alla fine chiedono un po' più di lavoro, e hanno la soluzione nascosta: prova sempre a rispondere prima di aprirla.

## Che cosa saprai fare alla fine

Saprai leggere uno schema elettrico e un datasheet.
Saprai scegliere il valore di una resistenza, di un condensatore o di un transistor senza tirare a indovinare.
Saprai collegare un sensore a un Arduino o a un ESP32, leggerlo, e comandare un carico vero.
E saprai dove mettere le mani quando il circuito non funziona, che è la cosa che serve più spesso.

Il prossimo capitolo è la lista della spesa: [che cosa ti serve](@attrezzatura).

Q: Qual è il modo migliore di usare una demo interattiva?
- Guardarla senza toccare niente
+ Cambiare un valore alla volta e guardare che cosa succede
- Muovere tutti i controlli insieme
= Cambiando una cosa sola alla volta capisci quale effetto produce.

=== attrezzatura | Attrezzatura
Per cominciare basta poco, e quasi tutto si trova in un kit da venti o trenta euro.
Questa è la lista in ordine di importanza.

## L'indispensabile

| Oggetto | A che cosa serve |
| --- | --- |
| Breadboard da 830 fori | Montare circuiti senza saldare |
| Cavetti jumper (maschio-maschio e maschio-femmina) | Collegare i componenti tra loro e alla scheda |
| Arduino Uno o compatibile | Il primo microcontrollore, robusto e a 5 V |
| Cavo USB adatto alla scheda | Alimentarla e programmarla |
| Assortimento di resistenze da ¼ W | Dai 10 Ω a 1 MΩ, le userai in ogni circuito |
| LED di vari colori | Il modo più semplice per vedere che cosa succede |
| Pulsanti e un potenziometro da 10 kΩ | I primi ingressi |
| Multimetro digitale | Misurare tensione, corrente, resistenza e continuità |

Il multimetro è l'acquisto più importante dopo la scheda.
Uno da quindici euro va benissimo per tutto quello che farai in bassa tensione.

## Il passo successivo

Quando i primi circuiti funzionano, questi oggetti allargano molto quello che puoi fare.

| Oggetto | A che cosa serve |
| --- | --- |
| Scheda ESP32 (DevKit) | Wi-Fi, Bluetooth e più potenza di calcolo |
| Condensatori ceramici ed elettrolitici | Filtrare l'alimentazione, temporizzare |
| Transistor (2N2222, BC547) e MOSFET logic-level (IRLZ44N) | Comandare carichi più grossi di un LED |
| Diodi 1N4007 e 1N4148 | Proteggere e raddrizzare |
| Qualche sensore (DHT22, BME280, HC-SR04, fotoresistenza) | Misurare temperatura, pressione, distanza, luce |
| Un servo SG90 e un piccolo motore DC | I primi attuatori |
| Display OLED I2C da 0,96" | Mostrare dati senza computer |

## Per saldare

Prima o poi un circuito deve uscire dalla breadboard.

- Un saldatore a temperatura regolabile, da 40-60 W.
- Stagno da 0,7 o 0,8 mm con flussante all'interno.
- Una spugnetta metallica per pulire la punta.
- Un succhiastagno o della treccia dissaldante per rimediare agli errori.
- Tronchesine, pinze a becchi lunghi e uno spelafili.

Come si usano lo vediamo nel capitolo sulla [saldatura](@saldatura).

## Quello che per ora non serve

Un oscilloscopio è uno strumento meraviglioso, ma all'inizio non ne hai bisogno.
Lo stesso vale per un alimentatore da banco: la porta USB della scheda basta per i primi progetti.
Comprali quando ti accorgi che ti stanno mancando, non prima.

!!! note "Kit o componenti sfusi?"
    Un kit "starter" per Arduino contiene quasi tutta la prima tabella e qualche sensore.
    È il modo più economico per partire.
    I componenti sfusi convengono dopo, quando sai già che cosa ti serve.

## Che cosa serve, a seconda di che cosa vuoi fare

Non serve comprare tutto subito.
Scegli un obiettivo e guarda che cosa ti occorre davvero.

{{demo:toolkit}}

Q: Quale strumento conviene avere fin dal primo giorno?
+ Il multimetro
- L'oscilloscopio
- La stampante 3D
= Con il multimetro controlli tensioni, resistenze e collegamenti: è lo strumento che userai di più.

=== sicurezza | Sicurezza
L'elettronica a bassa tensione è un hobby sicuro.
Con 5 V o 12 V puoi toccare qualunque punto del circuito senza sentire niente.
Ci sono però alcune cose che fanno male davvero, ed è meglio conoscerle prima.

## La tensione di rete

I 230 V della presa di casa possono uccidere.
Non è un modo di dire.

Finché non hai molta esperienza, tieni una regola semplice: i tuoi circuiti si alimentano da USB, da batterie o da un alimentatore già pronto e certificato.
Tutto quello che sta dalla parte dei 230 V lo lasci chiuso nella sua scatola.

Se un progetto deve comandare un carico di rete, usa un modulo relè o una presa intelligente già fatta, e chiudi tutto in un contenitore isolato.
Ne riparliamo nel capitolo su [relè e carichi](@rele-e-carichi).

Quello che fa male non è la tensione in sé, ma la corrente che attraversa il corpo.
La pelle ha una resistenza alta, e la legge di Ohm fa il resto.

{{demo:shock}}

Con 12 V e la pelle asciutta la corrente è così piccola che non la senti.
Con 230 V e le mani bagnate supera di molto la soglia pericolosa.
Per questo tutto quello che c'è in questo corso lavora a bassa tensione.

## Le batterie al litio

Le celle LiPo e le 18650 contengono molta energia in poco spazio.
Un cortocircuito, una carica sbagliata o una foratura possono farle gonfiare e prendere fuoco.

- Caricale solo con un caricatore fatto per il litio.
- Non scaricarle sotto i 3 V per cella.
- Non lasciarle in carica senza nessuno in casa.
- Una cella gonfia non si usa più: va portata all'isola ecologica.

I dettagli sono nel capitolo sulle [batterie](@batterie).

## I condensatori grossi

Un condensatore elettrolitico resta carico anche dopo aver staccato l'alimentazione.
Quelli piccoli di un circuito a 5 V sono innocui.
Quelli di un alimentatore, di un flash fotografico o di un forno a microonde no.
Non aprire apparecchi alimentati a rete se non sai come scaricarli.

Un elettrolitico montato al contrario, poi, può scoppiare.
Controlla sempre la polarità: la striscia sul corpo indica il terminale negativo.

## Il saldatore

La punta lavora a oltre 300 °C.

- Appoggialo sempre sul suo supporto, mai sul tavolo.
- Lavora in un ambiente arieggiato: i fumi del flussante irritano.
- Usa occhiali protettivi quando tagli i terminali, che schizzano via.
- Lavati le mani dopo aver maneggiato lo stagno, soprattutto se contiene piombo.

## Proteggere i componenti

Qui a rischio non sei tu, ma il circuito.

- **Controlla due volte prima di dare tensione.** Alimentazione e massa invertite sono la causa numero uno di componenti bruciati.
- **Stacca l'alimentazione prima di modificare i collegamenti.**
- **Rispetta le tensioni.** Un ESP32 lavora a 3,3 V: 5 V su un suo pin lo possono danneggiare.
- **Attento all'elettricità statica.** I MOSFET e i circuiti integrati non la amano: toccare un oggetto metallico collegato a terra prima di maneggiarli è sufficiente.

!!! warning "Se qualcosa scalda o fa odore"
    Stacca subito l'alimentazione.
    Un componente che scotta sta dissipando più potenza di quella per cui è fatto, e ti sta dicendo che c'è un errore nel circuito.

Fine delle raccomandazioni.
Dal prossimo capitolo si comincia con [tensione, corrente e resistenza](@tensione-corrente-resistenza).

Q: Perché si può toccare un circuito a 5 V e non una presa a 230 V?
- Perché la corrente continua non fa mai male
- Perché i circuiti a 5 V sono sempre isolati
+ Perché a 5 V la corrente che riesce ad attraversare il corpo è minuscola
= È la corrente a fare male, e la pelle la limita: con pochi volt ne passa troppo poca per sentirla.

