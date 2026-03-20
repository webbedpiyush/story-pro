# MangaForge MVP

An AI-driven interactive manga and novel creation app with:

- Director Chat (left pane)
- Story Canvas powered by React Flow (right pane)
- 3-panel generation per turn
- Gemini text + image generation through Vercel AI SDK
- In-memory branching DAG state (no database yet)

## Setup

1. Copy env values:

```bash
cp .env.example .env.local
```

2. Set `GOOGLE_GENERATIVE_AI_API_KEY` in `.env.local`.

3. Run the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Notes

- If no Gemini API key is configured, the app falls back to mocked text + generated SVG placeholder images.
- You can override the image model with `GEMINI_IMAGE_MODEL` (defaults to `gemini-2.5-flash-image`).

## Current Scope

- Next.js App Router frontend
- In-memory graph store (Zustand)
- API routes:
  - `POST /api/chat`
  - `POST /api/generate-panels`

Future phases include persistence (Neo4j/PostgreSQL), realtime backend separation, and advanced consistency pipelines.
