/* Meteo4 Mappa – traduzione inglese.
   Si carica solo con la lingua inglese: traduce i testi della pagina man mano che compaiono (MutationObserver).
   EX: testi esatti; i numeri nei testi diventano "#" e vengono rimessi al loro posto. PRE: testi che iniziano così. */
(function(){
const EX = {
// --- menu e barra ---
'Menu': 'Menu', 'tocca per ridurre': 'tap to collapse', 'Mappa': 'Map', 'Rete stazioni meteo': 'Weather station network',
'Cerca stazione o località…': 'Search station or place…', 'Cerca stazione': 'Search station', 'La mia posizione': 'My location',
'Aggiorna dati': 'Refresh data', 'Impostazioni': 'Settings', 'Apri il menu': 'Open menu', 'Riduci o espandi il menu': 'Collapse or expand the menu',
'Chiudi': 'Close', 'Annulla': 'Cancel', 'Salva': 'Save', 'Installa': 'Install', 'Mostra': 'Show', 'cambia': 'change',
'Stazioni meteo': 'Weather stations', 'Dati sulla mappa': 'Data on the map', 'cerchietti visibili': 'circles visible', 'nascosti: mappa pulita': 'hidden: clean map',
'Controllo qualità': 'Quality control', 'spento: tutti i dati': 'off: all data', 'attivo: esclusi i dati sospetti': 'on: suspicious data excluded',
'Dati delle stazioni': 'Station data', 'al passaggio del mouse': 'on mouse hover', 'solo con un clic': 'on click only', 'si aprono toccando il cerchietto': 'open by tapping the circle',
'Webcam': 'Webcams', 'al posto delle stazioni': 'instead of stations', 'attive: tocca per tornare alle stazioni': 'on: tap to go back to stations',
'Radar': 'Radar', 'spento': 'off', 'Satellite': 'Satellite', 'Vento interpolato': 'Interpolated wind', 'mappa del vento tra le stazioni': 'wind map between stations',
'attivo: velocità a colori': 'on: colour-coded speed', 'attivo: velocità a colori e frecce': 'on: colour-coded speed and arrows',
'Flusso del vento': 'Wind flow', 'linee di vento animate': 'animated wind lines', 'attivo: il vento si muove sulla mappa': 'on: wind moves on the map',
'Isolinee': 'Isolines', 'isoterme, isoiete, isobare…': 'isotherms, isohyets, isobars…',
'Fulmini in tempo reale': 'Real-time lightning', 'Pioggia di oggi': "Today's rain", 'mostra l\'accumulo su ogni stazione': 'shows the total at each station',
'attiva: mm accumulati da mezzanotte': 'on: mm since midnight',
'Eventi meteorologici nel Veronese': 'Weather events in the Verona area', 'eventi estremi dal libro di P. Donà': "extreme events from P. Donà's book",
'Dati per data': 'Data by date', 'tempo reale': 'real time', 'Altre reti meteo': 'Other weather networks', 'METAR, Svizzera, Austria': 'METAR, Switzerland, Austria',
'Statistiche': 'Statistics', 'scegli una stazione': 'choose a station', 'Confini comunali': 'Municipal boundaries', 'visibili': 'visible', 'visibili da zoom 9': 'visible from zoom 9', 'nascosti': 'hidden',
'Bollettini e allerte': 'Bulletins and alerts', 'Zona in vista: —': 'Area in view: —', 'Meteo4 – sito ufficiale': 'Meteo4 – official website',
'Bollettino meteo regionale': 'Regional weather bulletin', 'Criticità – Protezione Civile': 'Civil Protection – risk bulletin', 'Allerte della Regione': 'Regional alerts',
'sposta la mappa su una regione italiana': 'move the map to an Italian region', 'apri il bollettino': 'open the bulletin', 'Caricamento del bollettino…': 'Loading bulletin…',
'nessuna allerta': 'no alerts', 'allerta gialla': 'yellow alert', 'allerta arancione': 'orange alert', 'allerta rossa': 'red alert',
'Centro mappa fuori dalle zone di allerta italiane': 'Map centre outside the Italian alert areas', 'Altre zone in vista con allerta:': 'Other areas in view with alerts:',
'Per rischio idraulico': 'Flood risk', 'Per rischio idrogeologico': 'Hydrogeological risk', 'Per rischio temporali': 'Thunderstorm risk',
'Bollettino di criticità non disponibile in questo momento.': 'Risk bulletin not available right now.', 'Nome zona': 'Zone name', 'Rappresentata nella mappa': 'Shown on the map',
// --- parametri e schede ---
'Valore nei cerchietti': 'Value in the circles', 'Temperatura': 'Temperature', 'Umidità': 'Humidity', 'Vento': 'Wind', 'Raffica': 'Gust', 'Intensità pioggia': 'Rain rate',
'Dew point': 'Dew point', 'Pressione': 'Pressure', 'Pioggia oggi': 'Rain today', 'pioggia oggi': 'rain today', 'Bulbo umido': 'Wet bulb', 'Minima di oggi': "Today's minimum", 'Massima di oggi': "Today's maximum",
'Minima oggi': 'Min today', 'Massima oggi': 'Max today', 'Pioggia ieri': 'Rain yesterday', 'Pioggia del giorno': 'Rain of the day', 'Vento medio': 'Mean wind', 'Raffica massima': 'Max gust',
'Temperatura minima': 'Minimum temperature', 'Temperatura media': 'Mean temperature', 'Temperatura massima': 'Maximum temperature', 'Minima': 'Minimum', 'Massima': 'Maximum',
'Umidità minima': 'Minimum humidity', 'Umidità massima': 'Maximum humidity', 'Pressione minima': 'Minimum pressure', 'Pressione massima': 'Maximum pressure',
'Dew point minimo': 'Minimum dew point', 'Dew point massimo': 'Maximum dew point', 'Neve': 'Snow', 'Pioggia': 'Rain', 'Data': 'Date',
'💧 Pioggia di oggi': "💧 Today's rain", 'Stazione non attiva: ultimo dato ricevuto': 'Station not active: last data received', 'Stazione di qualità (Davis VP2 / ARPAV)': 'Quality station (Davis VP2 / ARPAV)',
'Stazioni di qualità: Davis Vantage Pro 2 o rete ARPAV': 'Quality stations: Davis Vantage Pro 2 or ARPAV network', 'Stazioni non attive': 'Inactive stations', 'in grigio, con l\'ultimo dato ricevuto': 'in grey, with the last data received',
'Stazione non attiva': 'Station not active', 'non attiva': 'not active', 'Sito della stazione ›': 'Station website ›', '📅 Previsione 7 giorni': '📅 7-day forecast', '🗂 Storico dati': '🗂 Data history',
'Dati giornalieri della stazione nel database Meteo4 (si può scegliere mese e anno)': 'Daily data of the station in the Meteo4 database (month and year can be chosen)',
'Caricamento previsione…': 'Loading forecast…', 'Previsione non disponibile.': 'Forecast not available.', 'Apri meteoblue ›': 'Open meteoblue ›', 'meteoblue ›': 'meteoblue ›',
'Oggi': 'Today', 'Domani': 'Tomorrow', 'sereno': 'clear', 'poco nuvoloso': 'mostly clear', 'parzialmente nuvoloso': 'partly cloudy', 'coperto': 'overcast', 'nebbia': 'fog', 'pioggia': 'rain',
'rovesci': 'showers', 'temporali': 'thunderstorms', 'neve': 'snow', 'pioggia mista a neve': 'sleet', 'nelle vicinanze': 'nearby',
'Controllo qualità: dati esclusi': 'Quality control: data excluded', 'dati non aggiornati da più di 3 ore': 'data not updated for more than 3 hours',
'temperatura fuori scala o sensore che invia valori nulli': 'temperature out of range or sensor sending null values', 'temperatura oltre 10 °C fuori dall\'intervallo delle stazioni vicine': 'temperature more than 10 °C outside the range of nearby stations',
'temperatura, minima e massima identiche da inizio giornata': 'temperature, minimum and maximum identical since the start of the day', 'temperatura bloccata sullo stesso valore da oltre 12 ore': 'temperature stuck on the same value for over 12 hours',
'minima o massima di oggi incoerenti con la temperatura attuale': "today's minimum or maximum inconsistent with the current temperature", 'umidità fuori scala': 'humidity out of range',
'umidità bloccata sullo stesso valore da oltre 24 ore': 'humidity stuck on the same value for over 24 hours', 'dew point più alto della temperatura': 'dew point higher than the temperature',
'vento o raffica fuori scala': 'wind or gust out of range', 'raffica minore del vento medio': 'gust lower than the mean wind', 'anemometro fermo a 0 da oltre 48 ore': 'anemometer stuck at 0 for over 48 hours',
'velocità del vento bloccata sullo stesso valore da oltre 24 ore': 'wind speed stuck on the same value for over 24 hours', 'direzione del vento bloccata da oltre 48 ore': 'wind direction stuck for over 48 hours',
'pressione fuori scala o molto diversa dalle stazioni vicine': 'pressure out of range or very different from nearby stations',
// --- pioggia, neve, temporali nella scheda ---
'🌨 Nevischio in corso': '🌨 Sleet falling', '🧊 Grandinata in corso (probabile)': '🧊 Hail falling (likely)', '⚡ Fulmini entro 15 km': '⚡ Lightning within 15 km',
'⚡ Temporale in avvicinamento': '⚡ Thunderstorm approaching', '⚡ Temporale nei pressi della stazione': '⚡ Thunderstorm near the station',
'🌧 Pioggia dal 1° gennaio': '🌧 Rain since 1 January', 'Calcolo della pioggia dal 1° gennaio…': 'Calculating rain since 1 January…', 'Pioggia dal 1° gennaio non disponibile': 'Rain since 1 January not available',
'Media 1991-2020 non disponibile in questo momento': '1991-2020 average not available right now', 'Media della pioggia non disponibile in questo momento': 'Rain average not available right now', 'Calcolo della media della stazione…': 'Calculating the station average…',
'Barra: pioggia caduta; tacca: media dello stesso periodo; fondo: media annua': 'Bar: rain fallen; mark: average for the same period; background: annual average',
'Media 1991-2020 stimata dalla rianalisi europea CERRA (griglia di circa 5 km), non misurata dalla stazione: in montagna e con i temporali può differire.': '1991-2020 average estimated from the European CERRA reanalysis (about 5 km grid), not measured by the station: it may differ in the mountains and with thunderstorms.',
'Media 1991-2020 stimata dalla rianalisi ERA5 (griglia di circa 25 km), non misurata dalla stazione: in montagna e con i temporali può differire.': '1991-2020 average estimated from the ERA5 reanalysis (about 25 km grid), not measured by the station: it may differ in the mountains and with thunderstorms.',
// --- radar ---
'Radar meteo': 'Weather radar', 'Nessuno': 'None', 'Nessuna': 'None', 'Radarmeteo – Meteo4': 'Radarmeteo – Meteo4', 'precipitazioni su Verona, Garda e dintorni': 'precipitation over Verona, Lake Garda and surroundings',
'ARPAV – mosaico Veneto': 'ARPAV – Veneto mosaic', 'radar di Teolo e Concordia Sagittaria, ogni 10 minuti': 'Teolo and Concordia Sagittaria radars, every 10 minutes',
'Protezione Civile – riflettività': 'Civil Protection – reflectivity', 'VMI, tutta Italia, ogni 5 minuti': 'VMI, all of Italy, every 5 minutes',
'Protezione Civile – intensità pioggia': 'Civil Protection – rain rate', 'SRI in mm/h, tutta Italia, ogni 5 minuti': 'SRI in mm/h, all of Italy, every 5 minutes', 'Protezione Civile – pioggia': 'Civil Protection – rain',
'Europa, ultime 2 ore (dettaglio fino a zoom 7)': 'Europe, last 2 hours (detail up to zoom 7)', 'Estero': 'Abroad', '— radar ufficiali, aggiornati ogni 5–10 minuti': '— official radars, updated every 5–10 minutes',
'Germania – DWD': 'Germany – DWD', 'Deutscher Wetterdienst, ultima ora': 'Deutscher Wetterdienst, last hour', 'Stati Uniti – NOAA': 'United States – NOAA', 'mosaico MRMS, riflettività, ultima ora': 'MRMS mosaic, reflectivity, last hour',
'Canada – ECCC': 'Canada – ECCC', 'intensità della pioggia, ultima ora': 'rain rate, last hour', 'Germania (DWD)': 'Germany (DWD)', 'Stati Uniti (NOAA)': 'United States (NOAA)', 'Canada (ECCC)': 'Canada (ECCC)',
'Trasparenza': 'Transparency', 'Opacità del radar': 'Radar opacity', 'Opacità del satellite': 'Satellite opacity', '▶ Animazione': '▶ Animation', '■ Ferma': '■ Stop',
'Radar non raggiungibile in questo momento': 'Radar not reachable right now', 'Ultima immagine disponibile': 'Latest available image', 'Scala dei colori Radarmeteo': 'Radarmeteo colour scale',
'Radar Windy': 'Windy radar', 'Apri il radar Windy': 'Open the Windy radar', 'Si apre in una finestra a parte, con l\'animazione delle ultime ore e i fulmini, sulla zona che stai guardando. È il widget ufficiale di windy.com.': 'It opens in a separate window, with the animation of the last hours and lightning, over the area you are looking at. It is the official windy.com widget.',
'Radar Meteologix': 'Meteologix radar', 'Apri il radar Meteologix ↗': 'Open the Meteologix radar ↗', 'Apre il sito meteologix.com (gruppo Kachelmann) sulla pagina del radar dell\'Italia. Le loro immagini non possono essere mostrate dentro l\'app.': 'Opens meteologix.com (Kachelmann group) on the Italy radar page. Their images cannot be shown inside the app.',
'Micro radar': 'Micro radar', 'Micro radar ARPAV (immagine)': 'ARPAV micro radar (image)', 'I micro radar ARPAV sono pubblicati come immagini già disegnate: si aprono in un riquadro con l\'animazione.': 'The ARPAV micro radars are published as ready-made images: they open in a box with the animation.',
'Immagine del micro radar ARPAV': 'ARPAV micro radar image', 'Immagine non disponibile': 'Image not available', 'nessuna immagine': 'no image',
// --- satellite ---
'Meteosat MTG – GeoColour': 'Meteosat MTG – GeoColour', 'colori reali di giorno, infrarosso di notte': 'true colour by day, infrared at night', 'Meteosat MTG – infrarosso': 'Meteosat MTG – infrared',
'nuvole anche di notte': 'clouds also at night', 'Meteosat MTG – visibile': 'Meteosat MTG – visible', 'alta risoluzione, solo di giorno': 'high resolution, daytime only',
// --- fulmini ---
'Fulmini': 'Lightning', 'Ultimi 5 minuti': 'Last 5 minutes', 'Ultima mezz\'ora': 'Last half hour', 'ultimi 5 minuti': 'last 5 minutes', 'ultima mezz\'ora': 'last half hour', 'i fulmini più vecchi sono più chiari': 'older lightning is lighter',
'Fulmini (lampi in 5 minuti, satellite MTG; Americhe: GOES)': 'Lightning (flashes in 5 minutes, MTG satellite; Americas: GOES)', 'Spento': 'Off',
'Fonte:': 'Source:', 'Fonti:': 'Sources:', ', Lightning Imager del satellite Meteosat Terza Generazione: Europa, Africa, Medio Oriente, Atlantico e Sud America orientale, ogni 5 minuti con circa 10 minuti di ritardo. Le aree colorate sono quelle illuminate dai lampi.': ', Lightning Imager on the Meteosat Third Generation satellite: Europe, Africa, the Middle East, the Atlantic and eastern South America, every 5 minutes with about 10 minutes of delay. Coloured areas are those lit by the flashes.',
'Americhe: GLM del satellite GOES-East (NOAA), immagini al minuto con pochi minuti di ritardo, tramite': 'Americas: GLM on the GOES-East satellite (NOAA), images every minute with a few minutes of delay, via',
'. Asia e Oceania non sono coperte: per quelle zone non c\'è un servizio gratuito.': '. Asia and Oceania are not covered: there is no free service for those areas.',
// --- vento e isolinee ---
'Vento interpolato (km/h)': 'Interpolated wind (km/h)', 'Isoterme': 'Isotherms', 'Isoiete': 'Isohyets', 'Isobare': 'Isobars', 'Isallobare': 'Isallobars',
'linee di uguale temperatura': 'lines of equal temperature', 'linee di uguale pioggia caduta oggi': 'lines of equal rain fallen today', 'linee di uguale pressione': 'lines of equal pressure',
'linee di uguale variazione di pressione in 3 ore': 'lines of equal 3-hour pressure change', 'temperatura': 'temperature', 'pioggia di oggi': "today's rain", 'pressione': 'pressure', 'variazione della pressione in 3 ore': '3-hour pressure change',
'Calcolate dalle stazioni Meteo4 in vista: dove non ci sono stazioni vicine le linee non vengono tracciate. Con "Controllo qualità" attivo i dati sospetti sono esclusi. Nei "Dati per data" sono disponibili isoterme e isoiete del giorno scelto.': 'Calculated from the Meteo4 stations in view: where there are no nearby stations no lines are drawn. With "Quality control" on, suspicious data are excluded. In "Data by date" isotherms and isohyets of the chosen day are available.',
' — disponibili solo in tempo reale': ' — available in real time only', ' — troppe poche stazioni in questa zona': ' — too few stations in this area',
' — pochi dati: servono le pressioni di 3 ore fa, che il proxy raccoglie mentre l\'app è in uso': ' — not enough data: pressures from 3 hours ago are needed, collected by the proxy while the app is in use',
// --- dati per data ---
'Dati di un giorno': 'Data of a day', 'dati di un giorno': 'data of a day', 'Torna al tempo reale': 'Back to real time', 'Pioggia di oggi (mm)': "Today's rain (mm)",
'Minime, medie e massime di temperatura e pioggia vengono dal database Meteo4. Vento medio e raffica massima ci sono per ieri e per i giorni già archiviati dall\'app.': 'Minimum, mean and maximum temperature and rain come from the Meteo4 database. Mean wind and maximum gust are available for yesterday and for the days already archived by the app.',
'Tutto il mese nel database Meteo4 ›': 'Whole month in the Meteo4 database ›',
// --- eventi ---
'Eventi estremi': 'Extreme events', 'Mostra gli eventi sulla mappa': 'Show the events on the map', 'puntini rossi nei luoghi citati dal libro': 'red dots at the places mentioned in the book',
'Solo gli eventi di un anno o di una data:': 'Only the events of a year or a date:', 'Anno': 'Year', 'Mese': 'Month', 'Giorno': 'Day', 'Tutti i mesi': 'All months', 'Tutti gli anni': 'All years',
'Anno precedente con eventi': 'Previous year with events', 'Anno successivo con eventi': 'Next year with events', 'Tutti gli eventi, dall\'epoca romana a oggi.': 'All events, from Roman times to today.',
'Scrivi anche l\'anno.': 'Enter the year too.', 'Altri luoghi citati: ': 'Other places mentioned: ', 'Apri la foto': 'Open the photo', 'Apri la foto originale': 'Open the original photo', 'elenco non disponibile': 'list not available',
'Fonte: Paolo Donà, «Eventi meteorologici nel Veronese» – Associazione Estremi di Meteo4': 'Source: Paolo Donà, «Eventi meteorologici nel Veronese» – Associazione Estremi di Meteo4',
// --- altre reti ---
'Stazioni di reti ufficiali con dati gratuiti in tempo reale, mostrate come quadratini con il bordo del colore della rete. Il valore è quello del parametro scelto in "Stazioni meteo".': 'Stations of official networks with free real-time data, shown as small squares bordered in the network colour. The value is that of the parameter chosen in "Weather stations".',
'Aeroporti (METAR)': 'Airports (METAR)', 'Europa e Mediterraneo': 'Europe and Mediterranean', 'Nord e Centro America': 'North and Central America', 'Sud America': 'South America', 'Africa': 'Africa', 'Asia e Medio Oriente': 'Asia and Middle East', 'Oceania': 'Oceania', 'Tutto il mondo (più lento)': 'Whole world (slower)', 'Zona degli aeroporti': 'Airport area', '# stazioni di altre reti in vista · aeroporti solo nella zona scelta': '# stations of other networks in view · airports only in the chosen area', 'tutto il mondo, ogni 30-60 minuti': 'whole world, every 30-60 minutes', 'MeteoSvizzera': 'MeteoSwiss', 'Svizzera, ~160 stazioni, ogni 10 minuti': 'Switzerland, ~160 stations, every 10 minutes',
'Austria, ~280 stazioni, ogni 10 minuti': 'Austria, ~280 stations, every 10 minutes', 'Caricamento delle altre reti…': 'Loading other networks…', 'Pioggia ultimi 10 min': 'Rain last 10 min',
'Non inserite: Netatmo e Weather Underground (dati non liberi), openSenseMap (sensori amatoriali di qualità molto variabile). Queste stazioni non entrano in isolinee, controllo qualità e statistiche.': 'Not included: Netatmo and Weather Underground (data not free), openSenseMap (amateur sensors of very variable quality). These stations are not used for isolines, quality control and statistics.',
// --- statistiche ---
'Statistiche della stazione': 'Station statistics', 'Stazione': 'Station', 'Nessuna stazione scelta': 'No station chosen', 'Tocca un cerchietto sulla mappa oppure cerca la stazione qui:': 'Tap a circle on the map or search for the station here:',
'Nome della stazione…': 'Station name…', 'Cerca la stazione per le statistiche': 'Search the station for the statistics', 'Periodo': 'Period', 'Decade': 'Ten-day period', 'Da sempre (da quando la stazione trasmette)': 'All time (since the station started)',
'Prima decade (1-10)': 'First ten days (1-10)', 'Seconda decade (11-20)': 'Second ten days (11-20)', 'Terza decade (21-fine mese)': 'Third ten days (21-end of month)', 'Calcola le statistiche': 'Calculate statistics',
'Parametri: temperatura minima, media e massima, umidità, pressione, dew point, pioggia e neve, dall\'archivio giornaliero Meteo4. Il risultato si può esportare in PDF.': 'Parameters: minimum, mean and maximum temperature, humidity, pressure, dew point, rain and snow, from the Meteo4 daily archive. The result can be exported to PDF.',
'📄 Esporta PDF': '📄 Export PDF', 'Preparazione PDF…': 'Preparing PDF…', 'Parametro': 'Parameter', 'Media': 'Mean', 'Minimo': 'Minimum', 'Massimo': 'Maximum', 'Valore': 'Value',
'Pioggia totale': 'Total rain', 'Giorni di pioggia (≥ 1 mm)': 'Rain days (≥ 1 mm)', 'Giorni di pioggia (>= 1 mm)': 'Rain days (>= 1 mm)', 'Giorno più piovoso': 'Wettest day', 'Neve totale': 'Total snow', 'nessuna pioggia': 'no rain',
'Giorni di gelo (T min < 0 °C)': 'Frost days (T min < 0 °C)', 'Giorni di ghiaccio (T max < 0 °C)': 'Ice days (T max < 0 °C)', 'Giorni estivi (T max ≥ 25 °C)': 'Summer days (T max ≥ 25 °C)', 'Giorni estivi (T max >= 25 °C)': 'Summer days (T max >= 25 °C)',
'Giorni caldi (T max ≥ 30 °C)': 'Hot days (T max ≥ 30 °C)', 'Giorni caldi (T max >= 30 °C)': 'Hot days (T max >= 30 °C)', 'Notti tropicali (T min ≥ 20 °C)': 'Tropical nights (T min ≥ 20 °C)', 'Notti tropicali (T min >= 20 °C)': 'Tropical nights (T min >= 20 °C)',
'Giorni con dati': 'Days with data', 'T min media': 'Mean T min', 'T media': 'Mean T', 'T max media': 'Mean T max', 'T min ass.': 'Abs. T min', 'T max ass.': 'Abs. T max', 'UR media': 'Mean RH', 'PR media': 'Mean P',
'Pioggia mm': 'Rain mm', 'Giorni pioggia': 'Rain days', 'Neve cm': 'Snow cm', 'Giorni dati': 'Days with data', 'Scegli il giorno': 'Choose the day', 'Anno non valido': 'Invalid year',
'Lettura dell\'archivio Meteo4…': 'Reading the Meteo4 archive…', 'Archivio non raggiungibile: riprova tra poco': 'Archive not reachable: try again shortly', 'Nessun dato nell\'archivio Meteo4 per questo periodo': 'No data in the Meteo4 archive for this period',
'Serve il proxy Meteo4 per leggere l\'archivio': 'The Meteo4 proxy is needed to read the archive', 'Non è stato possibile creare il PDF: controlla la connessione e riprova.': 'The PDF could not be created: check the connection and try again.',
'Dati: archivio giornaliero della rete Meteo4 (meteo4.com). Il vento non è archiviato nei dati giornalieri di Meteo4.': 'Data: daily archive of the Meteo4 network (meteo4.com). Wind is not archived in the Meteo4 daily data.',
'Mese': 'Month', 'Da sempre': 'All time', 'T min': 'T min', 'T max': 'T max', 'UR min': 'RH min', 'UR max': 'RH max', 'PR min': 'P min', 'PR max': 'P max', 'DP min': 'DP min', 'DP max': 'DP max',
// --- confronto, classifiche, anomalie, CSV ---
'Confronto': 'Compare', 'Classifiche': 'Rankings', 'Anomalie': 'Anomalies', 'Prima stazione': 'First station', 'Seconda stazione': 'Second station',
'Nome della seconda stazione…': 'Name of the second station…', 'Cerca la seconda stazione': 'Search the second station', 'Confronta le stazioni': 'Compare the stations',
'📄 PDF': '📄 PDF', '📊 CSV': '📊 CSV', 'Parametri: temperatura minima, media e massima, umidità, pressione, dew point, pioggia e neve, dall\'archivio giornaliero Meteo4. Il risultato si può esportare in PDF o CSV.': 'Parameters: minimum, mean and maximum temperature, humidity, pressure, dew point, rain and snow, from the Meteo4 daily archive. The result can be exported to PDF or CSV.',
'Differenza': 'Difference', 'Temperatura minima media': 'Mean minimum temperature', 'Temperatura massima media': 'Mean maximum temperature', 'Temperatura minima assoluta': 'Absolute minimum temperature',
'Temperatura massima assoluta': 'Absolute maximum temperature', 'Umidità media': 'Mean humidity', 'Pressione media': 'Mean pressure', 'Dew point medio': 'Mean dew point',
'Le due stazioni non hanno giorni in comune con dati in questo periodo': 'The two stations have no days with data in common in this period', 'T media e pioggia': 'mean T and rain', 'Giorno': 'Day', 'Anno': 'Year',
'Classifica di tutte le stazioni Meteo4': 'Ranking of all Meteo4 stations', 'Mese più piovoso': 'Wettest month', 'Temperatura massima più alta': 'Highest maximum temperature', 'Temperatura massima più bassa': 'Lowest maximum temperature',
'Temperatura minima più bassa': 'Lowest minimum temperature', 'Temperatura minima più alta': 'Highest minimum temperature', 'Temperatura media': 'Mean temperature', 'Raffica massima (solo giorno)': 'Maximum gust (day only)', 'Raffica massima': 'Maximum gust',
'Temperatura massima': 'Maximum temperature', 'Temperatura minima': 'Minimum temperature',
'Dal 1° gennaio (anno in corso)': 'Since 1 January (current year)', 'Tutte le regioni': 'All regions', 'Dal più alto': 'Highest first', 'Dal più basso': 'Lowest first', 'Includi le stazioni con mesi mancanti': 'Include stations with missing months',
'Calcola la classifica': 'Calculate the ranking', 'Periodo della classifica': 'Ranking period', 'Giorno della classifica': 'Ranking day', 'Mese della classifica': 'Ranking month', 'Anno della classifica': 'Ranking year', 'Regione': 'Region', 'Ordine': 'Order',
'Dai riepiloghi mensili e giornalieri dell\'archivio Meteo4. I valori fuori scala o molto diversi dalle stazioni vicine (entro 40 km e 250 m di quota) sono esclusi come probabili errori, come pure i mesi con più di 600 mm di pioggia che nessuna stazione vicina può confermare. La classifica del giorno è disponibile per i giorni salvati nell\'archivio dell\'app (dal 5 dicembre 2026).': 'From the monthly and daily summaries of the Meteo4 archive. Out-of-range values or values very different from nearby stations (within 40 km and 250 m of altitude) are excluded as likely errors, as are months with more than 600 mm of rain that no nearby station can confirm. The daily ranking is available for the days saved in the app archive (from 5 December 2026).',
'Lettura dei dati…': 'Reading the data…', 'Pos.': 'Pos.', 'Quando': 'When', 'Mesi mancanti': 'Missing months', 'Serve il proxy Meteo4 per le classifiche': 'The Meteo4 proxy is needed for the rankings',
'Questo giorno non è nell\'archivio dell\'app (disponibile dal 5 dicembre 2026, dal giorno dopo)': 'This day is not in the app archive (available from 5 December 2026, from the next day)',
'Nessuna stazione con dati per questa scelta': 'No station with data for this choice', 'Mese non ancora iniziato': 'Month not started yet', 'Dati non raggiungibili: riprova tra poco': 'Data not reachable: try again shortly',
'Dati: riepiloghi dell\'archivio della rete Meteo4 (meteo4.com).': 'Data: summaries of the Meteo4 network archive (meteo4.com).', 'Le stazioni con mesi mancanti hanno un totale incompleto.': 'Stations with missing months have an incomplete total.',
'Dati dell\'anno in corso aggiornati: ricalcola la classifica per vederli.': 'Current year data updated: recalculate the ranking to see them.', 'Da sempre (dal 1985)': 'All time (since 1985)',
'Da sempre (dal 1985): anno più piovoso': 'All time (since 1985): wettest year', 'Da sempre (dal 1985): anno meno piovoso': 'All time (since 1985): driest year', 'Da sempre (dal 1985): anno più caldo': 'All time (since 1985): warmest year', 'Da sempre (dal 1985): anno più freddo': 'All time (since 1985): coldest year',
'Anomalia rispetto alla media trentennale, sulla mappa': 'Anomaly against the 30-year average, on the map', 'Precipitazione (% della media)': 'Precipitation (% of average)', 'Temperatura media (scarto in °C)': 'Mean temperature (departure in °C)',
'Anno (o da inizio anno)': 'Year (or year to date)', 'Media 1991-2020 (attuale normale climatologica)': '1991-2020 average (current climate normal)', 'Media 1961-1990 (normale storica)': '1961-1990 average (historical normal)', 'Media di riferimento': 'Reference average',
'Mostra sulla mappa': 'Show on the map', 'Togli': 'Remove', 'Lettura delle griglie NOAA…': 'Reading the NOAA grids…', 'Serve il proxy Meteo4 per le anomalie': 'The Meteo4 proxy is needed for the anomalies', 'Dati non disponibili': 'Data not available',
'Griglie NOAA non raggiungibili: riprova tra poco': 'NOAA grids not reachable: try again shortly', 'Anomalia di temperatura': 'Temperature anomaly', 'Precipitazione in % della media': 'Precipitation in % of average',
'Griglie mensili di 0,5° (circa 50 km): temperatura GHCN-CAMS e precipitazione PREC/L di NOAA (Physical Sciences Laboratory), con le due medie ufficiali OMM calcolate sugli stessi dati. Si vede il regime della zona (siccità o surplus, mese caldo o freddo), non il dettaglio delle singole valli. I dati escono con circa 1-2 mesi di ritardo.': 'Monthly 0.5° grids (about 50 km): GHCN-CAMS temperature and PREC/L precipitation from NOAA (Physical Sciences Laboratory), with the two official WMO averages computed on the same data. It shows the regime of the area (drought or surplus, warm or cold month), not the detail of single valleys. Data come out about 1-2 months late.',
'Esclusi # valori fuori scala o molto diversi dalle stazioni vicine.': '# out-of-range values or values very different from nearby stations excluded.', '# stazioni': '# stations',
'Esclusi # valori fuori scala.': '# out-of-range values excluded.', 'Ultimo mese disponibile: #.': 'Latest available month: #.',
'Con una data scelta, in alto compare la barra dell\'orario: sposta radar, satellite e fulmini all\'ora voluta (anche in animazione) dove esiste un archivio. Radar della Protezione Civile: ultimi 14 giorni. Radar tedesco DWD: ultimi 3-4 giorni. Radar USA: dal 2011 (archivio Iowa State University). Satellite Meteosat: da settembre 2024. Fulmini MTG (Europa): da giugno 2025. ARPAV, Radarmeteo, RainViewer e Canada non hanno archivio. I valori delle stazioni restano quelli del giorno.': 'With a date chosen, the time bar appears at the top: it moves radar, satellite and lightning to the chosen time (also animated) where an archive exists. Civil Protection radar: last 14 days. German DWD radar: last 3-4 days. US radar: since 2011 (Iowa State University archive). Meteosat satellite: since September 2024. MTG lightning (Europe): since June 2025. ARPAV, Radarmeteo, RainViewer and Canada have no archive. Station values remain the daily ones.',
'Accendi radar, satellite o fulmini per vederli all\'ora scelta.': 'Turn on radar, satellite or lightning to see them at the chosen time.', '▶ Anima': '▶ Animate', '■ Ferma': '■ Stop', 'Orario': 'Time',
'5 minuti prima': '5 minutes earlier', '5 minuti dopo': '5 minutes later', 'Orario per radar, satellite e fulmini': 'Time for radar, satellite and lightning', 'Radar ✓': 'Radar ✓', 'Satellite ✓': 'Satellite ✓', 'Fulmini ✓': 'Lightning ✓',
'Protezione Civile: l\'archivio copre solo gli ultimi 14 giorni': 'Civil Protection: the archive covers only the last 14 days', 'DWD: l\'archivio copre solo gli ultimi 3-4 giorni': 'DWD: the archive covers only the last 3-4 days',
'Stati Uniti: archivio dal 2011': 'United States: archive since 2011', 'Satellite: archivio da settembre 2024': 'Satellite: archive since September 2024', 'Archivio Meteosat terza generazione: da settembre 2024': 'Meteosat Third Generation archive: since September 2024',
'Fulmini: archivio da giugno 2025': 'Lightning: archive since June 2025', 'Archivio dei fulmini MTG: da fine maggio 2025': 'MTG lightning archive: since late May 2025', 'non in archivio': 'not archived',
'Webcam nel mondo': 'Webcams worldwide', 'spente': 'off', 'già nella modalità Webcam': 'already in Webcam mode', 'serve la chiave Windy nel proxy': 'the Windy key is needed in the proxy',
'# webcam caricate': '# webcams loaded', 'caricamento…': 'loading…',
'Ricerca della località…': 'Searching for the place…', 'Nessuna stazione o località trovata': 'No station or place found', 'Togli il segnaposto': 'Remove the marker',
// --- impostazioni, posizione, stato ---
'Indirizzo proxy dati (Cloudflare Worker)': 'Data proxy address (Cloudflare Worker)', 'Lascia vuoto per usare quello predefinito.': 'Leave empty to use the default one.',
'Caricamento dati…': 'Loading data…', 'caricamento…': 'loading…', 'Caricamento…': 'Loading…', 'Ricerca della tua posizione…': 'Finding your location…', 'Nessuna stazione trovata': 'No station found',
'Geolocalizzazione non disponibile su questo dispositivo': 'Geolocation not available on this device', 'Posizione non consentita: abilitala per questo sito nelle impostazioni del browser o del telefono': 'Location not allowed: enable it for this site in the browser or phone settings',
'Posizione non disponibile, riprova all\'aperto o con il GPS attivo': 'Location not available, try again outdoors or with GPS on', 'Dati non raggiungibili. Controlla il proxy in ⚙': 'Data not reachable. Check the proxy in ⚙',
'Stradale': 'Road map', 'Mappa meteo': 'Weather map', 'Stazioni': 'Stations', 'Satellitare': 'Satellite', 'Topografica': 'Topographic', 'Associazione Estremi di Meteo4': 'Associazione Estremi di Meteo4'
};
const PRE = [
  ['Archivio: ore ', 'Archive: '], ['Archivio: ', 'Archive: '],
  ['Classifica – ', 'Ranking – '], ['Confronto – ', 'Comparison – '], ['Prima: ', 'First: '], ['Lettura dell\'archivio: ', 'Reading the archive: '], ['Lettura delle griglie NOAA: ', 'Reading the NOAA grids: '],
  ['Aggiornamento dei dati dell\'anno in corso: mancano ', 'Updating current year data: stations left '], ['Rispetto alla media ', 'Against the average '], ['Dati non ancora disponibili: l\'ultimo mese pubblicato è ', 'Data not yet available: the latest published month is '],
  ['Calcolato sui ', 'Computed on the '], ['Dal 1° gennaio ', 'Since 1 January '], ['Anno ', 'Year '], ['Gennaio-', 'January-'], ['Da sempre: periodo comune ', 'All time: common period '],
  ['Statistiche – ', 'Statistics – '], ['Ultima immagine radar: ore ', 'Latest radar image: '], ['Ultima immagine: ore ', 'Latest image: '], ['Radar ore ', 'Radar '], ['Ultimo aggiornamento: ', 'Last update: '],
  ['Ultima foto della webcam di ', 'Latest photo from the webcam of '], ['Micro radar ARPAV – ', 'ARPAV micro radar – '], ['Bollettino meteo – ', 'Weather bulletin – '], ['Foto dal libro: ', 'Photo from the book: '],
  ['Previsione ', 'Forecast '], ['Provenienza ', 'From '], ['Riepilogo del ', 'Summary of '], ['Sei qui (precisione circa ', 'You are here (accuracy about '], ['Aggiornamento non riuscito, dati delle ', 'Update failed, data from '],
  ['Immagine Radarmeteo cambiata l\'ultima volta alle ', 'Radarmeteo image last changed at '], ['sta piovendo: ', 'raining: '], ['Creato il ', 'Created on '], ['Media annua: ', 'Annual average: '], ['Giorno ', 'Day '],
  ['Dati del ', 'Data of '], ['Zona: ', 'Area: '], ['Comune: ', 'Municipality: '], ['Attenzione: nel database Meteo4 mancano i dati di ', 'Warning: the Meteo4 database is missing data for '],
  ['Nel libro non ci sono eventi per ', 'The book has no events for '], ['Allerte – ', 'Alerts – '], ['Webcam ', 'Webcam ']
];
// varianti generate: mesi, intensità, pioggia/neve
const MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
MESI.forEach((m, i) => { const M = m[0].toUpperCase() + m.slice(1); EX[m] = MONTHS[i]; EX[M] = MONTHS[i]; EX[M + ' #'] = MONTHS[i] + ' #'; EX['# ' + m + ' #'] = '# ' + MONTHS[i] + ' #'; EX[m + ' #'] = MONTHS[i] + ' #';
  ['Prima', 'Seconda', 'Terza'].forEach((d, k) => { EX[`${d} decade di ${m} # (#-#)`] = `${['First', 'Second', 'Third'][k]} ten days of ${MONTHS[i]} # (#-#)`; }); });
const INT = { debole: 'light', moderata: 'moderate', forte: 'heavy' };
for (const [it, en] of Object.entries(INT)){ EX[`🌧 Pioggia ${it} in corso`] = `🌧 ${en[0].toUpperCase() + en.slice(1)} rain falling`; EX[`🌧 Pioggia ${it} in corso · # mm/h`] = `🌧 ${en[0].toUpperCase() + en.slice(1)} rain falling · # mm/h`; EX[`❄ Neve ${it} in corso`] = `❄ ${en[0].toUpperCase() + en.slice(1)} snow falling`; }
Object.assign(EX, {
  '# attive su # stazioni · dati delle #:#': '# active out of # stations · data from #:#', '# attive su # stazioni · dati delle #:#, aggiornamento…': '# active out of # stations · data from #:#, updating…',
  '# della media dello stesso periodo (# mm, # mm)': '# of the average for the same period (# mm, # mm)', '#% della media dello stesso periodo (# mm, # mm)': '#% of the average for the same period (# mm, # mm)',
  'Media della stazione: # anni completi tra il # e il #, dall\'archivio Meteo4.': 'Station average: # complete years between # and #, from the Meteo4 archive.',
  'Media #-# stimata dalla rianalisi europea CERRA (griglia di circa # km): la stazione non ha ancora un anno completo in archivio. Non è misurata dalla stazione: in montagna e con i temporali può differire.': '#-# average estimated from the European CERRA reanalysis (about # km grid): the station does not yet have a complete year in the archive. It is not measured by the station: it may differ in the mountains and with thunderstorms.',
  'Media #-# stimata dalla rianalisi ERA5 (griglia di circa # km): la stazione non ha ancora un anno completo in archivio. Non è misurata dalla stazione: in montagna e con i temporali può differire.': '#-# average estimated from the ERA5 reanalysis (about # km grid): the station does not yet have a complete year in the archive. It is not measured by the station: it may differ in the mountains and with thunderstorms.',
  'Media della stazione su un solo anno completo (#), dall\'archivio Meteo4: poco rappresentativa.': 'Station average over a single complete year (#), from the Meteo4 archive: not very representative.',
  'Media della stazione su soli # anni completi (#-#), dall\'archivio Meteo4: poco rappresentativa.': 'Station average over only # complete years (#-#), from the Meteo4 archive: not very representative.',
  'Media annua: # mm · finora #% dell\'anno': 'Annual average: # mm · so far #% of the year', '⚡ Fulmini entro # km · il più vicino a circa # km': '⚡ Lightning within # km · nearest about # km away',
  '⚡ Temporale in avvicinamento · il più vicino a circa # km': '⚡ Thunderstorm approaching · nearest about # km away', '⚡ Temporale nei pressi della stazione · il più vicino a circa # km': '⚡ Thunderstorm near the station · nearest about # km away',
  'Ultimo aggiornamento: ore #:#': 'Last update: #:#', 'Ultimo aggiornamento: ore #:# (i fulmini più vecchi sono più chiari)': 'Last update: #:# (older lightning is lighter)', 'ultima mezz\'ora · ore #:#': 'last half hour · #:#', 'ultimi # minuti · ore #:#': 'last # minutes · #:#',
  '# stazioni di altre reti in vista': '# stations of other networks in view', '# stazioni di altre reti in vista · avvicina la mappa per gli aeroporti': '# stations of other networks in view · zoom in for airports',
  'Lettura dell\'archivio Meteo4: # di # anni…': 'Reading the Meteo4 archive: # of # years…', 'Lettura dell\'archivio Meteo4: # di # parti…': 'Reading the Meteo4 archive: # of # parts…',
  'Giorno #/#/#': 'Day #/#/#', 'ECMWF, ICON-EU e Servizio meteo tedesco': 'ECMWF, ICON-EU and German Weather Service', 'Modello ICON-EU (Servizio meteo tedesco)': 'ICON-EU model (German Weather Service)', 'Temperatura a # m': 'Temperature at # m', 'Pioggia in # ora': 'Rain in # hour', 'Pioggia in # ore': 'Rain in # hours', 'fino a # giorni': 'up to # days', 'Neve al suolo': 'Snow on the ground', 'Fronti': 'Fronts', 'Modello ad area limitata ICON-EU del DWD, circa #,# km, fino a # giorni, corsa più recente. © Deutscher Wetterdienst.': 'DWD ICON-EU limited-area model, about #.# km, up to # days, latest run. © Deutscher Wetterdienst.', 'Fronti e isobare': 'Fronts and isobars', 'ECMWF e Servizio meteo tedesco': 'ECMWF and German Weather Service', 'Isobare ECMWF sulla mappa': 'ECMWF isobars on the map', 'pressione al livello del mare ogni # hPa, con alte e basse pressioni': 'sea-level pressure every # hPa, with highs and lows', '🗺 Carta dei fronti (Servizio meteo tedesco)': '🗺 Fronts chart (German Weather Service)', 'Carta dei fronti': 'Fronts chart', 'Analisi': 'Analysis', 'Tocca la carta per ingrandirla. © Deutscher Wetterdienst': 'Tap the chart to zoom in. © Deutscher Wetterdienst', 'Carta non disponibile in questo momento. © Deutscher Wetterdienst': 'Chart not available right now. © Deutscher Wetterdienst', 'Carta dei fronti: analisi al suolo ogni # ore e previsioni a #-# giorni del Deutscher Wetterdienst, con fronti caldi (rossi), freddi (blu) e occlusi (viola). Isobare: ECMWF, licenza CC BY #.#.': 'Fronts chart: surface analysis every # hours and #-# day forecasts from the Deutscher Wetterdienst, with warm (red), cold (blue) and occluded (purple) fronts. Isobars: ECMWF, CC BY #.# licence.', '⚡ Temporale segnalato alle #:# locali (#:# UTC) (METAR)': '⚡ Thunderstorm reported at #:# local time (#:# UTC) (METAR)', '⚡ Temporale nelle vicinanze segnalato alle #:# locali (#:# UTC) (METAR)': '⚡ Thunderstorm in the vicinity reported at #:# local time (#:# UTC) (METAR)', '🧊 Pioggia che gela in corso': '🧊 Freezing rain falling', '⚡ Temporale segnalato alle #:# (METAR)': '⚡ Thunderstorm reported at #:# (METAR)', '⚡ Temporale nelle vicinanze segnalato alle #:# (METAR)': '⚡ Thunderstorm in the vicinity reported at #:# (METAR)', '⚡ Temporale segnalato (METAR)': '⚡ Thunderstorm reported (METAR)', '⚡ Temporale nelle vicinanze segnalato (METAR)': '⚡ Thunderstorm in the vicinity reported (METAR)', 'Mappe meteoblue': 'meteoblue maps', 'temperatura e tipologia di precipitazione': 'temperature and precipitation type', 'Mappe temperatura': 'Temperature maps', 'Mappe temperatura (°C)': 'Temperature maps (°C)', 'Tipologia di precipitazione': 'Precipitation type', 'Mappe': 'Maps', 'sul Nord Italia. Tocca la mappa in un punto per leggerne il valore.': 'over Northern Italy. Tap a point on the map to read its value.', 'Dati delle #:# (ora locale). Dati': 'Data from #:# (local time). Data', 'Dati delle #:# (UTC). Dati': 'Data from #:# (UTC). Data', '. Tocca la mappa in un punto per leggerne il valore.': '. Tap a point on the map to read its value.', '. Valori al tocco: scaricamento in corso…': '. Values on tap: downloading…', '. Valori al tocco non disponibili.': '. Values on tap not available.', 'escluso (QC)': 'excluded (QC)', 'Valore escluso dal controllo qualità': 'Value excluded by quality control', 'dew point molto diverso da quello delle stazioni vicine': 'dew point very different from nearby stations', 'Mappe Trentino-Alto Adige': 'Trentino-Alto Adige maps', 'temperatura e tipo di precipitazione': 'temperature and precipitation type', 'Temperatura interpolata': 'Interpolated temperature', 'a passi di 2 °C, griglia di circa # m': 'in 2 °C steps, grid of about # m', 'Tipo di precipitazione': 'Precipitation type', 'pioggia, neve umida, neve…': 'rain, wet snow, snow…', 'Trasparenza': 'Opacity', 'Nessuna': 'None', 'Temperatura interpolata (°C)': 'Interpolated temperature (°C)', 'valori in caricamento…': 'loading values…', 'fuori dall\'area coperta': 'outside the covered area', 'Mappa non disponibile in questo momento.': 'Map not available right now.', 'nessuna precipitazione in corso': 'no precipitation right now', 'umidità molto diversa da quella delle stazioni vicine': 'humidity very different from nearby stations', '# giorni su #, il totale può essere più basso del reale.': '# days out of #, so the total may be lower than the real one.', 'Anno #': 'Year #', 'Esclusi # valori fuori scala (errori di registrazione nell\'archivio).': '# out-of-range values excluded (recording errors in the archive).',
  'Dati: archivio giornaliero della rete Meteo4 (meteo4.com). Il vento non è archiviato nei dati giornalieri di Meteo4. Esclusi # valori fuori scala (errori di registrazione nell\'archivio).': 'Data: daily archive of the Meteo4 network (meteo4.com). Wind is not archived in the Meteo4 daily data. # out-of-range values excluded (recording errors in the archive).',
  'Dati: archivio della rete Meteo4 (www.meteo4.com) · pagina # di #': 'Data: Meteo4 network archive (www.meteo4.com) · page # of #', 'Dati: archivio della rete Meteo4 (www.meteo4.com) · esclusi # valori fuori scala · pagina # di #': 'Data: Meteo4 network archive (www.meteo4.com) · # out-of-range values excluded · page # of #',
  '# mm il #/#/#': '# mm on #/#/#', '# cm (# giorni)': '# cm (# days)', 'Isoterme · temperatura ogni # °C': 'Isotherms · temperature every # °C', 'Isoiete · pioggia di oggi: #, #, #, #, #… mm': "Isohyets · today's rain: #, #, #, #, #… mm",
  'Isobare · pressione ogni # hPa (più spesse ogni #)': 'Isobars · pressure every # hPa (thicker every #)', 'Isallobare · variazione della pressione in # ore': 'Isallobars · #-hour pressure change',
  'Isallobare · variazione della pressione in # ore · blu: in aumento, rosso tratteggiato: in calo': 'Isallobars · #-hour pressure change · blue: rising, dashed red: falling', 'blu: in aumento': 'blue: rising', 'rosso tratteggiato: in calo': 'dashed red: falling',
  'Calcolo della pioggia dal #° gennaio…': 'Calculating rain since 1 January…', '🌧 Pioggia dal #° gennaio': '🌧 Rain since 1 January', 'Pioggia dal #° gennaio non disponibile': 'Rain since 1 January not available',
  'Media #-# non disponibile in questo momento': '#-# average not available right now', 'Giorni di pioggia (≥ # mm)': 'Rain days (≥ # mm)', 'Giorni di pioggia (>= # mm)': 'Rain days (>= # mm)',
  'Giorni di gelo (T min < # °C)': 'Frost days (T min < # °C)', 'Giorni di ghiaccio (T max < # °C)': 'Ice days (T max < # °C)', 'Giorni estivi (T max ≥ # °C)': 'Summer days (T max ≥ # °C)', 'Giorni estivi (T max >= # °C)': 'Summer days (T max >= # °C)',
  'Giorni caldi (T max ≥ # °C)': 'Hot days (T max ≥ # °C)', 'Giorni caldi (T max >= # °C)': 'Hot days (T max >= # °C)', 'Notti tropicali (T min ≥ # °C)': 'Tropical nights (T min ≥ # °C)', 'Notti tropicali (T min >= # °C)': 'Tropical nights (T min >= # °C)',
  'Prima decade (#-#)': 'First ten days (#-#)', 'Seconda decade (#-#)': 'Second ten days (#-#)', 'Terza decade (#-fine mese)': 'Third ten days (#-end of month)',
  '#: # eventi': '#: # events', '#: # evento': '#: # event', '#: nessun evento': '#: no events', 'attivo: # eventi in # luoghi': 'on: # events in # places'
});
Object.assign(EX, {
  'della media dello stesso periodo (# mm, # mm)': 'of the average for the same period (# mm, # mm)', '# attive su # stazioni · agg. #:#': '# active out of # stations · upd. #:#',
  'Mappa © Esri, HERE, Garmin, © OpenStreetMap contributors, Dati stazioni:': 'Map © Esri, HERE, Garmin, © OpenStreetMap contributors, Station data:', ', ogni # minuti.': ', every # minutes.',
  'nessuna allerta nella zona in vista (oggi)': 'no alerts in the area in view (today)', 'nessuna allerta nella zona in vista (domani)': 'no alerts in the area in view (tomorrow)', 'oggi': 'today', 'domani': 'tomorrow'
});
const SUF = [[' Alto Adige/Dolomiti', ' South Tyrol/Dolomites'], [': nessun archivio, solo tempo reale', ': no archive, real time only'], [' · non in archivio', ' · not archived'], [': nessuna allerta (oggi)', ': no alerts (today)'], [': nessuna allerta (domani)', ': no alerts (tomorrow)'], [': nessuna allerta', ': no alerts'], [': allerta gialla', ': yellow alert'], [': allerta arancione', ': orange alert'], [': allerta rossa', ': red alert']];
const num = /(?<![A-Za-z\d])-?\d+(?:[.,]\d+)?/g;   // non tocca le cifre attaccate alle parole (Meteo4, ERA5): prima "Meteo4" diventava "Meteo#" e la frase restava in italiano
function T(s){
  if (typeof s !== 'string' || !s.trim()) return s;
  const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0], t = s.trim();
  if (EX[t] != null) return lead + EX[t] + trail;
  const nums = t.match(num);
  if (nums){ const k = t.replace(num, '#'); if (EX[k] != null){ let i = 0; return lead + EX[k].replace(/#/g, () => nums[i++] ?? '#') + trail; } }
  for (const [a, b] of PRE) if (t.startsWith(a)) return lead + b + T(t.slice(a.length)) + trail;
  for (const [a, b] of SUF) if (t.endsWith(a)) return lead + t.slice(0, -a.length) + b + trail;
  // sottotitoli delle schede delle altre reti: nome della rete · quota · ora
  if (/ m s\.l\.m\.| · ore \d/.test(t)) return lead + t.replace(/ m s\.l\.m\./g, ' m a.s.l.').replace(/ · ore (\d)/g, ' · $1').replace(/ locali \(/g, ' local (').replace('Aeroporti (METAR)', 'Airports (METAR)') + trail;
  const u = t.match(/^(.+?) \(([^()]*)\)$/);                  // "Nome (unità)", es. "Temperatura (°C)"
  if (u && EX[u[1]] != null) return lead + EX[u[1]] + ' (' + (EX[u[2]] ?? u[2]) + ')' + trail;
  return s;
}
window.T = T;
const SKIP = new Set(['SCRIPT', 'STYLE', 'CODE', 'TEXTAREA']);
const ATTR = ['title', 'placeholder', 'aria-label', 'alt'];
function tr(node){
  if (node.nodeType === 3){
    const p = node.parentNode; if (!p || SKIP.has(p.nodeName) || (p.closest && p.closest('.evpop details,[translate="no"]'))) return;
    const v = T(node.nodeValue); if (v !== node.nodeValue) node.nodeValue = v; return;
  }
  if (node.nodeType !== 1 || SKIP.has(node.nodeName)) return;
  for (const a of ATTR) if (node.hasAttribute(a)){ const v = node.getAttribute(a), w = T(v); if (w !== v) node.setAttribute(a, w); }
  for (let c = node.firstChild; c; c = c.nextSibling) tr(c);
}
const mo = new MutationObserver(list => { for (const m of list){
  if (m.type === 'childList') m.addedNodes.forEach(tr);
  else if (m.type === 'characterData') tr(m.target);
  else if (m.type === 'attributes' && ATTR.includes(m.attributeName)) { const v = m.target.getAttribute(m.attributeName), w = T(v); if (w !== v) m.target.setAttribute(m.attributeName, w); }
} });
mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
document.addEventListener('DOMContentLoaded', () => tr(document.body));
})();
