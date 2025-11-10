# 🚇 Commute Co‑Pilot — 30‑45 min design challenge

**Goal:** Enhance the commuter experience by making commute time more valuable or enjoyable.

**Concept:** *Focus Pods* — tiny, mood‑aware sessions (Productive / Learn / Relax / Social) that fit the remaining ride time. Each pod bundles 2‑3 micro‑tasks, a listening/reading recommendation, a focus technique, and a countdown timer. Finish with a one‑line reflection to build habit.

## Deliverables
1) **Working prototype**
   - Backend: Node/Express (`/server`)
   - Frontend: Vite + React (`/client`)
   - Run locally with the commands below.

2) **AI chat/process**
   - I used ChatGPT to co‑design the feature, scaffold the full‑stack code, and refine UX copy. See `process.md` for a short trace.

3) **Brief insight (3–4 sentences)**
   > Commuters have predictable, bounded time windows. By packaging small, context‑aware “Focus Pods,” we turn idle minutes into micro‑wins: finishing 3 quick tasks, learning 1 idea, or decompressing. The countdown reduces decision fatigue and nudges completion. A reflection line cements the habit loop.

---

## Quickstart
Prereqs: Node 18+

```bash
# Terminal 1 — backend
cd server
npm i
npm run dev   # http://localhost:5050

# Terminal 2 — frontend
cd client
npm i
npm run dev   # http://localhost:5173
```

The frontend proxies `/api/*` requests to the backend in dev (see `vite.config.js`). No keys required.

### Optional: enable OpenAI later
- Add a `.env` in `server/` (see `.env.example`) with `OPENAI_API_KEY=...`
- Extend `/api/suggestions` to call the model and blend results with rule‑based fallbacks.

## Notes
- Storage is **in‑memory** (stateless prototype). For persistence, swap in SQLite or a hosted KV later.
- All external links (YouTube/Google/Reddit searches) are **safe defaults** to avoid API setup.
- Accessibility: large touch targets, strong contrast, keyboard‑friendly controls.
