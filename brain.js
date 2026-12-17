window.slideSecs = 0;
let slides = null, slideT0 = 0, slideCanvas = null;
try {
  let src = make.toString();
  const swaps = [
    [': 8;', ': (window.slideSecs || 8);'],
    ['const sound = mastering(ac, out), master = sound.input;', 'const sound = mastering(ac, out), master = sound.input; if (fx.orch) emotionalMusic(ac, master, (src.duration && isFinite(src.duration)) ? Math.min(src.duration + 2, 300) : (window.slideSecs || 20) + 2);'],
    ['(fx.beat ? pulse * 0.09 : 0)', '(fx.beat ? pulse * 0.09 : 0) + (fx.smooth ? 0.05 + 0.07 * Math.min(t / (total || 20), 1) : 0)'],
    ['g.drawImage(src, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k);', 'g.drawImage(src, (W - sw * k) / 2 + (fx.smooth ? Math.sin(t * 0.5) * W * 0.02 : 0), (H - sh * k) / 2 + (fx.smooth ? Math.cos(t * 0.4) * H * 0.012 : 0), sw * k, sh * k);'],
    ['if (!isPro && needsPro())', 'if (!isPro && (needsPro() || fx.orch || fx.smooth))']
  ];
  const before = src;
  swaps.forEach(([a, b]) => { if (src.includes(a)) src = src.replace(a, b); });
  if (src !== before) make = (0, eval)('(' + src + ')');
} catch (e) {}
const SMOOTH = /स्मूथ|smooth|कैमरा मूवमेंट|camera movement/i, ORCH = /इमोशनल|भावुक|ऑर्केस्ट|ओर्केस्ट|orchestr|emotional/i;
{
  const base = readWords;
  readWords = function (text) { base(text); fx.smooth = SMOOTH.test(text); fx.orch = ORCH.test(text); };
}
function emotionalMusic(ac, dest, secs) {
  const prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const bus = ac.createGain(); bus.gain.value = 1.8;
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600;
  bus.connect(lp); lp.connect(dest);
  const t0 = ac.currentTime + 0.05, len = 4;
  const voice = (type, freq, detune, st, peak, att, dur) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq; o.detune.value = detune;
    g.gain.setValueAtTime(0.0001, st); g.gain.linearRampToValueAtTime(peak, st + att); g.gain.linearRampToValueAtTime(0.0001, st + dur);
    o.connect(g); g.connect(bus); o.start(st); o.stop(st + dur + 0.05);
  };
  for (let i = 0; i * len < secs; i++) {
    const st = t0 + i * len, ch = prog[i % 4];
    ch.forEach((n) => [-7, 7].forEach((d) => voice('sawtooth', hz(n), d, st, 0.05, 1.6, len + 0.8)));
    voice('sawtooth', hz(ch[0] - 12), 0, st, 0.12, 1.2, len + 0.5);
    voice('sine', hz(ch[2] + 12), 0, st + 2, 0.05, 0.05, 1.8);
    voice('sine', hz(ch[1] + 12), 0, st + 3, 0.04, 0.05, 1.4);
  }
}
const OWNER = 'ce1c22e4b9e952d1fb8e53c823a463f3b73cd9d69a137340a77dc42f7d27725e';
{
  const baseEnd = planEnd;
  planEnd = function () { return store('ssluna-owner') === OWNER ? Date.now() + 3650 * 86400000 : baseEnd(); };
  const baseUnlock = $('unlock').onclick;
  $('unlock').onclick = async () => {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode($('key').value.trim().toUpperCase()));
    const hash = [...new Uint8Array(bytes)].map((x) => x.toString(16).padStart(2, '0')).join('');
    if (hash === OWNER) { store('ssluna-owner', OWNER); showLeft(); $('proMsg').textContent = '✓ मालिक: सब कुछ खुला'; return; }
    return baseUnlock();
  };
  showLeft();
}
function dropMedia() {
  media = null; kind = ''; slides = null; slideCanvas = null; window.slideSecs = 0;
  ['img', 'vid', 'pick'].forEach((id) => { if ($(id)) $(id).value = ''; });
  $('screen').textContent = 'आपका वीडियो यहाँ दिखेगा';
  showRemove();
}
const rm = document.createElement('button');
rm.id = 'rm'; rm.textContent = '✕ हटाओ';
rm.style.cssText = 'position:absolute;top:8px;right:8px;z-index:3;min-height:40px;padding:0 12px;font-size:15px;background:rgba(0,0,0,.75)';
rm.onclick = (e) => { e.stopPropagation(); if (!busy) dropMedia(); };
$('screen').style.position = 'relative';
function showRemove() {
  if (media && !busy) { if (!$('screen').contains(rm)) $('screen').append(rm); }
  else if ($('screen').contains(rm)) rm.remove();
}
new MutationObserver(showRemove).observe($('screen'), { childList: true });
setInterval(showRemove, 500);
const clr = document.createElement('button');
clr.className = 'round'; clr.textContent = '✕ मिटाओ'; clr.style.cssText = 'font-size:14px;padding:0 12px';
clr.onclick = () => { $('text').value = ''; $('text').focus(); };
$('plus').after(clr);
const clrCode = document.createElement('button');
clrCode.textContent = '🗑 सब हटाओ'; clrCode.style.cssText = 'min-height:36px;font-size:13px;margin-top:6px;padding:0 8px';
clrCode.onclick = () => $('code').querySelectorAll('p').forEach((p) => p.remove());
$('code').querySelector('b').after(clrCode);
$('code').addEventListener('click', (e) => { const p = e.target.closest('p'); if (p && p.id !== 'live') p.remove(); });
const pick = document.createElement('input');
pick.type = 'file'; pick.id = 'pick'; pick.accept = 'image/*,video/*'; pick.multiple = true; pick.hidden = true;
document.body.append(pick);
$('plus').onclick = () => { if (!busy) pick.click(); };
function cover(g, im, W, H, alpha) {
  const k = Math.max(W / im.naturalWidth, H / im.naturalHeight);
  g.globalAlpha = alpha; g.drawImage(im, (W - im.naturalWidth * k) / 2, (H - im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k); g.globalAlpha = 1;
}
function paintSlides() {
  if (!slides || !slideCanvas) return;
  const g = slideCanvas.getContext('2d'), W = slideCanvas.width, H = slideCanvas.height;
  const t = busy ? (performance.now() - slideT0) / 1000 : 0, per = slides.per;
  const i = Math.min(slides.list.length - 1, Math.floor(t / per)), local = t - i * per;
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  cover(g, slides.list[i], W, H, 1);
  if (i + 1 < slides.list.length && local > per - 0.4) cover(g, slides.list[i + 1], W, H, (local - (per - 0.4)) / 0.4);
}
setInterval(paintSlides, 33);
async function startSlides(files) {
  const list = [];
  for (const f of files) {
    const im = new Image(); im.src = URL.createObjectURL(f);
    try { await im.decode(); list.push(im); } catch (e) {}
  }
  if (!list.length) return note('ये फ़ोटो नहीं खुलीं। दूसरी चुनें।');
  const tall = list[0].naturalHeight > list[0].naturalWidth;
  const c = document.createElement('canvas'); c.width = tall ? 720 : 1280; c.height = tall ? 1280 : 720;
  c.naturalWidth = c.width; c.naturalHeight = c.height; c.complete = true;
  slideCanvas = c; slides = { list, per: 2.5 }; window.slideSecs = list.length * 2.5;
  media = c; kind = 'img';
  paintSlides();
  $('screen').replaceChildren(c);
  addCode(list.length + ' फ़ोटो चुनी');
}
pick.onchange = () => {
  const all = [...pick.files]; pick.value = '';
  if (!all.length || busy) return;
  const vids = all.filter((f) => f.type.startsWith('video')), imgs = all.filter((f) => f.type.startsWith('image'));
  slides = null; window.slideSecs = 0;
  if (vids.length) { load('video', vids[0]); if (all.length > 1) addCode('सिर्फ़ पहला वीडियो लगा'); }
  else if (imgs.length === 1) load('img', imgs[0]);
  else if (imgs.length > 1) startSlides(imgs.slice(0, 30));
};
$('go').onclick = async () => {
  const t = $('text').value.trim();
  if (t && t.length < 200 && !busy) {
    try {
      const r = await fetch('/.netlify/functions/brain', { method: 'POST', body: JSON.stringify({ text: t }) });
      if (r.ok) { const j = await r.json(); if (j.text) $('text').value = j.text; }
    } catch (e) {}
  }
  const more = [];
  if (SMOOTH.test(t) && !SMOOTH.test($('text').value)) more.push('स्मूथ कैमरा');
  if (ORCH.test(t) && !ORCH.test($('text').value)) more.push('भावुक संगीत');
  if (more.length) $('text').value = ($('text').value + ', ' + more.join(', ')).replace(/^, /, '');
  slideT0 = performance.now();
  make();
};
