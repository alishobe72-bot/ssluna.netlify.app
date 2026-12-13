const MODEL = "https://queue.fal.run/fal-ai/kling-video/v2.6/pro/image-to-video";

export default async (req) => {
  if (req.method !== "POST") return Response.json({ error: "गलत तरीका" }, { status: 405 });
  const body = await req.json();
  if (!process.env.APP_PASSWORD || body.password !== process.env.APP_PASSWORD)
    return Response.json({ error: "पासवर्ड गलत है" }, { status: 401 });

  const headers = { Authorization: "Key " + process.env.FAL_KEY, "Content-Type": "application/json" };
  const safe = (u) => typeof u === "string" && u.startsWith("https://queue.fal.run/");

  if (body.statusUrl) {
    if (!safe(body.statusUrl) || !safe(body.responseUrl))
      return Response.json({ error: "गलत पता" }, { status: 400 });
    const s = await (await fetch(body.statusUrl, { headers })).json();
    if (s.status !== "COMPLETED") return Response.json({ status: s.status });
    const r = await (await fetch(body.responseUrl, { headers })).json();
    return Response.json({ status: "COMPLETED", video: r.video?.url });
  }

  const res = await fetch(MODEL, {
    method: "POST",
    headers,
    body: JSON.stringify({
      prompt: body.prompt,
      start_image_url: body.image,
      duration: "5",
      generate_audio: false
    })
  });
  const data = await res.json();
  if (!res.ok) return Response.json({ error: "वीडियो शुरू नहीं हुआ" }, { status: 500 });
  return Response.json({ statusUrl: data.status_url, responseUrl: data.response_url });
};
