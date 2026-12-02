# Fondamenti
> Tensione, corrente, resistenza e potenza: le quattro grandezze e le leggi che le legano.

=== tensione-corrente-resistenza | Tensione, corrente, resistenza
Tutta l'elettronica si regge su tre grandezze.
Prima di qualsiasi formula conviene avere un'immagine chiara di che cosa sono.

## La carica

La materia è fatta di atomi, e gli atomi contengono elettroni, particelle con carica negativa.
Nei metalli alcuni elettroni sono liberi di muoversi da un atomo all'altro.
Quando si muovono tutti nella stessa direzione abbiamo una corrente elettrica.

La carica si misura in **coulomb** (C).
Un coulomb corrisponde a circa 6,24 × 10¹⁸ elettroni.

## La corrente

La corrente è la quantità di carica che attraversa un punto del circuito ogni secondo.
Si indica con **I** e si misura in **ampere** (A).

Un ampere è un coulomb al secondo.
Nei circuiti con i microcontrollori si lavora quasi sempre in milliampere: un LED ne assorbe una quindicina, un ESP32 con il Wi-Fi acceso più di cento.

## La tensione

Gli elettroni non si muovono da soli: qualcosa li deve spingere.
Quella spinta è la tensione, o differenza di potenziale.
Si indica con **V** e si misura in **volt** (V).

La parola importante è *differenza*.
La tensione si misura sempre tra due punti.
Quando si dice "questo pin è a 5 V" si intende 5 V rispetto alla massa (GND), il punto che per convenzione vale 0 V.

## La resistenza

Ogni materiale si oppone un po' al passaggio della corrente.
Questa opposizione è la resistenza.
Si indica con **R** e si misura in **ohm** (Ω).

Un filo di rame ha una resistenza piccolissima.
La plastica che lo ricopre ne ha una enorme.
In mezzo ci sono le resistenze, i componenti costruiti apposta per avere un valore preciso.

## L'analogia dell'acqua

Immagina un tubo collegato a un serbatoio in alto.

| Elettricità | Acqua |
| --- | --- |
| Tensione | Pressione, cioè il dislivello del serbatoio |
| Corrente | Litri al secondo che passano nel tubo |
| Resistenza | Una strozzatura nel tubo |

Più alto è il serbatoio, più acqua scorre.
Più stretta è la strozzatura, meno ne passa.
L'analogia non è perfetta, ma per i circuiti in continua funziona sorprendentemente bene.

Qui l'analogia si muove.

{{demo:water}}

Alza la pressione: l'acqua corre di più.
Stringi il tubo: rallenta.
Nel punto stretto le gocce accelerano, ma la portata è la stessa lungo tutto il tubo: anche la corrente è uguale in ogni punto di un circuito in serie.

## Il circuito chiuso

La corrente scorre solo se ha un percorso chiuso: dal polo positivo, attraverso i componenti, fino al polo negativo.
Se il percorso si interrompe in un punto qualunque, la corrente si ferma ovunque.
È quello che fa un interruttore.

!!! note "Verso convenzionale"
    Gli elettroni vanno dal negativo al positivo.
    Per ragioni storiche però negli schemi la corrente si disegna dal positivo al negativo.
    Tutte le formule usano questo verso convenzionale, e lo useremo anche noi.

{{fig:symbols}}

## Ordini di grandezza

Avere in testa qualche numero aiuta a capire subito se un risultato ha senso.

| Tensione | Dove la trovi |
| --- | --- |
| 1,5 V | Una pila stilo |
| 3,3 V | ESP32 e molti sensori |
| 3,7 V | Una cella al litio |
| 5 V | USB, Arduino Uno |
| 12 V | Batteria dell'auto, strisce LED, molti motori |
| 230 V | La presa di casa: pericolosa |

| Corrente | Chi la assorbe |
| --- | --- |
| 10 µA | Un ESP32 in deep sleep |
| 20 mA | Un LED acceso |
| 100 mA | Un ESP32 che trasmette in Wi-Fi |
| 500 mA | Un piccolo servo in movimento |
| 2 A | Un motore che parte, un telefono in carica |

