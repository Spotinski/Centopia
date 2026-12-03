/* Spielkern: Geld-Formate, Zufall, Töne, Vorlesen, Speichern, Hilfs-Bausteine */
'use strict';
window.G = {};
{
const NB = ' ';
G.eur = ct => `${Math.floor(ct / 100)},${String(ct % 100).padStart(2, '0')}${NB}€`;
G.cts = ct => `${ct}${NB}ct`;
G.mix = ct => {
  const e = Math.floor(ct / 100), c = ct % 100;
  if (!e) return G.cts(c);
  if (!c) return `${e}${NB}€`;
  return `${e}${NB}€ ${c}${NB}ct`;
};
G.fmt = (ct, f) => f === 'eur' ? G.eur(ct) : f === 'mix' ? G.mix(ct) : G.cts(ct);

/* Zufall */
G.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
G.pick = a => a[Math.floor(Math.random() * a.length)];
G.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Spielstand */
const KEY = 'centopia-v1';
G.state = { name: '', level: 2, done: {}, purse: 0, word: null, sound: true };
G.load = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) Object.assign(G.state, s); } catch (e) { /* ohne Speicher spielen */ } };
G.save = () => { try { localStorage.setItem(KEY, JSON.stringify(G.state)); } catch (e) { /* egal */ } };
G.reset = () => { const { name, level, sound } = G.state; G.state = { name, level, done: {}, purse: 0, word: null, sound }; G.save(); };

/* Geldbeträge passend zur Stufe (1 Leichtmatrose, 2 Matrose, 3 Kapitän).
   "Fallen" sind Beträge wie 3,05 € oder 3,50 €, bei denen die Null wichtig ist. */
G.amount = (o = {}) => {
  const L = G.state.level;
  const maxE = o.maxE ?? [4, 9, 19][L - 1];
  const trap = o.trap ?? [0.25, 0.4, 0.5][L - 1];
  for (let k = 0; k < 200; k++) {
    const e = G.rnd(o.minE ?? 0, maxE);
    let c;
    if (L === 1 && !o.any) c = Math.random() < trap ? G.pick([5, 50, 10, 70, 90, 30]) : G.rnd(0, 19) * 5;
    else if (Math.random() < trap) c = Math.random() < 0.5 ? G.rnd(1, 9) : G.rnd(1, 9) * 10;
    else c = G.rnd(0, 99);
    const v = e * 100 + c;
    if (v >= (o.min ?? 5) && (!o.max || v <= o.max) && !(o.not || []).includes(v)) return v;
  }
  return 150;
};

/* Typische Fehler als Ablenker: Null vergessen, Komma verrutscht, 100 daneben */
G.wrongs = (v, n = 2) => {
  const e = Math.floor(v / 100), c = v % 100, main = [], extra = [];
  if (c > 0 && c < 10) main.push(e * 100 + c * 10, e * 10 + c);
  if (c >= 10 && c % 10 === 0) main.push(e * 100 + c / 10, e * 10 + c / 10);
  if (c >= 10 && c % 10) main.push(e * 100 + (c % 10) * 10 + Math.floor(c / 10), e * 10 + Math.floor(c / 10));
  if (!c && e) main.push(e, e * 10);
  extra.push(v + 100, v - 100, v * 10, v + 10, v - 10, v + 1);
  const ok = x => x > 0 && x !== v && x < 100000;
  const out = [];
  for (const x of [...G.shuffle(main), ...G.shuffle(extra)]) if (ok(x) && !out.includes(x)) out.push(x);
  return out.slice(0, n);
};

/* Eingabe in Euro lesen: "3,45" -> 345, "3" -> 300, "3,5" -> 350 (mit Hinweis) */
G.parseEur = s => {
  const m = String(s).trim().match(/^(\d{1,3})(?:,(\d{0,2}))?$/);
  if (!m) return null;
  const d = m[2] ?? '';
  return { ct: +m[1] * 100 + (d.length === 1 ? +d * 10 : +(d || 0)), short: d.length === 1 };
};

/* Kleine DOM-Helfer */
G.$ = (s, r = document) => r.querySelector(s);
G.$$ = (s, r = document) => [...r.querySelectorAll(s)];
G.h = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
G.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
G.css = str => { const s = document.createElement('style'); s.textContent = str; document.head.appendChild(s); };
G.wait = ms => new Promise(r => setTimeout(r, ms));

/* Münze oder Schein als HTML (Wert in Cent) */
G.money = v => {
  if (v >= 500) return `<span class="note n${v / 100}">${v / 100}${NB}€</span>`;
  if (v >= 100) return `<span class="coin e${v / 100}"><b>${v / 100}</b><i>Euro</i></span>`;
  return `<span class="coin c${v}"><b>${v}</b><i>Cent</i></span>`;
};

