# 20Q (Twenty Questions) – Project Description

## Vision

A fast, low-latency, multiplayer web game where an LLM Game Master (GM) thinks of a secret word. Players take turns asking **yes/no/unknown/irrelevant** questions. Players can guess the answer by asking "Is it [word]?" questions. Rounds are short, competitive, and replayable. The GM is **grounded** in a curated fact sheet plus a cached Wikipedia snippet for the target word to minimize hallucinations.

## Core Objectives

- **Fun first**: snappy answers (<800 ms), clear UI, low friction to join/play.
- **Reliability**: strictly grounded answers; prefer `unknown` to speculation.
- **Scalability**: rooms, spectators, leaderboards; cost-effective LLM usage.
- **Moddable**: easy to add words; optional RAG for long-tail.

## Game Flow & User Interface

### 1. Landing Page
- **Game title** and description with basic rules
- **Language switcher** in the corner
- **"New Game"** button to create a new game
- **"Join Game"** button to join an existing game

### 2. New Game Page  
- **Name input** for the host player
- **Avatar selection** from pre-defined avatar images
- **Game settings** adjustment options
- **"Create Game"** button to generate room and code

### 3. Join Game Page
- **Name input** for the joining player
- **Avatar selection** from pre-defined avatar images  
- **Room code input** to join existing game
- **"Join"** button to enter the game

### 4. Room Lobby (Round Not Started)
- **Top right**: Player avatar with dropdown menu (Quit game)
- **Top left**: "Invite friends" link (copies room URL to clipboard)
- **Center**: 
  - Host sees large **"Start Round"** button
  - Non-host players see **"Waiting for host to start round"** message
- **Left sidebar**: All player avatars (current player at top, larger)

### 4. Active Round (Game In Progress)
- **Top right**: Player avatar with dropdown menu (Quit game)  
- **Top**: Current turn indicator showing whose turn it is
- **Left sidebar**: All player avatars with current player highlighted (orange border)
- **Center**: Scrollable **Question/Answer history** showing chronological game progress
- **Bottom**: 2-3 line question input text area with **"Submit"** button
  - Placeholder suggests: "Ask your question (e.g., Is it alive? Is it apple?)"

### 5. Victory Scenario
- **Winner**: Large popup modal animation showing **"Correct answer: [word]. You won!"**
  - **"Continue"** button returns to lobby for next round
- **Other players**: Large popup modal animation showing **"Correct answer: [word]. [Player] won!"**
  - **"Continue"** button returns to lobby for next round

### 6. Lose Scenario (Max Questions Reached)
- **All players**: Large popup modal animation showing **"You lost. Correct answer: [word]"**
  - **"Continue"** button returns to lobby for next round

## Current Implementation Status

### ✅ Implemented Features
- **Room creation and joining** with unique 6-character codes
- **Turn-based gameplay** with automatic player rotation
- **Real-time question/answer system** via WebSocket events
- **Question history display** showing all questions and answers chronologically
- **Connection status indicators** and basic error handling
- **Mock answer system** (currently all questions get "yes" responses)

### 🎯 Current UI (Simplified Version)
- Single page application with basic room creation/joining
- Text-based interface showing room code, player list, and turn order
- Question input form appears only during player's turn
- Scrollable question history with player names and answers
- Connection status indicator (Connected/Disconnected)

### 📋 Target UI (Described Above)
The detailed UI flow above represents the target design with:
- Dedicated landing page, lobby, and game screens
- Player avatars and visual turn indicators  
- Modal popups for win/lose scenarios
- Invite links and proper navigation
- Professional game interface with animations

## Game Mechanics

- **Turn-based**: Players rotate asking one question per turn
- **Question types**: Any yes/no question, including guesses like "Is it apple?"
- **Real-time**: All players see questions and answers immediately
- **Win condition**: Ask "Is it [correct word]?" to win the round (to be implemented)
- **Question limit**: 20 questions per round (lose condition if exceeded)

### Answer Types & GM Logic

The LLM Game Master responds with one of four answer types:

- **"Yes"** - The fact is true according to the GM's knowledge
- **"No"** - The fact is false according to the GM's knowledge  
- **"Unknown"** - The fact is not in the GM's preloaded or retrievable knowledge
- **"Irrelevant"** - The question could be answered, but doesn't help logically prune the set of possible answers. Also applies when answering yes or no may differ based on personal opinion or bias, so a definite yes/no would confuse players rather than help them.

#### Examples:

**"Unknown" Answer:**
- Secret word: "Blackberry"
- Question: "Was it the first smartphone sold on a rainy day?"  
- Why Unknown: Even though this is formally a yes/no question, there is no information available to correctly answer this question yes or no.

**"Irrelevant" Answer:**
- Secret word: "Laptop"  
- Question: "Would it be a good name for a rock band?"
- Why Irrelevant: The answer is judgmental - it may be a good name for some people and not good for others. A definite yes/no would not help players identify the secret word.

- Secret word: "Apple"
- Question: "Does this country have more people than Argentina?"
- Why Irrelevant: The question is about countries and demographics, which has no logical connection to identifying whether the secret word is "apple". This type of question doesn't help narrow down the possibilities.

## Non‑Goals (MVP)

- No mobile app (PWA is fine). No voice chat. No complex social graph.

## Success Criteria

- p50 ≤ 400 ms and p95 ≤ 800 ms per answer.
- < 0.5¢ model spend per average round (≤15 questions).
- 95%+ of answers rated correct by internal QA; zero leak of target word.

---

## Development & Process Guidelines

For comprehensive development methodology, systematic processes, code analysis techniques, and style guidelines, see **[DEVELOPMENT_METHODOLOGY.md](./DEVELOPMENT_METHODOLOGY.md)**.

## Current Status
**Phase**: Core Game Logic  
**Completed**: Iteration 27 - Win/Lose Modal System with lobby return functionality
**Current Iteration**: 31 - UI Polish Complete (Phase 2 skipped, ready for Phase 4 - Database & Polish)
**Blockers**: None

**MCP Documentation**: See `MCP_ARCHITECTURE.md` for comprehensive research and implementation plan

### Recent Changes
- **Iteration 1-27**: [Previous iterations detailed in git history]
- **Iteration 28**: Complete MCP Agent Framework implementation with JSON-RPC 2.0 server, Socket.IO bridge to existing game infrastructure, intelligent agent player with personality-based decision making (AI-Sherlock, AI-Maverick, AI-Sage), comprehensive testing scripts, and full compliance with Model Context Protocol specification 2025-06-18
- **Iteration 29**: LLM Player Agent with optimized strategic action generation, personality-based decision making, and comprehensive testing
- **Iteration 30**: Mixed Human-AI Games with AI naming convention, natural turn timing, and seamless multiplayer integration  
- **Iteration 31**: UI Polish Complete - Fixed question history scrollbar with auto-hide on hover, implemented smooth auto-scroll to newest questions, and updated documentation to reflect completed priority tasks