Tra il primo e l'ultimo numero della seconda tabella ci sono cinque ordini di grandezza: è normale, in elettronica.

## Multipli e sottomultipli

I valori reali coprono molti ordini di grandezza, quindi si usano i prefissi.

| Prefisso | Simbolo | Fattore | Esempio |
| --- | --- | --- | --- |
| mega | M | 1 000 000 | 1 MΩ |
| chilo | k | 1 000 | 4,7 kΩ |
| milli | m | 0,001 | 20 mA |
| micro | µ | 0,000 001 | 100 µF |
| nano | n | 10⁻⁹ | 100 nF |
| pico | p | 10⁻¹² | 22 pF |

Negli schemi il prefisso prende spesso il posto della virgola: `4k7` significa 4,7 kΩ e `2R2` significa 2,2 Ω.

Q: Nell'analogia dell'acqua, a che cosa corrisponde la tensione?
+ Alla pressione che spinge l'acqua
- Alla quantità d'acqua che passa
- Alla strozzatura del tubo
= La tensione è la spinta, la corrente è la portata, la resistenza è la strozzatura.

Q: Quanti milliampere sono 0,02 A?
- 2 mA
+ 20 mA
- 200 mA
= Un ampere sono mille milliampere: 0,02 × 1000 = 20.

## Esercizi

E: Quanti milliampere sono 0,02 A? E quanti microampere?
S: 0,02 A sono 20 mA, cioè 20 000 µA. Ogni prefisso vale mille volte quello successivo.

E: In un filo passano 3 coulomb in 2 secondi. Qual è la corrente?
S: La corrente è carica diviso tempo: 3 C / 2 s = 1,5 A.

E: Che valore indica la scritta `2M2` su uno schema?
S: 2,2 MΩ, cioè 2 200 000 Ω. La lettera del prefisso sta al posto della virgola.

=== legge-di-ohm | Legge di Ohm
La legge di Ohm lega tensione, corrente e resistenza in una sola riga.
È la formula che userai più di tutte le altre messe insieme.

## La formula

```
V = R × I
```

La tensione ai capi di una resistenza è uguale alla resistenza moltiplicata per la corrente che la attraversa.
Girando la formula si ottengono le altre due forme.

```
I = V / R        R = V / I
```

Le unità devono essere coerenti: volt, ohm e ampere.
Se usi i kΩ, la corrente esce in mA: è una scorciatoia comoda, perché nei nostri circuiti i valori sono quasi sempre di quell'ordine.

## Provala

{{demo:ohm}}

Con 9 V e 470 Ω passano circa 19 mA.
Raddoppia la resistenza e la corrente si dimezza.
Raddoppia la tensione e la corrente raddoppia.

## Un esempio

Hai una batteria da 9 V e una resistenza da 1 kΩ.

```
I = V / R = 9 V / 1000 Ω = 0,009 A = 9 mA
```

Ora il problema al contrario: vuoi che passino 20 mA con un'alimentazione a 5 V.

```
R = V / I = 5 V / 0,020 A = 250 Ω
```

250 Ω non è un valore che si trova in commercio.
Si sceglie il valore standard più vicino, in genere quello subito superiore: 270 Ω.

## Tre domande, una formula

La stessa formula risponde a tre domande diverse, a seconda di che cosa conosci.

**Quanta corrente passa?**
Una resistenza da 1 kΩ collegata a 5 V: I = V / R = 5 / 1000 = 5 mA.

**Che resistenza serve?**
Vuoi far passare 20 mA con una caduta di 3 V: R = V / I = 3 / 0,02 = 150 Ω.
È il conto che farai più spesso, ogni volta che metti una resistenza in serie a un LED.

**Quanta tensione si perde?**
Un cavo lungo e sottile ha una resistenza di 0,5 Ω e porta 2 A: V = R × I = 0,5 × 2 = 1 V.
Su un'alimentazione a 5 V vuol dire arrivare in fondo con 4 V: abbastanza per far riavviare una scheda.

