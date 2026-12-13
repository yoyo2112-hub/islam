/* إسلام / islam / islam — application web (PWA)
   Coran verset par verset + horaires de prière (méthode Habous, Maroc)
   Trois langues d'interface : arabe (par défaut), français, anglais.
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

/* ------------------------------------------------------------------ langues */
const STR = {
  ar: {
    dir: 'rtl', locale: 'ar-MA',
    appTitle: 'إسلام — القرآن الكريم ومواقيت الصلاة',
    nextPrayer: 'الصلاة القادمة', in: 'بعد', lessMin: 'أقل من دقيقة', minutes: 'دقيقة', hour: 'ساعة', and: 'و',
    tabPrayers: 'الصلاة', tabQuran: 'القرآن', tabSettings: 'الإعدادات',
    methodNote: 'طريقة الحبوس المغربية: الفجر 19°، العشاء 17°، الظهر والمغرب زائد 5 دقائق. الحساب يتم على جهازك دون إنترنت.',
    searchSurah: 'ابحث عن سورة', noSurah: 'لا توجد سورة مطابقة',
    resume: 'متابعة القراءة: {s} — الآية {a}',
    ayah: 'آية', meccan: 'مكية', medinan: 'مدنية',
    verseOf: 'الآية {a} من {n}',
    language: 'اللغة', city: 'المدينة', reciter: 'القارئ', fontSize: 'حجم الخط',
    adhanAt: 'الأذان عند وقت الصلاة', listenAdhan: 'اسمع الأذان',
    installTitle: 'ثبّت التطبيق على هاتفك',
    installHint: 'على أندرويد: افتح قائمة كروم ثم «تثبيت التطبيق». على آيفون: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية». تظهر الأيقونة كتطبيق عادي دون أي ملف تثبيت.',
    install: 'تثبيت',
    aboutTitle: 'حول التطبيق',
    about1: 'النسخة الإلكترونية من تطبيق إسلام. النص القرآني: المصحف العثماني (api.alquran.cloud). التلاوات: everyayah.com. الأذان: تسجيل بترخيص CC0 من ويكيميديا كومنز. المواقيت محسوبة على الجهاز بطريقة الحبوس المغربية.',
    about2: 'هذه النسخة تقرأ القرآن وتعطي المواقيت. الأحاديث والأذكار وتنزيل السور تبقى في تطبيق أندرويد.',
    about3: '© 2026 يوسف يوسف. الشيفرة المصدرية برخصة AGPL-3.0.',
    changeCity: 'تغيير المدينة', close: 'إغلاق', downloadSurah: 'تنزيل السورة',
    prevVerse: 'الآية السابقة', play: 'تشغيل', nextVerse: 'الآية التالية', changeReciter: 'تغيير القارئ',
    adhanUnlock: 'المس الشاشة للسماح بصوت الأذان',
    adhanOn: 'تم تشغيل الأذان: سيرنّ إذا كان التطبيق مفتوحا',
    audioError: 'التلاوة غير متاحة، تحقق من الاتصال',
    surahEnd: 'انتهت السورة',
    quranOffline: 'القرآن غير متاح بدون اتصال',
    dlDone: 'تم تنزيل السورة: تُقرأ الآن دون إنترنت',
    dlRemoved: 'تم حذف تنزيل السورة',
    dlFailed: 'تعذّر تنزيل {n} آية، أعد المحاولة',
    reciterChanged: 'القارئ: {name}',
    prayers: { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' }
  },
  fr: {
    dir: 'ltr', locale: 'fr-FR',
    appTitle: 'islam — Coran et horaires de prière',
    nextPrayer: 'Prochaine prière', in: 'dans', lessMin: 'moins d’une minute', minutes: 'min', hour: 'h', and: '',
    tabPrayers: 'Prières', tabQuran: 'Coran', tabSettings: 'Réglages',
    methodNote: 'Méthode Habous (Maroc) : Fajr 19°, Icha 17°, Dohr et Maghrib +5 min. Calcul fait sur ton appareil, sans réseau.',
    searchSurah: 'Chercher une sourate', noSurah: 'Aucune sourate trouvée',
    resume: 'Reprendre : {s} — verset {a}',
    ayah: 'versets', meccan: 'mecquoise', medinan: 'médinoise',
    verseOf: 'Verset {a} sur {n}',
    language: 'Langue', city: 'Ville', reciter: 'Récitateur', fontSize: 'Taille du texte arabe',
    adhanAt: 'Adhan à l’heure de la prière', listenAdhan: 'Écouter l’adhan',
    installTitle: 'Installer sur le téléphone',
    installHint: 'Sur Android, ouvre le menu de Chrome puis « Installer l’application ». Sur iPhone, bouton Partager puis « Sur l’écran d’accueil ». L’icône s’ajoute comme une vraie appli, sans APK.',
    install: 'Installer',
    aboutTitle: 'À propos',
    about1: 'Version web de l’application islam. Texte coranique : édition Uthmani (api.alquran.cloud). Récitations : everyayah.com. Adhan : enregistrement sous licence CC0 (Wikimedia Commons). Horaires calculés localement selon la méthode Habous du Maroc.',
    about2: 'Cette version web lit le Coran et donne les horaires. Les hadiths, les adhkar et le téléchargement des sourates restent dans l’application Android.',
    about3: '© 2026 Youssef Youssef. Code source sous licence AGPL-3.0.',
    changeCity: 'Changer de ville', close: 'Fermer', downloadSurah: 'Télécharger la sourate',
    prevVerse: 'Verset précédent', play: 'Lecture', nextVerse: 'Verset suivant', changeReciter: 'Changer de récitateur',
    adhanUnlock: 'Touche l’écran pour autoriser le son de l’adhan',
    adhanOn: 'Adhan activé : il sonnera si l’appli est ouverte',
    audioError: 'Récitation indisponible, vérifie la connexion',
    surahEnd: 'Fin de la sourate',
    quranOffline: 'Coran indisponible hors connexion',
    dlDone: 'Sourate téléchargée : elle se lit maintenant sans internet',
    dlRemoved: 'Téléchargement supprimé',
    dlFailed: '{n} versets n’ont pas pu être téléchargés, réessaie',
    reciterChanged: 'Récitateur : {name}',
    prayers: { fajr: 'Fajr', sunrise: 'Chourouq', dhuhr: 'Dohr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Icha' }
  },
  en: {
    dir: 'ltr', locale: 'en-GB',
    appTitle: 'islam — Quran and prayer times',
    nextPrayer: 'Next prayer', in: 'in', lessMin: 'less than a minute', minutes: 'min', hour: 'h', and: '',
    tabPrayers: 'Prayers', tabQuran: 'Quran', tabSettings: 'Settings',
    methodNote: 'Moroccan Habous method: Fajr 19°, Isha 17°, Dhuhr and Maghrib +5 min. Calculated on your device, no network needed.',
    searchSurah: 'Search a surah', noSurah: 'No matching surah',
    resume: 'Resume: {s} — verse {a}',
    ayah: 'verses', meccan: 'Meccan', medinan: 'Medinan',
    verseOf: 'Verse {a} of {n}',
    language: 'Language', city: 'City', reciter: 'Reciter', fontSize: 'Arabic text size',
    adhanAt: 'Adhan at prayer time', listenAdhan: 'Listen to the adhan',
    installTitle: 'Install on your phone',
    installHint: 'On Android, open the Chrome menu then “Install app”. On iPhone, tap Share then “Add to Home Screen”. The icon works like a real app, with no APK.',
    install: 'Install',
    aboutTitle: 'About',
    about1: 'Web version of the islam app. Quran text: Uthmani edition (api.alquran.cloud). Recitations: everyayah.com. Adhan: recording under CC0 licence (Wikimedia Commons). Prayer times calculated locally with the Moroccan Habous method.',
    about2: 'This web version reads the Quran and gives prayer times. Hadiths, adhkar and surah downloads stay in the Android app.',
    about3: '© 2026 Youssef Youssef. Source code under the AGPL-3.0 licence.',
    changeCity: 'Change city', close: 'Close', downloadSurah: 'Download surah',
    prevVerse: 'Previous verse', play: 'Play', nextVerse: 'Next verse', changeReciter: 'Change reciter',
    adhanUnlock: 'Tap the screen to allow the adhan sound',
    adhanOn: 'Adhan on: it will ring while the app is open',
    audioError: 'Recitation unavailable, check your connection',
    surahEnd: 'End of the surah',
    quranOffline: 'Quran unavailable offline',
    dlDone: 'Surah downloaded: it now plays without internet',
    dlRemoved: 'Download removed',
    dlFailed: '{n} verses could not be downloaded, try again',
    reciterChanged: 'Reciter: {name}',
    prayers: { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' }
  }
};

function detectLang() {
  const list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'ar'];
  for (const l of list) {
    const code = String(l).toLowerCase().split('-')[0];
    if (code === 'ar') return 'ar';
    if (code === 'fr') return 'fr';
    if (code === 'en') return 'en';
  }
  return 'en';
}
let LANG = store.get('lang', null) || detectLang();
if (!STR[LANG]) LANG = 'en';
function T(key) { return STR[LANG][key]; }
function tf(key, vars) {
  let s = STR[LANG][key];
  for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
  return s;
}

/* ------------------------------------------------------------ heures locales */
function tzParts(date) {
  const p = {};
  const dtf = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
  });
  for (const part of dtf.formatToParts(date)) p[part.type] = part.value;
  return { y: +p.year, m: +p.month, d: +p.day, H: (+p.hour) % 24, M: +p.minute, S: +p.second };
}
function fmtTime(instant) {
  return new Date(instant).toLocaleTimeString(STR[LANG].locale, {
    timeZone: TZ, hour: '2-digit', minute: '2-digit', numberingSystem: 'latn'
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
  const ut = h => midnight + (h - lon / 15) * 3600e3;
  const out = {};
  for (const k in solar) out[k] = ut(solar[k]);
  out.dhuhr += 5 * 60e3;
  out.maghrib += 5 * 60e3;
  return out;
}

const PRAYER_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

/* ------------------------------------------------------------------ données */
const RECITERS = [
  { id: 'Ghamadi_40kbps',                ar: 'سعد الغامدي',          lat: 'Saad Al-Ghamdi' },
  { id: 'Alafasy_64kbps',                ar: 'مشاري العفاسي',        lat: 'Mishary Alafasy' },
  { id: 'Abdurrahmaan_As-Sudais_64kbps', ar: 'عبد الرحمن السديس',    lat: 'Abdurrahman As-Sudais' },
  { id: 'Husary_64kbps',                 ar: 'محمود الحصري',         lat: 'Mahmoud Al-Husary' },
  { id: 'Abdul_Basit_Murattal_64kbps',   ar: 'عبد الباسط عبد الصمد', lat: 'Abdul Basit' },
  { id: 'Hudhaify_128kbps',              ar: 'علي الحذيفي',          lat: 'Ali Al-Hudhaify' },
  { id: 'Minshawy_Murattal_128kbps',     ar: 'محمد المنشاوي',        lat: 'Mohamed Al-Minshawi' }
];

const CITY_AR = {
  'Casablanca': 'الدار البيضاء', 'Rabat': 'الرباط', 'Salé': 'سلا', 'Fès': 'فاس',
  'Marrakech': 'مراكش', 'Tanger': 'طنجة', 'Agadir': 'أكادير', 'Meknès': 'مكناس',
  'Oujda': 'وجدة', 'Kénitra': 'القنيطرة', 'Tétouan': 'تطوان', 'Mohammedia': 'المحمدية',
  'Safi': 'آسفي', 'El Jadida': 'الجديدة', 'Béni Mellal': 'بني ملال', 'Nador': 'الناظور',
  'Khouribga': 'خريبكة', 'Settat': 'سطات', 'Berrechid': 'برشيد', 'Taza': 'تازة',
  'Essaouira': 'الصويرة', 'Laâyoune': 'العيون', 'Dakhla': 'الداخلة', 'Errachidia': 'الرشيدية',
  'Ouarzazate': 'ورزازات', 'Al Hoceima': 'الحسيمة', 'Larache': 'العرائش', 'Ksar El Kebir': 'القصر الكبير',
  'Guelmim': 'كلميم', 'Taroudant': 'تارودانت', 'Fkih Ben Salah': 'الفقيه بن صالح', 'Tiznit': 'تزنيت',
  'Azrou': 'أزرو', 'Chefchaouen': 'شفشاون', 'Sidi Slimane': 'سيدي سليمان', 'Tan-Tan': 'طانطان',
  'Oued Zem': 'وادي زم', 'Youssoufia': 'اليوسفية', 'Martil': 'مرتيل', 'Sidi Ifni': 'سيدي إفني'
};
const cityLabel = name => (LANG === 'ar' ? (CITY_AR[name] || name) : name);
const reciterLabel = r => (LANG === 'ar' ? r.ar : r.lat);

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

/* ------------------------------------------------------------------ الصلاة */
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

  for (const k of PRAYER_KEYS) {
    const li = document.createElement('li');
    const name = document.createElement('div');
    name.className = 'p-name';
    const ar = document.createElement('span');
    ar.className = 'p-ar ar';
    ar.textContent = STR[LANG].prayers[k];
    name.append(ar);
    const time = document.createElement('div');
    time.className = 'p-time';
    time.textContent = fmtTime(today[k]);
    li.append(name, time);
    li.dataset.key = k;
    list.append(li);
  }

  let nextKey = null, nextInstant = null;
  for (const k of PRAYER_KEYS) {
    if (today[k] > now) { nextKey = k; nextInstant = today[k]; break; }
  }
  if (!nextKey) { nextKey = 'fajr'; nextInstant = tomorrow.fajr; }

  $('nextName').textContent = STR[LANG].prayers[nextKey];
  $('nextTime').textContent = fmtTime(nextInstant);
  $('nextIn').textContent = T('in') + ' ' + humanDelta(nextInstant - now);

  list.querySelectorAll('li').forEach(li => {
    li.classList.toggle('active', li.dataset.key === nextKey);
  });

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
  if (min < 1) return T('lessMin');
  const h = Math.floor(min / 60), m = min % 60;
  if (h === 0) return m + ' ' + T('minutes');
  if (m === 0) return h + ' ' + T('hour');
  if (LANG === 'ar') return h + ' ' + T('hour') + ' و' + m + ' ' + T('minutes');
  return h + ' ' + T('hour') + ' ' + m + ' ' + T('minutes');
}

function renderHijri() {
  try {
    const loc = STR[LANG].locale;
    const h = new Date().toLocaleDateString(loc + '-u-ca-islamic-umalqura', {
      timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric', numberingSystem: 'latn'
    });
    const wide = LANG === 'ar';
    const g = new Date().toLocaleDateString(loc, {
      timeZone: TZ, weekday: wide ? 'long' : 'short', day: 'numeric', month: wide ? 'long' : 'short', numberingSystem: 'latn'
    });
    const suffix = LANG === 'ar' ? ' هـ' : (LANG === 'fr' ? ' H.' : ' AH');
    $('hijri').textContent = g + ' · ' + h.replace(/\s*(هـ|AH|H\.)?$/, '') + suffix;
  } catch (e) {
    $('hijri').textContent = '';
  }
}

/* -------------------------------------------------------------------- الأذان */
const adhanAudio = new Audio('audio/adhan.mp3');
adhanAudio.preload = 'none';

function unlockAudio() {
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
    if (p && p.catch) p.catch(() => toast(T('adhanUnlock')));
  } catch (e) {}
}

