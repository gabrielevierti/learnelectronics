# Componenti passivi
> Resistenze, condensatori e induttori: come sono fatti, come si leggono e come si scelgono.

=== resistenze | Resistenze
La resistenza è il componente più comune che esista.
Limita la corrente, divide le tensioni, fissa i livelli logici.
In questo capitolo impari a leggerla e a sceglierla.

## Il codice a colori

Le resistenze con i terminali sono troppo piccole per stamparci un numero.
Il valore è scritto con delle fasce colorate.

| Colore | Cifra | Moltiplicatore |
| --- | --- | --- |
| Nero | 0 | ×1 |
| Marrone | 1 | ×10 |
| Rosso | 2 | ×100 |
| Arancione | 3 | ×1 k |
| Giallo | 4 | ×10 k |
| Verde | 5 | ×100 k |
| Blu | 6 | ×1 M |
| Viola | 7 | |
| Grigio | 8 | |
| Bianco | 9 | |
| Oro | | ×0,1 |
| Argento | | ×0,01 |

Con quattro fasce, le prime due sono le cifre, la terza il moltiplicatore e la quarta la tolleranza.
Giallo, viola, rosso significa 4, 7, ×100: cioè 4700 Ω.

{{demo:colorcode}}

Le resistenze di precisione hanno cinque fasce: tre cifre, moltiplicatore e tolleranza.
Se hai un dubbio, misura con il multimetro: ci vuole meno che decifrare un marrone che sembra rosso.

## La tolleranza

Nessuna resistenza ha esattamente il valore dichiarato.
La tolleranza dice di quanto può scostarsi.

Una resistenza da 1 kΩ al 5% (fascia oro) può valere da 950 a 1050 Ω.
Per quasi tutti gli usi va benissimo.
Quelle all'1% (fascia marrone) servono quando il valore conta, per esempio in un partitore di misura.

## I valori standard

Non si producono tutti i valori possibili.
Esistono delle serie, e la più diffusa è la **E12**: dodici valori per ogni decade.

```
10  12  15  18  22  27  33  39  47  56  68  82
```

Gli stessi numeri si ripetono moltiplicati per 10, 100, 1000 e così via.
Quando un calcolo dà 250 Ω, scegli 270 Ω.
I valori sono distanziati di circa il 20%, così ogni valore con la sua tolleranza copre lo spazio fino al successivo.

## La potenza

Ogni resistenza ha una potenza massima.
Quelle normali con i terminali reggono ¼ W.
Ne esistono da ½ W, 1 W, 2 W e oltre, via via più grosse.

Calcola sempre la potenza con `P = V² / R` o `P = R × I²` e tieniti almeno a metà del valore massimo.

## Le resistenze SMD

Sui circuiti stampati moderni le resistenze sono dei rettangolini senza terminali.
Il valore è stampato con tre cifre: le prime due sono il valore, la terza il numero di zeri.

`103` significa 10 seguito da tre zeri: 10 000 Ω, cioè 10 kΩ.
`4R7` significa 4,7 Ω.

## Il potenziometro

Un potenziometro è una resistenza con un terzo terminale, il cursore, che scorre lungo la pista.
Tra i due estremi misuri sempre il valore nominale.
Tra un estremo e il cursore misuri una parte di quel valore, che cambia girando la manopola.

Collegato con un estremo a Vcc, l'altro a massa e il cursore a un ingresso analogico, è un [partitore di tensione](@partitore-di-tensione) regolabile.
Il trimmer è la versione piccola, da regolare con un cacciavite una volta sola.

Q: A che cosa serve l'ultima fascia, spesso dorata, di una resistenza?
- Indica la potenza
- Indica il verso di montaggio
+ Indica la tolleranza
= Oro vuol dire che il valore vero può scostarsi del 5%.

Q: Una resistenza ha un verso di montaggio?
+ No, funziona allo stesso modo in entrambi i versi
- Sì, la fascia dorata va verso il positivo
- Sì, ma solo sopra 1 kΩ
= Le resistenze non hanno polarità.

## Esercizi

E: Che valore ha una resistenza con le fasce marrone, nero, arancione, oro?
S: 1, 0, ×1000: 10 kΩ, con tolleranza del 5%.

E: Che colori ha una resistenza da 220 Ω al 5%?
S: Rosso, rosso, marrone, oro.

E: Un calcolo ti dà 138 Ω. Che valore E12 scegli per limitare la corrente di un LED?
S: 150 Ω. Per limitare una corrente si arrotonda verso l'alto, così la corrente reale è un po' più bassa di quella calcolata.

=== condensatori | Condensatori
Un condensatore immagazzina carica elettrica.
È una specie di minuscola batteria che si carica e si scarica in un attimo.
Lo trovi in ogni circuito, quasi sempre accanto all'alimentazione.

