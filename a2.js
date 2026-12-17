function qrMatrix(text) {
const data = [...new TextEncoder().encode(text)];
const ECC = [7, 10, 15, 20, 26, 18, 20, 24, 30], BL = [1, 1, 1, 1, 1, 2, 2, 2, 2];
const raw = (v) => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v >= 7) r -= 36; } return r; };
const cap = (v) => Math.floor(raw(v) / 8) - ECC[v - 1] * BL[v - 1];
let ver = 1;
while (ver < 9 && cap(ver) < data.length + 2) ver++;
if (cap(ver) < data.length + 2) return null;
const bits = [], put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
put(4, 4); put(data.length, 8); data.forEach((b) => put(b, 8));
const room = cap(ver) * 8;
put(0, Math.min(4, room - bits.length));
while (bits.length % 8) bits.push(0);
const bytes = [];
for (let i = 0; i < bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8).join(''), 2));
for (let p = 0xEC; bytes.length < cap(ver); p ^= 0xEC ^ 0x11) bytes.push(p);
const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
const d = ECC[ver - 1], div = new Array(d).fill(0); div[d - 1] = 1;
for (let i = 0, root = 1; i < d; i++) { for (let j = 0; j < d; j++) { div[j] = mul(div[j], root); if (j + 1 < d) div[j] ^= div[j + 1]; } root = mul(root, 2); }
const nb = BL[ver - 1], total = Math.floor(raw(ver) / 8), shortN = nb - total % nb, shortLen = Math.floor(total / nb);
const blocks = [];
for (let i = 0, k = 0; i < nb; i++) {
const dat = bytes.slice(k, k + shortLen - d + (i < shortN ? 0 : 1)); k += dat.length;
const r = new Array(d).fill(0);
for (const b of dat) { const f = b ^ r.shift(); r.push(0); div.forEach((c, x) => { r[x] ^= mul(c, f); }); }
if (i < shortN) dat.push(0);
blocks.push(dat.concat(r));
}
const words = [];
for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - d || j >= shortN) words.push(b[i]); });
const n = ver * 4 + 17;
const m = Array.from({ length: n }, () => new Array(n).fill(false)), fn = Array.from({ length: n }, () => new Array(n).fill(false));
const set = (x, y, v) => { m[y][x] = v; fn[y][x] = true; };
for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = cx + dx, y = cy + dy, e = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && y >= 0 && x < n && y < n) set(x, y, e !== 2 && e !== 4); }
if (ver > 1) {
const na = Math.floor(ver / 7) + 2, step = Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2, pos = [6];
for (let p = n - 7; pos.length < na; p -= step) pos.splice(1, 0, p);
pos.forEach((cy, i) => pos.forEach((cx, j) => { if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
}
if (ver >= 7) { let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const v = (ver << 12) | r; for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, b = Math.floor(i / 3), bit = ((v >>> i) & 1) === 1; set(a, b, bit); set(b, a, bit); } }
const format = (mask) => {
let r = (1 << 3) | mask, v = r;
for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
v = ((v << 10) | r) ^ 0x5412;
const bit = (i) => ((v >>> i) & 1) === 1;
for (let i = 0; i <= 5; i++) set(8, i, bit(i));
set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i));
for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i));
set(8, n - 8, true);
};
format(0);
let i = 0;
for (let right = n - 1; right >= 1; right -= 2) {
if (right === 6) right = 5;
for (let vert = 0; vert < n; vert++) for (let j = 0; j < 2; j++) {
const x = right - j, y = ((right + 1) & 2) === 0 ? n - 1 - vert : vert;
if (!fn[y][x] && i < words.length * 8) { m[y][x] = ((words[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
}
}
const rules = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x, y) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
let best = null, bestScore = 1e9;
for (let mask = 0; mask < 8; mask++) {
const t = m.map((row, y) => row.map((v, x) => (!fn[y][x] && rules[mask](x, y) === 0) ? !v : v));
let score = 0;
for (let a = 0; a < n; a++) for (const row of [0, 1]) { let run = 1; for (let b = 1; b < n; b++) { const same = row ? t[b][a] === t[b - 1][a] : t[a][b] === t[a][b - 1]; if (same) { run++; if (run === 5) score += 3; else if (run > 5) score++; } else run = 1; } }
if (score < bestScore) { bestScore = score; best = [mask, t]; }
}
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!fn[y][x]) m[y][x] = best[1][y][x];
format(best[0]);
return m;
}
function makeQR(text) {
const q = qrMatrix(text);
if (!q) return null;
const n = q.length, size = 6, pad = 24;
const c = document.createElement('canvas'); c.width = c.height = n * size + pad * 2;
const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q[r][k]) g.fillRect(pad + k * size, pad + r * size, size, size);
return c;
}
const pack = (text) => btoa([...text.slice(0, 80)].map((ch) => { const n = ch.charCodeAt(0); return n < 128 ? ch : n >= 0x900 && n <= 0x97f ? String.fromCharCode(128 + n - 0x900) : ' '; }).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
const unpack = (code) => { try { return [...atob(code.replace(/-/g, '+').replace(/_/g, '/'))].map((ch) => { const n = ch.charCodeAt(0); return n < 128 ? ch : String.fromCharCode(0x900 + n - 128); }).join(''); } catch (e) { return ''; } };
const templateLink = (text) => SITE + '?t=' + pack(text);
function pickType() {
return ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']
.find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
}
const once = (el, ev) => new Promise((ok, no) => { el.addEventListener(ev, ok, { once: true }); el.addEventListener('error', no, { once: true }); });
async function make() {
if (busy) return;
isPro = planEnd() > Date.now();
if (!isPro && freeOver()) return openPlans('मुफ़्त वाला 1 दिन पूरा हो गया। आगे के लिए रिचार्ज करें।');
if (!isPro && used() >= FREE_PER_DAY) return openPlans(FREE_PER_DAY + ' मुफ़्त वीडियो पूरे हो गए। आगे के लिए रिचार्ज करें।');
if (!media) return note('पहले ＋ दबाकर वीडियो डालें');
const type = pickType();
if (!type) return note('यह ब्राउज़र वीडियो नहीं बना सकता। क्रोम में खोलें।');
busy = true; $('go').disabled = true;
const wish = $('text').value.trim();
readWords(wish);
if (!isPro && needsPro()) { busy = false; $('go').disabled = false; return openPlans('🔒 यह प्रो इफ़ेक्ट है (सिनेमैटिक ड्रोन, बीट, ग्लिच, गूंज, हॉल, नियॉन, सपना)। इसे चलाने के लिए अभी रिचार्ज करें!'); }
const AC = window.AudioContext || window.webkitAudioContext;
const ac = new AC();
let src = null, music = null, lock = null;
try {
await ac.resume();
if (kind === 'video') {
src = document.createElement('video');
src.playsInline = true; src.preload = 'auto';
const ready = once(src, 'loadeddata');
src.src = media.src; src.load();
await ready;
media.pause();
} else {
src = media;
if (!src.complete) await once(src, 'load');
}
const tall = $('tall').checked || (src.videoHeight || src.naturalHeight) > (src.videoWidth || src.naturalWidth);
const W = tall ? 720 : 1280, H = tall ? 1280 : 720;
const c = document.createElement('canvas'); c.width = W; c.height = H;
const g = c.getContext('2d');
const out = ac.createMediaStreamDestination();
const sound = mastering(ac, out), master = sound.input;
if (song) {
music = new Audio(song.url); music.loop = true;
ac.createMediaElementSource(music).connect(master);
if (fx.slowSong) { music.preservesPitch = false; music.playbackRate = 0.85; }
if (kind === 'video') src.muted = true;
} else if (kind === 'video') {
if (fx.mute) src.muted = true;
else ac.createMediaElementSource(src).connect(master);
}
const stream = c.captureStream(30);
out.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: kind === 'video' && src.duration > 60 ? 2500000 : 5000000 });
const chunks = [];
rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
const stopped = new Promise((ok) => { rec.onstop = ok; });
const rate = kind !== 'video' ? 1 : slow ? 0.6 : fx.fast ? 1.6 : 1;
const known = kind === 'video' && isFinite(src.duration) && src.duration > 0;
const from = known ? Math.min(fx.from, Math.max(0, src.duration - 1)) : 0;
let end = known ? Math.min(src.duration, fx.to || src.duration) : 0;
if (known) end = Math.min(end, from + (isPro ? PAID_SECONDS : FREE_SECONDS) * rate);
const total = kind === 'video' ? (known ? (end - from) / rate : 0) : 8;
const pending = fx.sounds.slice();
pending.sort((x, y) => x[1] - y[1]);
const [name, filter, tint] = STYLES[style];
addCode(name + (rate < 1 ? ', धीमा' : rate > 1 ? ', तेज़' : '') + (title ? ', नाम: ' + title : '') + (song ? ', गाना: ' + song.name : ''));
const qr = $('qrOn').checked && wish ? makeQR(templateLink(wish)) : null;
const live = document.createElement('p'); live.id = 'live'; $('code').querySelectorAll('#live').forEach((x) => x.remove()); $('code').append(live);
const bins = new Uint8Array(sound.analyser.frequencyBinCount);
let average = 0, pulse = 0, fading = false, punching = false;
const prev = document.createElement('canvas'); prev.width = W; prev.height = H; const pg = prev.getContext('2d');
const label = document.createElement('p');
$('screen').replaceChildren(c, label);
let start = performance.now();
function draw() {
const t = (performance.now() - start) / 1000;
const sw = src.videoWidth || src.naturalWidth, sh = src.videoHeight || src.naturalHeight;
sound.analyser.getByteFrequencyData(bins);
const low = (bins[1] + bins[2] + bins[3] + bins[4]) / 4;
if (low > average * 1.12 + 8 && pulse < 0.3) pulse = 1; else pulse *= 0.85;
average = average * 0.9 + low * 0.1;
if (total && total - t < 1.2 && !fading) { fading = true; sound.volume.gain.linearRampToValueAtTime(0.001, ac.currentTime + Math.max(0.1, total - t)); }
const fpv = style === 'fpv';
const ramp = fpv ? 0.5 + 0.5 * Math.sin(t * 1.3) : 0;
if (fpv && kind === 'video') src.playbackRate = Math.max(0.25, rate * (0.6 + 1.4 * ramp));
const punchNow = fpv && (t % 2.6) < 0.18;
if (punchNow && !punching) playSound(ac, out, 'whoosh');
punching = punchNow;
const zoom = 1 + (fpv ? 0.06 * ramp + (punchNow ? 0.12 : 0) : 0) + (fx.beat ? pulse * 0.09 : 0) + 0.08 * (total ? Math.min(t / total, 1) : Math.min(t / 20, 1));
g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
g.filter = filter;
g.save();
if (fx.mirror) { g.translate(W, 0); g.scale(-1, 1); }
if (fpv) { g.translate(W / 2, H / 2); g.rotate(Math.sin(t * 0.9) * 0.035 + (punchNow ? 0.03 : 0)); g.translate(-W / 2 + Math.sin(t * 7) * 6, -H / 2 + Math.cos(t * 6) * 6); }
if (fx.shake) g.translate(Math.sin(t * 41) * 12, Math.cos(t * 37) * 12);
const k = Math.max(W / sw, H / sh) * zoom;
g.drawImage(src, (W - sw * k) / 2, (H - sh * k) / 2, sw * k, sh * k);
g.restore();
g.filter = 'none';
if (fpv) {
g.globalAlpha = 0.3 + 0.2 * ramp; g.drawImage(prev, 0, 0); g.globalAlpha = 1;
pg.clearRect(0, 0, W, H); pg.drawImage(c, 0, 0);
g.fillStyle = 'rgba(255,255,255,.07)';
for (let i = 0; i < 160; i++) g.fillRect(Math.random() * W, Math.random() * H, 2, 2);
}
if (tint) { g.fillStyle = tint; g.fillRect(0, 0, W, H); }
const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7);
v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)');
g.fillStyle = v; g.fillRect(0, 0, W, H);
const bar = $('bars').checked || style === 'fpv' ? H * 0.09 : 0;
drawExtras(g, W, H, t);
const glitching = fx.glitch && t % 2 < 0.25;
if (glitching) for (let i = 0; i < 8; i++) { const y = Math.random() * H * 0.95, h = 10 + Math.random() * 50; g.drawImage(c, 0, y, W, h, (Math.random() - 0.5) * 90, y, W, h); }
if (fx.beat && pulse > 0.7) { g.fillStyle = 'rgba(255,240,200,.18)'; g.fillRect(0, 0, W, H); }
if (qr && t < 4) {
const side = Math.min(W, H) * 0.38, x = W - side - 24, y = (bar || 0) + 24;
g.imageSmoothingEnabled = false; g.drawImage(qr, x, y, side, side); g.imageSmoothingEnabled = true;
g.textAlign = 'center'; g.font = 'bold 24px system-ui, sans-serif'; g.fillStyle = '#fff'; g.shadowColor = '#000'; g.shadowBlur = 8;
g.fillText('स्कैन करें, ऐसा वीडियो बनाएँ', x + side / 2, y + side + 30, side + 40); g.shadowBlur = 0;
}
const on = [['beat', 'बीट ' + (pulse > 0.5 ? '●' : '○')], ['rain', 'बारिश'], ['snow', 'बर्फ'], ['hearts', 'दिल'], ['stars', 'तारे'], ['shake', 'हिलाना'], ['mirror', 'आईना'], ['bass', 'बास'], ['echo', 'गूंज'], ['hall', 'हॉल']].filter((x) => fx[x[0]]).map((x) => x[1]);
if (glitching) on.push('ग्लिच');
live.textContent = '▶ ' + t.toFixed(1) + ' से.\nरंग: ' + name + '\nज़ूम: ' + Math.round(zoom * 100) + '%' + (music || (kind === 'video' && !fx.mute) ? '\nआवाज़: मास्टर ' + '▮'.repeat(1 + Math.round(low / 40)) : '') + (on.length ? '\n' + on.join('\n') : '');
while (pending.length && t >= pending[0][1]) playSound(ac, out, pending.shift()[0]);
if (bar) { g.fillStyle = '#000'; g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar); }
g.textAlign = 'center';
if (title && t < 3) {
g.font = 'bold 60px system-ui, sans-serif'; g.fillStyle = '#f0cc66';
g.shadowColor = '#000'; g.shadowBlur = 14;
g.fillText(title, W / 2, H * 0.78, W - 60); g.shadowBlur = 0;
}
if (!isPro) {
g.font = 'bold 34px system-ui, sans-serif'; g.fillStyle = 'rgba(255,255,255,.75)';
g.textAlign = 'right'; g.fillText('SS Luna', W - 24, H - bar - 28);
}
let dark = Math.max(0, 1 - t / 0.7);
if (total) dark = Math.max(dark, 1 - (total - t) / 0.7);
if (dark > 0) { g.fillStyle = 'rgba(0,0,0,' + Math.min(dark, 1) + ')'; g.fillRect(0, 0, W, H); }
label.textContent = 'बन रहा है… ' + (total ? Math.min(99, Math.round(t / total * 100)) + '%' : '') + ' (स्क्रीन बंद न करें)';
}
if (kind === 'video') {
if (Math.abs(src.currentTime - from) > 0.05) { const moved = once(src, 'seeked'); src.currentTime = from; await moved; }
src.playbackRate = rate; await src.play();
}
try { lock = await navigator.wakeLock.request('screen'); } catch (e) {}
if (music) await music.play();
const startedAt = performance.now(); start = startedAt;
draw(); rec.start(500);
await new Promise((ok) => {
const timer = setInterval(() => {
draw();
const t = (performance.now() - start) / 1000;
if (kind === 'video' ? src.ended || (end && src.currentTime >= end - 0.02) : t >= total) { clearInterval(timer); ok(); }
}, 33);
});
rec.stop(); await stopped;
const blob = new Blob(chunks, { type: type.split(';')[0] });
done(blob, type.includes('mp4') ? 'mp4' : 'webm');
} catch (e) {
note('वीडियो नहीं बन पाया। छोटा या दूसरा वीडियो डालकर देखें।');
} finally {
if (music) music.pause();
if (lock) lock.release().catch(() => {});
if (src && kind === 'video') src.pause();
ac.close();
busy = false; $('go').disabled = false;
}
  }
