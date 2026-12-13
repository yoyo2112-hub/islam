/* islam — version web (PWA)
   Coran verset par verset + horaires de prière (méthode Habous, Maroc)
   Aucune dépendance, tout le calcul se fait sur l'appareil. */

'use strict';

const TZ = 'Africa/Casablanca';
const STORE = 'islam-web-v1';

/* ---------------------------------------------------------------- stockage */
const store = {
  get(k, d) {
    try { const v = localStorage.getItem(STORE + ':' + k); return v === null ? d : JSON.parse(v); }
    catch (e) { return d; }
  },
  set(k, v) { try { localStorage.setItem(STORE + ':' + k, JSON.stringify(v)); } catch (e) {} }
};

/* ------------------------------------------------------------ heures locales */
const _dtf = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
});
function tzParts(date) {
  const p = {};
  for (const part of _dtf.formatToParts(date)) p[part.type] = part.value;
  return { y: +p.year, m: +p.month, d: +p.day, H: (+p.hour) % 24, M: +p.minute, S: +p.second };
}
function fmtTime(instant) {
  return new Date(instant).toLocaleTimeString('fr-FR', {
    timeZone: TZ, hour: '2-digit', minute: '2-digit'
  });
}

/* ------------------------------------------------------- calcul astronomique */
const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const fixAngle = a => { a = a - 360 * Math.floor(a / 360); return a < 0 ? a + 360 : a; };
const fixHour = a => { a = a - 24 * Math.floor(a / 24); return a < 0 ? a + 24 : a; };

function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(g * D2R) + 0.020 * Math.sin(2 * g * D2R));
  const e = 23.439 - 0.00000036 * D;
  const RA = Math.atan2(Math.cos(e * D2R) * Math.sin(L * D2R), Math.cos(L * D2R)) * R2D / 15;
  return { decl: Math.asin(Math.sin(e * D2R) * Math.sin(L * D2R)) * R2D, eqt: q / 15 - fixHour(RA) };
}

function midDay(jd, t) { return fixHour(12 - sunPosition(jd + t).eqt); }

function sunAngleTime(jd, lat, angle, t, beforeNoon) {
  const decl = sunPosition(jd + t).decl;
  const noon = midDay(jd, t);
  const c = (-Math.sin(angle * D2R) - Math.sin(decl * D2R) * Math.sin(lat * D2R)) /
            (Math.cos(decl * D2R) * Math.cos(lat * D2R));
  const half = Math.acos(Math.min(1, Math.max(-1, c))) * R2D / 15;
  return noon + (beforeNoon ? -half : half);
}

function asrTime(jd, lat, factor, t) {
  const decl = sunPosition(jd + t).decl;
  const angle = -Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * D2R))) * R2D;
  return sunAngleTime(jd, lat, angle, t, false);
}

const FAJR_ANGLE = 19, ISHA_ANGLE = 17, RISE_SET = 0.833;

/* Renvoie les instants (Date) des prières pour une date locale marocaine. */
function prayerInstants(y, m, d, lat, lon) {
  const jd = julian(y, m, d) - lon / (15 * 24);
  const p = h => h / 24;
  const solar = {
    fajr:    sunAngleTime(jd, lat, FAJR_ANGLE, p(5), true),
    sunrise: sunAngleTime(jd, lat, RISE_SET, p(6), true),
    dhuhr:   midDay(jd, p(12)),
    asr:     asrTime(jd, lat, 1, p(13)),
    maghrib: sunAngleTime(jd, lat, RISE_SET, p(18), false),
    isha:    sunAngleTime(jd, lat, ISHA_ANGLE, p(18), false)
  };
  const midnight = Date.UTC(y, m - 1, d);
  const ut = h => midnight + (h - lon / 15) * 3600e3;   // heures UT
  const out = {};
  for (const k in solar) out[k] = ut(solar[k]);
  out.dhuhr += 5 * 60e3;    // Habous : Dohr 5 min après le zénith
  out.maghrib += 5 * 60e3;  // Habous : Maghrib 5 min après le coucher
  return out;
}

