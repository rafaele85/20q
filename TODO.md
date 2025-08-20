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

## Game Mechanics Summary (Current State)

### ✅ Core Features Implemented
- **Room System**: Create/join rooms with 6-character codes
- **Turn-Based Gameplay**: Players rotate asking questions
- **Real-Time Communication**: WebSocket events for questions/answers
- **Question History**: Chronological display of all questions and answers
- **Mock Answers**: All questions currently get "yes" responses for testing

### 🎯 Simplified Game Flow (No Separate Guess System)
- Players ask any yes/no question: "Is it alive?", "Is it red?", "Is it apple?"
- Win by asking "Is it [correct word]?" - no separate guess forms
- 20 question limit per round (lose condition)
- Turn advances after each question automatically

### 📋 Next Priority: Win/Lose Conditions (Iteration 17)
Before building advanced UI, need to implement basic game completion logic.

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

### ✅ Iteration 16: Guess Submission (Simplified to Questions)
**Goal**: Simplify game mechanics - players ask "Is it apple?" instead of separate guess system
**Acceptance Criteria**: Remove guess forms, keep only question form, suggest guess format in placeholder
- [x] Remove guess submission forms and handlers
- [x] Remove guess WebSocket events from API  
- [x] Simplify to single question system with examples like "Is it apple?"

### ✅ Iteration 17: Win Condition (Mock)
**Goal**: Question "Is it apple?" (hardcoded correct answer) shows "You won!" message
**Acceptance Criteria**: Mock win condition triggers when asking about correct answer, victory message displayed
- [x] Add hardcoded correct answer "apple" to round state
- [x] Detect when player asks "Is it apple?" and respond with "yes"
- [x] Display win message and end round when correct answer is guessed
- [x] Display lose message when 20 questions are exceeded

### ✅ Iteration 18: Binary Search Question Logic
**Goal**: Replace exhaustive question lists with efficient binary search tree for word identification
**Acceptance Criteria**: Strategic questions that divide word space efficiently, maximum 5 questions to identify any word
- [x] Analyze 11 words and design optimal binary search tree
- [x] Create strategic question set (10 questions vs previous 60+)
- [x] Implement question normalization (auto-remove question marks)
- [x] Update word service with binary search validation logic
- [x] Each word has unique "fingerprint" of YES answers
- [x] Test binary search paths for all words

### ✅ Iteration 19: First LLM Integration  
**Goal**: Ask "Is it edible?" about "apple", get real OpenAI response "Yes"
**Acceptance Criteria**: Real LLM response replaces mock answers, logged and displayed
- [x] Create packages/llm with OpenAI dependency
- [x] Initialize OpenAI client with configuration
- [x] Replace mock answers with LLM calls
- [x] Implement basic GM prompting
- [x] Add error handling and timeouts

### ✅ Iteration 20: Query LLM for Answering Questions
**Goal**: Replace mock "yes" responses with real LLM-powered Game Master that answers questions about the secret word
**Acceptance Criteria**: LLM analyzes questions and provides proper yes/no/unknown/irrelevant answers
- [x] Integrate LLM service with question answering system
- [x] Replace mock answer system with LLM calls 
- [x] Implement proper Game Master prompting with secret word context
- [x] Handle LLM response parsing and validation
- [x] Add error handling for LLM failures (timeout, API errors)

### ✅ Iteration 21: LLM Question Validation System
**Goal**: Use LLM to validate questions before processing
**Acceptance Criteria**: Invalid questions caught by LLM, clear feedback to users  
- [x] Add LLM-based validation for question length and format
- [x] Detect multiple questions in single submission via LLM
- [x] Use LLM to detect non-yes/no questions (e.g. "What color is it?")
- [x] Return appropriate error responses for invalid questions
- [x] Add client-side validation hints based on LLM feedback

## Phase 3: Content & UI (Iterations 22-30)

### ✅ Iteration 22: Static Word List
**Goal**: Server logs "Selected word: apple" when round starts
**Acceptance Criteria**: Hardcoded word list, random selection logged, replaces hardcoded "apple"
- [x] Create packages/content with static word arrays (implemented in WordService)
- [x] Implement random word selection for rounds
- [x] Update win condition to use selected word instead of hardcoded "apple"

### ✅ Iteration 23: Question Limit & Lose Condition
**Goal**: Round ends with "You lost" message when 20 questions are asked
**Acceptance Criteria**: Question counter enforced, lose condition displays modal
- [x] Enforce 20-question limit per round
- [x] Display lose modal when limit exceeded
- [x] Show correct answer on lose screen
- [x] Return all players to lobby after lose condition

### ✅ Iteration 24: Landing Page & Navigation
**Goal**: Navigate to "/" shows game title, rules, and "Create Room" button
**Acceptance Criteria**: Dedicated landing page with clear call-to-action
- [x] Create landing page route with game title and description
- [x] Add basic rules explanation
- [x] Add large "Create Room" button
- [x] Add language switcher placeholder (corner)

