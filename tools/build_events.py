import json, re, sys, unicodedata
ev = json.load(open(sys.argv[1]))
IMG = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}  # foto del libro: {indice: [[file, posizione_paragrafo, w, h]]}
# --- gazetteer: comuni (ISTAT/openpolis, centroidi) + quartieri e frazioni citati nel libro ---
G = {}
def add(name, lat, lon, *aliases): G[name] = (lat, lon, [name] + list(aliases))
VR = """Affi|45.5572|10.7764;Angiari|45.2223|11.2654;Arcole|45.3655|11.2991;Badia Calavena|45.5747|11.1537;Bardolino|45.5389|10.6964;Belfiore|45.3742|11.2175;Bevilacqua|45.2162|11.3921;Bonavigo|45.2462|11.2959;Boschi Sant'Anna|45.2076|11.3665;Bosco Chiesanuova|45.6538|11.0464;Bovolone|45.2638|11.1171;Brenzone sul Garda|45.6950|10.7654;Bussolengo|45.4664|10.8453;Buttapietra|45.3426|11.0030;Caldiero|45.4064|11.1694;Caprino Veronese|45.6184|10.8022;Casaleone|45.1447|11.1990;Castagnaro|45.0900|11.4031;Castel d'Azzano|45.3580|10.9484;Castelnuovo del Garda|45.4442|10.7402;Cavaion Veronese|45.5312|10.7780;Cazzano di Tramigna|45.4830|11.2111;Cerea|45.1738|11.2178;Cologna Veneta|45.3082|11.3979;Colognola ai Colli|45.4279|11.1893;Concamarise|45.2043|11.1421;Fumane|45.5820|10.8899;Garda|45.5765|10.6873;Gazzo Veronese|45.1349|11.0948;Grezzana|45.5472|11.0175;Illasi|45.4686|11.1770;Isola della Scala|45.2774|11.0207;Isola Rizza|45.2780|11.1904;Lavagno|45.4405|11.1318;Lazise|45.4858|10.7109;Legnago|45.1644|11.3012;Malcesine|45.7687|10.8306;Marano di Valpolicella|45.5584|10.9159;Minerbe|45.2490|11.3526;Montecchia di Crosara|45.4776|11.2673;Monteforte d'Alpone|45.4359|11.2869;Negrar di Valpolicella|45.5387|10.9530;Nogara|45.1878|11.0645;Nogarole Rocca|45.2803|10.8793;Pastrengo|45.4976|10.7965;Pescantina|45.4905|10.8618;Peschiera del Garda|45.4383|10.6739;Pressana|45.2746|11.3974;Rivoli Veronese|45.5722|10.8109;Roncà|45.4847|11.2992;Ronco all'Adige|45.3259|11.2244;Roverchiara|45.2637|11.2398;Roverè Veronese|45.6006|11.0780;Salizzole|45.2218|11.0897;San Bonifacio|45.3969|11.2864;San Giovanni Ilarione|45.5265|11.2365;San Giovanni Lupatoto|45.3691|11.0374;Sanguinetto|45.1738|11.1544;San Martino Buon Albergo|45.4200|11.0987;San Mauro di Saline|45.5601|11.1095;San Pietro di Morubio|45.2425|11.2017;San Pietro in Cariano|45.5064|10.8988;San Zeno di Montagna|45.6484|10.7659;Soave|45.4370|11.2419;Sommacampagna|45.4010|10.8453;Sona|45.4283|10.8134;Sorgà|45.1992|10.9897;Terrazzo|45.1639|11.3925;Torri del Benaco|45.6189|10.6808;Tregnago|45.5286|11.1670;Velo Veronese|45.6123|11.1065;Veronella|45.3184|11.3179;Vigasio|45.3238|10.9390;Villa Bartolomea|45.1179|11.3505;Villafranca di Verona|45.3600|10.8496;Zevio|45.3620|11.1221;Zimella|45.3475|11.3585"""
OTHER = """Brescia|45.5327|10.2255;Desenzano del Garda|45.4539|10.5642;Sirmione|45.4784|10.6165;Mantova|45.1493|10.8071;Trento|46.0613|11.1107;Riva del Garda|45.9001|10.8196;Vicenza|45.5448|11.5541;Lonigo|45.3856|11.3830;Montebello Vicentino|45.4602|11.3818;Gambellara|45.4519|11.3389;Chiampo|45.5475|11.2767;Recoaro Terme|45.6962|11.2105;Padova|45.4035|11.8829;Este|45.2196|11.6593;Monselice|45.2284|11.7569;Montagnana|45.2390|11.4616;Rovigo|45.0696|11.7950;Lendinara|45.0752|11.5865;Badia Polesine|45.0930|11.4972;Merlara|45.1599|11.4584;Casale di Scodosia|45.1833|11.4855;Trecenta|45.0207|11.4504"""
for row in (VR + ';' + OTHER).split(';'):
    n, la, lo = row.split('|'); add(n, float(la), float(lo))
