/* The postie, who brings Alice one parcel a day. Loaded last by games/index.html, because it uses that page's
   drawing kit (R, P, dot, line, T, many and so on). What's in a parcel, and whether one is due, is in alice.js.

   While a parcel is waiting, Alice's front door is the first thing on the street. Once it's been opened the
   house moves to the far end of the shops, so the games are at the top again.
   The signature is only ever drawn on the screen. It isn't saved or sent anywhere. */
(function () {
  if (!window.Alice || !Alice.unpack) return;
  const HIVIS = '#e4ef3c', NAVY = '#27304a', RED = '#d0342c', YELLOW = '#f6c445', SKIN = '#e9b58f', CARD = '#c99a63', TAPE = '#26332f', SILVER = '#dfe5e3';
  const pair = f => f(-1) + f(1);
  const pick = (list, n) => list[n % list.length];

  /* ---------- drawing. The postie stands with feet at 0,0, the same size as Alice in alice.js. ---------- */
  const arm = (d, hand) => line(d, HIVIS, 12) + dot(hand[0], hand[1], 7, SKIN);
  function postie(pose) {
    return `${pair(s => line(`M${s * 12} -20V-8`, SKIN, 12, 'style="stroke-linecap:butt"') + R(s * 12 - 6.500, -14, 13, 7, '#fff') + P(`M${s * 4} -8H${s * 19}V-7Q${s * 27} -6 ${s * 26} 0H${s * 4}Z`, I) + P(`M${s * 1} -27H${s * 24}L${s * 22} -16H${s * 3}Z`, NAVY))}
      ${P('M-30-22Q-33-63 0-63T30-22Z', HIVIS)}${P('M-30.500-28Q-31-25-30-20H30Q31-25 30.500-28Z', NAVY)}${R(-30, -37, 60, 6.500, SILVER)}${pair(s => P(`M${s * 11} -60H${s * 17}V-37H${s * 11}Z`, SILVER))}${line('M0-52V-22', '#b9c62a', 1.800)}
      ${P('M-17-61.500Q0-45 17-61.500L13-64H-13Z', RED)}
      ${pose === 'box' ? '' : arm('M-24-46Q-37-40-31-26', [-31, -24])}${pose === 'wave' ? arm('M24-47Q44-52 45-72', [45, -77]) : pose === 'box' ? '' : arm('M24-46Q37-40 38-34', [38, -33])}
      ${pose === 'pad' ? `<g transform="rotate(-8 42 -44)">${R(32, -60, 21, 32, I, 'rx="3"')}${R(35, -57, 15, 18, '#e9f1e4')}${R(35, -36, 15, 4, YELLOW, 'rx="1"')}${line('M37-47q3-5 5 0t6-2', '#1c4f8c', 1.600)}</g>` + dot(38, -33, 6.500, SKIN) : ''}
      ${dot(0, -84, 30, SKIN)}${pair(s => dot(s * 12, -82, 3.600, I) + dot(s * 20, -73, 5, '#e58f78'))}${line('M-10-68q10 9 20 0', I, 3.600)}${line('M-7-75.500H7', '#fff', 5.500)}
      ${pair(s => line(`M${s * 28} -92Q${s * 31} -70 ${s * 18} -59`, '#5d6a66', 2.200))}
      ${P('M-33-92Q-35-127 0-127T33-92Q0-101-33-92Z', '#fff')}${P('M-8-96.500Q-10-118-7-126.500 0-128 7-126.500 10-118 8-96.500 0-97-8-96.500Z', RED)}${line('M-12-96.500Q-14-116-11-125.500M12-96.500Q14-116 11-125.500', YELLOW, 2.600)}${P('M-34-93Q0-105 34-93L31-86Q0-97-31-86Z', NAVY)}
      ${pose === 'box' ? `<g transform="translate(-38 -56) scale(.38)">${box()}</g>` + pair(s => line(s < 0 ? 'M-25-48Q-40-38-36-19' : 'M25-48Q40-38 36-19', HIVIS, 11) + dot(s * 35, -17, 7, SKIN)) : ''}`;
  }
  // the delivery bike, standing on 0
  const bike = () => `${line('M-66-84V-142', '#8b9793', 2)}${P('M-66-143-42-134-66-125Z', '#ff7a2f')}
    ${pair(s => dot(s * 42, -15, 15, I) + dot(s * 42, -15, 7.500, SILVER) + dot(s * 42, -15, 2.500, I))}${line('M42-15 29-66', '#8b9793', 5)}
    ${P('M-60-32Q-54-50-36-50H-6Q4-30 16-22L12-14H-16Q-24-34-42-34-54-34-60-32Z', RED)}${P('M22-62 35-58 25-20 8-14Q20-36 22-62Z', '#fff')}${P('M27-34Q30-40 42-40 56-40 61-26 52-33 42-33 33-33 27-26Z', RED)}
    ${R(-38, -57, 36, 9, I, 'rx="4"')}${line('M30-66 25-79 15-80', I, 4)}${dot(35, -66, 6, 'var(--bulb,#fff3cf)', `stroke="${I}" stroke-width="2"`)}
    ${R(-74, -89, 42, 34, RED, 'rx="4"')}${R(-74, -78, 42, 6, YELLOW)}${R(-64, -69, 20, 10, '#fff', 'rx="1"')}${line('M-63-68l9 5 9-5', '#8b9793', 1.200)}${R(-44, -45, 28, 24, YELLOW, 'rx="4"')}${line('M-40-37h20', '#c98a12', 1.500)}`;
  // a brown box, 200 wide with its base at 180. The class "open" on anything round it folds the flaps out.
  const bars = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 1, 2, 3, 1];
  const box = () => { let x = 22; return `<ellipse cx="100" cy="180" rx="108" ry="7" fill="#10201b" opacity=".18"/>
    ${P('M0 60 18 34H182L200 60Z', '#7d5630')}<g class="po-in">${P('M22 62 30 30 48 48 62 22 82 46 102 18 118 46 140 24 152 48 172 30 178 62Z', '#f7c9d8')}${P('M36 62 52 38 74 54 96 34 124 54 146 38 164 62Z', '#fff')}</g>
    <g class="po-out">${P('M0 60 18 34-26 12-52 42Z', '#b98850')}${P('M200 60 182 34 226 12 252 42Z', '#b98850')}</g>
    ${R(0, 60, 200, 120, CARD)}${R(0, 60, 200, 4, '#b98850')}${R(0, 60, 7, 120, '#d5a872')}${R(193, 60, 7, 120, '#b98850')}
    <g class="po-lid">${P('M0 60 18 34H100V60Z', '#ddb27c')}${P('M200 60 182 34H100V60Z', '#d5a872')}</g>
    <g class="po-tape">${P('M86 60H114L111 34H89Z', '#34453f')}</g>${P('M86 60H114V97l-4-3.500-3.500 3.500-3.500-3.500-3.500 3.500-3.500-3.500-3.500 3.500-3.500-3.500-3 3.500Z', TAPE)}${bow(100, 76, 1.150, '#e2483d')}
    ${R(14, 104, 92, 66, '#fff', 'rx="2"')}${T(22, 119, 'Alice', 14, I, plain + ' style="text-anchor:start"')}${T(22, 130, 'Alice’s Street', 9, I, plain + ' style="text-anchor:start"')}${T(22, 140, 'Hawksburn Village', 9, I, plain + ' style="text-anchor:start"')}
    ${bars.map(w => { const b = R(x, 146, w * 1.500, 17, I); x += w * 1.500 + 1.700; return b; }).join('')}
    ${many(2, i => line(`M${140 + i * 24} 150V124M${133 + i * 24} 131l7-8 7 8`, '#8f6537', 4))}${T(152, 166, 'This way up', 9.500, '#7d5630', plain)}`; };
  const coin = (x, y, r) => dot(x, y, r, '#c98a12') + dot(x, y - r * .06, r * .9, '#f6c445') + bow(x, y - r * .05, r / 15, '#d9a21f');

  // Alice's place: a weatherboard house with a blue door and a bow over it. The hedge runs on past both edges to fill any width.
  function home(waiting) {
    const hedge = (x0, n) => many(n, i => { const x = x0 + i * 26; return dot(x, 118 + i * 7 % 5, 17, i % 2 ? '#4f9a5b' : '#58a565'); });
    return `<svg viewBox="0 0 340 172" aria-hidden="true"><g class="b">${hedge(-1415, 122)}${R(-1420, 120, 3180, 52, '#4a9156')}${blooms(214, 126, 9, 15, ['#f59ac6', '#fff', '#f6c445'])}${blooms(-190, 126, 13, 15, ['#fff', '#f59ac6', '#e2483d'])}${pickets(-1404, 1409, 142)}${pickets(200, 1530, 142)}
      ${R(150, 8, 16, 34, '#b04a32')}${R(147, 6, 22, 6, '#f0e4d2')}${P('M4 60 104 12 204 60Z', '#8d9a9c')}${P('M16 60 104 18 192 60Z', '#fff5ec')}${bow(104, 44, 1.700, '#e2483d')}
      ${R(16, 60, 176, 112, '#f7dfa8')}${many(7, i => R(16, 74 + i * 14, 176, 1.500, '#0002'))}</g>
      ${[30, 142].map(x => pane(x, 92, 36, 44) + P(`M${x + 1.500} 94h12q-2 24-12 30zM${x + 34.500} 94h-12q2 24 12 30z`, '#fff', 'opacity=".75"') + line(`M${x + 18} 92v44M${x} 114h36`, '#fff', 2)).join('')}
      <g class="b">${R(80, 84, 48, 82, '#fff')}${R(84, 88, 40, 78, '#3f86e0')}${R(89, 114, 30, 20, '#2f6fc4')}${R(89, 140, 30, 20, '#2f6fc4')}${dot(118, 137, 2.200, '#f6c445')}</g>${R(89, 93, 30, 15, 'var(--glass)')}${line('M104 93v15', '#fff', 1.800)}
      <g class="b">${[30, 142].map(x => R(x - 3, 136, 42, 6, '#0e6b4a') + blooms(x + 2, 134, 7, 5.300, ['#e2483d', '#fff', '#f59ac6'])).join('')}
      ${P('M6 78 18 60H190L202 78Z', '#0e6b4a')}${many(5, i => P(`M${26 + i * 34} 78 ${35 + i * 32} 60h14L${42 + i * 34} 78Z`, '#fff'))}${R(6, 77, 196, 4, '#0b4a35')}${lace(6, 81, 196)}${R(9, 81, 4, 88, '#fff')}${R(195, 81, 4, 88, '#fff')}${R(72, 164, 64, 8, '#d8dcd8')}</g>${bulb(104, 82)}
      <g class="b po-street ${waiting ? '' : 'open'}" transform="translate(80 ${waiting ? 125 : 127}) scale(${waiting ? .24 : .22})">${box()}</g>
      ${waiting ? `<g class="b" transform="translate(292 170) scale(.56)">${bike()}</g><g class="b" transform="translate(222 171) scale(.56)">${postie('pad')}</g>` : ''}
      ${R(-1420, 170, 3180, 2, '#10201b', 'opacity=".15"')}</svg>`;
  }

  /* ---------- words ---------- */
  const CALL = { morning: 'Morning! Parcel for Alice.', day: 'Parcel for Alice!', evening: 'Last one of the day. Parcel for Alice!', night: 'Long round today. Parcel for Alice!' };
  const ASK = ['Need you to sign for this one.', "It's not heavy. I only shook it a bit.", "Quick scribble, please. The bike's double parked.", 'Sign here. Any shape will do.', 'Somebody loves you. Sign here.', 'No dogs? Good. Sign here, please.'];
  const THANKS = ['Lovely. Looks nothing like your name.', 'Perfect. That could be anyone.', 'My doctor signs like that.', "That'll do. Nobody ever checks.", 'Beautiful. Straight to the gallery.'];
  const NOTES = ['Bev: For the lilies. Keep the change.', 'Mary: From my Europe jar. I can start again.', 'John: I was looking for my keys.', 'Kaleb: Found it in the mower. Mostly fine.', 'Isla: I sold my old rain jacket. The new one is better. Ask me.', "Margot: The self-checkout gave ME change. It's yours.", 'Gerald: For the dry cleaning. It was gravy.', 'Sam: My bagel money. I was strong today.', "Carolyn: Don't tell John."];
  const next = s => `Next parcel tomorrow${s.toBig === 1 ? ", and it's a big one." : `. ${s.toBig} more until a big one.`}`;
  const gone = s => ["The postie's been. Back tomorrow.", s.got.item ? `Today it was this: ${s.got.item.name.toLowerCase()}.` : `Today it was ${s.got.coins} coins.`, s.toBig === 1 ? 'The next one is a big one.' : `${s.toBig} more parcels until a big one.`, "We're keeping the box. It's a good box."];

  /* ---------- on the street ---------- */
  const el = document.createElement('section');
  el.className = 'porch'; el.setAttribute('aria-label', "Alice's front door");
  let showing, said = 0;
  function render() {
    const s = Alice.post();
    showing = s.waiting; said = 0;
    el.classList.toggle('quiet', !showing);
    el.innerHTML = s.waiting
      ? `<button type="button" class="go"><span class="front">${home(true)}<span class="tell">${CALL[document.documentElement.dataset.time] || CALL.day}</span></span><span class="info"><span>There's a parcel on the step, and it needs a signature.</span><b>Sign for it</b></span></button>`
      : `<button type="button" class="front" aria-label="Alice's house. The postie has been today">${home(false)}</button>`;
  }
  // first on the street while there's a parcel, and past the shops when there isn't
  function place() { render(); showing ? document.querySelector('main').before(el) : document.getElementById('road').before(el); }
  place();
  const refresh = () => { if (Alice.post().waiting !== showing && !(dlg && dlg.hasAttribute('open'))) render(); };
  // back on a new day, with the page still open from yesterday
  function back() { if (Alice.post().waiting && !showing && !(dlg && dlg.hasAttribute('open'))) { place(); scrollTo(0, 0); } }
  addEventListener('alice', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) back(); });
  addEventListener('pageshow', e => { if (e.persisted) place(); });
  // on the document, so it runs after the street has cleared away whatever was said last
  document.addEventListener('click', e => {
    const b = e.target.closest('.porch button'); if (!b) return;
    if (showing) return open();
    const s = Alice.post(); if (s.waiting) return place();
    const words = pick(gone(s), said++);
    b.insertAdjacentHTML('beforeend', `<span class="tell">${esc(words)}</span>`); b.setAttribute('aria-label', "Alice's house. " + words);
    document.getElementById('said').textContent = words;
  });

  /* ---------- at the door: sign, open, and see what it was ---------- */
  let dlg, pushed = false, timer, step;
  const outside = `<g>${R(-62, -152, 124, 152, 'var(--sky2,#dcf1f3)')}${many(6, i => dot(-55 + i * 22, -36 + i % 2 * 4, 17, i % 2 ? '#4f9a5b' : '#58a565'))}${R(-62, -34, 124, 34, '#4a9156')}${R(-62, -10, 124, 10, '#cfd5d3')}</g>`;
  const stage = s => `<svg viewBox="-110 -166 220 178" preserveAspectRatio="xMidYMax" aria-hidden="true">${R(-1500, 0, 3000, 400, '#3b4a63')}${R(-1500, -6, 3000, 6, '#fff')}${s}</svg>`;
  const doorway = pose => stage(`${R(-70, -160, 140, 160, '#fff')}<svg x="-62" y="-152" width="124" height="152" viewBox="-62 -152 124 152">${outside}<g transform="translate(46 -4) scale(.74)">${bike()}</g></svg>${P('M-62-152-92-160V6L-62 0Z', '#3f86e0')}${P('M-67-140-86-145V-92L-67-90ZM-67-78-86-79V-14L-67-16Z', '#2f6fc4')}${P('M-52 0H52L62 9H-62Z', '#c8603f')}<g transform="translate(-6 1)">${postie(pose)}</g>`);
  const inside = s => { const w = Alice.worn(), i = s.got.item; if (i) w[i.slot] = i.key.split(':')[1];
    return stage(`${strung(-150, -205, 150, -205, 16, 13, (x, y, k) => P(`M${x - 7} ${y}h14l-7 15z`, MIX[k % 5]))}${R(-46, -158, 92, 158, '#fff')}${R(-39, -151, 78, 151, '#3f86e0')}${R(-29, -141, 58, 26, 'var(--sky2,#dcf1f3)')}${R(-29, -72, 58, 58, '#2f6fc4')}<g class="po-hop"><g transform="translate(-22 4)">${Alice.figure(w)}</g></g>
      <g class="open" transform="translate(36 -50) scale(.3)">${box()}${i ? '' : coin(60, 40, 20) + coin(100, 30, 22) + coin(142, 42, 19)}</g>`); };

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'po'; dlg.setAttribute('aria-label', "Today's parcel");
    dlg.innerHTML = '<div class="po-top"><div class="po-pic"></div><p class="po-say" role="status"></p><button type="button" class="po-x" data-do="close">Later</button></div><div class="po-low" tabindex="-1"></div>';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', tapped);
    dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dlg.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); close(); } });
  }
  const $$ = q => dlg.querySelector(q);
  function show(name, pic, say, low) {
    step = name; dlg.dataset.step = name;
    $$('.po-pic').innerHTML = pic; $$('.po-say').textContent = say; $$('.po-say').hidden = !say;
    $$('.po-low').innerHTML = low; $$('.po-x').hidden = name === 'got';
    ($$('.po-low [data-first]') || $$('.po-low')).focus({ preventScroll: true });
  }
  function sign() {
    show('sign', doorway('box'), pick(ASK, Alice.post().opened),
      `<div class="pad"><i></i><div class="screen"><span>Signed for by</span><canvas width="640" height="240" role="img" aria-label="Signature. Draw with a finger, or press Write it for me"></canvas></div>
       <div class="keys"><button type="button" data-do="clear">Clear</button><button type="button" data-do="write">Write it for me</button><button type="button" data-do="signed" class="yes" disabled>Done</button></div></div>`);
    const c = $$('canvas'), g = c.getContext('2d'); let ink = 0, at = null;
    const spot = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
    const enough = () => { $$('[data-do=signed]').disabled = ink < 50; };
    const wipe = () => { g.clearRect(0, 0, c.width, c.height); ink = 0; enough(); };
    g.strokeStyle = g.fillStyle = '#1c4f8c'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round';
    c.addEventListener('pointerdown', e => { if (at) return; e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch (_) {} at = { id: e.pointerId, p: spot(e) }; at.m = at.p; g.beginPath(); g.arc(at.p[0], at.p[1], 4, 0, 7); g.fill(); });
    c.addEventListener('pointermove', e => { if (!at || e.pointerId !== at.id) return; const p = spot(e), m = [(at.p[0] + p[0]) / 2, (at.p[1] + p[1]) / 2];
      g.beginPath(); g.moveTo(...at.m); g.quadraticCurveTo(...at.p, ...m); g.stroke(); ink += Math.hypot(p[0] - at.p[0], p[1] - at.p[1]); at.p = p; at.m = m; enough(); });
    const lift = e => { if (at && e.pointerId === at.id) at = null; };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => c.addEventListener(n, lift));
    c.wipe = wipe;
    c.write = () => { wipe(); g.font = '110px Shrikhand, Georgia, serif'; g.textAlign = 'center'; g.fillText('Alice', 320, 150); g.beginPath(); g.moveTo(180, 178); g.quadraticCurveTo(330, 206, 480, 170); g.stroke(); ink = 999; enough(); };
  }
  function handed() {
    const s = Alice.post();
    show('box', doorway('wave'), s.toBig === 1 ? 'Lovely. Careful, this is a big one.' : pick(THANKS, s.opened),
      `<div class="floor"><button type="button" class="parcel" data-do="unpack" aria-label="Open the parcel"><svg viewBox="-54 -66 308 256" aria-hidden="true">${box()}<g class="po-pop"></g></svg></button><button type="button" class="yes" data-do="unpack" data-first>Open it</button></div>`);
  }
  function unpack() {
    if (step !== 'box') return;
    const s = Alice.unpack(); step = 'opening'; // it's hers from here, even if she shuts the page before the lid is up
    $$('.po-pop').innerHTML = s.got.item ? Alice.thing(s.got.item.key).replace('<svg ', '<svg x="45" y="-62" width="110" height="110" ') : [[40, 14, 20], [160, 14, 20], [70, -14, 23], [130, -14, 23], [100, -34, 25]].map(a => coin(...a)).join('');
    $$('.parcel').classList.add('open'); $$('.floor .yes').disabled = true;
    timer = setTimeout(got, matchMedia('(prefers-reduced-motion:reduce)').matches ? 500 : 1500);
  }
  function got() {
    const s = Alice.post(), i = s.got.item;
    if (!dlg.hasAttribute('open')) return;
    const verb = i && (i.slot === 'friend' ? 'Take along' : i.slot === 'hand' ? 'Carry it' : 'Wear it');
    show('got', inside(s), '', `<div class="slip"><h2>${i ? i.name : `${s.got.coins} coins`}</h2><p>${esc(i ? i.note : pick(NOTES, s.opened))}</p>
      <div class="keys">${i ? `<button type="button" data-do="close">Save for later</button><button type="button" class="yes" data-do="wear" data-first>${verb}</button>` : `<button type="button" data-do="shop">Op shop</button><button type="button" class="yes" data-do="close" data-first>Done</button>`}</div><small>${next(s)}</small></div>`);
    document.getElementById('said').textContent = i ? `${i.name}. ${i.note}` : `${s.got.coins} coins`;
  }
  function tapped(e) {
    const b = e.target.closest('[data-do]'); if (!b) return;
    const d = b.dataset.do;
    if (d === 'close') close();
    if (d === 'clear') $$('canvas').wipe();
    if (d === 'write') { $$('canvas').write(); $$('[data-do=signed]').focus({ preventScroll: true }); }
    if (d === 'signed') handed();
    if (d === 'unpack') unpack();
    if (d === 'wear') { Alice.wear(Alice.post().got.item.key); close(); }
    if (d === 'shop') close(() => Alice.open());
  }
  function open() {
    if (!Alice.post().waiting) return render(); // opened in another tab
    if (!dlg) build();
    if (dlg.hasAttribute('open')) return;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    sign();
    document.documentElement.style.overflow = 'hidden';
    // the phone's back button shuts the door instead of leaving the street
    try { history.pushState({ postie: 1 }, ''); pushed = !!(history.state && history.state.postie); } catch (e) { pushed = false; }
  }
  function shut() {
    if (!dlg || !dlg.hasAttribute('open')) return;
    clearTimeout(timer); step = null;
    if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
    document.documentElement.style.overflow = '';
    render();
    el.querySelector('button').focus({ preventScroll: true });
  }
  function close(then) {
    shut();
    if (pushed) { pushed = false; if (then) addEventListener('popstate', then, { once: true }); history.back(); }
    else if (then) then();
  }
  addEventListener('popstate', () => { pushed = false; shut(); });

  const css = document.createElement('style');
  css.textContent = `
.porch{background:var(--sky2);overflow:hidden}.porch.quiet{border-bottom:14px solid var(--path)}
.porch button{display:block;width:100%;margin:0;padding:0;border:0;background:none;font:inherit;color:inherit;text-align:left;cursor:pointer;touch-action:manipulation}
.porch .front{display:flex;justify-content:center;width:min(100%,440px);margin:0 auto}
.porch svg{overflow:visible}
.porch .tell{bottom:53%;right:12px}
.porch>.front .tell{right:auto;left:42%;bottom:52%;border-radius:12px 12px 12px 2px}
.porch .info{justify-content:center}.porch .info span{flex:0 1 34ch}
.porch .info b{background:#c8322b}.porch .go:hover .info b{background:#a8241d}.porch .go:active .info b{transform:scale(.96)}
.porch button:focus-visible{outline:0}.porch .go:focus-visible .info,.porch .front:focus-visible{outline:4px solid var(--gold);outline-offset:-5px}
.po-in,.po-out{visibility:hidden}.open .po-in,.open .po-out{visibility:visible}.open .po-lid,.open .po-tape{visibility:hidden}

.po{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;color:#1f2f2b;background:#3b4a63;font:500 17px/1.3 Barlow,system-ui,sans-serif;user-select:none;-webkit-user-select:none}
.po[open]{display:grid;grid-template:minmax(0,1fr) auto/minmax(0,1fr)}
.po *{box-sizing:border-box}.po [hidden]{display:none!important}
.po-top{position:relative;overflow:hidden;background:repeating-linear-gradient(90deg,#a9d3cb 0 26px,#b7dcd5 26px 52px)}
.po-pic{position:absolute;inset:92px 0 0}.po-pic>svg{width:100%;height:100%;overflow:visible}
[data-step=got] .po-pic{top:18px}
.po-say{position:absolute;left:14px;top:14px;margin:0;max-width:min(270px,calc(100% - 112px));padding:10px 14px;border-radius:14px;background:#fff;font-weight:600;font-size:18px;line-height:1.25}
.po-say:after{content:"";position:absolute;left:min(150px,60%);top:99%;border:9px solid #0000;border-top-color:#fff;border-bottom:0}
.po button{min-height:48px;padding:0 16px;border:0;border-radius:10px;background:#fff;color:#1f2f2b;font:700 17px Barlow,system-ui,sans-serif;cursor:pointer;touch-action:manipulation}
.po button:focus-visible{outline:3px solid #fff;outline-offset:2px}.po .po-x:focus-visible,.slip button:focus-visible{outline-color:#1f2f2b}
.po-x{position:absolute;right:12px;top:12px}
.po .yes{background:#f6c445}.po .yes:disabled{background:#59606b;color:#d5dade;cursor:default}
.po-low{outline:0;padding:0 12px max(14px,env(safe-area-inset-bottom));display:flex;justify-content:center}
/* on a tall phone the words come down to sit just over the postie */
@supports (width:1cqw){.po-top{container-type:size}.po-say{top:auto;bottom:calc(min(100cqh - 92px,80.9cqw)*.81 + 8px)}}
/* the postie's handheld */
.pad{width:100%;max-width:460px;margin-top:-10px;position:relative;padding:12px 14px 14px;border-radius:24px;background:#2b2d34;border:solid #f6c445;border-width:0 7px;box-shadow:0 6px 0 #10201b33}
.pad i{display:block;width:64px;height:6px;margin:0 auto 10px;border-radius:3px;background:#d0342c}
.screen{position:relative;border-radius:8px;background:linear-gradient(#0000 73%,#9fb0a5 73% calc(73% + 2px),#0000 0) 0/100% no-repeat #eaf2e4}
.screen span{position:absolute;left:12px;top:8px;font-weight:600;font-size:15px;color:#4d5c54}
.screen canvas{display:block;width:100%;height:auto;aspect-ratio:640/240;max-height:34vh;touch-action:none;cursor:crosshair}
.keys{display:flex;gap:8px;margin-top:12px}.keys button{flex:1 1 auto;padding:0 10px}
/* on the hall floor */
.floor{display:flex;flex-direction:column;align-items:center;width:100%;max-width:460px}
.po .parcel{width:min(100%,400px);padding:0;background:none}
.parcel svg{width:100%;height:auto;max-height:38vh;overflow:visible}
.floor .yes{width:100%;margin-top:10px}.po .floor .yes:disabled{background:#f6c445;color:#1f2f2b;opacity:.5}
.slip{width:100%;max-width:460px;margin-top:12px;padding:16px 16px 14px;border-radius:4px;background:#fff}
.slip h2{margin:0;font:400 28px/1.1 Shrikhand,Georgia,serif}.slip p{margin:6px 0 0;font-size:18px}.slip small{display:block;margin-top:12px;font-size:16px;color:#4d5c54}
.slip .keys button:not(.yes){background:#e3ebe8}
.po-pop{visibility:hidden}.open .po-pop{visibility:visible}
@media (prefers-reduced-motion:no-preference){
.parcel:not(.open) svg{animation:po-land .35s ease-out}
.parcel.open svg{animation:po-shake .4s linear}
.parcel.open .po-lid,.parcel.open .po-tape{visibility:hidden;transition:visibility 0s .4s}
.parcel.open .po-in,.parcel.open .po-out{animation:po-show .01s .4s both}
.parcel.open .po-pop{animation:po-pop .5s .45s cubic-bezier(.2,1.5,.5,1) both;transform-origin:100px 60px}
.po-hop{animation:po-hop .3s ease-in-out .2s 4 alternate}}
@keyframes po-land{from{transform:translateY(-70px)}70%{transform:translateY(5px)}}
@keyframes po-shake{20%,60%{transform:rotate(-2.500deg)}40%,80%{transform:rotate(2.500deg)}}
@keyframes po-show{from{visibility:hidden}to{visibility:visible}}
@keyframes po-pop{from{transform:translateY(70px) scale(.2);opacity:0}30%{opacity:1}}
@keyframes po-hop{to{transform:translateY(-6px)}}
@media (max-height:600px){.po-say{font-size:16px;padding:8px 12px}.parcel svg{max-height:30vh}}
@media (max-width:345px){.keys button{padding:0 7px;font-size:16px}}
@media (orientation:landscape) and (max-height:480px){.po[open]{grid-template:minmax(0,1fr)/1fr 1fr}.po-low{align-items:center}.pad{margin:0}.screen canvas{max-height:44vh}.parcel svg{max-height:52vh}.po-say{max-width:calc(100% - 28px)}}`;
  document.head.appendChild(css);
})();
