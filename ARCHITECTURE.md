# 20Q (Twenty Questions) – Architecture



### Key Services

- **API/Gateway (HTTP + WS)**: auth, lobby, matchmaking, room lifecycle, WebSocket relay.
- **Game Orchestrator**: state machine per room (turns, timers, scores).
- **LLM Judge/GM**: answers yes/no/unknown/irrelevant using preloaded facts + (optional) RAG over a cached Wikipedia snippet of the target.
- **Content Service**: word catalog (curated JSON + Wikidata/Wikipedia links).
- **Cache/State**: in-memory + Redis (room state, preloaded snippets/facts, rate-limits).
- **Storage**: Postgres (users, results, leaderboards, telemetry), object store (logs/replays).
- **Vector store (optional)**: FAISS/Chroma/pgvector for snippet retrieval if you use RAG.



### Flow per Question

Client → WS → Game Orchestrator → (retrieve snippet/facts from cache) → LLM Judge (yes/no JSON) → Orchestrator updates state → Broadcast to room.

### Latency Budget

- Retrieval (cached): \~10–30 ms
- LLM call (small prompt): 120–500 ms
- Round-trip (EU): 50–100 ms
- Target: ≤400–800 ms per answer.

## Build & Dependency Order

### Package Dependencies

The monorepo uses npm workspaces with the following dependency hierarchy:

```
packages/types (foundation)
├── packages/llm (depends on: types)
├── packages/mcp (depends on: types)
├── apps/api (depends on: types, llm)
└── apps/web (depends on: types)
```

### Build Order

For clean rebuilds, packages must be built in dependency order:

```bash
# 1. Clean all build artifacts
find . -name "dist" -type d -exec rm -rf {} + 2>/dev/null || true
find . -name "*.tsbuildinfo" -type f -delete 2>/dev/null || true

# 2. Build in dependency order
cd packages/types && npm run build      # Foundation types
cd ../llm && npm run build             # LLM utilities
cd ../../apps/api && npm run build     # API server
cd ../web && npm run build             # React frontend
cd ../../packages/mcp && npm run build # MCP agents (if functioning)
```

### Incremental Builds

For development, TypeScript's incremental compilation handles dependencies:

```bash
npm run build    # Builds all packages in correct order
npm run dev      # Starts development servers with watch mode
```

### TypeScript Configuration Issues

**Module Resolution**: The web app uses `moduleResolution: "node"` instead of `"bundler"` in tsconfig.json. While Vite supports bundler resolution at runtime, TypeScript's type checker requires node resolution to properly find module declarations like `react-router-dom`. This is a common issue in Vite projects where build-time and type-check configurations diverge.

**Key Points:**
- Vite handles bundler resolution during development/build
- TypeScript type checker needs node resolution for external packages
- `allowImportingTsExtensions` should be disabled for type checking
- Clean rebuilds reveal these configuration mismatches that incremental builds mask

### Development vs Production Module Resolution

**Problem**: Currently development mode imports compiled dist files from packages, requiring manual rebuilds when changing dependencies. This slows development iteration and prevents instant debugging.

**Solution**: Conditional exports with TypeScript project references enable dual-mode resolution:
- **Development Mode**: Package imports resolve to source files (src/) for instant changes
- **Production Mode**: Package imports resolve to compiled files (dist/) for optimized performance

**Implementation Strategy**:
```json
// Package exports configuration
"exports": {
  ".": {
    "types": "./dist/index.d.ts",
    "development": "./src/index.ts",    // Development condition
    "import": "./dist/index.js"         // Production default
  }
}
```

**Development Workflow**:
- Start with `tsx --conditions=development` to activate development condition
- Package imports automatically resolve to source files
- Changes in any package are immediately available without rebuilds
- TypeScript project references handle build ordering

**Production Workflow**:
- Build with `tsc -b` using project references for dependency order
- Start with `node` (no development condition)
- All imports resolve to optimized compiled files
- No source file dependencies in production

**Frontend Port Configuration**:
- **Development Mode**: Vite dev server runs on port 5173 (`vite dev`)
- **Production Mode**: Vite preview server runs on port 4173 (`vite preview`)
- **API Server**: Always runs on port 3000 (both development and production)
- This port separation allows running both dev and production modes simultaneously for testing

