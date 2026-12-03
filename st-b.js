/* Station 3 (Trollbrücke: Rätselfragen) und Station 4 (Krokodilfluss: Steine-Sprung) */
'use strict';
{
G.css(`.gorge{display:grid;grid-template-columns:56px 1fr 56px;align-items:end;height:96px;border-radius:16px;background:linear-gradient(#bfe6f0,#9fd2e2 60%,#2a6f86 61%,#1d5468)}
.cliff{height:78px;background:linear-gradient(#6fae55 0 14px,#8a6239 14px);border-radius:10px 10px 0 0}
.cliff.r{border-radius:10px 10px 0 0}
.planks{display:flex;gap:3px;align-self:start;margin-top:18px;height:18px;border-top:3px solid #6b4a2b;padding-inline:2px}
.planks i{flex:1;height:16px;border-radius:0 0 4px 4px;background:transparent;border:2px dashed rgba(107,74,43,.45);border-top:0}
.planks i.on{background:linear-gradient(#b07a46,#8a5a2e);border:0;animation:drop .3s}
.sign{justify-self:center;background:linear-gradient(#c08a52,#9a6634);color:#fff;border-radius:12px;padding:8px 18px;font:600 clamp(19px,3.4vw,25px) var(--display);box-shadow:0 5px 0 #6b4a2b;text-align:center;text-wrap:balance}
.sign b{color:#ffe08a;white-space:nowrap}
.river{position:relative;border-radius:18px;padding:10px;display:grid;gap:10px;background:repeating-linear-gradient(170deg,#3aa0c2 0 18px,#3394b6 18px 36px)}
.bank{min-height:38px;border-radius:10px;background:var(--sand);display:flex;align-items:center;justify-content:center;gap:8px;font-weight:800;color:#6b4a2b}
.bank .sprite{width:38px}
.srow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.stone{position:relative;min-height:62px;border-radius:48% 52% 46% 54%/58% 55% 45% 42%;border:3px solid #5f5a4f;background:radial-gradient(circle at 40% 30%,#ece7da,#aaa392 70%);font:600 clamp(16px,3vw,22px) var(--display);font-variant-numeric:tabular-nums;box-shadow:0 5px 0 rgba(0,0,0,.28);white-space:nowrap;padding:4px}
.stone[disabled]{cursor:default;filter:saturate(.6) brightness(.92)}
.srow.active .stone{border-color:var(--gold)}
.srow.active .stone:hover{transform:translateY(-3px)}
.stone.on{background:radial-gradient(circle at 40% 30%,#fff6c9,#e9c45a 70%);border-color:#a8770e}
.stone.sunk{opacity:.2;transform:scale(.8);transition:all .4s}
.stone .sprite{position:absolute;width:46px;left:50%;top:-30px;transform:translateX(-50%)}
.croc{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}
.croc .sprite{width:min(70%,90px);animation:pop .3s}`);

/* ---------- 3  Trollbrücke: Rätselfragen, jede richtige Antwort legt ein Brett ---------- */
G.station({
  id: 'bruecke', title: 'Die Trollbrücke', who: 'troll', pos: [52, 24],
  place: 'Station 3 · Rätselfragen',
  intro: () => `Hrrmpf! Ich bin Troll Knorz. Meine Brücke hat keine Bretter mehr. Für jede richtige Antwort lege ich ein Brett hin. Erst wenn die Brücke fertig ist, darfst du rüber!`,
  n: 6,
  run(ctx) {
    const L = ctx.L, n = this.n = L === 1 ? 5 : 6;
    let done = 0;
    ctx.dots(0);
    const ask = () => {
      const v = G.amount({ min: 5 });
      const types = ['e2c', 'c2e', 'tf', 'cmp'].concat(v >= 100 && v % 100 ? ['m2c'] : [], L > 1 ? ['e2c', 'c2e'] : []);
      const t = G.pick(types);
      let q, opts, right;
      if (t === 'e2c' || t === 'm2c') {
        q = t === 'e2c' ? `Wie viel Cent sind <span class="amount">${G.eur(v)}</span>?` : `<span class="amount">${G.mix(v)}</span>: Wie viel Cent sind das zusammen?`;
        right = G.cts(v); opts = [v, ...G.wrongs(v, 2)].map(G.cts);
      } else if (t === 'c2e') {
        q = `Wie schreibt man <span class="amount">${G.cts(v)}</span> in Euro?`;
        right = G.eur(v); opts = [v, ...G.wrongs(v, 2)].map(G.eur);
      } else if (t === 'tf') {
        const w = Math.random() < .5 ? v : G.wrongs(v, 1)[0];
        q = `Stimmt das? <span class="amount">${G.cts(w)} = ${G.eur(v)}</span>`;
        right = w === v ? 'Ja, stimmt' : 'Nein, falsch'; opts = ['Ja, stimmt', 'Nein, falsch'];
      } else {
        const w = Math.random() < .2 ? v : G.wrongs(v, 1)[0];
        q = `Was ist mehr Geld?`;
        const a = G.eur(v), b = G.cts(w);
        right = v === w ? 'Gleich viel' : v > w ? a : b;
        opts = [a, b, 'Gleich viel'];
      }
      const list = t === 'tf' || t === 'cmp' ? opts : G.shuffle(opts);
      ctx.el.innerHTML = `<div class="gorge"><div class="cliff"></div><div class="planks">${Array.from({ length: n }, (_, k) => `<i class="${k < done ? 'on' : ''}"></i>`).join('')}</div><div class="cliff r"></div></div>
        <div class="task">${q}</div><div class="opts">${list.map(o => `<button type="button" class="opt">${o}</button>`).join('')}</div>`;
      ctx.say(G.pick(['Hrrm, beantworte mir das:', 'Nächste Frage, kleiner Abenteurer!', 'Jetzt wird es kniffliger, hehe!', 'Na, weißt du das auch?']) + ' ' + q);
      ctx.el.onclick = async ev => {
        const b = ev.target.closest('.opt'); if (!b) return;
        ctx.el.onclick = null;
        if (b.textContent === right) {
          b.classList.add('right'); done++; ctx.good(); ctx.dots(done);
          G.$$('.planks i', ctx.el)[done - 1].classList.add('on');
          await G.wait(1000);
          if (done >= n) return ctx.finish();
        } else {
          b.classList.add('wrong');
          const lead = t === 'cmp' ? `Vergleiche in Cent: ${G.eur(v)} = ${G.cts(v)}.` : t === 'tf' ? `${G.eur(v)} sind ${G.cts(v)}.` : `Richtig wäre ${right}.`;
          await ctx.bad(v, lead);
        }
        ask();
      };
    };
    ask();
  }
});

/* ---------- 4  Krokodilfluss: nur auf Steine mit dem richtigen Wert springen ---------- */
G.station({
  id: 'fluss', title: 'Der Krokodilfluss', who: 'croc', pos: [70, 46],
  place: 'Station 4 · Steine-Sprung',
  intro: () => `Ich bin Kasimir, das Krokodil. Über meinen Fluss kommst du nur, wenn du auf die <b>richtigen Steine</b> springst. Auf dem Schild steht, wie viel jeder richtige Stein wert ist. Die anderen Steine wackeln … und dann schnapp ich zu! Keine Sorge, ich kitzle nur.`,
  n: 8,
  run(ctx) {
    const L = ctx.L, rows = L === 3 ? 5 : 4;
    this.n = rows * 2;
    let crossing = 0, step = 0;
    ctx.dots(0);
    const start = () => {
      const t = G.amount({ min: 20, max: [500, 1000, 2000][L - 1] });
      const signForm = L === 1 ? 'eur' : G.pick(['eur', 'ct']);
      const altForms = signForm === 'eur' ? ['ct', 'ct', 'mix'] : ['eur', 'eur', 'mix'];
      const grid = Array.from({ length: rows }, () => {
        const right = { v: t, f: G.pick(t >= 100 && t % 100 ? altForms : altForms.filter(f => f !== 'mix')) };
        const wrong = G.wrongs(t, 2).map(v => ({ v, f: G.pick(['eur', 'ct', 'mix']) }));
        return G.shuffle([right, ...wrong]);
      });
      let row = rows - 1, tries = 0;
      ctx.say(`Spring nur auf Steine, die genau <span class="amount">${G.fmt(t, signForm)}</span> wert sind!`);
      ctx.el.innerHTML = `<div class="sign">Nur Steine mit dem Wert <b>${G.fmt(t, signForm)}</b></div>
        <div class="river"><div class="bank">Anderes Ufer</div>
        ${grid.map((r, ri) => `<div class="srow" data-r="${ri}">${r.map(s => `<button type="button" class="stone" data-v="${s.v}">${G.fmt(s.v, s.f)}</button>`).join('')}</div>`).join('')}
        <div class="bank here">${sprite('kiko')}Hier stehst du</div></div>`;
      const mark = () => G.$$('.srow', ctx.el).forEach(r => {
        const act = +r.dataset.r === row;
        r.classList.toggle('active', act);
        G.$$('.stone', r).forEach(s => { if (!s.classList.contains('on')) s.disabled = !act; });
      });
      mark();
      ctx.el.onclick = async ev => {
        const b = ev.target.closest('.stone'); if (!b || b.disabled) return;
        if (+b.dataset.v === t) {
          G.$$('.stone .sprite, .bank .sprite', ctx.el).forEach(s => s.remove());
          b.classList.add('on'); b.insertAdjacentHTML('beforeend', sprite('kiko'));
          b.disabled = true; step++; tries = 0; ctx.dots(step); ctx.good(null, 0); G.play('coin');
          row--; mark();
          if (row < 0) {
            ctx.el.onclick = null;
            G.earn(10); G.toast('Ans Ufer geschafft!');
            await G.wait(1100);
            crossing++;
            if (crossing >= 2) return ctx.finish();
            ctx.say('Oha, da ist noch ein zweiter Flussarm! Pass gut auf, das Schild ist neu.');
            await G.wait(1400); start();
          }
        } else {
          b.classList.add('sunk'); b.disabled = true; G.play('splash'); tries++;
          const c = G.h(`<div class="croc">${sprite('croc')}</div>`); b.parentElement.style.position = 'relative'; b.parentElement.appendChild(c);
          setTimeout(() => c.remove(), 900);
          ctx.miss(`Platsch! ${b.textContent} ist nicht ${G.fmt(t, signForm)}`);
          if (tries >= 2) { tries = 0; await ctx.bad(t, `So viel ist jeder richtige Stein wert:`); }
        }
      };
    };
    start();
  }
});
}
