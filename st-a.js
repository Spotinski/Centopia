/* Station 1 (Hafen: Münzen legen) und Station 2 (Markt: Preisschilder zuordnen) */
'use strict';
{
G.css(`.pay-row{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.tags{display:grid;grid-template-columns:1fr 1fr;gap:14px 18px}
.tags h3{font-size:18px;text-align:center;color:var(--ink2)}
.tag-col{display:grid;gap:10px;align-content:start}
.ptag{position:relative;min-height:56px;border:3px solid var(--edge);border-radius:10px 26px 26px 10px;background:#fffdf4;font:600 clamp(19px,3.4vw,24px) var(--display);font-variant-numeric:tabular-nums;padding:6px 14px 6px 32px;text-align:left;box-shadow:0 4px 0 var(--edge);white-space:nowrap}
.ptag::before{content:"";position:absolute;left:11px;top:50%;width:11px;height:11px;margin-top:-6px;border-radius:50%;background:var(--paper2);border:2px solid var(--edge)}
.ptag.sel{border-color:var(--coral);background:#ffe9e2;transform:translateY(-2px)}
.ptag.ok{border-color:var(--ok);background:#dcf3e2;box-shadow:0 4px 0 var(--ok);cursor:default}
.ptag.ok::after{content:"✓";position:absolute;right:14px;color:var(--ok)}
@media (max-width:480px){.tags{gap:10px}.ptag{padding-left:26px;font-size:18px}.ptag::before{left:8px}}`);

/* ---------- 1  Hafen Kupferbucht: Betrag mit Münzen legen ---------- */
G.station({
  id: 'hafen', title: 'Hafen Kupferbucht', who: 'gull', pos: [14, 72],
  place: 'Station 1 · Münzen legen',
  intro: () => `Willkommen im Hafen! Ich bin Hafenmeisterin Mia. Bevor du lossegeln kannst, musst du ein paar Dinge bezahlen. Aber nur <b>genau passend</b>, ich habe kein Wechselgeld!`,
  n: 5,
  run(ctx) {
    const L = ctx.L;
    const things = G.shuffle(['das Hafengeld', 'ein Fass Trinkwasser', 'ein neues Seil', 'eine Laterne', 'die Seekarte von Centopia', 'eine Kiste Zwieback', 'einen Kompass']);
    const pal = [1, 2, 5, 10, 20, 50, 100, 200].concat(L >= 2 ? [500] : [], L === 3 ? [1000] : []);
    const minCoins = v => { let n = 0; for (const c of [...pal].reverse()) { n += Math.floor(v / c); v %= c; } return n; };
    let i = 0;
    const next = () => {
      if (i >= this.n) return ctx.finish();
      const v = G.amount({ min: 20, max: [300, 700, 1500][L - 1] });
      const form = L === 1 ? 'eur' : G.pick(['eur', 'eur', 'ct', 'mix']);
      const showForm = L === 1 ? 'both' : form === 'ct' ? 'eur' : 'ct';
      let laid = [];
      ctx.say(`Für <b>${things[i]}</b> brauche ich <span class="amount">${G.fmt(v, form)}</span>. Leg das Geld genau passend hin!`);
      ctx.el.innerHTML = `<div class="task">${G.cap(things[i])}: <span class="amount">${G.fmt(v, form)}</span></div>
        <div class="palette">${pal.map(c => `<button type="button" data-c="${c}" aria-label="${G.mix(c)} hinlegen">${G.money(c)}</button>`).join('')}</div>
        <div class="tray" aria-label="Gelegtes Geld"></div>
        <div class="sum"></div>
        <div class="pay-row"><button class="btn alt" type="button" data-act="clear">Alles zurück</button><button class="btn green" type="button" data-act="pay">Bezahlen</button></div>
        <p class="muted center" style="margin:0;text-align:center">Tippe auf eine Münze im Feld, um sie wieder wegzunehmen.</p>`;
      const tray = G.$('.tray', ctx.el), sum = G.$('.sum', ctx.el);
      const draw = () => {
        const s = laid.reduce((a, b) => a + b, 0);
        tray.innerHTML = laid.length ? laid.map((c, k) => `<button type="button" data-k="${k}" aria-label="${G.mix(c)} wegnehmen">${G.money(c)}</button>`).join('') : '<span class="tray-empty">Hier hinlegen …</span>';
        sum.innerHTML = 'Gelegt: ' + (showForm === 'both' ? `${G.eur(s)} = ${G.cts(s)}` : G.fmt(s, showForm));
      };
      ctx.el.onclick = async ev => {
        const b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.c && laid.length < 40) { laid.push(+b.dataset.c); laid.sort((a, z) => z - a); G.play('coin'); draw(); }
        else if (b.dataset.k) { laid.splice(+b.dataset.k, 1); G.play('click'); draw(); }
        else if (b.dataset.act === 'clear') { laid = []; draw(); }
        else if (b.dataset.act === 'pay') {
          const s = laid.reduce((a, z) => a + z, 0);
          if (s === v) {
            const best = laid.length === minCoins(v);
            ctx.good(best ? 'Passt! Und mit den wenigsten Münzen!' : null, best ? 5 : 0);
            i++; ctx.dots(i); await G.wait(900); next();
          } else {
            const diff = Math.abs(v - s);
            await ctx.bad(v, `Du hast ${G.eur(s)} gelegt. Das sind ${G.cts(diff)} ${s < v ? 'zu wenig' : 'zu viel'}.`);
          }
        }
      };
      draw();
    };
    next();
  }
});