# forme brevi usate nel testo
short = {'Caprino Veronese':['Caprino'],'Cavaion Veronese':['Cavaion'],'Rivoli Veronese':['Rivoli'],'Roverè Veronese':['Roverè','Roverè di Velo'],'Velo Veronese':['Velo'],
 'Gazzo Veronese':['Gazzo'],'Castelnuovo del Garda':['Castelnuovo'],'Peschiera del Garda':['Peschiera'],'Brenzone sul Garda':['Brenzone'],'Desenzano del Garda':['Desenzano'],
 'Negrar di Valpolicella':['Negrar'],'Marano di Valpolicella':['Marano'],'Villafranca di Verona':['Villafranca'],'Colognola ai Colli':['Colognola'],'Monteforte d\'Alpone':['Monteforte'],
 'Montecchia di Crosara':['Montecchia'],'Cologna Veneta':['Cologna'],'Ronco all\'Adige':['Ronco'],'Bosco Chiesanuova':['Boscochiesanuova','Bosco'],'Cazzano di Tramigna':['Cazzano'],
 'San Pietro in Cariano':['San Pietro Incariano','Incariano'],'San Giovanni Lupatoto':['Lupatoto'],'San Pietro di Morubio':['Morubio'],'San Martino Buon Albergo':['San Martino B.A.'],
 'Torri del Benaco':['Torri'],'Villa Bartolomea':['Villabartolomea'],'Riva del Garda':['Riva'],'Recoaro Terme':['Recoaro'],'Montebello Vicentino':['Montebello'],'Boschi Sant\'Anna':['Boschi'],
 'Isola della Scala':[],'Badia Calavena':[],'Casale di Scodosia':['Scodosia']}
for k, v in short.items(): G[k][2].extend(v)
# quartieri di Verona, frazioni e zone citate (coordinate approssimate al centro abitato)
for n, la, lo, *al in [
 ('Verona (città)',45.4384,10.9916,'Verona','città di Verona'),
 ('Avesa',45.4680,10.9840),('Quinzano',45.4630,10.9600),('Parona',45.4790,10.9450),('Montorio',45.4600,11.0640),
 ('San Michele Extra',45.4280,11.0430,'San Michele'),('Borgo Trento',45.4520,10.9870),('Borgo Venezia',45.4420,11.0230),('Borgo Roma',45.4130,10.9930,'Bgo Roma'),
 ('San Massimo',45.4370,10.9330),('Cadidavid',45.3880,10.9760,"Ca' di David","Cà di David"),('Santa Lucia',45.4210,10.9620),('Porta Nuova',45.4300,10.9850),
 ('Veronetta',45.4400,11.0050),('Valdonega',45.4560,11.0040),('Torricelle',45.4600,11.0000),('Marzana',45.4880,11.0220),('Poiano',45.4730,11.0160),
 ('Quinto di Valpantena',45.4790,11.0130,'Quinto'),('Mizzole',45.4950,11.0700),('Novaglie',45.4720,11.0430),('Golosine',45.4220,10.9660),('Saval',45.4500,10.9710),
 ('Dossobuono',45.3880,10.9090,'Dossobono'),('Domegliara',45.5240,10.8380),('Arbizzano',45.5080,10.9480),('Stallavena',45.5600,11.0100),('Romagnano',45.5230,11.0400),
 ('Azzago',45.5470,11.0400),('Marcellise',45.4560,11.0890),('Pacengo',45.4630,10.7170),('Albisano',45.6280,10.6960),('Valgatara',45.5480,10.9130),('Gargagnago',45.5250,10.8640),
 ('Giazza',45.6470,11.1310),('Breonio',45.6030,10.8840),('Cellore',45.5290,11.1830),('Castelcerino',45.4600,11.2850),('Bonferraro',45.2310,11.0340),
 ('Caselle di Sommacampagna',45.4090,10.8930,'Caselle'),('Sandrà',45.4560,10.7840),('Settimo di Pescantina',45.4700,10.8800,'Settimo'),('Cisano',45.5250,10.7000),
 ('Pesina',45.6400,10.8250),('Pazzon',45.6350,10.7880),('Val di Fibbio',45.4280,11.1000,'Fibbio'),('Ospedaletto di Pescantina',45.4850,10.8730,'Ospedaletto'),
 ('Valpolicella',45.5300,10.9100,'Valpulicella','Pollicella'),('Valpantena',45.5200,11.0300,'Pantena'),('Lessinia',45.6400,11.0500,'Lessini','Monti Lessini'),
 ('Monte Baldo',45.7000,10.8400,'Baldo'),('Menà',45.1050,11.4300),('Sant\'Ambrogio di Valpolicella',45.5226,10.8360,'Sant\'Ambrogio','San Ambrogio'),('San Floriano',45.5170,10.9070,'San Floriano'),('Nova re',45.5390,10.9670,'Novare'),('Ca\' di David',45.3880,10.9760)]:
    add(n, la, lo, *al)