## Come è fatto

Due superfici conduttrici, le armature, separate da un isolante.
Applicando una tensione, le cariche si accumulano sulle armature e ci restano anche quando la tensione viene tolta.

La **capacità** dice quanta carica accumula per ogni volt.
Si misura in **farad** (F).

```
Q = C × V
```

Un farad è enorme.
I valori reali vanno dai picofarad ai millifarad.

## Come si comporta

Il comportamento di un condensatore si riassume in una frase: **si oppone ai cambiamenti di tensione**.

- In continua, una volta carico, non lascia passare corrente: è un circuito aperto.
- Di fronte a una variazione rapida lascia passare corrente: è quasi un cortocircuito.

Per questo blocca la continua e lascia passare l'alternata.
E per questo livella un'alimentazione: assorbe i picchi e riempie i buchi.

## I tipi principali

| Tipo | Valori tipici | Polarizzato | Uso |
| --- | --- | --- | --- |
| Ceramico | 1 pF – 10 µF | No | Disaccoppiamento, filtri, alta frequenza |
| Elettrolitico | 1 µF – 10 000 µF | Sì | Livellare l'alimentazione, riserva di energia |
| Tantalio | 0,1 µF – 100 µF | Sì | Come l'elettrolitico, ma più piccolo e stabile |
| A film | 1 nF – 10 µF | No | Audio, temporizzazioni precise |
| Supercondensatore | 0,1 F – 100 F | Sì | Tenere alimentato un circuito per secondi o minuti |

!!! warning "La polarità"
    Gli elettrolitici e i tantalio hanno un positivo e un negativo.
    Sull'elettrolitico la striscia indica il negativo, e il terminale più lungo è il positivo.
    Montato al contrario si gonfia e può scoppiare.

## Leggere il valore

Sugli elettrolitici il valore è scritto in chiaro: `100µF 16V`.
Sui ceramici c'è un codice di tre cifre in picofarad.

{{demo:capcode}}

`104` è il valore che incontrerai più spesso: 100 nF.

## La tensione massima

Ogni condensatore ha una tensione di lavoro massima.
Superarla lo distrugge.
Scegli sempre un valore con margine: per un circuito a 12 V, un condensatore da 25 V.

## Il condensatore di disaccoppiamento

È l'uso più importante, e il più trascurato.

Un circuito integrato assorbe corrente a scatti, migliaia di volte al secondo.
Ogni scatto fa calare per un istante la tensione di alimentazione, e quel calo disturba tutto il resto.

La soluzione è mettere un ceramico da 100 nF tra alimentazione e massa, il più vicino possibile a ogni integrato.
Fa da serbatoio locale e fornisce lui la corrente degli scatti.

Vicino all'ingresso dell'alimentazione si aggiunge un elettrolitico più grosso, da 10 a 470 µF, per le variazioni più lente.
Un circuito che si resetta senza motivo ha spesso bisogno proprio di questo.

## Serie e parallelo

Per i condensatori le formule sono invertite rispetto alle resistenze.

```
C parallelo = C1 + C2
1 / C serie = 1 / C1 + 1 / C2
```

In parallelo le capacità si sommano.

## L'energia immagazzinata

```
E = ½ × C × V²
```

Un condensatore da 1000 µF a 5 V contiene 12,5 mJ: abbastanza per tenere acceso un LED per una frazione di secondo.

Q: Che cosa fa un condensatore con la corrente continua, una volta carico?
- La lascia passare liberamente
+ La blocca
- La amplifica
= Carico, si comporta come un circuito aperto: lascia passare solo le variazioni.

Q: Che cosa rischi montando al contrario un condensatore elettrolitico?
+ Che si rovini o scoppi
- Niente: ha solo meno capacità
- Che il circuito vada più lento
= Gli elettrolitici hanno un verso: la striscia segna il terminale negativo.

## Esercizi

E: Che capacità indica il codice `223`? E `47`?
S: `223` è 22 seguito da tre zeri: 22 000 pF, cioè 22 nF. `47` senza terza cifra è 47 pF.

E: Hai due condensatori da 100 µF. Quanto valgono in parallelo e in serie?
S: In parallelo 200 µF, in serie 50 µF.

E: Perché si mette un condensatore da 100 nF vicino a ogni circuito integrato?
S: Fornisce localmente la corrente dei picchi di assorbimento, evitando che l'alimentazione cali per un istante e disturbi il resto del circuito.

=== induttori | Induttori
L'induttore è il terzo componente passivo, e il meno usato da chi comincia.
È un filo avvolto a bobina, spesso attorno a un nucleo di ferrite.
Si comporta come lo specchio del condensatore.

## Come funziona

