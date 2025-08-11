
# 20Q (Twenty Questions) – Architecture

## High-Level Components

- **Web Client (React + Vite)**
  - Real-time via WebSocket.
  - Views: Lobby, Room, Round, Results.
  - Local state (Zustand); UI (Tailwind + shadcn/ui); animations (Framer Motion).
- **API Gateway (Fastify)**
  - REST for auth/profile/leaderboards; WS for room events.
  - JSON schema validation with Zod; pino logs; rate limits.
- **Game Orchestrator (Node service)**
  - Room lifecycle + round state machine; timers; scoring; anti‑spam.
  - Publishes WS events; persists summaries to Postgres.
- **LLM GM Service**
  - Preloads target word assets (facts + wiki snippet) on round start.
  - Per question: returns `{ answer: yes|no|unknown|irrelevant, note? }` in strict JSON.
  - Uses OpenAI SDK (small model) + guardrails (schema validation, timeouts).
- **Content Service**
  - Curated word catalog with categories/difficulty, facts JSON, Wikipedia URL.
  - Optional on-demand RAG (vector search over pre-indexed wiki subset).
- **State/Cache**: Redis for ephemeral room/round state and preloaded assets.
- **DB**: Postgres (Prisma) for users, rooms, rounds, leaderboards.
- **Vector Store (optional)**: pgvector/FAISS/Chroma for RAG fallback.

## Data Model (sketch)

```ts
// Postgres (Prisma-inspired)
model User { id String @id @default(cuid()); name String; createdAt DateTime @default(now()) }
model Room { id String @id @default(cuid()); code String @unique; isPublic Boolean; hostId String; settings Json; createdAt DateTime @default(now()) }
model Round { id String @id @default(cuid()); roomId String; wordId String; startedAt DateTime; endedAt DateTime?; winnerUserId String?; stats Json }
model Word { id String @id; text String; category String; difficulty Int; sourceUrl String; facts Json; snippet String; createdAt DateTime @default(now()) }
```

## WebSocket Events (v1)

- `room.join` → server broadcasts `room.state` (players, spectators, settings)
- `round.start` (host only) → preload assets; broadcast `round.state`
- `question.submit` (player turn) → LLM GM answers → `answer.emit`
- `guess.submit` (any player, limited) → server validates → `round.end` if correct
- `round.end` → reveal target, stats, scores; option to `round.start` again
- `chat.post` → lightweight room chat (filtered)

*All payloads validated with Zod; server enforces cooldowns + rate limits.*

## Round State Machine (server)

States: `idle → preloading → active → concluded`.

- **preloading**: pick word → fetch facts + snippet → cache in Redis.
- **active**: N questions max, timer ticking; per turn enforce rate limits.
- **concluded**: persist summary; clear ephemeral state; ready for next start.

## LLM Prompting & Guardrails

- **System**: “Strict yes/no arbiter. Use ONLY provided FACTS + SNIPPET. Output JSON {answer: yes|no|unknown|irrelevant, note?}. Prefer unknown if unsupported. Never reveal the target.”
- **User (per Q)**: include compact facts, a ≤1–2 KB snippet window, and the question.
- **Validation**: Zod schema; timeout fallback → `unknown`; low‑confidence retrieval → `unknown`.
- **Cost control**: tiny outputs; reuse system prompt; per-room cached context.

## Performance Targets

- Preload: ≤300 ms.
- Per answer: p50 ≤ 400 ms, p95 ≤ 800 ms (retrieval <60 ms, model <500 ms).

## Security & Abuse Controls

- WS auth token; room codes for private rooms.
- Per‑IP and per‑user rate limits; profanity filter in chat/guesses.
- Input sanitization; server-side schema validation; replay protection.

## Deployment

- **API + Orchestrator**: stateless pods (K8s), sticky WS via session affinity or Redis Pub/Sub fanout.
- **Redis**: single primary (MVP), plan for cluster.
- **Postgres**: managed service; daily backups.
- **CDN**: static assets (client) via CDN; images lazy‑loaded.

## Observability

