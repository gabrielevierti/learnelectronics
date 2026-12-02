# Alimentazione
> Batterie, regolatori e autonomia: dare al circuito la tensione giusta, per tutto il tempo che serve.

=== batterie | Batterie
Un progetto che funziona solo attaccato al computer è un progetto a metà.
Scegliere la batteria giusta, e trattarla bene, è ciò che lo rende portatile.

## I numeri di una batteria

**Tensione nominale.** La tensione media durante la scarica.
Quella reale parte più alta e scende man mano.

**Capacità.** Quanta carica contiene, in milliamperora.

**Corrente massima.** Quanta ne può erogare senza danneggiarsi.
Per le batterie al litio è espressa in **C**: una cella da 2000 mAh con scarica 2C può dare 4 A.

**Energia.** Capacità per tensione, in wattora: è il numero che permette confronti onesti.

## Le chimiche

| Tipo | Tensione per cella | Ricaricabile | Note |
| --- | --- | --- | --- |
| Alcalina (AA, AAA) | 1,5 V | No | Economica, si trova ovunque |
| NiMH (AA, AAA) | 1,2 V | Sì | Robusta e sicura |
| Litio a bottone (CR2032) | 3 V | No | Minuscola, per correnti bassissime |
| Ioni di litio (18650) | 3,7 V | Sì | Tanta energia, vuole protezione |
| Polimeri di litio (LiPo) | 3,7 V | Sì | Leggera e piatta |
| LiFePO4 | 3,2 V | Sì | Molto sicura, dura migliaia di cicli |
| Piombo | 2 V (12 V in blocco) | Sì | Pesante, economica |

## Come si scarica una batteria

La tensione di una batteria non resta ferma: scende man mano che si scarica, e ogni chimica lo fa a modo suo.
La curva tratteggiata è la batteria a riposo; quella arancione è la stessa batteria mentre eroga corrente.

{{demo:discharge}}

Più corrente chiedi, più la tensione si siede: è la resistenza interna.
Sposta la soglia sotto cui il tuo circuito si spegne.
Se è troppo alta, il circuito smette di funzionare quando nella batteria c'è ancora molta carica.
Prova l'alcalina con un carico pesante, poi la pila a bottone: capirai perché non vanno bene per i motori.

## Le celle al litio

Sono le più usate, per la quantità di energia che contengono.
La loro tensione va da 4,2 V a piena carica fino a circa 3,0 V da scariche.

| Tensione | Stato |
| --- | --- |
| 4,2 V | Carica al 100% |
| 3,7 V | Circa a metà |
| 3,3 V | Quasi scarica |
| 3,0 V | Scarica: fermarsi qui |
| sotto 2,5 V | Danneggiata |

!!! warning "Il litio non perdona"
    Una cella al litio in cortocircuito, caricata oltre 4,2 V o perforata può prendere fuoco.
    Una cella gonfia va smaltita, non usata.
    Non lasciare mai una batteria in carica senza sorveglianza, e trasportala in modo che i contatti non possano toccare oggetti metallici.

## Le quattro protezioni

Una cella al litio ha bisogno di un circuito che la protegga da quattro cose.

1. **Sovraccarica**, oltre 4,2 V.
2. **Scarica eccessiva**, sotto 2,5-3 V.
3. **Corrente troppo alta**.
4. **Cortocircuito**.

Molte LiPo e alcune 18650 hanno già una schedina di protezione.
Le 18650 nude non ce l'hanno.

## Caricare una cella

Il litio si carica in due fasi: prima a corrente costante, poi a tensione costante di 4,2 V finché la corrente scende quasi a zero.

Il modulo **TP4056** fa tutto questo da una presa USB e costa meno di un euro.
La versione con sei piazzole include anche la protezione, basata sul DW01.

| Piazzola | Collegamento |
| --- | --- |
| B+ e B− | La cella |
| OUT+ e OUT− | Il tuo circuito |
| USB | L'alimentazione di carica |

Il modulo carica a 1 A.
Per celle sotto i 1000 mAh la corrente va ridotta sostituendo una resistenza, perché di norma non si carica a più di 1C.