const PRAYERS = [
  { k: 'fajr',    fr: 'Fajr',    ar: 'الفجر'   },
  { k: 'sunrise', fr: 'Chourouq', ar: 'الشروق'  },
  { k: 'dhuhr',   fr: 'Dohr',    ar: 'الظهر'   },
  { k: 'asr',     fr: 'Asr',     ar: 'العصر'   },
  { k: 'maghrib', fr: 'Maghrib', ar: 'المغرب'  },
  { k: 'isha',    fr: 'Icha',    ar: 'العشاء'  }
];

/* ------------------------------------------------------------------ données */
const RECITERS = [
  { id: 'Ghamadi_40kbps',                 name: 'Saad Al-Ghamdi' },
  { id: 'Alafasy_64kbps',                 name: 'Mishary Alafasy' },
  { id: 'Abdurrahmaan_As-Sudais_64kbps',  name: 'Abdurrahman As-Sudais' },
  { id: 'Husary_64kbps',                  name: 'Mahmoud Al-Husary' },
  { id: 'Abdul_Basit_Murattal_64kbps',    name: 'Abdul Basit' },
  { id: 'Hudhaify_128kbps',               name: 'Ali Al-Hudhaify' },
  { id: 'Minshawy_Murattal_128kbps',      name: 'Mohamed Al-Minshawi' }
];

const state = {
  cities: [],
  city: store.get('city', { name: 'Casablanca', lat: 33.5883, lon: -7.6114 }),
  reciter: store.get('reciter', 'Ghamadi_40kbps'),
  adhan: store.get('adhan', false),
  fontSize: store.get('fontSize', 32),
  lastRead: store.get('lastRead', null),
  quran: null,
  surah: null,
  ayah: 1,
  playing: false
};

const $ = id => document.getElementById(id);
function toast(msg, ms = 2600) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.add('hidden'), ms);
}

/* ------------------------------------------------------------------ prières */
function currentCity() { return state.city; }

function dayTimes(offsetDays = 0) {
  const now = new Date(Date.now() + offsetDays * 86400e3);
  const { y, m, d } = tzParts(now);
  return prayerInstants(y, m, d, currentCity().lat, currentCity().lon);
}

let tickTimer = null;
let lastAdhanKey = store.get('lastAdhanKey', '');

function renderPrayers() {
  const today = dayTimes(0);
  const tomorrow = dayTimes(1);
  const now = Date.now();

  const list = $('ptimes');
  list.innerHTML = '';
  let activeKey = null;

  for (const p of PRAYERS) {
    const li = document.createElement('li');
    const name = document.createElement('div');
    name.className = 'p-name';
    name.innerHTML = '<span class="p-fr"></span><span class="p-ar"></span>';
    name.querySelector('.p-fr').textContent = p.fr;
    name.querySelector('.p-ar').textContent = p.ar;
    const time = document.createElement('div');
    time.className = 'p-time';
    time.textContent = fmtTime(today[p.k]);
    li.append(name, time);
    li.dataset.key = p.k;
    list.append(li);
  }

  // prochaine prière
  const order = PRAYERS.map(p => p.k);
  let nextKey = null, nextInstant = null;
  for (const k of order) {
    if (today[k] > now) { nextKey = k; nextInstant = today[k]; break; }
  }
  if (!nextKey) { nextKey = 'fajr'; nextInstant = tomorrow.fajr; }
  activeKey = nextKey;

  const p = PRAYERS.find(x => x.k === nextKey);
  $('nextName').textContent = p.fr + ' · ' + p.ar;
  $('nextTime').textContent = fmtTime(nextInstant);
  const diff = nextInstant - now;
  $('nextIn').textContent = 'dans ' + humanDelta(diff);

  list.querySelectorAll('li').forEach(li => {
    li.classList.toggle('active', li.dataset.key === activeKey);
  });

  // adhan
  if (state.adhan) {
    for (const k of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      const at = today[k];
      const key = tzParts(new Date(at)).d + '-' + k;
      if (now >= at && now - at < 90e3 && lastAdhanKey !== key) {
        lastAdhanKey = key;
        store.set('lastAdhanKey', key);
        playAdhan();
      }
    }
  }
}

