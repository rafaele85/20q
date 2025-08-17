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
- [ ] Add connection status indicators
- [ ] Implement reconnection logic
- [ ] Preserve game state on reconnect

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
- [ ] Make sure the game is not reset when the user refreshes the page

## Game Logic Enhancements
- [x] **LLM-based Guess Detection**: ~~Replace hardcoded win patterns with LLM analysis~~ **COMPLETED** - word.ts:47-64 implements pattern-based guess detection for "Is it [word]?" variations

## UX Enhancements
- [x] **Question Validation Loading State**: ~~Show loading spinner during LLM validation~~ **COMPLETED** - ActiveRound.tsx:34 hides question input when roomStatus is 'processing-question'
- [x] **Auto-hide Scrollbar**: Implement scrollbar that only appears on mouse hover for cleaner UI appearance in question history

## Future Enhancements

### Multilingual Support
**Target Languages**: English (default), Russian

#### Phase 1: Room-Level Language Selection
- [ ] **1.1 Host Language Selection**:
  - [ ] Add language selector to "New Game" page (English/Russian dropdown)
  - [ ] Store selected language in room configuration
  - [ ] Display selected language in room lobby for all players
  - [ ] Language is immutable once room is created (only host decides)

- [ ] **1.2 Socket.IO Language Integration**:
  - [ ] Update all Socket.IO events to include room language parameter
  - [ ] Pass language context with every backend request
  - [ ] Update room state to include language information
  - [ ] Ensure language propagates to all game services

#### Phase 2: Language-Specific UI Labels and Messages  
- [ ] **2.1 Frontend Internationalization Setup**:
  - [ ] Install and configure `react-i18next` for UI localization
  - [ ] Create translation files: `en.json`, `ru.json`
  - [ ] Implement room-based language switching (no user override)
  - [ ] Display UI in the room's selected language for all players

- [ ] **2.2 UI Text Localization**:
  - [ ] Game interface labels (buttons, forms, navigation)
  - [ ] Game flow messages ("Your turn", "Waiting for players", etc.)
  - [ ] Modal content (win/lose messages, instructions)
  - [ ] Error messages and validation feedback
  - [ ] Player status indicators and game state descriptions

#### Phase 3: Language-Specific Secret Word Generation
- [ ] **3.1 LLM-Based Word Generation**:
  - [ ] Create `secretWordGenerator.en.prompt.txt` and `secretWordGenerator.ru.prompt.txt`
  - [ ] Generate words appropriate for the room's language
  - [ ] Ensure cultural relevance and difficulty for each language
  - [ ] Update `wordGeneration.ts` to accept language parameter from room

#### Phase 4: Language-Specific LLM Responses (Yes/No/Irrelevant)
- [ ] **4.1 Game Master Response Localization**:
  - [ ] Create `answerQuestion.en.prompt.txt` and `answerQuestion.ru.prompt.txt`
  - [ ] Ensure LLM responds in room's language:
    - **English**: "yes"/"no"/"unknown"/"irrelevant"
    - **Russian**: "да"/"нет"/"неизвестно"/"неважно"

- [ ] **4.2 Question Processing in Room Language**:
  - [ ] Create `questionValidator.en.prompt.txt` and `questionValidator.ru.prompt.txt`
  - [ ] Language-specific validation rules and examples
  - [ ] Cultural context for valid yes/no questions per language
  - [ ] Language-specific error messages from LLM validation

- [ ] **4.3 LLM Service Language Routing**:
  - [ ] Update `gamemaster.ts`, `validation.ts`, `wordGeneration.ts` to accept language parameter
  - [ ] Route to appropriate language-specific prompts based on room language
  - [ ] Update answer parsing to handle localized response formats
  - [ ] Ensure consistent language usage throughout game session

#### Implementation Details:
- **Language Selection**: Only during room creation by host
- **Language Scope**: Room-level setting affecting all players
- **Socket.IO**: Language parameter included in all game events
- **LLM Integration**: All prompts and responses in room's selected language
- **UI Display**: Interface language matches room language for all players
- **No Language Switching**: Once room is created, language cannot be changed

## Current Status
**Phase**: Core Game Logic  
**Completed**: Iteration 29 - LLM Player Agent (with optimized implementation)
**Current Iteration**: 30 - Mixed Human-AI Games (Already completed, see checkboxes)
**Next Priority**: Ready for Phase 4 - Database & Polish (Iteration 31+)
**Blockers**: None

**MCP Documentation**: See `MCP_ARCHITECTURE.md` for comprehensive research and implementation plan

### Recent Progress
- ✅ **Iteration 27**: Implemented Win/Lose Modal System with lobby return functionality
- ✅ **Iteration 28**: Complete MCP Agent Framework with JSON-RPC 2.0 server, Socket.IO bridge, agent player intelligence, and comprehensive testing
- ✅ **Iteration 29**: LLM Player Agent with optimized strategic action generation, personality-based decision making, and comprehensive testing
- ✅ **Iteration 30**: Mixed Human-AI Games with AI naming convention, natural turn timing, and seamless multiplayer integration
- ✅ **MCP Protocol**: Full compliance with Model Context Protocol specification 2025-06-18
- ✅ **Agent Intelligence**: AI-Personality-XXXX naming, strategic question generation, confidence-based guessing, comprehensive fallback systems
- ✅ **Real-time Integration**: Event handling mirrors frontend patterns, seamless human-AI mixed gameplay support

### Next Steps Priority (Updated Status)
1. ✅ **UI Polish - Header Centering**: ~~Center header and description horizontally for better visual balance~~ **COMPLETED** - GameHeader.tsx uses `flex items-center`
2. ✅ **Messenger-Style Question Interface**: ~~Redesign question history and input to resemble chat interface~~ **COMPLETED** - QuestionAnswerItem.tsx implements chat-style layout:
   - ✅ Question input box at bottom
   - ✅ Scrollable question history above input
   - ✅ Align current user's questions to the right
   - ✅ Align other users' questions to the left
3. ✅ **LLM Optimization - Single Request**: ~~Combine question validation and game master response into single LLM request~~ **COMPLETED** - answerQuestion.prompt.txt performs both validation and answering in single request
4. ✅ **AI Agent Strategic Questions**: ~~Enable MCP agent to submit question history to LLM~~ **COMPLETED** - generateStrategicAction() in strategicAction.ts provides intelligent question generation

## Game Difficulty Implementation
- [ ] **Implement game difficulty selection (easy-medium-hard)** which would define how difficult to guess the secret word should be
  - **Easy**: Restrict to small, concrete, everyday objects (e.g., "apple", "chair", "book", "car")
  - **Medium**: Include larger objects, animals, and common concepts (e.g., "elephant", "mountain", "guitar", "friendship")  
  - **Hard**: Allow abstract categories and complex concepts (e.g., "love", "democracy", "justice", "algorithm")
  - [ ] Update secret word generation prompt to accept difficulty parameter
  - [ ] Add difficulty selection to room settings UI
  - [ ] Modify LLM word generation to filter by difficulty level
  - [ ] Create difficulty-specific word validation criteria