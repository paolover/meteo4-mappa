// Cloudflare Worker (piano gratuito) per l'app Meteo4 Mappa.
//  GET /                 JSON della rete Meteo4 con CORS (cache 2 minuti)
//  GET /cam?u=LINK       ultima foto di una webcam Meteo4 (solo link presenti nell'elenco Meteo4)
//  GET /camok?u=LINK     {ok, https}: la webcam risponde con un'immagine senza credenziali? (cache 30 min)
//  GET /dpc              {id}: codice dell'ultimo bollettino di criticità DPC (es. 20261205_1404), cache 15 min
//  GET /windy?n=&s=&e=&w=&z=   webcam Windy nell'area (serve il segreto WINDY_KEY), cache 5 min
//  GET /fc?lat=&lon=     previsione 7 giorni: meteoblue se c'è il segreto MB_KEY, altrimenti Open-Meteo (cache 1 ora)
//  GET /day?d=AAAA-MM-GG riepilogo giornaliero di tutte le stazioni (min/med/max, pioggia, vento, raffica)
//                        dall'archivio KV (ARCHIVE) oppure, per ieri, dalla pagina "Dati di ieri" di Meteo4
//  GET /month?id=&y=&m=  dati giornalieri di una stazione dal database Meteo4 (temperatura e pioggia)
//  GET /meteoalarm?c=italy allerte MeteoAlarm di un Paese (tipo, livello, validità, aree EMMA_ID)
//  GET /gdacs?t=fl       eventi GDACS degli ultimi 7 giorni (RSS), es. alluvioni
//  GET /mtaa?f=&v=       mappe interpolate MeteoTrentinoAltoAdige (meteoblue): temperatura e tipo di precipitazione
//  GET /radarmeteo       immagine precipitazioni Radarmeteo pubblicata da Meteo4 (scala_colori2.php), cache 2 min;
//                        l'intestazione X-Changed indica quando l'immagine è cambiata l'ultima volta (il file non ha data)
//  Ogni notte (Cron Trigger) salva in ARCHIVE i dati di ieri, così l'archivio con il vento cresce giorno per giorno
//  GET /ytd?id=&lat=&lon=  pioggia dal 1° gennaio della stazione e media 1991-2020 dello stesso periodo (CERRA)
//  GET /stats?id=&y=[&m=]   valori giornalieri completi di un mese o di un anno, per le statistiche
//  GET /net?src=metar&la=&lo=|ch|at   altre reti di stazioni in formato comune (METAR per tessere di 10°, Svizzera, Austria)
//  GET /radpt?lat=&lon=     radar DPC nel punto: riflettività (dBZ) e intensità di pioggia (mm/h), per neve e grandine
//  GET /ptend           pressione di circa 3 ore fa per stazione (storico breve in ARCHIVE), per le isallobare
//  GET /anno?id=&y=      riepilogo mensile di un anno della stazione (Anno.php), per le classifiche
//  GET /stlist?p=N       pagina N dell'elenco di tutte le stazioni Meteo4 (Stazioni.php)
//  GET /rk?y=  /rkstep?y=[&ids=]   riepiloghi mensili di tutte le stazioni per anno, salvati in ARCHIVE (rk:ANNO);
//                        rkstep aggiorna l'anno in corso 25 stazioni alla volta, oppure aggiunge le stazioni ids (max 40)
//  GET /anom?ds=t|p&b=1961|1991&y=&m=   anomalia mensile su griglia 0,5° (NOAA PSL: GHCN-CAMS temperatura, PREC/L pioggia)
//                        e media trentennale dello stesso mese; &info=1 dà l'ultimo mese disponibile
//  GET /pcn?map=igm25|igm100|idro|/ms_ogc/WMS_v1.3/...map&<WMS>  mappe del Geoportale Nazionale (solo http) passate in https, cache 30 giorni
//  GET /odhcam           webcam dell'Open Data Hub (Alto Adige, Dolomiti, A22) in forma compatta, cache 12 ore
//  GET /qc               controllo qualità: stazioni con sensori bloccati (direzione del vento ferma da 48 ore,
//                        anemometro a zero da 48 ore, velocità/temperatura/umidità sempre uguali). Lo stato viene
//                        aggiornato al massimo una volta l'ora (Cron orario o, in mancanza, alla prima richiesta dati utile)

const SOURCE = 'https://www.meteo4.com/stazioni/rete/MappaLeaflet/online_json.json';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const UA = { 'User-Agent': 'Meteo4-Mappa-PWA (proxy)' };
const json = (o, status = 200, maxAge = 60) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=' + maxAge } });

// mappe WMS del Geoportale Nazionale (wms.pcn.minambiente.it) ammesse da /pcn
const PCN_MAPS = {
  igm25: '/ms_ogc/WMS_v1.3/raster/IGM_25000.map',
  igm100: '/ms_ogc/WMS_v1.3/raster/IGM_100000.map',
  idro: '/ms_ogc/WMS_v1.3/Vettoriali/Reticolo_idrografico.map'
};

async function cached(ctx, key, ttl, make) {
  const cache = caches.default;
  const k = new Request('https://cache.meteo4/' + encodeURIComponent(key));
  let res = await cache.match(k);
  if (!res) {
    res = await make();
    if (res.ok) { res = new Response(res.body, res); res.headers.set('Cache-Control', 'public, max-age=' + ttl); ctx.waitUntil(cache.put(k, res.clone())); }
  }
  return res;
}