function humanDelta(ms) {
  const min = Math.round(ms / 60000);
  if (min < 1) return 'moins d’une minute';
  const h = Math.floor(min / 60), m = min % 60;
  if (h === 0) return m + ' min';
  if (m === 0) return h + ' h';
  return h + ' h ' + String(m).padStart(2, '0');
}

function renderHijri() {
  try {
    const h = new Date().toLocaleDateString('fr-FR-u-ca-islamic-umalqura', {
      timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric'
    });
    const g = new Date().toLocaleDateString('fr-FR', {
      timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short'
    });
    $('hijri').textContent = g + ' · ' + h.replace(/\s*AH$/, ' H.');
  } catch (e) {
    $('hijri').textContent = '';
  }
}

/* -------------------------------------------------------------------- adhan */
const adhanAudio = new Audio('audio/adhan.mp3');
adhanAudio.preload = 'none';

function unlockAudio() {
  // iOS et Chrome exigent un geste avant de jouer un son : on débloque une fois.
  adhanAudio.volume = 0;
  const p = adhanAudio.play();
  if (p && p.then) p.then(() => { adhanAudio.pause(); adhanAudio.currentTime = 0; adhanAudio.volume = 1; })
                    .catch(() => { adhanAudio.volume = 1; });
  else adhanAudio.volume = 1;
}

function playAdhan() {
  try {
    adhanAudio.currentTime = 0;
    adhanAudio.volume = 1;
    const p = adhanAudio.play();
    if (p && p.catch) p.catch(() => toast('Touche l’écran pour autoriser le son de l’adhan'));
  } catch (e) {}
}

/* -------------------------------------------------------------------- coran */
async function loadQuran() {
  if (state.quran) return state.quran;
  const res = await fetch('data/quran.json');
  if (!res.ok) throw new Error('quran ' + res.status);
  state.quran = await res.json();
  return state.quran;
}

function renderSurahs(filter = '') {
  const list = $('surahList');
  const q = filter.trim().toLowerCase();
  list.innerHTML = '';
  const surahs = state.quran ? state.quran.surahs : [];
  for (const s of surahs) {
    if (q) {
      const hay = (s.n + ' ' + s.en + ' ' + s.fr + ' ' + s.name).toLowerCase();
      if (!hay.includes(q)) continue;
    }
    const li = document.createElement('li');
    li.dataset.n = s.n;
    const num = document.createElement('div');
    num.className = 's-num';
    num.textContent = s.n;
    const mid = document.createElement('div');
    mid.className = 's-mid';
    const fr = document.createElement('div');
    fr.className = 's-fr';
    fr.textContent = s.en;
    const meta = document.createElement('div');
    meta.className = 's-meta';
    meta.textContent = s.ayahs.length + ' versets · ' + (s.rev === 'Meccan' ? 'mecquoise' : 'médinoise');
    mid.append(fr, meta);
    const ar = document.createElement('div');
    ar.className = 's-ar';
    ar.textContent = s.name.replace(/^سُورَةُ\s*/, '');
    li.append(num, mid, ar);
    li.addEventListener('click', () => openSurah(s.n));
    list.append(li);
  }
  if (!list.children.length) {
    const li = document.createElement('li');
    li.textContent = 'Aucune sourate trouvée';
    list.append(li);
  }
}

function renderResume() {
  const btn = $('resumeBtn');
  if (state.lastRead && state.quran) {
    const s = state.quran.surahs[state.lastRead.s - 1];
    btn.textContent = 'Reprendre : ' + s.en + ', verset ' + state.lastRead.a;
    btn.classList.remove('hidden');
  } else {
    btn.classList.add('hidden');
  }
}