- Metrics: answer latency p50/p95, error rate, token usage, cache hit %, active rooms.
- Tracing: request → orchestrator → LLM GM spans; sampled.
- Logs: structured (pino), correlation IDs per round.

## Tech Stack Summary

- **Backend**: Node.js, Fastify, Socket.IO (or `ws`), Prisma, Redis, Postgres, OpenAI SDK, optional LangChain.
- **Frontend**: React, Vite, Tailwind, shadcn/ui, Zustand, Framer Motion.
- **Infra**: Docker, K8s (or Fly.io/Render for MVP), GitHub Actions CI, Playwright E2E.

## Milestones

1. **MVP Single‑Room**: local hotseat, curated words, no RAG.
2. **Multiplayer**: rooms, scoring, leaderboards; Redis state.
3. **RAG Preload**: wiki snippet fetch + attribute extractor; strict grounding.
4. **Polish**: categories/difficulty, mobile‑first UI, animations.
5. **Scale**: ranked play, seasons, telemetry‑driven word tuning.



# Monorepo Folder Structure

A pragmatic structure using **npm workspaces** (no Turborepo, no Prettier). ESLint handles both linting **and** formatting via autofix rules.

```text
20q/
├─ package.json                # npm workspaces + scripts (root)
├─ tsconfig.base.json          # base TS config for all packages
├─ .editorconfig
├─ .eslintignore
├─ .gitignore
├─ .nvmrc
├─ .env.example                # sample envs (no secrets)
├─ README.md
│
├─ apps/
│  ├─ web/                     # React client (Vite)
│  │  ├─ src/
│  │  │  ├─ app/               # routes/layouts, router
│  │  │  ├─ components/        # UI components (imports from @20q/ui too)
│  │  │  ├─ features/          # domain slices (lobby, room, round)
│  │  │  ├─ hooks/
│  │  │  ├─ stores/            # Zustand stores
│  │  │  ├─ lib/               # client utils (socket client, analytics)
│  │  │  ├─ styles/
│  │  │  └─ main.tsx
│  │  ├─ public/
│  │  ├─ index.html
│  │  ├─ vite.config.ts
│  │  ├─ tsconfig.json
│  │  ├─ package.json
│  │  └─ tests/                # RTL unit tests + Playwright e2e (can be top-level too)
│  │
│  ├─ api/                     # Fastify gateway + orchestrator
│  │  ├─ src/
│  │  │  ├─ server.ts          # bootstrap (Fastify + WS)
│  │  │  ├─ config/            # env schema (zod), config loader
│  │  │  ├─ modules/
│  │  │  │  ├─ auth/
│  │  │  │  ├─ room/
│  │  │  │  ├─ round/          # state machine, timers, scoring
│  │  │  │  ├─ chat/
│  │  │  │  └─ leaderboard/
│  │  │  ├─ ws/                # socket event handlers (zod-validated)
│  │  │  ├─ services/
│  │  │  │  ├─ gm/             # LLM GM client + guardrails
│  │  │  │  ├─ content/        # word picker, difficulty, categories
│  │  │  │  ├─ cache/          # Redis adapters
│  │  │  │  ├─ db/             # Prisma client
│  │  │  │  └─ telemetry/      # metrics, tracing
│  │  │  ├─ prisma/
│  │  │  │  ├─ schema.prisma
│  │  │  │  └─ migrations/
│  │  │  ├─ routes/            # REST endpoints (health, leaderboards)
│  │  │  └─ types/
│  │  ├─ tsconfig.json
│  │  ├─ package.json
│  │  └─ tests/                # Jest unit + integration (supertest)
│  │
│  └─ worker/                  # optional: background jobs (BullMQ) for preloads
│     ├─ src/
│     ├─ tsconfig.json
│     └─ package.json
│
├─ packages/
│  ├─ ui/                      # shared design system (shadcn wrappers)
│  │  ├─ src/
│  │  ├─ tsconfig.json
│  │  └─ package.json
│  │
│  ├─ types/                   # cross-app TypeScript types (WS contracts)
│  │  ├─ src/index.ts          # e.g., RoomState, RoundEvents, Zod schemas
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  │
│  ├─ game-logic/              # pure logic: scoring, state machine, validators
│  │  ├─ src/
│  │  │  ├─ machine/           # xstate or custom FSM
│  │  │  ├─ judge/             # yes/no/unknown labeling policy
│  │  │  ├─ schemas/           # zod message payloads
│  │  │  └─ utils/
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  │
│  ├─ content/                 # curated word lists, seeds, importers
│  │  ├─ src/
│  │  │  ├─ seeds/
│  │  │  ├─ importers/         # Wikidata/Wikipedia fetchers
│  │  │  └─ index.ts
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  │
│  ├─ llm/                     # LLM prompts, guardrails, small wrappers
│  │  ├─ src/
│  │  │  ├─ prompts/
│  │  │  ├─ guardrails/        # zod schemas, validators, timeouts
│  │  │  └─ clients/           # OpenAI client, LangChain adapters (optional)
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  │
│  ├─ retrieval/               # optional RAG: vector store adapters
│  │  ├─ src/
│  │  │  ├─ stores/            # pgvector/faiss/chroma
│  │  │  ├─ indexers/          # chunking, embedding pipeline
│  │  │  └─ retrievers/
│  │  ├─ package.json
│  │  └─ tsconfig.json
│  │
│  └─ config/                  # shared ESLint + TS configs
│     ├─ eslint/.eslintrc.cjs  # central ESLint rules (formatting via autofix)
│     ├─ ts/tsconfig.base.json
│     └─ package.json
│
├─ infra/
│  ├─ docker/                  # Dockerfiles for api, web, worker
│  ├─ k8s/                     # manifests/helm charts
│  ├─ terraform/               # (optional) cloud infra
│  └─ scripts/                 # deploy, db migrate/seed, smoke tests
│
├─ .github/
│  └─ workflows/
│     ├─ ci.yml                # lint, typecheck, unit tests
│     └─ e2e.yml               # build, spin ephemeral env, Playwright
│
└─ tests-e2e/                  # shared Playwright tests (against built app)
```