## Celle in serie e in parallelo

Nelle sigle dei pacchi, **S** indica le celle in serie e **P** quelle in parallelo.

| Pacco | Tensione nominale | A piena carica |
| --- | --- | --- |
| 1S | 3,7 V | 4,2 V |
| 2S | 7,4 V | 8,4 V |
| 3S | 11,1 V | 12,6 V |
| 4S | 14,8 V | 16,8 V |

I pacchi con più celle in serie richiedono un **BMS**, che protegge ogni cella, e un caricatore **bilanciato**, che le porta tutte alla stessa tensione.

## Dalla cella al circuito

Una cella al litio dà tra 3,0 e 4,2 V.
Non è né 3,3 V né 5 V.

- Per ottenere **3,3 V** serve un regolatore a bassissima caduta, o un convertitore buck-boost.
- Per ottenere **5 V** serve un convertitore boost.

Lo vediamo nel capitolo sui [regolatori](@regolatori-di-tensione).

## Misurare la carica

La tensione della cella dice, in modo approssimato, quanta carica resta.
Si legge con un [partitore](@partitore-di-tensione) e un ingresso analogico.

```cpp
const int PIN_BATTERIA = 34;
const float RAPPORTO = 2.0;     // partitore con due resistenze uguali da 100 kΩ

float tensioneBatteria() {
  return analogReadMilliVolts(PIN_BATTERIA) / 1000.0 * RAPPORTO;
}

int percentuale(float volt) {
  return constrain((volt - 3.0) / (4.2 - 3.0) * 100, 0, 100);   // stima lineare, grossolana
}
```

Le resistenze da 100 kΩ limitano a circa 20 µA la corrente sprecata nel partitore.
Con valori così alti conviene un condensatore da 100 nF sull'ingresso analogico.

La curva di scarica del litio è piatta nella parte centrale, quindi la stima è poco precisa.
Per una misura vera si usa un circuito dedicato come il MAX17048.

## Le batterie che non si ricaricano

Per un sensore che consuma pochissimo, due stilo alcaline o una cella al litio primaria possono durare anni, senza circuiti di carica e senza rischi.

La **CR2032** contiene circa 220 mAh ma eroga volentieri solo pochi milliampere.
Va bene per un sensore BLE, non per un ESP32 con il Wi-Fi.

Q: Che cosa indica la capacità di una batteria, in mAh?
- La tensione massima
- La corrente massima
+ Quanta carica contiene: la corrente che dà moltiplicata per il tempo
= Una batteria da 2000 mAh dà 2000 mA per un'ora, o 200 mA per dieci.

## Esercizi

E: Quanta energia contiene una 18650 da 3000 mAh?
S: 3 Ah × 3,7 V = 11,1 Wh.

E: Che tensione ha un pacco 3S a piena carica, e a che tensione va staccato?
S: 12,6 V a piena carica. Va staccato intorno a 9 V, cioè 3,0 V per cella.

E: Una LiPo da 500 mAh va caricata con un TP4056 impostato a 1 A?
S: No. 1 A corrisponde a 2C per quella cella. Va ridotta la corrente di carica a 500 mA o meno, cambiando la resistenza di programmazione del modulo.

=== regolatori-di-tensione | Regolatori di tensione
Una batteria cambia tensione mentre si scarica, un alimentatore non è mai preciso.
I circuiti vogliono invece una tensione fissa e pulita.
Il regolatore è il componente che gliela fornisce.

## Due famiglie

| | Lineare | Switching |
| --- | --- | --- |
| Come lavora | Dissipa in calore la tensione in eccesso | Commuta velocemente e accumula energia in un induttore |
| Rendimento | Basso, se la differenza di tensione è grande | 85 – 95% |
| Disturbi | Uscita molto pulita | Ripple ad alta frequenza |
| Componenti | Due condensatori | Induttore, diodo, condensatori |
| Può alzare la tensione | No | Sì |

## Il regolatore lineare

Si comporta come una resistenza variabile che si regola da sola per mantenere fissa l'uscita.
La tensione in eccesso diventa calore.

```
P dissipata = (Vin − Vout) × I
```