// cache per dati già in JSON: si salva solo se make() non segna nocache (per esempio un radiosondaggio non ancora disponibile)
async function cachedJson(ctx, key, ttl, make) {
  const k = new Request('https://cache.meteo4/' + encodeURIComponent(key));
  const hit = await caches.default.match(k);
  if (hit) return hit.json();
  const o = await make();
  if (o && !o.nocache) ctx.waitUntil(caches.default.put(k, new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=' + ttl } })));
  return o;
}

const getData = ctx => cached(ctx, 'meteo4', 120, async () => {
  const up = await fetch(SOURCE, { headers: UA });
  if (!up.ok) return new Response('Meteo4 ha risposto ' + up.status, { status: 502 });
  return new Response(up.body, { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
});

// webcam aggiunte a mano nell'app (oltre a quelle della rete Meteo4): Alta Lessinia (www.altalessinia.it/webcam/)
const EXTRA_CAMS = [
  'https://embed.skylinewebcams.com/media.php?id=2970&w=400',
  'https://embed.skylinewebcams.com/media.php?id=2564&w=400',
  'http://46.141.33.254:8083/cgi-bin/api.cgi?cmd=Snap&channel=0&rs=wuuPhkmUCeI9WG7C&user=ospite&password=ospite',
  'http://46.141.33.254:8083/cgi-bin/api.cgi?cmd=Snap&channel=1&rs=wuuPhkmUCeI9WG7C&user=ospite&password=ospite',
  'http://www.ampex.tn.it/meteofittanze/webcam.jpg'
];
async function camAllowed(ctx, u) {
  if (EXTRA_CAMS.includes(u)) return true;
  const data = await (await getData(ctx)).clone().json();
  return (data.Webcam || []).some(c => String(c.LinkWebcam).trim() === u);
}

async function tryImage(url) {
  try {
    const r = await fetch(url, { headers: UA, redirect: 'follow', cf: { cacheTtl: 60 }, signal: AbortSignal.timeout(6000) });
    const type = r.headers.get('Content-Type') || '';
    if (r.ok && type.startsWith('image/')) return r;
    if (r.body) r.body.cancel();
  } catch (e) {}
  return null;
}


// icone comuni: sun, fewcl, partly, cloud, fog, rain, showers, storm, snow, sleet
const MB_ICON = [null, 'sun', 'fewcl', 'partly', 'cloud', 'fog', 'rain', 'showers', 'storm', 'snow', 'snow', 'sleet', 'rain', 'snow', 'showers', 'snow', 'rain', 'snow'];
const wmoIcon = c => c === 0 ? 'sun' : c === 1 ? 'fewcl' : c === 2 ? 'partly' : c === 3 ? 'cloud' : c <= 48 ? 'fog' : c <= 67 ? 'rain' : c <= 77 ? 'snow' : c <= 82 ? 'showers' : c <= 86 ? 'snow' : 'storm';
const r1 = v => (v == null || v <= -999 || !isFinite(v)) ? null : Math.round(v * 10) / 10;

async function forecastMeteoblue(lat, lon, key) {
  const u = `https://my.meteoblue.com/packages/basic-day?lat=${lat}&lon=${lon}&apikey=${encodeURIComponent(key)}&format=json&tz=Europe%2FRome&windspeed=kmh&temperature=C&precipitationamount=mm`;
  const r = await fetch(u, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('meteoblue ' + r.status);
  const d = (await r.json()).data_day;
  if (!d || !d.time) throw new Error('meteoblue: dati mancanti');
  return d.time.slice(0, 7).map((t, i) => ({
    d: t, ic: MB_ICON[d.pictocode && d.pictocode[i]] || 'cloud',
    tmax: r1(d.temperature_max && d.temperature_max[i]), tmin: r1(d.temperature_min && d.temperature_min[i]),
    rain: r1(d.precipitation && d.precipitation[i]), prob: d.precipitation_probability ? d.precipitation_probability[i] : null,
    wind: r1((d.windspeed_max || d.windspeed_mean || [])[i]), gust: null
  }));
}

async function forecastOpenMeteo(lat, lon) {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max&timezone=Europe%2FRome&forecast_days=7`;
  const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('Open-Meteo ' + r.status);
  const d = (await r.json()).daily;
  return d.time.map((t, i) => ({
    d: t, ic: wmoIcon(d.weather_code[i]), tmax: r1(d.temperature_2m_max[i]), tmin: r1(d.temperature_2m_min[i]),
    rain: r1(d.precipitation_sum[i]), prob: d.precipitation_probability_max[i], wind: r1(d.wind_speed_10m_max[i]), gust: r1(d.wind_gusts_10m_max[i])
  }));
}


/* ===== ARCHIVIO GIORNALIERO ===== */
const BASE = 'https://www.meteo4.com/stazioni/rete/';
const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', agrave: 'à', egrave: 'è', eacute: 'é', igrave: 'ì', ograve: 'ò', ugrave: 'ù' };
const clean = h => h.replace(/<[^>]*>/g, ' ').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&(\w+);/g, (m, n) => ENT[n.toLowerCase()] ?? m).replace(/\s+/g, ' ').trim();
const nkey = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const fnum = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
async function getText(url) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error('Meteo4 ' + r.status);
  const buf = await r.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { return new TextDecoder('windows-1252').decode(buf); }
}
// righe di tabella senza tabelle annidate
const rowsOf = html => [...html.matchAll(/<tr[^>]*>((?:(?!<tr)[\s\S])*?)<\/tr>/gi)].map(m => [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(c => clean(c[1])));

async function fetchYesterday() {
  const html = await getText(BASE + 'datidieri.php');
  const dm = clean(html).match(/Dati di ieri,?\s+[^\s\d,]+\s+(\d{1,2})\s+([^\s\d]+)\s+(\d{4})/i);   // [^\s\d]: i giorni con l'accento (lunedì…venerdì)
  if (!dm) throw new Error('data non trovata');
  const d = `${dm[3]}-${String(MESI.indexOf(dm[2].toLowerCase()) + 1).padStart(2, '0')}-${dm[1].padStart(2, '0')}`;
  const rows = {};
  for (const c of rowsOf(html)) {
    if (c.length < 16 || fnum(c[1]) == null) continue;
    const [name, tmin, tmed, tmax, urmin, urmax, , , , , wmed, wmax, gust, dir, rain] = c;
    const w = [fnum(wmed), fnum(wmax), fnum(gust)];
    const noWind = w.every(v => !v);                       // tutto 0: anemometro assente
    const u0 = fnum(urmin), u1 = fnum(urmax), noUr = !u0 && !u1;   // 0 e 0: igrometro assente
    rows[nkey(name)] = [fnum(tmin), fnum(tmed), fnum(tmax), fnum(rain), noWind ? null : w[0], noWind ? null : w[2], noWind ? null : dir, noUr ? null : u0, noUr ? null : u1];
  }
  if (Object.keys(rows).length < 50) throw new Error('tabella incompleta');
  return { d, rows };
}
async function archiveYesterday(env) {
  const day = await fetchYesterday();
  if (env.ARCHIVE) await env.ARCHIVE.put('day:' + day.d, JSON.stringify(day.rows));
  return day;
}


/* ===== CONTROLLO QUALITÀ: sensori bloccati ===== */
// per ogni stazione si ricorda l'ultimo valore e da quando non cambia; uno stato piccolo, una scrittura KV all'ora
// colonne di Month.php dopo i dew point: si leggono dall'intestazione, perché Meteo4 ha aggiunto 4 colonne del vento
// (VEL VENTO MED, VEL VENTO MAX, RAFFICA MAX, DIREZ. VENTO) prima di PIOGGIA e NEVE.
// Senza intestazione: pioggia e neve sono le ultime due colonne della riga, vento solo se la riga ne ha 16.
function monthCols(html) {
  const hdr = [...html.matchAll(/<tr[^>]*>((?:(?!<tr)[\s\S])*?)<\/tr>/gi)].map(m => [...m[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(c => clean(c[1]).toUpperCase().replace(/\s+/g, ' ')))
    .find(r => r.some(x => /^PIOGGIA/.test(x)));
  const at = re => hdr ? hdr.findIndex(x => re.test(x)) : -1;
  const H = { rain: at(/^PIOGGIA/), snow: at(/^NEVE/), wmed: at(/VENTO MED/), wmax: at(/VENTO MAX/), gust: at(/^RAFFICA/), dir: at(/^DIREZ/) };
  return c => {
    if (hdr && hdr.length === c.length && H.rain > 0) return H;
    const n = c.length, w = n >= 16;
    return { rain: n - 2, snow: n - 1, wmed: w ? 10 : -1, wmax: w ? 11 : -1, gust: w ? 12 : -1, dir: w ? 13 : -1 };
  };
}
// dati giornalieri di un mese dal database Meteo4 (pagina Month.php), in cache: 30 giorni per i mesi passati, un'ora per il mese in corso
function monthRes(ctx, id, y, m) {
  const now = new Date(), past = y < now.getUTCFullYear() || (y === now.getUTCFullYear() && m < now.getUTCMonth() + 1);
  return cached(ctx, `month4:${id}:${y}:${m}`, past ? 2592000 : 3600, async () => {
    try {
      const html = await getText(`${BASE}Month.php?IDStazione=${id}&Anno=${y}&Mese=${m}&Submit=OK`);
      const days = {}, col = monthCols(html);
      for (const c of rowsOf(html)) {
        if (c.length < 12 || !/^\d{1,2}$/.test(c[0])) continue;
        const k = col(c);
        const v = [fnum(c[1]), fnum(c[2]), fnum(c[3]), fnum(c[k.rain]), fnum(c[4]) || null, fnum(c[5]) || null];   // min/med/max T, pioggia, UR min/max
        // vento del giorno (in coda, così chi legge solo i primi 6 valori non cambia): medio, raffica massima, direzione; tutto 0 = senza anemometro
        if (k.wmed > 0){ const wm = fnum(c[k.wmed]), gu = k.gust > 0 ? fnum(c[k.gust]) : null, dr = k.dir > 0 ? clean(c[k.dir] || '') : '';
          if (wm || gu) v.push(wm, gu, /^[NSEWO]{1,3}$/i.test(dr) ? dr.toUpperCase().replace(/O/g, 'W') : null); }
        if (v[0] === 0 && v[1] === 0 && v[2] === 0 && !v[3]) continue;   // giorno senza dati
        days[+c[0]] = v;
      }
      return json({ id, y, m, days });
    } catch (e) { return json({ error: 'Meteo4 non raggiungibile' }, 502); }
  });
}
// tutti i valori giornalieri di un mese (Month.php): T min/med/max, UR min/max, PR min/max, DP min/max, pioggia, neve
// e gli anni per cui la stazione ha dati (menu "Anno" della pagina)
function monthFull(ctx, id, y, m) {
  const now = new Date(), past = y < now.getUTCFullYear() || (y === now.getUTCFullYear() && m < now.getUTCMonth() + 1);
  return cached(ctx, `mfull3:${id}:${y}:${m}`, past ? 2592000 : 1800, async () => {
    try {
      const html = await getText(`${BASE}Month.php?IDStazione=${id}&Anno=${y}&Mese=${m}&Submit=OK`);
      const days = {}, col = monthCols(html);
      for (const c of rowsOf(html)) {
        if (c.length < 12 || !/^\d{1,2}$/.test(c[0])) continue;
        const k = col(c), g = j => j > 0 ? c[j] : null;
        const v = [...c.slice(1, 10), g(k.rain), g(k.snow), g(k.wmed), g(k.wmax), g(k.gust)].map(fnum);
        if (v.every(x => x == null || x === 0)) continue;                       // giorno senza dati
        if (v[0] === 0 && v[1] === 0 && v[2] === 0 && !v[9]) continue;
        days[+c[0]] = v;
      }
      const sel = html.match(/<select[^>]*name=["']?Anno[\s\S]*?<\/select>/i);
      const years = sel ? [...sel[0].matchAll(/value=["']?(\d{4})/g)].map(x => +x[1]) : [];
      return json({ id, y, m, days, years });
    } catch (e) { return json({ error: 'Meteo4 non raggiungibile' }, 502); }
  });
}
// ===== CLASSIFICHE: riepilogo annuale di una stazione (pagina Anno.php) =====
// per mese: [T min più bassa, media delle T min, T min più alta, T media, T max più bassa, media delle T max, T max più alta, pioggia]
// mesi senza dati = null; years: anni con dati della stazione ("Visualizza Anno")
function parseAnno(html, id, y) {
  const m = Array(12).fill(null);
  for (const c of rowsOf(html)) {
    if (c.length < 9 || !/^\d{1,2}$/.test(c[0])) continue;
    const k = +c[0]; if (k < 1 || k > 12) continue;
    const v = c.slice(1, 9).map(fnum);
    if (v.every(x => x == null || x === 0)) continue;
    m[k - 1] = v;
  }
  const txt = clean(html);
  const h = txt.match(/Stazione\s+([A-Z]{2}-\d+)\s+-\s+(.+?)\s+-\s+([A-Z][A-Z' ]+?)(?:\s{1,}|$)/);
  const ys = (txt.match(/Visualizza Anno\s*:?\s*((?:\d{4}\s*\*?\s*)+)/i) || [, ''])[1].match(/\d{4}/g) || [];
  return { id, y, code: h ? h[1] : null, name: h ? h[2] : null, reg: h ? h[3].trim() : null, years: ys.map(Number), m };
}
function annoRes(ctx, id, y) {
  const Y = +romeDate().slice(0, 4);
  return cached(ctx, `anno1:${id}:${y}`, y < Y ? 2592000 : 3 * 3600, async () => {
    try { return json(parseAnno(await getText(`${BASE}Anno.php?IDStazione=${id}&Anno=${y}`), id, y)); }
    catch (e) { return json({ error: 'Meteo4 non raggiungibile' }, 502); }
  });
}
// elenco di tutte le stazioni (anche spente) dalla pagina Stazioni.php, 20 per pagina
function stList(ctx, pg) {
  return cached(ctx, `stlist1:${pg}`, 7 * 86400, async () => {
    try {
      const html = await getText(`${BASE}Stazioni.php?pageNum_recStazioni=${pg}`);
      const out = [];
      for (const m of html.matchAll(/<tr[^>]*>((?:(?!<tr)[\s\S])*?)<\/tr>/gi)) {
        const id = (m[1].match(/IDStazione=(\d+)/) || [])[1]; if (!id) continue;
        const c = [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(x => clean(x[1]));
        out.push([+id, ...c.slice(0, 7)]);
      }
      const tot = (html.match(/totalRows_recStazioni=(\d+)/) || [])[1];
      return json({ pg, tot: tot ? +tot : null, rows: out });
    } catch (e) { return json({ error: 'Meteo4 non raggiungibile' }, 502); }
  });
}
// classifica dell'anno in corso: in ARCHIVE "rk:ANNO" = {st: {id: [aggiornato ms, mesi]}}; ogni chiamata aggiorna fino a 25 stazioni
// con ids (anni passati, al massimo 40 stazioni) aggiunge solo le stazioni che mancano, dai riepiloghi già in cache
async function rkStep(env, ctx, y, ids0) {
  const Y = +romeDate().slice(0, 4), now = Date.now();
  const raw = await env.ARCHIVE.get('rk:' + y);
  const B = raw ? JSON.parse(raw) : { y, st: {} };
  if (ids0) {
    const miss = ids0.filter(id => !B.st[id] || (y >= Y && B.st[id][0] + 6 * 3600e3 < now));
    let n = 0;
    await Promise.all(miss.map(async id => {
      const r = await annoRes(ctx, id, y).catch(() => null);
      if (!r || !r.ok) return;
      const a = await r.json(); n++;
      B.st[id] = [now, a.m.some(Boolean) ? a.m : null, a.code, a.name, a.reg];
    }));
    if (n) { B.at = now; await env.ARCHIVE.put('rk:' + y, JSON.stringify(B)); }
    return { y, added: n, asked: ids0.length };
  }
  const src = await (await getData(ctx)).clone().json().catch(() => null);
  if (!src) throw new Error('Meteo4 non raggiungibile');
  const on = new Set((src.rete || []).map(s => +s.ID).filter(x => x > 0)), off = (src.reteoff || []).map(s => +s.ID).filter(x => x > 0);
  const ids = [...new Set([...on, ...off])];
  // anno in corso: stazioni attive ogni 6 ore, spente ogni settimana; anno passato: una volta dopo il 10 gennaio
  const yEnd = Date.UTC(y + 1, 0, 10);
  const due = id => { const e = B.st[id]; if (!e) return 0; if (y < Y) return e[0] < yEnd ? e[0] : Infinity; return e[0] + (on.has(id) ? 6 * 3600e3 : 7 * 86400e3) <= now ? e[0] : Infinity; };
  const todo = ids.map(id => [id, due(id)]).filter(x => x[1] !== Infinity).sort((a, b) => a[1] - b[1]);
  const batch = todo.slice(0, 25).map(x => x[0]);
  let fetched = 0;
  await Promise.all(batch.map(async id => {
    try {
      const html = await getText(`${BASE}Anno.php?IDStazione=${id}&Anno=${y}`);
      const a = parseAnno(html, id, y); fetched++;
      B.st[id] = [now, a.m.some(Boolean) ? a.m : null, a.code, a.name, a.reg];
    } catch (e) {}
  }));
  B.at = now;
  if (fetched) await env.ARCHIVE.put('rk:' + y, JSON.stringify(B));
  return { y, left: Math.max(0, todo.length - fetched), done: fetched, total: ids.length };
}
// ===== ANOMALIE: griglie mensili NOAA PSL (OPeNDAP), area italiana =====
// t: GHCN-CAMS temperatura media mensile 0,5° (dal 1948); p: PREC/L precipitazione 0,5° (dal 1948, mm/giorno)
const PSL = {
  t: 'https://psl.noaa.gov/thredds/dodsC/Datasets/ghcncams/air.mon.mean.nc', tv: 'air',
  p: 'https://psl.noaa.gov/thredds/dodsC/Datasets/precl/0.5deg/precip.mon.mean.0.5x0.5.nc', pv: 'precip'
};
const PSL_BOX = { la0: 35.5, la1: 47.75, lo0: 5.5, lo1: 19.25 };
async function pslGrid(ctx, ds) {   // indici della griglia e numero di mesi disponibili
  const r = await cached(ctx, 'pslg2:' + ds, 86400, async () => {
    const dds = await (await fetch(PSL[ds] + '.dds', { headers: UA, signal: AbortSignal.timeout(20000) })).text();
    const nt = +(dds.match(/time\s*=\s*(\d+)\]/) || [])[1];
    const ax = await (await fetch(PSL[ds] + '.ascii?lat,lon', { headers: UA, signal: AbortSignal.timeout(20000) })).text();
    const arr = name => { const m = ax.match(new RegExp('^' + name + '\\[\\d+\\]\\s*\\n([^\\n]+)', 'm')); return m ? m[1].split(',').map(Number) : []; };
    const lat = arr('lat'), lon = arr('lon');
    if (!nt || !lat.length || !lon.length) return json({ error: 'griglia non leggibile' }, 502);
    const li = lat.map((v, i) => [v, i]).filter(([v]) => v >= PSL_BOX.la0 && v <= PSL_BOX.la1).map(x => x[1]);
    const lj = lon.map((v, i) => [v > 180 ? v - 360 : v, i]).filter(([v]) => v >= PSL_BOX.lo0 && v <= PSL_BOX.lo1).map(x => x[1]);
    const i0 = Math.min(...li), i1 = Math.max(...li), j0 = Math.min(...lj), j1 = Math.max(...lj);
    return json({ nt, i0, i1, j0, j1, lat: lat.slice(i0, i1 + 1), lon: lon.slice(j0, j1 + 1).map(v => v > 180 ? v - 360 : v) });
  });
  if (!r.ok) throw new Error('griglia');
  return r.json();
}
// valori della variabile per gli indici di tempo t0:passo:t1 -> array [tempo][lat][lon]
async function pslData(ds, g, t0, st, t1) {
  const u = `${PSL[ds]}.ascii?${PSL[ds + 'v']}[${t0}:${st}:${t1}][${g.i0}:${g.i1}][${g.j0}:${g.j1}]`;
  const txt = await (await fetch(u, { headers: UA, signal: AbortSignal.timeout(25000) })).text();
  const out = [];
  for (const m of txt.matchAll(/^\[(\d+)\]\[(\d+)\],\s*([^\n]+)$/gm)) {
    const t = +m[1], i = +m[2];
    ((out[t] = out[t] || [])[i] = m[3].split(',').map(x => { const v = parseFloat(x); return !isFinite(v) || Math.abs(v) > 1e5 ? null : v; }));
  }
  if (!out.length) throw new Error('dati non leggibili');
  return out;
}
const tIdx = (y, m) => (y - 1948) * 12 + (m - 1);
// ===== ALTRE RETI: METAR (mondo), SwissMetNet (Svizzera), TAWES (Austria), in un formato comune =====
// st: { id, n: nome, lat, lon, alt, ts: ms, T, DP, UR, W: vento km/h, G: raffica km/h, D: direzione °, P: pressione al livello del mare hPa, R10: pioggia 10 min mm, raw }
const rh = (t, d) => t == null || d == null ? null : Math.round(100 * Math.exp(17.625 * d / (243.04 + d)) / Math.exp(17.625 * t / (243.04 + t)));
async function netMetar(b) {
  const r = await fetch(`https://aviationweather.gov/api/data/metar?bbox=${b.join(',')}&format=json`, { headers: UA, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error('metar ' + r.status);
  const a = await r.json(), kt = 1.852;
  return (Array.isArray(a) ? a : []).filter(m => m.lat != null && m.lon != null).map(m => ({
    id: m.icaoId, n: (m.name || m.icaoId).replace(/,\s*[A-Z]{2}$/, ''), lat: m.lat, lon: m.lon, alt: m.elev,
    ts: m.obsTime ? m.obsTime * 1000 : Date.parse(m.reportTime),
    T: m.temp ?? null, DP: m.dewp ?? null, UR: rh(m.temp, m.dewp),
    W: typeof m.wspd === 'number' ? Math.round(m.wspd * kt) : null, G: typeof m.wgst === 'number' ? Math.round(m.wgst * kt) : null,
    D: typeof m.wdir === 'number' ? m.wdir : null, P: m.slp ?? m.altim ?? null, R10: null, raw: m.rawOb
  }));
}
async function netSwiss(ctx) {
  const metaRes = await cached(ctx, 'net:ch:meta', 86400, async () => new Response(await getText('https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/ogd-smn_meta_stations.csv'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
  const meta = {}, ml = (await metaRes.text()).trim().split(/\r?\n/), mh = ml[0].split(';');
  const ix = k => mh.indexOf(k);
  for (const line of ml.slice(1)) { const c = line.split(';'); meta[c[ix('station_abbr')]] = { n: c[ix('station_name')], lat: +c[ix('station_coordinates_wgs84_lat')], lon: +c[ix('station_coordinates_wgs84_lon')], alt: +c[ix('station_height_masl')] }; }
  const dl = (await getText('https://data.geo.admin.ch/ch.meteoschweiz.messwerte-aktuell/VQHA80.csv')).trim().split(/\r?\n/), dh = dl[0].split(';');
  const v = (c, k) => { const i = dh.indexOf(k); return i < 0 ? null : fnum(c[i]); };
  const out = [];
  for (const line of dl.slice(1)) {
    const c = line.split(';'), m = meta[c[0]]; if (!m || !isFinite(m.lat)) continue;
    const d = c[1]; const ts = Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8), +d.slice(8, 10), +d.slice(10, 12));
    out.push({ id: c[0], n: m.n, lat: m.lat, lon: m.lon, alt: m.alt, ts, T: v(c, 'tre200s0'), DP: v(c, 'tde200s0'), UR: v(c, 'ure200s0'), W: v(c, 'fu3010z0'), G: v(c, 'fu3010z1'), D: v(c, 'dkl010z0'), P: v(c, 'pp0qffs0'), R10: v(c, 'rre150z0') });
  }
  return out;
}
async function netAustria(ctx) {
  const metaRes = await cached(ctx, 'net:at:meta', 86400, async () => {
    const r = await fetch('https://dataset.api.hub.geosphere.at/v1/station/current/tawes-v1-10min/metadata', { signal: AbortSignal.timeout(20000) });
    if (!r.ok) return new Response('errore', { status: 502 });
    const j = await r.json();
    return json(j.stations.filter(x => x.is_active).map(x => ({ id: x.id, n: x.name, lat: x.lat, lon: x.lon, alt: x.altitude })), 200, 86400);
  });
  if (!metaRes.ok) throw new Error('meta');
  const meta = await metaRes.clone().json(), byId = Object.fromEntries(meta.map(x => [String(x.id), x]));
  const r = await fetch('https://dataset.api.hub.geosphere.at/v1/station/current/tawes-v1-10min?parameters=TL,TP,RF,FF,FFX,DD,PRED,RR&station_ids=' + meta.map(x => x.id).join(','), { signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error('at ' + r.status);
  const j = await r.json(), tss = (j.timestamps || []).map(t => Date.parse(t));
  const ms = 3.6;
  return (j.features || []).map(f => {
    const P = f.properties.parameters, id = String(f.properties.station), m = byId[id] || {};
    let k = -1; for (let i = tss.length - 1; i >= 0; i--) if (P.TL && P.TL.data[i] != null) { k = i; break; }
    if (k < 0) return null;
    const g = n => P[n] && P[n].data[k] != null ? P[n].data[k] : null;
    return { id, n: m.n || id, lat: f.geometry.coordinates[1], lon: f.geometry.coordinates[0], alt: m.alt, ts: tss[k], T: g('TL'), DP: g('TP'), UR: g('RF'),
      W: g('FF') != null ? Math.round(g('FF') * ms) : null, G: g('FFX') != null ? Math.round(g('FFX') * ms) : null, D: g('DD'), P: g('PRED'), R10: g('RR') };
  }).filter(Boolean);
}
const romeDate = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
// media 1991-2020 della pioggia annua e di quella dal 1° gennaio al giorno prima di oggi, dalla rianalisi europea CERRA (Open-Meteo, griglia ~5 km; ERA5 se CERRA non ha dati)
async function normals(ctx, lat, lon, M, D, alt) {
  // coordinate della stazione (non arrotondate al decimo: in montagna 5 km spostano su un crinale) e quota della stazione:
  // con cell_selection=land Open-Meteo sceglie tra le celle vicine quella di quota simile
  const la = lat.toFixed(3), lo = lon.toFixed(3), el = isFinite(alt) && alt > -50 && alt < 5000 ? Math.round(alt / 25) * 25 : null;
  const r = await cached(ctx, `norm4:${la},${lo},${el}`, 30 * 86400, async () => {
    let d = null, model = '';
    for (const m of ['cerra', 'era5']) {
      const up = await fetch(`https://archive-api.open-meteo.com/v1/archive?latitude=${la}&longitude=${lo}${el != null ? '&elevation=' + el : ''}&cell_selection=land&start_date=1991-01-01&end_date=2020-12-31&daily=precipitation_sum&models=${m}&timezone=Europe%2FRome`, { signal: AbortSignal.timeout(25000) });
      if (!up.ok) continue;
      const dd = (await up.json()).daily;
      if (dd && dd.precipitation_sum && dd.precipitation_sum.some(v => v != null)) { d = dd; model = m; break; }
    }
    if (!d) return new Response('errore', { status: 502 });   // non va in cache
    // somma per anno e per giorno dell'anno (mese*100+giorno), così il confronto vale anche negli anni bisestili
    const byMd = {}, years = {};
    d.time.forEach((t, i) => {
      const v = d.precipitation_sum[i]; if (v == null) return;
      const y = t.slice(0, 4), md = +t.slice(5, 7) * 100 + +t.slice(8, 10);
      years[y] = (years[y] || 0) + v; byMd[md] = (byMd[md] || 0) + v;
    });
    const n = Object.keys(years).length;
    const md = Object.fromEntries(Object.entries(byMd).map(([k, v]) => [k, Math.round(v / n * 100) / 100]));
    return json({ annual: Math.round(Object.values(years).reduce((a, b) => a + b, 0) / n), md, n, model }, 200, 30 * 86400);
  });
  if (!r.ok) return null;
  const j = await r.clone().json(), lim = M * 100 + D;
  let toDate = 0;
  for (const [k, v] of Object.entries(j.md)) if (+k < lim) toDate += v;
  return { annual: j.annual, toDate: Math.round(toDate), years: j.n, src: (j.model === 'cerra' ? 'CERRA' : 'ERA5') + ' 1991-2020' };
}

const QC_KEY = 'qc:state', H = 3600e3;
const QC_DIRS = new Set(['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']);
let qcCheckedAt = 0;
async function qcUpdate(env, data, force) {
  if (!env.ARCHIVE) return;
  const now = Date.now();
  const raw = await env.ARCHIVE.get(QC_KEY);
  const S = raw ? JSON.parse(raw) : { start: now, last: 0, st: {} };
  if (!force && now - S.last < 25 * 60e3) return;
  if (!data) data = await (await fetch(SOURCE, { headers: UA })).json();
  S.last = now;
  for (const st of data.rete || []) {
    const id = String(st.ID || ''); if (!id) continue;
    const s = S.st[id] || (S.st[id] = {});
    const ts = (st.Giorno || '') + ' ' + (st.Ora || '');
    s.seen = now;
    if (s.ts === ts) continue;                       // nessun dato nuovo dall'ultima volta
    s.ts = ts;
    // storico breve della pressione (ultime 5 ore) per le isallobare
    const pr = fnum(st.PR);
    s.ph = (s.ph || []).filter(x => now - x[0] < 5 * H);
    if (pr != null && pr >= 950 && pr <= 1060) s.ph.push([now, pr]);
    const dir = String(st.WIND_DIR || '').trim().toUpperCase().replace(/O/g, 'W');
    const w = fnum(st.WIND), t = fnum(st.T), u = fnum(st.UR);
    if (QC_DIRS.has(dir)) { if (s.d !== dir) { s.d = dir; s.ds = now; } } else { s.d = null; s.ds = null; }
    if (w != null) {
      if (w > 0) { s.wz = null; if (s.w !== w) { s.w = w; s.ws = now; } }
      else { if (!s.wz) s.wz = now; s.w = 0; s.ws = null; }
    }
    if (t != null && s.t !== t) { s.t = t; s.tc = now; }
    if (u != null && s.u !== u) { s.u = u; s.uc = now; }
  }
  for (const id in S.st) if (now - S.st[id].seen > 7 * 24 * H) delete S.st[id];
  await env.ARCHIVE.put(QC_KEY, JSON.stringify(S));
}
function qcFlags(S) {
  const now = Date.now(), out = {};
  for (const [id, s] of Object.entries(S.st || {})) {
    const f = [];
    if (s.ds && now - s.ds > 48 * H) f.push('wdir');               // direzione del vento sempre uguale da 48 ore
    if (s.wz && now - s.wz > 48 * H) f.push('wind0');              // anemometro fermo a zero da 48 ore
    if (s.ws && s.w > 0 && now - s.ws > 24 * H) f.push('windc');   // velocità sempre identica da 24 ore
    if (s.tc && now - s.tc > 12 * H) f.push('Tstk');               // temperatura identica da 12 ore
    if (s.uc && s.u < 100 && now - s.uc > 24 * H) f.push('URstk'); // umidità identica da 24 ore (escluso 100%: nebbia)
    if (f.length) out[id] = f;
  }
  return out;
}

function withCors(res) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(CORS)) out.headers.set(k, v);
  return out;
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (request.method !== 'GET') return new Response('Metodo non ammesso', { status: 405, headers: CORS });
    const url = new URL(request.url);
    const p = url.pathname;

    if (p === '/cam' || p === '/camok') {
      const u = (url.searchParams.get('u') || '').trim();
      if (!(await camAllowed(ctx, u))) return new Response('Webcam non presente nella rete Meteo4', { status: 404, headers: CORS });
      const https = u.startsWith('//') ? 'https:' + u : u.replace(/^http:/, 'https:');
      const http = u.startsWith('//') ? 'http:' + u : u;
      if (p === '/camok') {
        const res = await cached(ctx, 'camok:' + u, 1800, async () => {
          let r = await tryImage(https); if (r) { r.body.cancel(); return json({ ok: true, https: true }); }
          r = await tryImage(http); if (r) { r.body.cancel(); return json({ ok: true, https: false }); }
          return json({ ok: false });
        });
        return withCors(res);
      }
      const res = await cached(ctx, 'cam:' + u, 60, async () => {
        const r = (await tryImage(http)) || (await tryImage(https));
        if (!r) return new Response('Foto non disponibile', { status: 502 });
        return new Response(r.body, { headers: { 'Content-Type': r.headers.get('Content-Type') } });
      });
      return res.ok ? withCors(res) : new Response('Foto non disponibile', { status: 502, headers: CORS });
    }

    // /pcn?map=NOME&...parametri WMS: mappe del Geoportale Nazionale (solo http, quindi passano da qui), cache 30 giorni.
    // Solo le mappe elencate in PCN_MAPS e solo richieste GetMap/GetCapabilities
    if (p === '/pcn') {
      const mp = url.searchParams.get('map') || '';
      const m = PCN_MAPS[mp] || (/^\/ms_ogc\/WMS_v1\.3\/(raster|Vettoriali)\/[A-Za-z0-9_]+\.map$/.test(mp) ? mp : '');
      const req = (url.searchParams.get('request') || url.searchParams.get('REQUEST') || '').toLowerCase();
      if (!m || (req !== 'getmap' && req !== 'getcapabilities')) return new Response('Mappa non ammessa', { status: 404, headers: CORS });
      const q = new URLSearchParams(url.searchParams); q.delete('map');
      const target = 'http://wms.pcn.minambiente.it/ogc?map=' + m + '&' + q.toString();
      const res = await cached(ctx, 'pcn:' + target, req === 'getmap' ? 2592000 : 86400, async () => {
        const r = await fetch(target, { headers: UA });
        if (!r.ok) return new Response('Geoportale Nazionale: ' + r.status, { status: 502 });
        return new Response(r.body, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'image/png' } });
      });
      return withCors(res);
    }

    if (p === '/dpc') {
      const res = await cached(ctx, 'dpc', 900, async () => {
        const r = await fetch('https://mappe.protezionecivile.gov.it/page-data/it/mappe-rischi/bollettino-di-criticita/page-data.json', { headers: UA });
        const t = r.ok ? await r.text() : '';
        const m = t.match(/field_data_bollettino"\s*:\s*"(\d{8}_\d{4})"/);
        return m ? json({ id: m[1] }) : json({ error: 'bollettino non trovato' }, 502);
      });
      return withCors(res);
    }

    if (p === '/fc') {
      const lat = +url.searchParams.get('lat'), lon = +url.searchParams.get('lon');
      if (!isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return json({ error: 'coordinate non valide' }, 400, 0);
      // arrotondo a ~2 km: stazioni vicine condividono la stessa previsione e la cache
      const la = lat.toFixed(2), lo = lon.toFixed(2);
      const res = await cached(ctx, 'fc:' + (env.MB_KEY ? 'mb' : 'om') + ':' + la + ',' + lo, 3600, async () => {
        if (env.MB_KEY) {
          try { return json({ src: 'meteoblue', days: await forecastMeteoblue(la, lo, env.MB_KEY) }); } catch (e) {}
        }
        try { return json({ src: 'Open-Meteo', days: await forecastOpenMeteo(la, lo) }); }
        catch (e) { return json({ error: 'previsione non disponibile' }, 502); }
      });
      return withCors(res);
    }

    if (p === '/day') {
      const d = url.searchParams.get('d') || '';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return json({ error: 'data non valida' }, 400, 0);
      if (env.ARCHIVE) {
        const v = await env.ARCHIVE.get('day:' + d);
        if (v) return new Response(`{"d":"${d}","full":true,"src":"archivio","rows":${v}}`, { headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=86400' } });
      }
      const res = await cached(ctx, 'ieri2', 1800, async () => {
        try { const day = await archiveYesterday(env); return json(day); } catch (e) { return json({ error: String(e.message || e) }, 502); }
      });
      if (res.ok) {
        const day = await res.clone().json();
        if (day.d === d) {
          if (env.ARCHIVE) ctx.waitUntil(env.ARCHIVE.put('day:' + d, JSON.stringify(day.rows)));   // l'archivio si riempie anche senza Cron
          return withCors(json({ d, full: true, src: 'ieri', rows: day.rows }, 200, 1800));
        }
      }
      return json({ d, full: false, archive: !!env.ARCHIVE }, 200, 600);
    }

    if (p === '/month') {
      const id = parseInt(url.searchParams.get('id'), 10), y = parseInt(url.searchParams.get('y'), 10), m = parseInt(url.searchParams.get('m'), 10);
      if (!(id > 0) || !(y >= 1985 && y <= 2100) || !(m >= 1 && m <= 12)) return json({ error: 'parametri non validi' }, 400, 0);
      return withCors(await monthRes(ctx, id, y, m));
    }

    if (p === '/radpt') {
      // radar della Protezione Civile in un punto: riflettività VMI (dBZ) e intensità di pioggia SRI (mm/h) dell'ultima immagine
      const lat = +url.searchParams.get('lat'), lon = +url.searchParams.get('lon');
      if (!(lat > 35 && lat < 48 && lon > 6 && lon < 19.5)) return json({ error: 'fuori dalla copertura del radar italiano' }, 400, 3600);
      const la = lat.toFixed(2), lo = lon.toFixed(2);
      const res = await cached(ctx, `radpt:${la},${lo}`, 180, async () => {
        const one = async type => {
          const lp = await cached(ctx, 'radlast:' + type, 120, async () => {
            const r = await fetch('https://radar-api.protezionecivile.it/findLastProductByType?type=' + type, { headers: UA, signal: AbortSignal.timeout(10000) });
            return r.ok ? new Response(await r.text(), { headers: { 'Content-Type': 'application/json' } }) : new Response('x', { status: 502 });
          });
          if (!lp.ok) return { v: null, t: null };
          const t = (await lp.clone().json()).lastProducts?.[0]?.time;
          if (!t) return { v: null, t: null };
          const d = 0.01, u = `https://radar-geowebcache.protezionecivile.it/service/wms?service=WMS&version=1.1.1&request=GetFeatureInfo&layers=radar:${type.toLowerCase()}&query_layers=radar:${type.toLowerCase()}&styles=&srs=EPSG:4326&bbox=${lon - d},${lat - d},${lon + d},${lat + d}&width=3&height=3&x=1&y=1&info_format=application/json&time=${new Date(t).toISOString()}`;
          const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(10000) });
          if (!r.ok) return { v: null, t };
          let v = null;
          try {
            const j = await r.json(), pr = j.features?.[0]?.properties || {};
            for (const x of Object.values(pr)) { const n = typeof x === 'number' ? x : parseFloat(x); if (isFinite(n)) { v = n; break; } }
          } catch (e) {}
          if (v != null && (v < -30 || v > 500)) v = null;          // valori di riempimento (nessun dato)
          return { v, t };
        };
        try {
          const [vmi, sri] = await Promise.all([one('VMI'), one('SRI')]);
          return json({ dbz: vmi.v, mmh: sri.v, t: vmi.t || sri.t }, 200, 180);
        } catch (e) { return json({ error: 'radar non raggiungibile' }, 502, 0); }
      });
      return withCors(res);
    }

    if (p === '/net') {
      const src = url.searchParams.get('src');
      const NET = { metar: 'METAR (NOAA Aviation Weather Center)', ch: 'MeteoSvizzera – SwissMetNet (Source: MeteoSwiss)', at: 'GeoSphere Austria – TAWES (CC BY 4.0)' };
      if (!NET[src]) return json({ error: 'rete non valida' }, 400, 0);
      let key = 'net2:' + src, b = null;
      if (src === 'metar') {
        // tessere di 10°: i client chiedono le tessere della vista, la cache è condivisa
        const la = parseInt(url.searchParams.get('la'), 10), lo = parseInt(url.searchParams.get('lo'), 10);
        if (!(la % 10 === 0 && lo % 10 === 0 && la >= -90 && la < 90 && lo >= -180 && lo < 180)) return json({ error: 'tessera non valida' }, 400, 0);
        b = [la, lo, la + 10, lo + 10]; key += ':' + la + ',' + lo;
      }
      const res = await cached(ctx, key, 600, async () => {
        try {
          const st = src === 'metar' ? await netMetar(b) : src === 'ch' ? await netSwiss(ctx) : await netAustria(ctx);
          return json({ src, name: NET[src], t: Date.now(), st }, 200, 600);
        } catch (e) { return json({ error: 'rete non raggiungibile' }, 502, 0); }
      });
      return withCors(res);
    }

    if (p === '/stats') {
      // dati giornalieri completi per le statistiche: un mese (m) o un anno intero (senza m)
      const id = parseInt(url.searchParams.get('id'), 10), y = parseInt(url.searchParams.get('y'), 10), m = parseInt(url.searchParams.get('m'), 10);
      if (!(id > 0) || !(y >= 1985 && y <= 2100) || (url.searchParams.has('m') && !(m >= 1 && m <= 12))) return json({ error: 'parametri non validi' }, 400, 0);
      const [Y, M] = romeDate().split('-').map(Number);
      if (y > Y || (y === Y && m > M)) return json({ id, y, days: {}, years: [] }, 200, 600);
      const list = m ? [m] : Array.from({ length: y === Y ? M : 12 }, (_, i) => i + 1);
      const parts = await Promise.all(list.map(mm => monthFull(ctx, id, y, mm).then(r => r.ok ? r.json() : null).catch(() => null)));
      if (parts.every(x => !x)) return json({ error: 'Meteo4 non raggiungibile' }, 502, 0);
      const days = {}; let years = [];
      parts.forEach((pt, i) => {
        if (!pt) return;
        if (pt.years && pt.years.length) years = pt.years;
        for (const [d, v] of Object.entries(pt.days || {})) days[String(list[i]).padStart(2, '0') + '-' + String(d).padStart(2, '0')] = v;
      });
      const past = y < Y || (m && (y < Y || m < M));
      return json({ id, y, m: m || null, days, years, missing: parts.filter(x => !x).length }, 200, past ? 86400 : 900);
    }

    if (p === '/anno') {
      const id = parseInt(url.searchParams.get('id'), 10), y = parseInt(url.searchParams.get('y'), 10);
      if (!(id > 0) || !(y >= 1985 && y <= 2100)) return json({ error: 'parametri non validi' }, 400, 0);
      return withCors(await annoRes(ctx, id, y));
    }

    if (p === '/stlist') {
      const pg = parseInt(url.searchParams.get('p'), 10);
      if (!(pg >= 0 && pg < 200)) return json({ error: 'parametri non validi' }, 400, 0);
      return withCors(await stList(ctx, pg));
    }

    if (p === '/rk') {
      // classifica di un anno: riepiloghi mensili di tutte le stazioni {st: {id: [agg., mesi, codice, nome, regione]}}
      const y = parseInt(url.searchParams.get('y'), 10);
      if (!env.ARCHIVE) return json({ error: 'archivio non configurato' }, 501, 0);
      if (!(y >= 1985 && y <= 2100)) return json({ error: 'parametri non validi' }, 400, 0);
      const v = await env.ARCHIVE.get('rk:' + y);
      return new Response(v || `{"y":${y},"st":{}}`, { headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=' + (y < +romeDate().slice(0, 4) ? 21600 : 120) } });
    }

    if (p === '/rkstep') {
      // aggiorna un pezzo della classifica dell'anno (fino a 25 stazioni per chiamata)
      const y = parseInt(url.searchParams.get('y'), 10), Y = +romeDate().slice(0, 4);
      if (!env.ARCHIVE) return json({ error: 'archivio non configurato' }, 501, 0);
      const ids = (url.searchParams.get('ids') || '').split(',').map(x => parseInt(x, 10)).filter(x => x > 0).slice(0, 40);
      if (!(y >= 1985 && y <= Y) || (!ids.length && y < Y - 1)) return json({ error: 'anno non aggiornabile' }, 400, 0);
      try { return json(await rkStep(env, ctx, y, ids.length ? ids : null), 200, 0); } catch (e) { return json({ error: String(e.message || e) }, 502, 0); }
    }

    if (p === '/anom') {
      // campo mensile e media trentennale (1961-1990 o 1991-2020) sull'Italia: ds=t (°C) o p (mm/mese)
      const ds = url.searchParams.get('ds'), b = parseInt(url.searchParams.get('b'), 10);
      const y = parseInt(url.searchParams.get('y'), 10), m = parseInt(url.searchParams.get('m'), 10);
      if (!PSL[ds]) return json({ error: 'parametri non validi' }, 400, 0);
      try {
        const g = await pslGrid(ctx, ds);
        const last = g.nt - 1, ly = 1948 + Math.floor(last / 12), lm = last % 12 + 1;
        if (url.searchParams.has('info')) return json({ ds, last: [ly, lm] }, 200, 3600);
        if (![1961, 1991].includes(b) || !(y >= 1948) || !(m >= 1 && m <= 12)) return json({ error: 'parametri non validi' }, 400, 0);
        const t = tIdx(y, m);
        if (t > last) return json({ error: 'mese non ancora disponibile', last: [ly, lm] }, 404, 3600);
        const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
        const conv = ds === 'p' ? (v, d) => v == null ? null : Math.round(v * d * 10) / 10 : v => v == null ? null : Math.round(v * 100) / 100;
        const nres = await cached(ctx, `pslnorm1:${ds}:${b}:${m}`, 30 * 86400, async () => {
          const d = await pslData(ds, g, tIdx(b, m), 12, tIdx(b + 29, m));
          const dm = new Date(Date.UTC(2001, m, 0)).getUTCDate();
          const nrm = d[0].map((row, i) => row.map((_, j) => { const v = d.map(T => T && T[i] ? T[i][j] : null).filter(x => x != null); return v.length >= 20 ? conv(v.reduce((a, c) => a + c, 0) / v.length, dm) : null; }));
          return json({ nrm });
        });
        const vres = await cached(ctx, `pslval1:${ds}:${y}:${m}`, t < last - 2 ? 30 * 86400 : 86400, async () => {
          const d = await pslData(ds, g, t, 1, t);
          return json({ val: d[0].map(row => row.map(v => conv(v, days))) });
        });
        if (!nres.ok || !vres.ok) throw new Error('NOAA');
        const { nrm } = await nres.json(), { val } = await vres.json();
        return json({ ds, b, y, m, lat: g.lat, lon: g.lon, val, nrm, last: [ly, lm] }, 200, 3600);
      } catch (e) { return json({ error: 'NOAA non raggiungibile: ' + (e.message || e) }, 502, 0); }
    }

    if (p === '/odhcam') {
      // webcam dell'Open Data Hub (NOI Techpark, Alto Adige e Dolomiti) in forma compatta: [nome, lat, lon, quota, foto, pagina, titolare]
      const res = await cached(ctx, 'odhcam1', 12 * 3600, async () => {
        try {
          const r = await fetch('https://tourism.api.opendatahub.com/v1/WebcamInfo?pagesize=5000&active=true&removenullvalues=true&fields=Id,Shortname,GpsInfo,ImageGallery,Webcamurl,LicenseInfo', { headers: UA, signal: AbortSignal.timeout(25000) });
          if (!r.ok) throw new Error('ODH ' + r.status);
          const j = await r.json(), out = [];
          for (const w of j.Items || []) {
            const g = (w.GpsInfo || [])[0], img = ((w.ImageGallery || [])[0] || {}).ImageUrl;
            if (!g || g.Latitude == null || !img) continue;
            out.push([w.Shortname || 'Webcam', +g.Latitude.toFixed(5), +g.Longitude.toFixed(5), g.Altitude ?? null, String(img).replace(/^http:/, 'https:'),
              w.Webcamurl ? String(w.Webcamurl) : null, ((w.LicenseInfo || {}).LicenseHolder || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')]);
          }
          return json({ at: Date.now(), cams: out });
        } catch (e) { return json({ error: 'Open Data Hub non raggiungibile' }, 502); }
      });
      return withCors(res);
    }

    if (p === '/ytd') {
      // pioggia dal 1° gennaio (dati giornalieri Meteo4, oggi escluso) e media 1991-2020 dello stesso periodo (rianalisi CERRA, Open-Meteo)
      const id = parseInt(url.searchParams.get('id'), 10), lat = +url.searchParams.get('lat'), lon = +url.searchParams.get('lon'), alt = parseFloat(url.searchParams.get('alt'));
      if (!(id > 0) || !isFinite(lat) || !isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return json({ error: 'parametri non validi' }, 400, 0);
      const today = romeDate(), [Y, M, D] = today.split('-').map(Number);
      const res = await cached(ctx, `ytd5:${id}:${today}:${isFinite(alt) ? Math.round(alt) : ''}:${url.searchParams.get('norm') === '1' ? 'n' : ''}`, 3 * 3600, async () => {
        const months = await Promise.all(Array.from({ length: M }, (_, i) => monthRes(ctx, id, Y, i + 1).then(r => r.ok ? r.json() : null).catch(() => null)));
        let rain = 0, days = 0;
        months.forEach((mo, i) => {
          if (!mo || !mo.days) return;
          for (const [d, v] of Object.entries(mo.days)) {
            if (i + 1 === M && +d >= D) continue;                 // oggi lo aggiunge l'app con il dato in tempo reale
            if (v[3] != null) { rain += v[3]; days++; }
          }
        });
        const doy = Math.round((Date.UTC(Y, M - 1, D) - Date.UTC(Y, 0, 1)) / 864e5);   // giorni completi trascorsi
        let normal = null;
        if (url.searchParams.get('norm') === '1') try { normal = await normals(ctx, lat, lon, M, D, alt); } catch (e) {}   // la rianalisi solo se chiesta: pesa sui limiti di Open-Meteo
        return json({ id, y: Y, through: doy, days, rain: Math.round(rain * 10) / 10, normal });
      });
      return withCors(res);
    }

    // mappe interpolate di MeteoTrentinoAltoAdige (meteoblue): temperatura e tipo di precipitazione, con i file per i valori al tocco.
    // Il sito non manda le intestazioni CORS: passano da qui. I nomi dei file restano uguali a ogni aggiornamento, quindi
    // i metadati si tengono 60 s e le immagini e i file "hover" si tengono per versione (v = updated_at_utc dei metadati)
    // GDACS (JRC/ONU): elenco RSS degli eventi degli ultimi 7 giorni; il sito non manda le intestazioni CORS
    // MeteoAlarm (allerte ufficiali europee): feed JSON di un Paese, ridotto alle allerte con tipo, livello, validità e codice
    // dell'area (EMMA_ID). Il sito non manda le intestazioni CORS. Si tengono solo i testi in inglese o nella lingua locale
    if (p === '/meteoalarm') {
      const c = (url.searchParams.get('c') || '').toLowerCase();
      if (!/^[a-z-]{4,24}$/.test(c)) return json({ error: 'Paese non valido' }, 400, 0);
      const key = 'https://cache.meteo4/meteoalarm/' + c;
      const hit = await caches.default.match(key);
      if (hit) return withCors(hit);
      const up = await fetch(`https://feeds.meteoalarm.org/api/v1/warnings/feeds-${c}`, { headers: UA, signal: AbortSignal.timeout(25000) });
      if (!up.ok) return json({ error: 'MeteoAlarm non raggiungibile' }, 502, 0);
      const j = await up.json(), out = [], now = Date.now();
      for (const w of j.warnings || []){
        const infos = (w.alert && w.alert.info) || [];
        const pick = infos.find(i => /^it/i.test(i.language || '')) || infos.find(i => /^en/i.test(i.language || '')) || infos[0];
        if (!pick) continue;
        const par = n => ((pick.parameter || []).find(x => x.valueName === n) || {}).value || '';
        const exp = Date.parse(pick.expires); if (isFinite(exp) && exp < now) continue;
        const codes = []; for (const a of pick.area || []) for (const g of a.geocode || []) if (g.valueName === 'EMMA_ID') codes.push(g.value);
        out.push({ t: parseInt(par('awareness_type')) || 0, l: parseInt(par('awareness_level')) || 0, on: pick.onset || pick.effective, ex: pick.expires,
          ev: pick.event || '', hd: pick.headline || '', ds: (pick.description || '').slice(0, 600), ar: (pick.area || []).map(a => a.areaDesc).join(', '), c: codes, lang: pick.language });
      }
      const res = new Response(JSON.stringify({ w: out }), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=600' } });
      ctx.waitUntil(caches.default.put(key, res.clone()));
      return withCors(res);
    }

    // radiosondaggio ufficiale (Università del Wyoming, archivio mondiale WMO): livelli standard in JSON
    // /raob?id=16080&t=2026-12-13T12  (t: data e ora UTC del lancio, 00 o 12)
    if (p === '/raob') {
      const id = (url.searchParams.get('id') || '').replace(/\D/g, '').slice(0, 5), t = (url.searchParams.get('t') || '').slice(0, 13);
      if (id.length !== 5 || !/^\d{4}-\d{2}-\d{2}T\d{2}$/.test(t)) return json({ error: 'parametri non validi' }, 400, 0);
      const res = await cachedJson(ctx, `raob2:${id}:${t}`, 12 * 3600, async () => {
        // prima l'interfaccia nuova del Wyoming, poi quella vecchia (cgi-bin)
        const [d, hh] = t.split('T'), [Y, M, D] = d.split('-');
        const urls = [`https://weather.uwyo.edu/wsgi/sounding?datetime=${d}%20${hh}:00:00&id=${id}&src=UNKNOWN&type=TEXT:LIST`,
          `https://weather.uwyo.edu/cgi-bin/sounding?region=europe&TYPE=TEXT%3ALIST&YEAR=${Y}&MONTH=${M}&FROM=${D}${hh}&TO=${D}${hh}&STNM=${id}`];
        let txt = '', dbg = [];
        for (const u of urls){
          try { const up = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Meteo4-Mappa)', 'Accept': 'text/html,text/plain,*/*' }, signal: AbortSignal.timeout(25000) });
            const tx = await up.text(); dbg.push(up.status + ':' + tx.length); if (/\n\s*\d{3,4}\.\d\s+\d+/.test(tx)){ txt = tx; break; } if (!txt) txt = tx; } catch(e){ dbg.push('err'); }
        }
        const pre = (txt.match(/<pre>([\s\S]*?)<\/pre>/i) || [, txt])[1];
        const lv = [];
        for (const line of pre.split('\n')){
          const c = line.trim().split(/\s+/).map(Number);
          if (c.length >= 8 && c.every(x => isFinite(x)) && c[0] > 50 && c[0] < 1100) lv.push({ p: c[0], z: c[1], t: c[2], td: c[3], rh: c[4], dir: c[6], kn: c[7] });
        }
        return { id, t, n: lv.length, lv, raw: lv.length ? undefined : txt.slice(0, 300), dbg: lv.length ? undefined : dbg.join(' '), nocache: !lv.length || undefined };
      });
      return json(res, 200, 3600);
    }

    // riconoscimento del software delle stazioni private (serve per sapere che tipo di vento mandano):
    // /swscan?u=url1|url2|...  (al massimo 8 siti): apre la pagina della stazione e, se non basta, i file dati tipici
    // (realtime.txt di Cumulus, clientraw.txt di Weather Display) e cerca le firme dei programmi
    if (p === '/swscan') {
      const urls = (url.searchParams.get('u') || '').split('|').filter(Boolean).slice(0, 8);
      const SIG = [['cumulus', /cumulus(mx)?\b|realtime\.txt|realtimegauges|steelseries.*cumulus/i], ['weatherdisplay', /weather[\s-]?display|clientraw\.txt|wdlive|wd-live/i], ['weewx', /weewx/i],
        ['meteotemplate', /meteotemplate/i], ['meteohub', /meteohub/i], ['meteobridge', /meteobridge/i], ['wswin', /wswin/i], ['weathercat', /weathercat/i], ['vws', /virtual weather station|\bvws\b/i],
        ['weatherlink', /weatherlink/i], ['wunderground', /wunderground/i], ['pywws', /pywws/i], ['meteoware', /meteoware/i], ['ecowitt', /ecowitt/i], ['weatherflow', /tempest|weatherflow/i],
        ['soluzionimeteo', /soluzionimeteo/i], ['meteosystem', /meteosystem/i], ['meteoproject', /meteoproject/i], ['meteonetwork', /meteonetwork/i]];
      const get = async (u, ms = 7000) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
        try { const r = await fetch(u, { signal: c.signal, redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0 (Meteo4 Mappa)' } }); const tx = r.ok ? (await r.text()).slice(0, 300000) : ''; return { ok: r.ok, st: r.status, tx, final: r.url }; }
        catch (e) { return { ok: false, st: 0, tx: '' }; } finally { clearTimeout(t); } };
      const out = await Promise.all(urls.map(async u => {
        const r = await get(u); const hits = [];
        const frames = [...r.tx.matchAll(/<i?frame[^>]+src=["']([^"']+)/gi)].map(m => m[1]).slice(0, 2);
        let txt = r.tx;
        for (const f of frames){ try { const fu = new URL(f, r.final || u).href; const fr = await get(fu, 5000); txt += fr.tx; } catch (e) {} }
        const gen = (txt.match(/<meta[^>]+name=["']generator["'][^>]+content=["']([^"']+)/i) || [])[1] || '';
        for (const [k, re] of SIG) if (re.test(txt) || re.test(gen) || re.test(r.final || '')) hits.push(k);
        let files = '';
        if (!hits.some(h => ['cumulus', 'weatherdisplay', 'weewx', 'meteotemplate', 'meteohub', 'meteobridge', 'wswin', 'weathercat', 'vws', 'pywws'].includes(h))){
          try { const base = new URL(r.final || u); const root = base.origin + '/';
            const rt = await get(root + 'realtime.txt', 4000); if (rt.ok && /^\d\d[\/.-]\d\d[\/.-]\d\d\s+\d\d:\d\d:\d\d\s+[-\d.]+\s+\d+/.test(rt.tx.trim())){ hits.push('cumulus'); files = 'realtime.txt'; }
            else { const cr = await get(root + 'clientraw.txt', 4000); if (cr.ok && /^12345\s/.test(cr.tx.trim())){ hits.push('weatherdisplay'); files = 'clientraw.txt'; } }
          } catch (e) {}
        }
        return { u, st: r.st, final: r.final || '', gen: gen.slice(0, 80), sw: [...new Set(hits)], files };
      }));
      return json(out);
    }

    // METAR dell'Italia e delle zone di confine: ultima osservazione completa e QNH delle ultime ore (tendenza della pressione)
    // /metarh?h=4   (riquadro 35,5-47,8 N, 5,5-19,5 E)
    if (p === '/metarh') {
      const h = Math.min(6, Math.max(1, +(url.searchParams.get('h') || 4)));
      const res = await cachedJson(ctx, `metarh3:${h}:${Math.floor(Date.now() / 6e5)}`, 900, async () => {
        const up = await fetch(`https://aviationweather.gov/api/data/metar?bbox=35.5,5.5,47.8,19.5&hours=${h}&format=json`, { headers: UA, signal: AbortSignal.timeout(25000) });
        const j = await up.json(), by = {};
        (Array.isArray(j) ? j : []).forEach(m => {
          const s2 = by[m.icaoId] = by[m.icaoId] || { id: m.icaoId, n: m.name, lat: m.lat, lon: m.lon, el: m.elev, q: [] };
          if (m.altim != null) s2.q.push([m.obsTime * 1000, m.altim]);
          if (!s2.ts || m.obsTime * 1000 > s2.ts) Object.assign(s2, { ts: m.obsTime * 1000, T: m.temp, DP: m.dewp, wd: m.wdir, ws: m.wspd, wg: m.wgst, vis: m.visib, wx: m.wxString || '', cl: (m.clouds || []).map(c => c.cover + (c.base != null ? c.base : '')).join(' '), raw: m.rawOb });
        });
        Object.values(by).forEach(s2 => s2.q.sort((x, y) => x[0] - y[0]));
        const st = Object.values(by); return { at: Date.now(), st, nocache: !st.length || undefined };
      });
      return json(res, 200, 600);
    }

    if (p === '/gdacs') {
      const t = url.searchParams.get('t') || '';
      if (!['fl', 'tc', 'eq', 'vo', 'dr', 'wf'].includes(t)) return json({ error: 'tipo non previsto' }, 400, 0);
      const key = 'https://cache.meteo4/gdacs/' + t;
      const hit = await caches.default.match(key);
      if (hit) return withCors(hit);
      const up = await fetch(`https://www.gdacs.org/xml/rss_${t}_7d.xml`, { headers: UA, signal: AbortSignal.timeout(30000) });
      if (!up.ok) return json({ error: 'GDACS non raggiungibile' }, 502, 0);
      const res = new Response(await up.text(), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=900' } });
      ctx.waitUntil(caches.default.put(key, res.clone()));
      return withCors(res);
    }

    if (p === '/mtaa') {
      const f = url.searchParams.get('f') || '', v = (url.searchParams.get('v') || '').slice(0, 40);
      const OK = ['temperature_latest.json', 'temperature_latest.png', 'temperature_hover.json', 'precip_type_latest.json', 'precip_type_latest.png', 'precip_type_hover.json'];
      if (!OK.includes(f)) return json({ error: 'file non previsto' }, 400, 0);
      const meta = f.endsWith('_latest.json');
      const key = 'https://cache.meteo4/mtaa/' + f + (meta ? '' : '@' + encodeURIComponent(v));
      const hit = await caches.default.match(key);
      if (hit) return withCors(hit);
      const up = await fetch('https://www.meteotrentinoaltoadige.it/meteoblue/' + f, { headers: UA, signal: AbortSignal.timeout(meta ? 15000 : 60000) });
      if (!up.ok) return json({ error: 'MeteoTrentinoAltoAdige non raggiungibile' }, 502, 0);
      const res = new Response(up.body, { headers: { 'Content-Type': f.endsWith('.png') ? 'image/png' : 'application/json', 'Cache-Control': 'public, max-age=' + (meta ? 60 : v ? 86400 : 300) } });
      ctx.waitUntil(caches.default.put(key, res.clone()));
      return withCors(res);
    }

    if (p === '/radarmeteo') {
      const hit = await caches.default.match('https://cache.meteo4/radarmeteo');
      if (hit) return withCors(hit);
      const up = await fetch(BASE + 'MappaLeaflet/scala_colori2.php', { headers: UA, signal: AbortSignal.timeout(15000) });
      if (!up.ok) return json({ error: 'Radarmeteo non raggiungibile' }, 502, 0);
      const buf = await up.arrayBuffer();
      const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-1', buf))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
      // ricordo quando l'immagine è cambiata l'ultima volta
      const key = 'https://cache.meteo4/radarmeteo-hash';
      const prev = await caches.default.match(key);
      let since = Date.now();
      if (prev) { const o = await prev.json(); if (o.hash === hash) since = o.since; }
      ctx.waitUntil(caches.default.put(key, new Response(JSON.stringify({ hash, since }), { headers: { 'Cache-Control': 'max-age=2592000' } })));
      const res = new Response(buf, { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=120', 'X-Changed': String(since), 'Access-Control-Expose-Headers': 'X-Changed' } });
      ctx.waitUntil(caches.default.put('https://cache.meteo4/radarmeteo', res.clone()));
      return withCors(res);
    }

    if (p === '/windy') {
      if (!env.WINDY_KEY) return json({ error: 'WINDY_KEY non configurata' }, 501, 0);
      const q = ['n', 's', 'e', 'w'].map(k => (+url.searchParams.get(k)).toFixed(2));
      // Windy accetta un'area massima di 22,5° x 45° allo zoom 4, dimezzata a ogni livello: si sceglie lo zoom adatto all'area
      const z = Math.max(4, Math.min(18, 4 + Math.floor(Math.log2(Math.min(45 / (Math.abs(q[2] - q[3]) || 0.01), 22.5 / (Math.abs(q[0] - q[1]) || 0.01))))));
      if (q.some(v => !isFinite(v))) return json({ error: 'bbox non valido' }, 400, 0);
      const res = await cached(ctx, 'windy2:' + q.join(',') + ':' + z, 300, async () => {
        const api = `https://api.windy.com/webcams/api/v3/map/clusters?northLat=${q[0]}&southLat=${q[1]}&eastLon=${q[2]}&westLon=${q[3]}&zoom=${z}&include=location,images,urls&lang=it`;
        const r = await fetch(api, { headers: { 'x-windy-api-key': env.WINDY_KEY } });
        if (!r.ok) return json({ error: 'Windy ' + r.status }, 502);
        const j = await r.json();
        const list = Array.isArray(j) ? j : (j.webcams || []);
        // le cluster mostrano una sola webcam per gruppo: da vicino si chiede anche l'elenco completo nel raggio (fino a 100 webcam)
        if (z >= 10) {
          const la = (+q[0] + +q[1]) / 2, lo = (+q[2] + +q[3]) / 2;
          const rad = Math.min(50, Math.max(2, Math.ceil(Math.hypot((q[0] - q[1]) * 111, (q[2] - q[3]) * 111 * Math.cos(la * Math.PI / 180)) / 2)));
          const seen = new Set(list.map(w => w.webcamId));
          for (const off of [0, 50]) {
            try {
              const rn = await fetch(`https://api.windy.com/webcams/api/v3/webcams?nearby=${la.toFixed(4)},${lo.toFixed(4)},${rad}&limit=50&offset=${off}&include=location,images,urls&lang=it`, { headers: { 'x-windy-api-key': env.WINDY_KEY } });
              if (!rn.ok) break;
              const jn = await rn.json(), arr = jn.webcams || [];
              arr.forEach(w => { const l = w.location || {}; if (!seen.has(w.webcamId) && l.latitude <= +q[0] && l.latitude >= +q[1] && l.longitude <= +q[2] && l.longitude >= +q[3]) { seen.add(w.webcamId); list.push(w); } });
              if (arr.length < 50) break;
            } catch (e) { break; }
          }
        }
        return json(list.map(w => ({
          id: w.webcamId, title: w.title,
          city: w.location && (w.location.city || w.location.region),
          lat: w.location && w.location.latitude, lon: w.location && w.location.longitude,
          img: w.images && w.images.current && (w.images.current.preview || w.images.current.thumbnail),
          link: (w.urls && w.urls.detail) || ('https://www.windy.com/webcams/' + w.webcamId)
        })).filter(w => w.lat != null && w.img));
      });
      return withCors(res);
    }

    if (p === '/qc') {
      if (!env.ARCHIVE) return json({ error: 'archivio non configurato' }, 501, 0);
      const res = await cached(ctx, 'qc', 900, async () => {
        const raw = await env.ARCHIVE.get(QC_KEY);
        const S = raw ? JSON.parse(raw) : { start: Date.now(), last: 0, st: {} };
        return json({ start: S.start, last: S.last, flags: qcFlags(S) });
      });
      return withCors(res);
    }

    if (p === '/ptend') {
      // pressione di circa 3 ore fa per ogni stazione: {id: [minuti fa, hPa]} (tra 2 e 4,5 ore fa, il più vicino a 3)
      if (!env.ARCHIVE) return json({ error: 'archivio non configurato' }, 501, 0);
      const res = await cached(ctx, 'ptend', 300, async () => {
        const raw = await env.ARCHIVE.get(QC_KEY);
        const S = raw ? JSON.parse(raw) : { st: {} }, now = Date.now(), out = {};
        for (const [id, s] of Object.entries(S.st || {})) {
          let best = null;
          for (const [t, v] of s.ph || []) { const a = now - t; if (a >= 2 * H && a <= 4.5 * H && (!best || Math.abs(a - 3 * H) < Math.abs(now - best[0] - 3 * H))) best = [t, v]; }
          if (best) out[id] = [Math.round((now - best[0]) / 60e3), best[1]];
        }
        return json({ last: S.last || 0, p: out });
      });
      return withCors(res);
    }

    // dati Meteo4
    const res = await getData(ctx);
    // controllo qualità senza Cron: al massimo un controllo ogni 10 minuti per istanza, una scrittura all'ora
    if (res.ok && env.ARCHIVE && Date.now() - qcCheckedAt > 10 * 60e3) {
      qcCheckedAt = Date.now();
      const copy = res.clone();
      ctx.waitUntil(copy.json().then(d => qcUpdate(env, d)).catch(() => {}));
    }
    return res.ok ? withCors(res) : json({ error: 'Meteo4 non raggiungibile' }, 502, 0);
  },

  // Cron Trigger notturno: archivia i dati di ieri (serve il KV ARCHIVE)
  async scheduled(event, env, ctx) {
    if (event.cron === '30 1,5 * * *') ctx.waitUntil(archiveYesterday(env).catch(() => {}));
    else ctx.waitUntil(qcUpdate(env, null).catch(() => {}));   // Cron orario del controllo qualità
  }
};
