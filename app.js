// --- 1. Тема Ночь / Утро ---
const THEME_KEY = 'nika-forest-theme';

const SUN_ICON = `<svg class="svg-icon svg-icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2.5 12H5M19 12h2.5M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>`;
const MOON_ICON = `<svg class="svg-icon svg-icon-sm" viewBox="0 0 24 24"><path d="M20.2 15.2A8.5 8.5 0 0 1 8.8 3.8a8.5 8.5 0 1 0 11.4 11.4Z"/></svg>`;
const HEADPHONES_ICON = `<svg class="svg-icon svg-icon-sm" viewBox="0 0 24 24"><path d="M4 13v-1a8 8 0 0 1 16 0v1"/><rect x="3" y="13" width="4" height="7" rx="2"/><rect x="17" y="13" width="4" height="7" rx="2"/></svg>`;
const MUTE_ICON = `<svg class="svg-icon svg-icon-sm" viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>`;

function applyTheme(theme) {
  if (theme === 'morning') {
    document.documentElement.setAttribute('data-theme', 'morning');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.innerHTML = theme === 'morning' ? `${MOON_ICON} Ночь` : `${SUN_ICON} Утро`;
  }
}

const savedTheme = localStorage.getItem(THEME_KEY) || 'night';
applyTheme(savedTheme);

document.addEventListener('DOMContentLoaded', () => {
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'morning' ? 'morning' : 'night';
      const next = current === 'morning' ? 'night' : 'morning';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  // --- 2. Мобильное меню ---
  const burger = document.getElementById('burger-btn');
  const navLinks = document.getElementById('nav-links');
  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // --- 3. Плавный снег ---
  initSnow();

  // --- 4. Счётчики ---
  updateDayCounter('days-together', '2025-12-31');
  updateDayCounter('days-czechia', '2026-06-26');

  // --- 5. Тихий лес (Web Audio API) ---
  initForestSound();

  // --- 6. Домик в лесу ---
  initCabin();
});

function initSnow() {
  const canvas = document.getElementById('snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  const flakes = Array.from({ length: 60 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.2 + 0.8,
    speedY: Math.random() * 0.65 + 0.28,
    drift: Math.random() * 0.45 - 0.22,
    alpha: Math.random() * 0.5 + 0.35
  }));

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const isMorning = document.documentElement.getAttribute('data-theme') === 'morning';
    flakes.forEach(f => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = isMorning
        ? `rgba(255, 255, 255, ${f.alpha})`
        : `rgba(255, 248, 232, ${f.alpha})`;
      ctx.fill();

      f.y += f.speedY;
      f.x += f.drift + Math.sin(f.y * 0.01) * 0.2;

      if (f.y > height + 5) {
        f.y = -5;
        f.x = Math.random() * width;
      }
      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;
    });
    requestAnimationFrame(draw);
  }
  draw();
}

function updateDayCounter(elementId, startDateStr) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const start = new Date(startDateStr + 'T00:00:00');
  const now = new Date();
  const diffDays = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  el.textContent = diffDays >= 0 ? diffDays : 0;
}

// --- Тихий зимний ветер ---
let audioCtx = null;
let noiseSource = null;
let gainNode = null;
let isForestPlaying = false;

function initForestSound() {
  const btn = document.getElementById('forest-sound-btn');
  if (!btn) return;

  btn.addEventListener('click', () => {
    if (!isForestPlaying) {
      startForestAudio();
      btn.innerHTML = `${MUTE_ICON} Выключить тихий лес`;
      showToast('Включился тихий зимний ветер в елях');
    } else {
      stopForestAudio();
      btn.innerHTML = `${HEADPHONES_ICON} Включить тихий лес`;
    }
    isForestPlaying = !isForestPlaying;
  });
}

function startForestAudio() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  if (!audioCtx) audioCtx = new AudioContext();

  const bufferSize = audioCtx.sampleRate * 3;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.03;
    b6 = white * 0.115926;
  }

  noiseSource = audioCtx.createBufferSource();
  noiseSource.buffer = buffer;
  noiseSource.loop = true;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 360;

  gainNode = audioCtx.createGain();
  gainNode.gain.setValueAtTime(0.01, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.34, audioCtx.currentTime + 1.5);

  noiseSource.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  noiseSource.start();
}

function stopForestAudio() {
  if (gainNode && audioCtx) {
    gainNode.gain.linearRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
  }
  setTimeout(() => {
    if (noiseSource) {
      noiseSource.stop();
      noiseSource.disconnect();
      noiseSource = null;
    }
  }, 650);
}

// --- Домик в лесу ---
function initCabin() {
  const petBtn = document.getElementById('pet-btn');
  const statusEl = document.getElementById('pet-status');
  const foxEl = document.getElementById('fox-icon');
  const catEl = document.getElementById('cat-icon');
  const pingBtn = document.getElementById('ping-btn');

  if (petBtn && statusEl) {
    let pets = parseInt(localStorage.getItem('nika-forest-pets') || '0', 10);
    if (pets > 0) statusEl.textContent = `Поглажено уже ${pets} раз(а)`;

    petBtn.addEventListener('click', () => {
      pets++;
      localStorage.setItem('nika-forest-pets', String(pets));
      const msgs = [
        `Мррр… (${pets})`,
        `Лисичка довольна (${pets})`,
        `Котик греет лапки у огня (${pets})`,
        `Тихий уют в лесу (${pets})`
      ];
      statusEl.textContent = msgs[pets % msgs.length];
      [foxEl, catEl].forEach(el => {
        if (!el) return;
        el.classList.add('bounce');
        setTimeout(() => el.classList.remove('bounce'), 280);
      });
    });
  }

  if (pingBtn) {
    pingBtn.addEventListener('click', () => {
      showToast('Пинг улетел в Молдову: «Думаю о тебе»');
    });
  }
}

function showToast(text) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = text;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}