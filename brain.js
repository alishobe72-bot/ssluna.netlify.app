$('go').onclick = async () => {
const t = $('text').value.trim();
if (t && t.length < 200 && !busy) {
try {
const r = await fetch('/.netlify/functions/brain', { method: 'POST', body: JSON.stringify({ text: t }) });
if (r.ok) { const j = await r.json(); if (j.text) $('text').value = j.text; }
} catch (e) {}
}
make();
};
