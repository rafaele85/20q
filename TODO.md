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
- [x] Create apps/web with Vite + React
- [x] Setup TypeScript, package.json, Tailwind CSS
- [x] Add basic routing and home page

### ✅ Iteration 5: Shared Types Package
**Goal**: Import and use RoomState type in both apps/api and apps/web
**Acceptance Criteria**: Both API and web apps compile without errors and use shared RoomState type
- [x] Create packages/types for WebSocket contracts
- [x] Define RoomState, RoundState, WebSocket event types
- [x] Export Zod schemas for validation

## Phase 2: Core Game Logic (Iterations 6-12)

### ✅ Iteration 6: Prisma Setup
**Goal**: `npx prisma --version` works and shows Prisma CLI installed
**Acceptance Criteria**: Prisma CLI available, schema.prisma file created with basic setup
- [x] Add Prisma to apps/api dependencies
- [x] Create basic schema.prisma with User model only
- [x] Verify Prisma CLI works with `npx prisma --version`

### ✅ Iteration 7: Database Models
**Goal**: `npx prisma db push` creates tables, `npx prisma studio` shows empty tables
**Acceptance Criteria**: Database created with User, Room, Round, Word tables visible in Prisma Studio
- [x] Define User, Room, Round, Word models in schema.prisma
- [x] Run `npx prisma db push` to create database
- [x] Verify tables exist with `npx prisma studio`

### ✅ Iteration 8: Socket.IO Setup
**Goal**: Server logs "Socket.IO server started" when API starts
**Acceptance Criteria**: API server starts with Socket.IO, no connection errors in logs
- [x] Add Socket.IO to apps/api dependencies
- [x] Initialize Socket.IO server in apps/api
- [x] Add basic connection logging (no client yet)

### ✅ Iteration 9: WebSocket Client Connection
**Goal**: Browser console shows "Connected to server" and server logs "Client connected"
**Acceptance Criteria**: Successful bidirectional connection between web client and API server
- [x] Add Socket.IO client to apps/web dependencies
- [x] Implement connection in web app
- [x] Add ping/pong to verify connection works

### ✅ Iteration 10: Room Creation (Memory)
**Goal**: Create room via WebSocket, get room code back, see "Room created" log
**Acceptance Criteria**: Room created in memory, returns room code, logs creation event
- [x] Implement basic room creation (memory storage only)
- [x] Generate unique room codes
- [x] Return room code to client

### ✅ Iteration 11: Room Joining
**Goal**: Join room with code via WebSocket, see "Player joined" message in both server and client
**Acceptance Criteria**: Player can join existing room, both participants see join event
- [x] Implement room joining by code
- [x] Add basic room state tracking
- [x] Broadcast join events to room participants

### ✅ Iteration 12: Round State Tracking
**Goal**: Host starts round, server logs "Round started" with status "active"
**Acceptance Criteria**: Round state changes from idle to active, logged to console
- [x] Add basic round state management (idle → active)
- [x] Implement round start command
- [x] Log state transitions

### ✅ Iteration 13: Turn Order System
**Goal**: Round shows current turn player in server logs and client UI
**Acceptance Criteria**: Turn rotates between players, current turn visible
- [x] Implement turn order logic
- [x] Track current turn player
- [x] Display current turn in UI

### ✅ Iteration 14: Question Submission
**Goal**: Player asks "Is it alive?", server logs "Question received: Is it alive?"
**Acceptance Criteria**: Question sent via WebSocket, received and logged by server
- [x] Add question submission form in web app
- [x] Handle question events in API
- [x] Validate question format and log

### ✅ Iteration 15: Mock Answer System
**Goal**: Server responds with mock "Yes" answer, appears in both client logs and UI
**Acceptance Criteria**: Mock answers returned immediately, displayed in question history
- [x] Implement mock answer responses
- [x] Add question history to UI
- [x] Broadcast answers to all room participants
- [x] Refactor TSX files to use subcomponents and JSX variables instead of conditional rendering