## Workspace configuration (root `package.json`)

```json
{
  "name": "20q",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "build": "npm run -ws build",
    "dev": "npm run -ws dev",
    "lint": "npm run -ws lint",
    "lint:fix": "npm run -ws lint:fix",
    "typecheck": "npm run -ws typecheck",
    "test": "npm run -ws test",
    "e2e": "npm run -ws e2e"
  }
}
```

## ESLint as formatter

Use ESLint with autofixable style rules instead of Prettier.

- **Shared config (**``**)**
  - `@typescript-eslint/eslint-plugin` + `parser`
  - `eslint-plugin-import`, `eslint-plugin-unicorn`, `eslint-plugin-promise`
  - `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`
  - **Formatting rules**: indent, quotes, semi, comma-dangle, max-len (soft), object-curly-newline, space-before-function-paren, arrow-parens, etc.
  - `overrides` per package (Node vs browser)
- **Per workspace scripts**
  - `"lint": "eslint 'src/**/*.{ts,tsx}'"`
  - `"lint:fix": "eslint 'src/**/*.{ts,tsx}' --fix"`

> Note: ESLint can handle most formatting with `--fix`. If you later want stricter formatting, consider adding **Biome** (optional), but per your request we’ll stick to ESLint only.

## Notes & Rationale

- **npm workspaces**: yes—fully supported; root scripts use `npm run -ws <script>` to fan out.
- Removed **Turborepo** and **Prettier**; the repo stays simple and dependency-light.
- Centralized ESLint/TS configs in `packages/config` to keep rules consistent.
- Everything else (types/game-logic/llm/retrieval) remains the same layout as before.

## First tasks (updated)

1. Initialize npm workspaces at root and create `packages/config` with ESLint + TS base.
2. Wire each workspace to extend the shared configs.
3. Scaffold `apps/api` and `apps/web` with `lint`, `lint:fix`, `dev`, `build` scripts.
4. Add a root `lint` GitHub Action that runs `npm ci && npm run lint && npm run typecheck`.
5. Add basic WS round-trip to prove the monorepo wiring.


