// 共通: 質問の選択肢（現行2フォームから）・紙吹雪・締めの画面。送信/保存はしない（モック）
window.Q = (() => {
const D = {
  areas: [['Akihabara', 'The heart of anime culture'], ['Nakano', 'Hidden gems of subculture'], ['Ikebukuro', 'Anime paradise, girl-otaku central'], ['Shibuya', 'Trendy and vibrant'], ['Somewhere else', "Tell me and I'll check"]],
  titles: ['One Piece', 'Jujutsu Kaisen', 'Demon Slayer', 'Pokémon', 'Dragon Ball', 'Naruto', 'Chainsaw Man', 'Frieren', 'Spy×Family', 'Evangelion', 'Gundam', 'Sailor Moon', 'Studio Ghibli', 'Zelda', 'Final Fantasy', 'Hololive'],
  things: ['Figure shops', 'Retro games', 'Arcades', 'Maid café', 'Anime apparel', 'Anime pilgrimage spots', 'Gacha machines', 'Street food & sweets', 'Animal café', 'Kawaii plushies', 'Temples & shrines', 'Used manga (Book-Off)'],
  love: ['Ramen', 'Sushi', 'Yakitori', 'Okonomiyaki', 'Japanese curry', 'Parfaits & sweets', 'Street snacks', 'Izakaya'],
  avoid: ['Vegetarian', 'Vegan', 'Halal', 'No pork', 'No raw fish', 'No seafood', 'Gluten-free', 'Allergies'],
  pace: ['Easy stroll', 'Relaxed', 'Balanced', 'Active', 'Full power'],
  ages: ['Under 10', '10s', '20s', '30s', '40s', '50s', '60+'],
  help: ['Restaurant picks', 'Souvenir hunting', 'Getting around', 'Nightlife', 'Survival Japanese', 'Day trips', 'Bullet train'],
  contact: ['WhatsApp', 'Instagram', 'Email', 'LINE', 'Facebook', 'Other'],
};
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const VERB = { 'Figure shops': 'Figure shop crawl', 'Retro games': 'Retro game hunt', 'Arcades': 'Arcade battle', 'Maid café': 'Maid café break', 'Anime apparel': 'Anime fashion stop', 'Anime pilgrimage spots': 'Anime pilgrimage', 'Gacha machines': 'Gacha alley', 'Street food & sweets': 'Snack walk', 'Animal café': 'Animal café break', 'Kawaii plushies': 'Plushie hunt', 'Temples & shrines': 'Shrine visit', 'Used manga (Book-Off)': 'Used manga dig' };

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), dpr = devicePixelRatio || 1;
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99';
  document.body.append(c); c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.scale(dpr, dpr);
  const col = ['#F2A091', '#33272B', '#F6D5BD', '#C8762A', '#B4432F'];
  const P = Array.from({ length: 160 }, (_, i) => ({ x: innerWidth / 2, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 4, r: Math.random() * 6, s: 5 + Math.random() * 6, c: col[i % 5], w: Math.random() * .3 }));
  const t0 = performance.now();
  (function f(t) {
    x.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of P) { p.vy += .38; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.w; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }
    t - t0 < 3200 ? requestAnimationFrame(f) : c.remove();
  })(t0);
}

// 締め: 「あなた専用のツアーを組みます」
function finale(root, a) {
  const name = (a.name || '').split(/[,&]| and /)[0].trim() || 'friend';
  const things = a.things?.length ? a.things : ['Figure shops', 'Retro games'];
  const area = (a.areas?.[0] && a.areas[0] !== 'Somewhere else') ? a.areas[0] : 'Akihabara';
  const lunch = a.love?.[0] || 'a local favorite';
  const stops = [[`Meet up in ${area}`, 'I find you at the station exit']];
  things.slice(0, 2).forEach(t => stops.push([VERB[t] || t, a.titles?.length ? `Eyes open for ${a.titles[0]} goods` : 'Picked from your answers']));
  stops.splice(2, 0, [`Lunch: ${lunch}`, a.avoid?.length ? `Checked for: ${a.avoid.join(', ')}` : 'A place locals actually go']);
  if (things[2]) stops.push([VERB[things[2]] || things[2], 'If we have energy left']);
  stops.push(['Wrap-up & tips for the rest of your trip', a.end ? `Done by ${a.end}` : 'No rush']);
  const tags = [D.pace[(a.pace || 3) - 1] + ' pace', (a.size || 1) + (a.size == 1 ? ' guest' : ' guests'), a.access ? 'Step-free route' : null].filter(Boolean);
  const lines = [['your favorites', (a.titles || []).slice(0, 2).join(', ') || 'noted'], ['places & things', `${(a.things || []).length} picked`], ['food', (a.avoid || []).length ? 'diet checked' : 'all good'], ['pace', D.pace[(a.pace || 3) - 1]]];
  root.innerHTML = `<section class="fin" aria-live="polite"><p class="fin-k">ALL DONE</p><h1>Thanks, ${esc(name)}!<br>Now it's my turn.</h1>
<ul class="build">${lines.map(([k, v], i) => `<li style="--d:${.3 + i * .45}s"><i></i><span>Reading <b>${esc(k)}</b> — ${esc(v)}</span></li>`).join('')}</ul>
<article class="plan" style="--d:2.4s"><div class="plan-h"><h2>Your tour, first sketch</h2><span>DRAFT</span></div>
<div class="tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>
<ol class="route">${stops.map(([b, s], i) => `<li style="--d:${2.8 + i * .22}s"><em>${i + 1}</em><div><b>${esc(b)}</b><small>${esc(s)}</small></div></li>`).join('')}</ol></article>
<p class="fin-note" style="--d:${3.2 + stops.length * .22}s">I'll build your full itinerary by hand and send it within 24 hours${a.contact ? ' on ' + esc(a.contact) : ''}.</p>
<p class="fin-sign" style="--d:${3.4 + stops.length * .22}s">— Yuuki, your guide</p>
<button class="btn ghost" onclick="location.reload()">Start over (demo)</button></section>`;
}
return { D, esc, confetti, finale };
})();