/* Töne, selbst erzeugt */
let ac = null;
G.play = name => {
  if (!G.state.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime;
    const seq = {
      ok: [[660, 0, .12], [880, .1, .2]],
      bad: [[230, 0, .16, 'square', .06], [180, .14, .24, 'square', .06]],
      coin: [[1320, 0, .07, 'triangle'], [1760, .06, .16, 'triangle']],
      click: [[520, 0, .05, 'triangle', .1]],
      splash: [[180, 0, .3, 'sawtooth', .04], [120, .1, .3, 'sawtooth', .04]],
      win: [[523, 0, .16], [659, .15, .16], [784, .3, .16], [1047, .45, .5]]
    }[name] || [];
    for (const [f, d, l, ty = 'sine', vol = .16] of seq) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = ty; o.frequency.value = f;
      g.gain.setValueAtTime(vol, t + d);
      g.gain.exponentialRampToValueAtTime(.0001, t + d + l);
      o.connect(g).connect(ac.destination);
      o.start(t + d); o.stop(t + d + l + .05);
    }
  } catch (e) { /* ohne Ton weiter */ }
};

/* Vorlesen mit deutscher Stimme */
G.speak = html => {
  try {
    const s = window.speechSynthesis;
    if (!s) return false;
    s.cancel();
    const t = html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ')
      .replace(/(\d+),(\d\d)\s?€/g, (m, e, c) => +c ? `${e} Euro ${+c}` : `${e} Euro`)
      .replace(/(\d+)\s?ct\b/g, '$1 Cent').replace(/€/g, ' Euro ').replace(/\s+/g, ' ');
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'de-DE'; u.rate = .95;
    const v = s.getVoices().find(x => (x.lang || '').startsWith('de'));
    if (v) u.voice = v;
    s.speak(u);
    return true;
  } catch (e) { return false; }
};

/* Kopfleiste */
G.stars = () => Object.values(G.state.done).reduce((a, b) => a + b, 0);
G.hud = () => {
  G.$('#purseVal').textContent = G.eur(G.state.purse);
  G.$('#purseCt').textContent = `= ${G.cts(G.state.purse)}`;
  G.$('#hudStars').textContent = `${G.stars()} ★`;
  const b = G.$('#btnSound');
  b.textContent = G.state.sound ? 'Ton an' : 'Ton aus';
  b.setAttribute('aria-pressed', G.state.sound);
};
G.earn = ct => {
  G.state.purse += ct; G.save(); G.hud();
  const p = G.$('#purse'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump');
};

/* Kurze Meldung oben */
let tt = 0;
G.toast = (msg, bad = false) => {
  const t = G.$('#toast');
  t.textContent = msg; t.className = 'toast' + (bad ? ' bad' : ''); t.hidden = false;
  clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 1400);
};
G.praise = () => G.pick(['Super!', 'Klasse!', 'Richtig!', 'Stark!', 'Toll gemacht!', 'Genau!', 'Spitze!', 'Prima!']);

