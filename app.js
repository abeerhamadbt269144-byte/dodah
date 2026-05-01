/* ═══════════════════════════════════════════════════════
   Threads Circle Generator v2.0
   @btarq48899 · Pixel Rise
   Enhanced auras, Threads-style UI, Cartoon splash screen
═══════════════════════════════════════════════════════ */

// ─── STATE ───────────────────────────────────────────
const S = {
  centerImg: null,
  otherImgs: [],
  motion: 'orbit',
  aura: 'electric',
  color: 'cyan',
  t: 0,
  animId: null,
  finalT: 0,
  finalId: null,
};

// ─── COLORS ──────────────────────────────────────────
const COLORS = {
  cyan:   { main:'#1fb8cd', glow:'rgba(31,184,205,0.95)',   ring:'rgba(31,184,205,0.5)',   dark:'#002a30' },
  blue:   { main:'#2277ff', glow:'rgba(30,110,255,0.95)',   ring:'rgba(30,110,255,0.5)',   dark:'#001540' },
  purple: { main:'#a044ff', glow:'rgba(160,60,255,0.95)',   ring:'rgba(140,50,255,0.5)',   dark:'#1a0035' },
  gold:   { main:'#f0a800', glow:'rgba(240,168,0,0.95)',    ring:'rgba(220,145,0,0.5)',    dark:'#2a1c00' },
  red:    { main:'#ff3344', glow:'rgba(255,50,68,0.95)',    ring:'rgba(220,30,50,0.5)',    dark:'#300008' },
  green:  { main:'#00dd77', glow:'rgba(0,220,110,0.95)',    ring:'rgba(0,200,90,0.5)',     dark:'#002218' },
  rose:   { main:'#ff6b9d', glow:'rgba(255,107,157,0.95)',  ring:'rgba(255,80,140,0.5)',   dark:'#30001a' },
  orange: { main:'#ff7b2e', glow:'rgba(255,123,46,0.95)',   ring:'rgba(240,100,30,0.5)',   dark:'#2a1000' },
};

const COLOR_LABELS = {
  cyan:'سماوي', blue:'أزرق', purple:'بنفسجي', gold:'ذهبي',
  red:'أحمر', green:'أخضر', rose:'وردي', orange:'برتقالي'
};

const AURA_LABELS = {
  electric:'كهرباء', fire:'ناري', neon:'نيون', plasma:'بلازما',
  water:'مائي', cosmic:'كوني', aurora:'أورورا', lightning:'صاعقة'
};

const MOTION_LABELS = {
  orbit:'مداري', wave:'موجي', pulse:'نبضي', spin3d:'ثلاثي الأبعاد',
  scatter:'جاذبية', vortex:'دوامة'
};

// ─── SPLASH ──────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  // Set all avatars
  document.querySelectorAll('.site-avatar, .splash-av-img').forEach(img => {
    img.src = AVATAR_DATA;
  });

  // Generate particles
  createSplashParticles();

  // Hide app, show splash for 2.2 seconds
  document.getElementById('app').style.display = 'none';

  setTimeout(() => {
    const splash = document.getElementById('splash');
    splash.classList.add('fade-out');
    setTimeout(() => {
      splash.style.display = 'none';
      const app = document.getElementById('app');
      app.style.display = 'block';
    }, 500);
  }, 2200);
});

function createSplashParticles() {
  const container = document.getElementById('splashParticles');
  if (!container) return;
  for (let i = 0; i < 24; i++) {
    const p = document.createElement('div');
    p.className = 'sp-particle';
    const angle = (i / 24) * Math.PI * 2;
    const dist = 80 + Math.random() * 60;
    const tx = Math.cos(angle) * dist + 'px';
    const ty = Math.sin(angle) * dist + 'px';
    p.style.cssText = `
      left: ${50 + Math.random() * 20 - 10}%;
      top: ${50 + Math.random() * 20 - 10}%;
      width: ${1.5 + Math.random() * 3}px;
      height: ${1.5 + Math.random() * 3}px;
      --tx: ${tx};
      --ty: ${ty};
      animation-duration: ${1.5 + Math.random() * 1.5}s;
      animation-delay: ${Math.random() * 2}s;
      opacity: ${0.4 + Math.random() * 0.6};
    `;
    container.appendChild(p);
  }
}