/* -------------------------------------------------------------------- القرآن */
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
    const ar = document.createElement('div');
    ar.className = 's-fr';
    ar.textContent = s.name.replace(/^سُورَةُ\s*/, '');
    const meta = document.createElement('div');
    meta.className = 's-meta';
    meta.textContent = s.ayahs.length + ' ' + T('ayah') + ' · ' +
      (s.rev === 'Meccan' ? T('meccan') : T('medinan')) + (isDownloaded(s.n) ? ' · ⬇' : '');
    mid.append(ar, meta);
    li.append(num, mid);
    li.addEventListener('click', () => openSurah(s.n));
    list.append(li);
  }
  if (!list.children.length) {
    const li = document.createElement('li');
    li.textContent = T('noSurah');
    list.append(li);
  }
}

function renderResume() {
  const btn = $('resumeBtn');
  if (state.lastRead && state.quran) {
    const s = state.quran.surahs[state.lastRead.s - 1];
    btn.textContent = tf('resume', { s: s.name.replace(/^سُورَةُ\s*/, ''), a: state.lastRead.a });
    btn.classList.remove('hidden');
  } else {
    btn.classList.add('hidden');
  }
}

/* ------------------------------------------------------------------- القارئ */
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
  $('readerSub').textContent = s.ayahs.length + ' ' + T('ayah') + ' · ' +
    (s.rev === 'Meccan' ? T('meccan') : T('medinan'));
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
  $('pVerse').textContent = tf('verseOf', { a: state.ayah, n: s.ayahs.length });
  renderReciterList();
  markDlBtn();
  highlight(state.ayah, false);
  scrollToAyah(state.ayah, false);
}