Un trucco per non sbagliare: prima di fare il conto trasforma tutto in volt, ampere e ohm.
20 mA sono 0,02 A; 4,7 kΩ sono 4700 Ω.

## Che cosa dice davvero

La legge di Ohm va letta sul singolo componente.
*V* è la tensione ai capi di quella resistenza, non quella della batteria.
*I* è la corrente che passa in quella resistenza.

In un circuito con una sola resistenza le due cose coincidono.
Appena i componenti diventano due non coincidono più, ed è l'errore più comune di chi comincia.

## Il cortocircuito

Che cosa succede se la resistenza tende a zero?
La formula dice che la corrente tende all'infinito.
Nella realtà la corrente sale fino a quanto la sorgente riesce a erogare: i fili scaldano, la batteria soffre, il regolatore va in protezione.

Collegare direttamente il positivo al negativo è un cortocircuito, ed è da evitare sempre.

## Non tutto è ohmico

Una resistenza segue la legge di Ohm: se raddoppi la tensione, raddoppia la corrente.
Un LED, un diodo o un transistor no.
Per loro la relazione tra tensione e corrente è una curva, non una retta.
La legge di Ohm resta comunque utile, perché si applica alle resistenze che metti intorno a quei componenti.

Q: Una resistenza da 500 Ω è collegata a 5 V. Quanta corrente passa?
- 100 mA
+ 10 mA
- 2,5 A
= I = V / R = 5 / 500 = 0,01 A, cioè 10 mA.

Q: Se raddoppi la resistenza lasciando la stessa tensione, la corrente…
- raddoppia
- resta uguale
+ si dimezza
= Corrente e resistenza sono inversamente proporzionali.

## Esercizi

E: Una resistenza da 220 Ω è collegata a 3,3 V. Quanta corrente passa?
S: I = 3,3 V / 220 Ω = 0,015 A, cioè 15 mA.

E: In una resistenza passano 2 mA e ai suoi capi misuri 9,4 V. Quanto vale?
S: R = 9,4 V / 0,002 A = 4700 Ω, cioè 4,7 kΩ.

E: Un pin di Arduino a 5 V può erogare al massimo 20 mA in sicurezza. Qual è la resistenza minima che puoi collegare tra il pin e massa?
S: R = 5 V / 0,020 A = 250 Ω. Con valori più bassi la corrente supererebbe il limite del pin.

=== potenza-ed-energia | Potenza ed energia
Sapere quanta corrente passa non basta.
Bisogna anche sapere quanto calore produce, perché è il calore che brucia i componenti.

## La potenza

La potenza è l'energia trasferita ogni secondo.
Si indica con **P** e si misura in **watt** (W).

```
P = V × I
```

Unendo questa formula alla legge di Ohm si ottengono due forme molto comode.

```
P = R × I²        P = V² / R
```

In una resistenza tutta la potenza diventa calore.

## Un esempio

Una resistenza da 100 Ω collegata a 5 V.

```
P = V² / R = 25 / 100 = 0,25 W
```

Le resistenze più comuni reggono proprio ¼ di watt.
Qui saresti esattamente al limite: la resistenza scotterebbe.
La regola pratica è scegliere un componente che regga almeno il doppio della potenza calcolata.

## Il quadrato fa la differenza

Nella formula `P = V² / R` la tensione è al quadrato.
Raddoppiare la tensione su una resistenza quadruplica il calore.
La stessa resistenza da 100 Ω che a 5 V dissipa 0,25 W, a 12 V ne dissipa 1,44.

## Quanto scalda una resistenza

Ogni resistenza ha una potenza nominale: quella che riesce a smaltire senza rovinarsi.
Le più comuni, quelle piccole con i terminali, sono da un quarto di watt.
Se la potenza che dissipano supera quel valore si scaldano, cambiano colore e alla fine bruciano.

{{demo:power}}