Il rendimento è semplicemente il rapporto tra le due tensioni.

```
η = Vout / Vin
```

Da 12 V a 5 V il rendimento è del 42%: più di metà dell'energia si perde.

{{demo:regulator}}

## Il dropout

Un regolatore lineare ha bisogno che l'ingresso sia più alto dell'uscita di una certa quantità, la **tensione di dropout**.

| Regolatore | Uscita | Dropout | Corrente |
| --- | --- | --- | --- |
| 7805 | 5 V | 2 V | 1 A |
| AMS1117-3.3 | 3,3 V | 1,1 V | 1 A |
| MCP1700-3302 | 3,3 V | 0,18 V | 250 mA |
| HT7333 | 3,3 V | 0,09 V | 250 mA |
| AP2112K-3.3 | 3,3 V | 0,25 V | 600 mA |

I regolatori con dropout basso si chiamano **LDO**, *Low Dropout*.

Il 7805 vuole almeno 7 V in ingresso.
Un AMS1117-3.3 vuole almeno 4,4 V: con una cella al litio, che scende sotto i 4 V quasi subito, smette presto di regolare.

## I condensatori

Ogni regolatore vuole un condensatore in ingresso e uno in uscita, vicini ai suoi piedini.
I valori sono nel datasheet, e non sono un consiglio: senza, molti regolatori oscillano.

## Il calore

Un regolatore in contenitore TO-220 senza dissipatore smaltisce circa 1-1,5 W.
I contenitori piccoli a montaggio superficiale molto meno.

Quando si surriscalda, il regolatore entra in protezione termica e spegne l'uscita.
Il circuito si resetta, il regolatore si raffredda, e il ciclo ricomincia.

## Il convertitore buck

Un **buck**, o step-down, abbassa la tensione.

Un interruttore elettronico collega e scollega l'ingresso centinaia di migliaia di volte al secondo.
Un induttore e un condensatore livellano il risultato.
Regolando il duty cycle si regola la tensione di uscita.

Poiché l'interruttore è sempre tutto acceso o tutto spento, quasi niente va perso in calore.
La potenza si conserva, quindi abbassando la tensione **aumenta la corrente disponibile**.

```
I ingresso ≈ I uscita × Vout / (Vin × η)
```

Per avere 5 V e 1 A partendo da 12 V bastano circa 0,46 A in ingresso.

Moduli comuni: **MP1584** e **LM2596**, regolabili con un trimmer.

## Il convertitore boost

Un **boost**, o step-up, alza la tensione.
Porta i 3,7 V di una cella al litio ai 5 V di una porta USB.

In questo caso è la corrente in ingresso ad aumentare: per 5 V e 1 A in uscita, la cella deve fornire circa 1,6 A.

Modulo comune: **MT3608**.

## Il buck-boost

Una cella al litio va da 4,2 a 3,0 V: prima sopra e poi sotto i 3,3 V.
Un **buck-boost** mantiene 3,3 V in tutto l'intervallo, e sfrutta fino in fondo la batteria.

## Quale usare

| Situazione | Scelta |
| --- | --- |
| Da 5 V a 3,3 V, poca corrente | LDO |
| Da 12 V o più a 5 V o 3,3 V | Buck |
| Da una cella al litio a 3,3 V, basso consumo | LDO con dropout basso e corrente di riposo minima |
| Da una cella al litio a 5 V | Boost |
| Circuiti analogici sensibili | Buck seguito da un LDO |

## La corrente di riposo

Anche con il carico spento, un regolatore consuma qualcosa.
È la **corrente di riposo**.

| Regolatore | Corrente di riposo |
| --- | --- |
| AMS1117 | circa 5 mA |
| AP2112K | 55 µA |
| MCP1700 | 1,6 µA |
| HT7333 | 4 µA |

In un progetto a batteria in deep sleep, i 5 mA di un AMS1117 sono cinquecento volte il consumo dell'ESP32 addormentato.
È il motivo per cui le DevKit comuni durano poco a batteria.

## Le protezioni

Un buon ingresso di alimentazione ha tre difese.