/* ------------------------------------------------------------------- lecteur */
const verseAudio = new Audio();
verseAudio.preload = 'none';

function verseUrl(surah, ayah) {
  const s = String(surah).padStart(3, '0');
  const a = String(ayah).padStart(3, '0');
  return 'https://everyayah.com/data/' + state.reciter + '/' + s + a + '.mp3';
}

async function openSurah(n, startAyah) {
  const q = await loadQuran();
  const s = q.surahs[n - 1];
  state.surah = s;
  state.ayah = startAyah || 1;

  $('readerNameAr').textContent = s.name;
  $('readerSub').textContent = s.en + ' · ' + s.ayahs.length + ' versets';
  const body = $('readerBody');
  body.innerHTML = '';
  s.ayahs.forEach((text, i) => {
    const div = document.createElement('div');
    div.className = 'ayah';
    div.dataset.a = i + 1;
    const num = document.createElement('div');
    num.className = 'ayah-num';
    num.textContent = i + 1;
    const t = document.createElement('div');
    t.className = 'ayah-text';
    t.textContent = text;
    div.append(num, t);
    div.addEventListener('click', () => { state.ayah = i + 1; playVerse(); });
    body.append(div);
  });

  const r = $('reader');
  r.classList.remove('hidden');
  r.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  $('pReciter').textContent = reciterName();
  $('pVerse').textContent = 'verset ' + state.ayah + ' / ' + s.ayahs.length;
  highlight(state.ayah, false);
  scrollToAyah(state.ayah, false);
}

function reciterName() {
  const r = RECITERS.find(x => x.id === state.reciter);
  return r ? r.name : state.reciter;
}

function highlight(ayah, scroll = true) {
  const body = $('readerBody');
  body.querySelectorAll('.ayah').forEach(el => {
    el.classList.toggle('playing', +el.dataset.a === ayah);
  });
  if (scroll) scrollToAyah(ayah, true);
}

function scrollToAyah(ayah, smooth) {
  const el = $('readerBody').querySelector('.ayah[data-a="' + ayah + '"]');
  if (el) el.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
}

function playVerse() {
  if (!state.surah) return;
  verseAudio.src = verseUrl(state.surah.n, state.ayah);
  const p = verseAudio.play();
  state.playing = true;
  $('pPlay').textContent = '⏸';
  highlight(state.ayah);
  $('pVerse').textContent = 'verset ' + state.ayah + ' / ' + state.surah.ayahs.length;
  store.set('lastRead', { s: state.surah.n, a: state.ayah });
  if (p && p.catch) p.catch(() => { toast('Récitation indisponible, vérifie la connexion'); state.playing = false; $('pPlay').textContent = '▶'; });
}

function stopVerse() {
  verseAudio.pause();
  state.playing = false;
  $('pPlay').textContent = '▶';
}

verseAudio.addEventListener('ended', () => {
  if (!state.surah) return;
  if (state.ayah < state.surah.ayahs.length) {
    state.ayah += 1;
    playVerse();
  } else {
    stopVerse();
    toast('Fin de la sourate');
  }
});

function closeReader() {
  stopVerse();
  $('reader').classList.add('hidden');
  $('reader').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  renderResume();
}

/* --------------------------------------------------------------------- vues */
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  $('view-' + name).classList.remove('hidden');
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === name));
  if (name === 'coran') {
    if (!state.quran) {
      loadQuran().then(() => { renderSurahs($('surahSearch').value); renderResume(); })
                  .catch(() => toast('Coran indisponible hors connexion'));
    }
  }
  if (name === 'reglages') syncSettings();
}

