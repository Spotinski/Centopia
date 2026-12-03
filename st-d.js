/* Station 7 (Leuchtturm: Geheimbotschaft entschlüsseln) und Station 8 (Schatzinsel: Finale) */
'use strict';
{
G.css(`.msg{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.slot{display:grid;justify-items:center;gap:4px;padding:8px 6px;border-radius:12px;background:#fffdf4;border:3px solid var(--edge);min-width:86px}
.slot .ltr{width:46px;height:52px;border-bottom:4px solid var(--ink);display:grid;place-items:center;font:700 36px var(--display);color:var(--coral)}
.slot .am{font:600 17px var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
.slot.cur{border-color:var(--coral);background:#ffe9e2;transform:translateY(-3px)}
.codes{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}
.code{display:flex;justify-content:space-between;align-items:center;gap:8px;min-height:56px;padding:6px 14px;border:3px solid var(--edge);border-radius:14px;background:#fff;box-shadow:0 4px 0 var(--edge);font:600 21px var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
.code b{display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:var(--ink);color:#fff;font-size:20px}
.code.no{opacity:.4}
.scroll-paper{background:linear-gradient(90deg,#e8d29e,#fbf0cf 8%,#fbf0cf 92%,#e8d29e);border-radius:12px;padding:12px;display:grid;gap:12px}
.island{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px;padding:16px;border-radius:50% 50% 30% 30%/30% 30% 18% 18%;background:radial-gradient(ellipse at 50% 60%,#f6dc96,#e8c06a 70%,#3aa0c2 71%)}
.spot{display:grid;justify-items:center;gap:4px;padding:10px;border-radius:16px;border:3px dashed #a8770e;background:rgba(255,255,255,.55);font-weight:800}
.spot .pic{font-size:42px;line-height:1}
.spot:hover{background:#fff}
.bags{display:flex;flex-wrap:wrap;gap:12px;justify-content:center}
.bag{position:relative;width:118px;height:118px;border:0;background:none;padding:0}
.bag::before{content:"";position:absolute;inset:22px 8px 0;border-radius:40% 40% 46% 46%/30% 30% 70% 70%;background:radial-gradient(circle at 40% 35%,#e3c48a,#a87b3c);box-shadow:0 5px 0 rgba(0,0,0,.25)}
.bag::after{content:"";position:absolute;left:40px;right:40px;top:10px;height:20px;border-radius:6px 6px 0 0;background:#8a5a2e}
.bag span{position:relative;z-index:1;display:inline-block;margin-top:44px;background:#fffdf4;border-radius:8px;padding:1px 6px;font:600 18px var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
.bag.gone{visibility:hidden}
.line{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;min-height:52px;padding:8px;border-radius:14px;background:var(--paper2)}
.line span{background:#fff;border:2px solid var(--ok);border-radius:10px;padding:4px 10px;font:600 19px var(--display);white-space:nowrap;animation:pop .3s}
.line .lt{color:var(--ink2);font-weight:800;align-self:center}
.chestbox{display:grid;justify-items:center}
.chestbox .sprite{width:min(240px,60vw)}`);

const WORDS = [
  { w: 'PALME', spot: 'Palme', pic: '🌴', where: 'unter der großen Palme' },
  { w: 'FELSEN', spot: 'Felsen', pic: '🪨', where: 'hinter dem großen Felsen' },
  { w: 'WRACK', spot: 'Wrack', pic: '⚓', where: 'im alten Schiffswrack' },
  { w: 'HÜTTE', spot: 'Hütte', pic: '🛖', where: 'unter der alten Hütte' },
  { w: 'QUELLE', spot: 'Quelle', pic: '💧', where: 'an der Quelle' }
];
G.WORDS = WORDS;

/* ---------- 7  Leuchtturm: die Geheimbotschaft der Kapitänin ---------- */
G.station({
  id: 'leuchtturm', title: 'Der Leuchtturm', who: 'kiko', pos: [84, 22],
  place: 'Station 7 · Geheimbotschaft',
  intro: () => `Schau mal, im Leuchtturm hängt ein alter Zettel von Kapitänin Goldzahn! Die Botschaft ist in <b>Geldschrift</b> geschrieben: Jeder Buchstabe ist ein Betrag. Rechne jeden Betrag in Cent um und finde ihn in der Code-Tabelle!`,
  n: 5,
  run(ctx) {
    const L = ctx.L, W = G.pick(WORDS);
    G.state.word = W.w; G.save();
    this.n = W.w.length; ctx.dots(0);
    const letters = [...new Set(W.w)], code = {}, used = [];
    for (const l of letters) { const v = G.amount({ min: 5, not: used }); code[l] = v; used.push(v); }
    const pool = G.shuffle('ABDGKMNORST'.split('').filter(l => !letters.includes(l)));
    const total = L === 1 ? 6 : 8;
    for (const l of pool) {
      if (Object.keys(code).length >= Math.max(total, letters.length + 2)) break;
      const base = code[G.pick(letters)];
      const v = G.wrongs(base, 3).find(x => !used.includes(x) && x <= 2500) || G.amount({ min: 5, not: used });
      code[l] = v; used.push(v);
    }
    const rows = G.shuffle(Object.entries(code));
    const forms = W.w.split('').map(l => code[l] >= 100 && code[l] % 100 && L > 1 && Math.random() < .3 ? 'mix' : 'eur');
    let k = 0, tries = 0;
    ctx.el.innerHTML = `<div class="scroll-paper"><div class="msg">${W.w.split('').map((l, j) => `<div class="slot" data-j="${j}"><span class="ltr"></span><span class="am">${G.fmt(code[l], forms[j])}</span></div>`).join('')}</div></div>
      <div class="task" style="font-size:20px">Code-Tabelle</div>
      <div class="codes">${rows.map(([l, v]) => `<button type="button" class="code" data-l="${l}"><span>${G.cts(v)}</span><b>${l}</b></button>`).join('')}</div>`;
    const focus = () => {
      G.$$('.slot', ctx.el).forEach((s, j) => s.classList.toggle('cur', j === k));
      ctx.say(`Zeichen ${k + 1}: <span class="amount">${G.fmt(code[W.w[k]], forms[k])}</span>. Wie viel Cent sind das? Tippe auf die passende Zeile in der Tabelle!`);
    };
    focus();
    ctx.el.onclick = async ev => {
      const b = ev.target.closest('.code'); if (!b) return;
      const want = W.w[k];
      if (b.dataset.l === want) {
        G.$$('.slot .ltr', ctx.el)[k].textContent = want;
        k++; tries = 0; ctx.good(); ctx.dots(k);
        if (k >= W.w.length) {
          ctx.el.onclick = null;
          G.$$('.slot', ctx.el).forEach(s => s.classList.remove('cur'));
          await G.wait(700);
          G.play('win');
          await G.dialog(`<h2>Die Botschaft lautet: ${W.w}!</h2>${sprite('kiko', 'bob')}<p class="task">Der Schatz liegt <b>${W.where}</b>. Merk dir das gut!</p>`, [{ label: 'Weiter', value: 1 }]);
          return ctx.finish();
        }
        focus();
      } else {
        tries++;
        b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
        ctx.miss(`${b.firstElementChild.textContent} passt nicht zu ${G.fmt(code[want], forms[k])}`);
        if (tries >= 2) { tries = 0; await ctx.bad(code[want], `Rechne ${G.fmt(code[want], forms[k])} in Cent um:`); }
      }
    };
  }
});

/* ---------- 8  Schatzinsel: graben, Säcke sortieren, Kiste öffnen ---------- */
G.station({
  id: 'schatz', title: 'Die Schatzinsel', who: 'kiko', pos: [44, 66], final: true,
  place: 'Finale · Die Schatzkiste',
  intro: () => `Land in Sicht! Das ist die Schatzinsel. Weißt du noch, was in der Geheimbotschaft stand? Dort müssen wir graben!`,
  n: 6,
  run(ctx) {
    const L = ctx.L, W = WORDS.find(x => x.w === G.state.word) || WORDS[0];
    const nb = L === 1 ? 4 : 5;
    this.n = nb + 1; ctx.dots(0);
    ctx.el.innerHTML = `<div class="island">${G.shuffle(WORDS).map(x => `<button type="button" class="spot" data-w="${x.w}"><span class="pic" aria-hidden="true">${x.pic}</span>${x.spot}</button>`).join('')}</div>`;
    ctx.el.onclick = async ev => {
      const b = ev.target.closest('.spot'); if (!b) return;
      if (b.dataset.w !== W.w) { G.play('bad'); G.toast('Hier ist nur Sand und ein Krebs …', true); return; }
      ctx.el.onclick = null; ctx.good('Klonk! Da ist eine Kiste!'); ctx.dots(1);
      await G.wait(1000); sortBags();
    };
    const sortBags = () => {
      const vals = [];
      const max = [500, 1000, 2000][L - 1];
      while (vals.length < nb) {
        const v = vals.length && Math.random() < .6 ? G.wrongs(G.pick(vals), 3).find(x => x <= max && !vals.includes(x)) : G.amount({ min: 5, max, not: vals });
        if (v && !vals.includes(v)) vals.push(v);
      }
      const sorted = [...vals].sort((a, b) => a - b);
      const bags = G.shuffle(vals).map(v => ({ v, f: G.pick(v >= 100 && v % 100 ? ['eur', 'ct', 'mix'] : ['eur', 'ct']) }));
      let k = 0, tries = 0;
      ctx.say('Die Kiste hat ein Zauberschloss! Leg die Geldsäcke in die richtige Reihe: <b>vom kleinsten zum größten Betrag</b>. Tipp: Rechne alles in Cent um!');
      ctx.el.innerHTML = `<div class="chestbox">${sprite('chest')}</div>
        <div class="task">Tippe die Säcke an: zuerst den kleinsten Betrag!</div>
        <div class="bags">${bags.map((b, j) => `<button type="button" class="bag" data-j="${j}"><span>${G.fmt(b.v, b.f)}</span></button>`).join('')}</div>
        <div class="line"><span class="lt">Reihe:</span></div>`;
      ctx.el.onclick = async ev => {
        const btn = ev.target.closest('.bag'); if (!btn || btn.classList.contains('gone')) return;
        const b = bags[+btn.dataset.j];
        if (b.v === sorted[k]) {
          btn.classList.add('gone');
          G.$('.line', ctx.el).insertAdjacentHTML('beforeend', `<span>${G.fmt(b.v, b.f)}</span>`);
          k++; tries = 0; ctx.dots(k + 1); G.play('coin');
          if (k >= nb) {
            ctx.el.onclick = null; ctx.good('Das Schloss springt auf!');
            await G.wait(800);
            G.$('.chestbox', ctx.el).innerHTML = sprite('chestOpen', 'bob');
            G.play('win'); G.confetti(); G.earn(100);
            ctx.say(`Juhuu! Der Schatz von Centopia! Goldmünzen, Edelsteine … und ganz unten ein Brief für dich, ${G.esc(G.state.name || 'Abenteurer')}!`);
            await G.wait(2600);
            ctx.finish();
          }
        } else {
          tries++;
          btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
          ctx.miss('Noch nicht! Es gibt einen kleineren Sack.');
          if (tries >= 2) { tries = 0; await ctx.bad(sorted[k], `Der kleinste Betrag, der noch übrig ist: ${G.eur(sorted[k])}. Vergleiche alles in Cent!`); }
        }
      };
    };
  }
});
}