// ─── NAVIGATION ──────────────────────────────────────
function goTo(n) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('s' + n).classList.add('active');
  window.scrollTo(0, 0);
  stopAnim(); stopFinalAnim();
  if (n === 3) startPreviewAnim();
  if (n === 4) startFinalAnim();
}

// ─── DROPDOWN SYSTEM ─────────────────────────────────
function toggleDD(key) {
  const item = document.getElementById(key + 'Ctrl');
  const dd   = document.getElementById(key + 'DD');
  const isOpen = item.classList.contains('open');
  // Close all
  ['motion','aura','color'].forEach(k => {
    document.getElementById(k + 'Ctrl').classList.remove('open');
  });
  if (!isOpen) item.classList.add('open');
}

function pickOpt(el) {
  const key = el.dataset.k;
  const val = el.dataset.v;
  S[key] = val;

  // Update selection UI
  el.closest('.ctrl-dd').querySelectorAll('[data-k]').forEach(e => e.classList.remove('sel'));
  el.classList.add('sel');

  // Update display value
  if (key === 'motion') {
    document.getElementById('motionVal').textContent = MOTION_LABELS[val] || val;
  } else if (key === 'aura') {
    document.getElementById('auraVal').textContent = AURA_LABELS[val] || val;
  } else if (key === 'color') {
    const c = COLORS[val];
    document.getElementById('colorVal').textContent = COLOR_LABELS[val] || val;
    const dot = document.getElementById('colorDotIco');
    if (dot) {
      dot.style.background = c.main;
      dot.style.boxShadow = `0 0 18px ${c.glow}`;
    }
  }

  // Close dropdown
  document.getElementById(key + 'Ctrl').classList.remove('open');
}

// ─── UPLOAD HANDLERS ─────────────────────────────────
document.getElementById('inputCenter').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  readImg(f, img => {
    S.centerImg = img;
    document.getElementById('uzCenter').classList.add('has-file');
    document.getElementById('centerPrev').innerHTML =
      `<img src="${img.src}" alt="center">`;
    checkReady();
  });
});

document.getElementById('inputOthers').addEventListener('change', e => {
  S.otherImgs = [];
  document.getElementById('othersPrev').innerHTML = '';
  document.getElementById('uzOthers').classList.add('has-file');
  const files = Array.from(e.target.files).slice(0, 12);
  let loaded = 0;
  files.forEach(f => {
    readImg(f, img => {
      S.otherImgs.push(img);
      const th = document.createElement('img');
      th.src = img.src;
      document.getElementById('othersPrev').appendChild(th);
      loaded++;
      document.getElementById('uploadCountBadge').textContent = loaded + ' / 12';
      checkReady();
    });
  });
});

function readImg(file, cb) {
  const r = new FileReader();
  r.onload = ev => {
    const img = new Image();
    img.onload = () => cb(img);
    img.src = ev.target.result;
  };
  r.readAsDataURL(file);
}

function checkReady() {
  const ok = S.centerImg && S.otherImgs.length >= 1;
  document.getElementById('btnNext2').disabled = !ok;
}