del G["Ca' di David"]
OUTSIDE = re.compile(r'Veneziano|Venezia\b|Ferrarese|Ferrara\b|Piemont|Friuli|Trevigian|Bellunese|Padovano|Milano|Bologna|Modena|Toscana|Napoli|Genova|Torino|Europa|America|Giappone|Lombardia|Emilia|Mirandola|Cremon|Bergam|Polesine|Rodigino|Livenza|Jesolo|Treviso|Belluno|Bolzano|Firenze|Parigi', re.I)
def norm(s):
    s = s.replace('’', "'").replace('`', "'").replace('Gazzetta Piemontese', 'Gazzetta')
    s = re.sub(r"\bS\.\s?(?=[A-Z])", 'San ', s); s = re.sub(r"\bS\.\s?ta\s", 'Santa ', s)
    return s
aliases = []
for name, (la, lo, al) in G.items():
    for a in set(al): aliases.append((a, name))
aliases.sort(key=lambda x: -len(x[0]))
pats = [(re.compile(r"(?<![\wÀ-ÿ'])" + re.escape(norm(a)) + r"(?![\wÀ-ÿ])"), name) for a, name in aliases]
SRC = re.compile(r'^\(.*\)\.?$')
MESI = {m: i+1 for i, m in enumerate(['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'])}
out = []; nogeo = []
for i, e in enumerate(ev):
    h = e['h']; body = e['b']
    m = re.search(r'(?:(\d{1,2})\s+)?(?:(' + '|'.join(MESI) + r')\s+)?(\d{3,4})', h, re.I)
    y = int(m.group(3)) if m else None; mo = MESI.get((m.group(2) or '').lower()) if m else None; d = int(m.group(1)) if m and m.group(1) else None
    text_for_places = norm(h + ' \n ' + ' \n '.join(p for p in body if not SRC.match(p.strip())))
    masked = text_for_places; found = []
    for rx, name in pats:
        for mm in rx.finditer(masked):
            found.append((mm.start(), name))
            masked = masked[:mm.start()] + '#' * (mm.end() - mm.start()) + masked[mm.end():]
    found.sort(); places = []
    for _, n in found:
        if n not in places: places.append(n)
    hp = [n for n in places if re.search(re.escape(n.split(' (')[0]), norm(h))]
    if not places:
        plain = ' '.join(p for p in body if not SRC.match(p.strip()))
        if OUTSIDE.search(norm(h)) and not re.search(r'Veron', h): nogeo.append(h); continue
        if not re.search(r'Veron', h + plain) and OUTSIDE.search(plain[:400]): nogeo.append(h); continue
        places = ['Verona (città)']
    rec = {'id': i, 'y': y, 'm': mo, 'd': d, 'h': h, 'p': body, 'l': places[:20]}
    if str(i) in IMG: rec['im'] = IMG[str(i)]
    out.append(rec)
pl = {}
for e in out:
    for n in e['l']: pl.setdefault(n, 0); pl[n] += 1
data = {'places': {n: [G[n][0], G[n][1]] for n in pl}, 'events': out,
        'source': 'Paolo Donà, "Eventi meteorologici nel Veronese", ebook (StreetLib), ISBN 9788893153836'}
json.dump(data, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print('eventi', len(out), 'senza luogo esclusi', len(nogeo), 'luoghi', len(pl))
print(sorted(pl.items(), key=lambda x: -x[1])[:25])
print('esclusi:', [h[:60] for h in nogeo][:30])
