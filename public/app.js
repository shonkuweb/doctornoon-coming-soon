import { getCountdown } from './countdown.js';

const clock = document.querySelector('.clock');
const digits = [...document.querySelectorAll('.digit')];
const canvas = document.querySelector('#sand');
const context = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const sampler = document.createElement('canvas');
const sampleContext = sampler.getContext('2d', { willReadFrequently: true });
let width = innerWidth;
let height = innerHeight;
let previous = '';
let particles = [];
let ambient = [];
let beds = [];
let frame = 0;
let previousFrame = 0;
let tickTimeout;

function resize() {
  width = innerWidth;
  height = innerHeight;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context?.setTransform(ratio, 0, 0, ratio, 0, 0);
  particles = [];
  beds = [...document.querySelectorAll('.sand-bed span')].map((element) => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y, spread: rect.width };
  });
  ambient = Array.from({ length: width < 600 ? 26 : 55 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 1.1 + .3,
    speed: Math.random() * 7 + 3,
    alpha: Math.random() * .17 + .03,
    phase: Math.random() * Math.PI * 2,
  }));
}

function dissolve(element, character, isMinute, now) {
  if (!context || !sampleContext || reducedMotion.matches) return;
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  sampler.width = Math.ceil(rect.width);
  sampler.height = Math.ceil(rect.height);
  sampleContext.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  sampleContext.textAlign = 'center';
  sampleContext.textBaseline = 'alphabetic';
  sampleContext.fillStyle = '#fff';
  const metrics = sampleContext.measureText(character);
  // Use the font's em box to match the browser's inline text baseline.
  const ascent = metrics.fontBoundingBoxAscent ?? Number.parseFloat(style.fontSize) * .8;
  const descent = metrics.fontBoundingBoxDescent ?? Number.parseFloat(style.fontSize) * .2;
  const baseline = (rect.height - ascent - descent) / 2 + ascent;
  sampleContext.fillText(character, rect.width / 2 - Number.parseFloat(style.letterSpacing) / 2, baseline);
  const pixels = sampleContext.getImageData(0, 0, sampler.width, sampler.height).data;
  const step = width < 600 ? 2 : 3;
  const floor = beds[0]?.y ?? rect.bottom + 110;
  for (let y = 0; y < sampler.height; y += step) {
    for (let x = 0; x < sampler.width; x += step) {
      if (pixels[(y * sampler.width + x) * 4 + 3] < 70 || Math.random() > .83) continue;
      particles.push({
        x: rect.left + x,
        y: rect.top + y,
        vx: (Math.random() - .5) * (isMinute ? 31 : 23),
        vy: Math.random() * 18 + 6,
        size: Math.random() * 1.2 + .6,
        alpha: Math.random() * .4 + .4,
        delay: (1 - y / rect.height) * (isMinute ? 430 : 200),
        born: now,
        life: isMinute ? 1800 : 1350,
        floor: floor + Math.random() * 3,
        settled: false,
      });
    }
  }
  if (particles.length > 6500) particles.splice(0, particles.length - 6500);
}

function tick(animate = true) {
  clearTimeout(tickTimeout);
  const countdown = getCountdown();
  const next = countdown.values.join('');
  const now = performance.now();
  const minuteChanged = previous && previous.slice(0, 4) !== next.slice(0, 4);
  digits.forEach((digit, index) => {
    if (next[index] === previous[index]) return;
    if (previous && animate) dissolve(digit, previous[index], minuteChanged, now);
    digit.textContent = next[index];
    digit.classList.remove('arriving');
    if (previous && animate && !reducedMotion.matches) {
      // Restart the entrance only when this digit actually changes.
      void digit.offsetWidth;
      digit.classList.add('arriving');
    }
  });
  clock.setAttribute('aria-label', countdown.label);
  previous = next;
  if (countdown.totalSeconds > 0 && !document.hidden) {
    // Re-read the absolute deadline on each tick instead of decrementing state.
    tickTimeout = setTimeout(tick, 1000 - (Date.now() % 1000) + 12);
  }
}

function render(now) {
  if (!context || reducedMotion.matches || document.hidden) { frame = 0; return; }
  const delta = Math.min((now - (previousFrame || now)) / 1000, .04);
  previousFrame = now;
  context.clearRect(0, 0, width, height);
  context.fillStyle = '#e6c89c';

  for (const grain of ambient) {
    grain.y += grain.speed * delta;
    grain.x += Math.sin(now * .0003 + grain.phase) * delta * 2;
    if (grain.y > height) { grain.y = -3; grain.x = Math.random() * width; }
    context.globalAlpha = grain.alpha;
    context.fillRect(grain.x, grain.y, grain.size, grain.size);
  }

  // A quiet bed of grains catches the falling digits.
  beds.forEach((bed, bedIndex) => {
    for (let i = 0; i < 110; i++) {
      const random = Math.sin(i * 127.1 + bedIndex * 311.7) * 43758.5453;
      const fraction = random - Math.floor(random);
      const offset = (i / 110 - .5) * bed.spread * 2.5;
      const mound = Math.exp(-Math.pow(offset / (bed.spread * .58), 2));
      context.globalAlpha = .08 + fraction * .24;
      context.fillRect(bed.x + offset, bed.y - fraction * 6 * mound, .7 + fraction, .7 + fraction);
    }
  });

  particles = particles.filter((particle) => now - particle.born < particle.life + particle.delay);
  for (const particle of particles) {
    const age = now - particle.born - particle.delay;
    if (age < 0) {
      context.globalAlpha = particle.alpha * .7;
    } else {
      if (!particle.settled) {
        particle.vy += delta * 310;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        if (particle.y >= particle.floor) { particle.y = particle.floor; particle.settled = true; }
      }
      context.globalAlpha = particle.alpha * Math.max(0, 1 - age / particle.life);
    }
    context.fillRect(particle.x, particle.y, particle.size, particle.size);
  }
  context.globalAlpha = 1;
  frame = requestAnimationFrame(render);
}

function startAnimation() {
  if (!frame && !reducedMotion.matches && !document.hidden && context) {
    previousFrame = 0;
    frame = requestAnimationFrame(render);
  }
}

addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  clearTimeout(tickTimeout);
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
    particles = [];
  } else {
    tick(false);
    resize();
    startAnimation();
  }
});
reducedMotion.addEventListener('change', () => {
  particles = [];
  context?.clearRect(0, 0, width, height);
  startAnimation();
});

tick(false);
resize();
startAnimation();