- **Contro l'inversione di polarità**: un diodo Schottky in serie, o meglio un MOSFET a canale P, che non spreca tensione.
- **Contro le sovracorrenti**: un fusibile, anche di tipo ripristinabile.
- **Contro i picchi di tensione**: un diodo TVS, che li taglia.

Q: Dove finisce la tensione in più in un regolatore lineare?
+ In calore
- Torna alla batteria
- Nel condensatore di uscita
= Dissipa la differenza di tensione moltiplicata per la corrente: con salti grandi conviene un regolatore switching.

## Esercizi

E: Un 7805 alimentato a 12 V fornisce 500 mA. Quanta potenza dissipa?
S: (12 − 5) × 0,5 = 3,5 W. Serve un buon dissipatore, o meglio un convertitore buck.

E: Un buck con rendimento del 90% fornisce 3,3 V e 1 A da 12 V. Quanta corrente assorbe?
S: La potenza in uscita è 3,3 W, quella in ingresso 3,3 / 0,9 ≈ 3,67 W. La corrente è 3,67 / 12 ≈ 0,31 A.

E: Perché un AMS1117-3.3 non è adatto ad alimentare un ESP32 da una cella al litio?
S: Ha un dropout di circa 1,1 V: gli servono 4,4 V in ingresso, più di quanto la cella possa dare. In più consuma circa 5 mA anche a riposo.

=== autonomia | Autonomia
Quanto dura la batteria?
È la domanda che decide se un progetto è utilizzabile.
La risposta si calcola, e quasi sempre si può migliorare di molto.

## Il calcolo di base

```
autonomia (ore) = capacità (mAh) / corrente media (mA)
```

Un circuito che assorbe 80 mA con una batteria da 2000 mAh dura in teoria 25 ore.

Nella pratica si considera utilizzabile circa l'80% della capacità: le batterie rendono meno a correnti alte e al freddo, e non conviene scaricarle fino in fondo.

## La corrente media

Pochi circuiti consumano sempre uguale.
Quello che conta è la media, pesata sul tempo passato in ogni stato.

```
I media = (I1 × t1 + I2 × t2 + ...) / (t1 + t2 + ...)
```

Una stazione meteo che si sveglia ogni dieci minuti.

| Fase | Corrente | Durata |
| --- | --- | --- |
| Lettura del sensore | 40 mA | 1 s |
| Wi-Fi e invio | 150 mA | 4 s |
| Deep sleep | 0,02 mA | 595 s |

```
I media = (40 × 1 + 150 × 4 + 0,02 × 595) / 600 ≈ 1,09 mA
```

Con una cella da 2000 mAh, e l'80% utilizzabile, sono circa 1470 ore: due mesi.
Sempre accesa, la stessa scheda durerebbe meno di un giorno.

{{demo:battery}}

## Dove guardare

Dalla tabella si vede una cosa importante.
I quattro secondi di Wi-Fi pesano per 600 mA·s su 652: più del 90% del consumo totale.

Ridurre il consumo in sleep da 20 a 10 µA non cambierebbe quasi niente.
Dimezzare il tempo di connessione raddoppierebbe quasi l'autonomia.

Prima si misura dove va l'energia, poi si ottimizza quella voce.

## Misurare il consumo

**Con il multimetro**, in serie all'alimentazione.
Va bene per le correnti stabili, ma non segue i picchi brevi e la sua resistenza interna può far riavviare la scheda.

**Con un tester USB**, per i dispositivi alimentati da USB: mostra corrente e carica accumulata.

**Con uno strumento dedicato**, come il Nordic Power Profiler Kit: misura dai nanoampere all'ampere e disegna il grafico nel tempo.
Per chi fa sul serio progetti a batteria è l'acquisto giusto.

## Ridurre il consumo da sveglio

- **Stai sveglio meno.** È la leva più forte.
- **Indirizzo IP fisso** al posto del DHCP.
- **Leggi i sensori a radio spenta**, e accendi il Wi-Fi solo per trasmettere.
- **Abbassa la frequenza della CPU** quando non serve tutta la potenza.

```cpp
setCpuFrequencyMhz(80);   // su ESP32: da 240 a 80 MHz
```