Con 5 V e 220 Ω sei tranquillo.
Porta la tensione a 12 V e guarda che cosa succede: la tensione è poco più che raddoppiata, ma la potenza è quasi sei volte tanto.
È l'effetto del quadrato nella formula.
La demo calcola anche l'energia: un piccolo circuito sempre acceso consuma pochissimo, e in un anno costa pochi centesimi.

## L'energia

L'energia è la potenza moltiplicata per il tempo.

```
E = P × t
```

L'unità ufficiale è il **joule** (J), cioè un watt per un secondo.
Nella pratica si usa il **wattora** (Wh): un watt per un'ora, pari a 3600 J.
È l'unità della bolletta, dove compare come chilowattora.

## La capacità delle batterie

Sulle batterie trovi scritti i **milliamperora** (mAh).
Una batteria da 2000 mAh può dare 2000 mA per un'ora, oppure 200 mA per dieci ore.

Per confrontare batterie con tensioni diverse servono i wattora.

```
Wh = Ah × V
```

Una cella al litio da 2000 mAh a 3,7 V contiene 7,4 Wh.
Un power bank "da 10 000 mAh" contiene circa 37 Wh, perché i mAh sono dichiarati alla tensione della cella e non ai 5 V dell'uscita USB.

## Il rendimento

Nessun circuito trasferisce tutta la potenza che riceve.
Il rapporto tra potenza utile e potenza assorbita è il rendimento.

```
η = P uscita / P ingresso
```

Un regolatore che assorbe 1 W e ne consegna 0,9 al carico ha un rendimento del 90%.
Il resto è calore.
Ci torneremo nel capitolo sui [regolatori di tensione](@regolatori-di-tensione).

Q: Un LED assorbe 20 mA a 2 V. Quanta potenza consuma?
+ 40 mW
- 10 mW
- 400 mW
= P = V × I = 2 × 0,02 = 0,04 W.

Q: Se raddoppi la tensione ai capi di una resistenza, la potenza che dissipa…
- raddoppia
- resta uguale
+ diventa quattro volte tanto
= P = V² / R: la tensione conta al quadrato.

## Esercizi

E: Un LED assorbe 20 mA con 2 V ai suoi capi. Che potenza dissipa?
S: P = 2 V × 0,020 A = 0,04 W, cioè 40 mW.

E: Vuoi far passare 100 mA in una resistenza da 47 Ω. Ne basta una da ¼ W?
S: No. P = R × I² = 47 × 0,01 = 0,47 W. Serve una resistenza da almeno 1 W.

E: Un circuito assorbe in media 50 mA da una batteria da 2500 mAh. Quanto dura?
S: 2500 mAh / 50 mA = 50 ore, in teoria. In pratica un po' meno, perché non tutta la capacità è utilizzabile.

=== serie-e-parallelo | Serie e parallelo
I componenti si possono collegare tra loro in due modi fondamentali.
Qualunque circuito, per quanto complicato, è una combinazione di questi due.

## In serie

Due componenti sono in serie quando sono collegati uno dopo l'altro, sullo stesso percorso.
La corrente non ha alternative: deve attraversarli tutti.

- La **corrente** è la stessa in tutti i componenti.
- La **tensione** si divide tra loro.
- Le **resistenze** si sommano.

```
R serie = R1 + R2 + R3 + ...
```

## In parallelo

Due componenti sono in parallelo quando hanno entrambi i terminali in comune.
La corrente si divide tra più percorsi.

- La **tensione** è la stessa su tutti i componenti.
- La **corrente** si divide tra loro.
- La resistenza totale è **più piccola** della più piccola.

```
1 / R parallelo = 1 / R1 + 1 / R2 + 1 / R3 + ...
```

Per due sole resistenze c'è una forma più comoda.

```
R parallelo = (R1 × R2) / (R1 + R2)
```

Due resistenze uguali in parallelo valgono la metà di una.

## Provalo

{{demo:series}}

Passa da serie a parallelo e guarda la resistenza equivalente.
In serie è sempre maggiore della più grande.
In parallelo è sempre minore della più piccola.

## Perché in parallelo la resistenza scende