### ✅ Iteration 25: Enhanced Lobby UI & Navigation Flow
**Goal**: Improve lobby with player avatars, invite links, better host/player distinction, and enhanced navigation flow
**Acceptance Criteria**: Professional lobby interface with complete navigation flow from landing page
- [x] Update landing page: Replace "Create Room" with "New Game" and "Join Game" buttons
- [x] Create New Game page with nickname input, avatar selection, game settings, and "Create Game" button
- [x] Create Join Game page with nickname input, avatar selection, room code input, and "Join" button  
- [x] Add pre-defined avatar images selection component
- [x] Add player avatar placeholders in left sidebar
- [x] Add "Invite friends" link that copies room URL (top left)
- [x] Add player dropdown menu (top right) with quit option
- [x] Style host vs. non-host waiting states

### ✅ Iteration 26: Enhanced Game UI Layout
**Goal**: Implement target game UI with avatars, turn indicators, and improved layout
**Acceptance Criteria**: Match design spec for active round interface
- [x] Add left sidebar with player avatars and turn highlighting
- [x] Move current turn indicator to top
- [x] Improve question history styling (center, scrollable)
- [x] Move question input to bottom with multi-line text area
- [x] Better style of question input box (make multiline, more pronounced and distinguishable)
- [x] Make question history in reverse order (newest at the top)
- [x] Show questions immediately upon submission with spinner until answered (frontend and backend changes)

### ✅ Iteration 27: Win/Lose Modal System
**Goal**: Replace simple messages with animated modal popups for win/lose scenarios
**Acceptance Criteria**: Professional game ending experience with modals
- [x] Create win modal component: "Correct answer: [word]. You won!"
- [x] Create lose modal component: "You lost. Correct answer: [word]"
- [x] Add "Continue" button that returns to lobby
- [x] Add modal animations and proper z-index layering

### ✅ Iteration 28: MCP Agent Framework
**Goal**: Create MCP (Model Context Protocol) adapter to allow LLM agents to join and play 20Q games
**Acceptance Criteria**: LLM agents can connect via MCP and participate in games as players

#### Step 1: Package Structure Setup
- [x] Create packages/mcp directory with package.json and tsconfig.json
- [x] Add @modelcontextprotocol/sdk dependency and TypeScript configuration
- [x] Create basic index.ts and verify compilation works
- [x] Add ESLint configuration extending project standards

#### Step 2: MCP Type Definitions
- [x] Create types.ts with basic MCP agent configuration types
- [x] Define tool argument types (JoinRoomArgs, AskQuestionArgs, GetGameStateArgs)
- [x] Define tool result types (JoinRoomResult, AskQuestionResult, etc.)
- [x] Add Zod validation schemas for all tool arguments

#### Step 3: Socket.IO Connection Module
- [x] Create connection.ts with arrow functions for Socket.IO management
- [x] Implement connect() and disconnect() functions using module pattern
- [x] Add event handler setup for game events (room:joined, question:answered, etc.)
- [x] Create getSocket() and getConfig() utility functions

#### Step 4: MCP Tool Handlers
- [x] Create tools.ts with individual tool handler functions
- [x] Implement joinRoom() handler that bridges to Socket.IO room:join event
- [x] Implement askQuestion() handler that bridges to Socket.IO question:submit event
- [x] Implement getGameState() handler that returns current room/round state
- [x] Add basic error handling and timeout management

#### Step 5: MCP Server Implementation
- [x] Create server.ts with MCP server setup using @modelcontextprotocol/sdk
- [x] Register all tool handlers with JSON-RPC 2.0 interface
- [x] Add server initialization and connection management
- [x] Implement tool dispatch logic with proper validation

#### Step 6: Integration Testing
- [x] Create simple test script to verify MCP server starts correctly
- [x] Test tool registration and JSON-RPC interface
- [x] Verify Socket.IO connection to existing game server works
- [x] Test basic tool execution (join room, get game state)

### ✅ Iteration 29: LLM Player Agent
**Goal**: Implement intelligent LLM player that can ask strategic questions and make guesses
**Acceptance Criteria**: LLM player agent demonstrates human-like gameplay behavior

**✅ COMPLETED** - Implementation used optimized approach:
- **Single LLM Call Optimization**: Combined question generation and guess decision into unified `generateStrategicAction()` function for better performance and cost efficiency
- **Enhanced Agent Intelligence**: Advanced personality-based decision making with confidence thresholds, game phase detection, and sophisticated turn timing
- **Comprehensive Error Handling**: Multiple fallback layers including simple question fallbacks and graceful error recovery
- **Advanced Testing**: Strategic test suite covering early/mid/late game scenarios, personality differences, and duplicate prevention

#### Step 1: Basic Agent Types and Personalities
- [x] Create agent.ts with basic type definitions (GameStateAnalysis, AgentPersonality)
- [x] Define 3 agent personalities: Sherlock (analytical), Maverick (aggressive), Sage (conservative)
- [x] Add simple personality selection function

#### Step 2: Game State Analysis
- [x] Implement analyzeGameState() function to extract insights from question history
- [x] Add helper functions to count yes/no/unknown answers
- [x] Create game phase detection (early/mid/late game)

