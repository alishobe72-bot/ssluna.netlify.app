const UPI_ID = '';      // अपनी UPI ID यहाँ लिखें, जैसे 'naam@bank'
const PLANS = { d1: { price: 9, days: 1 }, d3: { price: 19, days: 3 }, d7: { price: 39, days: 7 }, d15: { price: 59, days: 15 }, d30: { price: 99, days: 30 }, d60: { price: 179, days: 60 }, d90: { price: 249, days: 90 }, d120: { price: 329, days: 120 }, d180: { price: 449, days: 180 }, d270: { price: 599, days: 270 }, d365: { price: 799, days: 365 }, d730: { price: 1299, days: 730 } };
const FREE_PER_DAY = 3; // रोज़ के मुफ़्त वीडियो
const CODES = {"d1": ["44b830ea7fec", "5dd18b405c3f", "d0ceac08f2d6", "2cbacc9364a3", "e4bf27192131", "81aa0b810c05", "c2dfb01c8a5d", "f0715a774fa1", "21b2a25294e1", "ca431a35cd11"], "d3": ["685b3fe8530e", "e377ffc45c99", "137fcfe68df9", "51890fb3d5c7", "b00c9f12abb8", "8c825cf80021", "cf29513d0deb", "12f1358352bb", "683eea9ca0b3", "a35c0d07a16b"], "d7": ["d905d6a01ae8", "904c0d43aa71", "ab20000df306", "3ae679c9bb55", "54c4abf527b1", "a0f2a53c604c", "6d775051593f", "4ca494a265ee", "365022cdb2a8", "6c37a5d87099"], "d15": ["886bf667df7a", "48161078d3f8", "97d33050911b", "3465c75659dc", "6901fd5c61f9", "e8da9558ff4f", "85cf2a69a9e0", "713dd92b2d07", "1181af4ec272", "5303540af535"], "d30": ["b93c2876c6f8", "46951b41708e", "f239b4b05d5f", "9d27d8000d0f", "45b43ad27056", "de9d4c96b8d5", "7ddcbb08f7bf", "a0af5a1569e6", "2bb723187b42", "fdde80f521dd", "ea4a54f10f34", "7fa939f158c0", "1ea968c256ef", "8f6897028412", "dde331521784", "7ff02130cd7e", "7bdd0c61df3f", "8ab86ab76079", "340ee8d4ff9c", "4ae2977b6090"], "d60": ["75f566bb179d", "f642262fe8e8", "d67e6d02c02f", "903945ab5d46", "ae2fa245959d", "920911b39590", "e5b2a5b35209", "c3fbc3e1213d", "cd4bce5feb88", "ab70c243aff9"], "d90": ["e9263a015326", "32c01acca0be", "54655eddf7a7", "7568fb3105b7", "77f2502ea051", "1d2880299dcc", "7af449670a5c", "d3d16a508e5e", "9c178237e0e7", "5de574277cd1"], "d120": ["9de45ddb57d4", "781151e86d0a", "e42299a2fa3e", "49d0fb47d166", "af2f0b0e6879", "dfec3b85d873", "734f575fcff5", "0d2f86c8b336", "5582fb739e95", "fc1f6e51c59e"], "d180": ["f5f6afb2abe4", "5db99895e56c", "5bfa3be305de", "cc9cc5d2a1f1", "9cb7f6a3dcdf", "50c114ae5409", "d32c6eee039f", "2bb79f732a3e", "b9c59eb8f77c", "3e84af5b7c6f"], "d270": ["f6f05b396a39", "aee0b40248d8", "16ae8d2d8cc7", "83df5811f8dc", "d6f5f4a745ab", "95b42d4cf2a6", "a68a80a7901a", "3c63f8434016", "75b3ffe49acc", "147778ced52d"], "d365": ["2f00e5ef2adb", "86220e4b80b4", "876261467b6d", "c892cb9e118f", "25cb7431cac6", "bc87a2807f72", "bd99b6d5c3fb", "514675e57c2d", "10e41508dae0", "26a974390961", "3399f958824a", "f283ddab8674", "0e3b5a00fbe2", "7f5bca764d02", "579b1b475ca3", "d120aad1798b", "6d8a16e491af", "5bab18f43828", "e5d6ab049f4f", "3a95773346f9"], "d730": ["64e3af3ec7cd", "68d60f9f816b", "ccdff3549c27", "a4c22c6a1e66", "09081da11c7a", "570226f2c163", "067ddfe3e4eb", "87083ec104b5", "0480d859d547", "b3e5015924f0"]};
const $ = (id) => document.getElementById(id);
let media = null, kind = '', song = null, style = 'cinema', slow = false, title = '', busy = false;
const STYLES = {
neon: ['नियॉन', 'saturate(2.2) contrast(1.3) hue-rotate(20deg)', 'rgba(120,0,255,.12)'],
cool: ['ठंडा', 'saturate(1.1) contrast(1.1)', 'rgba(0,120,255,.14)'],
warm: ['गर्म', 'saturate(1.25) sepia(.2)', 'rgba(255,100,0,.10)'],
drama: ['ड्रामा', 'contrast(1.6) saturate(.7) brightness(.92)', ''],
dream: ['सपना', 'blur(2px) brightness(1.15) saturate(1.3)', 'rgba(255,180,220,.10)'],
fpv: ['सिनेमैटिक ड्रोन', 'contrast(1.3) saturate(1.35) brightness(.98)', 'rgba(0,120,150,.13)'],
cartoon: ['कार्टून', 'saturate(1.9) contrast(1.35) brightness(1.08)', ''],
cinema: ['सिनेमा', 'contrast(1.18) saturate(1.15) brightness(.97)', 'rgba(255,150,60,.08)'],
gold:   ['सुनहरा', 'sepia(.35) saturate(1.4) contrast(1.08)', 'rgba(224,184,76,.10)'],
old:    ['पुराना', 'sepia(.8) contrast(.95)', ''],
bw:     ['काला सफ़ेद', 'grayscale(1) contrast(1.25)', ''],
bright: ['चमकीला', 'brightness(1.12) saturate(1.45) contrast(1.05)', '']
};
const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
function planEnd() {
const [hash, at] = (store('ssluna') || '').split('|');
for (const p in CODES) if (CODES[p].includes(hash)) return Number(at) + PLANS[p].days * 86400000;
return 0;
}
let isPro = planEnd() > Date.now();
const today = () => new Date().toDateString();
let memory = { day: today(), n: 0 };
function used() {
try { const u = JSON.parse(store('ssluna-used')); if (u && u.day === today()) return u.n; } catch (e) {}
return memory.day === today() ? memory.n : 0;
}
const note = (t) => { $('screen').textContent = t; };
function addCode(t) { const p = document.createElement('p'); p.textContent = t; $('code').append(p); }
function load(tag, file) {
if (busy) return;
const el = document.createElement(tag);
el.src = URL.createObjectURL(file);
if (tag === 'video') { el.controls = true; el.playsInline = true; el.preload = 'auto'; }
else el.alt = 'आपकी फ़ोटो';
el.onerror = () => note('यह फ़ाइल नहीं खुली। दूसरी डालें।');
media = el; kind = tag;
$('screen').replaceChildren(el);
$('menu').hidden = true;
}
$('img').onchange = (e) => e.target.files[0] && load('img', e.target.files[0]);
$('vid').onchange = (e) => e.target.files[0] && load('video', e.target.files[0]);
const PAID_SECONDS = 600, FREE_SECONDS = 60;
const freeOver = () => { const first = store('ssluna-first'); return !!first && first !== today(); };
let fx = {};
const SOUNDS = { bell: ['घंटी', 'ghanti', 'bell'], boom: ['धमाका', 'dhamaka', 'boom'], whoosh: ['सीटी', 'हवा', 'whoosh', 'swoosh'], clap: ['ताली', 'तालियाँ', 'taali', 'clap'], drum: ['ढोल', 'dhol', 'drum'] };
function readWords(text) {
const t = text.toLowerCase().replace(/[०-९]/g, (d) => '०१२३४५६७८९'.indexOf(d));
const has = (...w) => w.some((x) => t.includes(x));
if (has('सिनेमैटिक', 'सिनेमेटिक', 'ड्रोन', 'fpv', 'cinematic', 'drone')) style = 'fpv';
else if (has('कार्टून', 'cartoon')) style = 'cartoon';
else if (has('काला', 'kala', 'black')) style = 'bw';
else if (has('पुरान', 'purana', 'old')) style = 'old';
else if (has('सुनहर', 'gold', 'sunehra')) style = 'gold';
else if (has('चमकीला', 'bright', 'chamkila')) style = 'bright';
else if (has('नियॉन', 'neon')) style = 'neon';
else if (has('ठंडा', 'नीला', 'cool', 'thanda')) style = 'cool';
else if (has('गर्म', 'warm', 'garam')) style = 'warm';
else if (has('ड्रामा', 'drama')) style = 'drama';
else if (has('सपना', 'dream', 'sapna')) style = 'dream';
else style = 'cinema';
slow = /धीम(?!ा गाना)|slow(?!ed)|dheere|धीरे/.test(t);
const m = text.match(/(?:नाम|title|naam)\s*[:\-]?\s*([^,।]+)/i);
title = m ? m[1].trim().slice(0, 30) : '';
fx = {
fast: has('तेज़', 'तेज', 'fast', 'tez'),
mirror: has('आईना', 'mirror', 'पलट'),
shake: has('हिला', 'shake', 'भूकंप'),
flash: has('फ्लैश', 'फ़्लैश', 'flash', 'बिजली'),
mute: has('आवाज़ बंद', 'आवाज बंद', 'mute'),
rain: has('बारिश', 'rain', 'barish'),
snow: has('बर्फ', 'बर्फ़', 'snow'),
hearts: has('दिल', 'heart'),
stars: has('तारे', 'सितारे', 'star'),
beat: has('बीट', 'beat'),
glitch: has('ग्लिच', 'glitch'),
bass: has('बास', 'bass'),
echo: has('गूंज', 'गूँज', 'इको', 'echo'),
hall: has('हॉल', 'रीवर्ब', 'reverb'),
slowSong: has('धीमा गाना', 'slowed', 'स्लो गाना'),
from: 0, to: 0, sounds: []
};
const range = t.match(/(\d+)\s*(?:से|to|se)\s*(\d+)\s*(?:सेकंड|सेकेंड|sec)/), first = t.match(/(?:पहले|first|pehle)\s*(\d+)\s*(?:सेकंड|सेकेंड|sec)/);
if (range && Number(range[2]) > Number(range[1])) { fx.from = Number(range[1]); fx.to = Number(range[2]); }
else if (first) fx.to = Number(first[1]);
t.split(/,|।| और | aur | and /).forEach((part) => {
const at = part.match(/(\d+)\s*(?:सेकंड|सेकेंड|sec\w*)\s*(?:पर|पे|par|pe)/);
for (const k in SOUNDS) if (SOUNDS[k].some((w) => part.includes(w))) fx.sounds.push([k, at ? Number(at[1]) : 0.3]);
});
}
function playSound(ac, out, kind) {
const t = ac.currentTime;
const gain = (start, peak, len) => {
const g = ac.createGain();
g.gain.setValueAtTime(0.001, start);
g.gain.exponentialRampToValueAtTime(peak, start + 0.01);
g.gain.exponentialRampToValueAtTime(0.001, start + len);
g.connect(out); return g;
};
const tone = (start, from, to, len, peak) => {
const o = ac.createOscillator();
o.frequency.setValueAtTime(from, start);
o.frequency.exponentialRampToValueAtTime(to, start + len);
o.connect(gain(start, peak, len)); o.start(start); o.stop(start + len);
};
const noise = (start, len, peak, from, to) => {
const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate);
const d = buf.getChannelData(0);
for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
const n = ac.createBufferSource(); n.buffer = buf;
const f = ac.createBiquadFilter(); f.type = 'bandpass';
f.frequency.setValueAtTime(from, start); f.frequency.exponentialRampToValueAtTime(to, start + len);
n.connect(f); f.connect(gain(start, peak, len)); n.start(start);
};
if (kind === 'bell') { tone(t, 1320, 1318, 1.2, 0.5); tone(t, 1980, 1975, 0.8, 0.25); }
if (kind === 'boom') { tone(t, 140, 35, 1, 0.9); noise(t, 0.5, 0.5, 400, 80); }
if (kind === 'whoosh') noise(t, 0.8, 0.8, 300, 4000);
if (kind === 'clap') for (let i = 0; i < 18; i++) noise(t + i * 0.09 + Math.random() * 0.04, 0.07, 0.6, 1600, 1200);
if (kind === 'drum') for (let i = 0; i < 8; i++) tone(t + i * 0.25, i % 2 ? 220 : 130, 60, 0.2, 0.8);
}
function drawExtras(g, W, H, t) {
const spread = (i, n) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
if (fx.rain) {
g.strokeStyle = 'rgba(200,220,255,.5)'; g.lineWidth = 2; g.beginPath();
for (let i = 0; i < 120; i++) { const x = spread(i, 7) * W, y = (spread(i, 311) * H + t * 1400) % H; g.moveTo(x, y); g.lineTo(x - 6, y + 34); }
g.stroke();
}
const fall = (mark, color, n, speed) => {
g.fillStyle = color; g.textAlign = 'center';
for (let i = 0; i < n; i++) {
g.font = (18 + spread(i, 53) * 26) + 'px system-ui';
g.fillText(mark, spread(i, 7) * W + Math.sin(t * 2 + i) * 20, (spread(i, 311) * H + t * speed * (0.6 + spread(i, 97))) % H);
}
};
if (fx.snow) fall('●', 'rgba(255,255,255,.8)', 70, 110);
if (fx.hearts) fall('♥', '#ff4d6d', 30, 160);
if (fx.stars) fall('★', '#f0cc66', 35, 130);
if (fx.flash && t % 3 < 0.15) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, 0, W, H); }
}
function mastering(ac, out) {
const input = ac.createGain();
const eq = (type, freq, gain) => { const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.gain.value = gain; return f; };
const press = (threshold, ratio) => { const c = ac.createDynamicsCompressor(); c.threshold.value = threshold; c.ratio.value = ratio; c.attack.value = 0.005; c.release.value = 0.2; return c; };
const level = ac.createGain(), volume = ac.createGain();
level.gain.value = 1.2;
const chain = [input, eq('highpass', 35, 0), eq('lowshelf', 110, fx.bass ? 10 : 3), eq('peaking', 3000, 2), eq('highshelf', 9000, 3), press(-20, 3), level, press(-3, 20), volume];
chain.reduce((a, b) => (a.connect(b), b));
const analyser = ac.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = 0.3;
volume.connect(out); volume.connect(analyser);
if (fx.echo) {
const d = ac.createDelay(1), back = ac.createGain(); d.delayTime.value = 0.28; back.gain.value = 0.35;
input.connect(d); d.connect(back); back.connect(d); d.connect(chain[1]);
}
if (fx.hall) {
const len = ac.sampleRate * 2, buf = ac.createBuffer(2, len, ac.sampleRate);
for (let ch = 0; ch < 2; ch++) { const data = buf.getChannelData(ch); for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
const room = ac.createConvolver(), wet = ac.createGain(); room.buffer = buf; wet.gain.value = 0.35;
input.connect(room); room.connect(wet); wet.connect(chain[1]);
}
return { input, analyser, volume };
}
const needsPro = () => fx.beat || fx.glitch || fx.echo || fx.hall || fx.slowSong || style === 'fpv' || style === 'neon' || style === 'dream';
const SITE = location.protocol.startsWith('http') ? location.origin + location.pathname : 'https://ssluna.netlify.app/';