// ─── POSITION CALCULATIONS ──────────────────────────
function getPositions(t, n, cx, cy, r) {
  return Array.from({ length: n }, (_, i) => {
    const base = (i / n) * Math.PI * 2;
    let x, y, scale = 1;

    if (S.motion === 'orbit') {
      const speed = 0.55 + (i % 3) * 0.07;
      const a = base + t * speed;
      x = cx + r * Math.cos(a);
      y = cy + r * 0.82 * Math.sin(a) + r * 0.18 * Math.sin(a);

    } else if (S.motion === 'wave') {
      const a = base + t * 0.38;
      const wave = Math.sin(t * 2.8 + i * (Math.PI * 2 / n)) * (r * 0.28);
      x = cx + (r + wave) * Math.cos(a);
      y = cy + (r + wave) * Math.sin(a);
      scale = 0.82 + 0.22 * Math.abs(Math.sin(t * 1.8 + i));

    } else if (S.motion === 'pulse') {
      const a = base;
      const beat = 1 + 0.28 * Math.pow(Math.max(0, Math.sin(t * 3.5 - i * (Math.PI * 2 / n))), 2);
      x = cx + r * beat * Math.cos(a);
      y = cy + r * beat * Math.sin(a);
      scale = beat;

    } else if (S.motion === 'spin3d') {
      const a = base + t * 0.6;
      const tilt = 0.38;
      x = cx + r * Math.cos(a);
      y = cy + r * (tilt * Math.cos(a) + Math.sqrt(1 - tilt * tilt) * Math.sin(a)) * 0.7;
      scale = 0.55 + 0.55 * (0.5 + 0.5 * Math.sin(a - t * 0.6));

    } else if (S.motion === 'scatter') {
      const a = base;
      const breathe = r * (0.7 + 0.35 * Math.abs(Math.sin(t * 0.9 + i * 0.55)));
      const wobble = Math.sin(t * 2.2 + i * 1.3) * 0.18;
      x = cx + breathe * Math.cos(a + wobble);
      y = cy + breathe * Math.sin(a + wobble);
      scale = 0.7 + 0.45 * Math.abs(Math.sin(t * 0.9 + i * 0.55));

    } else if (S.motion === 'vortex') {
      const spiralR = r * (0.7 + 0.32 * Math.sin(t * 1.4 + i * 0.7));
      const a = base + t * 0.85 + Math.sin(t * 0.5) * 0.4;
      x = cx + spiralR * Math.cos(a);
      y = cy + spiralR * Math.sin(a);
      scale = 0.65 + 0.45 * Math.abs(Math.sin(t * 1.4 + i * 0.7));
    }

    return { x, y, scale };
  });
}