Torna all'analogia dell'acqua.
Aggiungere un tubo in parallelo apre una strada in più.
Anche se il nuovo tubo è stretto, l'acqua totale che passa aumenta.

## Dove li incontri

Le lampadine di casa sono in parallelo: ognuna riceve 230 V e se ne spegni una le altre restano accese.
Le vecchie luci di Natale erano in serie: si bruciava una lampadina e si spegnevano tutte.

Sulla breadboard, una resistenza e un LED si mettono in serie.
Più sensori collegati alla stessa alimentazione sono in parallelo.

## Circuiti misti

Un circuito misto si risolve un pezzo alla volta.
Trovi un gruppo che è tutto in serie o tutto in parallelo, lo sostituisci con la sua resistenza equivalente e ripeti finché ne resta una sola.

## Due controlli veloci

Prima di fidarti di un conto, fai due verifiche a mente.

In serie il totale è sempre più grande della resistenza più grande.
Se hai 1 kΩ e 10 Ω in serie, il risultato è 1010 Ω: la piccola quasi non conta.

In parallelo il totale è sempre più piccolo della resistenza più piccola.
Se hai 1 kΩ e 10 Ω in parallelo, il risultato è 9,9 Ω: stavolta è la grande che quasi non conta.

Due resistenze uguali in parallelo valgono la metà di una sola.
Dieci uguali valgono un decimo.
È un modo comodo per ottenere un valore che non hai nel cassetto, o per dividere la potenza su più resistenze.

## Batterie in serie e in parallelo

Vale anche per le sorgenti.
Due batterie in serie sommano le tensioni: due stilo da 1,5 V danno 3 V.
Due batterie uguali in parallelo mantengono la tensione e sommano le capacità.

Q: Due resistenze da 1 kΩ in parallelo valgono…
- 2 kΩ
+ 500 Ω
- 1 kΩ
= Due resistenze uguali in parallelo valgono la metà di una.

Q: In un circuito in serie, che cosa è uguale per tutti i componenti?
+ La corrente
- La tensione
- La potenza
= C'è una strada sola: la stessa corrente attraversa tutti i componenti.

## Esercizi

E: Quanto valgono una resistenza da 1 kΩ e una da 2,2 kΩ in serie?
S: 3,2 kΩ: in serie si sommano.

E: Quanto valgono due resistenze da 10 kΩ in parallelo? E una da 10 kΩ con una da 100 Ω?
S: Due da 10 kΩ danno 5 kΩ. Una da 10 kΩ con una da 100 Ω dà circa 99 Ω: in parallelo domina sempre la più piccola.

E: Ti serve una resistenza da 500 Ω ma hai solo resistenze da 1 kΩ. Come fai?
S: Ne metti due in parallelo: (1000 × 1000) / 2000 = 500 Ω. In più la potenza si divide tra le due.

=== leggi-di-kirchhoff | Leggi di Kirchhoff
Con la legge di Ohm e le regole di serie e parallelo risolvi molti circuiti.
Le due leggi di Kirchhoff spiegano perché quelle regole funzionano, e risolvono anche tutti gli altri.

## La legge dei nodi

Un nodo è un punto in cui si incontrano tre o più fili.

> La somma delle correnti che entrano in un nodo è uguale alla somma delle correnti che escono.

È la conservazione della carica: gli elettroni non si accumulano e non spariscono.

```
I entrante = I1 + I2 + I3
```

Se in un nodo entrano 30 mA ed escono due rami, uno da 10 mA, nell'altro ne passano per forza 20.
È da qui che viene la regola del parallelo: la corrente totale è la somma di quelle dei rami.

## La legge delle maglie

Una maglia è un qualunque percorso chiuso del circuito.

> Percorrendo una maglia, la somma di tutte le tensioni è zero.

Detto in modo più pratico: tutta la tensione fornita dalla sorgente viene "spesa" sui componenti lungo il percorso.

```
V sorgente = V1 + V2 + V3
```

È da qui che viene la regola della serie: le tensioni sui componenti si sommano fino a dare quella dell'alimentazione.