Una corrente che scorre in un filo crea un campo magnetico.
Avvolgendo il filo, il campo di ogni spira si somma a quello delle altre.
L'induttore immagazzina energia in quel campo magnetico.

L'**induttanza** si indica con **L** e si misura in **henry** (H).
I valori tipici vanno dai microhenry ai millihenry.

## Si oppone ai cambiamenti di corrente

Il condensatore si oppone ai cambiamenti di tensione.
L'induttore si oppone ai cambiamenti di **corrente**.

- In continua, a regime, è un semplice filo: lascia passare tutto.
- Di fronte a una variazione rapida si oppone: è quasi un circuito aperto.

Lascia passare la continua e frena l'alternata, l'esatto contrario del condensatore.

```
V = L × (variazione di corrente / tempo)
```

La tensione ai suoi capi è tanto più alta quanto più velocemente provi a cambiare la corrente.

## Il colpo di ritorno

Questa formula ha una conseguenza pratica importantissima.

Se interrompi di colpo la corrente in un induttore, la variazione è rapidissima e la tensione ai suoi capi schizza a valori molto alti, anche centinaia di volt.
L'induttore "vuole" che la corrente continui a scorrere, e genera la tensione necessaria per riuscirci.

Motori, relè ed elettrovalvole sono tutti induttori.
Quando li spegni con un transistor, quel picco di tensione finisce sul transistor e lo distrugge.

La soluzione è il **diodo di ricircolo**: un diodo montato in parallelo al carico, al contrario rispetto all'alimentazione.
In funzionamento normale non conduce.
Allo spegnimento offre alla corrente una strada per continuare a girare ed esaurirsi senza danni.

Lo vedremo montato nel capitolo su [relè e carichi](@rele-e-carichi).

## Guardalo succedere

La demo mostra una bobina, per esempio quella di un relè, accesa e spenta da un transistor.
A sinistra l'interruttore è chiuso: la corrente non sale di colpo, ma con una curva che dipende dalla costante di tempo L / R.
A destra l'interruttore si apre.

{{demo:inductor}}

Senza diodo la corrente crolla in un istante, e la tensione sul transistor schizza molto sopra l'alimentazione.
Aggiungi il diodo di ricircolo: la corrente trova una strada per continuare a girare e si spegne con calma.
Più induttanza vuol dire più energia accumulata, e quindi un colpo più forte.

## Dove si usano

**Convertitori switching.** I regolatori efficienti accumulano energia in un induttore e la rilasciano migliaia di volte al secondo.
È l'uso più comune oggi.

**Filtri.** Un induttore in serie all'alimentazione blocca i disturbi ad alta frequenza.
Le perline di ferrite sui cavi fanno proprio questo.

**Trasformatori.** Due avvolgimenti sullo stesso nucleo trasferiscono energia da uno all'altro, cambiando la tensione in proporzione al numero di spire.
Funzionano solo in alternata.

**Antenne e radio.** Insieme a un condensatore, un induttore forma un circuito che risuona a una frequenza precisa.

## Serie e parallelo

Gli induttori si combinano come le resistenze.

```
L serie = L1 + L2
1 / L parallelo = 1 / L1 + 1 / L2
```

## L'energia immagazzinata

```
E = ½ × L × I²
```

## Il confronto

| | Condensatore | Induttore |
| --- | --- | --- |
| Immagazzina energia in | Campo elettrico | Campo magnetico |
| Si oppone ai cambiamenti di | Tensione | Corrente |
| In continua, a regime | Circuito aperto | Cortocircuito |
| Alle alte frequenze | Lascia passare | Blocca |

Q: A che cosa si oppone un induttore?
+ Ai cambiamenti di corrente
- Ai cambiamenti di tensione
- Alla corrente continua
= La corrente in un induttore non può cambiare di colpo. Il condensatore fa lo stesso con la tensione.

Q: Perché si mette un diodo in parallelo alla bobina di un relè?
- Per far scattare il relè più in fretta
- Per ridurre il consumo
+ Per dare una strada alla corrente quando il transistor si spegne
= Senza il diodo la tensione schizza in alto e rovina il transistor.

## Esercizi

E: Perché serve un diodo in parallelo alla bobina di un relè?
S: Quando la corrente viene interrotta, la bobina genera un picco di tensione molto alto. Il diodo dà alla corrente un percorso per esaurirsi e protegge il transistor che comanda il relè.

E: Un induttore ideale collegato a una tensione continua, dopo molto tempo, come si comporta?
S: Come un filo: la corrente non cambia più, quindi ai suoi capi non c'è tensione.

E: Quanto valgono due induttori da 10 mH in serie?
S: 20 mH, come per le resistenze.

