# Meteo4 Mappa – app installabile per Android e iPhone

Web app installabile (PWA) che mostra su una mappa dell'Italia le stazioni della rete **Meteo4**, le webcam, i radar, il satellite e le allerte.

## Apertura
All'avvio l'app chiede la posizione. Se ti trovi in Italia, la mappa si apre sulla tua zona; altrimenti mostra tutta l'Italia. Il pulsante ◎ in alto ti riporta sulla tua posizione.

## Ricerca
La casella in alto cerca prima tra le stazioni Meteo4; dopo una breve pausa propone anche le località di tutto il mondo (📍), dal geocoding di Open-Meteo (città e paesi da GeoNames, veloce) e, se non trova nulla, da Photon con i dati OpenStreetMap (anche vie e luoghi). Scelta una località, la mappa la mette al centro con uno zoom adatto (città, regione o stato) e la segna con un segnaposto arancione pulsante con il nome, che si toglie con la ✕ o dopo 5 minuti.

## Logo
L'icona dell'app e il logo in basso a destra sulla mappa sono quelli dell'Associazione Estremi di Meteo4. Passando sopra al logo col mouse compare il nome, toccandolo si apre il sito Meteo4.

## Menu a sinistra
Ogni voce ha la sua etichetta e si clicca direttamente. Sul computer ☰ riduce il menu alle sole icone. Sul telefono il menu è a scomparsa: parte chiuso, si apre con ☰ in alto a sinistra e si chiude toccando la mappa.

- ⦿ **Dati sulla mappa**: mostra o nasconde i cerchietti delle stazioni. Spenti, la mappa resta pulita, utile per guardare radar, satellite o vento interpolato.
- 🌬 **Vento interpolato**: disegna una mappa continua del vento ricavata dalle stazioni attive, come le mappe MeteoNetwork. Il colore indica la velocità stimata, con la scala da 1 a 100 km/h nella legenda; le frecce su una griglia regolare indicano la direzione verso cui soffia. La stima è una media pesata sull'inverso del quadrato della distanza, con raggio di 60 km. Sotto 1 km/h e a più di 30 km dalla stazione più vicina la mappa resta trasparente. Funziona anche in "Dati per data" con il vento medio dei giorni archiviati.
- 〰 **Flusso del vento**: anima il vento interpolato con migliaia di linee che scorrono nella direzione del vento, come su Windy. Sono più veloci dove il vento è più forte. Si può usare da solo o insieme ai colori del vento interpolato; quando è attivo, le frecce fisse lasciano il posto alle linee. Si ferma mentre si sposta la mappa e quando l'app non è in primo piano, per non consumare batteria.
- 🛡 **Controllo qualità**: se attivo, i dati sospetti non vengono mostrati e non entrano nel vento interpolato. Nella scheda della stazione un riquadro arancione spiega il motivo. Le verifiche sono:
  - **valori impossibili o incoerenti**: temperatura fuori scala, umidità sotto l'1% o sopra il 100%, dew point più alto della temperatura, raffica minore del vento medio, minima o massima di oggi incoerenti con la temperatura attuale, pressione fuori dall'intervallo 950–1060 hPa;
  - **confronto con le stazioni vicine**: temperatura oltre 10 °C fuori dall'intervallo delle stazioni entro 25 km, senza correzione per la quota perché di notte le inversioni termiche la renderebbero sbagliata; doline e conche fredde note (Campoluzzo, Marcesina, Cansiglio…) non vengono confrontate perché i loro valori estremi sono reali. Pressione diversa oltre 8 hPa dalla mediana delle stazioni entro 60 km;
  - **sensori guasti**: temperatura e umidità entrambe a 0, temperatura di −17,8 °C (cioè 0 °F, il valore di default di alcune console), temperatura, minima e massima identiche da inizio giornata;
  - **sensori bloccati**, rilevati dal proxy confrontando i dati ogni ora: direzione del vento sempre uguale da 48 ore, anemometro a zero da 48 ore, velocità del vento identica da 24 ore, temperatura identica da 12 ore, umidità identica da 24 ore (escluso il 100%, normale con la nebbia);
  - **dati vecchi**, non aggiornati da oltre 3 ore.

  La pioggia non viene controllata, perché i temporali danno valori molto diversi anche tra stazioni vicine. Il controllo dei sensori bloccati diventa efficace dopo 12–48 ore di osservazione.