// ─── AURA ON SINGLE AVATAR — ENHANCED ───────────────
function drawAvatarAura(ctx, x, y, r, t, idx) {
  const c = COLORS[S.color];
  const pulse = Math.sin(t * 3.2 + idx * 0.9);

  if (S.aura === 'electric') {
    // Thick glowing rings
    [r + 5, r + 11, r + 18].forEach((rr, ri) => {
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2);
      ctx.strokeStyle = c.main;
      ctx.lineWidth = ri === 0 ? 2.5 : ri === 1 ? 1.5 : 0.8;
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 7 + ri + idx);
      ctx.shadowColor = c.glow; ctx.shadowBlur = 30 + ri * 8;
      ctx.stroke(); ctx.restore();
    });
    // Bright bolts
    for (let b = 0; b < 5; b++) {
      const ba = (b / 5) * Math.PI * 2 + t * 4 + idx;
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = c.glow; ctx.shadowBlur = 20;
      ctx.globalAlpha = 0.6 + 0.4 * Math.abs(Math.sin(t * 9 + b + idx));
      ctx.beginPath();
      let px = x + r * Math.cos(ba), py = y + r * Math.sin(ba);
      ctx.moveTo(px, py);
      for (let s = 0; s < 3; s++) {
        px += (Math.random() - 0.5) * 10 + Math.cos(ba) * 7;
        py += (Math.random() - 0.5) * 10 + Math.sin(ba) * 7;
        ctx.lineTo(px, py);
      }
      ctx.stroke(); ctx.restore();
    }

  } else if (S.aura === 'fire') {
    for (let f = 0; f < 14; f++) {
      const fa = (f / 14) * Math.PI * 2;
      const fh = (r * 0.7) + (r * 0.6) * Math.abs(Math.sin(t * 5 + f * 0.8 + idx));
      const hue = 5 + (f % 4) * 15;
      ctx.save();
      ctx.strokeStyle = `hsl(${hue},100%,60%)`;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.85;
      ctx.shadowColor = `hsl(${hue},100%,50%)`;
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(x + r * Math.cos(fa), y + r * Math.sin(fa));
      ctx.quadraticCurveTo(
        x + (r + fh * 0.55) * Math.cos(fa + 0.22),
        y + (r + fh * 0.55) * Math.sin(fa + 0.22),
        x + (r + fh) * Math.cos(fa),
        y + (r + fh) * Math.sin(fa)
      );
      ctx.stroke(); ctx.restore();
    }
    // Glow fill
    ctx.save();
    const grad = ctx.createRadialGradient(x, y, r * 0.5, x, y, r + 20);
    grad.addColorStop(0, 'rgba(255,120,0,0.3)');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x, y, r + 20, 0, Math.PI * 2);
    ctx.fill(); ctx.restore();

  } else if (S.aura === 'neon') {
    [r + 3, r + 8, r + 16, r + 26, r + 36].forEach((rr, ri) => {
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, rr, 0, Math.PI * 2);
      ctx.strokeStyle = ri === 1 ? '#ffffff' : c.main;
      ctx.lineWidth = ri === 1 ? 3.5 : 0.8;
      ctx.globalAlpha = ri === 1 ? 0.95 : (0.6 - ri * 0.1);
      ctx.shadowColor = c.glow; ctx.shadowBlur = ri * 12 + 15;
      ctx.stroke(); ctx.restore();
    });

  } else if (S.aura === 'plasma') {
    for (let p = 0; p < 10; p++) {
      const pa = (p / 10) * Math.PI * 2 + t * 2 + idx * 0.4;
      const len = r * (0.8 + 0.7 * Math.abs(Math.sin(t * 2.5 + p + idx)));
      ctx.save();
      ctx.strokeStyle = c.main;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 5 + p);
      ctx.shadowColor = c.glow; ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.moveTo(x + r * Math.cos(pa), y + r * Math.sin(pa));
      const m1x = x + (r + len * 0.4) * Math.cos(pa + 0.35);
      const m1y = y + (r + len * 0.4) * Math.sin(pa + 0.35);
      const m2x = x + (r + len * 0.7) * Math.cos(pa - 0.25);
      const m2y = y + (r + len * 0.7) * Math.sin(pa - 0.25);
      ctx.bezierCurveTo(m1x, m1y, m2x, m2y,
        x + (r + len) * Math.cos(pa), y + (r + len) * Math.sin(pa));
      ctx.stroke(); ctx.restore();
    }

  } else if (S.aura === 'water') {
    for (let wi = 0; wi < 4; wi++) {
      ctx.save();
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2; a += 0.04) {
        const wr = r + wi * 7 + 6 * Math.sin(a * 5 + t * 3 + idx + wi * 0.5);
        const px = x + wr * Math.cos(a), py = y + wr * Math.sin(a);
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = c.main;
      ctx.lineWidth = 1.8;
      ctx.globalAlpha = 0.6 - wi * 0.12;
      ctx.shadowBlur = 18; ctx.shadowColor = c.glow;
      ctx.stroke(); ctx.restore();
    }

  } else if (S.aura === 'cosmic') {
    for (let cs = 0; cs < 18; cs++) {
      const ca = (cs / 18) * Math.PI * 2 + t * 0.7 + idx * 0.3;
      const crd = r + 7 + 12 * Math.abs(Math.sin(t * 3.5 + cs * 0.6 + idx));
      ctx.save();
      ctx.beginPath();
      const dotSize = 2 + 2.5 * Math.abs(Math.sin(t * 4 + cs + idx));
      ctx.arc(x + crd * Math.cos(ca), y + crd * Math.sin(ca), dotSize, 0, Math.PI * 2);
      ctx.fillStyle = c.main;
      ctx.globalAlpha = 0.7 + 0.3 * Math.abs(Math.sin(t * 3 + cs + idx));
      ctx.shadowColor = c.glow; ctx.shadowBlur = 18;
      ctx.fill(); ctx.restore();
    }
    // Orbit trail
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r + 10, 0, Math.PI * 2);
    ctx.strokeStyle = c.ring;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.4;
    ctx.stroke(); ctx.restore();

  } else if (S.aura === 'aurora') {
    // Rainbow aurora bands
    const hues = [200, 260, 300, 160, 220];
    hues.forEach((hue, hi) => {
      ctx.save();
      for (let a = 0; a <= Math.PI * 2; a += 0.06) {
        const band = r + 6 + hi * 7 + 9 * Math.sin(a * 3 + t * 1.5 + hi * 0.7 + idx);
        const px = x + band * Math.cos(a);
        const py = y + band * Math.sin(a);
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${hue + a * 20},100%,65%)`;
        ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 2 + a + hi);
        ctx.shadowColor = `hsl(${hue},100%,60%)`;
        ctx.shadowBlur = 12;
        ctx.fill();
      }
      ctx.restore();
    });

  } else if (S.aura === 'lightning') {
    // Massive branching lightning
    for (let b = 0; b < 6; b++) {
      const ba = (b / 6) * Math.PI * 2 + t * 2.5 + idx * 0.8;
      if (Math.sin(t * 8 + b * 1.7) < 0.2) continue;
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.shadowColor = c.glow; ctx.shadowBlur = 30;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      let lx = x + r * Math.cos(ba), ly = y + r * Math.sin(ba);
      ctx.moveTo(lx, ly);
      const steps = 5 + Math.floor(Math.random() * 4);
      for (let s = 0; s < steps; s++) {
        lx += (Math.random() - 0.4) * 14 + Math.cos(ba) * 8;
        ly += (Math.random() - 0.4) * 14 + Math.sin(ba) * 8;
        ctx.lineTo(lx, ly);
        // Branch
        if (s === 2 && Math.random() > 0.5) {
          ctx.save();
          ctx.strokeStyle = c.main;
          ctx.lineWidth = 1;
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          let bx = lx, by = ly;
          for (let bb = 0; bb < 3; bb++) {
            bx += (Math.random() - 0.5) * 12 + Math.cos(ba + 0.5) * 6;
            by += (Math.random() - 0.5) * 12 + Math.sin(ba + 0.5) * 6;
            ctx.lineTo(bx, by);
          }
          ctx.stroke(); ctx.restore();
        }
      }
      ctx.stroke(); ctx.restore();
    }
  }
}

// ─── CENTER AURA — ENHANCED ──────────────────────────
function drawCenterAura(ctx, cx, cy, r, t) {
  const c = COLORS[S.color];

  if (S.aura === 'electric') {
    [r + 5, r + 12, r + 20].forEach((rr, ri) => {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.strokeStyle = ri === 0 ? '#ffffff' : c.main;
      ctx.lineWidth = ri === 0 ? 3 : ri === 1 ? 2 : 1;
      ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 6 + ri);
      ctx.shadowColor = c.glow; ctx.shadowBlur = 35 + ri * 10;
      ctx.stroke(); ctx.restore();
    });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + t * 2.5;
      ctx.save();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.shadowColor = c.glow; ctx.shadowBlur = 20;
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 8 + i);
      ctx.beginPath();
      let px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
      ctx.moveTo(px, py);
      for (let s = 0; s < 4; s++) {
        px += (Math.random() - 0.5) * 14 + Math.cos(a) * 9;
        py += (Math.random() - 0.5) * 14 + Math.sin(a) * 9;
        ctx.lineTo(px, py);
      }
      ctx.stroke(); ctx.restore();
    }

  } else if (S.aura === 'fire') {
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const h = r * 0.7 + r * 0.65 * Math.abs(Math.sin(t * 4 + i * 0.85));
      const hue = 5 + (i % 3) * 15;
      ctx.save();
      ctx.strokeStyle = `hsl(${hue},100%,60%)`;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.85;
      ctx.shadowColor = `hsl(${hue},100%,50%)`;
      ctx.shadowBlur = 22;
      ctx.beginPath();
      ctx.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
      ctx.quadraticCurveTo(
        cx + (r + h * 0.5) * Math.cos(a + 0.2),
        cy + (r + h * 0.5) * Math.sin(a + 0.2),
        cx + (r + h) * Math.cos(a),
        cy + (r + h) * Math.sin(a)
      );
      ctx.stroke(); ctx.restore();
    }

  } else if (S.aura === 'neon') {
    [r + 3, r + 8, r + 16, r + 28, r + 42].forEach((rr, ri) => {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.strokeStyle = ri === 1 ? '#ffffff' : c.main;
      ctx.lineWidth = ri === 1 ? 4 : 0.9;
      ctx.globalAlpha = ri === 1 ? 1 : 0.55;
      ctx.shadowColor = c.glow; ctx.shadowBlur = ri * 14 + 10;
      ctx.stroke(); ctx.restore();
    });

  } else if (S.aura === 'plasma') {
    for (let p = 0; p < 16; p++) {
      const pa = (p / 16) * Math.PI * 2 + t * 1.8;
      const len = r * (0.7 + 0.65 * Math.abs(Math.sin(t * 2.5 + p)));
      ctx.save();
      ctx.strokeStyle = c.main; ctx.lineWidth = 2;
      ctx.globalAlpha = 0.85 + 0.15 * Math.sin(t * 4 + p);
      ctx.shadowColor = c.glow; ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.moveTo(cx + r * Math.cos(pa), cy + r * Math.sin(pa));
      const m1x = cx + (r + len * 0.4) * Math.cos(pa + 0.28);
      const m1y = cy + (r + len * 0.4) * Math.sin(pa + 0.28);
      const m2x = cx + (r + len * 0.75) * Math.cos(pa - 0.2);
      const m2y = cy + (r + len * 0.75) * Math.sin(pa - 0.2);
      ctx.bezierCurveTo(m1x, m1y, m2x, m2y,
        cx + (r + len) * Math.cos(pa), cy + (r + len) * Math.sin(pa));
      ctx.stroke(); ctx.restore();
    }

  } else if (S.aura === 'water') {
    for (let ri = 0; ri < 6; ri++) {
      ctx.save();
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2; a += 0.04) {
        const w = r + ri * 9 + 8 * Math.sin(a * 5 + t * 2.5 + ri * 0.5);
        const px = cx + w * Math.cos(a), py = cy + w * Math.sin(a);
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = c.main;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.55 - ri * 0.08;
      ctx.shadowBlur = 16; ctx.shadowColor = c.glow;
      ctx.stroke(); ctx.restore();
    }

  } else if (S.aura === 'cosmic') {
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2 + t * 0.5;
      const rd = r + 8 + 12 * Math.abs(Math.sin(t * 3 + i * 0.5));
      ctx.save();
      ctx.beginPath();
      const ds = 2 + 2.5 * Math.abs(Math.sin(t * 4 + i * 0.7));
      ctx.arc(cx + rd * Math.cos(a), cy + rd * Math.sin(a), ds, 0, Math.PI * 2);
      ctx.fillStyle = c.main;
      ctx.globalAlpha = 0.7 + 0.3 * Math.abs(Math.sin(t * 3.5 + i * 0.7));
      ctx.shadowColor = c.glow; ctx.shadowBlur = 14;
      ctx.fill(); ctx.restore();
    }

  } else if (S.aura === 'aurora') {
    const hues = [200, 260, 300, 160, 220, 180];
    hues.forEach((hue, hi) => {
      ctx.save();
      for (let a = 0; a <= Math.PI * 2; a += 0.05) {
        const band = r + 8 + hi * 9 + 12 * Math.sin(a * 3 + t * 1.2 + hi * 0.6);
        ctx.beginPath();
        ctx.arc(cx + band * Math.cos(a), cy + band * Math.sin(a), 3, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${hue + a * 25},100%,65%)`;
        ctx.globalAlpha = 0.55 + 0.4 * Math.sin(t * 1.8 + a + hi);
        ctx.shadowColor = `hsl(${hue},100%,60%)`;
        ctx.shadowBlur = 14;
        ctx.fill();
      }
      ctx.restore();
    });

  } else if (S.aura === 'lightning') {
    for (let b = 0; b < 10; b++) {
      const ba = (b / 10) * Math.PI * 2 + t * 2;
      if (Math.sin(t * 7 + b * 1.5) < 0.1) continue;
      ctx.save();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = c.glow; ctx.shadowBlur = 40;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      let lx = cx + r * Math.cos(ba), ly = cy + r * Math.sin(ba);
      ctx.moveTo(lx, ly);
      for (let s = 0; s < 7; s++) {
        lx += (Math.random() - 0.4) * 16 + Math.cos(ba) * 10;
        ly += (Math.random() - 0.4) * 16 + Math.sin(ba) * 10;
        ctx.lineTo(lx, ly);
      }
      ctx.stroke(); ctx.restore();
    }
  }
}