=== circuiti-rc-e-filtri | Circuiti RC e filtri
Una resistenza e un condensatore insieme fanno una cosa nuova: introducono il tempo.
Un circuito RC non reagisce subito, e questo ritardo si usa per temporizzare e per filtrare.

## La carica

Collega un condensatore a una tensione attraverso una resistenza.
Il condensatore non si carica all'istante.
La resistenza limita la corrente, e la tensione sale lungo una curva che parte veloce e poi rallenta.

## La costante di tempo

La velocità della carica dipende da un solo numero, la **costante di tempo**.

```
τ = R × C
```

Con R in ohm e C in farad, τ è in secondi.
10 kΩ e 100 µF danno 1 secondo.

| Tempo trascorso | Carica raggiunta |
| --- | --- |
| 1 τ | 63% |
| 2 τ | 86% |
| 3 τ | 95% |
| 5 τ | 99% |

Dopo 5 τ il condensatore si considera carico.
La scarica segue la stessa curva al contrario: dopo 1 τ resta il 37%.

{{demo:rc}}

## A che cosa serve il ritardo

**Reset all'accensione.** Molti microcontrollori hanno un RC sul pin di reset: tiene il chip fermo per qualche millisecondo, finché l'alimentazione non è stabile.

**Antirimbalzo.** Un RC su un pulsante smorza i rimbalzi meccanici dei contatti.

**Da PWM a tensione.** Un RC trasforma un'onda quadra in una tensione quasi continua.
È il modo più semplice per ottenere un'uscita analogica da un pin digitale.

## Il filtro passa-basso

Guarda lo stesso circuito in un altro modo.
Resistenza in serie, condensatore verso massa, uscita presa sul condensatore.

Un segnale lento dà al condensatore tutto il tempo di caricarsi e scaricarsi: passa quasi intatto.
Un segnale veloce non gliene dà: il condensatore non riesce a seguirlo e l'uscita resta quasi ferma.

Il circuito lascia passare le frequenze basse e attenua quelle alte.

## La frequenza di taglio

Il confine tra "passa" e "non passa" è la **frequenza di taglio**.

```
fc = 1 / (2π × R × C)
```

A quella frequenza l'uscita vale circa il 70% dell'ingresso, cioè −3 dB.
Oltre, un filtro RC attenua di dieci volte ogni volta che la frequenza decuplica: 20 dB per decade.

{{demo:filter}}

## Il filtro passa-alto

Scambia i due componenti: condensatore in serie, resistenza verso massa.
Ora passano le frequenze alte e viene bloccata la continua.
La frequenza di taglio si calcola con la stessa formula.

Si usa per togliere la componente continua da un segnale, per esempio all'ingresso di un amplificatore audio.

## I decibel

I guadagni e le attenuazioni si esprimono in decibel, perché coprono molti ordini di grandezza.

```
dB = 20 × log10(Vout / Vin)
```

| Rapporto di tensione | Decibel |
| --- | --- |
| 1 | 0 dB |
| 0,707 | −3 dB |
| 0,5 | −6 dB |
| 0,1 | −20 dB |
| 0,01 | −40 dB |

## Un esempio pratico

Un sensore analogico dà una lettura che "balla" per colpa di disturbi ad alta frequenza.
Il segnale utile cambia lentamente, al massimo qualche volta al secondo.

Un passa-basso con 10 kΩ e 1 µF ha una frequenza di taglio di circa 16 Hz.
Il segnale utile passa, i disturbi a migliaia di hertz vengono tagliati.

Q: Con R = 10 kΩ e C = 100 µF, quanto vale la costante di tempo?
- 10 millisecondi
+ 1 secondo
- 100 secondi
= τ = R × C = 10 000 × 0,0001 = 1 s.

Q: Che cosa lascia passare un filtro passa-basso?
+ Le frequenze basse
- Le frequenze alte
- Solo la corrente continua
= Attenua quello che sta sopra la frequenza di taglio: toglie il rumore veloce e tiene il segnale lento.

## Esercizi

E: Calcola la costante di tempo di 47 kΩ e 10 µF. Dopo quanto il condensatore è carico?
S: τ = 47 000 × 0,00001 = 0,47 s. È carico al 99% dopo 5 τ, cioè circa 2,35 s.

E: Che frequenza di taglio ha un filtro con 1 kΩ e 100 nF?
S: fc = 1 / (2π × 1000 × 0,0000001) ≈ 1590 Hz.

E: Vuoi trasformare un PWM a 490 Hz in una tensione continua. La frequenza di taglio deve essere molto più alta o molto più bassa di 490 Hz?
S: Molto più bassa, almeno dieci volte: il filtro deve bloccare l'onda quadra e lasciar passare solo il suo valore medio. Il prezzo è che l'uscita reagisce più lentamente.