/* Fenster mit Knöpfen; liefert den Wert des gedrückten Knopfs */
G.dialog = (html, buttons = [{ label: 'Weiter', value: true }]) => new Promise(res => {
  const m = G.$('#modal'), s = G.$('#sheet');
  s.innerHTML = html + `<div class="row center">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}" type="button">${b.label}</button>`).join('')}</div>`;
  m.hidden = false;
  G.$$('button[data-i]', s).forEach(btn => btn.addEventListener('click', () => {
    m.hidden = true; G.play('click'); res(buttons[+btn.dataset.i].value);
  }));
  const first = G.$('button[data-i]', s); if (first) first.focus();
});

/* Erklärung mit Stellenwerttafel */
G.explain = (v, lead = '') => {
  const e = Math.floor(v / 100), c = v % 100, cs = String(c).padStart(2, '0');
  let chain;
  if (!e) chain = `${G.eur(v)} = <b>${G.cts(v)}</b>`;
  else if (!c) chain = `${G.eur(v)} = ${e}${NB}€ = <b>${G.cts(v)}</b>`;
  else chain = `${G.eur(v)} = ${e}${NB}€ + ${c}${NB}ct = ${e * 100}${NB}ct + ${c}${NB}ct = <b>${G.cts(v)}</b>`;
  let tip = 'Merke: 1 € = 100 ct. Die zwei Ziffern nach dem Komma sind die Cent.';
  if (c > 0 && c < 10) tip = `Achtung, die Null! Nach dem Komma stehen immer zwei Ziffern: ${c} Cent schreibt man ,0${c}.`;
  else if (c >= 10 && c % 10 === 0) tip = `Achtung: ,${cs} € sind ${c} Cent, nicht ${c / 10} Cent!`;
  else if (!c) tip = `Ganze Euro: hinten kommen zwei Nullen dran. ${e} € = ${e * 100} ct.`;
  return `<div class="explain">${lead ? `<p class="task">${lead}</p>` : ''}
    <table class="pv"><tr><th>Euro</th><th></th><th>10 ct</th><th>1 ct</th></tr>
    <tr><td class="eu">${e}</td><td class="comma">,</td><td class="ct ${cs[0] === '0' ? 'zero' : ''}">${cs[0]}</td><td class="ct">${cs[1]}</td></tr></table>
    <div class="chain">${chain}</div><div class="tip">${tip}</div></div>`;
};

/* Zahlenfeld für Eingaben in Cent oder Euro */
G.keypad = (unit, onEnter) => {
  const el = G.h(`<div class="kp">
    <div class="kp-show"><span class="kp-val"></span><span class="kp-unit">${unit === 'eur' ? '€' : 'ct'}</span></div>
    <div class="kp-keys">${['7', '8', '9', '4', '5', '6', '1', '2', '3', unit === 'eur' ? ',' : '', '0', '⌫'].map(k => k ? `<button type="button" class="kp-k" data-k="${k}">${k}</button>` : '<span></span>').join('')}</div>
    <button type="button" class="btn green kp-ok">Prüfen</button></div>`);
  let val = '';
  const show = () => { G.$('.kp-val', el).textContent = val || '?'; };
  const press = k => {
    if (k === '⌫') val = val.slice(0, -1);
    else if (k === ',') { if (!val.includes(',')) val = (val || '0') + ','; }
    else if (val.includes(',') ? val.split(',')[1].length < 2 : val.replace(/^0/, '').length < 4) val = (val === '0' ? '' : val) + k;
    show(); G.play('click');
  };
  el.addEventListener('click', ev => { const b = ev.target.closest('[data-k]'); if (b) press(b.dataset.k); });
  G.$('.kp-ok', el).addEventListener('click', () => { if (val) onEnter(val); });
  el.keyHandler = ev => {
    if (G.$('#modal').hidden === false || !el.isConnected) return;
    if (/^[0-9]$/.test(ev.key)) press(ev.key);
    else if ((ev.key === ',' || ev.key === '.') && unit === 'eur') press(',');
    else if (ev.key === 'Backspace') press('⌫');
    else if (ev.key === 'Enter' && val) onEnter(val);
  };
  document.addEventListener('keydown', el.keyHandler);
  el.clear = () => { val = ''; show(); };
  show();
  return el;
};
G.css(`.kp{display:grid;gap:10px;justify-items:center}
.kp-show{min-width:220px;background:#fff;border:3px solid var(--ink);border-radius:14px;padding:6px 16px;font:700 34px var(--display);text-align:right;font-variant-numeric:tabular-nums;display:flex;justify-content:flex-end;gap:8px}
.kp-unit{color:var(--coral)}
.kp-keys{display:grid;grid-template-columns:repeat(3,64px);gap:8px}
.kp-k{height:56px;border:2px solid var(--edge);border-radius:14px;background:#fff;font:600 26px var(--display);box-shadow:0 4px 0 var(--edge)}
.kp-k:active{transform:translateY(3px);box-shadow:0 1px 0 var(--edge)}`);

/* Konfetti */
G.confetti = () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = G.$('#confetti'), x = c.getContext('2d');
  c.hidden = false; c.width = innerWidth; c.height = innerHeight;
  const cols = ['#e9b72e', '#e0533c', '#3c9a4d', '#2aa3bd', '#fff'];
  const ps = Array.from({ length: 140 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * .5, r: 4 + Math.random() * 6, vy: 2 + Math.random() * 3, vx: -1 + Math.random() * 2, a: Math.random() * 6, col: G.pick(cols) }));
  const t0 = performance.now();
  const tick = now => {
    x.clearRect(0, 0, c.width, c.height);
    for (const p of ps) { p.y += p.vy; p.x += p.vx; p.a += .1; x.fillStyle = p.col; x.beginPath(); x.ellipse(p.x, p.y, p.r, p.r * .6, p.a, 0, 7); x.fill(); }
    if (now - t0 < 3200) requestAnimationFrame(tick); else { x.clearRect(0, 0, c.width, c.height); c.hidden = true; }
  };
  requestAnimationFrame(tick);
};

/* Stationen melden sich hier an */
G.stations = [];
G.station = def => G.stations.push(def);
}