## Un esempio completo

Una sorgente da 5 V alimenta un LED rosso in serie con una resistenza.
Sul LED cadono circa 2 V.

Per la legge delle maglie, sulla resistenza cadono i volt che restano.

```
V resistenza = 5 V − 2 V = 3 V
```

Ora vuoi 15 mA nel LED.
È una serie, quindi la stessa corrente passa nella resistenza, e a lei si applica la legge di Ohm.

```
R = 3 V / 0,015 A = 200 Ω
```

Hai appena dimensionato la resistenza di un LED usando solo Kirchhoff e Ohm.
Lo rifaremo con calma nel capitolo sui [LED](@led).

## Guardale all'opera

Qui le due leggi lavorano insieme su un circuito con tre resistenze.
R1 è in serie alla batteria; poi la corrente arriva al nodo A e si divide tra R2 e R3.

{{demo:kirchhoff}}

Abbassa R3 fino a renderla molto più piccola di R2: quasi tutta la corrente sceglie quel ramo.
La somma però non cambia mai: quello che entra nel nodo è quello che esce.
Guarda anche le tensioni.
R2 e R3 sono in parallelo, quindi ai loro capi c'è la stessa tensione, e sommata a quella su R1 dà sempre quella della batteria.

## La massa

In ogni circuito si sceglie un nodo di riferimento e gli si dà il valore 0 V.
È la massa, indicata con GND.
Tutte le tensioni "in un punto" sono in realtà misurate tra quel punto e la massa.

Quando colleghi due schede tra loro, le masse vanno unite.
Senza un riferimento comune, i 3,3 V di una scheda non significano niente per l'altra.
È una delle cause più frequenti di comunicazioni che non funzionano.

## Come ragionare su un circuito

Un metodo che funziona quasi sempre:

1. Segna la massa e le tensioni che conosci.
2. Usa la legge delle maglie per trovare la tensione su ogni componente.
3. Usa la legge di Ohm per trovare le correnti nelle resistenze.
4. Usa la legge dei nodi per trovare le correnti che mancano.

Q: In un nodo entrano 30 mA ed escono due rami: in uno passano 10 mA. Nell'altro?
- 40 mA
- 30 mA
+ 20 mA
= La corrente che entra in un nodo è uguale a quella che esce.

Q: Una batteria da 9 V alimenta due resistenze in serie. Sulla prima cadono 6 V. Sulla seconda?
+ 3 V
- 9 V
- 15 V
= Lungo una maglia le cadute di tensione, sommate, danno la tensione della sorgente.

## Esercizi

E: In un nodo entrano 50 mA ed escono tre rami. In due passano 12 mA e 20 mA. Quanto passa nel terzo?
S: 50 − 12 − 20 = 18 mA.

E: Tre resistenze in serie sono alimentate a 12 V. Sulla prima misuri 3 V, sulla seconda 5 V. Quanto misuri sulla terza?
S: 12 − 3 − 5 = 4 V, per la legge delle maglie.

E: Un LED blu (3,1 V) è alimentato a 5 V con una resistenza da 100 Ω in serie. Quanta corrente passa?
S: Sulla resistenza cadono 5 − 3,1 = 1,9 V. La corrente è 1,9 V / 100 Ω = 19 mA.

=== partitore-di-tensione | Partitore di tensione
Due resistenze in serie sono il circuito più utile che esista.
Si chiama partitore di tensione, e serve a ottenere una tensione più bassa di quella che hai.

## Come funziona

Metti R1 e R2 in serie tra la tensione di ingresso e massa.
La tensione nel punto di mezzo è una frazione di quella di ingresso.

```
Vout = Vin × R2 / (R1 + R2)
```

R2 è la resistenza verso massa, quella su cui misuri l'uscita.
La formula viene direttamente dalla legge di Ohm: la corrente è `Vin / (R1 + R2)`, e la tensione su R2 è quella corrente per R2.

## Provalo

{{demo:divider}}

