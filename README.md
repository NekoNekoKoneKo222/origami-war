# Infinite Pixel Brawl – Render edition

## Render (existing olo service)
- Node Web Service, main branch, root directory blank
- Build: `npm install --include=dev && npm test && npm run build`
- Start: `npm start`
- Health check: `/healthz`
- Environment: `GEMINI_API_KEY` (your secret), `GEMINI_MODEL` (optional, default `gemini-2.5-flash`). Render supplies PORT automatically. No secret belongs in GitHub.
- Existing service already has the above build/start/health check settings and auto-deploy enabled.

## Local
Node 22+: `npm install`, `npm test`, `npm run build`, `npm start`. Open http://localhost:3035. Set GEMINI_API_KEY in your shell to enable actual Gemini creation. For two-device play use a reachable server and open the same URL on both devices. Quick Match or the same friend room code, then the host presses Start (at least two humans). CPU battle works without an AI key.

## AI creation
Gemini produces structured fighter stats, all eight ability types, 24x24 pixel-art palette and grid, and three bounded motion poses per attack (anticipation, impact, recovery). No arbitrary generated code runs. Art and moves are saved and shared as structured fighter data. A server-side API key is mandatory for AI creator actions; built-in fighters remain usable. This is pixel-art data generation, not a photorealistic image or video API. Motion uses position/angle/stretch transforms, not a separate hand-drawn animation sheet.

## Networking limitations
Host simulates the match, other clients send inputs and receive snapshots (20 Hz target). Server validates lobby data and forwards state; it is not a fully authoritative anti-cheat simulation. Disconnecting host ends online match; room state is in memory. Real-browser multiplayer and Gemini output require deployment testing; local tests cover data validation and compilation. Render free tier may cold-start. Phaser and original Pillowfort libraries use the original CDN URLs.
