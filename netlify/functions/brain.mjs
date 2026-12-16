const WORDS = `रंग (सिर्फ़ एक): सिनेमैटिक ड्रोन, कार्टून, काला सफ़ेद, पुराना, सुनहरा, चमकीला, नियॉन, ठंडा, गर्म, ड्रामा, सपना, सिनेमा
इफ़ेक्ट: धीमा, तेज़, आईना, हिलाओ, फ्लैश, आवाज़ बंद, बारिश, बर्फ, दिल, तारे, बीट, ग्लिच, बास, गूंज, हॉल, धीमा गाना
आवाज़ें: घंटी, धमाका, सीटी, ताली, ढोल. समय के साथ लिखें, जैसे: 5 सेकंड पर घंटी
कटाई: पहले 10 सेकंड, या 10 से 40 सेकंड
नाम (शुरू में लिखा नाम): नाम: शादी`;

export default async (req) => {
  const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  if (req.method !== 'POST') return reply({ error: 'POST' }, 405);
  let text = '';
  try { text = String((await req.json()).text || '').trim().slice(0, 200); } catch (e) {}
  if (!text) return reply({ error: 'खाली' }, 400);
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY || '' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: 'तुम वीडियो एडिटिंग ऐप का दिमाग़ हो। उपयोगकर्ता की बात को सिर्फ़ नीचे के शब्दों में, कॉमा से अलग करके लिखो। कोई और शब्द मत जोड़ो। जो शब्द मेल न खाए उसे छोड़ दो। अगर कुछ भी मेल न खाए तो "सिनेमा" लिखो।\n' + WORDS }] },
      contents: [{ role: 'user', parts: [{ text }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: { type: 'OBJECT', properties: { text: { type: 'STRING' } }, required: ['text'] }, temperature: 0.2 }
    })
  });
  if (!res.ok) return reply({ error: 'दिमाग़ अभी व्यस्त है' }, 502);
  try {
    const data = await res.json();
    const out = JSON.parse(data.candidates[0].content.parts[0].text).text;
    return reply({ text: String(out).slice(0, 120) });
  } catch (e) { return reply({ error: 'समझ नहीं आया' }, 502); }
};