#### Step 3: Strategic Question Generation
- [x] Create strategicAction.prompt.txt for LLM prompting (optimized approach)
- [x] Implement generateStrategicAction() function (combined question + guess logic)
- [x] Add comprehensive error handling and JSON response parsing

#### Step 4: Guess Decision Logic
- [x] Integrated into strategicAction.prompt.txt (optimized single LLM call)
- [x] Implemented within generateStrategicAction() function
- [x] Add confidence thresholds based on personality with shouldMakeGuess() logic

#### Step 5: Agent Integration
- [x] Export agent functions from llmIndex.ts
- [x] Create comprehensive strategic-test.js test script
- [x] Test with multiple game scenarios and personality types

#### Step 6: MCP Connection
- [x] Create agentPlayer.ts with advanced MCP tool integration
- [x] Implement sophisticated turn-based decision making with timing controls
- [x] Add comprehensive agent logging, error handling, and fallback systems

### ✅ Iteration 30: Mixed Human-AI Games
**Goal**: Enable games with both human players and LLM agents in the same room
**Acceptance Criteria**: Seamless gameplay experience mixing human and AI participants

#### Step 1: AI Naming Convention
- [x] Update agent player to use AI-xxx naming format (AI-Sherlock, AI-Maverick, AI-Sage)
- [x] Test that AI agents can join rooms with these names
- [x] Verify names appear correctly in player lists

#### Step 2: Basic Mixed Room Testing
- [x] Create test scenario with 1 human + 1 AI player
- [x] Verify turn rotation works between human and AI
- [x] Test that AI automatically takes turns when it's their turn

#### Step 3: AI Turn Timing
- [x] Add natural delay (0.5-1 second) before AI takes turns (optimized per user feedback)
- [x] Ensure AI doesn't take turns instantly (feels more natural)
- [x] Test turn flow feels smooth for human players

#### Step 4: Multi-AI Testing
- [x] Test room with multiple AI players (2-3 AI agents) - framework supports multiple personalities
- [x] Verify turn rotation works with multiple AI personalities
- [x] Test mixed scenarios (2 humans + 2 AI, etc.) - successfully tested human vs AI gameplay

#### Step 5: Error Handling & Edge Cases
- [x] Handle AI player connection/disconnection gracefully
- [x] Test what happens if AI fails to take turn - comprehensive fallback system implemented
- [x] Ensure game continues properly if AI encounters errors

## Phase 4: Database & Polish (Iterations 31-39)

### ✅ Iteration 31: Database Integration (Rooms & Users)
**Goal**: Replace in-memory storage with persistent database via Prisma
**Acceptance Criteria**: Rooms and users persist across server restarts
- [ ] Initialize Prisma client in API service
- [ ] Create user records for players joining rooms
- [ ] Store room data in database instead of memory
- [ ] Add room persistence across server restarts
- [ ] Implement basic user management (name, join history)

### ✅ Iteration 32: Database Integration (Rounds & Words)  
**Goal**: Store round history and word data in database
**Acceptance Criteria**: Complete game history persisted, words loaded from DB
- [ ] Store round data in database with full game history
- [ ] Migrate word list from hardcoded to database Word table
- [ ] Store question/answer logs for each round
- [ ] Add winner tracking and basic statistics

### ✅ Iteration 33: Answer Animation
**Goal**: Answer appears with fade-in animation, takes 300ms to fully appear
**Acceptance Criteria**: CSS animation on answer display, smooth visual feedback
- [ ] Add CSS animations to answer cards
- [ ] Implement answer timing display
- [ ] Add loading states

### ✅ Iteration 34: Room Settings UI
**Goal**: Host sees game settings options and can configure room preferences
**Acceptance Criteria**: Settings form functional, room configuration works
- [ ] Add room settings form
- [ ] Implement game configuration options
- [ ] Connect settings to game mechanics

### ✅ Iteration 35: Basic Scoring
**Goal**: Win shows "Score: 85 points (15 questions used)" message
**Acceptance Criteria**: Score calculated based on questions, displayed at round end
- [ ] Implement basic scoring algorithm
- [ ] Display score on win/loss
- [ ] Track questions used

### ✅ Iteration 36: Error Handling
**Goal**: Disconnect shows "Connection lost" message, reconnect restores game state
**Acceptance Criteria**: Graceful handling of connection issues
- [x] Add connection status indicators (useGameSocket.tsx tracks connection state)
- [x] Implement reconnection logic (Socket.IO automatic reconnection)
- [x] Preserve game state on reconnect (server maintains state, client syncs on reconnect)

### ✅ Iteration 37: Basic Chat
**Goal**: Send "Good guess!" message, appears with timestamp in sidebar
**Acceptance Criteria**: Room chat functional with message history
- [ ] Add chat input and display
- [ ] Implement message broadcasting
- [ ] Add timestamps to messages

### ✅ Iteration 38: Performance Monitoring
**Goal**: Server logs "Answer latency: 250ms" for each LLM response
**Acceptance Criteria**: Response time tracking, logged for each answer
- [ ] Add response time tracking
- [ ] Log performance metrics
- [ ] Add basic health monitoring

