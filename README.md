# Muchi Drawing Machine — Site

This is the site that complements the Robot Muchi Drawing Arm. A user types
a description, AI generates a clean line-art image, and (once wired up) the
arm draws it out one continuous stroke at a time.

## How it's built

- `index.html` — the frontend. Plain HTML/CSS/JS, no build step.
- `api/generate.js` — a serverless function (runs on Vercel) that calls the
  OpenAI Images API server-side, so the API key never reaches the browser.

## Local setup

1. Install the [Vercel CLI](https://vercel.com/docs/cli): `npm i -g vercel`
2. Copy `.env.example` to `.env` and add your real OpenAI API key.
3. Run `vercel dev` in this folder to run it locally at `localhost:3000`.

## Deploying

1. Push this repo to GitHub (already done if you're reading this on GitHub).
2. Go to [vercel.com](https://vercel.com), sign in with GitHub, and import
   this repo ("Add New Project").
3. In the project's **Settings → Environment Variables**, add:
   - `OPENAI_API_KEY` = your real key
4. Deploy. Vercel gives you a live URL, and auto-redeploys on every push to
   `main`.

## Next step: connecting the physical arm

The "Send to Muchi" button in `index.html` is currently a placeholder
(`sendBtn` click handler). Once the arm has its own control endpoint —
whether that's a local server, a serial/WebSocket bridge, or another API
route — wire that button to send the generated image (or converted
plotter coordinates) to it.