## Packages & Libraries (TypeScript-First)

### Backend

- Runtime: Node.js (Fastify or NestJS)
- WebSockets: `ws` or `socket.io`
- State & queues: Redis (`ioredis`), optional BullMQ
- DB: Postgres (`pg` / Prisma ORM)
- Auth: `passport` or JWT (`jsonwebtoken`)
- LLM: OpenAI SDK (or `@anthropic-ai/sdk`), LangChain (optional)
- Retrieval (optional): `pgvector`, `faiss-node`, or `chromadb`
- Schema validation: `zod`
- Rate limiting: `rate-limiter-flexible`
- Telemetry: `pino`, `opentelemetry`, `prom-client`

### Frontend

- React + Vite
- State: Zustand / Redux Toolkit
- UI: Tailwind + shadcn/ui
- Realtime: `socket.io-client` or native WS
- Forms/validation: React Hook Form + Zod
- Animations: Framer Motion
- Optional: XState for mirrored client/server state machines

## Multiplayer Design

### Room Model

- Lobby lists open rooms; players can Create, Join, or Spectate.
- Roles: Host, Players, Spectators.
- Turn order: round-robin or free ask with cooldown.
- Anti-spam: per-user WS rate limit, per-room Q throttle.
- Scoring: 100 − 3×(questions used); bonus for early guess.
- Fairness: GM never reveals word; guesses via dedicated action.

### Message Protocol (WS)

- `room.join`, `room.state`, `round.start`, `question.submit`, `answer.emit`, `guess.submit`, `round.end`, `chat.post`
- All payloads validated with Zod, versioned.

### Persistence

- Save round summary: secret word, Q/A log, winner, duration.

## LLM Prompt & RAG (Minimal + Safe)

### Preload Step

- Pick word → fetch facts + snippet → cache in Redis.

### Answering Step

- System prompt: strict arbiter, JSON output `{answer, note?}`
- User prompt: includes facts, snippet, question.
- Validate JSON; timeout fallback → `unknown`.

### Hallucination Controls

- Small context window (≤1–2 KB)
- Force discrete labels
- Confidence check → downgrade to `unknown` if unsupported

## Game UI

### Top Bar

- Room code, timer, question count, remaining questions.

### Main Panel

- Animated answer card
- Known facts as chips
- Question log

### Right Sidebar

- Turn queue
- Players list with scores
- Guess input
- Hint token (optional)

### Modals

- Start round setup
- End round reveal

### Mobile

- Bottom dock for Ask / Guess / Chat

## Game Flow (UX)

1. Start page → Play/Create Room → Lobby
2. Host starts round → Preload target
3. Players take turns asking → LLM answers
4. Correct guess or Q limit reached → End screen
5. Play again or exit

## Data Shapes

```ts
User { id, name, createdAt }
Room { id, code, isPublic, hostId, settingsJson, createdAt }
Round { id, roomId, wordId, startedAt, endedAt, winnerUserId, statsJson }
Word { id, text, sourceUrl, factsJson, snippet, createdAt }

RoomState { players[], spectators[], turnIndex, cooldowns }
RoundState { wordId, facts, snippet, remaining, qLog[], guesses[], startedAt }
```

## Scaling & Ops

- Horizontal scale: stateless API pods; sticky WS or Redis Pub/Sub.
- Shards: room affinity.
- Observability: latency, error rates, token usage.
- Abuse controls: profanity filter, rate limits, captcha.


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
  - Curated word catalog with facts JSON, Wikipedia URL.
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
model Word { id String @id; text String; sourceUrl String; facts Json; snippet String; createdAt DateTime @default(now()) }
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

- **System**: "Strict yes/no arbiter. Use ONLY provided FACTS + SNIPPET. Output JSON {answer: yes|no|unknown|irrelevant, note?}. Prefer unknown if unsupported. Never reveal the target."
- **User (per Q)**: include compact facts, a ≤1–2 KB snippet window, and the question.
- **Validation**: Zod schema; timeout fallback → `unknown`; low‑confidence retrieval → `unknown`.
- **Cost control**: tiny outputs; reuse system prompt; per-room cached context.

