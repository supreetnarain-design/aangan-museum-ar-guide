/* Aangan app: screens, state, narration, edge states and the usability test kit. */
{
const $ = s => document.querySelector(s), phone = $('#phone'), ui = $('#ui'), over = $('#over'), spotsEl = $('#spots'), video = $('#cam');
const byId = id => EXHIBITS.find(e => e.id === id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const hosted = !!window.claude || window.self !== window.top;             // the published page cannot use the camera
const canCam = !hosted && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
const fresh = () => ({ screen: 'welcome', group: { kids: 1, adults: 1, seniors: 1 }, layer: 'all', text: 0, hc: false, calm: matchMedia('(prefers-reduced-motion:reduce)').matches, read: false,
  target: 'seal', ex: null, spot: -1, seen: {}, looked: {}, solved: {}, eyes: 0, prompts: 0, offline: false, camera: false });
let S = fresh(), gl = false, lock = 0, search = 0, timers = [], game = null, stream = null;

/* ---------- small helpers ---------- */
const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
const every = (f, ms) => { const t = setInterval(f, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; };
const say = m => { $('#live').textContent = m; };
const canRead = 'speechSynthesis' in window;
const hush = () => { if (canRead) speechSynthesis.cancel(); };
const read = txt => { if (!canRead) return; hush(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'en-IN'; u.rate = .88; speechSynthesis.speak(u); };
const total = () => S.group.kids + S.group.adults + S.group.seniors;
const kinds = () => [S.group.kids && 'play', S.group.adults && 'story', S.group.seniors && 'easy'].filter(Boolean);
const autoLayer = () => kinds().length > 1 ? 'all' : kinds()[0] || 'all';
const setLook = () => { phone.dataset.text = S.text; phone.classList.toggle('hc', S.hc); phone.classList.toggle('calm', S.calm); if (gl) Scene3D.setCalm(S.calm); };
const person = { // three simple figures, differing by height and posture, not by stereotype props
  kids: '<svg viewBox="0 0 58 66" aria-hidden="true"><circle cx="29" cy="30" r="9" fill="#a86b3c"/><path d="M15 66c0-16 5-24 14-24s14 8 14 24z" fill="#ff9eb0"/></svg>',
  adults: '<svg viewBox="0 0 58 66" aria-hidden="true"><circle cx="29" cy="14" r="10" fill="#a86b3c"/><path d="M12 66c0-26 6-39 17-39s17 13 17 39z" fill="#0f5d69"/></svg>',
  seniors: '<svg viewBox="0 0 58 66" aria-hidden="true"><path d="M8 66V46h42v20" fill="none" stroke="#10272c" stroke-width="5"/><circle cx="29" cy="20" r="10" fill="#a86b3c"/><path d="M19 17a10 10 0 0 1 20 0z" fill="#e9eef0"/><path d="M14 62c0-20 6-29 15-29s15 9 15 29z" fill="#d9a441"/></svg>'
};
const top = (back, title = '') => `<div class="bar"><button data-go="${back}" aria-label="Back">Back</button>${title}<button data-act="settings">Comfort</button></div>`;

/* ---------- screens ---------- */
const screens = {
  welcome: () => `<div class="poster"><h2 tabindex="-1">Aangan</h2><p>One phone. Everyone in the family. The same object.</p></div><div class="space"></div>
    <div class="sheet"><h3>Gallery 4: Made and found in India</h3><p class="mute">Three objects, about 25 minutes, with a seat near each one.</p>
    <button class="main wide" data-go="group">Start with my group</button><div class="row"><button class="ghost" data-act="settings" style="flex:1">Comfort settings</button><button class="ghost tools" data-act="tools" style="flex:1">Test tools</button></div></div>`,

  group: () => `<div class="sheet full">${`<div class="row" style="justify-content:space-between"><button class="ghost" data-go="welcome">Back</button></div>`}
    <h2 tabindex="-1">Who is here today?</h2><p class="mute">This decides which layers come first. Anyone can switch at any time.</p>
    <div>${[['kids', 'Children', 'Things to do and guess'], ['adults', 'Adults', 'The fuller story'], ['seniors', 'Seniors', 'Large, plain, read aloud']].map(([k, n, d]) => `<div class="who">${person[k]}<div><h3>${n}</h3><p class="mute">${d}</p></div>
      <div class="count"><button data-n="${k},-1" aria-label="One fewer: ${n}" ${S.group[k] ? '' : 'disabled'}>−</button><b aria-label="${S.group[k]} ${n}">${S.group[k]}</b><button data-n="${k},1" aria-label="One more: ${n}" ${S.group[k] > 7 ? 'disabled' : ''}>+</button></div></div>`).join('')}</div>
    ${canRead ? opt('read', 'Read everything aloud') : ''}
    <button class="main wide" data-go="plan" ${total() ? '' : 'disabled'}>${total() ? 'Show us the gallery' : 'Add at least one person'}</button></div>`,

  plan: () => `<div class="sheet full"><div class="row" style="justify-content:space-between"><button class="ghost" data-go="group">Back</button><button class="ghost" data-act="settings">Comfort</button></div>
    <h2 tabindex="-1">Where shall we start?</h2>${planSvg()}
    <div>${EXHIBITS.map(e => `<button class="pick ${S.solved[e.id] ? 'done' : ''}" data-find="${e.id}"><span class="no">${e.no}</span><span><b>${e.name}</b>${e.walk}. ${e.seat}.</span><span>${S.solved[e.id] ? 'Done' : 'Go'}</span></button>`).join('')}</div>
    <p class="mute">The whole route is step-free. The pink line shows it.</p>
    <button class="ghost wide" data-go="recap">Finish our visit</button></div>`,

  find: () => { const e = byId(S.target); return `${top('plan')}
    <div class="frame" id="frame"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 16V0H16M84 0H100V16M100 84V100H84M16 100H0V84"/></svg></div><div class="space"></div><div class="turn" id="turn" role="status">Drag to look around</div>
    <div class="sheet"><h3 tabindex="-1">Looking for ${e.no}, ${e.name}</h3><div class="meter"><i id="lock"></i></div>
    <p class="mute">${S.camera ? 'Point your phone at the display case, then place the object.' : 'Drag the picture, or use the turn buttons, until the object sits in the frame.'}</p>
    ${S.camera ? '<button class="main wide" data-act="place">Place it here</button>' : '<div class="row"><button class="ghost" data-turn="-1" style="flex:1">Turn left</button><button class="ghost" data-turn="1" style="flex:1">Turn right</button></div>'}
    <button class="ghost wide" data-act="number">Type the label number</button>
    ${canCam ? `<button class="ghost wide" data-act="camera">${S.camera ? 'Use the drawn gallery' : 'Use my camera'}</button>` : ''}</div>`; },

  object: () => { const e = byId(S.ex), s = e.spots[S.spot], ls = ['all', 'play', 'story', 'easy'];
    const body = !s ? `<p class="big">${e.size}.</p><p>${e.sub}. Turn it with a finger, then choose something to look at.</p>`
      : S.layer === 'all' ? `<h3>${s.t}</h3>` + kinds().map(k => `<div class="lay"><b>${LAYERS[k].name}</b><p>${s[k]}</p></div>`).join('')
      : `<h3>${s.t}</h3><p class="${S.layer === 'story' ? '' : 'big'}">${s[S.layer]}</p>`;
    return `${top('plan')}<div class="space"></div>${gl ? `<label class="slide"><b>${e.reveal.label}</b><input type="range" id="reveal" min="0" max="100" value="${Math.round(Scene3D.revealAt(e.id) * 100)}"><div><span>${e.reveal.from}</span><span>${e.reveal.to}</span></div></label>` : ''}<div class="sheet obj">
    <div class="row" style="justify-content:space-between;flex-wrap:nowrap;align-items:center"><h2 tabindex="-1" style="font-size:1.6em">${e.name}</h2><div class="chipset nums">${s ? e.spots.map((p, i) => `<button data-spot="${i}" aria-pressed="${S.spot === i}" aria-label="${i + 1}. ${p.t}">${i + 1}</button>`).join('') : ''}</div></div>
    <div class="seg" role="tablist" aria-label="How to tell it">${ls.map(l => `<button role="tab" data-layer="${l}" aria-selected="${S.layer === l}">${l === 'all' ? 'Everyone' : LAYERS[l].name}</button>`).join('')}</div>
    <div class="read" tabindex="0" aria-label="About this object">${body}${s ? '' : `<div class="chipset">${e.spots.map((p, i) => `<button data-spot="${i}">${i + 1}. ${p.t}</button>`).join('')}</div>`}</div>
    <div class="foot">${canRead && s ? '<button class="ghost" data-act="speak">Listen</button>' : ''}<button class="main" data-act="${S.looked[e.id] ? 'game' : 'eyes'}">${S.looked[e.id] ? 'Solve it together' : 'Now look at the real one'}</button></div></div>`; },

  recap: () => { const done = EXHIBITS.filter(e => S.solved[e.id]); return `<div class="sheet full"><div class="row" style="justify-content:space-between"><button class="ghost" data-go="plan">Back to the gallery</button></div>
    ${done.length ? `<h2 tabindex="-1">What we found together</h2><div class="stat"><div><strong>${done.length} of ${EXHIBITS.length}</strong>objects solved as a group</div><div><strong>${S.eyes} s</strong>looking up, in ${S.prompts} ${S.prompts === 1 ? 'pause' : 'pauses'}</div></div>
      <h3>Something to talk about on the way home</h3><div>${done.map(e => `<div class="keep"><span class="no">${e.no}</span><div><b>${e.name}</b><p>${e.home}</p></div></div>`).join('')}</div>`
    : `<h2 tabindex="-1">Nothing here yet</h2><p class="big">Solve one object together and it will be kept here, with a question to talk about on the way home.</p><button class="main wide" data-find="bidri">Start with the Bidri vase</button>`}
    <button class="ghost wide" data-act="restart">End visit and clear our details</button><p class="mute">No names, ages or photos were stored.</p></div>`; }
};
function opt(k, label) { return `<button class="opt" role="switch" aria-checked="${!!S[k]}" data-opt="${k}"><span>${label}</span><i></i></button>`; }
function planSvg() {
  const at = { seal: [70, 78], bidri: [180, 44], dino: [290, 78] };
  return `<svg class="plan" viewBox="0 0 360 196" role="img" aria-label="Gallery plan. Entrance at the bottom. Unicorn seal on the left, Bidri vase in the middle, Barapasaurus on the right. Benches between them.">
  <path d="M30 170V60Q30 18 72 18H288Q330 18 330 60V170H214M146 170H30" fill="#fff" stroke="#10272c" stroke-width="5"/>
  <path d="M180 186V140Q180 116 154 112L86 102M180 140V72M180 140Q180 116 206 112L262 104" fill="none" stroke="#ff9eb0" stroke-width="9" stroke-linecap="round"/>
  <g fill="#a86b3c"><rect x="98" y="44" width="40" height="10" rx="3"/><rect x="222" y="44" width="40" height="10" rx="3"/></g><text x="118" y="72" text-anchor="middle">Bench</text><text x="242" y="72" text-anchor="middle">Bench</text>
  <text x="44" y="152">Lift and toilets</text><text x="226" y="152">Way in</text>
  ${EXHIBITS.map(e => `<circle cx="${at[e.id][0]}" cy="${at[e.id][1]}" r="19" fill="${S.solved[e.id] ? '#0f5d69' : '#10272c'}"/><text class="n" x="${at[e.id][0]}" y="${at[e.id][1] + 8}" text-anchor="middle" style="fill:#fff">${e.no}</text>`).join('')}</svg>`;
}

/* ---------- rendering ---------- */
function render(focus) {
  const keep = ui.querySelector('.read')?.scrollTop, same = !focus;
  ui.innerHTML = (S.offline ? '<p class="banner" role="status">No signal. This gallery is already saved on the phone, so everything still works.</p>' : '') + screens[S.screen]();
  setLook(); drawSpots();
  if (same && keep != null && ui.querySelector('.read')) ui.querySelector('.read').scrollTop = keep;
  if (focus) ui.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
  document.querySelectorAll('#jump button').forEach(b => b.setAttribute('aria-pressed', b.dataset.jump === S.screen));
}
function go(name) {
  clearTimers(); hush(); over.innerHTML = ''; game = null; S.screen = name; lock = search = 0;
  if (name !== 'find' && name !== 'object') stopCam();
  if (gl) { if (name === 'find') Scene3D.scan(S.camera ? null : S.target === 'bidri' ? 33 : 4); else if (name === 'object') Scene3D.focus(S.ex); else Scene3D.idle(); }
  render(true); done('screen:' + name);
}
function open(id, how) { S.ex = id; S.target = id; S.spot = -1; if (S.layer === 'all' || !kinds().includes(S.layer)) S.layer = autoLayer(); go('object'); say(byId(id).name + ' found'); done('open:' + id + ':' + how); }
function drawSpots() {
  spotsEl.innerHTML = S.screen === 'object' && gl ? byId(S.ex).spots.map((s, i) => `<button class="ring" data-spot="${i}" aria-pressed="${S.spot === i}" aria-label="${s.t}"><span>${i + 1}</span></button>`).join('') : '';
}
function pickSpot(i) {
  const e = byId(S.ex); S.spot = i; (S.seen[e.id] ||= {})[i] = 1; if (gl) Scene3D.turnTo(e.id, e.spots[i].p);
  render(); const r = ui.querySelector('.read'); if (r) r.scrollTop = 0; say(e.spots[i].t); if (S.read) speakSpot(); done('spot');
}
function spotText() { const s = byId(S.ex).spots[S.spot]; if (!s) return ''; return s.t + '. ' + (S.layer === 'all' ? s.easy : s[S.layer]); }
function speakSpot() { read(spotText()); }

/* each drawn frame: keep numbers on the object, and lock on in the finder */
function frame(dt) {
  if (S.screen === 'object') { const e = byId(S.ex); spotsEl.querySelectorAll('.ring').forEach((b, i) => { const p = Scene3D.project(e.id, e.spots[i].p); b.style.transform = `translate(${p.x}px,${p.y}px)`; b.classList.toggle('far', p.far); b.hidden = e.id === 'seal' && Scene3D.revealAt('seal') > .04; }); }
  if (S.screen === 'find' && !S.camera && !over.innerHTML) {
    const d = Scene3D.offset(S.target), a = Scene3D.aim(), near = Math.abs(d) < .13, t = $('#turn'), msg = near ? 'Hold still' : Math.abs(a.d) < .13 ? `That is ${byId(a.id).name}. Turn ${d > 0 ? 'left' : 'right'}` : `Turn ${d > 0 ? 'left' : 'right'}`;
    if (t.textContent !== msg) t.textContent = msg;
    $('#frame').classList.toggle('on', near); lock = near ? lock + dt : 0; search += near ? 0 : dt; $('#lock').style.width = Math.min(100, lock / 1.1 * 100) + '%';
    if (lock > 1.1) open(S.target, 'found'); else if (search > 25) { search = 0; cards.notfound(); }
  }
}

/* ---------- cards on top ---------- */
const card = (html, cls = '') => { over.innerHTML = `<div class="card ${cls}" role="dialog" aria-modal="true">${html}</div>`; ui.inert = spotsEl.inert = true; over.querySelector('[tabindex="-1"]')?.focus(); };
const closeCard = () => { over.innerHTML = ''; ui.inert = spotsEl.inert = false; };
const mo = new MutationObserver(() => { if (!over.innerHTML) ui.inert = spotsEl.inert = false; }); mo.observe(over, { childList: true });
const cards = {
  settings() { card(`<h2 tabindex="-1">Comfort</h2><div><p>Text size</p><div class="seg" style="color:var(--ink)">${['Normal', 'Large', 'Largest'].map((n, i) => `<button data-text="${i}" aria-pressed="${S.text === i}">${n}</button>`).join('')}</div></div>
    <div>${opt('hc', 'Stronger contrast')}${opt('calm', 'Less movement')}${canRead ? opt('read', 'Read everything aloud') : ''}</div><button class="main" data-act="close">Done</button>`); },
  number() { card(`<h2 tabindex="-1">Which number is on the case?</h2><p class="lead">It is the pink circle on the front of the stand.</p><div class="answers">${EXHIBITS.map(e => `<button data-open="${e.id}">${e.no}. ${e.name}</button>`).join('')}</div><button class="ghost" data-act="close">Keep looking</button>`); },
  notfound() { card(`<h2 tabindex="-1">Still can’t see it?</h2><p class="lead">Step back about one metre, or move so that no one is standing in front of the case.</p><button class="main" data-act="number">Type the label number</button><button class="ghost" data-act="close">Try again</button>`); say('Object not found yet'); },
  denied() { card(`<h2 tabindex="-1">The camera is off</h2><p class="lead">You can still do everything with the drawn gallery.</p><p>To turn the camera on later, open your browser’s site settings and allow Camera for this page.</p><button class="main" data-act="nocam">Use the drawn gallery</button>`); },
  loading() { card(`<h2 tabindex="-1">Getting the gallery ready</h2><p class="lead">Saving three objects to this phone, so it keeps working without signal.</p><div class="spin" role="progressbar" aria-label="Loading"><i id="ld"></i></div><p id="ldt">0 of 3 saved</p><button class="ghost" data-act="close">Skip the wait</button>`);
    let n = 0; every(() => { n += 2; if (!$('#ld')) return; $('#ld').style.width = n + '%'; $('#ldt').textContent = Math.min(3, Math.floor(n / 33)) + ' of 3 saved'; if (n >= 104) { clearTimers(); closeCard(); } }, 70); },
  eyes() { const e = byId(S.ex); let n = 15; S.prompts++; card(`<svg class="eye" viewBox="0 0 150 90" aria-hidden="true"><path d="M8 48Q75-14 142 48Q75 106 8 48Z" fill="#fff"/><g class="lid"><circle cx="75" cy="45" r="24" fill="#0f5d69"/><circle cx="75" cy="45" r="11" fill="#10272c"/></g></svg>
    <h2 tabindex="-1">Eyes up</h2><p class="lead">${e.look}</p><p id="cd">Lower the phone. It will wait ${n} seconds.</p><button class="main" data-act="game">We found it</button><button class="ghost" data-act="close">Back to the screen</button>`, 'pink');
    if (S.read) read(e.look);
    S.looked[e.id] = 1; every(() => { if (!$('#cd')) return; S.eyes++; n--; $('#cd').textContent = n > 0 ? `Lower the phone. It will wait ${n} seconds.` : 'Take as long as you like.'; if (!n) say('Time is up. Carry on when you are ready.'); }, 1000); },
  pass() { const e = byId(S.ex), who = { play: 'a child', story: 'an adult', easy: 'a senior' }, k = kinds(), holder = k.includes(game.turns[game.i]) ? who[game.turns[game.i]] : 'anyone';
    card(`<p>Clue ${game.i + 1} of 3</p><h2 tabindex="-1">Pass the phone to ${holder}</h2><p class="lead">Read the clue, then tell the others in your own words.</p>${game.shown ? `<p class="lead" style="background:#fff;color:var(--ink);padding:16px;border-radius:12px">${e.game.clues[game.turns[game.i]]}</p><button class="main" data-act="nextclue">${game.i < 2 ? 'Told them. Next person' : 'Told them. Let’s answer'}</button>` : '<button class="main" data-act="showclue">Show my clue</button>'}<button class="ghost" data-act="close">Stop for now</button>`);
    if (game.shown && S.read) read(e.game.clues[game.turns[game.i]]); },
  answer(pick) { const g = byId(S.ex).game, ok = pick === g.ok; card(`<p>Decide together</p><h2 tabindex="-1">${g.q}</h2><div class="answers">${g.opts.map((o, i) => `<button data-answer="${i}" class="${pick == null ? '' : i === pick ? (ok ? 'right' : 'wrong') : ''}" ${ok ? 'disabled style="opacity:1"' : ''}>${o}${i === pick ? (ok ? '. Yes' : '. Not this one') : ''}</button>`).join('')}</div>
    ${pick == null ? '' : ok ? `<p class="lead">${g.why}</p><button class="main" data-act="finish">Choose the next object</button>` : '<p class="lead">Good guess. Ask each other for the clues again, then try another.</p>'}`);
    if (ok) { S.solved[S.ex] = 1; say('Correct. ' + g.why); done('solved'); } else if (pick != null) say('Not this one. Try another.'); }
};

/* ---------- live camera (downloaded or self-hosted copy only) ---------- */
async function startCam() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    video.srcObject = stream; video.hidden = false; await video.play(); S.camera = true; if (gl) Scene3D.setCamera(true); render(true);
    const D = window.DeviceOrientationEvent; if (D) { if (D.requestPermission) await D.requestPermission().catch(() => {}); addEventListener('deviceorientation', onTilt); }
  } catch (e) { console.warn(e); stopCam(); render(); cards.denied(); }
}
const onTilt = e => { if (e.alpha != null && gl) Scene3D.tilt(e.alpha, e.beta); };
function stopCam() { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.hidden = true; S.camera = false; removeEventListener('deviceorientation', onTilt); if (gl) Scene3D.setCamera(false); }

/* ---------- actions ---------- */
const acts = {
  settings: () => cards.settings(), number: () => cards.number(), close: () => { clearTimers(); hush(); closeCard(); render(true); },
  tools: () => { document.body.classList.add('tools'); scrollTo(0, 0); }, camera: () => { if (S.camera) { stopCam(); go('find'); } else startCam(); },
  nocam: () => { closeCard(); stopCam(); go('find'); }, place: () => open(S.target, 'placed'), speak: () => speakSpot(),
  eyes: () => { clearTimers(); hush(); cards.eyes(); }, game: () => { clearTimers(); hush(); const k = kinds(); game = { i: 0, shown: false, turns: ['play', 'story', 'easy'].sort((a, b) => k.includes(b) - k.includes(a)) }; cards.pass(); },
  showclue: () => { game.shown = true; cards.pass(); }, nextclue: () => { hush(); if (game.i < 2) { game.i++; game.shown = false; cards.pass(); } else cards.answer(); },
  finish: () => go(EXHIBITS.every(e => S.solved[e.id]) ? 'recap' : 'plan'), restart: () => { const keep = { text: S.text, hc: S.hc, calm: S.calm }; S = Object.assign(fresh(), keep); if (gl) { Scene3D.reveal('seal', 0); Scene3D.reveal('bidri', 1); Scene3D.reveal('dino', 0); } go('welcome'); }
};
phone.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; if (test) test.taps++;
  const d = b.dataset;
  if (d.go) go(d.go); else if (d.act) acts[d.act](); else if (d.find) { S.target = d.find; go('find'); } else if (d.open) open(d.open, 'number');
  else if (d.n) { const [k, v] = d.n.split(','); S.group[k] = Math.max(0, Math.min(8, S.group[k] + +v)); S.layer = autoLayer(); render(); ui.querySelector(`[data-n="${d.n}"]:not(:disabled)`)?.focus(); done('group'); }
  else if (d.opt) { S[d.opt] = !S[d.opt]; if (over.innerHTML) { setLook(); b.setAttribute('aria-checked', S[d.opt]); } else { render(); ui.querySelector(`[data-opt="${d.opt}"]`)?.focus(); } if (!S.read) hush(); done('comfort'); }
  else if (d.text) { S.text = +d.text; setLook(); over.querySelectorAll('[data-text]').forEach(x => x.setAttribute('aria-pressed', x === b)); done('comfort'); }
  else if (d.layer) { S.layer = d.layer; hush(); render(); ui.querySelector(`[data-layer="${d.layer}"]`)?.focus(); if (S.read && S.spot >= 0) speakSpot(); done('layer:' + d.layer); }
  else if (d.spot) pickSpot(+d.spot); else if (d.turn) Scene3D.turnStep(+d.turn); else if (d.answer) cards.answer(+d.answer);
});
phone.addEventListener('input', e => { if (e.target.id === 'reveal') { Scene3D.reveal(S.ex, e.target.value / 100); done('reveal'); } });
{ const c = $('#gl'); let p = null; c.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); }); c.addEventListener('pointermove', e => { if (!p) return; Scene3D.look(e.clientX - p[0], e.clientY - p[1]); p = [e.clientX, e.clientY]; }); for (const x of ['pointerup', 'pointercancel']) c.addEventListener(x, () => { p = null; }); }
addEventListener('keydown', e => {
  if (e.key === 'Escape' && over.innerHTML) return acts.close();
  if (/INPUT|SELECT/.test(e.target.tagName) || e.target.getAttribute?.('role') === 'tab' && !/Arrow/.test(e.key)) return;
  const k = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (!k) return;
  if (e.target.getAttribute?.('role') === 'tab') { const t = [...ui.querySelectorAll('[role=tab]')], n = t[(t.indexOf(e.target) - k + t.length) % t.length]; n.click(); return e.preventDefault(); }
  if (gl && (S.screen === 'find' || S.screen === 'object') && !over.innerHTML) { Scene3D.look(k * 50, 0); e.preventDefault(); }
});
addEventListener('offline', () => { S.offline = true; render(); }); addEventListener('online', () => { S.offline = false; render(); });

