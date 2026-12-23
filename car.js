/* Машина на странице: подключает 3D (car3d.js) к блокам .c3 и двигает их вместе с прокруткой.
   Картинка внутри блока — запасная: видна, пока 3D не готово или если его нет.
   data-car — настройки машины, data-move — характер движения:
     drive — приехала справа, при прокрутке уезжает влево;  climb — то же, но в гору;
     turn  — сначала поворачивается вокруг себя, потом уезжает;  bend — едет по нарисованной дороге: издалека, до поворота; при прокрутке поворачивает и уезжает по ней;
     pass  — для блоков ниже: въезжает справа, постоит посередине и уезжает влево, всё — от прокрутки. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), inOut = (t) => t * t * (3 - 2 * t), outCubic = (t) => 1 - (1 - t) ** 3;
let lib; const load = () => lib || (lib = import('./car3d.js?v=2'));
const top0 = (e) => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; };
const left0 = (e) => { let x = 0; for (; e; e = e.offsetParent) x += e.offsetLeft; return x; };

/* ---------- Дорога с поворотом ----------
   Считаем её как настоящую плоскость в перспективе (метры → пиксели), поэтому машина едет ровно по своей полосе.
   u — путь вдоль полосы в метрах: 0 — место остановки (середина поворота), минус — до него, плюс — после. */
function bend(road, G) {
  const D = 17, R = G.vw < 860 ? 9 : 11.5, X0 = R * (1 - Math.SQRT1_2), za = D + R * Math.SQRT1_2;
  const px = G.px, cx = G.x + G.w / 2, y0 = G.y + G.h * 0.78, hy = top0(road), h = (y0 - hy) / px;
  const at = (u, w = 0) => { // точка дороги; w — вбок от полосы машины, плюс — наружу поворота
    const a = Math.PI / 4 + u / R, t = clamp(a, 0, Math.PI / 2), s = Math.sin(t), c = Math.cos(t), over = (a - t) * R;
    return { x: X0 - R * (1 - c) - (a > t ? over : 0) + c * w, z: za - R * s - (a < t ? over : 0) - s * w, yaw: Math.PI / 2 - t };
  };
  const pr = (p) => { const k = D / Math.max(p.z, 3); return { x: cx + p.x * px * k, y: hy + h * px * k, k }; };
  const kE = D / (za - R), out = (cx + G.w * 0.5 * kE + 30) / (px * kE);         // сколько метров до левого края экрана
  const U = Math.PI / 4 * R + Math.max(0, out - (R - X0));
  const draw = () => {
    let cv = road.querySelector('canvas'); if (!cv) { cv = document.createElement('canvas'); road.append(cv); }
    const W = road.offsetWidth, H = road.offsetHeight, q = Math.min(devicePixelRatio || 1, 2), id = [W, H, q, px, y0 - hy].join();
    if (cv.dataset.id === id) return;
    cv.dataset.id = id; cv.width = Math.round(W * q); cv.height = Math.round(H * q);
    const g = cv.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.translate(0, -hy);
    const strip = (a, b, w0, w1, fill) => { // кусок дороги от a до b метров, между w0 и w1
      const n = Math.max(2, Math.ceil((b - a) / 0.5)), L = [], Q = [];
      for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; L.push(pr(at(u, w0))); Q.push(pr(at(u, w1))); }
      g.beginPath(); L.concat(Q.reverse()).forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); g.fillStyle = fill; g.fill();
    };
    const far = -900, end = U + 14, asphalt = g.createLinearGradient(0, hy, 0, hy + H);
    asphalt.addColorStop(0, '#191b2b'); asphalt.addColorStop(0.35, '#262a3c'); asphalt.addColorStop(1, '#1a1c29');
    strip(far, end, -2.5, 5.6, '#0f111b'); strip(far, end, -1.85, 5, asphalt);
    strip(far, end, -1.7, -1.59, 'rgba(233,235,244,.75)'); strip(far, end, 4.72, 4.86, 'rgba(233,235,244,.75)');
    const arc = -Math.PI / 4 * R - 5;                      // на повороте разметка сплошная, как на настоящей дороге
    for (let u = arc - 3.8; u > -190; u -= 7) strip(u - 3.2, u, 1.52, 1.67, 'rgba(233,235,244,.85)');
    strip(arc, end, 1.54, 1.65, 'rgba(233,235,244,.85)');
    // красно-белый бордюр по внутреннему краю
    strip(far, -110, -2.25, -1.85, '#e42b38');
    for (let i = 0, u = -110; u < end; u += 1.2, i++) strip(u, u + 1.25, -2.25, -1.85, i % 2 ? '#e9ebf4' : '#e42b38');
    const haze = g.createLinearGradient(0, hy, 0, hy + H * 0.22); haze.addColorStop(0, 'rgba(12,13,24,.95)'); haze.addColorStop(1, 'rgba(12,13,24,0)');
    g.fillStyle = haze; g.fillRect(0, hy, W, H * 0.22);
    const foot = g.createLinearGradient(0, hy + H * 0.84, 0, hy + H); foot.addColorStop(0, 'rgba(15,16,24,0)'); foot.addColorStop(1, '#0f1018');   // низ мягко уходит в фон каталога
    g.fillStyle = foot; g.fillRect(0, hy + H * 0.84, W, H * 0.16 + 1);
  };
  return { at, pr, U, draw, x0: cx, y0 };
}