### ✅ Iteration 16: Guess Submission
**Goal**: Player submits guess "apple", server logs "Guess received: apple"
**Acceptance Criteria**: Guess sent via WebSocket, received and logged by server
- [ ] Add guess submission form in web app
- [ ] Handle guess events in API
- [ ] Log all guess attempts

### ✅ Iteration 17: Win Condition (Mock)
**Goal**: Guess "apple" (hardcoded correct answer) shows "You won!" message
**Acceptance Criteria**: Mock win condition triggers, victory message displayed
- [ ] Add hardcoded correct answer "apple"
- [ ] Check guesses against correct answer
- [ ] Display win/lose messages

### ✅ Iteration 18: LLM Package Setup
**Goal**: `npm run dev` starts API with "LLM service initialized" log
**Acceptance Criteria**: LLM package created, OpenAI client initialized (no API calls yet)
- [ ] Create packages/llm with OpenAI dependency
- [ ] Initialize OpenAI client
- [ ] Add basic configuration and logging

### ✅ Iteration 19: First LLM Integration
**Goal**: Ask "Is it edible?" about "apple", get real OpenAI response "Yes"
**Acceptance Criteria**: Real LLM response replaces mock answers, logged and displayed
- [ ] Replace mock answers with LLM calls
- [ ] Implement basic GM prompting
- [ ] Add error handling and timeouts

## Phase 3: Content & UI (Iterations 20-25)

### ✅ Iteration 20: Static Word List
**Goal**: Server logs "Selected word: apple from Animals/Easy" when round starts
**Acceptance Criteria**: Hardcoded word list, random selection logged
- [ ] Create packages/content with static word arrays
- [ ] Add basic categories (Animals, Objects)
- [ ] Implement random word selection

### ✅ Iteration 21: Database Word Storage
**Goal**: `npx prisma studio` shows Word table with seeded animals and objects
**Acceptance Criteria**: Words stored in database, selectable by category
- [ ] Add Word model to database
- [ ] Create seed script for basic words
- [ ] Update word selection to use database

### ✅ Iteration 22: Basic Lobby UI
**Goal**: Navigate to /lobby shows "Create Room" and "Join Room" buttons
**Acceptance Criteria**: Basic lobby page with room creation/joining forms
- [ ] Create lobby route in web app
- [ ] Add room creation form
- [ ] Add room joining form

### ✅ Iteration 23: Room UI Components
**Goal**: In room, see player list and "Start Game" button (host only)
**Acceptance Criteria**: Room page shows participants, host controls visible
- [ ] Create room view component
- [ ] Display connected players
- [ ] Show host-only controls

### ✅ Iteration 24: Game Board Layout
**Goal**: Game view shows question input, answer area, and guess button
**Acceptance Criteria**: All game controls visible and functional (no styling needed)
- [ ] Create game board component
- [ ] Add question input with character limit
- [ ] Add guess submission form

### ✅ Iteration 25: Question History Display
**Goal**: After asking question, see it listed with answer in history panel
**Acceptance Criteria**: Q&A history displayed chronologically
- [ ] Add question history component
- [ ] Display questions with answers
- [ ] Show turn indicators

## Phase 4: Polish & Features (Iterations 26-32)

### ✅ Iteration 26: Answer Animation
**Goal**: Answer appears with fade-in animation, takes 300ms to fully appear
**Acceptance Criteria**: CSS animation on answer display, smooth visual feedback
- [ ] Add CSS animations to answer cards
- [ ] Implement answer timing display
- [ ] Add loading states

### ✅ Iteration 27: Room Settings UI
**Goal**: Host sees category dropdown with Animals/Objects, selection affects word pool
**Acceptance Criteria**: Settings form functional, category selection works
- [ ] Add room settings form
- [ ] Implement category selection
- [ ] Connect settings to word selection

