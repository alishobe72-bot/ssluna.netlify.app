function done(blob, ext) {
memory = { day: today(), n: used() + 1 };
store('ssluna-used', JSON.stringify(memory));
if (!store('ssluna-first')) store('ssluna-first', today());
showLeft();
const url = URL.createObjectURL(blob);
const v = document.createElement('video'); v.src = url; v.controls = true; v.playsInline = true;
$('dl').href = url; $('dl').download = 'ssluna-' + Date.now() + '.' + ext;
$('screen').replaceChildren(v);
const card = document.createElement('div');
const mini = v.cloneNode(); mini.style.width = '100%'; mini.style.height = '100%';
card.append(mini); $('list').prepend(card);
}
$('go').onclick = make;
$('plus').onclick = () => { $('menu').hidden = !$('menu').hidden; $('gear').hidden = true; };
$('gearBtn').onclick = () => { $('gear').hidden = !$('gear').hidden; $('menu').hidden = true; };
$('songBtn').onclick = () => { $('song').hidden = false; };
$('madeBtn').onclick = () => { $('made').hidden = false; };
$('proBtn').onclick = () => openPlans('');
$('dl').onclick = () => { if (!$('dl').getAttribute('href')) note('पहले वीडियो बनाएँ, फिर डाउनलोड होगा'); };
document.querySelectorAll('[data-close]').forEach((b) => b.onclick = () => { $('player').pause(); b.closest('.page, .shade').hidden = true; });
let picked = null;
$('aud').onchange = (e) => {
const f = e.target.files[0];
if (!f) return;
picked = { url: URL.createObjectURL(f), name: f.name };
$('player').src = picked.url; $('player').hidden = false; $('songName').value = f.name;
};
$('songName').readOnly = true;
$('useSong').onclick = () => {
$('player').pause(); $('song').hidden = true;
song = picked; addCode('गाना: ' + (song ? song.name : 'कोई नहीं'));
};
let plan = 'd30';
function paytmLink(amount) {
const q = 'pay?pa=' + encodeURIComponent(UPI_ID) + '&pn=SS%20Luna&am=' + amount + '&cu=INR';
return /android/i.test(navigator.userAgent) ? 'intent://' + q + '#Intent;scheme=upi;package=net.one97.paytm;end' : 'upi://' + q;
}
function openPlans(why) { showLeft(); $('why').textContent = why; $('payNote').textContent = UPI_ID ? 'UPI ID: ' + UPI_ID : ''; setPlan(plan); $('pro').hidden = false; }
function setPlan(p) {
plan = p;
document.querySelectorAll('[data-plan]').forEach((b) => b.classList.toggle('on', b.dataset.plan === p));
if (UPI_ID) $('pay').href = paytmLink(PLANS[p].price);
}
document.querySelectorAll('[data-plan]').forEach((b) => b.onclick = () => { setPlan(b.dataset.plan); $('pay').click(); });
$('pay').onclick = () => { if (!UPI_ID) $('payNote').textContent = 'पैसे लेना अभी चालू नहीं हुआ है।'; };
function showLeft() {
isPro = planEnd() > Date.now();
$('proBtn').textContent = isPro ? '★ प्रो' : '★ प्लान';
$('left').textContent = isPro ? '★ प्लान चालू है: ' + new Date(planEnd()).toLocaleDateString('hi-IN') + ' तक'
: freeOver() ? 'मुफ़्त वाला समय पूरा हो गया' : 'मुफ़्त: सिर्फ़ पहले दिन, 1 मिनट तक के ' + Math.max(0, FREE_PER_DAY - used()) + ' वीडियो';
}
showLeft();
function useTemplate(shared) {
$('text').value = shared.slice(0, 80);
readWords($('text').value);
note('✓ टेम्पलेट लग गया। ＋ दबाकर अपना वीडियो डालें।');
if (!isPro && needsPro()) openPlans('यह ★ प्रो टेम्पलेट है। इसे बनाने के लिए रिचार्ज करें।');
}
const fromLink = unpack(new URLSearchParams(location.search).get('t') || '');
if (fromLink) useTemplate(fromLink);
async function findQR(file) {
const detector = new BarcodeDetector({ formats: ['qr_code'] });
const url = URL.createObjectURL(file);
try {
if (!file.type.startsWith('video')) {
const found = await detector.detect(await createImageBitmap(file));
return found[0] && found[0].rawValue;
}
const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
const ready = once(v, 'loadeddata'); v.src = url; v.load(); await ready;
for (const at of [0.8, 1.5, 2.5, 3.5]) {
const moved = once(v, 'seeked'); v.currentTime = at; await moved;
const found = await detector.detect(await createImageBitmap(v));
if (found[0]) return found[0].rawValue;
}
} finally { URL.revokeObjectURL(url); }
}
let camera = null, round = 0;
const say = (t) => { $('scanMsg').textContent = t; };
function stopCamera() {
round++;
if (camera) camera.getTracks().forEach((t) => t.stop());
camera = null; $('cam').srcObject = null;
$('torch').hidden = true; $('torch').classList.remove('on');
}
function closeScanner() { stopCamera(); $('scan').hidden = true; }
function accept(text) {
let code = '';
try { code = new URL(text).searchParams.get('t') || ''; } catch (err) {}
const wish = unpack(code);
if (!wish) { say('यह SS Luna का कोड नहीं है'); return false; }
closeScanner(); useTemplate(wish); return true;
}
async function openScanner() {
stopCamera(); say(''); $('scan').hidden = false;
if (!window.BarcodeDetector) return say('इस ब्राउज़र में स्कैन नहीं चलता। Android फ़ोन के क्रोम में खोलें।');
const mine = round;
try {
const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
if (mine !== round) return stream.getTracks().forEach((t) => t.stop());
camera = stream; $('cam').srcObject = stream; await $('cam').play();
} catch (err) {
if (mine === round) say('कैमरा नहीं खुला। कैमरे की इजाज़त दें, या ऊपर दाएँ से फ़ोटो डालें।');
return;
}
const track = camera.getVideoTracks()[0];
$('torch').hidden = !(track.getCapabilities && track.getCapabilities().torch);
const detector = new BarcodeDetector({ formats: ['qr_code'] });
while (mine === round) {
try {
const found = await detector.detect($('cam'));
if (mine === round && found[0] && accept(found[0].rawValue)) return;
} catch (err) {}
await new Promise((ok) => setTimeout(ok, 250));
}
}
$('torch').onclick = () => {
const on = !$('torch').classList.contains('on');
camera.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: on }] }).then(() => $('torch').classList.toggle('on', on)).catch(() => {});
};
$('scanFile').onchange = async (e) => {
const file = e.target.files[0];
e.target.value = '';
if (!file) return;
if (!window.BarcodeDetector) return say('इस ब्राउज़र में स्कैन नहीं चलता। Android फ़ोन के क्रोम में खोलें।');
say('पढ़ रहे हैं…');
try {
const text = await findQR(file);
if (text) accept(text); else say('कोड नहीं मिला। कोड साफ़ और पूरा दिखना चाहिए।');
} catch (err) { say('यह फ़ाइल नहीं पढ़ पाए। दूसरी फ़ोटो डालें।'); }
};
$('scanBtn').onclick = openScanner;
$('scanClose').onclick = closeScanner;
document.addEventListener('visibilitychange', () => { if (document.hidden && !$('scan').hidden) closeScanner(); });
$('unlock').onclick = async () => {
const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode($('key').value.trim().toUpperCase()));
const hash = [...new Uint8Array(bytes)].map((x) => x.toString(16).padStart(2, '0')).join('').slice(0, 12);
if (!Object.values(CODES).some((l) => l.includes(hash))) { $('proMsg').textContent = 'कोड ग़लत है'; return; }
const [old] = (store('ssluna') || '').split('|');
if (old !== hash) store('ssluna', hash + '|' + Date.now());
showLeft();
$('proMsg').textContent = isPro ? '✓ प्लान चालू है' : 'यह कोड पुराना हो चुका है';
};
const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
$('mic').onclick = () => {
if (!Speech) return note('इस ब्राउज़र में बोलकर लिखना नहीं चलता');
const r = new Speech();
r.lang = 'hi-IN';
r.onstart = () => $('mic').classList.add('gold');
r.onend = () => $('mic').classList.remove('gold');
r.onresult = (e) => { $('text').value = e.results[0][0].transcript; };
r.onerror = () => note('आवाज़ नहीं सुन पाया। माइक की इजाज़त दें।');
r.start();
};
document.addEventListener('click', (e) => {
[['menu', 'plus'], ['gear', 'gearBtn']].forEach(([panel, btn]) => {
if (!$(panel).contains(e.target) && !$(btn).contains(e.target)) $(panel).hidden = true;
});
});
