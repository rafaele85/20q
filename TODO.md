# 20Q Implementation TODO

## Phase 1: Foundation Setup (Iterations 1-5)

### ✅ Iteration 1: Initialize Monorepo Structure
**Goal**: `npm install` and `npm run lint` work from root directory
- [x] Create root package.json with npm workspaces
- [x] Create .gitignore, .nvmrc, tsconfig.base.json
- [x] Setup basic folder structure (apps/, packages/, infra/)

### ✅ Iteration 2: Shared Configuration
**Goal**: All packages extend shared ESLint config and pass `npm run typecheck`
- [x] Create packages/config with ESLint and TypeScript base configs
- [x] Configure ESLint rules (formatting + linting)
- [x] Setup workspace-level scripts

### ✅ Iteration 3: API App Scaffold
**Goal**: `curl localhost:3000/health` returns 200 OK when running `npm run dev`
- [x] Create apps/api with Fastify server
- [x] Setup TypeScript, package.json, basic folder structure
- [x] Add health check endpoint

### ✅ Iteration 4: Web App Scaffold  
**Goal**: Navigate to localhost:5173 shows "20Q Game" homepage
- [ ] Create apps/web with Vite + React
- [ ] Setup TypeScript, package.json, Tailwind CSS
- [ ] Add basic routing and home page

### ✅ Iteration 5: Shared Types Package
**Goal**: Import and use RoomState type in both apps/api and apps/web
- [ ] Create packages/types for WebSocket contracts
- [ ] Define RoomState, RoundState, WebSocket event types
- [ ] Export Zod schemas for validation

## Phase 2: Core Game Logic (Iterations 6-12)

### ✅ Iteration 6: Database Schema
**Goal**: `npx prisma db push` creates tables, `npx prisma studio` shows empty User/Room/Round/Word tables
- [ ] Add Prisma to apps/api
- [ ] Define User, Room, Round, Word models
- [ ] Create initial migration

### ✅ Iteration 7: Basic WebSocket Connection
**Goal**: Browser console shows "Connected to server" and server logs "Client connected"
- [ ] Add Socket.IO to api and web
- [ ] Implement connection/disconnect handling
- [ ] Add basic ping/pong to verify connection

### ✅ Iteration 8: Room Management
**Goal**: Create room via WebSocket, join with room code, see "Player joined" message
- [ ] Implement room creation and joining
- [ ] Add room state management with Redis
- [ ] Basic room event broadcasting

### ✅ Iteration 9: Round State Machine
**Goal**: Host starts round, state transitions from "idle" → "active", 20-question timer starts
- [ ] Create round FSM (idle → preloading → active → concluded)
- [ ] Add timer management
- [ ] Implement turn order logic

### ✅ Iteration 10: Question/Answer Flow
**Goal**: Player asks "Is it alive?", receives mock "Yes" answer, question appears in history
- [ ] Add question submission handling
- [ ] Basic answer validation and broadcasting
- [ ] Question history tracking

### ✅ Iteration 11: Guess Submission
**Goal**: Player guesses correct word, round ends with "You won!" message
- [ ] Implement guess submission logic
- [ ] Add win condition checking
- [ ] Basic scoring system

### ✅ Iteration 12: LLM GM Service
**Goal**: Ask "Is it edible?" about "apple", get real OpenAI response "Yes"
- [ ] Create packages/llm with OpenAI integration
- [ ] Implement basic GM prompting
- [ ] Add guardrails and timeout handling

## Phase 3: Content & UI (Iterations 13-18)

### ✅ Iteration 13: Word Content System
**Goal**: Start round, random word selected from Animals/Easy category, stored in database
- [ ] Create packages/content with word catalog
- [ ] Add categories and difficulty levels
- [ ] Seed basic word database

### ✅ Iteration 14: Game UI Components
**Goal**: Styled lobby shows players list, join/create room buttons, category selector
- [ ] Create packages/ui with shared components
- [ ] Build room lobby UI
- [ ] Add basic game board layout

### ✅ Iteration 15: Question Interface
**Goal**: Question input has character limit, submit button, shows whose turn it is
- [ ] Add question input form
- [ ] Display question history
- [ ] Show current turn indicator