### ✅ Iteration 28: Basic Scoring
**Goal**: Win shows "Score: 85 points (15 questions used)" message
**Acceptance Criteria**: Score calculated based on questions, displayed at round end
- [ ] Implement basic scoring algorithm
- [ ] Display score on win/loss
- [ ] Track questions used

### ✅ Iteration 29: Error Handling
**Goal**: Disconnect shows "Connection lost" message, reconnect restores game state
**Acceptance Criteria**: Graceful handling of connection issues
- [ ] Add connection status indicators
- [ ] Implement reconnection logic
- [ ] Preserve game state on reconnect

### ✅ Iteration 30: Basic Chat
**Goal**: Send "Good guess!" message, appears with timestamp in sidebar
**Acceptance Criteria**: Room chat functional with message history
- [ ] Add chat input and display
- [ ] Implement message broadcasting
- [ ] Add timestamps to messages

### ✅ Iteration 31: Performance Monitoring
**Goal**: Server logs "Answer latency: 250ms" for each LLM response
**Acceptance Criteria**: Response time tracking, logged for each answer
- [ ] Add response time tracking
- [ ] Log performance metrics
- [ ] Add basic health monitoring

### ✅ Iteration 32: Testing Framework
**Goal**: `npm test` runs and passes 5+ basic unit tests
**Acceptance Criteria**: Test framework set up, basic tests passing
- [ ] Add Jest/Vitest to packages
- [ ] Write basic unit tests
- [ ] Set up test scripts

## Phase 5: Production Readiness (Iterations 33-37)

### ✅ Iteration 33: Redis Integration
**Goal**: Server logs "Redis connected" on startup, room state persists between restarts
**Acceptance Criteria**: Redis caching working, game state persistence
- [ ] Add Redis to API dependencies
- [ ] Implement room state caching
- [ ] Add Redis connection logging

### ✅ Iteration 34: Input Validation
**Goal**: Send malicious input, server logs "Invalid input blocked" and sanitizes
**Acceptance Criteria**: All inputs validated, XSS attempts blocked
- [ ] Add input sanitization
- [ ] Implement rate limiting
- [ ] Add validation logging

### ✅ Iteration 35: Docker Setup
**Goal**: `docker-compose up` starts API, web, and database successfully
**Acceptance Criteria**: Full stack runs in containers, services communicate
- [ ] Create Dockerfiles for API and web
- [ ] Add docker-compose.yml
- [ ] Test container deployment

### ✅ Iteration 36: Structured Logging
**Goal**: All logs show as JSON with correlation IDs in console
**Acceptance Criteria**: Pino logging integrated, structured log format
- [ ] Replace console.log with pino
- [ ] Add correlation IDs
- [ ] Implement structured logging

### ✅ Iteration 37: CI/CD Pipeline
**Goal**: Push to GitHub triggers build, tests pass, deployment succeeds
**Acceptance Criteria**: GitHub Actions workflow runs successfully
- [ ] Create GitHub Actions workflow
- [ ] Add automated testing
- [ ] Set up deployment pipeline

## Success Criteria Checklist
- [ ] Answer latency: p50 ≤ 400ms, p95 ≤ 800ms
- [ ] Cost: < 0.5¢ per average round
- [ ] Accuracy: 95%+ correct answers in QA
- [ ] Zero target word leakage
- [ ] Clean codebase following MANUAL_REVIEW.md rules

## Production Readiness Tasks
- [ ] **CORS Configuration**: Update Socket.IO CORS from development regex `/^http:\/\/localhost:\d+$/` to production domains (e.g., specific frontend URLs, environment-based configuration)
- [ ] **Environment Configuration**: Replace hardcoded localhost URLs with environment variables for API/frontend URLs
- [ ] **Security Headers**: Add proper security headers for production deployment
- [ ] **Rate Limiting**: Add rate limiting for Socket.IO events to prevent abuse

## Game Logic Enhancements
- [ ] **Duplicate Question Detection**: Check if the same question was already asked before allowing submission

## Current Status
**Phase**: Foundation Setup
**Next Iteration**: 6 - Prisma Setup
**Blockers**: None