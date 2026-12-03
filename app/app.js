// 本番版: v2/walk.js の写し＋エリア写真タイル・ツアー日/出身・既存Googleフォームへの送信（v2のモックは触らない）
// W.run({intro, onShow(i,el,s), onAnswer(k,v,on,s), beforeNext(i, go), onDone(A)})
window.W = (() => {
const {D, esc} = Q, P = new URLSearchParams(location.search), A = {size: 2, pace: 3, date: /^\d{4}-\d\d-\d\d$/.test(P.get('date')) ? P.get('date') : ''};
// エリア写真（Wikimedia Commons・出典は img/credits.json と同じ）
const PH = {Akihabara: ['akihabara', 'ElHeineken', 'CC BY 4.0', 'Akihabara_Night.jpg'], Nakano: ['nakano', 'Kentin', 'CC BY-SA 3.0', 'Nakano_broadway_entrance.JPG'], Ikebukuro: ['ikebukuro', 'mroach', 'CC BY-SA 2.0', 'Ikebukuro_3.jpg'], Shibuya: ['shibuya', 'Benh LIEU SONG', 'CC BY-SA 2.0', 'Tokyo_Shibuya_Scramble_Crossing_2018-10-09.jpg']};
const tile = ([v, s]) => { const p = PH[v]; return `<button class="tile${p ? '' : ' else'}" aria-pressed="${(A.areas || []).includes(v)}" data-v="${v}">${p ? `<img src="img/${p[0]}.jpg" alt="${v}, Tokyo" width="800" height="600" loading="eager">` : '<span class="plus" aria-hidden="true">+</span>'}<span class="tt"><b>${v}</b><small>${s}</small></span><u aria-hidden="true"></u></button>`; };
const chips = (key, list, single) => `<div class="chips" data-k="${key}" ${single ? 'data-single' : ''}>${list.map(v => `<button class="chip" aria-pressed="${[].concat(A[key] || []).includes(v)}" data-v="${esc(v)}">${esc(v)}</button>`).join('')}</div>`;
const S = [
 {id: 'who', k: 'ABOUT YOU', h: "Who's coming?", hint: 'First names are perfect. I like to remember everyone.', ok: () => A.name && A.home,
  html: () => `<input class="field" data-in="name" placeholder="e.g. Maria, Leo" value="${esc(A.name || '')}" autocomplete="off" aria-label="Names"><p class="lbl">Where are you from?</p><input class="field" data-in="home" placeholder="e.g. Lyon, France" value="${esc(A.home || '')}" autocomplete="off" aria-label="Hometown"><p class="lbl">How many of you?</p><div class="stepper"><button data-st="-1" aria-label="fewer">−</button><output id="sz">${A.size}</output><button data-st="1" aria-label="more">+</button></div>`},
 {id: 'age', k: 'ABOUT YOU', h: 'Youngest in the group?', hint: 'So I can pick places everyone can enjoy.', ok: () => A.age,
  html: () => chips('age', D.ages, 1) + `<p class="lbl">Anyone using a wheelchair or stroller?</p>` + chips('accessQ', ['No', 'Yes'], 1)},
 {id: 'areas', k: 'WHERE', h: 'Which areas sound fun?', hint: 'Pick as many as you like.', ok: () => A.areas?.length,
  html: () => `<div class="tiles" data-k="areas">${D.areas.map(tile).join('')}</div><input class="field other" data-in="areaOther" placeholder="Which area? e.g. Shimokitazawa" value="${esc(A.areaOther || '')}" aria-label="Other area" ${(A.areas || []).includes('Somewhere else') ? '' : 'hidden'}><p class="credit">Photos: ${Object.values(PH).map(p => `<a href="https://commons.wikimedia.org/wiki/File:${p[3]}" target="_blank" rel="noopener">${p[1]}</a> (${p[2]})`).join(', ')} via Wikimedia Commons</p>`},
 {id: 'titles', k: 'FAVORITES', h: 'Anime, manga or games you love?', hint: 'Tap or type your own. The more the better.', ok: () => A.titles?.length,
  html: () => chips('titles', [...new Set([...D.titles, ...(A.titles || [])])]) + `<p class="lbl">Not here? Add it</p><input class="field" data-add="titles" placeholder="Type a title and press Enter" enterkeyhint="done">`},
 {id: 'chars', k: 'FAVORITES', h: 'Any favorite characters?', hint: "I'll keep an eye out for their goods along the way.", opt: 1,
  html: () => `<textarea class="field" data-in="chars" placeholder="e.g. Gojo, Pikachu, Asuka">${esc(A.chars || '')}</textarea>`},
 {id: 'things', k: 'WHAT TO DO', h: 'What do you want to do?', hint: 'Pick as many as you like.', ok: () => A.things?.length, html: () => chips('things', D.things)},
 {id: 'food', k: 'FOOD', h: 'Hungry for…', hint: 'And anything you can’t eat?', opt: 1,
  html: () => chips('love', D.love) + `<p class="lbl">I can't eat / avoid</p>` + chips('avoid', D.avoid)},
 {id: 'pace', k: 'PACE', h: 'How should the day feel?', hint: "Be honest. I'll plan breaks around it.",
  html: () => `<div class="range"><output class="tip" id="tip"></output><input type="range" min="1" max="5" step="1" value="${A.pace}" data-range aria-label="pace"></div><div class="ends"><span>Easy stroll</span><span>Full power</span></div>`},
 {id: 'merch', k: 'DETAILS', h: "When's your tour?", hint: 'And anything you must buy while we are out.', ok: () => A.date,
  html: () => `<input class="field" type="date" data-in="date" value="${esc(A.date)}" aria-label="Tour date"><p class="lbl">Need to finish by a certain time?</p><input class="field" type="time" data-in="end" value="${esc(A.end || '')}" aria-label="Finish by"><p class="lbl">Anything you must buy?</p><textarea class="field" data-in="merch" placeholder="e.g. Limited Pokémon Center plush">${esc(A.merch || '')}</textarea>`},
 {id: 'contact', k: 'LAST ONE', h: 'Where should I send your plan?', hint: 'And anything else I can help with in Japan.', ok: () => A.contact && A.contactId,
  html: () => chips('contact', D.contact, 1) + `<input class="field" style="margin-top:10px" data-in="contactId" placeholder="Your ID, number or email" value="${esc(A.contactId || '')}"><p class="lbl">Can I help with anything else?</p>` + chips('help', D.help)},
];
const back = '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let i = 0, q, H = {}, app;
function run(hooks) {
  H = hooks; app = document.getElementById('app');
  const intro = H.intro || [["Hi, I'm Yuuki.", 'Your tour starts with what you love. Let’s find out.'], ["Tap, don't type.", 'Most answers are one tap. It takes about 3 minutes.'], ['Then I build it.', 'A tour made only for you, in your inbox within 24 hours.']];
  app.insertAdjacentHTML('beforeend', `<section class="intro" id="intro"><button class="skip" id="skip">Skip</button><div class="slides" id="slides">${intro.map(([h, p, art], n) => `<div class="slide"><div class="art">${art || ''}</div><h1>${h}</h1><p>${p}</p></div>`).join('')}</div><div class="foot"><div class="dots">${intro.map((_, n) => `<i class="${n ? '' : 'on'}"></i>`).join('')}</div><button class="btn" id="go">Next</button></div></section>`);
  const sl = app.querySelector('#slides'), dots = [...app.querySelectorAll('.dots i')], go = app.querySelector('#go'), L = intro.length - 1;
  const page = () => Math.round(sl.scrollLeft / sl.clientWidth);
  sl.addEventListener('scroll', () => { const p = page(); dots.forEach((d, n) => d.classList.toggle('on', n === p)); go.textContent = p === L ? (H.goLabel || "Let's go") : 'Next'; H.onIntro?.(p); });
  go.onclick = () => page() === L ? start() : sl.scrollTo({left: (page() + 1) * sl.clientWidth, behavior: 'smooth'});
  app.querySelector('#skip').onclick = start; H.onIntro?.(0);
}
function start() {
  app.querySelector('#intro').remove();
  app.insertAdjacentHTML('beforeend', `<section class="q" id="q"><div class="bar"><button class="back" id="back" aria-label="Back">${back}</button><div class="seg">${S.map(() => '<i></i>').join('')}</div><span class="count" id="ct"></span></div>${H.top || ''}<div class="stage" id="stage"></div><div class="next"><button class="btn" id="nx">Continue</button><button class="btn ghost" id="sk">Skip this one</button></div></section>`);
  q = app.querySelector('#q');
  q.querySelector('#back').onclick = () => show(i - 1, -1);
  q.querySelector('#nx').onclick = () => next(false);
  q.querySelector('#sk').onclick = () => next(true);
  q.addEventListener('click', onTap); q.addEventListener('input', onIn); q.addEventListener('keydown', onKey);
  H.onStart?.(q); show(0, 1);
}
function next(skipped) { const go = () => i === S.length - 1 ? done() : show(i + 1, 1); H.beforeNext ? H.beforeNext(i, go, skipped) : go(); }
function show(n, dir) {
  if (n < 0 || n >= S.length) return;
  const st = q.querySelector('#stage'), old = st.lastElementChild, s = S[n]; i = n;
  const el = document.createElement('div'); el.className = 'step ' + (dir > 0 ? 'in-r' : 'in-l'); el.dataset.id = s.id;
  el.innerHTML = `<p class="kick">${s.k}</p><h1>${s.h}</h1><p class="hint">${s.hint}</p>${s.html()}`;
  st.append(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('in-r', 'in-l')));
  if (old) { old.classList.add(dir > 0 ? 'out-l' : 'out-r'); setTimeout(() => old.remove(), 500); }
  q.querySelectorAll('.seg i').forEach((x, j) => x.classList.toggle('on', j <= n));
  q.querySelector('#ct').textContent = `${n + 1}/${S.length}`; q.querySelector('#back').disabled = n === 0;
  q.querySelector('#sk').style.visibility = s.opt ? 'visible' : 'hidden';
  q.querySelector('#nx').textContent = n === S.length - 1 ? (H.finishLabel || 'Finish') : 'Continue';
  if (el.querySelector('[data-range]')) tip(); upd(); H.onShow?.(n, el, s, dir);
}
const upd = () => q.querySelector('#nx').disabled = !(S[i].ok ? S[i].ok() : true);
function tip() { const r = q.querySelector('.step:last-child [data-range]'), t = q.querySelector('.step:last-child #tip'); A.pace = +r.value; t.textContent = D.pace[A.pace - 1]; t.style.left = `calc(${(A.pace - 1) / 4 * 100}% + ${(2 - (A.pace - 1)) * 8}px)`; H.onAnswer?.('pace', A.pace, true, S[i]); }
function onTap(e) {
  const b = e.target.closest('[data-v]'), st = e.target.closest('[data-st]');
  if (st) { A.size = Math.max(1, Math.min(10, A.size + +st.dataset.st)); q.querySelector('.step:last-child #sz').textContent = A.size; H.onAnswer?.('size', A.size, true, S[i]); return; }
  if (!b || !b.parentElement.dataset.k) return;
  const g = b.parentElement, k = g.dataset.k, v = b.dataset.v; let on = true;
  if (g.hasAttribute('data-single')) { g.querySelectorAll('[data-v]').forEach(x => x.setAttribute('aria-pressed', x === b)); A[k] = v; if (k === 'accessQ') A.access = v === 'Yes'; }
  else { on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); A[k] = on ? [...(A[k] || []), v] : A[k].filter(x => x !== v); }
  if (k === 'areas' && v === 'Somewhere else') q.querySelector('.step:last-child .other').hidden = !on;
  upd(); H.onAnswer?.(k, v, on, S[i], b);
}
function onIn(e) { const t = e.target; if (t.dataset.in) { A[t.dataset.in] = t.value.trim(); H.onAnswer?.(t.dataset.in, A[t.dataset.in], true, S[i]); } if (t.dataset.range !== undefined) tip(); upd(); }
function onKey(e) {
  const t = e.target; if (e.key !== 'Enter' || !t.dataset.add || !t.value.trim()) return;
  const k = t.dataset.add, v = t.value.trim(); A[k] = [...new Set([...(A[k] || []), v])]; t.value = '';
  t.parentElement.querySelector(`[data-k=${k}]`).insertAdjacentHTML('beforeend', `<button class="chip" aria-pressed="true" data-v="${esc(v)}">${esc(v)}</button>`); upd(); H.onAnswer?.(k, v, true, S[i]);
}
function done() { q.remove(); H.onDone ? H.onDone(A, app) : (Q.confetti(), Q.finale(app, A)); }
return {run, A, S, get i() { return i; }};
})();