### Prompt Management

**All LLM prompts must be stored in separate `.prompt.txt` files** in `packages/llm/src/prompts/` directory:

- **Rationale**: Separates prompt engineering from code logic, enables easier prompt iteration and version control
- **Format**: Plain text files with `{placeholder}` variables for dynamic content  
- **Naming**: Descriptive names like `questionValidator.prompt.txt`, `gamemaster.prompt.txt`
- **Loading**: Use `readFileSync()` to load prompts at runtime and replace placeholders
- **Example**: `questionValidator.prompt.txt` contains the question validation prompt with `{question}` placeholder

This approach keeps prompts maintainable and allows non-developers to iterate on prompt engineering.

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

## Text-to-Speech (TTS) Architecture

### Design Decision: Backend-Initiated TTS Broadcasting

**Architecture**: Backend generates TTS audio once per answer and broadcasts to all room participants, rather than frontend-initiated per-user requests.

**Rationale**:
- **Cost Efficiency**: Generate TTS audio once per question instead of N times (where N = number of players wanting TTS)
- **Bandwidth Optimization**: Single generation with broadcast distribution
- **Consistency**: All players receive audio simultaneously with identical timing
- **Simplicity**: Room-level TTS setting managed by host, backend already knows room configuration

### TTS Flow

1. **Question Answered**: LLM provides answer to question
2. **TTS Check**: Backend checks `room.settings.ttsEnabled` and player type
3. **Audio Generation**: If enabled, generate TTS audio once using room's language setting
4. **Broadcast**: Send `tts:audio` event to all room participants with audio data
5. **Client Playback**: Frontend receives audio and plays automatically

### TTS Filtering Rules

- **Room Setting**: Only generate TTS if `room.settings.ttsEnabled` is `true`
- **AI Agents**: Skip TTS for players with "AI-" prefix in their name
- **System Messages**: Skip TTS for non-player generated content (if any)

### Implementation Details

**Backend (`apps/api/src/services/socket.ts`)**:
- After LLM generates answer, check TTS eligibility
- Call `generateTTSAudio()` with question + answer + player name
- Use room's language setting from `room.settings.language`
- Broadcast audio as base64 encoded data via `tts:audio` event

**Frontend (`apps/web/src/components/QuestionAnswerItem.tsx`)**:
- Remove TTS generation logic from component
- Add socket listener for `tts:audio` events
- Auto-play received audio data
- Show TTS playing indicator during playback

**TTS Service (`packages/llm/src/textToSpeech.ts`)**:
- Accept room language parameter instead of per-request language
- Format text as: `"Is it alive? Yes, Alice"` (question + answer + player name)
- Return audio buffer for broadcasting

### Benefits

- **Performance**: Single TTS generation per answer vs multiple per-user generations
- **Cost Control**: Reduces OpenAI TTS API usage by factor of room size
- **User Experience**: Synchronized audio playback across all players
- **Server Efficiency**: Centralized TTS processing and distribution

## Tech Stack Summary

- **Backend**: Node.js, Fastify, Socket.IO (or `ws`), Prisma, Redis, Postgres, OpenAI SDK, optional LangChain.
- **Frontend**: React, Vite, Tailwind, shadcn/ui, Zustand, Framer Motion.
- **Infra**: Docker, K8s (or Fly.io/Render for MVP), GitHub Actions CI, Playwright E2E.
- **TTS**: OpenAI Text-to-Speech API with backend-initiated broadcasting

## Milestones

1. **MVP Single‑Room**: local hotseat, curated words, no RAG.
2. **Multiplayer**: rooms, scoring, leaderboards; Redis state.
3. **RAG Preload**: wiki snippet fetch + attribute extractor; strict grounding.
4. **Polish**: mobile‑first UI, animations, enhanced UX.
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
│  │  │  │  ├─ content/        # word picker and management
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
│  │  │  ├─ prompts/           # *.prompt.txt files for all LLM prompts (see note below)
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