/* ---------- 2  Markt von Bananien: Preisschilder-Paare ---------- */
G.station({
  id: 'markt', title: 'Markt von Bananien', who: 'monkey', pos: [33, 44],
  place: 'Station 2 · Preisschilder zuordnen',
  intro: () => `Ich bin Bruno, der Obsthändler! Ein Windstoß hat meine Preisschilder durcheinandergewirbelt. Links stehen die Preise in Cent, rechts in Euro. Finde immer die zwei Schilder, die <b>gleich viel</b> wert sind!`,
  n: 6,
  run(ctx) {
    const L = ctx.L, n = L === 1 ? 5 : 6, vals = [];
    while (vals.length < n) {
      const v = G.amount({ min: 5, max: [500, 1000, 2000][L - 1] });
      if (vals.includes(v)) continue;
      vals.push(v);
      const tw = G.wrongs(v, 1)[0];
      if (vals.length < n && tw && tw <= [500, 1000, 2000][L - 1] && !vals.includes(tw)) vals.push(tw);
    }
    this.n = n; ctx.dots(0);
    const leftForm = v => (L === 3 && v >= 100 && Math.random() < .4) ? 'mix' : 'ct';
    ctx.el.innerHTML = `<div class="tags">
      <div class="tag-col"><h3>Cent-Schilder</h3>${G.shuffle(vals).map(v => `<button type="button" class="ptag" data-side="l" data-v="${v}">${G.fmt(v, leftForm(v))}</button>`).join('')}</div>
      <div class="tag-col"><h3>Euro-Schilder</h3>${G.shuffle(vals).map(v => `<button type="button" class="ptag" data-side="r" data-v="${v}">${G.eur(v)}</button>`).join('')}</div></div>`;
    let sel = null, found = 0;
    ctx.el.onclick = async ev => {
      const b = ev.target.closest('.ptag'); if (!b || b.classList.contains('ok')) return;
      G.play('click');
      if (!sel || sel.dataset.side === b.dataset.side) {
        if (sel) sel.classList.remove('sel');
        sel = b; b.classList.add('sel'); return;
      }
      const a = sel; sel = null; a.classList.remove('sel');
      if (a.dataset.v === b.dataset.v) {
        a.classList.add('ok'); b.classList.add('ok'); found++;
        ctx.good(); ctx.dots(found);
        if (found === n) { await G.wait(900); ctx.finish(); }
      } else {
        [a, b].forEach(x => { x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake'); });
        const l = a.dataset.side === 'l' ? a : b, r = l === a ? b : a;
        ctx.miss(`${l.textContent} ist nicht ${r.textContent}`);
        if (ctx.misses() % 3 === 0) await ctx.bad(+r.dataset.v, `Kleiner Tipp für das Schild ${r.textContent}:`);
      }
    };
  }
});
G.cap = s => s.charAt(0).toUpperCase() + s.slice(1);
}
