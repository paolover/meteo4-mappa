// Cloudflare Worker (piano gratuito) per l'app Meteo4 Mappa.
//  GET /                 JSON della rete Meteo4 con CORS (cache 2 minuti)
//  GET /cam?u=LINK       ultima foto di una webcam Meteo4 (solo link presenti nell'elenco Meteo4)
//  GET /camok?u=LINK     {ok, https}: la webcam risponde con un'immagine senza credenziali? (cache 30 min)
//  GET /dpc              {id}: codice dell'ultimo bollettino di criticità DPC (es. 20261205_1404), cache 15 min
//  GET /windy?n=&s=&e=&w=&z=   webcam Windy nell'area (serve il segreto WINDY_KEY), cache 5 min
//  GET /fc?lat=&lon=     previsione 7 giorni: meteoblue se c'è il segreto MB_KEY, altrimenti Open-Meteo (cache 1 ora)

const SOURCE = 'https://www.meteo4.com/stazioni/rete/MappaLeaflet/online_json.json';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const UA = { 'User-Agent': 'Meteo4-Mappa-PWA (proxy)' };
const json = (o, status = 200, maxAge = 60) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=' + maxAge } });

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

const getData = ctx => cached(ctx, 'meteo4', 120, async () => {
  const up = await fetch(SOURCE, { headers: UA });
  if (!up.ok) return new Response('Meteo4 ha risposto ' + up.status, { status: 502 });
  return new Response(up.body, { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
});

async function camAllowed(ctx, u) {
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

    if (p === '/windy') {
      if (!env.WINDY_KEY) return json({ error: 'WINDY_KEY non configurata' }, 501, 0);
      const q = ['n', 's', 'e', 'w'].map(k => (+url.searchParams.get(k)).toFixed(2));
      // Windy accetta un'area massima di 22,5° x 45° allo zoom 4, dimezzata a ogni livello: si sceglie lo zoom adatto all'area
      const z = Math.max(4, Math.min(18, 4 + Math.floor(Math.log2(Math.min(45 / (Math.abs(q[2] - q[3]) || 0.01), 22.5 / (Math.abs(q[0] - q[1]) || 0.01))))));
      if (q.some(v => !isFinite(v))) return json({ error: 'bbox non valido' }, 400, 0);
      const res = await cached(ctx, 'windy:' + q.join(',') + ':' + z, 300, async () => {
        const api = `https://api.windy.com/webcams/api/v3/map/clusters?northLat=${q[0]}&southLat=${q[1]}&eastLon=${q[2]}&westLon=${q[3]}&zoom=${z}&include=location,images,urls&lang=it`;
        const r = await fetch(api, { headers: { 'x-windy-api-key': env.WINDY_KEY } });
        if (!r.ok) return json({ error: 'Windy ' + r.status }, 502);
        const j = await r.json();
        const list = Array.isArray(j) ? j : (j.webcams || []);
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

    // dati Meteo4
    const res = await getData(ctx);
    return res.ok ? withCors(res) : json({ error: 'Meteo4 non raggiungibile' }, 502, 0);
  }
};