function renderReciterList() {
  const ul = $('reciterList');
  if (!ul) return;
  ul.innerHTML = '';
  for (const r of RECITERS) {
    const li = document.createElement('li');
    li.textContent = reciterLabel(r);
    if (r.id === state.reciter) {
      li.classList.add('active');
      const tick = document.createElement('span');
      tick.className = 'tick';
      tick.textContent = '✓';
      li.append(tick);
    }
    li.addEventListener('click', () => chooseReciter(r.id));
    ul.append(li);
  }
}

function openReciterSheet() {
  renderReciterList();
  $('reciterSheet').classList.remove('hidden');
}
function closeReciterSheet() { $('reciterSheet').classList.add('hidden'); }

function chooseReciter(id) {
  state.reciter = id;
  store.set('reciter', state.reciter);
  $('pReciter').textContent = reciterName();
  const sel = $('setReciter');
  if (sel && sel.options.length) sel.value = id;
  renderReciterList();
  closeReciterSheet();
  toast(tf('reciterChanged', { name: reciterName() }));
  if (state.playing) playVerse();
}

function reciterName() {
  const r = RECITERS.find(x => x.id === state.reciter);
  return r ? reciterLabel(r) : state.reciter;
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
  $('pVerse').textContent = tf('verseOf', { a: state.ayah, n: state.surah.ayahs.length });
  store.set('lastRead', { s: state.surah.n, a: state.ayah });
  if (p && p.catch) p.catch(() => { toast(T('audioError')); state.playing = false; $('pPlay').textContent = '▶'; });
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
    toast(T('surahEnd'));
  }
});