### ✅ Iteration 39: Testing Framework
**Goal**: `npm test` runs and passes 5+ basic unit tests
**Acceptance Criteria**: Test framework set up, basic tests passing
- [ ] Add Jest/Vitest to packages
- [ ] Write basic unit tests
- [ ] Set up test scripts

## Phase 5: Production Readiness (Iterations 40-44)

### ✅ Iteration 40: Redis Integration
**Goal**: Server logs "Redis connected" on startup, room state persists between restarts
**Acceptance Criteria**: Redis caching working, game state persistence
- [ ] Add Redis to API dependencies
- [ ] Implement room state caching
- [ ] Add Redis connection logging

### ✅ Iteration 41: Input Validation
**Goal**: Send malicious input, server logs "Invalid input blocked" and sanitizes
**Acceptance Criteria**: All inputs validated, XSS attempts blocked
- [ ] Add input sanitization
- [ ] Implement rate limiting
- [ ] Add validation logging

### ✅ Iteration 42: Docker Setup
**Goal**: `docker-compose up` starts API, web, and database successfully
**Acceptance Criteria**: Full stack runs in containers, services communicate
- [ ] Create Dockerfiles for API and web
- [ ] Add docker-compose.yml
- [ ] Test container deployment

### ✅ Iteration 43: Structured Logging
**Goal**: All logs show as JSON with correlation IDs in console
**Acceptance Criteria**: Pino logging integrated, structured log format
- [ ] Replace console.log with pino
- [ ] Add correlation IDs
- [ ] Implement structured logging

### ✅ Iteration 44: CI/CD Pipeline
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

## UI Enhancements
- [ ] **Page Refresh Persistence**: Make sure the game is not reset when the user refreshes the page (requires session storage or database integration)

### Landing Page UX Improvements
- [x] **Header Optimization**: Remove duplicate title ("20Q" + "Twenty Questions") to save space and reduce redundancy
- [x] **Language Switcher Enhancement**: Replace "US EN" with globe icon + "EN" for cleaner, less noisy appearance
- [x] **How to Play Section**: Restructure as collapsible 3-step row with icons; expand for details on demand
- [x] **Hero Card Design**: Implement glassmorphism with backdrop-blur, subtle border, 16-24px padding/radius
- [x] **Visual Effects**: Add modern gradient darker at edges with faint radial glow behind hero card
- [x] **Typography System**: Implement consistent font hierarchy - display weight for brand, clean sans (Inter/Geist) for body
- [x] **Button Enhancement**: Add soft shadow on hover effects
- [x] **Translation Completeness**: Add Russian translations for "Step 1", "Step 2", "Step 3" and audit all English labels without Russian translations
- [x] **Element Alignment**: Fix alignment inconsistencies across pages - main frame with language selector, language selector with quit button and header, consistent margins and positioning
- [x] **Personality Elements**: Add small mascot or looping Lottie animation (magnifying glass/guessing theme)
- [x] **Layout & Spacing**: Increase vertical rhythm and white space to let hero section breathe
- [x] **Iconography**: Create 3 simple outline icons for "How it works" steps

### New Game Page UX Improvements
- [ ] **Preset Game Type Chips**: Add preset buttons above settings - Classic (20), Speed (10), Endless - selecting updates all fields automatically
- [ ] **Segmented Controls**: Replace dropdowns with segmented controls for faster selection:
  - Question limit: 10 | 15 | 20 | 25
  - Difficulty: Easy | Medium | Hard (with tooltip "AI picks rarer words on Hard")
- [ ] **Player Card Design**: Combine nickname & avatar into single "player card" showing chosen avatar + nickname together
- [ ] **LocalStorage Persistence**: Remember user choices (nickname, avatar) between sessions
- [x] **Glass Design Enhancement**: Reduce inner card opacity, add backdrop-blur and 1px light border for glassmorphism feel
- [ ] **Tighter Spacing**: Optimize vertical rhythm - title → 8px kicker ("Create a room…") → 20px to settings grid

### New Game & Join Game Pages Layout System
- [x] **Hero Section Optimization**: Replace large top padding with slimmer hero; keep form centered with 560-640px max width
- [x] **Consistent Design Language**: Apply 16-20px corner radius & soft shadows on hover with strong focus rings across all elements
- [x] **Grid System Implementation**: Use 12-column grid with 24px gutters for all pages
- [x] **Page Container Structure**: 
  - Page container max-width: 1200px (centered)
  - Inner card/dialog max-width: 560-640px
  - Left sidebar: fixed 256px width
  - Content container to right of sidebar with constrained max-width
- [x] **Spacing Scale Standardization**: Use 8px base scale (8/16/24/32/48) for all vertical rhythm consistency
- [x] **Typography System**: 
  - Single font family across all pages (Inter via `font-sans`/`font-display`)
  - Type scale: 32/24/20/16/14 (H1/H2/H3/body/small) implemented as `text-display`/`text-headline`/`text-title`/`text-body`/`text-small`
  - Heading line-height: 1.2-1.3; body: 1.5 (exact implementation)
  - Letter-spacing ≤0.5px on headings (-0.02em, -0.01em, 0)
  - Consistent casing for all H1s (Title Case or Sentence case)
