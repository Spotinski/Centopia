/* Station 5 (Oma Tildas Laden: Einkaufen und Rückgeld) und Station 6 (Echohöhle: Zahlenschloss) */
'use strict';
{
G.css(`.shelf{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;align-items:flex-end;padding:14px;border-radius:16px;background:linear-gradient(transparent 82%,#9a6634 82%,#7d5129)}
.good{display:grid;justify-items:center;gap:4px;min-width:120px}
.good .pic{font-size:48px;line-height:1}
.good .nm{font-weight:800}
.good .pr{background:#fffdf4;border:2px solid var(--edge);border-radius:8px;padding:2px 10px;font:600 21px var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}
.paywith{display:flex;align-items:center;gap:10px;justify-content:center;font-weight:800}
.cave{display:grid;justify-items:center;gap:14px;padding:18px 12px;border-radius:18px;background:radial-gradient(ellipse at 50% 30%,#5b5060,#2c2530 70%);color:#fff}
.door{position:relative;display:grid;justify-items:center;gap:12px;padding:16px 18px;border-radius:16px 16px 6px 6px;background:repeating-linear-gradient(90deg,#8d8496 0 40px,#7f7688 40px 80px);border:4px solid #3e3644;box-shadow:inset 0 0 0 4px rgba(255,255,255,.12)}
.door.open{animation:doorUp .8s forwards}
@keyframes doorUp{to{transform:translateY(-30px);opacity:0}}
.lockq{font:600 clamp(19px,3.4vw,25px) var(--display);text-align:center;text-wrap:balance}
.lockq b{color:#ffe08a}
.dials{display:flex;align-items:center;gap:6px;background:#3e3644;padding:10px;border-radius:14px}
.dial{display:grid;justify-items:center;gap:4px}
.dial button{width:52px;height:38px;border:0;border-radius:10px;background:#e9b72e;color:#3e2a05;font-size:18px;font-weight:800}
.dial span{width:52px;height:60px;border-radius:10px;background:#fffdf4;color:var(--ink);display:grid;place-items:center;font:700 36px var(--display)}
.dials .sep{font:700 40px var(--display);color:#fff;align-self:center}
.dials .unit{font:700 26px var(--display);color:#ffe08a;padding-left:4px;align-self:center}
.gems{display:flex;gap:8px;min-height:30px}
.gems i{width:22px;height:28px;clip-path:polygon(50% 0,100% 35%,80% 100%,20% 100%,0 35%);background:#5a5263}
.gems i.on{background:linear-gradient(135deg,#9ff,#3fa4c7 60%,#1d5c8a)}
@media (max-width:420px){.dial button{width:44px}.dial span{width:44px;height:54px;font-size:30px}}`);

/* ---------- 5  Oma Tildas Laden: Vorräte kaufen ---------- */
/* Bild, Name, Artikel (wer?), Artikel (wen?), Mehrzahl */
const GOODS = [['🪢', 'Seil', 'das', 'das', 0], ['🏮', 'Laterne', 'die', 'die', 0], ['🍞', 'Brot', 'das', 'das', 0], ['🧭', 'Kompass', 'der', 'den', 0], ['🔭', 'Fernrohr', 'das', 'das', 0], ['🍌', 'Bananen', 'die', 'die', 1], ['🕯️', 'Kerze', 'die', 'die', 0], ['⛏️', 'Spitzhacke', 'die', 'die', 0], ['🧀', 'Käse', 'der', 'den', 0], ['🍎', 'Äpfel', 'die', 'die', 1]];
G.station({
  id: 'laden', title: 'Oma Tildas Laden', who: 'turtle', pos: [86, 70],
  place: 'Station 5 · Einkaufen',
  intro: () => `Hallo, mein Schatz! Ich bin Oma Tilda. Für die Schatzsuche brauchst du Vorräte. Meine Preisschilder sind etwas altmodisch: manche in Cent, manche in Euro. Rechne gut nach!`,
  n: 5,
  run(ctx) {
    const L = ctx.L;
    let i = 0;
    const kinds = ['conv', 'sum', 'change', G.pick(['sum', 'change']), 'change'];
    const price = max => L === 1 ? G.rnd(2, max / 10) * 10 : G.amount({ min: 15, max });
    const next = () => {
      if (i >= this.n) return ctx.finish();
      const k = kinds[i], goods = G.shuffle(GOODS);
      let unit = Math.random() < .5 ? 'ct' : 'eur', ans, q, shown, pay = 0, calc;
      if (k === 'conv') {
        const v = price(L === 3 ? 1500 : 900), f = Math.random() < .5 ? 'eur' : 'ct';
        unit = f === 'eur' ? 'ct' : 'eur'; ans = v;
        shown = [[goods[0], G.fmt(v, f)]];
        q = `Wie viel ${goods[0][4] ? 'kosten' : 'kostet'} ${goods[0][2]} ${goods[0][1]} in ${unit === 'ct' ? 'Cent' : 'Euro'}?`;
        calc = '';
      } else if (k === 'sum') {
        const cap = L === 3 ? 1800 : 900;
        const a = price(cap / 2), b = price(cap / 2);
        ans = a + b;
        shown = [[goods[0], G.cts(a)], [goods[1], G.eur(b)]];
        q = `Du kaufst ${goods[0][3]} ${goods[0][1]} und ${goods[1][3]} ${goods[1][1]}. Wie viel kostet beides zusammen? Antworte in ${unit === 'ct' ? 'Cent' : 'Euro'}.`;
        calc = `${G.cts(a)} + ${G.cts(b)} = ${G.cts(ans)}`;
      } else {
        pay = L === 1 ? G.pick([500, 1000]) : L === 2 ? G.pick([500, 1000]) : G.pick([1000, 2000]);
        const v = price(pay - 10);
        ans = pay - v;
        const f = Math.random() < .5 ? 'eur' : 'ct';
        shown = [[goods[0], G.fmt(v, f)]];
        q = `Du bezahlst ${goods[0][3]} ${goods[0][1]} mit einem ${pay / 100}-Euro-Schein. Wie viel Rückgeld bekommst du? Antworte in ${unit === 'ct' ? 'Cent' : 'Euro'}.`;
        calc = `${G.cts(pay)} − ${G.cts(v)} = ${G.cts(ans)}`;
      }
      ctx.say(q);
      ctx.el.innerHTML = `<div class="shelf">${shown.map(([[pic, nm], pr]) => `<div class="good"><span class="pic" aria-hidden="true">${pic}</span><span class="nm">${nm}</span><span class="pr">${pr}</span></div>`).join('')}</div>
        ${pay ? `<div class="paywith">Du gibst: ${G.money(pay)}</div>` : ''}
        <div class="task">${q}</div><div class="kp-slot"></div>`;
      const kp = G.keypad(unit, async val => {
        let got, short = false;
        if (unit === 'ct') got = +val.replace(',', '');
        else { const p = G.parseEur(val); got = p ? p.ct : -1; short = p && p.short; }
        if (got === ans) {
          document.removeEventListener('keydown', kp.keyHandler);
          ctx.good(short ? `Richtig! Schreib aber immer zwei Ziffern nach dem Komma: ${G.eur(ans)}` : null);
          i++; ctx.dots(i); await G.wait(short ? 1700 : 900); next();
        } else {
          kp.clear();
          await ctx.bad(ans, `${calc ? `So geht es: ${calc}.<br>` : ''}In ${unit === 'ct' ? 'Cent' : 'Euro'} ist die Antwort <b>${unit === 'ct' ? G.cts(ans) : G.eur(ans)}</b>.`);
        }
      });
      G.$('.kp-slot', ctx.el).appendChild(kp);
    };
    next();
  }
});

/* ---------- 6  Echohöhle: Zahlenschlösser einstellen ---------- */
G.station({
  id: 'hoehle', title: 'Die Echohöhle', who: 'bat', pos: [62, 76],
  place: 'Station 6 · Zahlenschloss',
  intro: () => `Psst! Ich bin Flatter, die Fledermaus. In meiner Höhle sind fünf Steintüren mit Zahlenschlössern. Lies genau, ob das Schloss <b>Cent</b> oder <b>Euro</b> haben will, und dreh die Rädchen auf die richtige Zahl! (Echo: … Zahl … Zahl …)`,
  n: 5,
  run(ctx) {
    const L = ctx.L, eDig = L === 3 ? 2 : 1, cDig = L === 3 ? 4 : 3;
    let i = 0;
    const next = () => {
      if (i >= this.n) return ctx.finish();
      const v = G.amount({ min: 5, max: L === 3 ? 1999 : 999 });
      const toCt = i % 2 === 0 ? Math.random() < .7 : Math.random() < .3;
      const from = toCt ? (v >= 100 && v % 100 && L > 1 && Math.random() < .35 ? G.mix(v) : G.eur(v)) : G.cts(v);
      const nd = toCt ? cDig : eDig + 2;
      const d = Array(nd).fill(0);
      ctx.say(toCt ? `Dieses Schloss will <b>Cent</b>. Stell <span class="amount">${from}</span> in Cent ein!` : `Dieses Schloss will <b>Euro</b>. Stell <span class="amount">${from}</span> in Euro ein!`);
      const dial = k => `<div class="dial"><button type="button" data-k="${k}" data-d="1" aria-label="Rädchen ${k + 1} hoch">▲</button><span data-s="${k}">0</span><button type="button" data-k="${k}" data-d="-1" aria-label="Rädchen ${k + 1} runter">▼</button></div>`;
      const dials = toCt
        ? d.map((_, k) => dial(k)).join('') + '<span class="unit">ct</span>'
        : d.slice(0, eDig).map((_, k) => dial(k)).join('') + '<span class="sep">,</span>' + dial(eDig) + dial(eDig + 1) + '<span class="unit">€</span>';
      ctx.el.innerHTML = `<div class="cave"><div class="gems">${Array.from({ length: this.n }, (_, k) => `<i class="${k < i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="door"><div class="lockq">Das Schloss will <b>${toCt ? 'Cent' : 'Euro'}</b>: <span class="amount" style="color:var(--ink)">${from}</span></div>
        <div class="dials">${dials}</div><button type="button" class="btn green" data-open="1">Tür öffnen</button></div></div>`;
      const val = () => {
        const n = +d.join('');
        return toCt ? n : Math.floor(n / 100) * 100 + n % 100;
      };
      ctx.el.onclick = async ev => {
        const b = ev.target.closest('button'); if (!b) return;
        if (b.dataset.k) {
          const k = +b.dataset.k; d[k] = (d[k] + +b.dataset.d + 10) % 10;
          G.$(`[data-s="${k}"]`, ctx.el).textContent = d[k]; G.play('click');
        } else if (b.dataset.open) {
          if (val() === v) {
            ctx.el.onclick = null;
            G.$('.door', ctx.el).classList.add('open');
            G.$$('.gems i', ctx.el)[i].classList.add('on');
            ctx.good('Die Tür geht auf! Ein Kristall!');
            i++; ctx.dots(i); await G.wait(1200); next();
          } else {
            await ctx.bad(v, toCt ? `${from} in Cent sind <b>${G.cts(v)}</b>.` : `${from} in Euro sind <b>${G.eur(v)}</b>.`);
          }
        }
      };
    };
    next();
  }
});
}