Con due resistenze uguali l'uscita è esattamente la metà dell'ingresso.
Conta solo il rapporto tra le due: 1 kΩ e 2 kΩ danno la stessa tensione di 10 kΩ e 20 kΩ.
Cambia però la corrente che il partitore consuma.

## A che cosa serve

**Adattare i livelli.** Un sensore con uscita a 5 V collegato a un ESP32, che accetta al massimo 3,3 V.
Con R1 = 1 kΩ e R2 = 2 kΩ i 5 V diventano 3,33 V.

**Leggere una tensione troppo alta.** Per misurare una batteria da 12 V con un ADC a 3,3 V si usa un partitore, per esempio 30 kΩ e 10 kΩ, che divide per quattro.
Nel codice si moltiplica la lettura per quattro.

**Leggere sensori resistivi.** Una fotoresistenza o un termistore cambiano resistenza, ma un microcontrollore misura tensioni.
Mettendo il sensore in un partitore con una resistenza fissa, la variazione di resistenza diventa una variazione di tensione.

**Il potenziometro.** È un partitore regolabile: una pista resistiva con un cursore che la divide in due parti.
Girando la manopola cambi il rapporto tra R1 e R2.

## Il limite: il carico

La formula vale se dall'uscita non esce corrente.
Appena colleghi un carico, questo si trova in parallelo a R2 e abbassa la tensione.

La regola pratica: la resistenza del carico deve essere almeno dieci volte più grande di R2.
L'ingresso di un ADC ha una resistenza altissima, quindi va benissimo.
Un motore o una scheda no.

!!! warning "Un partitore non è un alimentatore"
    Non usare un partitore per alimentare qualcosa.
    La tensione crollerebbe appena il carico assorbe corrente.
    Per quello esistono i [regolatori di tensione](@regolatori-di-tensione).

## Scegliere i valori

Valori troppo bassi sprecano corrente.
Valori troppo alti rendono il segnale debole e sensibile ai disturbi.
Per segnali destinati a un microcontrollore, resistenze tra 1 kΩ e 100 kΩ sono quasi sempre una buona scelta.

Q: Un partitore ha due resistenze uguali ed è alimentato a 5 V. Quanto vale l'uscita?
- 5 V
+ 2,5 V
- 1 V
= Con due resistenze uguali la tensione si divide a metà.

Q: Perché un partitore non va bene per alimentare un motore?
+ Perché appena il carico assorbe corrente la tensione in uscita crolla
- Perché scalda il motore
- Perché funziona solo in alternata
= Il partitore va bene per i segnali, non per dare potenza.

## Esercizi

E: Vin = 9 V, R1 = 10 kΩ, R2 = 4,7 kΩ. Quanto vale Vout?
S: Vout = 9 × 4,7 / 14,7 = 2,88 V.

E: Vuoi leggere una batteria che arriva a 16,8 V con un ADC che accetta al massimo 3,3 V. Hai R2 = 10 kΩ. Che R1 scegli?
S: Serve un rapporto di almeno 16,8 / 3,3 = 5,1. Con R1 = 47 kΩ il rapporto è 5,7 e l'uscita massima è 2,95 V: sei dentro i limiti con un po' di margine.

E: Perché un partitore da 1 kΩ + 2 kΩ non può alimentare un modulo che assorbe 50 mA a 3,3 V?
S: Il modulo equivale a circa 66 Ω in parallelo a R2. L'uscita scenderebbe a pochi decimi di volt.

=== continua-e-alternata | Continua e alternata
Finora la tensione era un numero fisso.
Non è sempre così: esistono due famiglie di correnti, e conviene saperle distinguere.

## Corrente continua

Nella corrente continua, in sigla **DC**, la tensione mantiene sempre lo stesso segno.
La corrente scorre sempre nella stessa direzione.

È quella delle batterie, delle porte USB, degli alimentatori.
Tutti i circuiti con microcontrollori lavorano in continua.

## Corrente alternata

Nella corrente alternata, in sigla **AC**, la tensione cambia segno periodicamente.
La corrente va avanti e indietro.

