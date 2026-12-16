// api/generate.js
// Vercel serverless function — runs server-side only.
// secret OPENAI_API_KEY located here

export default async function handler(req, res) {
  // Let the GitHub Pages site call this function (CORS).
  res.setHeader('Access-Control-Allow-Origin', 'https://easonpro321.github.io');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST' });
  }

  const { prompt } = req.body || {};

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'Missing "prompt" in request body.' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server is missing OPENAI_API_KEY.' });
  }

  // Tuned for the drawing arm: it has no pen lift (so one unbroken line is
  // ideal), the path finder merges lines that sit close together, and it
  // drops tiny details. So ask for a bold, simple, single-line drawing.
  const plotterPrompt =
    `A continuous single-line drawing of: ${prompt.trim()}. ` +
    `The whole picture is ONE unbroken black line, as if drawn without ever lifting the pen. ` +
    `Very simple and minimal: only the essential shape, drawn with a few smooth, flowing curves, ` +
    `no small details, no texture, no hair or fur strands, no patterns, no text or letters. ` +
    `Never draw double outlines or parallel lines close together; keep every line well apart from the others. ` +
    `One subject only, centered, filling most of the frame, with no background, no ground line, ` +
    `no shadows and no border. Uniform medium-thick black line on a plain white background, ` +
    `no shading, no fill, no gradients.`;

  try {
    const openaiRes = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-image-2.5-flare',
        prompt: plotterPrompt,
        size: '1024x1024',
        n: 1,
      }),
    });

    const data = await openaiRes.json();

    if (!openaiRes.ok) {
      console.error('OpenAI error:', data);
      return res.status(openaiRes.status).json({
        error: data.error?.message || 'Image generation failed.',
      });
    }

    const b64 = data.data?.[0]?.b64_json;
    if (!b64) {
      return res.status(502).json({ error: 'No image returned from OpenAI.' });
    }

    return res.status(200).json({ image: `data:image/png;base64,${b64}` });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Unexpected server error.' });
  }
}