// ─── MAIN DRAW ──────────────────────────────────────
function drawCircle(canvas, t, size) {
  const dpr = window.devicePixelRatio || 1;
  const ctx = canvas.getContext('2d', { alpha: false });
  const W = size, H = size;

  // Set physical pixel size once; CSS size stays as `size`
  const pw = Math.round(W * dpr);
  const ph = Math.round(H * dpr);
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width  = pw;
    canvas.height = ph;
    canvas.style.width  = W + 'px';
    canvas.style.height = H + 'px';
  }
  // Reset transform and apply DPR scale every frame
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const cx = W / 2, cy = H / 2;
  const n = Math.max(1, Math.min(12, S.otherImgs.length));
  const c = COLORS[S.color];

  // Background
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);

  // Subtle grid
  ctx.save();
  ctx.strokeStyle = `rgba(255,255,255,0.025)`;
  ctx.lineWidth = 0.4;
  const gs = Math.round(W / 18);
  for (let x = 0; x < W; x += gs) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y < H; y += gs) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();

  // Background glow
  ctx.save();
  const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * 0.5);
  bgGrad.addColorStop(0, c.dark + 'aa');
  bgGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  const orbitR = Math.min(W, H) * 0.36;
  const cRad   = Math.min(W, H) * 0.13;
  const iRad   = Math.min(W, H) * (n > 8 ? 0.065 : 0.082);

  // Orbit ring
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
  ctx.strokeStyle = c.ring; ctx.lineWidth = 1;
  ctx.setLineDash([5, 9]); ctx.globalAlpha = 0.5; ctx.stroke();
  ctx.restore();

  // Center aura
  drawCenterAura(ctx, cx, cy, cRad, t);

  // Center glow ring — bright
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, cRad + 5, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.shadowColor = c.glow; ctx.shadowBlur = 40;
  ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t * 3);
  ctx.stroke(); ctx.restore();

  // Center image
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, cRad, 0, Math.PI * 2);
  if (S.centerImg) {
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(S.centerImg, cx - cRad, cy - cRad, cRad * 2, cRad * 2);
  } else {
    ctx.fillStyle = '#0a0a0a'; ctx.fill();
    ctx.fillStyle = c.main;
    ctx.font = `bold ${cRad * 0.7}px Inter, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+', cx, cy);
  }
  ctx.restore();

  // Orbiting avatars
  const positions = getPositions(t, n, cx, cy, orbitR);

  for (let i = 0; i < n; i++) {
    const { x, y, scale } = positions[i];
    const r = iRad * scale;

    // Connector line
    ctx.save();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y);
    ctx.strokeStyle = c.main; ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.15; ctx.stroke(); ctx.restore();

    // Aura effect
    drawAvatarAura(ctx, x, y, r, t, i);

    // Outer glow halo
    ctx.save();
    const grad = ctx.createRadialGradient(x, y, r * 0.6, x, y, r + 18);
    grad.addColorStop(0, c.ring.replace('0.5', '0.6'));
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.shadowColor = c.glow;
    ctx.shadowBlur = 35 + 15 * Math.sin(t * 3 + i * 0.9);
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(x, y, r + 18, 0, Math.PI * 2);
    ctx.fill(); ctx.restore();

    // White border ring
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.shadowColor = c.glow; ctx.shadowBlur = 25;
    ctx.globalAlpha = 0.9 + 0.1 * Math.sin(t * 3 + i);
    ctx.stroke(); ctx.restore();

    // Color ring
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r + 5.5, 0, Math.PI * 2);
    ctx.strokeStyle = c.main; ctx.lineWidth = 1.5;
    ctx.shadowColor = c.glow; ctx.shadowBlur = 20;
    ctx.globalAlpha = 0.7;
    ctx.stroke(); ctx.restore();

    // Image clip
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    if (S.otherImgs.length > 0) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(S.otherImgs[i % S.otherImgs.length], x - r, y - r, r * 2, r * 2);
    } else {
      ctx.fillStyle = '#0a0a0a'; ctx.fill();
      ctx.fillStyle = c.main;
      ctx.font = `bold ${r * 0.65}px Inter, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = 1;
      ctx.fillText(i + 1, x, y);
    }
    ctx.restore();
  }

  // Watermark
  ctx.save();
  ctx.font = `${Math.round(W * 0.026)}px Inter, sans-serif`;
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.textAlign = 'right';
  ctx.fillText('@btarq48899 · Pixel Rise', W - 12, H - 12);
  ctx.restore();
}