function closeReader() {
  stopVerse();
  $('reader').classList.add('hidden');
  $('reader').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  renderResume();
}

/* ------------------------------------------------------- تنزيل السورة */
const AUDIO_CACHE = 'islam-audio';
const dlKey = n => state.reciter + ':' + n;
function downloadedSet() { return new Set(store.get('downloaded', [])); }
function isDownloaded(n) { return downloadedSet().has(dlKey(n)); }

function markDlBtn() {
  const b = $('dlBtn');
  if (!b || !state.surah) return;
  b.textContent = isDownloaded(state.surah.n) ? '✓' : '⬇';
}

async function downloadSurah() {
  if (!state.surah) return;
  const n = state.surah.n, total = state.surah.ayahs.length;
  const btn = $('dlBtn');
  if (isDownloaded(n)) {
    const cache = await caches.open(AUDIO_CACHE);
    for (let a = 1; a <= total; a++) { try { await cache.delete(verseUrl(n, a)); } catch (e) {} }
    const set = downloadedSet(); set.delete(dlKey(n)); store.set('downloaded', [...set]);
    btn.textContent = '⬇';
    toast(T('dlRemoved'));
    renderSurahs($('surahSearch').value);
    return;
  }
  btn.disabled = true;
  const cache = await caches.open(AUDIO_CACHE);
  let done = 0, failed = 0;
  const queue = [];
  for (let a = 1; a <= total; a++) queue.push(a);
  async function worker() {
    while (queue.length) {
      const a = queue.shift();
      const url = verseUrl(n, a);
      try {
        const hit = await cache.match(url);
        if (!hit) {
          const res = await fetch(url);
          if (res && res.ok) await cache.put(url, res.clone());
          else failed++;
        }
      } catch (e) { failed++; }
      done++;
      btn.textContent = done + '/' + total;
    }
  }
  await Promise.all([worker(), worker(), worker(), worker()]);
  btn.disabled = false;
  if (failed === 0) {
    const set = downloadedSet(); set.add(dlKey(n)); store.set('downloaded', [...set]);
    btn.textContent = '✓';
    toast(T('dlDone'));
  } else {
    btn.textContent = '⬇';
    toast(tf('dlFailed', { n: failed }));
  }
  renderSurahs($('surahSearch').value);
}

