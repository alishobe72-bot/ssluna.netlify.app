window.slideSecs = 0;
let slides = null, slideT0 = 0, slideCanvas = null;
try {
  const patched = make.toString().replace(': 8;', ': (window.slideSecs || 8);');
  if (patched !== make.toString()) make = (0, eval)('(' + patched + ')');
} catch (e) {}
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
  slideT0 = performance.now();
  make();
};