/* ------------------------------------------------------------------ réglages */
function syncSettings() {
  const sel = $('setCity');
  sel.innerHTML = '';
  for (const c of state.cities) {
    const o = document.createElement('option');
    o.value = c.name;
    o.textContent = c.name;
    sel.append(o);
  }
  sel.value = state.city.name;

  const rs = $('setReciter');
  rs.innerHTML = '';
  for (const r of RECITERS) {
    const o = document.createElement('option');
    o.value = r.id;
    o.textContent = r.name;
    rs.append(o);
  }
  rs.value = state.reciter;

  $('setFont').value = state.fontSize;
  $('setAdhan').checked = !!state.adhan;
  document.documentElement.style.setProperty('--ar-size', state.fontSize + 'px');
}

/* ------------------------------------------------------------------- install */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  $('installBtn').classList.remove('hidden');
});

/* ------------------------------------------------------------------- démarrage */
async function init() {
  renderHijri();

  try {
    const res = await fetch('data/cities.json');
    const d = await res.json();
    state.cities = d.cities;
  } catch (e) {
    state.cities = [{ name: 'Casablanca', lat: 33.5883, lon: -7.6114 }];
  }
  if (!state.cities.some(c => c.name === state.city.name)) state.city = state.cities[0];
  $('cityChipName').textContent = state.city.name;

  document.documentElement.style.setProperty('--ar-size', state.fontSize + 'px');

  renderPrayers();
  tickTimer = setInterval(() => { renderPrayers(); renderHijri(); }, 20000);

  // onglets
  document.querySelectorAll('.tab').forEach(t => {
    t.addEventListener('click', () => showView(t.dataset.view));
  });

  // ville via l'entête
  $('cityChip').addEventListener('click', () => showView('reglages'));

  // réglages
  $('setCity').addEventListener('change', e => {
    const c = state.cities.find(x => x.name === e.target.value);
    if (!c) return;
    state.city = c;
    store.set('city', c);
    $('cityChipName').textContent = c.name;
    renderPrayers();
  });
  $('setReciter').addEventListener('change', e => {
    state.reciter = e.target.value;
    store.set('reciter', state.reciter);
    $('pReciter').textContent = reciterName();
  });
  $('setFont').addEventListener('input', e => {
    state.fontSize = +e.target.value;
    store.set('fontSize', state.fontSize);
    document.documentElement.style.setProperty('--ar-size', state.fontSize + 'px');
  });
  $('setAdhan').addEventListener('change', e => {
    state.adhan = e.target.checked;
    store.set('adhan', state.adhan);
    if (state.adhan) toast('Adhan activé : il sonnera si l’appli est ouverte');
  });
  $('testAdhan').addEventListener('click', () => playAdhan());
  $('installBtn').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    $('installBtn').classList.add('hidden');
  });

  // coran
  $('surahSearch').addEventListener('input', e => renderSurahs(e.target.value));
  $('resumeBtn').addEventListener('click', () => openSurah(state.lastRead.s, state.lastRead.a));

  // lecteur
  $('readerClose').addEventListener('click', closeReader);
  $('readerAa').addEventListener('click', () => {
    state.fontSize = state.fontSize >= 44 ? 24 : state.fontSize + 4;
    store.set('fontSize', state.fontSize);
    document.documentElement.style.setProperty('--ar-size', state.fontSize + 'px');
  });
  $('pPlay').addEventListener('click', () => {
    if (state.playing) stopVerse(); else playVerse();
  });
  $('pPrev').addEventListener('click', () => {
    if (!state.surah) return;
    state.ayah = Math.max(1, state.ayah - 1);
    playVerse();
  });
  $('pNext').addEventListener('click', () => {
    if (!state.surah) return;
    state.ayah = Math.min(state.surah.ayahs.length, state.ayah + 1);
    playVerse();
  });

  // déblocage audio au premier geste
  window.addEventListener('pointerdown', unlockAudio, { once: true });

  // préchargement discret du Coran
  setTimeout(() => { loadQuran().then(() => { renderSurahs(); renderResume(); }).catch(() => {}); }, 1500);

  // service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', init);