- [x] **Controls Standardization**:
  - Button height: 48px desktop (`h-12`) standardized across primary actions
  - Equal heights for Back, Join, Create, Start buttons
  - Input height: 48px (`h-12`) with identical padding (`px-4`) and borders
- [x] **Alignment Discipline**:
  - Left-align all labels and inputs inside cards
  - Don't center labels above left-aligned fields
  - Maintain shared left edge for all fields (single column layout)

## Bug Fixes

### ✅ **Missing UI Elements in Word Generation Page** - COMPLETED
**Problem**: Left sidebar and top "Quit game" button are not shown in the "/generating" page
- [x] Investigate why sidebar fails to render in word generation page  
- [x] Ensure GameLayout consistently renders sidebar when showSidebar=true
- [x] Fix quit button visibility issues in generating page
- [x] Test UI elements across different game states
**Solution**: Fixed race conditions by removing React Router state passing and using pure backend fetching

### ✅ **Player Disconnect & Rejoin Bug** - COMPLETED
**Problem**: When players quit/disconnect, they remain visually in the room and receive turns. Same player cannot rejoin due to "already in room" error with same socket ID.
- [x] Fix player disconnect handling - ensure players are properly removed from room UI
- [x] Fix player rejoin issue - handle same socket ID reconnection attempts
- [x] Investigate socket lifecycle management and cleanup
- [x] Test turn rotation skips disconnected players properly
- [x] Verify room state synchronization after player leaves
**Solution**: VERIFIED COMPLETE - handleQuitGame() calls socketService.leaveRoom(), server has room:leave handler, UI properly updates player lists

### ✅ **Empty Question List Context Bug** - COMPLETED
**Problem**: Empty question list shows "Ask your first question" even when it's not the player's turn
- [x] Make EmptyQuestionList component context-aware of current turn
- [x] Show "Wait for your turn" message when it's not player's turn
- [x] Show "Ask your first question" only when it's player's turn
- [x] Update translation strings for both scenarios
**Solution**: Added isMyTurn prop to EmptyQuestionList with conditional messaging and translation updates

### ✅ **Missing Lobby UI Elements** - COMPLETED
**Problem**: Left panel and top right quit button are often missing in lobby page
- [x] Investigate when/why sidebar fails to render in lobby
- [x] Ensure GameLayout consistently renders sidebar when showSidebar=true
- [x] Fix quit button visibility issues in lobby
- [x] Test lobby UI elements across different room states
**Solution**: Fixed race conditions in navigation state handling and improved backend fetching

### ✅ **Russian Header Display Bug** - COMPLETED
**Problem**: Russian header shows 'Данетка GAME' but should show just 'Данетка'  
- [x] Investigate where "GAME" text is being appended to Russian title
- [x] Fix Russian header to display only "Данетка" without "GAME"
- [x] Verify translation logic doesn't concatenate unwanted text
- [x] Test header display in Russian language mode
**Solution**: Removed hardcoded ' Game' text from headers and updated English translation to include complete title

## Game Logic Enhancements
- [x] **Pattern-based Guess Detection**: **COMPLETED** - word.ts:34-40 implements efficient pattern-based detection for "Is it [word]?" variations with normalizeQuestion() handling case/punctuation

## UX Enhancements
- [x] **Question Validation Loading State**: **COMPLETED** - ActiveRound.tsx disables question input when roomStatus is 'processing-question', prevents double submission
- [x] **Auto-hide Scrollbar**: **COMPLETED** - index.css implements .scrollbar-auto-hide class with hover-revealed scrollbar for question history
- [x] **Smooth Auto-scroll**: **COMPLETED** - QuestionList.tsx implements automatic scroll to newest questions with useEffect

## Development Scripts & Automation

### 🔧 Backend Restart Script
**Goal**: Create reliable backend restart script for development
**Acceptance Criteria**: Single command reliably kills and restarts backend with verification
- [ ] Create package.json script `restart:backend` that:
  1. Find process ID listening to port 3000 (`netstat -ano | findstr ":3000.*LISTENING"`)
  2. If found, kill it and verify it's gone (`taskkill /PID <pid> /F` then recheck)
  3. Start backend (`cd apps/api && npm run dev`)
  4. Verify backend is listening on port 3000 (`netstat -ano | findstr ":3000.*LISTENING"`)
  5. Fail the whole script if any of the 4 steps fails
- [ ] Add similar script for web client on port 5173
- [ ] Add combined script `restart:all` for both services

### 🔧 Conditional Exports for Development/Production Mode Switching
**Goal**: Implement conditional exports to enable instant development changes without manual rebuilds
**Problem**: Currently dev mode imports compiled dist files, so debug logging changes require manual package rebuilds
**Solution**: Use conditional exports with "development" condition to import source files directly in dev mode