- ⚡ ***Eventi meteorologici nel Veronese***: segna con puntini rossi i luoghi degli eventi meteorologici raccontati nel libro «Eventi meteorologici nel Veronese» di Paolo Donà, 400 eventi dall'epoca romana a oggi. Il puntino è più grande dove gli eventi sono di più. Toccandolo si apre l'elenco degli eventi di quel luogo in ordine cronologico, con la descrizione come scritta nel libro e la fonte. I dati sono nel file `eventi.json`, ricavato dall'ebook: i luoghi citati sono riconosciuti nel testo e posizionati sul centro del comune o della frazione; gli eventi senza un luogo preciso sono messi su Verona. Restano fuori i 12 eventi avvenuti solo fuori dal Veronese. Le 43 foto del libro (cartella `eventi-img/`, ridotte a 800 px) compaiono dentro la descrizione dell'evento, nel punto in cui il libro le mette; gli eventi con foto hanno 📷 nel titolo. Nel pannello degli eventi si può scegliere un anno (con le frecce ◀ ▶ si passa all'anno precedente o successivo che ha eventi) ed eventualmente mese e giorno: sulla mappa restano solo i puntini degli eventi di quella data.
- 〰 **Isolinee**: isoterme (temperatura, ogni 2 °C, ogni 1 °C da vicino, lo zero in blu), isoiete (pioggia di oggi: 1, 2, 5, 10, 20… mm), isobare (ogni 1 hPa, più spesse ogni 4) e isallobare (variazione della pressione in 3 ore: blu in aumento, rosso tratteggiato in calo). Sono calcolate dalle stazioni in vista con interpolazione a distanza inversa e tracciate con l'algoritmo marching squares; non vengono disegnate lontano dalle stazioni. Con il controllo qualità attivo i dati sospetti sono esclusi; nei «Dati per data» ci sono isoterme e isoiete del giorno scelto. Per le isallobare il proxy tiene le pressioni delle ultime 5 ore (route `/ptend`), raccolte quando l'app viene usata: dopo un periodo senza utenti servono circa 3 ore prima che ricompaiano.
- ⚡ **Fulmini in tempo reale**: Lightning Imager del satellite Meteosat Terza Generazione (EUMETSAT, livello `mtg_fd:li_afa`), tutta l'Europa, ogni 5 minuti con circa 10 minuti di ritardo; ultimi 5 minuti oppure ultima mezz'ora con i fulmini più vecchi più chiari. Per le Americhe si aggiunge il GLM del satellite GOES-East (NOAA), servito da SSEC RealEarth (`glmgroupdensity`, un'immagine al minuto, credito obbligatorio «Source: SSEC RealEarth, UW-Madison»). Asia e Oceania non hanno un servizio gratuito.
- 🌧 **Pioggia dal 1° gennaio** (scheda della stazione): somma dei dati giornalieri della stazione nel database Meteo4 (route `/ytd` del proxy, che legge Month.php mese per mese) più la pioggia di oggi in tempo reale, confrontata con la media dello stesso periodo e con la media annua. La media viene prima di tutto dall'archivio della stazione stessa (anni completi, almeno 335 giorni con dato e totale tra 300 e 4000 mm, al massimo gli ultimi 20, basta un anno completo, sotto i 3 anni la scheda avvisa che è poco rappresentativa; calcolata dal telefono con la route `/stats` e tenuta 30 giorni); solo se la stazione non ha abbastanza anni si usa la rianalisi (`/ytd?...&norm=1`). La media viene dalla rianalisi europea CERRA tramite Open-Meteo (griglia di circa 5 km, ERA5 come riserva, cache di 30 giorni; si usano le coordinate esatte e la quota della stazione, così Open-Meteo sceglie la cella di quota simile e non quella su un crinale vicino), quindi è una stima per la zona e non il clima della stazione. Se nel database mancano più di 3 giorni, la scheda lo segnala.
- 🌧⚡ **Pioggia e temporali nella scheda**: se la stazione ha intensità di pioggia (RAINR) maggiore di zero, la scheda mostra «Pioggia in corso» con gocce leggere che scendono. L'app controlla anche i fulmini del satellite MTG (EUMETSAT) in un riquadro di circa 55 km attorno alla stazione negli ultimi 20 minuti: se ce ne sono entro 15 km in cima alla scheda compare un cielo da temporale (nuvole scure che scorrono e saette a zig-zag che cadono a caso, ogni 2,5-6,5 secondi, insieme a un lampo sulla scheda) e, se non piove, scrive «Temporale in avvicinamento» quando la distanza media dei fulmini diminuisce di almeno 2 km tra i primi e gli ultimi 10 minuti, altrimenti «Temporale nei pressi della stazione». Con l'impostazione di sistema «riduci movimento» gli effetti sono spenti e restano solo le scritte.
- ⛰ **Vento e terreno (DTM)**: da zoom 7 l'interpolazione del vento (colori, frecce e flusso) usa il modello del terreno «Terrain Tiles» (AWS Open Data, formato terrarium). Ogni stazione pesa di meno se la sua quota è diversa da quella del punto (scala 300 m) e molto di meno se tra il punto e la stazione c'è un crinale più alto di 120 m rispetto alle due estremità (valli separate); infine la direzione viene in parte riallineata alle curve di livello, togliendo fino all'85% della componente che risale i pendii ripidi, così il flusso segue le valli. Sotto zoom 7 o senza tessere del terreno resta l'interpolazione semplice.
- ❄🧊 **Neve, nevischio e grandine nella scheda**: il tipo di precipitazione si decide così. Prima il METAR (SN neve, SG, PL, RASN/SNRA nevischio, GR/GS grandine, con - debole e + forte). Poi c'è precipitazione se la stazione ha intensità di pioggia, o se il radar della Protezione Civile nel punto (route `/radpt` del proxy, GetFeatureInfo su VMI e SRI) dà almeno 15 dBZ o 0,2 mm/h: serve perché i pluviometri non riscaldati misurano poco la neve. Neve se il bulbo umido è ≤ 0,5 °C (dalla stazione o calcolato con la formula di Stull) oppure T < 1 °C con dew point ≤ 0 °C; nevischio se il bulbo umido è ≤ 1,5 °C; altrimenti pioggia. Intensità della neve dalla riflettività (sotto 20 dBZ debole, 20-30 moderata, oltre 30 forte), della pioggia dai mm/h (sotto 2 debole, 2-10 moderata, oltre 10 forte). Grandinata (probabile) con almeno 55 dBZ e T ≥ 4 °C insieme ad almeno una tra 60 dBZ, fulmini entro 15 km o pioggia ≥ 30 mm/h. Effetti: gocce, fiocchi, misto, chicchi che rimbalzano.
- 🇬🇧 **Inglese**: la bandiera in alto passa l'app in inglese (e quella italiana torna indietro); la scelta resta salvata. Le traduzioni sono nel file `i18n-en.js`, caricato solo in inglese, che traduce i testi man mano che compaiono. Restano in italiano i nomi delle stazioni, dei bollettini regionali e il testo del libro degli eventi.
- 🌐 **Altre reti meteo** (menu a sinistra): stazioni di reti ufficiali con dati gratuiti in tempo reale, come quadratini con il bordo del colore della rete e il valore del parametro scelto: aeroporti METAR di tutto il mondo (NOAA Aviation Weather Center, richieste per tessere di 10° e da zoom 4), MeteoSvizzera SwissMetNet (VQHA80.csv, «Source: MeteoSwiss») e GeoSphere Austria TAWES (API dataset hub, CC BY 4.0). Route `/net` del proxy, cache di 10 minuti. Toccando un quadratino si vedono i valori (per i METAR anche il messaggio originale). Non entrano in isolinee, controllo qualità e statistiche.
- 🎨 **Nowcasting Italia, senza modelli numerici — SPERIMENTALE** (etichetta arancione nel menu, nella barra, nella legenda e nella scheda) (un tocco su «Nowcasting» accende la mappa e la barra in basso con ▶ e cursore da 1 a 24 ore; un altro tocco la spegne; fuori dall'Italia non si mostra nulla). Solo osservazioni: radar RainViewer (colore → dBZ con la tabella ufficiale, poi mm/h con Marshall-Palmer) spostato con il moto dell'ultima ora o con il vento a 700 hPa; satellite EUMETSAT (maschera nuvolosa MSG e RDT); pressione al suolo e tendenza in 3 ore dalle stazioni Meteo4 (archivio breve del proxy, come per le isallobare) e dai METAR italiani e di confine (`/metarh`, storia QNH di 4 ore); radiosondaggi ufficiali dell'Università del Wyoming (`/raob`, 13 stazioni italiane e vicine, ultimo lancio e quello di 12 o 24 ore prima) per altezza e variazione dei 500 hPa (saccature e promontori), vento a 700 hPa, indice K, gradiente 850–500 e zero termico; profilo dalle stazioni Meteo4. Regole: vita delle precipitazioni più lunga con saccatura o pressione in calo e più corta con il promontorio; fattore orografico (sbarramento su Prealpi, Alpi e Liguria con flusso da sud, föhn sottovento con flusso da nord, versante adriatico o tirrenico dell'Appennino con flusso da est o da ovest); rovesci e temporali con indice K alto nelle ore calde sui rilievi; nebbia persistente in pianura con alta pressione, aria calma e inverno; note su bora, föhn, Venturi (Stretto di Messina, Bocche di Bonifacio) e brezze catabatiche. Precipitazione accumulata in mm (0,2–200), nebbia tratteggiata, neve a puntini, temporali con ⚡. Oltre 6 ore l'affidabilità è bassa (lo dicono barra e scheda). Nella scheda di ogni stazione: 24 ore con quadro sinottico, note sul vento e simbolo con motivo per le ore 1, 2, 3, 6…24.
- 🧪 **Controllo qualità del vento**: esclusa la stazione con vento molto più forte di tutte le vicine (entro 30 km, dislivello < 400 m) o con direzione opposta a un vento ben organizzato attorno. Per i campi calcolati (flusso e vento interpolato, isolinee, nowcasting) il controllo qualità vale sempre, anche con la voce spenta.
- 🔮 **Nowcasting** (Previsioni e modelli, e pulsante «🔮 Nowcasting» in ogni scheda di stazione, anche delle altre reti): previsione per tra 1, 2 e 3 ore con simboli su una griglia che si infittisce ingrandendo la mappa (circa 80 pixel per casella, passi da 4° a 0,0125°). Ingredienti: radar RainViewer estrapolato con il moto medio delle eco dell'ultima ora (confronto a blocchi su un mosaico a zoom 6); satellite EUMETSAT (maschera nuvolosa MSG `msg_fes:clm` e temporali in crescita `msg_fes:rdt`); stazioni vicine (nebbia: umidità ≥ 97%, dew point a ≤ 1 °C, vento ≤ 8 km/h o FG nel METAR; precipitazioni in corso); modello Open-Meteo (nuvolosità, probabilità e quantità di pioggia, CAPE, visibilità, codice del tempo, vento) per molti punti in una richiesta. Il peso del satellite cala da 65% (1 ora) a 20% (3 ore) a favore del modello. Simboli: sereno, poco nuvoloso, parzialmente nuvoloso, nuvoloso, rasserenamenti, nubi in aumento, nebbia, possibile nebbia, nebbia in dissolvimento, pioggia o neve possibile/probabile, fine della pioggia, temporali possibili/probabili; il tooltip dice perché.
- ⚡ **Allerte MeteoAlarm più veloci**: i Paesi si caricano in parallelo e la mappa si ridisegna man mano (un Paese che non risponde non blocca gli altri e viene indicato); le sagome delle zone arrivano da GeoSphere a gruppi di 80, 4 richieste alla volta, e restano nella cache del browser (`ma-shapes-v1`), quindi dalla seconda volta compaiono subito.
- 🕒 **Rivedi oggi** (pulsante in «Dati per data» e nel pannello Radar): la barra dell'orario a passi di 5 minuti con «Anima» funziona anche per la giornata in corso, senza lasciare il tempo reale per le stazioni: radar (Protezione Civile, DWD, Stati Uniti), satellite e fulmini all'ora scelta; parte da 3 ore fa e arriva all'ultima immagine. ✕ chiude la barra.
- 🌧 **Stazioni con precipitazioni in corso** (casella nel pannello «Valore nei cerchietti» e in «Altre reti meteo»): un'icona sopra ogni stazione dove adesso piove, nevica, cade nevischio o grandine, per le stazioni Meteo4 e per le altre reti accese (METAR, MeteoSvizzera, GeoSphere Austria). Fonti: codici del METAR, intensità di pioggia del pluviometro (con umidità almeno 65% o eco radar, per scartare irrigazioni e gocciolamenti), eco radar RainViewer nel punto (3×3 pixel a zoom 7) solo con aria quasi satura (umidità ≥ 85%, o bulbo umido ≤ 1 °C con umidità ≥ 70%) per escludere la virga. Il tipo viene da `precipKind` (come nella scheda). Bordo tratteggiato: solo radar (probabile). Si aggiorna ogni 3 minuti e spostando la mappa.
- 🎞 **Animazione radar senza lampeggio**: tutti i fotogrammi si caricano prima (invisibili) e si passa a un fotogramma solo quando è caricato del tutto; finché il successivo non è pronto resta quello attuale.
- 🛰 **Satellite mondiale**: nel pannello Satellite, «Mondo – infrarosso» e «Mondo – vapore acqueo» sono il mosaico NOAA GMGSI di tutti i satelliti geostazionari (GOES, Himawari, Meteosat), dal WMS di nowCOAST (`observations/satellite`, layer `global_longwave_imagery_mosaic` e `global_water_vapor_imagery_mosaic`), aggiornato ogni ora tra 70° N e 70° S. Accendendo i cicloni tropicali con il satellite spento si accende da solo l'infrarosso mondiale (e si spegne con loro); c'è anche la casella «Satellite infrarosso mondiale sotto i cicloni».
- 📈 **Profilo verticale** (pulsante nella scheda di una stazione e nel segnaposto di ricerca): pseudo-radiosondaggio con le stazioni Meteo4 entro 10–40 km a quote diverse (una sola per isobara: si parte dalla stazione scelta e, salendo e scendendo, per ogni livello di pressione del diagramma si prende la stazione con la pressione più vicina, il più possibile sulla stessa verticale nord-sud: lo scostamento est-ovest pesa molto più della distanza), come diagramma Skew-T log-P (isobare orizzontali in scala logaritmica con 1000 hPa in basso, isoterme a 45°, adiabatiche secche, adiabatiche umide pseudo-adiabatiche, rapporto di mescolanza tratteggiato in g/kg, barbe del vento del modello in nodi a destra, quote del modello per ogni isobara; fino a 700, 500, 200 o 100 hPa) o come grafico temperatura–quota. La pressione di ogni stazione si ricava da quella al livello del mare (mediana delle stazioni sotto 800 m se manca). Punti: le singole stazioni; linee: le mediane per fasce di 100 m. Sotto: gradiente termico (regressione), zero termico, inversioni ed elenco delle stazioni. Tratteggio: profilo del modello per l'ora attuale ai livelli di pressione da Open-Meteo. Escluse le stazioni con dati di oltre 90 minuti o scartate dal controllo qualità.
- 📊 **Statistiche** (menu a sinistra): per la stazione aperta sulla mappa o cercata nel pannello (se non ce n'è una, il pannello chiede di sceglierla). Periodo: mese in corso di base, oppure giorno, decade, mese, anno o da sempre (tutti gli anni presenti nell'archivio della stazione). Parametri: temperatura minima, media e massima, umidità minima e massima, pressione minima e massima, dew point minimo e massimo, pioggia, neve e vento (medio, massimo e raffica, in km/h), con medie, estremi e loro date, giorni di pioggia, di gelo, estivi, caldi e notti tropicali; tabella per giorno, mese o anno e grafico di temperature e pioggia. I pulsanti «PDF» e «CSV» esportano il report: PDF con jsPDF (caricato da cdnjs solo quando serve), CSV con il punto e virgola, che si apre direttamente in Excel. I dati vengono dalla route `/stats` del proxy, che legge Month.php (cache di 30 giorni per i mesi passati). Le colonne di pioggia, neve e vento si riconoscono dall'intestazione della tabella, perché Meteo4 ha aggiunto le colonne del vento prima di pioggia e neve.
  - **Confronto**: due stazioni sullo stesso periodo, calcolato solo sui giorni con dati in entrambe; tabella con valori e differenze, grafico di temperatura media e pioggia e tabella per giorno, mese o anno. Esportabile in PDF e CSV.
  - **Classifiche**: tutte le stazioni Meteo4 ordinate per pioggia totale, mese più piovoso, temperatura massima più alta o più bassa, minima più bassa o più alta, temperatura media (e raffica massima per un giorno). Periodo: dal 1° gennaio (di base), un anno, un mese, da sempre (anno più piovoso o più caldo di ogni stazione, dal 1985) o un giorno dell'archivio dell'app. Filtro per regione, ordine invertibile, stazioni con mesi mancanti escluse dai totali se non richieste. Il primo è evidenziato e ogni nome porta alla stazione sulla mappa. I dati vengono dai riepiloghi annuali Anno.php di Meteo4, salvati nel KV del proxy (`rk:ANNO`, route `/rk`): gli anni passati sono stati caricati una volta, l'anno in corso si aggiorna da solo (route `/rkstep`, 25 stazioni per volta, ogni stazione al massimo ogni 6 ore, quando qualcuno apre la classifica). Controllo qualità: valori fuori scala, estremi isolati lontanissimi dalla media del mese, valori molto diversi dalle stazioni vicine (entro 40 km e 250 m di quota) e mesi con più di 600 mm che nessun vicino conferma sono esclusi.
- 🌍 **Radar esteri** (pannello Radar, gruppo «Estero»): Germania (DWD, `Niederschlagsradar` su maps.dwd.de), Stati Uniti (NOAA MRMS, `conus_bref_qcd` su opengeo.ncep.noaa.gov) e Canada (ECCC GeoMet, `RADAR_1KM_RRAI`). Servizi ufficiali e gratuiti; gli istanti dell'ultima ora sono letti dalla GetCapabilities e si possono animare. Se la mappa è altrove, si sposta sul paese scelto.
- 🌧 **Radar Windy**: nel pannello Radar il pulsante «Apri il radar Windy» apre in una finestra a parte il widget ufficiale di windy.com (`embed.windy.com`, livello radar), centrato sulla zona della mappa. Non è sovrapponibile alla mappa: l'API di Windy non offre radar e fulmini. Le condizioni di Windy chiedono che il logo resti visibile e che la mappa non venga modificata. Sotto c'è il pulsante «Apri il radar Meteologix», un semplice collegamento a meteologix.com/it/radar: le condizioni di Kachelmann/Meteologix non permettono di mostrare le loro immagini in altri siti.
- 💧 **Pioggia di oggi**: aggiunge sotto ogni stazione un'etichetta con i millimetri caduti da mezzanotte, blu se ha piovuto. Nella scheda della stazione la pioggia di oggi è sempre in evidenza in alto, con l'intensità se sta piovendo.
- 🌡 **Stazioni**: un cerchietto colorato per ogni stazione, con il valore scelto. Puoi scegliere tra temperatura, dew point, umidità, vento, raffica, pioggia, intensità della pioggia, pressione, minima, massima e bulbo umido. Le stazioni non attive sono grigie.
- ↖ **Quando mostrare i dati**: al passaggio del mouse oppure solo con un clic.
- 📷 **Webcam**: un tocco passa alla modalità webcam e nasconde i cerchietti delle stazioni; un altro tocco torna alle stazioni.
  - Sono mostrate solo le webcam che rispondono con una foto senza chiedere credenziali. Su 132 webcam Meteo4, nella prova di dicembre 2026 ne funzionavano 112.
  - Toccando l'icona si apre la foto grande con il nome della località; toccando la foto si apre l'originale.
  - Le icone viola sono webcam Windy. Compaiono solo dopo aver configurato la chiave Windy (vedi sotto).
  - Le icone arancioni sono le webcam dell'**Open Data Hub** (NOI Techpark, Bolzano): circa 1.500 webcam di Alto Adige, Dolomiti, Cadore e autostrada A22, metadati con licenza CC0. Il proxy ne tiene un elenco compatto (route `/odhcam`, cache 12 ore); le foto vengono caricate direttamente dai siti dei titolari, in https. Compaiono da zoom 7.
- 🌍 **Webcam nel mondo** (menu a sinistra): accende le webcam Windy di tutto il mondo sopra la mappa normale, senza nascondere le stazioni. L'area visibile viene divisa in riquadri allineati a una griglia (al massimo 8 richieste, dalla zona centrale), così il proxy le riusa dalla cache; ogni 9 minuti le foto si ricaricano perché i link del piano gratuito Windy scadono dopo 10 minuti. Nella modalità Webcam restano visibili come prima.
- ◎ **Radar**:
  - ARPAV, mosaico del Veneto (radar di Teolo e Concordia Sagittaria, ogni 10 minuti, con animazione);
  - Protezione Civile, riflettività e intensità di pioggia (tutta Italia);
  - RainViewer (Europa).
  - **Micro radar ARPAV di Valeggio sul Mincio e Monte Rite.** ARPAV li pubblica come immagini già disegnate, quindi si aprono in un riquadro con l'animazione invece che sopra la mappa.
- 🛰 **Satellite**: Meteosat di terza generazione (MTG) da EUMETSAT, aggiornato ogni 10 minuti. Puoi scegliere tra GeoColour (colori reali di giorno, infrarosso di notte), infrarosso e visibile.
- 🗺 **Confini comunali**: compaiono da zoom 9 in su. Vengono caricati solo per le regioni visibili (dati ISTAT tramite openpolis). Il nome del comune al centro della mappa appare nella sezione Bollettini.
- 📄 **Bollettini e allerte**: tutti i link sono visibili subito, senza aprire sottomenu. Questa sezione si aggiorna in base alla zona che stai guardando sulla mappa.
  - link al sito ufficiale di Meteo4;
  - bollettino meteo del servizio regionale (ARPA) della regione al centro della mappa;
  - bollettino di criticità della Protezione Civile, con il livello della zona di allerta al centro della mappa e delle altre zone visibili;
  - se nella zona visibile c'è un'allerta gialla, arancione o rossa, compare un **triangolo lampeggiante** del colore dell'allerta, sia accanto al link sia sull'icona del menu.

## Stazioni: qualità, previsione e storico
- In basso trovi quante stazioni sono attive sul totale della rete, per esempio "445 attive su 685 stazioni".
- ★ Una stellina gialla in alto a destra del cerchietto segnala le stazioni di qualità: Davis Vantage Pro 2 (in tutte le varianti di scrittura) e stazioni della rete ARPAV.
- Toccando una stazione:
  - **📅 Previsione 7 giorni** mostra cielo, massima e minima, pioggia con la probabilità, vento e raffica per il punto della stazione, più il link alla pagina meteoblue dello stesso punto;
  - **🗂 Storico dati** apre il database Meteo4 della stazione sul mese corrente, dove puoi scegliere qualsiasi mese e anno.

### Previsioni meteoblue (facoltativo)
Senza configurare nulla la previsione arriva da Open-Meteo (gratuito, senza chiave). Per usare i dati meteoblue:
1. registrati su meteoblue e attiva la "Free Weather API" (uso non commerciale);
2. copia la chiave;
3. in Cloudflare apri il Worker meteo4-proxy → Settings → Variables and Secrets → Add → tipo Secret, nome `MB_KEY`, valore la chiave → Deploy.

Da quel momento la tabella indica "Previsione meteoblue". Se meteoblue non risponde, l'app torna da sola a Open-Meteo.

## Dati di un giorno (menu "Dati per data")
Scegli una data nel calendario e premi **Mostra**: i cerchietti riportano il valore scelto per quel giorno, tra minima, media o massima di temperatura, umidità minima o massima, pioggia, vento medio e raffica massima. Toccando una stazione vedi il riepilogo completo del giorno. Con **Torna al tempo reale** si ritorna ai dati in diretta.
- **Ieri e i giorni già archiviati**: tutte le stazioni con tutti i valori, vento compreso. Il proxy salva ogni giorno in un archivio (Cloudflare KV `ARCHIVE`, namespace `meteo4-archivio`), quindi questi giorni aumentano col tempo.
- **Date precedenti**: minime, medie, massime e pioggia vengono dal database storico Meteo4 e si caricano per le stazioni in vista (zoom 8 o più). Il database storico di Meteo4 non contiene il vento.
- **Barra dell'orario**: con una data scelta compare in alto una barra con l'ora del giorno a passi di 5 minuti (◀ ▶, cursore e «Anima», un passo ogni 1,6 secondi). Radar, satellite e fulmini accesi si spostano all'ora scelta dove esiste un archivio:
  - radar Protezione Civile (VMI e SRI): ultimi 14 giorni, dal servizio WMS del Dipartimento con il parametro `time`;
  - radar DWD (Germania): ultimi 3-4 giorni;
  - radar Stati Uniti: mosaico NEXRAD dal 2011, archivio dell'Iowa Environmental Mesonet (Iowa State University, tessere `ridge::USCOMP-N0Q-AAAAMMGGHHMM`);
  - satellite Meteosat terza generazione (EUMETSAT): da settembre 2024, ogni 10 minuti;
  - fulmini MTG (EUMETSAT, Europa e Africa): da fine maggio 2025, ogni 5 minuti; il GLM delle Americhe è solo in tempo reale.
  ARPAV, Radarmeteo, RainViewer e il radar canadese non hanno archivio pubblico: in modalità data la barra lo segnala. I valori delle stazioni restano quelli giornalieri, perché l'archivio Meteo4 non ha i dati orari.

### Salvataggio notturno automatico (consigliato)
L'archivio si riempie già quando qualcuno apre l'app. Per essere sicuri che nessun giorno vada perso:
1. in Cloudflare apri il Worker meteo4-proxy, poi Settings → Trigger events → Cron triggers → Add;
2. scegli "Cron expression" e scrivi `30 1,5 * * *`, cioè ogni notte alle 02:30 e alle 06:30 ora italiana;
3. premi Add.

## Prestazioni
Le stazioni sono disegnate su un unico canvas invece che come centinaia di elementi separati, quindi spostamenti e zoom sono fluidi anche sul telefono. All'avvio i dati dell'ultima visita compaiono subito, poi vengono aggiornati. Radar, satellite e allerte si caricano dopo la mappa.

## Il proxy (Cloudflare Worker, gratuito)
È già attivo su `https://meteo4-proxy.paolo-pao71.workers.dev/`. Il codice è nel file `proxy/worker.js` e offre questi indirizzi:

| Indirizzo | A cosa serve |
|---|---|
| `/` | dati della rete Meteo4 (copia in cache per 2 minuti) |
| `/camok?u=…` | verifica che una webcam risponda con un'immagine (risultato in cache per 30 minuti) |
| `/cam?u=…` | inoltra la foto delle webcam che non hanno https |
| `/dpc` | codice dell'ultimo bollettino di criticità della Protezione Civile |
| `/windy?…` | webcam Windy nell'area visibile (serve la chiave) |

## Webcam Windy (facoltativo, gratuito)
Windy raccoglie decine di migliaia di webcam in tutto il mondo. Per mostrarle serve una chiave gratuita:
1. Registrati su https://api.windy.com e crea una chiave per le **Webcams API** (piano gratuito).
2. Nella dashboard di Cloudflare apri **meteo4-proxy → Settings → Variables and Secrets → Add**. Tipo: *Secret*, nome `WINDY_KEY`, valore la chiave. Salva.

Il piano gratuito di Windy ha due limiti: le immagini sono in bassa risoluzione e il loro link scade dopo 10 minuti (l'app le richiede di nuovo quando muovi la mappa). Inoltre va citato Windy, e l'app lo fa nel riquadro della foto.

## Pubblicare l'app gratis (GitHub Pages)
1. Crea un repository pubblico su https://github.com, per esempio `meteo4-mappa`.
2. Carica tutti i file di questa cartella: `index.html`, `manifest.webmanifest`, `sw.js` e la cartella `icons/`.
3. Vai su **Settings → Pages → Branch: main / root → Save**.
4. Dopo circa un minuto l'app è online su `https://tuonome.github.io/meteo4-mappa/`.

## Installarla sul telefono
- **Android (Chrome):** "Installa app" oppure ⋮ → **Aggiungi a schermata Home**.
- **iPhone (Safari):** **Condividi** → **Aggiungi alla schermata Home**.

## Fonti dei dati
- Stazioni e webcam: Meteo4 (Associazione Estremi di Meteo4) e i titolari delle stazioni.
- Radar: ARPAV, Radar-DPC Protezione Civile (CC BY-SA), RainViewer.
- Satellite: EUMETSAT EUMETView.
- Allerte: bollettino di criticità del Dipartimento della Protezione Civile, archivio pubblico su GitHub.
- Regione al centro della mappa: OpenStreetMap Nominatim.
- Confini comunali: ISTAT tramite openpolis/geojson-italy.
- Radar Radarmeteo: immagine delle precipitazioni pubblicata da Meteo4 (`stazioni/rete/MappaLeaflet/scala_colori2.php`), passata dal proxy (`/radarmeteo`). L'app rende trasparenti lo sfondo nero, i confini e i loghi, quindi restano solo i colori della pioggia. Il file non riporta l'ora, perciò il proxy annota quando l'immagine cambia.
- Previsioni: Open-Meteo (CC BY 4.0) oppure meteoblue.
- Storico: database Meteo4 e pagina "Dati di ieri" di Meteo4, archiviata ogni giorno dal proxy.

Prima di diffondere l'app pubblicamente è buona norma chiedere il consenso a Meteo4.

## Aeroporti (METAR) per zona
Con "Aeroporti (METAR)" attivo compare un menu con la zona: Europa e Mediterraneo, Nord e Centro America, Sud America, Africa, Asia e Medio Oriente, Oceania o tutto il mondo. Si scaricano solo le tessere di 10° della zona scelta, prima quelle vicine al centro della mappa, e ognuna compare appena arriva. La scelta resta salvata sul dispositivo.

## Mappe meteoblue
Voce di menu "Mappe meteoblue": "Mappe temperatura meteoblue" (classi di 2 °C) o "Tipologia di precipitazione meteoblue", con "meteoblue" che rimanda a meteoblue.com (dati meteoblue) sul Nord Italia. Le immagini passano dal proxy (`/mtaa`): i metadati si rileggono ogni 5 minuti e immagine e file "hover" (8-12 MB) si riscaricano solo quando cambia `updated_at_utc`. Toccando la mappa si legge il valore nel punto; la legenda prende i colori dall'immagine. Trasparenza regolabile.

## Controllo qualità
Oltre ai limiti fissi, umidità e dew point sono confrontati con le stazioni entro 25 km; con il controllo attivo i valori esclusi spariscono dalla mappa e nella scheda compaiono come "escluso (QC)".

## Temporale nella scheda (video)
Quando ci sono fulmini vicini alla stazione, in cima alla scheda parte un video in loop: di notte (sole sotto -4°, calcolato per la posizione della stazione) `img/temporale-notte.mp4` con i lampi nel cumulonembo, di giorno `img/temporale-giorno.mp4` con il cumulonembo e lo scroscio. Video senza audio, 640 px, H.264 (150 KB e 12 KB). Con "riduci animazioni" del sistema resta l'immagine ferma. Il service worker non mette in cache i video (il browser li chiede a pezzi).

## Temporale e precipitazione dal METAR
Nelle schede degli aeroporti il METAR (se di meno di 90 minuti) comanda: TS, TSRA, +TSRA… danno "⚡ Temporale segnalato alle hh:mm (METAR)", VCTS "⚡ Temporale nelle vicinanze segnalato alle hh:mm (METAR)", con il video del temporale, anche se radar e fulmini non vedono nulla; se poi i fulmini MTG lo confermano compare la scritta dei fulmini con la distanza. Anche il tipo di precipitazione è quello del METAR (RA/DZ pioggia, FZRA/FZDZ pioggia che gela, SN neve, RASN/PL nevischio, GR/GS grandine), senza ricalcolarlo da temperatura e radar.

## Fronti e isobare
Voce di menu "Fronti e isobare":
- Isobare ECMWF sulla mappa: livello `msl_public` del servizio WMS pubblico ecCharts (token `public`, CC BY 4.0), stile con alte e basse pressioni, ogni 6 ore fino a +144 h e ogni 12 ore fino a +240 h della corsa delle 00/12 UTC (si considera disponibile 8 ore dopo).
- Carta dei fronti del Deutscher Wetterdienst in una finestra a parte: analisi al suolo più recente (`bwk_bodendruck_na_ana.png`, circa 4,7 MB) e previsioni TKB a +36/+60/+84/+108 h della corsa delle 00 UTC (`ico_tkboden_na_0xx.png`). Toccando la carta si ingrandisce nel punto toccato.
- Modello ICON-EU del DWD (WMS maps.dwd.de, corsa più recente): temperatura a 2 m, pioggia in 1 ora (fino a +72 h), in 3 ore, in 24 ore e neve al suolo, con scelta dell'ora e legenda del DWD.

## Cicloni e tornado
- Cicloni tropicali in tutto il mondo dal servizio pubblico Esri Living Atlas "Active Hurricanes" (avvisi NHC e JTWC): percorso osservato con i pallini colorati per intensità (scala Saffir-Simpson), traccia e posizioni previste, cono di incertezza, nome sulla posizione attuale ed elenco nel pannello. Aggiornamento ogni 30 minuti.
- Tornado negli Stati Uniti: segnalazioni SPC di oggi e di ieri (giornata convettiva 12-12 UTC) e poligoni delle allerte tornado NWS in corso. Aggiornamento ogni 10 minuti.
- Flash flood e alluvioni negli Stati Uniti: segnalazioni locali NWS (LSR, archivio IEM) delle ultime 48 ore (🌊 flash flood, 💧 alluvione/inondazione costiera) e allerte NWS Flash Flood/Flood Warning in corso.
- Alluvioni nel mondo: eventi GDACS degli ultimi 7 giorni (RSS via proxy `/gdacs?t=fl`, cache 15 minuti), colore secondo il livello di allerta.
- Tempeste di neve e gelo negli Stati Uniti: allerte NWS in corso (blizzard, tempesta di neve e di ghiaccio, neve da lago, raffiche di neve, freddo estremo, vento gelido, gelate) dal servizio di mappe NOAA `watch_warn_adv`, colori come quelli NWS. Aggiornamento ogni 10 minuti.

## ERA5 in "Dati per data"
Con una data scelta, toccando la mappa fuori dalle stazioni si apre la rianalisi di quel giorno nel punto: massima, minima, media, precipitazione, neve fresca, vento e raffica massimi (Open-Meteo archive ERA5/ERA5-Land; per gli ultimi giorni, quando ERA5 non è ancora uscito, l'archivio delle previsioni).
- Isobare dell'ora attuale: campo QFF di ICON-EU (DWD, corsa più recente) all'ora in corso, isolinee ogni 2 hPa, rinnovato ogni 20 minuti. Nel menu delle isobare ECMWF ci sono anche le analisi delle 72 ore precedenti.

## Allerte meteo
- Europa: allerte ufficiali MeteoAlarm (proxy `/meteoalarm?c=paese`, cache 10 minuti) per i Paesi in vista, scelta del fenomeno (temporali predefinito, pioggia, alluvioni, vento, neve e ghiaccio, caldo, freddo, nebbia, mareggiate, incendi, valanghe o tutti), in corso o nelle prossime 24 ore; zone colorate per livello (giallo, arancione, rosso; tratteggiate quelle che iniziano più tardi) con i poligoni EMMA_ID del servizio pubblico di GeoSphere Austria.
- Stati Uniti: rischio temporali del giorno SPC (categorie) e allerte NWS Severe Thunderstorm Warning in corso.

## Ensemble GFS (spaghetti)
Pulsante "🍝 Ensemble GFS" nella scheda delle stazioni e nel segnaposto delle località cercate: finestra con i 31 membri del GFS ensemble (Open-Meteo, modello `gfs05`, 16 giorni) per temperatura a 850 hPa, temperatura a 2 m, geopotenziale a 500 hPa, pressione al livello del mare e pioggia in 6 ore; membri sottili colorati, media in rosso, controllo in nero, linea dell'ora attuale.

<!-- rev v161 -->
