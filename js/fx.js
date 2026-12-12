// Effekte: Konfetti, hochzählende Punkte, Bildschirm wach halten
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let cv, cx, parts = [], raf = 0;
export function confetti(n = 140, gold = false) {
  if (reduced()) return;
  if (!cv) {
    cv = document.createElement('canvas');
    cv.className = 'confetti';
    document.body.appendChild(cv);
    cx = cv.getContext('2d');
  }
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = gold ? ['#ffc53d', '#ffe08a', '#ff9f1a', '#fff'] : ['#ff2d78', '#7c3aed', '#22d3ee', '#ffc53d', '#fff'];
  for (let i = 0; i < n; i++) {
    const left = i % 2;
    parts.push({
      x: left ? -10 : innerWidth + 10, y: innerHeight * (.55 + Math.random() * .3),
      vx: (left ? 1 : -1) * (4 + Math.random() * 7), vy: -(9 + Math.random() * 9),
      r: Math.random() * 6.28, vr: (Math.random() - .5) * .4,
      w: 6 + Math.random() * 6, h: 4 + Math.random() * 8,
      c: cols[i % cols.length], life: 0,
    });
  }
  if (!raf) raf = requestAnimationFrame(step);
}
function step() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.y < innerHeight + 30 && p.life < 400);
  for (const p of parts) {
    p.life++; p.vy += .32; p.vx *= .985; p.vy *= .985;
    p.x += p.vx; p.y += p.vy; p.r += p.vr;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
    cx.scale(1, Math.cos(p.life * .15 + p.r));
    cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    cx.restore();
  }
  raf = parts.length ? requestAnimationFrame(step) : (cx.clearRect(0, 0, innerWidth, innerHeight), 0);
}

// Zahl von 0 hochzählen (mit Ease-Out)
export function countUp(el, ms = 900) {
  const to = +el.textContent;
  if (!Number.isFinite(to) || reduced() || el.dataset.counted) return;
  el.dataset.counted = 1;
  const t0 = performance.now();
  const f = now => {
    const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
    el.textContent = Math.round(to * e);
    if (k < 1) requestAnimationFrame(f);
  };
  el.textContent = 0;
  requestAnimationFrame(f);
}

// Bildschirm während der Partie anlassen
let lock = null, want = false;
export async function keepAwake(on) {
  want = on;
  try {
    if (on && !lock && navigator.wakeLock && document.visibilityState === 'visible') {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; });
    } else if (!on && lock) { await lock.release(); lock = null; }
  } catch { lock = null; }
}
document.addEventListener('visibilitychange', () => { if (want && document.visibilityState === 'visible') keepAwake(true); });

// Vibration: Android über navigator.vibrate, iPhone (ab iOS 18) über den Schalter-Trick,
// weil Safari keine Vibrations-Schnittstelle hat. Ein verstecktes Schalter-Element löst beim Umschalten ein haptisches Tippen aus.
let sw = null;
export function haptic(pattern = 12) {
  try { if (navigator.vibrate && navigator.vibrate(pattern)) return; } catch {}
  try {
    if (!sw) {
      sw = document.createElement('label');
      sw.setAttribute('aria-hidden', 'true');
      sw.style.cssText = 'position:fixed;left:-200px;top:0;opacity:0;pointer-events:none';
      sw.innerHTML = '<input type="checkbox" switch tabindex="-1">';
      document.body.appendChild(sw);
    }
    const n = Array.isArray(pattern) ? Math.ceil(pattern.length / 2) : 1;
    for (let i = 0; i < n; i++) setTimeout(() => sw.click(), i * 110);
  } catch {}
}