/* ---------- prototype tools ---------- */
const back = () => document.body.classList.remove('tools');
$('#sideclose').onclick = back;
const jumps = [['welcome', 'Welcome'], ['group', 'Our group'], ['plan', 'Gallery plan'], ['find', 'Finder'], ['object', 'Object view'], ['recap', 'Visit recap']];
$('#jump').innerHTML = jumps.map(([k, n]) => `<button data-jump="${k}">${n}</button>`).join('') + '<button data-over="eyes">Eyes up</button><button data-over="game">Shared clues</button>';
$('#jump').onclick = e => { const b = e.target.closest('button'); if (!b) return; back(); if (b.dataset.jump) { if (b.dataset.jump === 'object') open(S.ex || 'bidri', 'jump'); else go(b.dataset.jump); } else { if (S.screen !== 'object') open(S.ex || 'bidri', 'jump'); acts[b.dataset.over](); } };
const states = { Loading: () => { go('welcome'); cards.loading(); }, Empty: () => { S.solved = {}; go('recap'); }, 'Object not found': () => { go('find'); cards.notfound(); }, Offline: () => { S.offline = !S.offline; render(); }, 'Camera refused': () => { go('find'); cards.denied(); } };
$('#states').innerHTML = Object.keys(states).map(k => `<button data-state="${k}">${k}</button>`).join('');
$('#states').onclick = e => { const k = e.target.closest('button')?.dataset.state; if (!k) return; back(); clearTimers(); states[k](); $('[data-state="Offline"]').setAttribute('aria-pressed', S.offline); };

