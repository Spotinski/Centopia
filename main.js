/* Ablauf: Start, Seekarte, Stationen, Ergebnis, Urkunde, Spickzettel */
'use strict';
{
G.css(`.start{display:grid;gap:18px}
.start h1{font-size:clamp(34px,6vw,52px);color:var(--coral-d)}
.field{display:grid;gap:6px;max-width:420px}
.field label{font-weight:800}
.field input{font:600 20px var(--body);padding:10px 14px;border:3px solid var(--edge);border-radius:14px;background:#fff;color:var(--ink);min-height:48px}
.levels{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px}
.lvl{display:grid;gap:2px;text-align:left;padding:12px 16px;border:3px solid var(--edge);border-radius:16px;background:#fff;box-shadow:0 4px 0 var(--edge)}
.lvl b{font:600 21px var(--display)}
.lvl span{font-size:15px;color:var(--ink2)}
.lvl[aria-pressed="true"]{border-color:var(--coral);background:#ffe9e2;box-shadow:0 4px 0 var(--coral)}
.bigstars{font-size:52px;line-height:1;color:var(--gold);letter-spacing:6px;text-align:center;text-shadow:0 2px 0 #a8770e}
.sheet p{margin:0}
.rules{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
.rule{background:#fff;border:2px solid var(--edge);border-radius:14px;padding:10px 14px}
.rule h3{font-size:20px;margin-bottom:4px}
.rule ul{margin:0;padding-left:18px;font-variant-numeric:tabular-nums;font-weight:700}
.coins-all{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center}
.one{font:700 clamp(30px,6vw,44px) var(--display);text-align:center;color:var(--coral-d)}
.cert{background:repeating-linear-gradient(45deg,#fbf3dc 0 12px,#f7ebc9 12px 24px)}
.cert-in{border:6px double #c99a25;border-radius:16px;padding:clamp(16px,4vw,36px);display:grid;gap:12px;justify-items:center;text-align:center;background:var(--paper)}
.cert-in h1{font-size:clamp(30px,6vw,48px);color:var(--coral-d)}
.cert-in .who{font:700 clamp(28px,6vw,44px) var(--display);border-bottom:3px solid var(--ink);padding:0 20px}
.cert-in .sprite{width:140px}`);

const POS = [[14, 78], [27, 48], [41, 22], [58, 42], [74, 20], [86, 46], [76, 78], [50, 76]];
const SHORT = ['Hafen', 'Markt', 'Trollbrücke', 'Krokofluss', 'Tildas Laden', 'Echohöhle', 'Leuchtturm', 'Schatzinsel'];
const app = G.$('#app');
let token = 0;

const talk = (who, html) => `<div class="talk">${sprite(who, 'bob')}<div class="bubble">${'speechSynthesis' in window ? '<button type="button" class="read">Vorlesen</button>' : ''}<span class="say">${html}</span></div></div>`;
app.addEventListener('click', ev => {
  const r = ev.target.closest('.read');
  if (r) G.speak(G.$('.say', r.parentElement).innerHTML);
});
const screen = html => {
  token++;
  try { speechSynthesis.cancel(); } catch (e) { /* kein Vorlesen */ }
  G.$('#modal').hidden = true;
  G.$('#toast').hidden = true;
  app.innerHTML = html;
  scrollTo({ top: 0, behavior: 'smooth' });
};

/* ---------- Start ---------- */
const LEVELS = [
  [1, 'Leichtmatrose', 'Beträge bis 5 €, meist runde Cent-Beträge'],
  [2, 'Matrose', 'Beträge bis 10 €, mit Null-Fallen wie 3,05 €'],
  [3, 'Kapitän', 'Beträge bis 20 €, die kniffligste Stufe']
];
function showStart() {
  screen(`<section class="panel start">
    <h1>Der Schatz von Centopia</h1>
    ${talk('kiko', `Ahoi! Ich bin Kiko, der Papagei. Heute Morgen lag eine Flaschenpost am Strand. Darin steht: <i>„Mein Schatz liegt auf der Insel Centopia. Wer ihn finden will, muss Euro und Cent beherrschen! – Kapitänin Goldzahn“</i>. Segelst du mit mir los?`)}
    <div class="field"><label for="nameIn">Wie heißt du?</label><input id="nameIn" maxlength="20" autocomplete="off" placeholder="Dein Name" value="${G.esc(G.state.name)}"></div>
    <div class="field" style="max-width:none"><label>Wie mutig bist du?</label>
      <div class="levels">${LEVELS.map(([v, t, d]) => `<button type="button" class="lvl" data-lv="${v}" aria-pressed="${G.state.level === v}"><b>${t}</b><span>${d}</span></button>`).join('')}</div></div>
    <div class="row"><button type="button" class="btn" id="go">Leinen los!</button>
    ${G.stars() ? '<button type="button" class="btn alt" id="back">Zurück zur Karte</button>' : ''}</div></section>`);
  app.onclick = ev => {
    const lv = ev.target.closest('.lvl');
    if (lv) { G.state.level = +lv.dataset.lv; G.$$('.lvl').forEach(b => b.setAttribute('aria-pressed', b === lv)); G.play('click'); }
    if (ev.target.closest('#go')) {
      G.state.name = G.$('#nameIn').value.trim().slice(0, 20); G.save(); G.play('ok'); showMap();
    }
    if (ev.target.closest('#back')) showMap();
  };
}

/* ---------- Seekarte ---------- */
function mapSvg() {
  const pts = POS.map(([x, y]) => `${x * 10},${y * 6.25}`).join(' ');
  const isles = POS.map(([x, y], i) => {
    const cx = x * 10, cy = y * 6.25 + 8, r = i === 7 ? 70 : 52;
    return `<ellipse cx="${cx}" cy="${cy + 6}" rx="${r + 8}" ry="${r * .55 + 6}" style="fill:#e9f6f8;opacity:.45"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * .55}" style="fill:#f2d58e"/>
      <ellipse cx="${cx - 6}" cy="${cy - 6}" rx="${r * .62}" ry="${r * .3}" style="fill:#6fae55"/>`;
  }).join('');
  const waves = Array.from({ length: 14 }, (_, i) => `<path d="M${(i * 137) % 940 + 20} ${(i * 211) % 560 + 30} q10 -8 20 0 t20 0" style="fill:none;stroke:#ffffff;stroke-opacity:.5;stroke-width:3;stroke-linecap:round"/>`).join('');
  return `<svg viewBox="0 0 1000 625" preserveAspectRatio="none" aria-hidden="true">
    <rect width="1000" height="625" style="fill:var(--sea)"/>${waves}${isles}
    <polyline points="${pts}" style="fill:none;stroke:#fffdf4;stroke-width:6;stroke-dasharray:4 14;stroke-linecap:round"/>
    <g transform="translate(930 560)"><circle r="44" style="fill:#fffdf4;opacity:.85"/><path d="M0 -38 L8 0 L0 38 L-8 0Z" style="fill:#e0533c"/><path d="M-38 0 L0 -8 L38 0 L0 8Z" style="fill:#2b2118"/><text y="-46" text-anchor="middle" style="font:700 20px var(--display);fill:#fffdf4">N</text></g></svg>`;
}
function showMap() {
  if (!G.state.name && !G.stars()) G.state.name = '';
  const S = G.stations, done = S.filter(s => G.state.done[s.id]).length;
  const nextIdx = S.findIndex(s => !G.state.done[s.id]);
  const msg = nextIdx < 0
    ? `Wir haben den Schatz gefunden, ${G.esc(G.state.name || 'Kapitän')}! Du kannst jede Station nochmal spielen und mehr Sterne sammeln.`
    : nextIdx === 0 ? `Das ist die Seekarte von Centopia${G.state.name ? ', ' + G.esc(G.state.name) : ''}! Unsere Reise beginnt im Hafen. Tippe auf die leuchtende Insel!`
      : G.pick(['Wohin segeln wir als Nächstes? Tippe auf die leuchtende Insel!', `Super Reise bisher! Noch ${S.length - done} Stationen bis zum Schatz.`, 'Kraaa! Ich rieche schon das Gold. Weiter geht’s!']);
  screen(`<section class="panel" style="display:grid;gap:16px">
    ${talk('kiko', msg)}
    <div class="map">${mapSvg()}
      ${S.map((s, i) => {
        const st = G.state.done[s.id] ? 'done' : i === nextIdx ? 'open' : (i < nextIdx || nextIdx < 0) ? 'done' : 'locked';
        const stars = G.state.done[s.id] || 0;
        return `<button type="button" class="isle ${st}" data-i="${i}" style="left:${POS[i][0]}%;top:${POS[i][1]}%" ${st === 'locked' ? 'aria-disabled="true"' : ''} aria-label="${s.title}${st === 'locked' ? ' (noch gesperrt)' : ''}">
          <span class="pin">${i === 7 ? '✕' : i + 1}</span><span class="lbl">${SHORT[i]}</span>${stars ? `<span class="st">${'★'.repeat(stars)}</span>` : ''}</button>`;
      }).join('')}
      <div class="boat" style="position:absolute;width:clamp(36px,6vw,56px);left:${POS[Math.max(0, nextIdx < 0 ? 7 : nextIdx)][0] - 6}%;top:${POS[Math.max(0, nextIdx < 0 ? 7 : nextIdx)][1] - 16}%;transform:translate(-50%,-50%)">${sprite('boat', 'bob')}</div>
    </div>
    <div class="map-foot"><div><b>Schatzkarte:</b> <span class="pieces">${S.map(s => `<i class="${G.state.done[s.id] ? 'on' : ''}"></i>`).join('')}</span></div>
      <div class="row">${nextIdx < 0 ? '<button type="button" class="btn" id="cert">Urkunde ansehen</button>' : ''}
      <button type="button" class="btn alt" id="newGame">Neue Reise</button></div></div></section>`);
  app.onclick = async ev => {
    const is = ev.target.closest('.isle');
    if (is) {
      if (is.classList.contains('locked')) { G.play('bad'); G.toast('Diese Insel ist noch im Nebel. Erst die leuchtende!', true); return; }
      return runStation(+is.dataset.i);
    }
    if (ev.target.closest('#cert')) return showCert();
    if (ev.target.closest('#newGame')) {
      const ok = await G.dialog('<h2>Neue Reise starten?</h2><p>Alle Sterne, Kartenteile und die Reisekasse werden auf null gesetzt. Dein Name bleibt.</p>',
        [{ label: 'Ja, neu starten', value: true }, { label: 'Abbrechen', value: false, cls: 'alt' }]);
      if (ok) { G.reset(); G.hud(); showStart(); }
    }
  };
}

/* ---------- Station spielen ---------- */
function runStation(i) {
  const S = G.stations[i];
  screen(`<section class="panel" style="display:grid;gap:16px">
    <div class="st-head"><div><div class="place">${S.place}</div><h2>${S.title}</h2></div><div class="dots" aria-label="Fortschritt"></div></div>
    ${talk(S.who, S.intro())}
    <div class="stage"><div class="row center"><button type="button" class="btn" id="startSt">Los geht’s!</button></div></div>
    <div class="row"><button type="button" class="btn alt" id="toMap">Zur Karte</button></div></section>`);
  const my = token, stage = G.$('.stage'), say = G.$('.say'), dots = G.$('.dots');
  let misses = 0, pending = false;
  const ctx = {
    el: stage, L: G.state.level,
    say: html => { say.innerHTML = html; },
    dots: k => { dots.innerHTML = Array.from({ length: S.n }, (_, j) => `<i class="${j < k ? 'on' : ''}"></i>`).join(''); },
    good: (msg, bonus = 0) => { pending = false; G.play('ok'); G.toast(msg || G.praise()); G.earn(G.rnd(1, 4) * 5 + bonus); },
    miss: msg => { misses++; pending = true; G.play('bad'); G.toast(msg || 'Versuch es nochmal!', true); },
    misses: () => misses,
    bad: async (v, lead) => {
      if (!pending) { misses++; G.play('bad'); }
      pending = false;
      await G.dialog(`<h2>${G.pick(['Fast!', 'Knapp daneben!', 'Noch nicht ganz!'])}</h2>${lead ? `<p class="task" style="font-size:20px">${lead}</p>` : ''}${G.explain(v)}`, [{ label: 'Verstanden', value: 1 }]);
    },
    finish: () => { if (my === token) finishStation(S, misses); }
  };
  ctx.dots(0);
  app.onclick = ev => {
    if (ev.target.closest('#toMap')) return showMap();
    if (ev.target.closest('#startSt')) { G.play('click'); S.run(ctx); }
  };
}

async function finishStation(S, misses) {
  const stars = misses <= 1 ? 3 : misses <= 4 ? 2 : 1;
  const first = !G.state.done[S.id];
  G.state.done[S.id] = Math.max(G.state.done[S.id] || 0, stars);
  G.save(); G.hud();
  if (!S.final) { G.play('win'); G.confetti(); }
  await G.dialog(`<h2>${S.title}: geschafft!</h2><div class="bigstars" aria-label="${stars} von 3 Sternen">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
    <p class="task" style="font-size:20px">${stars === 3 ? 'Perfekt, fast ohne Fehler!' : stars === 2 ? 'Sehr gut gemacht!' : 'Geschafft! Beim nächsten Mal holst du noch mehr Sterne.'}</p>
    ${first && !S.final ? '<p class="tip">Du hast ein Stück der Schatzkarte gefunden!</p>' : ''}`,
  [{ label: S.final ? 'Zur Urkunde' : 'Zur Karte', value: 1 }]);
  S.final ? showCert() : showMap();
}

/* ---------- Urkunde ---------- */
function showCert() {
  const max = G.stations.length * 3;
  const date = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  screen(`<section class="panel cert"><div class="cert-in">
    <div class="place">Urkunde</div>
    <h1>Münz-Profi von Centopia</h1>
    <div class="who">${G.esc(G.state.name || 'Abenteurer')}</div>
    <p class="task" style="font-size:20px">hat alle Abenteuer auf Centopia bestanden, Euro und Cent gemeistert und den Schatz der Kapitänin Goldzahn gefunden.</p>
    ${sprite('chestOpen')}
    <p><b>${G.stars()} von ${max} Sternen</b> · Reisekasse: <b>${G.eur(G.state.purse)} = ${G.cts(G.state.purse)}</b></p>
    <p class="muted">Ausgestellt am ${date} von Kiko, dem Papagei</p></div>
    <div class="row center" style="margin-top:16px"><button type="button" class="btn" id="toMap2">Zur Karte</button><button type="button" class="btn alt" id="again">Neue Reise</button></div></section>`);
  G.confetti();
  app.onclick = async ev => {
    if (ev.target.closest('#toMap2')) showMap();
    if (ev.target.closest('#again')) {
      const ok = await G.dialog('<h2>Neue Reise starten?</h2><p>Sterne, Kartenteile und Reisekasse beginnen wieder bei null.</p>', [{ label: 'Ja, neu starten', value: true }, { label: 'Abbrechen', value: false, cls: 'alt' }]);
      if (ok) { G.reset(); G.hud(); showStart(); }
    }
  };
}

/* ---------- Spickzettel ---------- */
function showHelp() {
  G.dialog(`<h2>Spickzettel</h2><div class="one">1 € = 100 ct</div>
    ${G.explain(345)}
    <div class="rules">
      <div class="rule"><h3>Euro → Cent</h3><p>Komma weg! Nach dem Komma stehen aber immer zwei Ziffern.</p>
        <ul><li>3,45 € = 345 ct</li><li>3,05 € = 305 ct</li><li>0,07 € = 7 ct</li><li>5,00 € = 500 ct</li></ul></div>
      <div class="rule"><h3>Cent → Euro</h3><p>Die letzten zwei Ziffern sind die Cent. Davor kommt das Komma.</p>
        <ul><li>345 ct = 3,45 €</li><li>70 ct = 0,70 €</li><li>7 ct = 0,07 €</li><li>1200 ct = 12,00 €</li></ul></div></div>
    <div class="coins-all">${[1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].map(G.money).join('')}</div>`,
  [{ label: 'Alles klar', value: 1 }]);
}

/* ---------- Kopfleiste und Start ---------- */
G.$('#btnHelp').addEventListener('click', () => { G.play('click'); showHelp(); });
G.$('#btnSound').addEventListener('click', () => { G.state.sound = !G.state.sound; G.save(); G.hud(); G.play('click'); });
G.$('#btnHome').addEventListener('click', () => (G.state.name || G.stars() ? showMap() : showStart()));
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && !G.$('#modal').hidden) { const b = G.$('#sheet button[data-i]:last-of-type'); if (b) b.click(); }
});
G.load(); G.hud();
G.state.name || G.stars() ? showMap() : showStart();
}