**Acceptance Criteria**: 
1. **Development Mode**: `npm run dev` resolves package imports to source files (src/), changes appear instantly
2. **Production Mode**: `npm run start` resolves package imports to compiled files (dist/), requires build step
3. **Debug Logging Test**: Changes to `packages/llm/src/gamemaster.ts` debug logging appear immediately in dev mode
4. **No Source Changes**: Same import statements work in both modes, only package.json exports differ
5. **Build Validation**: Production builds use only compiled files, no source file dependencies

**Implementation Steps**:

#### Phase 1: TypeScript Project References Setup
- [ ] **Create `tsconfig.build.json`** with project references in dependency order:
  - Root references: `packages/types`, `packages/llm`, `packages/mcp`, `apps/api`, `apps/web`
  - Each package references only its direct dependencies
- [ ] **Update `tsconfig.base.json`** with composite compilation settings:
  - Add `"composite": true`, `"declaration": true`, `"declarationMap": true`
  - Set `"rootDir": "src"` and `"outDir": "dist"` as defaults
- [ ] **Update package tsconfig files** to reference dependencies:
  - `packages/llm/tsconfig.json` references `packages/types`
  - `packages/mcp/tsconfig.json` references `packages/types`
  - `apps/api/tsconfig.json` references `packages/types`, `packages/llm`
  - `apps/web/tsconfig.json` references `packages/types`

#### Phase 2: Conditional Exports Configuration
- [ ] **Update `packages/types/package.json`** exports:
  ```json
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "development": "./src/index.ts",
      "import": "./dist/index.js"
    }
  }
  ```