/* ---------- usability test kit ---------- */
const tasks = [
  { n: 'Set up the group', r: 'Tell the app that two children and one senior are visiting, with no other adults.', from: 'group', ok: () => S.group.kids === 2 && S.group.seniors === 1 && !S.group.adults },
  { n: 'Find an object', r: 'Find the Bidri vase in the gallery.', from: 'plan', ok: x => /^open:bidri:(found|number|placed)/.test(x) },
  { n: 'Make it easy to read', r: 'You are at the Bidri vase. Show its silver flowers in the easiest words.', from: 'object:bidri', ok: () => S.screen === 'object' && S.ex === 'bidri' && S.layer === 'easy' && S.spot === 0 },
  { n: 'Make text bigger', r: 'The text is too small for you. Make it the largest size.', from: 'plan', ok: () => S.text === 2 },
  { n: 'Solve it together', r: 'You are at the unicorn seal. Work out as a group what it was for.', from: 'object:seal', ok: x => x === 'solved' }
];
let test = null, tick = 0, rows = [];
try { rows = JSON.parse(localStorage.getItem('aangan-tests') || '[]'); } catch { rows = []; }
const keepRows = () => { try { localStorage.setItem('aangan-tests', JSON.stringify(rows)); } catch { /* private mode: table still works until reload */ } };
$('#k-task').innerHTML = tasks.map((t, i) => `<option value="${i}">${i + 1}. ${t.n}</option>`).join('');
const showTask = () => { $('#k-read').textContent = tasks[$('#k-task').value].r; };
const showRows = () => { $('#k-table tbody').innerHTML = rows.length ? rows.map(r => `<tr>${[`${r.u} (${r.g})`, r.t, r.ok ? 'Y' : 'N', r.s + ' s', r.taps, r.ease, r.note || 'None noted'].map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('') : '<tr><td colspan="7">No tests run yet. Your first result will appear here.</td></tr>'; };
$('#k-task').onchange = showTask;
$('#k-go').onclick = () => { const i = +$('#k-task').value, t = tasks[i], [scr, id] = t.from.split(':');
  const keep = { hc: S.hc, calm: S.calm }; S = Object.assign(fresh(), keep); if (id) open(id, 'jump'); else go(scr); back();
  test = { i, t0: performance.now(), taps: 0 }; $('#k-go').disabled = true; $('#k-fail').disabled = false; $('#k-after').hidden = true; $('#k-msg').textContent = 'Timing. Watch, and do not help.';
  clearInterval(tick); tick = setInterval(() => { $('#k-time').textContent = ((performance.now() - test.t0) / 1000).toFixed(1) + ' s'; }, 100); };
function stop(ok) { if (!test) return; clearInterval(tick); const s = ((performance.now() - test.t0) / 1000).toFixed(1); pending = { t: tasks[test.i].n, ok, s, taps: test.taps }; test = null; $('#k-time').textContent = s + ' s'; $('#k-go').disabled = false; $('#k-fail').disabled = true; $('#k-after').hidden = false; $('#k-msg').textContent = ok ? 'Task done. Add your notes and save.' : 'Marked as not completed. Add your notes and save.'; }
let pending = null;
function done(x) { if (test && tasks[test.i].ok(x)) stop(true); }
$('#k-fail').onclick = () => stop(false);
$('#k-save').onclick = () => { if (!pending) return; rows.push({ ...pending, u: $('#k-name').value.trim() || 'P?', g: $('#k-age').value, ease: $('#k-ease').value, note: $('#k-note').value.trim() }); pending = null; keepRows(); showRows(); $('#k-after').hidden = true; $('#k-note').value = ''; const n = $('#k-task'); if (+n.value < tasks.length - 1) { n.value = +n.value + 1; showTask(); } $('#k-msg').textContent = 'Saved in this browser.'; };
$('#k-copy').onclick = async () => { const txt = ['User\tAge group\tTask\tSuccess (Y/N)\tTime (s)\tTaps\tEase (1-5)\tIssues observed', ...rows.map(r => [r.u, r.g, r.t, r.ok ? 'Y' : 'N', r.s, r.taps, r.ease, r.note].join('\t'))].join('\n'); try { await navigator.clipboard.writeText(txt); $('#k-msg').textContent = 'Copied. Paste into Word, Docs or Excel.'; } catch { $('#k-msg').textContent = 'This browser blocked copying. Select the table and copy it by hand.'; } };
let armed = false; $('#k-clear').onclick = () => { if (!rows.length) return; if (!armed) { armed = true; $('#k-clear').textContent = 'Press again to clear'; setTimeout(() => { armed = false; $('#k-clear').textContent = 'Clear results'; }, 4000); return; } rows = []; keepRows(); showRows(); };

/* desktop: keep the phone's true proportions and scale it to the window, so it never gets squashed */
const fit = () => phone.style.setProperty('--fit', Math.max(.62, Math.min(1.05, (innerHeight - 30) / 800, innerWidth < 900 ? .92 : 2)).toFixed(3));
addEventListener('resize', fit); fit();

/* ---------- start ---------- */
const start = async d => {
  if (d && d.S) S = Object.assign(fresh(), d.S, { camera: false });
  showTask(); showRows();
  try { await Promise.race([Promise.all([document.fonts.load('40px "Rozha One"'), document.fonts.load('20px "Atkinson Hyperlegible"')]), new Promise(r => setTimeout(r, 1500))]); } catch { /* fallback fonts */ }
  gl = Scene3D.init($('#gl'), frame);
  go(S.screen === 'object' && !S.ex ? 'welcome' : S.screen);
  if (!gl) say('The 3D view is not available here. Use the label number to open each object.');
};
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ S }));
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