/* --------------------------------------------------------------------- vues */
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  $('view-' + name).classList.remove('hidden');
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === name));
  if (name === 'coran') {
    if (!state.quran) {
      loadQuran().then(() => { renderSurahs($('surahSearch').value); renderResume(); })
                  .catch(() => toast(T('quranOffline')));
    }
  }
  if (name === 'reglages') syncSettings();
}

/* ------------------------------------------------------------------ الإعدادات */
const LANGS = [['ar', 'العربية'], ['fr', 'Français'], ['en', 'English']];

function syncSettings() {
  const ls = $('setLang');
  if (ls) {
    ls.innerHTML = '';
    for (const [code, label] of LANGS) {
      const o = document.createElement('option');
      o.value = code;
      o.textContent = label;
      ls.append(o);
    }
    ls.value = LANG;
  }

  const sel = $('setCity');
  sel.innerHTML = '';
  for (const c of state.cities) {
    const o = document.createElement('option');
    o.value = c.name;
    o.textContent = cityLabel(c.name);
    sel.append(o);
  }
  sel.value = state.city.name;

  const rs = $('setReciter');
  rs.innerHTML = '';
  for (const r of RECITERS) {
    const o = document.createElement('option');
    o.value = r.id;
    o.textContent = reciterLabel(r);
    rs.append(o);
  }
  rs.value = state.reciter;

  $('setFont').value = state.fontSize;
  $('setAdhan').checked = !!state.adhan;
  document.documentElement.style.setProperty('--ar-size', state.fontSize + 'px');
}