### ✅ Iteration 16: Answer Display
**Goal**: Answer appears with 300ms animation, shows response time, auto-adds to facts
- [ ] Animated answer cards
- [ ] Facts board auto-population
- [ ] Answer timing display

### ✅ Iteration 17: Guess Interface
**Goal**: Guess button available anytime, wrong guess shows feedback, doesn't end game
- [ ] Guess submission form
- [ ] Guess validation feedback
- [ ] Win/lose state display

### ✅ Iteration 18: Game Results
**Goal**: Round end shows target word, winner, time taken, questions used, "Play Again" button
- [ ] Round completion screen
- [ ] Stats display (time, questions used)
- [ ] Next round options

## Phase 4: Polish & Features (Iterations 19-25)

### ✅ Iteration 19: Room Settings
**Goal**: Host selects "Animals/Hard" category, difficulty affects word selection
- [ ] Category selection
- [ ] Difficulty settings
- [ ] Room privacy controls

### ✅ Iteration 20: Player Management
**Goal**: Players can change names, spectators see game without participating
- [ ] Player name management
- [ ] Spectator mode
- [ ] Host controls

### ✅ Iteration 21: Chat System
**Goal**: Send "Good guess!" message, appears in chat sidebar with timestamp
- [ ] Basic room chat
- [ ] Message filtering
- [ ] Chat history

### ✅ Iteration 22: Scoring & Leaderboards
**Goal**: Win awards points based on questions used, leaderboard shows top 10 players
- [ ] Implement scoring algorithm
- [ ] Create leaderboard views
- [ ] Track player statistics

### ✅ Iteration 23: Performance Optimization
**Goal**: Answer latency under 400ms, Redis caches word facts, database queries <50ms
- [ ] Add Redis caching
- [ ] Optimize LLM response times
- [ ] Database query optimization

### ✅ Iteration 24: Error Handling
**Goal**: Disconnect/reconnect preserves game state, errors show user-friendly messages
- [ ] Comprehensive error boundaries
- [ ] Graceful failure handling
- [ ] User feedback on errors

### ✅ Iteration 25: Testing Setup
**Goal**: `npm test` passes 20+ tests, Playwright automates full game flow
- [ ] Unit tests for core logic
- [ ] Integration tests for WebSocket events
- [ ] E2E tests with Playwright

## Phase 5: Production Readiness (Iterations 26-30)

### ✅ Iteration 26: Security & Validation
**Goal**: Rate limiter blocks spam (5 questions/min), XSS attempts are sanitized
- [ ] Input sanitization
- [ ] Rate limiting
- [ ] Authentication system

### ✅ Iteration 27: Monitoring & Logging
**Goal**: `/metrics` endpoint shows answer latency, logs are structured JSON with correlation IDs
- [ ] Structured logging with pino
- [ ] Metrics collection
- [ ] Health checks

### ✅ Iteration 28: Deployment Setup
**Goal**: `docker-compose up` starts full stack, GitHub Actions deploys on push
- [ ] Docker configurations
- [ ] Environment management
- [ ] CI/CD pipeline

### ✅ Iteration 29: RAG Integration (Optional)
**Goal**: Ask about obscure topic, GM uses Wikipedia snippet for grounded answer
- [ ] Create packages/retrieval
- [ ] Wikipedia snippet fetching
- [ ] Vector search implementation

### ✅ Iteration 30: Final Polish
**Goal**: Game works perfectly on mobile, smooth animations, <400ms answer latency
- [ ] Mobile responsiveness
- [ ] Animations with Framer Motion
- [ ] Performance tuning

## Success Criteria Checklist
- [ ] Answer latency: p50 ≤ 400ms, p95 ≤ 800ms
- [ ] Cost: < 0.5¢ per average round
- [ ] Accuracy: 95%+ correct answers in QA
- [ ] Zero target word leakage
- [ ] Clean codebase following MANUAL_REVIEW.md rules

## Current Status
**Phase**: Foundation Setup
**Next Iteration**: 1 - Initialize Monorepo Structure
**Blockers**: None