- [ ] **Update `packages/llm/package.json`** exports with same pattern
- [ ] **Update `packages/mcp/package.json`** exports with same pattern
- [ ] **Keep `apps/*/package.json`** unchanged (they don't export, only consume)

#### Phase 3: Development Scripts Update
- [ ] **Update root `package.json` scripts**:
  - `"dev": "tsx --watch --conditions=development apps/api/src/server.ts"`
  - `"build": "tsc -b -v -p tsconfig.build.json"`
  - `"start": "node apps/api/dist/server.js"`
- [ ] **Update `apps/api/package.json` scripts**:
  - `"dev": "tsx --watch --conditions=development src/server.ts"`
  - `"start": "node dist/server.js"`
- [ ] **Update `apps/web/package.json` scripts**:
  - `"dev": "vite --mode development"`
  - Keep existing build/preview scripts unchanged

#### Phase 4: Testing & Validation
- [ ] **Test Development Mode**:
  1. Start API with `npm run dev` in root directory
  2. Modify debug logging in `packages/llm/src/gamemaster.ts`
  3. Ask a question in the game, verify new debug output appears immediately
  4. Confirm no rebuild was needed
- [ ] **Test Production Mode**:
  1. Run `npm run build` to compile all packages
  2. Start with `npm run start`
  3. Verify all imports resolve to dist files (check with debugger/logs)
  4. Confirm no source files are loaded in production
- [ ] **Validate Build Dependencies**:
  1. Clean all dist folders: `find . -name "dist" -type d -not -path "./node_modules/*" -exec rm -rf {} +`
  2. Run `npm run build` - should build in correct dependency order
  3. Verify types package builds first, then llm/mcp, then apps

#### Phase 5: Documentation Updates
- [ ] **Update `ARCHITECTURE.md`** with new section:
  - Document conditional exports approach and benefits  
  - Explain development vs production resolution differences
  - Update build system documentation with project references
- [ ] **Update `DEVELOPMENT_METHODOLOGY.md`**:
  - Add development/production mode switching instructions
  - Document the instant-change development workflow
  - Update troubleshooting section for build issues

#### Phase 6: Comprehensive Testing & Validation

**Dev Mode Testing (Instant Changes)**:
- [ ] **Test Cross-Package Instant Updates**:
  1. Start API in dev mode: `npm run dev`
  2. Add debug log to `packages/types/src/index.ts`: `console.log('TYPES DEBUG: exported types loaded')`
  3. Verify log appears immediately in API startup (no rebuild)
  4. Add debug log to `packages/llm/src/gamemaster.ts`: `debugLog('🧠 INSTANT DEBUG: This should appear immediately')`
  5. Ask question in game, verify new debug message appears in logs
  6. Add debug log to `packages/mcp/src/connection.ts`: `console.log('MCP DEBUG: connection module loaded')`
  7. Start MCP agent, verify log appears immediately
- [ ] **Test API Source Changes**:
  1. Add debug log to `apps/api/src/server.ts`: `console.log('API DEBUG: server starting with instant changes')`
  2. Verify log appears on next file save (tsx watch reload)
- [ ] **Test Web Client Changes** (if applicable):
  1. Add debug log to web client source files
  2. Verify Vite hot reload picks up changes instantly

**Production Mode Testing (Deployment Simulation)**:
- [ ] **Build All Packages**: 
  ```bash
  # Clean all build artifacts
  find . -name "dist" -type d -not -path "./node_modules/*" -exec rm -rf {} +
  find . -name "*.tsbuildinfo" -type f -delete
  
  # Build in dependency order
  npm run build
  
  # Verify all packages have dist folders
  ls -la packages/*/dist apps/*/dist
  ```
- [ ] **Create Production Deployment Directory**:
  ```bash
  mkdir -p ../20q-prod-test
  cd ../20q-prod-test
  
  # Copy only necessary files for production
  mkdir -p apps/api apps/web packages/types packages/llm packages/mcp
  
  # Copy dist folders and package.json files
  cp -r ../20q/apps/api/dist apps/api/
  cp ../20q/apps/api/package.json apps/api/
  cp -r ../20q/apps/web/dist apps/web/
  cp ../20q/apps/web/package.json apps/web/
  
  # Copy package dist folders
  cp -r ../20q/packages/types/dist packages/types/
  cp ../20q/packages/types/package.json packages/types/
  cp -r ../20q/packages/llm/dist packages/llm/
  cp ../20q/packages/llm/package.json packages/llm/
  cp -r ../20q/packages/mcp/dist packages/mcp/
  cp ../20q/packages/mcp/package.json packages/mcp/
  
  # Copy root package.json and node_modules
  cp ../20q/package.json .
  cp ../20q/package-lock.json .
  
  # Install production dependencies only
  npm ci --only=production --workspaces
  ```
- [ ] **Test Production API Startup**:
  ```bash
  cd ../20q-prod-test
  
  # Start API in production mode
  node apps/api/dist/server.js
  
  # Verify:
  # 1. API starts without errors
  # 2. All imports resolve to dist files only
  # 3. Health endpoint responds: curl http://localhost:3000/health
  # 4. No source file references in logs
  ```
- [ ] **Test Production Web Client**:
  ```bash
  # Serve built web client
  cd apps/web && npx serve dist -p 5173
  
  # Verify:
  # 1. Web client loads without errors
  # 2. Can create/join games
  # 3. Socket.IO connection works
  # 4. No TypeScript compilation happening
  ```
- [ ] **Test MCP Agent in Production**:
  ```bash
  # Test MCP agent can start and connect
  node packages/mcp/dist/server.js
  
  # Verify:
  # 1. MCP server starts without errors
  # 2. Can connect to API server
  # 3. All dependencies resolved from dist files
  ```
- [ ] **Verify No Source Dependencies**:
  ```bash
  # Search for any .ts imports in compiled files (should find none)
  grep -r "\.ts['\"]" apps/*/dist packages/*/dist
  
  # Search for src/ path references (should find none)  
  grep -r "src/" apps/*/dist packages/*/dist
  
  # Expected result: No matches found
  ```

**Rollback Testing**:
- [ ] **Test Reverting to Original Setup**:
  1. Git stash all conditional export changes
  2. Verify system still works with original dist-only imports
  3. Re-apply changes and confirm they work again
  4. This ensures we have a safe fallback path

**Performance Testing**:
- [ ] **Development Mode Performance**:
  1. Measure API startup time in dev mode vs original
  2. Measure time for changes to take effect (should be <1 second)
  3. Verify memory usage is acceptable
- [ ] **Production Mode Performance**:
  1. Measure API startup time in prod mode
  2. Compare performance with original build system
  3. Ensure no performance regression

**Files to Modify**:
- `tsconfig.base.json` (add composite settings)
- `tsconfig.build.json` (new file with project references)
- `packages/types/package.json` (add conditional exports)
- `packages/llm/package.json` (add conditional exports)  
- `packages/mcp/package.json` (add conditional exports)
- `packages/*/tsconfig.json` (add project references)
- `package.json` (update dev/build scripts)
- `apps/api/package.json` (update dev script)
- `ARCHITECTURE.md` (document new system)
- `DEVELOPMENT_METHODOLOGY.md` (update workflows)

**Success Metrics**:
- ✅ Debug logging changes in LLM package appear instantly in dev mode (<1 second)
- ✅ Production deployment works with only dist files (no source dependencies)
- ✅ Build process respects dependency order via project references
- ✅ No manual rebuilds needed during development
- ✅ Single command switches between dev/prod modes
- ✅ Production simulation runs without any source file access
- ✅ All services (API, Web, MCP) work in both dev and prod modes

## Future Enhancements

## Current Status
**Phase**: Database & Polish (Phase 4)
**Completed**: Iteration 30 - Mixed Human-AI Games and UI Design System Standardization
**Current Iteration**: 31 - Database Integration (Ready to begin)
**Recent Completion**: UI Design System - Typography, spacing, controls, and alignment standardization fully implemented
**Blockers**: None

**MCP Documentation**: See `MCP_ARCHITECTURE.md` for comprehensive research and implementation plan

### Recent Progress
- ✅ **Iteration 27**: Implemented Win/Lose Modal System with lobby return functionality
- ✅ **Iteration 28**: Complete MCP Agent Framework with JSON-RPC 2.0 server, Socket.IO bridge, agent player intelligence, and comprehensive testing
- ✅ **Iteration 29**: LLM Player Agent with optimized strategic action generation, personality-based decision making, and comprehensive testing
- ✅ **Iteration 30**: Mixed Human-AI Games with AI naming convention, natural turn timing, and seamless multiplayer integration
- ✅ **UI Design System Standardization**: Complete typography system (Inter font, 32/24/20/16/14 scale), 8px spacing scale, 48px button heights, perfect alignment discipline
- ✅ **MCP Protocol**: Full compliance with Model Context Protocol specification 2025-06-18
- ✅ **Agent Intelligence**: AI-Personality-XXXX naming, strategic question generation, confidence-based guessing, comprehensive fallback systems
- ✅ **Real-time Integration**: Event handling mirrors frontend patterns, seamless human-AI mixed gameplay support

### ⭐ NEXT PRIORITY: Database Integration & Polish (Phase 4)

Ready to proceed with database integration and production polish features from Phase 4.

### Next Steps Priority (Completed)
1. ✅ **UI Polish - Header Centering**: **COMPLETED** - GameHeader.tsx uses `flex items-center`
2. ✅ **Messenger-Style Question Interface**: **COMPLETED** - QuestionAnswerItem.tsx implements chat-style layout
3. ✅ **LLM Optimization - Single Request**: **COMPLETED** - answerQuestion.prompt.txt performs both validation and answering in single request
4. ✅ **AI Agent Strategic Questions**: **COMPLETED** - generateStrategicAction() in strategicAction.ts provides intelligent question generation

## Future Enhancements (Deferred)

### Text-to-Speech Feature

**Epic**: Voice narration system to enhance gameplay accessibility and immersion

#### ✅ Basic Implementation Complete
- **TTS Functionality**: Backend generates TTS audio and broadcasts to all players
- **Frontend Integration**: Browser automatically plays received TTS audio
- **Russian Language Support**: TTS works with Russian questions and answers

#### 🐛 Current TTS Issues (Priority Fixes Needed)
- **Question Truncation**: Questions are being trimmed/cut off in TTS audio
- **Missing Answer**: Answer portion is not being included in TTS playback
- **Unnatural Speech**: TTS expression/tone is too quick and robotic, needs more natural pacing
- **Audio Format Optimization**: May need different audio parameters for better quality

#### Core Features:
- **Question & Answer Narration**: As soon as LLM provides answer, read aloud both the question and answer using natural voice synthesis
- **Win Celebration**: Congratulate the game winner with enthusiastic voice message (e.g., "Congratulations! You correctly guessed [word] in [number] questions!")
- **Loss Notification**: Inform players respectfully when game is lost (e.g., "Game over. The answer was [word]. Better luck next round!")
- **Complementary Design**: Voice features complement, not replace, existing textual UI elements
- **Host Control**: Game host can enable/disable text-to-speech when creating room

#### Implementation Tasks:
- [ ] **Browser Speech Synthesis Integration**: Use Web Speech API's `speechSynthesis` for cross-browser compatibility
- [ ] **Voice Settings Configuration**: Add text-to-speech toggle to room creation settings in `GameSettings.tsx`
- [ ] **Answer Narration**: Integrate TTS with `QuestionAnswerItem.tsx` to read question/answer pairs
- [ ] **Win/Loss Voice Messages**: Enhance `WinModal.tsx` and `LoseModal.tsx` with celebratory/consolatory voice messages
- [ ] **Voice Queue Management**: Handle multiple rapid questions with proper speech queuing and cancellation
- [ ] **Accessibility Controls**: Allow players to adjust speech rate, voice selection, and volume
- [ ] **Multilingual Support**: Ensure TTS works with both English and Russian content using appropriate language codes

#### Technical Considerations:
- **Performance**: Ensure voice synthesis doesn't block UI updates or game flow
- **Browser Compatibility**: Graceful fallback when TTS not supported or disabled
- **User Preference Persistence**: Remember individual player's TTS preferences across sessions
- **Interruption Handling**: Allow users to skip/stop current speech if needed

#### Benefits:
- **Accessibility**: Assists visually impaired players and improves inclusive gameplay
- **Immersion**: Creates more engaging, game-show-like experience
- **Multitasking**: Players can listen while focusing on strategy rather than reading
- **Social Enhancement**: Voice announcements create shared moment during wins/losses

### Multilingual Support (English + Russian) - SKIPPED
*Originally planned as Phase 2, moved to future enhancements*

### Game Difficulty Implementation
- [ ] **Implement game difficulty selection (easy-medium-hard)** which would define how difficult to guess the secret word should be
  - **Easy**: Restrict to small, concrete, everyday objects (e.g., "apple", "chair", "book", "car")
  - **Medium**: Include larger objects, animals, and common concepts (e.g., "elephant", "mountain", "guitar", "friendship")  
  - **Hard**: Allow abstract categories and complex concepts (e.g., "love", "democracy", "justice", "algorithm")
  - [ ] Update secret word generation prompt to accept difficulty parameter
  - [ ] Add difficulty selection to room settings UI
  - [ ] Modify LLM word generation to filter by difficulty level
  - [ ] Create difficulty-specific word validation criteria

## Mobile UX Enhancements
- [ ] **Button Full-Width on Mobile**: Make action buttons full-width on mobile devices for better touch accessibility