/* --------------------------------------------------------------- application */
function applyLang(code) {
  LANG = STR[code] ? code : 'en';
  store.set('lang', LANG);
  const html = document.documentElement;
  html.lang = LANG;
  html.dir = STR[LANG].dir;
  document.title = T('appTitle');

  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    if (STR[LANG][k] !== undefined) el.textContent = STR[LANG][k];
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => {
    el.placeholder = T(el.dataset.i18nPh);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    el.setAttribute('aria-label', T(el.dataset.i18nAria));
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.title = T(el.dataset.i18nTitle);
  });
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.lang === LANG);
  });

  $('cityChipName').textContent = cityLabel(state.city.name);
  if ($('setLang')) $('setLang').value = LANG;
  renderHijri();
  renderPrayers();
  if (state.quran) { renderSurahs($('surahSearch').value); renderResume(); }
  if (state.surah) {
    $('pReciter').textContent = reciterName();
    $('pVerse').textContent = tf('verseOf', { a: state.ayah, n: state.surah.ayahs.length });
    $('readerSub').textContent = state.surah.ayahs.length + ' ' + T('ayah') + ' · ' +
      (state.surah.rev === 'Meccan' ? T('meccan') : T('medinan'));
    renderReciterList();
  }
  syncSettings();
}

/* ------------------------------------------------------------------ التثبيت */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  $('installBtn').classList.remove('hidden');
});

/* ------------------------------------------------------------------ التشغيل */
async function init() {
  try {
    const res = await fetch('data/cities.json');
    const d = await res.json();
    state.cities = d.cities;
  } catch (e) {
    state.cities = [{ name: 'Casablanca', lat: 33.5883, lon: -7.6114 }];
  }
  if (!state.cities.some(c => c.name === state.city.name)) state.city = state.cities[0];

  applyLang(LANG);

  tickTimer = setInterval(() => { renderPrayers(); renderHijri(); }, 20000);

  document.querySelectorAll('.tab').forEach(t => {
    t.addEventListener('click', () => showView(t.dataset.view));
  });
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.addEventListener('click', () => applyLang(b.dataset.lang));
  });

  $('cityChip').addEventListener('click', () => showView('reglages'));

  $('setLang').addEventListener('change', e => applyLang(e.target.value));
  $('setCity').addEventListener('change', e => {
    const c = state.cities.find(x => x.name === e.target.value);
    if (!c) return;
    state.city = c;
    store.set('city', c);
    $('cityChipName').textContent = cityLabel(c.name);
    renderPrayers();
  });
  $('setReciter').addEventListener('change', e => chooseReciter(e.target.value));
  $('setFont').addEventListener('input', e => {
    state.fontSize = +e.target.value;
    store.set('fontSize', state.fontSize);
    document.documentElement.style.setProperty('--ar-size', state.fontSize + 'px');
  });
  $('setAdhan').addEventListener('change', e => {
    state.adhan = e.target.checked;
    store.set('adhan', state.adhan);
    if (state.adhan) toast(T('adhanOn'));
  });
  $('testAdhan').addEventListener('click', () => playAdhan());
  $('installBtn').addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    $('installBtn').classList.add('hidden');
  });

  $('surahSearch').addEventListener('input', e => renderSurahs(e.target.value));
  $('resumeBtn').addEventListener('click', () => openSurah(state.lastRead.s, state.lastRead.a));

  $('dlBtn').addEventListener('click', downloadSurah);
  $('pReciter').addEventListener('click', openReciterSheet);
  $('sheetBackdrop').addEventListener('click', closeReciterSheet);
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

  window.addEventListener('pointerdown', unlockAudio, { once: true });

  setTimeout(() => { loadQuran().then(() => { renderSurahs(); renderResume(); }).catch(() => {}); }, 1500);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', init);