function run(box) {
  const o = JSON.parse(box.dataset.car), move = box.dataset.move || 'drive', hero = move !== 'pass', yaw = o.yaw ?? 0.6, view = o.view || 5.6;
  const slope = move === 'climb' ? +(box.dataset.slope || 9) * Math.PI / 180 : 0;
  let c3 = null, begun = false, came = 1, pos = 0, vel = 0, raf = 0, last = 0, t0 = 0, path = 0, G = null;
  const MS = move === 'bend' ? 4800 : 3600, road = move === 'bend' ? box.closest('section').querySelector('.hero__road') : null;
  let way = null;
  const LAG = 0.75, TOP = hero ? (move === 'turn' ? 0.29 : 0.4) : 0.15;   // запаздывание за прокруткой (с) и предел скорости (доля пути в секунду)
  const measure = () => { const vw = document.documentElement.clientWidth; G = { vw, vh: innerHeight, w: box.offsetWidth, h: box.offsetHeight, x: left0(box), y: top0(box) }; G.px = G.w / view; if (road) { way = bend(road, G); way.draw(); } };
  const target = () => {
    if (hero) { const end = Math.max(260, Math.min(G.vh * 1.05, G.y + G.h * 0.8 - 60)); return clamp((scrollY - 20) / (end - 20)); }
    return clamp((scrollY + G.vh - G.y) / (G.vh + G.h));
  };
  const place = () => {
    let x = 0, y = 0, s = 1, turn = 0, to = 0, roll = 0;
    if (hero) {
      const e = 1 - came, away = G.x + G.w * 1.08, k = Math.pow(pos, 1.45);
      if (way) { // строго по дороге: положение, размер и угол берём из её точки
        const u = -150 * e + way.U * Math.pow(pos, 1.25), p = way.at(u), q = way.pr(p);
        x = q.x - way.x0; y = q.y - way.y0; s = q.k; roll = u; to = p.yaw; turn = e > 0 ? 1 : clamp(pos * 12);
        if (c3 && e === 0) c3.steer(0.34 * clamp(pos * 8) * clamp(p.yaw * 3));
        box.style.setProperty('--beam', clamp((-u - 14) / 45).toFixed(3)); box.style.opacity = clamp((1 - e) * 7).toFixed(3);
      } else {
        x = e * path - k * away; roll = -x / G.px; turn = clamp(pos * 2.2);
        if (move === 'turn') { const p = clamp(pos / 0.55), q = clamp((pos - 0.3) / 0.7); x = e * path - Math.pow(q, 1.5) * away; roll = -x / G.px; turn = inOut(p); to = Math.PI * 2; }
        y = x * Math.tan(slope);
      }
      box.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(slope * 180 / Math.PI).toFixed(2)}deg) scale(${s.toFixed(4)})`;
    } else {
      const a = 1 - Math.sin(clamp((pos - 0.04) / 0.42) * Math.PI / 2), b = Math.pow(clamp((pos - 0.57) / 0.42), 1.5);
      x = a * (G.vw - G.x + 20) - b * (G.x + G.w + 20); roll = -x / G.px; turn = Math.max(inOut(a), clamp(b * 3)); to = b > 0 ? 0 : 0.05;
      // стоит посередине — медленно поворачивается вслед за прокруткой
      box.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    }
    if (c3) c3.follow(turn, roll, to);
    box.style.visibility = Math.abs(x) > G.vw + G.w ? 'hidden' : '';
  };
  const frame = (now) => {
    raf = 0; const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    let busy = false;
    if (came < 1) { came = outCubic(clamp((now - t0) / MS)); if (now - t0 >= MS) came = 1; else busy = true; }
    // Машина «с весом»: мягко трогается, мягко останавливается и не едет быстрее TOP, как бы резко ни листали.
    const to = target(), w = 2 / LAG, q = 1 / (1 + w * dt + 0.48 * (w * dt) ** 2 + 0.235 * (w * dt) ** 3);
    const d = clamp(pos - to, -TOP * LAG, TOP * LAG), g = (vel + w * d) * dt, was = pos;
    vel = (vel - w * g) * q; pos = pos - d + (d + g) * q;
    if ((to - was) * (pos - to) > 0 || (Math.abs(to - pos) < 0.0006 && Math.abs(vel) < 0.004)) { pos = to; vel = 0; }
    if (pos !== to) busy = true;
    place(); if (busy) wake();
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const kick = () => { if (begun && !raf) { last = performance.now(); wake(); } };
  const make = async () => {
    const m = await load(); let k = await m.createCar(box, { ...o, view, yaw, onLost: () => { c3 = null; } });
    k.face(yaw); c3 = k; if (begun) place();
  };
  const begin = () => {
    if (begun) return; begun = true; measure(); pos = target();
    path = G.vw - G.x + 30;
    if (hero && pos < 0.05) { came = 0; t0 = last = performance.now(); if (c3) c3.driveIn(MS, 0, way ? yaw : 0, !!way); }
    box.classList.add('is-on'); place(); wake();
    addEventListener('scroll', kick, { passive: true });
    new ResizeObserver(() => { measure(); kick(); }).observe(document.documentElement);
  };
  box.car = () => c3; // для примерки цвета
  if (calm) { if (road) { measure(); new ResizeObserver(measure).observe(document.documentElement); } box.classList.add('is-on'); make().catch(() => {}); return; }
  if (hero) {
    // 3D ждём не дольше 2,2 с: опоздала — приедет картинка, а 3D незаметно встанет на её место
    const go = () => { const t = setTimeout(begin, 2200); make().catch(() => {}).then(() => { clearTimeout(t); begin(); }); };
    document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
  } else {
    begin();
    new IntersectionObserver((e, io) => { if (e.some((x) => x.isIntersecting)) { io.disconnect(); make().then(place).catch(() => {}); } }, { rootMargin: '900px 0px' }).observe(box.parentElement);
  }
}
document.querySelectorAll('.c3').forEach(run);
addEventListener('pageshow', (e) => { if (e.persisted) dispatchEvent(new Event('scroll')); });

/* короткий отклик телефона на нажатие кнопки (где поддерживается) */
if (navigator.vibrate) document.addEventListener('click', (e) => { if (e.target.closest('.btn, .chip, .lang__btn')) navigator.vibrate(8); }, { passive: true });
