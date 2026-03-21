# MangaForge MVP

An AI-driven interactive manga and novel creation app with:

- Director Chat (left pane)
- Story Canvas powered by React Flow (right pane)
- 3-panel generation per turn
- Gemini text + image generation through Vercel AI SDK
- In-memory branching DAG state (no database yet)

## Setup

1. Frontend env:

```bash
cp .env.example .env.local
```

2. Backend env:

```bash
cp backend/.env.example backend/.env
```

3. Set `GOOGLE_GENERATIVE_AI_API_KEY` in `backend/.env`.

4. Install dependencies:

```bash
npm install
cd backend && npm install && cd ..
```

5. Run frontend + backend together:

```bash
npm run dev:all
```

Open [http://localhost:3000](http://localhost:3000).

## Notes

- Frontend calls backend at `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:8787`).
- Backend image model is controlled by `GEMINI_IMAGE_MODEL` (default `gemini-2.5-flash-image`).

## Current Scope

- Next.js App Router frontend (`/`)
- Separate Node/Express backend (`backend/src/server.mjs`)
- In-memory graph store (Zustand)
- Backend routes:
  - `POST /v1/chat`
  - `POST /v1/generate-panels`

Future phases include persistence (Neo4j/PostgreSQL), realtime backend separation, and advanced consistency pipelines.
