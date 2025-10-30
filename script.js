import { $, clamp, rnd, pick, get, set, calm, buzz, burst, fx, play, song, toast, el, start } from './kit.js';
import { options, first, bloomed, miles, words } from './words.js';
start(options);

const svg = $('.garden'), stem = $('.stem'), rose = $('.rose'), pic = $('.pic'), msg = $('.msg'), water = $('.water'), tap = $('.tap'), count = $('.count'), NS = 'http://www.w3.org/2000/svg';
const petal = 'M0 0C-50 -20 -58 -98 -22 -120Q-8 -124 0 -114Q8 -124 22 -120C58 -98 50 -20 0 0Z', petals = [];
[[9, 1.22, ['#e8475c', '#ee5a6c']], [8, 1, ['#f06c7a', '#e8475c']], [7, .82, ['#d8324a', '#f06c7a']]].forEach(([n, size, c], ring) => { for (let i = 0; i < n; i++) add($('.back'), ((i + .5) / n * 360 - 180) + ring * 9, size, c[i % 2], ring); });
function add(to, a, size, fill, ring) { const g = document.createElementNS(NS, 'g'), p = document.createElementNS(NS, 'path'); g.setAttribute('class', 'petal'); p.setAttribute('d', petal); p.setAttribute('fill', fill); g.append(p); to.append(g); petals.push({ g, a, size, ring }); }
$('.tufts').innerHTML = Array.from({ length: 34 }, (_, i) => { const x = -640 + i * 50 + rnd(-14, 14), y = 632 + rnd(-24, 14), c = pick(['#fff', '#ffd86b', '#ffb0c0']); return `<g transform="translate(${x} ${y})"><path d="M0 0q-3 -10 0 -20" stroke="#3f8f45" stroke-width="2.5" fill="none"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-5" r="4" fill="${c}" transform="translate(0 -24) rotate(${a})"/>`).join('')}<circle cy="-24" r="3" fill="#f0a52e"/></g>`; }).join('');

let g = clamp(get('grown', 0)), n = Math.min(9000, get('n', 0)), holding = 0, sway = 0;
const ease = t => t * t * (3 - 2 * t);
function draw() {
  const h = ease(clamp(g / .75)), b = ease(clamp((g - .5) / .5)), tall = innerWidth > innerHeight ? 440 : 350, y = 660 - tall * h, x = 200 + sway * h * 7;
  stem.setAttribute('d', `M200 672C${200 - 26 * h} ${660 - tall * .35 * h} ${200 + 26 * h} ${660 - tall * .7 * h} ${x} ${y}`); $('.sun').setAttribute('cy', 330 - 220 * h);
  $('.l1').setAttribute('transform', `translate(${200 - 6 * h} ${660 - tall * .34 * h}) rotate(-14) scale(${clamp((g - .2) * 5)})`); $('.l2').setAttribute('transform', `translate(${200 + 4 * h} ${660 - tall * .55 * h}) rotate(12) scale(${clamp((g - .36) * 5) * .9})`);
  rose.setAttribute('transform', `translate(${x} ${y}) rotate(${sway * 2}) scale(${clamp(g * 1.6, .001, .92)})`);
  for (const p of petals) { const o = clamp(b * 1.5 - (2 - p.ring) * .06), s = .42 + (p.size - .42) * o; p.g.setAttribute('transform', `rotate(${p.a * (.1 + .9 * o)}) scale(${s * (.72 + .28 * o)} ${s})`); }
  pic.setAttribute('transform', `scale(${ease(clamp((b - .55) / .45))})`); $('.cup').setAttribute('opacity', clamp(1 - b * 2.2));
  const at = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()), k = svg.getScreenCTM().a; tap.style.cssText = `left:${at.x}px;top:${at.y}px;width:${240 * k}px;height:${240 * k}px`; tap.at = at;
}
function grow(d) {
  const was = g; g = clamp(g + d); if (Math.floor(g * 14) !== Math.floor(was * 14)) { play(Math.floor(g * 14), .16); buzz(6); set('grown', g); }
  if (was < .5 && g >= .5) msg.textContent = 'A bud. Keep going.'; if (g >= 1 && was < 1) full(true); draw();
}
function full(now) {
  tap.hidden = count.hidden = false; water.textContent = 'Plant it again'; msg.textContent = bloomed; show(); set('grown', 1); if (!now) return;
  holding = 0; fx('win'); buzz([16, 60, 24]); song(true); burst(tap.at.x, tap.at.y, ['#e8475c', '#f06c7a', '#ffd9d0'], { n: 40 }); setTimeout(() => toast('Press the rose. Hold it if you want more.'), 2200);
}
const show = () => ($('b', count).textContent = n);
function love(k = 1) {
  const was = n; n = Math.min(9000, n + k); show(); const hit = Object.keys(miles).map(Number).find(m => was < m && n >= m); if (hit) { msg.textContent = miles[hit]; fx('win'); buzz([14, 40, 14]); burst(tap.at.x, tap.at.y, ['#e8475c', '#ffd86b', '#fff'], { heart: true, n: 34, spread: 1.3 }); if (hit === 9000) toast('9000. And I still have not run out.'); }
}
function speak() {
  const s = el(`<span class="say" aria-hidden="true">${pick(words)}</span>`); s.style.cssText = `left:${tap.at.x + rnd(-60, 60)}px;top:${tap.at.y - 30}px;--x:${rnd(-70, 70)}px;--r:${rnd(-14, 14)}deg;--c:${pick(['#b3152f', '#d8324a', '#8a1230'])}`; $('.stage').append(s); setTimeout(() => s.remove(), 1500);
}
// Hold the button to water, or press Enter a few times.
const wet = e => { if (g >= 1) return; e.preventDefault?.(); holding = 1; fx('tap'); }, dry = () => { holding = 0; set('grown', g); };
water.addEventListener('pointerdown', e => { if (e.button) return; wet(e); if (holding) water.setPointerCapture(e.pointerId); }); water.addEventListener('pointerup', dry); water.addEventListener('pointercancel', dry); water.addEventListener('contextmenu', e => e.preventDefault());
let fresh = 0; water.addEventListener('click', e => { if (g < 1) { if (e.detail === 0) grow(.12); return; } if (performance.now() - fresh < 700) return; g = 0; set('grown', 0); tap.hidden = count.hidden = true; song(false); water.textContent = 'Hold to water'; msg.textContent = first; fx('drop'); draw(); });
let held = 0; tap.addEventListener('pointerdown', e => { if (e.button) return; tap.setPointerCapture(e.pointerId); held = performance.now(); love(); speak(); play(Math.floor(rnd(3, 11))); buzz(8); burst(e.clientX, e.clientY, ['#e8475c', '#f06c7a'], { n: 5, spread: .7 }); });
for (const t of ['pointerup', 'pointercancel']) tap.addEventListener(t, () => { held = 0; set('n', n); }); tap.addEventListener('contextmenu', e => e.preventDefault()); tap.addEventListener('click', e => { if (e.detail === 0) { love(); speak(); play(5); set('n', n); } });
let tick = 0; (function loop(t) {
  if (!calm()) sway = Math.sin(t / 1500); if (holding) { grow(.0042); if (g >= 1) fresh = performance.now(); if (!calm() && ++tick % 5 === 0) { const d = el('<i class="drop"></i>'), k = svg.getScreenCTM(); d.style.cssText = `left:${k.a * 200 + k.e + rnd(-60, 60)}px;top:${k.d * 660 + k.f - 200}px`; $('.stage').append(d); setTimeout(() => d.remove(), 700); } }
  if (held && t - held > 420) { const f = (t - held) / 1000; love(Math.max(1, Math.floor(f * .8))); if (++tick % 7 === 0) { speak(); play(tick / 7 % 10, .12); } }
  draw(); requestAnimationFrame(loop);
})(0);
if (g >= 1) full(false); else if (g > 0) msg.textContent = 'It waited for you. Keep watering.';
addEventListener('pagehide', () => { set('n', n); set('grown', g); });