- **Trasmetti a pacchetti**: dieci misure in una sola connessione invece di dieci connessioni.
- **Scegli un protocollo leggero**: ESP-NOW e BLE si connettono in millisecondi.

## Ridurre il consumo da addormentato

Su tempi lunghi, è la corrente di sonno a decidere.

- **Il regolatore.** Uno con corrente di riposo di pochi microampere.
- **Il LED di alimentazione.** Da solo consuma 1-2 mA: si dissalda.
- **Il convertitore USB.** Sulle DevKit resta alimentato. Le schede pensate per la batteria lo spengono.
- **I sensori.** Molti hanno una modalità di sonno. In alternativa si alimentano da un pin, che li spegne quando non servono.

```cpp
const int ALIMENTAZIONE_SENSORE = 25;

pinMode(ALIMENTAZIONE_SENSORE, OUTPUT);
digitalWrite(ALIMENTAZIONE_SENSORE, HIGH);   // accende il sensore
delay(50);                                   // gli lascia il tempo di avviarsi
// ... lettura ...
digitalWrite(ALIMENTAZIONE_SENSORE, LOW);    // lo spegne
```

- **I partitori.** Un partitore da 10 kΩ + 10 kΩ sulla batteria spreca 200 µA per sempre. Con 1 MΩ + 1 MΩ, 2 µA.
- **I pull-up.** Una resistenza da 10 kΩ verso un pin tenuto basso consuma 330 µA.

## Scegliere l'hardware

Con le DevKit comuni è difficile scendere sotto qualche milliampere in sleep.

Per i progetti a batteria esistono schede progettate apposta, con regolatori efficienti e circuito di carica integrato: per esempio la FireBeetle di DFRobot o le XIAO di Seeed Studio.
In deep sleep consumano da 10 a 50 µA.

## L'autoscarica

Anche una batteria che non alimenta niente si scarica.
Le celle al litio perdono il 2-3% al mese, le NiMH tradizionali molto di più.

Sotto i 10 µA di consumo medio, è l'autoscarica della batteria a decidere l'autonomia, non il circuito.

## Il pannello solare

Un piccolo pannello può rendere un progetto indipendente.

```
energia giornaliera ≈ potenza del pannello × ore di sole equivalenti × 0,7
```

In Italia le ore di sole equivalenti vanno da circa 1,5 in inverno a 5 o più in estate.

Un pannello da 1 W in inverno produce circa 1 Wh al giorno.
La stazione meteo dell'esempio consuma 1,09 mA × 3,7 V × 24 h ≈ 0,1 Wh al giorno: il pannello basta e avanza.

Tra pannello e batteria serve un caricatore adatto.
Il modulo CN3791 insegue anche il punto di massima potenza del pannello.

## Un metodo

1. Elenca gli stati del circuito e misura la corrente di ognuno.
2. Calcola la corrente media.
3. Trova la voce che pesa di più.
4. Riduci quella.
5. Ripeti.

Q: Che cosa allunga di più la vita della batteria in un sensore che misura ogni dieci minuti?
- Usare un LED più piccolo
+ Dormire tra una misura e l'altra
- Accorciare i fili
= Conta la corrente media: pochi secondi sveglio e il resto in deep sleep la abbattono di centinaia di volte.

## Esercizi

E: Un dispositivo consuma 60 mA per 2 secondi ogni minuto e 0,1 mA per il resto del tempo. Qual è la corrente media?
S: (60 × 2 + 0,1 × 58) / 60 ≈ 2,1 mA.

E: Con quella corrente, quanto dura una batteria da 1200 mAh, considerando l'80% della capacità?
S: 960 mAh / 2,1 mA ≈ 457 ore, cioè circa 19 giorni.

E: Nello stesso dispositivo, conviene di più dimezzare il consumo in sleep o dimezzare il tempo da sveglio?
S: Dimezzare il tempo da sveglio. La fase attiva pesa 120 mA·s su 125,8: dimezzandola la media scende a circa 1,1 mA. Dimezzando il consumo in sleep si risparmiano solo 0,05 mA.
