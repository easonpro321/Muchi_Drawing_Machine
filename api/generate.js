// api/generate.js
// Vercel serverless function — runs server-side only.
// This is where the secret OPENAI_API_KEY lives. It never reaches the browser.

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

  // Bias the generation toward something a pen plotter / drawing arm can
  // actually trace: single-weight black line art, no shading, no gradients.
  const plotterPrompt =
    `Simple black and white line art of: ${prompt.trim()}. ` +
    `Clean single-weight continuous outlines only, no shading, no gradients, ` +
    `no fill, no hatching, minimal detail, white background, vector line drawing ` +
    `style suitable for a pen plotter to trace.`;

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