È quella della presa di casa.
Si usa per distribuire l'energia perché con un trasformatore è facile alzarne e abbassarne la tensione, e ad alta tensione le perdite lungo i cavi sono molto più basse.

## La sinusoide

La forma d'onda della rete è una sinusoide.
Si descrive con pochi numeri.

| Grandezza | Significato |
| --- | --- |
| Tensione di picco (Vp) | Il valore massimo raggiunto |
| Picco-picco (Vpp) | La distanza tra massimo e minimo, cioè 2 × Vp |
| Periodo (T) | La durata di un ciclo completo |
| Frequenza (f) | I cicli al secondo, in hertz: f = 1 / T |

In Italia e in Europa la rete è a 50 Hz: un ciclo dura 20 ms.

## Il valore efficace

Se la tensione cambia continuamente, quale numero la rappresenta?
Si usa il **valore efficace**, o RMS: la tensione continua che scalderebbe una resistenza nello stesso modo.

Per una sinusoide vale questa relazione.

```
Vrms = Vp / √2 ≈ 0,707 × Vp
```

I 230 V della presa sono un valore efficace.
Il picco è molto più alto: circa 325 V.

{{demo:ac}}

## Da alternata a continua

Un alimentatore trasforma l'alternata in continua in quattro passi.

1. **Abbassa** la tensione, con un trasformatore o un circuito switching.
2. **Raddrizza**, cioè lascia passare la corrente in un solo verso, con dei [diodi](@diodi).
3. **Livella** le ondulazioni con un [condensatore](@condensatori).
4. **Regola** la tensione a un valore preciso con un [regolatore](@regolatori-di-tensione).

Il caricatore del telefono fa tutto questo in pochi centimetri cubi.

Qui puoi vedere i due passaggi: prima il raddrizzatore, poi il condensatore che riempie i vuoti.

{{demo:rectifier}}

Parti senza condensatore e passa da un diodo al ponte: le semionde negative vengono ribaltate invece che buttate via.
Poi aggiungi capacità.
Tra un picco e l'altro è il condensatore ad alimentare il circuito, e la tensione scende tanto più quanto più corrente gli chiedi.
Quello che resta si chiama ondulazione, o ripple.

## I segnali

Alternata non vuol dire solo rete elettrica.
Qualunque tensione che varia nel tempo è un segnale: l'audio che esce da un microfono, l'onda quadra di un pin che lampeggia, i dati su un filo.

Le forme più comuni sono quattro: sinusoidale, quadra, triangolare e a dente di sega.
L'onda quadra è quella del mondo digitale, e la ritroveremo nel capitolo sul [PWM](@pwm).

!!! note "DC con un po' di AC sopra"
    I segnali reali sono spesso una miscela: una tensione continua con una piccola ondulazione sovrapposta.
    L'ondulazione residua di un alimentatore si chiama ripple.
    Un buon alimentatore ne ha pochi millivolt.

Q: Che cosa fa un raddrizzatore?
+ Trasforma l'alternata in una tensione che ha sempre lo stesso verso
- Aumenta la tensione
- Trasforma la continua in alternata
= I diodi lasciano passare la corrente in un solo verso.

Q: La tensione di rete è a 230 V efficaci. Il suo valore di picco è…
- lo stesso, 230 V
+ più alto, circa 325 V
- più basso, circa 163 V
= Il picco di una sinusoide è il valore efficace per la radice di due.

## Esercizi

E: Un segnale ha un periodo di 2 ms. Qual è la sua frequenza?
S: f = 1 / T = 1 / 0,002 s = 500 Hz.

E: Un trasformatore dà 12 V efficaci. Qual è la tensione di picco?
S: Vp = 12 × √2 ≈ 17 V. È il motivo per cui dopo il raddrizzatore e il condensatore si misura una tensione più alta dei 12 V dichiarati.

E: Negli Stati Uniti la rete è a 120 V e 60 Hz. Quanto valgono picco e periodo?
S: Il picco è 120 × √2 ≈ 170 V. Il periodo è 1 / 60 ≈ 16,7 ms.
