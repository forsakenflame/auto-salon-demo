(() => {
  'use strict';
  const CFG = window.RA_CONFIG || {};
  const I18N = window.RA_I18N || { kk: {}, dyn: {}, words: {} };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (n) => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';
  const digits = (v) => String(v || '').replace(/\D/g, '');

  /* ---------- Сайт всегда открывается сверху ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------- Язык ---------- */
  let lang = 'ru';
  try { if (localStorage.getItem('sa:lang') === 'kk') lang = 'kk'; } catch (e) {}
  const t = () => I18N.dyn[lang] || I18N.dyn.ru;
  const word = (v) => {
    if (lang !== 'kk') return v;
    const s = String(v || '').trim();
    const k = Object.keys(I18N.words).find((w) => s.toLowerCase().includes(w));
    return k ? s.toLowerCase().replace(k, I18N.words[k]) : s;
  };
  const applyLang = () => {
    document.documentElement.lang = lang === 'kk' ? 'kk' : 'ru';
    $$('[data-i18n]').forEach((el) => {
      if (el.dataset.ru == null) el.dataset.ru = el.textContent;
      const kk = I18N.kk[el.dataset.i18n];
      el.textContent = lang === 'kk' && kk ? kk : el.dataset.ru;
    });
    $$('[data-i18n-html]').forEach((el) => {
      if (el.dataset.ru == null) el.dataset.ru = el.innerHTML;
      const kk = I18N.kk[el.dataset.i18nHtml];
      el.innerHTML = lang === 'kk' && kk ? kk : el.dataset.ru;
    });
    $$('[data-i18n-ph]').forEach((el) => {
      if (el.dataset.ruPh == null) el.dataset.ruPh = el.getAttribute('placeholder') || '';
      const kk = I18N.kk[el.dataset.i18nPh];
      el.setAttribute('placeholder', lang === 'kk' && kk ? kk : el.dataset.ruPh);
    });
    $$('[data-i18n-aria]').forEach((el) => {
      if (el.dataset.ruAria == null) el.dataset.ruAria = el.getAttribute('aria-label') || '';
      const kk = I18N.kk[el.dataset.i18nAria];
      el.setAttribute('aria-label', lang === 'kk' && kk ? kk : el.dataset.ruAria);
    });
    $$('.lang__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.title = lang === 'kk' ? 'Demo Auto — Астанадағы автосалон: несие, trade-in, сатып алу' : 'Demo Auto — автосалон в Астане: кредит, trade-in, выкуп';
  };
  $$('.lang__btn').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.lang === lang) return;
    lang = b.dataset.lang;
    try { localStorage.setItem('sa:lang', lang); } catch (e) {}
    applyLang();
    renderChips(); renderBrands(); renderCars(false); renderTerms(); calc(false); updateWa();
    if (modalCar) fillModal(modalCar, true);
    syncCmp(); fillPickBodies();
  }));

  /* ---------- Шапка, меню, плавная прокрутка ---------- */
  const header = $('#header');
  const nav = $('#nav');
  const burger = $('#burger');
  // На телефоне и планшете шапка прячется, когда листают вниз, и возвращается, когда листают вверх
  const touchy = matchMedia('(max-width: 980px), (hover: none) and (pointer: coarse)');
  let headY = 0;
  const onScrollHeader = () => {
    const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight)); // без «резинки» iPhone
    header.classList.toggle('is-solid', y > 10);
    if (!touchy.matches || y < 80 || nav.classList.contains('is-open')) { header.classList.remove('is-away'); headY = y; return; }
    if (Math.abs(y - headY) < 8) return;
    header.classList.toggle('is-away', y > headY); headY = y;
  };
  header.addEventListener('focusin', () => header.classList.remove('is-away'));
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => { setMenu(!nav.classList.contains('is-open')); if (typeof updateBar === 'function') updateBar(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  let scrollAnim = 0;
  const smoothScrollTo = (y) => {
    cancelAnimationFrame(scrollAnim);
    const from = window.scrollY;
    const dist = y - from;
    if (reduced || Math.abs(dist) < 4) { window.scrollTo(0, y); return; }
    const dur = Math.min(1600, Math.max(900, Math.abs(dist) * 0.45));
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, from + dist * ease(p));
      if (p < 1) scrollAnim = requestAnimationFrame(step);
    };
    scrollAnim = requestAnimationFrame(step);
  };
  ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, () => cancelAnimationFrame(scrollAnim), { passive: true }));
  const goTo = (id) => {
    const el = id === 'top' ? null : document.getElementById(id);
    const y = el ? el.getBoundingClientRect().top + window.scrollY - header.offsetHeight + 1 - (id === 'calc' ? 18 : 0) : 0;
    smoothScrollTo(Math.max(0, y));
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('wa-link')) return;
    const id = a.getAttribute('href').slice(1);
    if (!id || (id !== 'top' && !document.getElementById(id))) return;
    e.preventDefault();
    setMenu(false);
    goTo(id);
  });

  /* ---------- Появление при прокрутке ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      io.unobserve(el);
      el.classList.add('is-in');
      // после появления снимаем класс, чтобы у блока работали свои ховеры и нажатия
      if (el.classList.contains('reveal')) setTimeout(() => el.classList.remove('reveal', 'is-in'), 1000);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  const watch = (el) => (io ? io.observe(el) : el.classList.add('is-in'));
  $$('.reveal').forEach(watch);
  // «Много банков»: провода и банки загораются по очереди, когда схема видна на экране
  const fan = $('#fan');
  if (fan) {
    if (io) new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { fan.classList.add('is-on'); o.disconnect(); } }, { threshold: 0.35 }).observe(fan);
    else fan.classList.add('is-on');
  }

  /* ---------- Таблица: разбор CSV ---------- */
  const colKey = (h) => {
    const s = String(h || '').trim().toLowerCase().replace(/ё/g, 'е');
    if (/^марк/.test(s)) return 'марка';
    if (/^модел/.test(s)) return 'модель';
    if (/^год/.test(s)) return 'год';
    if (/^пробег/.test(s)) return 'пробег';
    if (/^(стар|прежн|было)/.test(s)) return 'старая_цена';
    if (/^цен/.test(s)) return 'цена';
    if (/^кузов/.test(s)) return 'кузов';
    if (/^двиг/.test(s)) return 'двигатель';
    if (/^(короб|кпп)/.test(s)) return 'коробка';
    if (/^привод/.test(s)) return 'привод';
    if (/^цвет/.test(s)) return 'цвет';
    if (/^фото/.test(s)) return 'фото';
    if (/^статус/.test(s)) return 'статус';
    if (/^показ/.test(s)) return 'показывать';
    return s;
  };
  const parseCSV = (text) => {
    const rows = [];
    let row = [], cell = '', q = false;
    text = String(text || '').replace(/^﻿/, '');
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    const clean = rows.filter((r) => r.some((x) => x.trim() !== ''));
    if (clean.length < 2) return [];
    const head = clean[0].map(colKey);
    return clean.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] || '').trim()])));
  };
  const isShown = (v) => !/^(false|нет|жоқ|no|0)$/i.test(String(v || '').trim());
  const toNum = (v) => { const n = digits(String(v || '').replace(/[.,]\d{1,2}$/, '')); return n ? Number(n) : null; };
  const bodyKey = (v) => {
    const s = String(v || '').toLowerCase();
    if (/седан|лифтбек/.test(s)) return 'sedan';
    if (/хэтч|хетч|универсал/.test(s)) return 'hatch';
    if (/мини|микро|вэн|вен/.test(s)) return 'van';
    return 'suv';
  };
  const COLORS = { бел: '#e6eaef', чёр: '#2a2f36', чер: '#2a2f36', сер: '#7f8994', сереб: '#bcc5cf', син: '#2f6fc4', голуб: '#62a6e6', красн: '#c8353a', бордов: '#7c2230', коричн: '#6b4a36', беж: '#c9b28e', зел: '#2f7a55', жёлт: '#e0b52e', желт: '#e0b52e', оранж: '#e07a2e' };
  const colorHex = (v) => {
    const s = String(v || '').toLowerCase();
    const k = Object.keys(COLORS).sort((a, b) => b.length - a.length).find((c) => s.startsWith(c));
    return k ? COLORS[k] : '#9aa6b4';
  };
  // Фото: ссылка «Поделиться» Google Диска → уменьшенная картинка; либо прямая ссылка / img/…
  const photoSrc = (v, w = 800) => {
    const s = String(v || '').trim().split(/\s+/)[0] || '';
    const m = /^https?:\/\/(?:drive|docs)\.google\.com\/.*?(?:\/d\/|[?&]id=)([\w-]{20,})/.exec(s);
    if (m) return `https://lh3.googleusercontent.com/d/${m[1]}=w${w}`;
    // свои фото лежат в двух размерах: имя.webp — для окна машины, имя-s.webp — для карточки
    if (w <= 800 && /^img\/cars\/.+\.webp$/.test(s)) return s.replace(/\.webp$/, '-s.webp');
    return /^https?:\/\/|^img\//.test(s) ? s : '';
  };
  // Фото с Диска грузим без адреса сайта (referrerpolicy): по нему Google ограничивает частые запросы.
  // Если Google всё же на секунду отказал, пробуем ещё два раза (через 0,8 и 2 с),
  // и только потом показываем рисунок машины (обычная картинка) или убираем размытый фон (gal__bg).
  window.raImgErr = (img) => {
    const n = +(img.dataset.retry || 0);
    const m = /^(https:\/\/lh3\.googleusercontent\.com\/d\/[\w-]+)=[ws](\d+)$/.exec(img.getAttribute('src') || '');
    if (m && n < 2) {
      img.dataset.retry = n + 1;
      // другой вид той же ссылки (=s вместо =w), чтобы браузер не взял неудачный ответ из памяти
      setTimeout(() => { img.src = `${m[1]}=${n ? 'w' : 's'}${+m[2] - n - 1}`; }, n ? 2000 : 800);
      return;
    }
    if (img.classList.contains('gal__bg') || !img.dataset.sil) img.remove();
    else img.replaceWith(document.createRange().createContextualFragment(img.dataset.sil));
  };
  // В ячейке «Фото» может быть несколько ссылок — через пробел, запятую или с новой строки
  const photoList = (v, w) => String(v || '').split(/[\s,;]+/).map((x) => photoSrc(x, w)).filter(Boolean);
  // Адрес машины для ссылки: «toyota-camry-2021». Латиница и цифры, остальное — дефисы.
  const TR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'ch',ш:'sh',щ:'sh',ы:'y',э:'e',ю:'yu',я:'ya',ә:'a',ғ:'g',қ:'k',ң:'n',ө:'o',ұ:'u',ү:'u',һ:'h',і:'i' };
  const slugify = (v) => String(v || '').toLowerCase().replace(/[а-яёәғқңөұүһі]/g, (ch) => TR[ch] || '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const normalize = (rows) => rows
    .filter((r) => isShown(r['показывать']) && (r['марка'] || r['модель']) && toNum(r['цена']))
    .map((r, i) => {
      const st = String(r['статус'] || '').toLowerCase();
      return {
        id: 'c' + i,
        name: [r['марка'], r['модель']].filter(Boolean).join(' '),
        year: toNum(r['год']) || 0,
        km: toNum(r['пробег']) || 0,
        price: toNum(r['цена']),
        oldPrice: toNum(r['старая_цена']) || 0,
        body: bodyKey(r['кузов']),
        engine: r['двигатель'] || '', gear: r['коробка'] || '', drive: r['привод'] || '', color: r['цвет'] || '',
        hex: colorHex(r['цвет']),
        brand: (r['марка'] || '').trim(),
        photos: photoList(r['фото'], 800), photosBig: photoList(r['фото'], 1600),
        status: /прод|сатыл/.test(st) ? 'sold' : /брон/.test(st) ? 'hold' : 'ok',
        order: i
      };
    });

  let cars = [];
  const load = (text) => {
    if (/^\s*</.test(text || '')) return false; // вместо таблицы пришла страница (ошибка Google)
    const list = normalize(parseCSV(text));
    if (!list.length) return false; // пустую или сломанную таблицу не принимаем
    // у одинаковых машин адрес различается пробегом: …-2021-68000
    const seen = {};
    list.forEach((c) => {
      let sl = slugify(`${c.name} ${c.year}`) || c.id;
      if (seen[sl]) sl += '-' + c.km;
      while (seen[sl]) sl += 'x';
      seen[sl] = 1;
      c.slug = sl;
    });
    cars = list;
    return true;
  };
  let cached = null;
  try { cached = localStorage.getItem('sa:cars'); } catch (e) {}
  // Первый визит: таблица ещё не скачана — показываем заготовки карточек, а не чужие условные машины.
  // Запасной список из data.js — только если Google так и не ответил.
  const hasSheet = !!(CFG.sheets && CFG.sheets.cars);
  let loading = false;
  if (!(hasSheet && cached && load(cached))) {
    if (hasSheet) loading = true;
    else load((window.RA_FALLBACK || {}).cars);
  }

  /* ---------- Силуэт машины ---------- */
  // Рисунки машин лежат в index.html (<symbol id="car-…">), их собирает <папка инструментов>/cars_gen.py
  const BODIES = ['sedan', 'suv', 'hatch', 'van'];
  const silSVG = (body, hex) => `<svg class="sil" viewBox="0 0 400 160" aria-hidden="true" style="--car:${hex}"><use href="#car-${BODIES.includes(body) ? body : 'suv'}"/></svg>`;

  /* ---------- Кредит: платёж ---------- */
  const credit = Object.assign({ rate: 24, months: [12, 24, 36, 48, 60, 72, 84], defaultMonths: 60 }, CFG.credit || {});
  const monthly = (sum, months) => {
    if (sum <= 0) return 0;
    const r = credit.rate / 100 / 12;
    return r ? (sum * r) / (1 - Math.pow(1 + r, -months)) : sum / months;
  };

  const HEART = '<svg class="icon heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>';

  /* ---------- Каталог ---------- */
  const carsEl = $('#cars');
  const moreBtn = $('#more');
  const PAGE = matchMedia('(max-width: 640px)').matches ? 4 : 8; // на телефоне сначала 4 машины
  let fBody = 'all', fMax = Infinity, sortBy = 'new', shown = PAGE, fBrand = 'all', query = '', favOnly = false;
  // список сравнения (до 3 машин) тоже хранится в браузере
  let cmp = [];
  try { cmp = JSON.parse(localStorage.getItem('sa:cmp') || '[]').slice(0, 3); } catch (e) {}
  // избранное хранится только в этом браузере
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem('sa:favs') || '[]')); } catch (e) {}
  const saveFavs = () => { try { localStorage.setItem('sa:favs', JSON.stringify([...favs])); } catch (e) {} };
  // русские названия марок → латиница, чтобы «тойота» находила Toyota
  const ALIAS = { 'тойот': 'toyota', 'хенд': 'hyundai', 'хунд': 'hyundai', 'хёнд': 'hyundai', 'хюнд': 'hyundai', 'киа': 'kia', 'лексус': 'lexus', 'шевр': 'chevrolet', 'чанган': 'changan', 'бид': 'byd', 'бюд': 'byd', 'мерс': 'mercedes', 'бмв': 'bmw', 'ауди': 'audi', 'фольц': 'volkswagen', 'фольксваг': 'volkswagen', 'нисс': 'nissan', 'нис': 'nissan', 'мазд': 'mazda', 'хавал': 'haval', 'джил': 'geely', 'чери': 'chery', 'шкод': 'skoda', 'рено': 'renault', 'лада': 'lada', 'субар': 'subaru', 'митсуб': 'mitsubishi', 'мицуб': 'mitsubishi', 'хонд': 'honda', 'камри': 'camry', 'прадо': 'prado', 'крузер': 'cruiser', 'крузак': 'cruiser', 'зикр': 'zeekr', 'ли авто': 'li' };
  const queryWords = (q) => String(q || '').toLowerCase().replace(/ё/g, 'е').split(/\s+/).filter(Boolean)
    .map((w) => { const k = Object.keys(ALIAS).sort((a, b) => b.length - a.length).find((a) => w.startsWith(a)); return k ? ALIAS[k] : w; });
  const inBudget = (p) => p <= fMax;

  // сколько машин даст каждая плитка с учётом остальных фильтров
  const matchOthers = (c, skip) => (skip === 'body' || fBody === 'all' || c.body === fBody) && (skip === 'price' || inBudget(c.price))
    && (fBrand === 'all' || c.brand === fBrand) && (!favOnly || favs.has(c.slug))
    && queryWords(query).every((w) => `${c.name} ${c.year}`.toLowerCase().includes(w));
  const filtersOn = () => fBody !== 'all' || fMax !== Infinity || fBrand !== 'all' || !!query.trim() || favOnly;

  /* ---------- Мини-шоурум: кузов листается свайпом, бюджет — ползунком ---------- */
  const reel = $('#showTrack'), tabsEl = $('#bodyChips'), budget = $('#budget'), barsEl = $('#budgetBars');
  const BARS = 16;
  let slides = ['all'], cur = 0, lock = -1, settleT = 0, bMin = 0, bMax = 1, STEP = 5e5;
  const mln = (v) => (v / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 1 });
  const bodyImg = (b, cls = '') => `<img class="${cls}" src="img/body-${b}.webp?v=4" alt="" width="1080" height="600" loading="lazy" decoding="async" draggable="false">`;
  const slideX = (i) => { const el = reel.children[i]; return el ? el.offsetLeft - (reel.clientWidth - el.offsetWidth) / 2 : 0; };
  // положение каждой машины зависит только от прокрутки: в центре крупная, по краям меньше и темнее
  const paintTrack = () => {
    const mid = reel.scrollLeft + reel.clientWidth / 2;
    let best = 0, bd = 1e9;
    [...reel.children].forEach((el, i) => {
      const d = Math.max(-2, Math.min(2, (el.offsetLeft + el.offsetWidth / 2 - mid) / el.offsetWidth)), a = Math.min(1, Math.abs(d));
      el.firstElementChild.style.transform = `translate3d(${(-d * 18).toFixed(2)}%, ${(-a * 5).toFixed(2)}%, 0) scale(${(1 - a * 0.36).toFixed(3)})`;
      el.firstElementChild.style.opacity = (1 - a * 0.68).toFixed(3);
      if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
    });
    return best;
  };
  const setCur = (i, force) => { // подпись, значки и стрелки
    if (i === cur && !force) return;
    cur = i;
    const b = slides[i];
    $('#showName').textContent = b === 'all' ? t().allCars : t()[b];
    if (!force) { const h = $('.show__head'); h.classList.remove('is-swap'); void h.offsetWidth; h.classList.add('is-swap'); }
    $$('.show__tab', tabsEl).forEach((x, k) => x.setAttribute('aria-pressed', String(k === i)));
    [...reel.children].forEach((x, k) => { x.classList.toggle('is-on', k === i); });
    tabsEl.style.setProperty('--c', i);
    $('#showPrev').disabled = i === 0; $('#showNext').disabled = i === slides.length - 1;
    showInfo();
  };
  const showInfo = () => {
    const b = slides[cur], list = cars.filter((c) => matchOthers(c, 'body') && (b === 'all' || c.body === b));
    $('#showInfo').textContent = loading ? '' : list.length ? t().showInfo(list.length, mln(Math.min(...list.map((c) => c.price)))) : t().showNone;
  };
  const applyBody = (b) => { if (b === fBody) return; fBody = b; shown = PAGE; updateCounts(); renderCars(true); };
  const goSlide = (i, instant) => {
    i = Math.max(0, Math.min(slides.length - 1, i));
    const x = slideX(i), soft = !instant && !reduced;
    lock = soft && Math.abs(reel.scrollLeft - x) > 2 ? i : -1;
    setCur(i, instant);
    reel.scrollTo({ left: x, behavior: soft ? 'smooth' : 'instant' });
    if (!soft) paintTrack();
    applyBody(slides[i]);
  };
  let trackRaf = 0;
  reel.addEventListener('scroll', () => {
    if (!trackRaf) trackRaf = requestAnimationFrame(() => { trackRaf = 0; const i = paintTrack(); if (lock < 0) setCur(i); });
    clearTimeout(settleT);
    settleT = setTimeout(() => { lock = -1; setCur(paintTrack()); applyBody(slides[cur]); }, 140); // остановились — применяем
  }, { passive: true });
  ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => reel.addEventListener(ev, () => { lock = -1; }, { passive: true }));
  reel.addEventListener('click', (e) => { const el = e.target.closest('.show__slide'); if (el) goSlide([...reel.children].indexOf(el)); });
  tabsEl.addEventListener('click', (e) => { const b = e.target.closest('.show__tab'); if (b) goSlide(slides.indexOf(b.dataset.body)); });
  $('#showPrev').addEventListener('click', () => goSlide(cur - 1));
  $('#showNext').addEventListener('click', () => goSlide(cur + 1));
  let trackW = 0;
  const onTrackSize = () => { if (reel.clientWidth === trackW) return; trackW = reel.clientWidth; reel.scrollTo({ left: slideX(cur), behavior: 'instant' }); paintTrack(); };
  if ('ResizeObserver' in window) new ResizeObserver(onTrackSize).observe(reel); else window.addEventListener('resize', onTrackSize);

  const updateCounts = () => { // числа под значками, столбики бюджета, кнопка «Показать»
    const d = t(), base = cars.filter((c) => matchOthers(c, 'body'));
    $$('.show__tab', tabsEl).forEach((x) => {
      const b = x.dataset.body, n = b === 'all' ? base.length : base.filter((c) => c.body === b).length;
      $('.show__n', x).textContent = loading ? '' : n;
      x.setAttribute('aria-label', d[b] + (loading ? '' : `. ${d.found(n)}`));
      x.classList.toggle('is-zero', !loading && !n);
    });
    showInfo();
    const bins = Array(BARS).fill(0), w = (bMax - bMin) / BARS;
    cars.forEach((c) => { if (matchOthers(c, 'price')) bins[Math.max(0, Math.min(BARS - 1, Math.ceil((c.price - bMin) / w) - 1))]++; });
    const top = Math.max(1, ...bins);
    [...barsEl.children].forEach((el, i) => {
      el.style.transform = `scaleY(${bins[i] ? 0.2 + 0.8 * bins[i] / top : 0.06})`;
      el.classList.toggle('is-on', !i || bMin + i * w < fMax);
    });
    const n = cars.filter((c) => matchOthers(c)).length, go = $('#goCars');
    go.textContent = loading ? d.loading : n ? d.goCars(n) : d.goNone;
    go.classList.toggle('is-none', !loading && !n);
    $('#resetBtn').hidden = !filtersOn();
  };
  const showBudget = () => {
    const d = t(), any = fMax === Infinity;
    budget.value = any ? bMax : fMax;
    budget.style.setProperty('--p', ((budget.value - bMin) / (bMax - bMin) * 100).toFixed(2) + '%');
    $('#budgetSum').textContent = any ? d.anyPrice : d.budgetTo(mln(fMax));
    $('#budgetMonth').textContent = any ? d.budgetAny : d.perMonth(fmt(monthly(fMax, credit.defaultMonths)));
    budget.setAttribute('aria-valuetext', any ? d.anyPrice : d.budgetTo(mln(fMax)));
  };
  let budgetT = 0;
  budget.addEventListener('input', () => {
    const v = +budget.value;
    fMax = v >= bMax ? Infinity : v; shown = PAGE;
    showBudget(); updateCounts();
    clearTimeout(budgetT); budgetT = setTimeout(() => renderCars(true), 160); // карточки — когда палец замедлился
  });
  $('#goCars').addEventListener('click', () => { if (loading) return; if (cars.some((c) => matchOthers(c))) goTo('results'); else resetFilters(); });

  const renderChips = () => {
    const d = t();
    // пока каталог грузится, показываем все виды кузова
    const bodies = BODIES.filter((b) => loading || cars.some((c) => c.body === b));
    if (fBody !== 'all' && !bodies.includes(fBody)) fBody = 'all';
    const next = ['all', ...bodies];
    if (next.join() !== slides.join() || !reel.children.length) {
      slides = next;
      reel.innerHTML = slides.map((b) => `<div class="show__slide" data-body="${b}"><div class="show__car">${b === 'all'
        ? `<div class="show__all" data-n="${Math.min(3, bodies.length)}">${bodies.slice(0, 3).map((x, i) => bodyImg(x, 'p' + i)).join('')}</div>` : bodyImg(b)}</div></div>`).join('');
    }
    tabsEl.style.setProperty('--n', slides.length);
    tabsEl.innerHTML = '<span class="show__thumb" aria-hidden="true"></span>' + slides.map((b) => `<button type="button" class="show__tab" data-body="${b}" aria-pressed="false">${b === 'all'
      ? '<svg class="show__ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.8"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.8"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.8"/></svg>'
      : `<img class="show__ic show__ic--car" src="img/mini-${b}.webp?v=2" alt="" width="324" height="135" decoding="async" draggable="false">`}<span class="show__lbl">${esc(d[b])}</span><span class="show__n"></span></button>`).join('');
    const prices = cars.map((c) => c.price).filter((p) => p > 0);
    bMin = Math.ceil((prices.length ? Math.min(...prices) : 5e6) / STEP) * STEP;
    bMax = Math.max(bMin + STEP * 4, Math.ceil((prices.length ? Math.max(...prices) : 25e6) / STEP) * STEP);
    if (fMax >= bMax) fMax = Infinity; else if (fMax < bMin) fMax = bMin;
    Object.assign(budget, { min: bMin, max: bMax, step: STEP });
    if (barsEl.children.length !== BARS) barsEl.innerHTML = '<i></i>'.repeat(BARS);
    showBudget(); updateCounts();
    goSlide(slides.indexOf(fBody), true);
  };
  $('#resetBtn').addEventListener('click', () => resetFilters());
  $('#sort').addEventListener('change', (e) => { sortBy = e.target.value; renderCars(true); });
  const renderBrands = () => {
    const counts = {};
    cars.forEach((c) => { if (c.brand) counts[c.brand] = (counts[c.brand] || 0) + 1; });
    const list = Object.keys(counts).sort((a, b) => a.localeCompare(b));
    if (fBrand !== 'all' && !list.includes(fBrand)) fBrand = 'all';
    $('#brand').innerHTML = `<option value="all">${esc(t().allBrands)}</option>` +
      list.map((b) => `<option value="${esc(b)}"${b === fBrand ? ' selected' : ''}>${esc(b)} (${counts[b]})</option>`).join('');
  };
  $('#brand').addEventListener('change', (e) => { fBrand = e.target.value; shown = PAGE; updateCounts(); renderCars(true); });
  let qTimer = 0;
  $('#q').addEventListener('input', (e) => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { query = e.target.value; shown = PAGE; updateCounts(); renderCars(true); }, 160);
  });
  const favBtn = $('#favOnly');
  const renderFavBtn = () => {
    $('#favCount').textContent = favs.size;
    favBtn.hidden = !favs.size && !favOnly;
    favBtn.setAttribute('aria-pressed', String(favOnly));
  };
  favBtn.addEventListener('click', () => { favOnly = !favOnly; shown = PAGE; renderFavBtn(); updateCounts(); renderCars(true); });
  const toggleFav = (c, btn) => {
    if (favs.has(c.slug)) favs.delete(c.slug); else favs.add(c.slug);
    saveFavs();
    const on = favs.has(c.slug);
    $$(`.car[data-id="${c.id}"] .car__fav`, carsEl).forEach((b) => b.setAttribute('aria-pressed', String(on)));
    if (btn) { btn.classList.remove('is-pop'); void btn.offsetWidth; if (on) btn.classList.add('is-pop'); }
    if (modalCar === c) fillFav(c);
    renderFavBtn();
    if (favOnly) { updateCounts(); if (!on) renderCars(false); }
  };
  const resetFilters = () => {
    fBody = 'all'; fMax = Infinity; fBrand = 'all'; query = ''; favOnly = false; shown = PAGE;
    $('#q').value = ''; $('#brand').value = 'all';
    renderChips(); renderFavBtn(); renderCars(true);
  };
  moreBtn.addEventListener('click', () => { shown += PAGE; renderCars(true, true); });

  const filtered = () => {
    const words = queryWords(query);
    const list = cars.filter((c) => (fBody === 'all' || c.body === fBody) && inBudget(c.price)
      && (fBrand === 'all' || c.brand === fBrand)
      && (!favOnly || favs.has(c.slug))
      && words.every((w) => `${c.name} ${c.year}`.toLowerCase().includes(w)));
    const cmp = { new: (a, b) => b.year - a.year || a.km - b.km, cheap: (a, b) => a.price - b.price, dear: (a, b) => b.price - a.price }[sortBy];
    // проданные — в конце списка
    return list.sort((a, b) => (a.status === 'sold') - (b.status === 'sold') || cmp(a, b));
  };
  const isDrop = (c) => c.oldPrice > c.price;
  const CMP_IC = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13m0 0-3.5-3.5M17 8l-3.5 3.5M20 16H7m0 0 3.5-3.5M7 16l3.5 3.5"/></svg>';
  const carMeta = (c) => [c.year, c.km ? c.km.toLocaleString('ru-RU') + ' ' + t().km : '', word(c.engine), word(c.gear)].filter(Boolean).join(' · ');
  const tag = (c) => {
    const d = t();
    if (c.status === 'sold') return `<span class="car__tag car__tag--sold">${d.sold}</span>`;
    if (c.status === 'hold') return `<span class="car__tag car__tag--hold">${d.hold}</span>`;
    if (isDrop(c)) return `<span class="car__tag car__tag--drop">${d.drop}</span>`;
    if (!c.km) return `<span class="car__tag car__tag--new">${d.isNew}</span>`;
    return '';
  };
  const imgHTML = (src, c, eager) => `<img src="${esc(src)}" alt="${esc(c.name)}" ${eager ? '' : 'loading="lazy"'} referrerpolicy="no-referrer" width="800" height="500" onerror="raImgErr(this)" data-sil="${esc(silSVG(c.body, c.hex))}">`;
  const picHTML = (c) => (c.photos.length ? imgHTML(c.photos[0], c) : silSVG(c.body, c.hex));

  /* Рисунки «спереди» и «сзади» — пока у машины нет фото, в окне листаются три вида */
  const viewSVG = (c, rear) => {
    const y = c.body === 'sedan' || c.body === 'hatch' ? 46 : 32;
    const lights = rear
      ? '<path d="M80 95H146V106H82Z" fill="#ff3b3b"/><path d="M320 95H254V106H318Z" fill="#ff3b3b"/><path d="M146 99H254" stroke="#ff3b3b" stroke-opacity=".55" stroke-width="2"/><rect x="170" y="112" width="60" height="14" rx="2" fill="#d8dee6"/>'
      : '<path d="M84 95 134 99 132 108 86 106Z" fill="#e8f3ff"/><path d="M316 95 266 99 268 108 314 106Z" fill="#e8f3ff"/><rect x="158" y="99" width="84" height="22" rx="7" fill="#0b1016"/><path d="M166 106h68M166 113h68" stroke="#3b4652" stroke-width="2"/><rect x="176" y="126" width="48" height="10" rx="2" fill="#d8dee6"/>';
    const cabin = `M120 82 138 ${y + 6}C141 ${y} 146 ${y - 2} 152 ${y - 2}H248C254 ${y - 2} 259 ${y} 262 ${y + 6}L280 82Z`;
    const low = 'M72 132V100C72 88 80 82 92 81H308C320 82 328 88 328 100V132C328 138 324 141 318 141H82C76 141 72 138 72 132Z';
    return `<svg class="sil sil--view" viewBox="0 0 400 160" aria-hidden="true" style="--car:${c.hex}">
      <ellipse cx="200" cy="152" rx="150" ry="6" fill="#000" opacity=".55"/>
      <rect x="82" y="112" width="36" height="42" rx="9" fill="#07090c"/><rect x="282" y="112" width="36" height="42" rx="9" fill="#07090c"/>
      <path class="sil__body" d="${cabin}"/><path class="sil__shade" d="${cabin}"/>
      <path class="sil__glass" d="M131 80 145 ${y + 8}C147 ${y + 4} 150 ${y + 3} 154 ${y + 3}H246C250 ${y + 3} 253 ${y + 4} 255 ${y + 8}L269 80Z"/>
      <path class="sil__body" d="M120 76h-16c-4 0-6 3-5 6l2 4h19ZM280 76h16c4 0 6 3 5 6l-2 4h-19Z"/>
      <path class="sil__body" d="${low}"/><path class="sil__shade" d="${low}"/>
      ${lights}
    </svg>`;
  };

  const skelHTML = (n) => Array.from({ length: n }, (_, i) => `
      <div class="car car--skel" aria-hidden="true" style="--i:${i}">
        <div class="car__pic">${silSVG('sedan', '#2b333d')}</div>
        <div class="car__body"><span class="skel skel--name"></span><span class="skel skel--meta"></span><span class="skel skel--price"></span><span class="skel skel--month"></span></div>
      </div>`).join('');
  const renderCars = (animate, keepOld) => {
    const d = t();
    carsEl.setAttribute('aria-busy', String(loading));
    if (loading) {
      $('#found').textContent = d.loading;
      const was = carsEl.querySelector('.car--skel');
      if (!was) carsEl.innerHTML = skelHTML(PAGE);
      if (!animate || was) $$('.car', carsEl).forEach((el) => el.classList.add('is-in'));
      else requestAnimationFrame(() => requestAnimationFrame(() => $$('.car', carsEl).forEach((el) => el.classList.add('is-in'))));
      moreBtn.hidden = true;
      return;
    }
    const list = filtered();
    $('#found').textContent = d.found(list.length);
    const page = list.slice(0, shown);
    const before = keepOld ? carsEl.children.length : 0;
    carsEl.innerHTML = page.length ? page.map((c) => `
      <article class="car${c.status === 'sold' ? ' car--sold' : ''}${animate ? '' : ' is-in'}" data-id="${c.id}">
        <div class="car__pic">${picHTML(c)}${tag(c)}${c.photos.length > 1 ? `<span class="car__count">${esc(d.photoN(c.photos.length))}</span>` : ''}</div>
        <div class="car__body">
          <h3 class="car__name">${esc(c.name)}</h3>
          <p class="car__meta">${esc(carMeta(c))}</p>
          <p class="car__price">${fmt(c.price)}${isDrop(c) ? `<s class="car__old">${fmt(c.oldPrice)}</s>` : ''}</p>
          ${c.status === 'sold' ? '' : `<p class="car__month">${d.perMonth(fmt(monthly(c.price, credit.defaultMonths)))}</p>`}
        </div>
        ${c.status === 'sold' ? '' : `<button type="button" class="car__open" aria-label="${esc(c.name + ', ' + c.year + ', ' + fmt(c.price))}"></button>
        <button type="button" class="car__fav" aria-pressed="${favs.has(c.slug)}" aria-label="${esc(d.favAdd + ': ' + c.name)}">${HEART}</button>
        <button type="button" class="car__cmp" aria-pressed="${cmp.includes(c.slug)}" aria-label="${esc(d.cmpAdd + ': ' + c.name)}" title="${esc(d.cmpAdd)}">${CMP_IC}</button>`}
      </article>`).join('') : `<div class="cars__empty"><p>${esc(favOnly && !favs.size ? d.favEmpty : d.empty)}</p><div class="cars__empty-btns"><button type="button" class="btn btn--accent btn--small" data-pick>${esc(d.pickBtn)}</button><button type="button" class="btn btn--ghost btn--small" data-reset>${esc(d.reset)}</button></div></div>`;
    moreBtn.hidden = list.length <= shown;
    if (animate) {
      $$('.car', carsEl).forEach((el, i) => {
        if (i < before) { el.classList.add('is-in'); return; }
        const delay = Math.min(i - before, 8) * 50;
        el.style.transitionDelay = delay + 'ms';
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
        setTimeout(() => { el.style.transitionDelay = ''; }, 600 + delay);
      });
    }
  };
  // первое появление карточек — когда каталог доедет до экрана
  renderChips();
  renderCars(false);
  $$('.car', carsEl).forEach((el) => el.classList.remove('is-in'));
  if (io) {
    const cio = new IntersectionObserver((en) => {
      if (!en.some((e) => e.isIntersecting)) return;
      cio.disconnect();
      $$('.car', carsEl).forEach((el, i) => {
        el.style.transitionDelay = Math.min(i, 8) * 60 + 'ms';
        el.classList.add('is-in');
        setTimeout(() => { el.style.transitionDelay = ''; }, 1200);
      });
    }, { threshold: 0.05 });
    cio.observe(carsEl);
  } else $$('.car', carsEl).forEach((el) => el.classList.add('is-in'));

  carsEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-reset]')) { resetFilters(); return; }
    if (e.target.closest('[data-pick]')) { goToPick(); return; }
    const card = e.target.closest('.car');
    const c = card && cars.find((x) => x.id === card.dataset.id);
    if (!c) return;
    const fav = e.target.closest('.car__fav');
    if (fav) { toggleFav(c, fav); return; }
    if (e.target.closest('.car__cmp')) { toggleCmp(c); return; }
    if (e.target.closest('.car__open')) openModal(c, e.target.closest('.car__open'));
  });

  /* ---------- Свежие данные из Google Таблицы ---------- */
  if (CFG.sheets && CFG.sheets.cars) {
    const ctrl = 'AbortController' in window ? new AbortController() : null;
    const timer = setTimeout(() => ctrl && ctrl.abort(), 9000);
    const show = () => {
      loading = false;
      renderChips(); renderBrands(); renderCars(true);
      syncCmp();
      if (modal.hidden) { openFromUrl(); return; }
      // окно машины открыто со старыми данными — подставляем свежие (фото, цену…)
      const fresh = modalCar && cars.find((x) => x.slug === modalCar.slug);
      if (fresh) {
        const samePhotos = fresh.photosBig.join() === modalCar.photosBig.join();
        modalCar = fresh;
        fillModal(fresh, samePhotos);
        if (!samePhotos) { resetTrack(); updateArrows(); }
      }
    };
    fetch(CFG.sheets.cars, { signal: ctrl ? ctrl.signal : undefined, cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then((text) => {
        if (text === cached) return;
        if (!load(text)) throw new Error('bad sheet');
        try { localStorage.setItem('sa:cars', text); } catch (e) {}
        show();
      })
      .catch(() => {
        // нет сети или таблица недоступна: если показывать нечего — берём запасной список
        if (loading) { load((window.RA_FALLBACK || {}).cars); show(); }
      })
      .finally(() => clearTimeout(timer));
  }

  /* ---------- Окно машины ---------- */
  const modal = $('#modal');
  let modalCar = null, lastFocus = null, closeTimer = 0;
  const track = $('#galTrack'), dotsEl = $('#galDots');
  let slideCount = 0, slideNow = 0, settleTimer = 0;
  let galTarget = null, touching = false; // куда едет лента после стрелок; держит ли человек палец на фото
  // Бесконечная листалка: по краям стоят копии кадров (до трёх с каждой стороны). Долистали до копии —
  // незаметно перескакиваем на настоящий кадр, и можно листать по кругу в обе стороны.
  // Запас в несколько копий нужен для быстрых свайпов на телефоне: с одной копией лента упиралась в край.
  const looped = () => slideCount > 1;
  const off = () => (looped() ? Math.min(slideCount, 3) : 0);
  const galW = () => track.getBoundingClientRect().width || 1; // точная ширина кадра (clientWidth округляет)
  const cloneOf = (html) => html.replace('<div class="gal__slide', '<div aria-hidden="true" class="is-clone gal__slide').replace(/<a /g, '<a tabindex="-1" ');
  // Подпись под фото-примером: автор и лицензия (RA_CREDITS в data.js). У фото салона подписи нет.
  const creditHTML = (src) => {
    const m = /^img\/cars\/(.+)\.webp$/.exec(src), k = m && (window.RA_CREDITS || {})[m[1]];
    if (!k) return '';
    const link = (href, text) => (href ? `<a href="${esc(href)}" target="_blank" rel="noopener nofollow">${esc(text)}</a>` : esc(text));
    return `<span class="gal__credit"><span class="gal__credit-t">${esc(t().photoDemo)}</span> · ${link(k[2], k[0])}, ${link(k[3], k[1])}</span>`;
  };
  const fillGallery = (c) => {
    const d = t();
    const slides = c.photosBig.length
      ? c.photosBig.map((src, i) => `<div class="gal__slide gal__slide--photo"><img class="gal__bg" src="${esc(src)}" alt="" aria-hidden="true" referrerpolicy="no-referrer" ${i ? 'loading="lazy"' : ''} onerror="raImgErr(this)">${imgHTML(src, c, i === 0)}${creditHTML(src)}</div>`)
      : [silSVG(c.body, c.hex), viewSVG(c, false), viewSVG(c, true)].map((svg, i) =>
          `<div class="gal__slide">${svg}<span class="gal__cap" data-v="${i}">${esc([d.views.side, d.views.front, d.views.rear][i])} · ${esc(d.drawNote)}</span></div>`);
    slideCount = slides.length; slideNow = 0;
    const k = off();
    track.innerHTML = (k ? [...slides.slice(-k).map(cloneOf), ...slides, ...slides.slice(0, k).map(cloneOf)] : slides).join('');
    resetTrack();
    dotsEl.innerHTML = slideCount > 1 ? slides.map((_, i) => `<span${i ? '' : ' class="is-on"'}></span>`).join('') : '';
    $('#galPrev').hidden = $('#galNext').hidden = slideCount < 2;
    $('#galTag').innerHTML = tag(c);
    $('#galFull').hidden = !c.photosBig.length;
    updateArrows();
    fitPic();
  };
  // На телефоне рамка фото принимает форму первого фото (от 4:5 до 16:9), чтобы фото было видно целиком
  const mPic = $('#mPic');
  const fitPic = () => {
    mPic.style.removeProperty('--ar');
    const img = $('.gal__slide--photo:not(.is-clone) img:not(.gal__bg)', track);
    if (!img) return;
    const set = () => {
      if (!img.naturalWidth || !img.isConnected) return;
      const r = Math.min(16 / 9, Math.max(4 / 5, img.naturalWidth / img.naturalHeight));
      mPic.style.setProperty('--ar', r.toFixed(3));
    };
    if (img.complete) set(); else img.addEventListener('load', set, { once: true });
  };
  // В начало листалки. Пока окно скрыто, браузер не даёт её прокрутить и оставляет старое место,
  // поэтому зовём это и после показа окна. Привязку к кадрам на миг выключаем, чтобы она не вернула прежний кадр.
  const resetTrack = () => {
    track.style.scrollSnapType = 'none';
    track.scrollLeft = off() * galW();
    slideNow = 0; galTarget = null;
    requestAnimationFrame(() => { track.style.scrollSnapType = ''; });
  };
  const updateArrows = () => {
    $('#galPrev').disabled = !looped() && slideNow <= 0;
    $('#galNext').disabled = !looped() && slideNow >= slideCount - 1;
    $$('span', dotsEl).forEach((dot, i) => dot.classList.toggle('is-on', i === slideNow));
  };
  // Перескок с копии на настоящий кадр (картинка та же, глазу не видно). Сдвигаем ровно на длину ленты.
  const jump = (dir) => {
    track.style.scrollSnapType = 'none';
    track.scrollLeft += dir * slideCount * galW();
    requestAnimationFrame(() => { track.style.scrollSnapType = ''; });
  };
  // Стрелки считают от места, куда лента уже едет (galTarget), а не от округлённого текущего кадра:
  // иначе при быстрых нажатиях лента разворачивалась и пролистывала все фото назад.
  const goStep = (dir) => {
    const w = galW(), k = off();
    let pos = galTarget ?? Math.round(track.scrollLeft / w);
    if (looped()) {
      // стоим (или едем) на копию и жмём дальше к краю — сначала переносимся на настоящий кадр
      if ((pos < k && dir < 0) || (pos >= k + slideCount && dir > 0)) {
        const d = pos < k ? 1 : -1;
        jump(d); pos += d * slideCount;
      }
      pos = Math.max(0, Math.min(slideCount + 2 * k - 1, pos + dir));
    } else pos = Math.max(0, Math.min(slideCount - 1, pos + dir));
    galTarget = pos;
    track.scrollTo({ left: pos * w, behavior: reduced ? 'auto' : 'smooth' });
  };
  // Лента остановилась на копии — переносимся на настоящий кадр. Только когда она стоит ровно на кадре
  // и палец убран: раньше перескок срабатывал посреди свайпа, и лента уезжала на другое фото.
  const settle = () => {
    if (touching) return;
    const w = galW(), pos = Math.round(track.scrollLeft / w), k = off();
    if (Math.abs(track.scrollLeft - pos * w) > 2) return; // ещё едет к кадру — дождёмся остановки
    galTarget = null;
    if (!looped() || (pos >= k && pos < k + slideCount)) return;
    jump(pos < k ? 1 : -1);
  };
  let galRaf = 0;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(galRaf);
    galRaf = requestAnimationFrame(() => {
      const pos = Math.round(track.scrollLeft / galW());
      const i = slideCount ? (((pos - off()) % slideCount) + slideCount) % slideCount : 0;
      if (i !== slideNow) { slideNow = i; updateArrows(); }
    });
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, 160);
  }, { passive: true });
  track.addEventListener('scrollend', () => { clearTimeout(settleTimer); settle(); });
  // палец или колесо мыши — дальше листает сам человек, цель стрелок забываем
  // Новое касание: лента под пальцем всё равно останавливается — если она на копиях, сразу переносим
  // на настоящие кадры (картинка та же), чтобы впереди всегда был запас и при быстрых свайпах.
  track.addEventListener('touchstart', () => {
    touching = true; galTarget = null;
    if (!looped()) return;
    const k = off(), pos = track.scrollLeft / galW();
    if (pos < k - 0.5) jump(1);
    else if (pos > k + slideCount - 0.5) jump(-1);
  }, { passive: true });
  const untouch = () => { touching = false; clearTimeout(settleTimer); settleTimer = setTimeout(settle, 160); };
  track.addEventListener('touchend', untouch, { passive: true });
  track.addEventListener('touchcancel', untouch, { passive: true });
  track.addEventListener('wheel', () => { galTarget = null; }, { passive: true });
  $('#galPrev').addEventListener('click', () => goStep(-1));
  $('#galNext').addEventListener('click', () => goStep(1));

  /* ---------- Фото на весь экран ----------
     Клик по фото (или кнопка в углу) открывает его крупно. Листается стрелками, клавишами ← →
     и свайпом; свайп вниз, Esc, крестик или клик мимо фото — закрыть. При закрытии листалка
     в окне машины встаёт на то фото, которое смотрели. */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbStage = $('#lbStage');
  let lbList = [], lbI = 0, lbToken = 0, lbFocus = null, lbTimer = 0;
  const lbFade = reduced ? 0 : 170;
  const lbPreload = (i) => {
    const n = lbList.length;
    if (n > 1) [i + 1, i - 1].forEach((k) => { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.src = lbList[((k % n) + n) % n]; });
  };
  const lbSet = (i) => {
    lbI = i;
    $('#lbCount').textContent = lbList.length > 1 ? `${i + 1} / ${lbList.length}` : '';
    lbPreload(i);
  };
  // dir: 0 — просто показать; ±1 — старое фото уезжает, новое въезжает с другой стороны
  const lbShow = async (i, dir = 0, from = 0) => {
    const tok = ++lbToken;
    lbSet(i);
    if (dir && lbFade) {
      lbImg.style.transition = 'none';
      lbImg.style.transform = `translateX(${from}px)`;
      void lbImg.offsetWidth;
      lbImg.style.transition = `transform ${lbFade}ms ease-in, opacity ${lbFade}ms ease-in`;
      lbImg.style.transform = `translateX(${from - dir * 90}px)`;
      lbImg.style.opacity = '0';
      await new Promise((r) => setTimeout(r, lbFade));
      if (tok !== lbToken) return;
    }
    lbImg.classList.remove('is-in');
    lbImg.style.transition = 'none';
    lbImg.style.transform = dir ? `translateX(${dir * 90}px)` : '';
    lbImg.style.opacity = '';
    lbImg.src = lbList[i];
    try { await lbImg.decode(); } catch (e) { /* покажем как есть */ }
    if (tok !== lbToken) return;
    void lbImg.offsetWidth;
    lbImg.style.transition = '';
    lbImg.style.transform = '';
    lbImg.classList.add('is-in');
  };
  const lbBack = () => { // палец отпустили, не долистав, — фото возвращается на место
    lbImg.style.transition = ''; lbImg.style.transform = ''; lbImg.style.opacity = ''; lb.style.backgroundColor = '';
  };
  const lbStep = (dir, from = 0) => {
    const n = lbList.length;
    if (n < 2) { lbBack(); return; }
    lbShow((((lbI + dir) % n) + n) % n, dir, from);
  };
  const openLb = (i, byKey) => {
    const c = modalCar;
    if (!c || !c.photosBig.length) return;
    clearTimeout(lbTimer);
    lbList = c.photosBig;
    lbImg.alt = c.name;
    $('#lbName').textContent = c.name;
    $('#lbPrev').hidden = $('#lbNext').hidden = lbList.length < 2;
    lbFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : $('#galFull');
    lb.hidden = false;
    lbShow(Math.max(0, Math.min(lbList.length - 1, i)));
    requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('is-open')));
    // с клавиатуры — фокус на крестик (видно кольцо), пальцем или мышью — на само окно, без кольца
    (byKey ? $('#lbX') : lb).focus({ preventScroll: true });
  };
  const closeLb = () => {
    if (lb.hidden || !lb.classList.contains('is-open')) return;
    lbToken++;
    lb.classList.remove('is-open');
    lbImg.classList.remove('is-in');
    lb.style.backgroundColor = '';
    // листалка в окне машины — на то же фото
    if (slideCount > 1 && lbI !== slideNow) {
      track.style.scrollSnapType = 'none';
      track.scrollLeft = (off() + lbI) * galW();
      requestAnimationFrame(() => { track.style.scrollSnapType = ''; });
      slideNow = lbI; galTarget = null; updateArrows();
    }
    lbTimer = setTimeout(() => { lb.hidden = true; lbImg.style.cssText = ''; }, 300);
    if (lbFocus && lbFocus.isConnected) lbFocus.focus({ preventScroll: true });
  };
  track.addEventListener('click', (e) => { if (!e.target.closest('a') && e.target.closest('.gal__slide--photo')) openLb(slideNow); });
  $('#galFull').addEventListener('click', (e) => openLb(slideNow, e.detail === 0));
  $('#lbX').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', () => lbStep(-1));
  $('#lbNext').addEventListener('click', () => lbStep(1));
  lbStage.addEventListener('click', (e) => { if (e.target === lbStage) closeLb(); });
  // Клавиши, пока открыто фото, не доходят до окна машины (иначе Esc закрыл бы и его)
  window.addEventListener('keydown', (e) => {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') lbStep(e.key === 'ArrowRight' ? 1 : -1);
    else if (e.key === 'Tab') {
      const f = $$('button', lb).filter((b) => !b.hidden && b.offsetParent);
      const k = f.indexOf(document.activeElement);
      e.preventDefault();
      if (f.length) f[k < 0 ? (e.shiftKey ? f.length - 1 : 0) : (k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    } else return;
    e.stopImmediatePropagation();
  }, true);
  // Свайп: влево/вправо — листать, вниз — закрыть
  let sw = null;
  lbStage.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) { sw = null; return; }
    sw = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, dy: 0, axis: '' };
  }, { passive: true });
  lbStage.addEventListener('touchmove', (e) => {
    if (!sw || e.touches.length !== 1) return;
    sw.dx = e.touches[0].clientX - sw.x; sw.dy = e.touches[0].clientY - sw.y;
    if (!sw.axis && Math.hypot(sw.dx, sw.dy) > 8) sw.axis = Math.abs(sw.dx) > Math.abs(sw.dy) ? 'x' : 'y';
    if (!sw.axis) return;
    lbImg.style.transition = 'none';
    if (sw.axis === 'x') lbImg.style.transform = `translateX(${sw.dx}px)`;
    else {
      const dy = Math.max(0, sw.dy);
      lbImg.style.transform = `translateY(${dy}px) scale(${1 - Math.min(dy / 2000, 0.12)})`;
      lb.style.backgroundColor = `rgba(4, 5, 8, ${1 - Math.min(dy / 600, 0.5)})`;
    }
  }, { passive: true });
  const swEnd = () => {
    if (!sw) return;
    const { dx, dy, axis } = sw; sw = null;
    if (axis === 'x' && Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1, dx);
    else if (axis === 'y' && dy > 100) closeLb();
    else lbBack();
  };
  lbStage.addEventListener('touchend', swEnd, { passive: true });
  lbStage.addEventListener('touchcancel', swEnd, { passive: true });

  const fillFav = (c) => {
    const on = favs.has(c.slug);
    $('#mFav').setAttribute('aria-pressed', String(on));
    $('#mFavText').textContent = on ? t().favRemove : t().favAdd;
  };
  const carUrl = (c) => {
    const u = new URL(location.href);
    u.hash = '';
    if (c) u.searchParams.set('car', c.slug); else u.searchParams.delete('car');
    return u.toString();
  };
  const setUrl = (c) => { try { history.replaceState(null, '', carUrl(c)); } catch (e) {} };
  let shareTimer = 0;
  const fillModal = (c, keepSlide) => {
    const d = t();
    if (keepSlide) { // при смене языка подписи меняем, а листалку не сбрасываем
      $$('.gal__credit-t', track).forEach((x) => { x.textContent = d.photoDemo; });
      $$('.gal__cap', track).forEach((cap) => { const i = +cap.dataset.v; cap.textContent = `${[d.views.side, d.views.front, d.views.rear][i]} · ${d.drawNote}`; });
      $('#galTag').innerHTML = tag(c);
    } else fillGallery(c);
    fillFav(c);
    clearTimeout(shareTimer);
    $('#mShareText').textContent = d.share;
    $('#mShare').classList.remove('is-done');
    if (!keepSlide) $('#mShareField').hidden = true;
    $('#mTitle').textContent = c.name;
    $('#mPrice').innerHTML = fmt(c.price) + (isDrop(c)
      ? ` <s class="modal__old">${fmt(c.oldPrice)}</s><span class="modal__drop">${esc(d.dropBy(fmt(c.oldPrice - c.price)))}</span>` : '');
    fillCmpBtn(c);
    $('#mMonth').textContent = d.perMonth(fmt(monthly(c.price, credit.defaultMonths)));
    const rows = [
      [d.spec.year, c.year], [d.spec.mileage, c.km ? c.km.toLocaleString('ru-RU') + ' ' + d.km : d.isNew],
      [d.spec.body, d.bodyOne[c.body]], [d.spec.engine, word(c.engine)], [d.spec.gear, word(c.gear)],
      [d.spec.drive, word(c.drive)], [d.spec.color, word(c.color)]
    ].filter((r) => r[1]);
    $('#mSpecs').innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
    $('#mWa').href = waUrl(d.waCar(`${c.name} ${c.year}, ${fmt(c.price)}`));
  };
  const openModal = (c, from) => {
    clearTimeout(closeTimer);
    modalCar = c; lastFocus = from || document.activeElement;
    fillModal(c);
    modal.hidden = false;
    resetTrack();
    updateArrows();
    setUrl(c);
    updateBar();
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('is-open')));
    $('.modal__x', modal).focus({ preventScroll: true });
  };
  const closeModal = () => {
    if (modal.hidden) return;
    if (!lb.hidden) closeLb();
    modal.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setUrl(null);
    closeTimer = setTimeout(() => { modal.hidden = true; modalCar = null; updateBar(); }, 380);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (modal.hidden) return;
    if (e.key === 'Escape') closeModal();
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !/input|select|textarea/i.test(e.target.tagName)) {
      goStep(e.key === 'ArrowRight' ? 1 : -1);
    }
    if (e.key === 'Tab') { // фокус не уходит из окна
      const f = $$('a[href], button:not([disabled])', modal);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $('#mFav').addEventListener('click', () => { if (modalCar) toggleFav(modalCar, $('#mFav')); });
  let mCmpTimer = 0;
  const fillCmpBtn = (c) => {
    clearTimeout(mCmpTimer);
    const on = cmp.includes(c.slug);
    $('#mCmp').setAttribute('aria-pressed', String(on));
    $('#mCmpText').textContent = on ? t().cmpIn : t().cmpAdd;
  };
  $('#mCmp').addEventListener('click', () => {
    if (!modalCar) return;
    if (!toggleCmp(modalCar)) { // уже 3 машины
      $('#mCmpText').textContent = t().cmpMax;
      clearTimeout(mCmpTimer);
      mCmpTimer = setTimeout(() => modalCar && fillCmpBtn(modalCar), 2200);
    }
  });

  /* ---------- Сравнение машин ---------- */
  const MAXC = 3;
  const cmpEl = $('#cmp'), cmpBar = $('#cmpbar'), cmpTable = $('#cmpTable');
  let cmpTimer = 0, cmpFocus = null, warnTimer = 0;
  const saveCmp = () => { try { localStorage.setItem('sa:cmp', JSON.stringify(cmp)); } catch (e) {} };
  const cmpCars = () => cmp.map((s) => cars.find((c) => c.slug === s)).filter(Boolean);
  const renderCmpBar = (warn) => {
    const n = loading ? 0 : cmpCars().length, d = t();
    cmpBar.classList.toggle('is-shown', n > 0);
    $('#cmpOpen').disabled = n < 2;
    clearTimeout(warnTimer);
    cmpBar.classList.toggle('is-warn', !!warn);
    $('#cmpTxt').textContent = warn || (n < 2 ? d.cmpOne : d.cmpN(n));
    if (warn) warnTimer = setTimeout(() => renderCmpBar(), 2400);
  };
  function syncCmp() {
    if (!loading) {
      const before = cmp.length;
      cmp = cmp.filter((s) => cars.some((c) => c.slug === s && c.status !== 'sold'));
      if (cmp.length !== before) saveCmp();
    }
    $$('.car', carsEl).forEach((el) => {
      const b = $('.car__cmp', el); if (!b) return;
      const c = cars.find((x) => x.id === el.dataset.id);
      b.setAttribute('aria-pressed', String(!!c && cmp.includes(c.slug)));
    });
    if (modalCar) fillCmpBtn(modalCar);
    renderCmpBar();
    if (!cmpEl.hidden) { if (cmpCars().length >= 2) renderCmpTable(); else closeCmp(); }
  }
  // true — получилось, false — уже 3 машины
  function toggleCmp(c) {
    const i = cmp.indexOf(c.slug);
    if (i >= 0) cmp.splice(i, 1);
    else if (cmp.length >= MAXC) { renderCmpBar(t().cmpMax); return false; }
    else cmp.push(c.slug);
    saveCmp(); syncCmp();
    return true;
  }
  function renderCmpTable() {
    const list = cmpCars(), d = t();
    const mon = (c) => monthly(c.price, credit.defaultMonths);
    const pick = (f, better) => { const v = list.map(f); const b = v.reduce((a, x) => (better(x, a) ? x : a)); return v.every((x) => x === b) ? null : b; };
    const best = {
      price: pick((c) => c.price, (x, a) => x < a), year: pick((c) => c.year, (x, a) => x > a),
      km: pick((c) => c.km, (x, a) => x < a), month: pick(mon, (x, a) => x < a)
    };
    const row = (label, f, key, raw) => `<tr><th scope="row" class="cmp__lbl">${esc(label)}</th>${list.map((c) => {
      const hit = key && best[key] !== null && raw(c) === best[key];
      return `<td${hit ? ' class="is-best"' : ''}>${f(c)}</td>`;
    }).join('')}</tr>`;
    cmpTable.style.setProperty('--n', list.length);
    cmpTable.innerHTML = `<thead><tr><th class="cmp__lbl"><span class="sr">${esc(d.cmpTitle)}</span></th>${list.map((c) =>
      `<th scope="col"><div class="cmp__pic">${picHTML(c)}</div><p class="cmp__name">${esc(c.name)}</p></th>`).join('')}</tr></thead><tbody>` +
      row(d.cmpPrice, (c) => `<b class="cmp__price">${fmt(c.price)}</b>${isDrop(c) ? ` <s class="car__old">${fmt(c.oldPrice)}</s>` : ''}`, 'price', (c) => c.price) +
      row(d.cmpMonth, (c) => `≈ ${fmt(mon(c))}`, 'month', mon) +
      row(d.spec.year, (c) => esc(c.year || '—'), 'year', (c) => c.year) +
      row(d.spec.mileage, (c) => esc(c.km ? c.km.toLocaleString('ru-RU') + ' ' + d.km : d.isNew), 'km', (c) => c.km) +
      row(d.spec.body, (c) => esc(d.bodyOne[c.body] || '—')) +
      row(d.spec.engine, (c) => esc(word(c.engine) || '—')) +
      row(d.spec.gear, (c) => esc(word(c.gear) || '—')) +
      row(d.spec.drive, (c) => esc(word(c.drive) || '—')) +
      row(d.spec.color, (c) => esc(word(c.color) || '—')) +
      `<tr class="cmp__acts-row"><th class="cmp__lbl"></th>${list.map((c) => `<td><div class="cmp__acts">
        <button type="button" class="btn btn--ghost btn--small" data-cmore="${esc(c.slug)}">${esc(d.cmpMore)}</button>
        <button type="button" class="cmp__rm" data-crm="${esc(c.slug)}">${esc(d.cmpRemove)}</button></div></td>`).join('')}</tr></tbody>`;
  }
  const openCmp = () => {
    if (cmpCars().length < 2) return;
    clearTimeout(cmpTimer);
    cmpFocus = document.activeElement;
    renderCmpTable();
    cmpEl.hidden = false;
    $('.cmp__scroll', cmpEl).scrollLeft = 0;
    document.body.classList.add('is-locked');
    updateBar();
    requestAnimationFrame(() => requestAnimationFrame(() => cmpEl.classList.add('is-open')));
    $('.modal__x', cmpEl).focus({ preventScroll: true });
  };
  function closeCmp(keepLock) {
    if (cmpEl.hidden) return;
    cmpEl.classList.remove('is-open');
    if (!keepLock) document.body.classList.remove('is-locked');
    cmpTimer = setTimeout(() => { cmpEl.hidden = true; updateBar(); }, 380);
    if (!keepLock && cmpFocus && document.contains(cmpFocus)) cmpFocus.focus({ preventScroll: true });
  }
  $('#cmpOpen').addEventListener('click', openCmp);
  $('#cmpClear').addEventListener('click', () => { cmp = []; saveCmp(); syncCmp(); });
  cmpEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-cclose]')) { closeCmp(); return; }
    const more = e.target.closest('[data-cmore]');
    if (more) {
      const c = cars.find((x) => x.slug === more.dataset.cmore);
      if (!c) return;
      closeCmp(true);
      openModal(c, $('#cmpOpen'));
      return;
    }
    const rm = e.target.closest('[data-crm]');
    if (rm) { const c = cars.find((x) => x.slug === rm.dataset.crm); if (c) toggleCmp(c); }
  });
  document.addEventListener('keydown', (e) => {
    if (cmpEl.hidden) return;
    if (e.key === 'Escape') closeCmp();
    if (e.key === 'Tab') {
      const f = $$('button:not([disabled])', cmpEl);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // «Поделиться»: на телефоне — системное меню (WhatsApp, Telegram…), на компьютере — копируем ссылку
  const copyOld = (text) => new Promise((ok, fail) => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? ok() : fail(); } catch (e) { fail(e); }
      ta.remove();
  });
  // сначала современный способ, если браузер не разрешил — старый
  const copyText = (text) => (navigator.clipboard && window.isSecureContext
    ? navigator.clipboard.writeText(text).catch(() => copyOld(text))
    : copyOld(text));
  const shareField = $('#mShareField');
  $('#mShare').addEventListener('click', () => {
    if (!modalCar) return;
    const c = modalCar, url = carUrl(c), d = t();
    if (navigator.share && matchMedia('(hover: none)').matches) {
      navigator.share({ title: `${c.name} ${c.year}`, text: d.shareText(`${c.name} ${c.year}, ${fmt(c.price)}`), url }).catch(() => {});
      return;
    }
    copyText(url).then(() => {
      $('#mShareText').textContent = d.copied;
      $('#mShare').classList.add('is-done');
      clearTimeout(shareTimer);
      shareTimer = setTimeout(() => { $('#mShareText').textContent = t().share; $('#mShare').classList.remove('is-done'); }, 2200);
    }).catch(() => { // скопировать не дали — показываем ссылку, её можно скопировать руками
      shareField.hidden = false;
      shareField.value = url;
      shareField.focus();
      shareField.select();
    });
  });
  // Открыли сайт по ссылке на машину (…?car=toyota-camry-2021) — сразу показываем её
  let urlTried = false;
  const openFromUrl = () => {
    const slug = new URLSearchParams(location.search).get('car');
    if (!slug || urlTried) return;
    const c = cars.find((x) => x.slug === slug);
    if (!c) return;
    urlTried = true;
    if (c.status === 'sold') { setUrl(null); return; }
    openModal(c, null);
  };

  $('#mCalc').addEventListener('click', () => {
    if (!modalCar) return;
    const p = $('#cPrice');
    p.value = Math.min(+p.max, Math.max(+p.min, Math.round(modalCar.price / 10000) * 10000));
    closeModal();
    calc(true);
    setTimeout(() => goTo('calc'), 120);
  });

  /* ---------- Калькулятор ---------- */
  const cPrice = $('#cPrice'), cDown = $('#cDown');
  let months = credit.defaultMonths;
  const renderTerms = () => {
    $('#terms').innerHTML = credit.months.map((m) =>
      `<button type="button" class="chip" role="radio" data-m="${m}" aria-checked="${m === months}">${esc(t().months(m))}</button>`).join('');
  };
  $('#terms').addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    months = +b.dataset.m; renderTerms(); calc(true);
  });
  const fill = (inp) => inp.style.setProperty('--p', ((inp.value - inp.min) / (inp.max - inp.min)) * 100 + '%');
  // число плавно «докручивается» до нового значения (по времени, а не по кадрам)
  const outEl = $('#cMonthly');
  let shownPay = 0, payAnim = 0;
  const animatePay = (to, animate) => {
    cancelAnimationFrame(payAnim);
    if (!animate || reduced) { shownPay = to; outEl.textContent = fmt(to); return; }
    const from = shownPay, t0 = performance.now(), dur = 450;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      shownPay = from + (to - from) * (1 - Math.pow(1 - p, 3));
      outEl.textContent = fmt(p < 1 ? Math.round(shownPay / 100) * 100 : to);
      if (p < 1) payAnim = requestAnimationFrame(step);
    };
    payAnim = requestAnimationFrame(step);
  };
  let lastCalc = {};
  const calc = (animate) => {
    const price = +cPrice.value, pct = +cDown.value;
    const down = Math.round(price * pct / 100);
    const pay = monthly(price - down, months);
    $('#cPriceOut').textContent = fmt(price);
    $('#cDownOut').textContent = t().down(pct, fmt(down));
    $('#cNote').textContent = t().calcNote(credit.rate, fmt(price - down));
    fill(cPrice); fill(cDown);
    animatePay(pay, animate);
    lastCalc = { price, down, pay };
    updateWa();
  };
  cPrice.addEventListener('input', () => calc(false));
  cDown.addEventListener('input', () => calc(false));

  /* ---------- WhatsApp ---------- */
  const waUrl = (text) => `https://wa.me/${digits(CFG.whatsapp)}?text=${encodeURIComponent(text)}`;
  const updateWa = () => {
    $$('[data-wa="general"]').forEach((a) => { a.href = waUrl(t().waHello); });
    $$('[data-wa="approve"]').forEach((a) => { a.href = waUrl(t().waApprove); });
    $$('[data-wa="credit"]').forEach((a) => {
      a.href = waUrl(t().waCredit(fmt(lastCalc.price || 0), fmt(lastCalc.down || 0), months, fmt(lastCalc.pay || 0)));
    });
  };

  /* ---------- Форма «Продать авто» ---------- */
  const form = $('#sellForm');
  const phoneMask = (v) => {
    let d = digits(v);
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d && !d.startsWith('7')) d = '7' + d;
    // номер без +7: «701…», «705…» — после кода страны 0 не бывает, значит 7 здесь часть номера
    if (d.startsWith('70')) d = '7' + d;
    d = d.slice(0, 11);
    if (!d) return '';
    let s = '+7';
    if (d.length > 1) s += ' (' + d.slice(1, 4);
    if (d.length >= 4) s += ')';
    if (d.length > 4) s += ' ' + d.slice(4, 7);
    if (d.length > 7) s += '-' + d.slice(7, 9);
    if (d.length > 9) s += '-' + d.slice(9, 11);
    return s;
  };
  form.phone.addEventListener('input', () => { form.phone.value = phoneMask(form.phone.value); });
  // набрали 10 цифр без +7 («777 242 13 44») — дописываем код страны, когда человек ушёл с поля
  form.phone.addEventListener('blur', () => { const d = digits(form.phone.value); if (d.length === 10) form.phone.value = phoneMask('7' + d); });
  form.year.addEventListener('input', () => { form.year.value = digits(form.year.value).slice(0, 4); });
  form.want.addEventListener('input', () => {
    const d = digits(form.want.value).slice(0, 11);
    form.want.value = d ? Number(d).toLocaleString('ru-RU').replace(/\s/g, ' ') : '';
  });
  const checks = {
    car: (v) => v.trim().length >= 2,
    year: (v) => +v >= 1990 && +v <= new Date().getFullYear() + 1,
    phone: (v) => digits(v).length === 11
  };
  const validate = (name) => {
    const ok = checks[name](form[name].value);
    form[name].closest('.field').classList.toggle('is-bad', !ok);
    form[name].setAttribute('aria-invalid', String(!ok));
    return ok;
  };
  Object.keys(checks).forEach((n) => form[n].addEventListener('blur', () => { if (form[n].value) validate(n); }));
  Object.keys(checks).forEach((n) => form[n].addEventListener('input', () => {
    if (form[n].closest('.field').classList.contains('is-bad')) validate(n);
  }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (digits(form.phone.value).length === 10) form.phone.value = phoneMask('7' + digits(form.phone.value));
    const bad = Object.keys(checks).filter((n) => !validate(n));
    if (bad.length) { form[bad[0]].focus(); return; }
    const url = waUrl(t().waSell({ mode: t().modes[(form.querySelector('[name=mode]:checked') || {}).value || 'com'], car: form.car.value.trim(), year: form.year.value, want: form.want.value, phone: form.phone.value }));
    $('.form__ok', form).hidden = false;
    window.open(url, '_blank', 'noopener');
  });

  /* ---------- Форма «Не нашли? Подберём» ---------- */
  const pickForm = $('#pickForm');
  function fillPickBodies() {
    [...pickForm.body.options].forEach((o) => { if (o.value && t().bodyOne[o.value]) o.textContent = t().bodyOne[o.value]; });
  }
  fillPickBodies();
  pickForm.budget.addEventListener('input', () => {
    const d = digits(pickForm.budget.value).slice(0, 11);
    pickForm.budget.value = d ? Number(d).toLocaleString('ru-RU').replace(/\s/g, ' ') : '';
  });
  const wishOk = () => {
    const ok = pickForm.wish.value.trim().length >= 2;
    pickForm.wish.closest('.field').classList.toggle('is-bad', !ok);
    pickForm.wish.setAttribute('aria-invalid', String(!ok));
    return ok;
  };
  pickForm.wish.addEventListener('input', () => { if (pickForm.wish.closest('.field').classList.contains('is-bad')) wishOk(); });
  pickForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!wishOk()) { pickForm.wish.focus(); return; }
    const b = pickForm.body.value;
    const url = waUrl(t().waPick({ wish: pickForm.wish.value.trim(), budget: pickForm.budget.value, body: b ? t().bodyOne[b] : '' }));
    $('.form__ok', pickForm).hidden = false;
    window.open(url, '_blank', 'noopener');
  });
  // из пустого каталога: переносим в форму то, что человек уже выбрал в фильтрах
  function goToPick() {
    const wish = [fBrand !== 'all' ? fBrand : '', query.trim()].filter(Boolean).join(' ');
    if (wish && !pickForm.wish.value) pickForm.wish.value = wish;
    if (fBody !== 'all') pickForm.body.value = fBody;
    const cap = fMax === Infinity ? 0 : fMax;
    if (cap && !pickForm.budget.value) pickForm.budget.value = cap.toLocaleString('ru-RU').replace(/\s/g, ' ');
    goTo('pickReq');
    setTimeout(() => pickForm.wish.focus({ preventScroll: true }), 1300);
  }

  /* ---------- Дорога «Продать авто»: машинка едет при прокрутке ---------- */
  const road = $('#road'), fillEl = $('#roadFill'), roadCar = $('#roadCar');
  const steps = $$('.step', road);
  let target = 0, current = 0, roadRaf = 0, lastT = 0;
  let stops = steps.map((_, i) => i / (steps.length - 1));
  // на телефоне дорога вертикальная: тянем её только до точки последнего шага, а доли считаем по высоте шагов
  const measureRoad = () => {
    const track = fillEl.parentNode;
    if (matchMedia('(max-width: 760px)').matches) {
      const last = steps[steps.length - 1];
      track.style.bottom = road.clientHeight - last.offsetTop - 13 + 'px';
      const h = last.offsetTop || 1;
      stops = steps.map((st) => st.offsetTop / h);
    } else {
      track.style.bottom = '';
      stops = steps.map((_, i) => i / (steps.length - 1));
    }
  };
  const roadTarget = () => {
    const r = road.getBoundingClientRect();
    const vh = window.innerHeight;
    const vertical = matchMedia('(max-width: 760px)').matches;
    // начинаем, когда блок поднялся до 85% экрана; заканчиваем, когда он у 35%
    const start = vh * 0.85, end = vertical ? vh * 0.35 - r.height * 0.75 : vh * 0.4;
    return Math.min(1, Math.max(0, (start - r.top) / (start - end)));
  };
  const drawRoad = () => {
    const vertical = matchMedia('(max-width: 760px)').matches;
    fillEl.style.transform = vertical ? `scaleY(${current})` : `scaleX(${current})`;
    if (!vertical) {
      roadCar.style.transform = `translateX(${current * fillEl.parentNode.clientWidth}px)`;
    }
    // шаг загорается, когда линия (или машинка) доехала до его точки
    steps.forEach((s, i) => s.classList.toggle('is-on', current >= stops[i] - 0.01));
  };
  const tickRoad = (now) => {
    const dt = Math.min(64, now - (lastT || now)); lastT = now;
    // плавное «догоняние» цели, скорость не зависит от частоты экрана
    current += (target - current) * (1 - Math.exp(-dt / 160));
    if (Math.abs(target - current) < 0.001) current = target;
    drawRoad();
    roadRaf = current !== target ? requestAnimationFrame(tickRoad) : 0;
    if (!roadRaf) lastT = 0;
  };
  const onScrollRoad = () => {
    target = roadTarget();
    if (reduced) { current = target; drawRoad(); return; }
    if (!roadRaf) roadRaf = requestAnimationFrame(tickRoad);
  };

  /* ---------- Нижняя панель на телефоне ---------- */
  const bar = $('#mbar');
  const phoneDigits = digits(CFG.phone);
  if (phoneDigits.length >= 10) {
    const tel = 'tel:+' + (phoneDigits.length === 10 ? '7' + phoneDigits : phoneDigits);
    $('#callBtn').href = tel;
    $('#phoneLink').href = tel;
    $('#phoneLink').textContent = CFG.phone;
    $('#phoneRow').hidden = false;
  } else $('#callBtn').hidden = true;
  let contactsSeen = false;
  if (io) new IntersectionObserver((en) => { contactsSeen = en[0].isIntersecting; updateBar(); }, { threshold: 0.15 }).observe($('#contacts'));
  // панель появляется, когда первый экран с его кнопками уехал вверх, и прячется у контактов и в окне машины
  function updateBar() {
    const show = window.scrollY > window.innerHeight * 0.6 && !contactsSeen && modal.hidden && cmpEl.hidden && !nav.classList.contains('is-open');
    bar.classList.toggle('is-shown', show);
  }

  /* ---------- Карта и ссылки 2ГИС ---------- */
  const m = CFG.map || {};
  if (m.lat && m.lon) {
    // Карта — обычные картинки, а не вставленная страница: та на iPhone забирала свайп себе, и сайт под пальцем не листался
    const box = $('#mapFrame'), Z = 16, n = 2 ** Z, r = m.lat * Math.PI / 180;
    const tx = (m.lon + 180) / 360 * n, ty = (1 - Math.asinh(Math.tan(r)) / Math.PI) / 2 * n, have = new Set();
    const tiles = () => {
      const w = box.clientWidth / 512, h = box.clientHeight / 512;
      if (!w || !h) return;
      for (let x = Math.floor(tx - w); x <= Math.floor(tx + w); x++) for (let y = Math.floor(ty - h); y <= Math.floor(ty + h); y++) {
        const id = `${x}/${y}`;
        if (have.has(id)) continue;
        have.add(id);
        const im = new Image(256, 256);
        im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.draggable = false;
        im.style.left = `calc(50% + ${Math.round((x - tx) * 256)}px)`; im.style.top = `calc(50% + ${Math.round((y - ty) * 256)}px)`;
        im.onerror = () => im.remove();
        im.src = `https://tile.openstreetmap.org/${Z}/${id}.png`;
        box.append(im);
      }
    };
    tiles();
    if ('ResizeObserver' in window) new ResizeObserver(tiles).observe(box);
  }
  if (CFG.gis) {
    const id = (CFG.gis.match(/firm\/(\d+)/) || [])[1], revs = CFG.gis + (id ? '/tab/reviews' : '');
    $('#heroRating').href = $('#rating').href = revs;
    $('#gisRoute').href = id && m.lat ? `https://2gis.kz/astana/directions/points/%7C${m.lon}%2C${m.lat}%3B${id}` : CFG.gis;
  }

  /* ---------- Запуск ---------- */
  applyLang();
  renderTerms();
  calc(false);
  onScrollHeader();
  measureRoad();
  onScrollRoad();
  window.addEventListener('scroll', () => { onScrollHeader(); onScrollRoad(); updateBar(); }, { passive: true });
  renderBrands();
  renderFavBtn();
  updateBar();
  syncCmp();
  openFromUrl();
  window.addEventListener('resize', () => { measureRoad(); onScrollRoad(); drawRoad(); });
  if (document.fonts) document.fonts.ready.then(() => { measureRoad(); drawRoad(); });
})();