// ─── ANIMATION LOOPS ────────────────────────────────
function stopAnim()      { if (S.animId)  { cancelAnimationFrame(S.animId);  S.animId  = null; } }
function stopFinalAnim() { if (S.finalId) { cancelAnimationFrame(S.finalId); S.finalId = null; } }

function startPreviewAnim() {
  const canvas = document.getElementById('circleCanvas');
  const sz = Math.min(canvas.parentElement.clientWidth || 360, 400);
  stopAnim();
  function loop() {
    S.t += 0.016;
    drawCircle(canvas, S.t, sz);
    S.animId = requestAnimationFrame(loop);
  }
  loop();
}

function startFinalAnim() {
  const canvas = document.getElementById('finalCanvas');
  const sz = Math.min(document.getElementById('finalCanvas').parentElement?.clientWidth || 340, 340);
  stopFinalAnim();
  S.finalT = S.t;
  function loop() {
    S.finalT += 0.016;
    drawCircle(canvas, S.finalT, sz);
    S.finalId = requestAnimationFrame(loop);
  }
  loop();
}

// ─── DOWNLOAD ───────────────────────────────────────
function downloadCircle() {
  const tmp = document.createElement('canvas');
  // Draw at 1000px with dpr=1 for clean export
  const exportSize = 1000;
  tmp.width  = exportSize;
  tmp.height = exportSize;
  tmp.style.width  = exportSize + 'px';
  tmp.style.height = exportSize + 'px';
  // Temporarily override dpr for export
  const origGetDPR = window.devicePixelRatio;
  Object.defineProperty(window, 'devicePixelRatio', { get: () => 1, configurable: true });
  drawCircle(tmp, S.finalT, exportSize);
  Object.defineProperty(window, 'devicePixelRatio', { get: () => origGetDPR, configurable: true });
  const a = document.createElement('a');
  a.download = 'circle-btarq48899-pixelrise.png';
  a.href = tmp.toDataURL('image/png');
  a.click();
}
