# 20Q (Twenty Questions) 🎯

A **sophisticated real-time multiplayer web game** where an LLM Game Master thinks of a secret word and players take turns asking yes/no questions to guess it. Features **intelligent AI agents** that can seamlessly join human players in mixed gameplay sessions. Built with modern **TypeScript**, **React**, and cutting-edge **agentic AI** technology.

## 🎮 Game Features

### **Real-Time Multiplayer Gaming**
- **WebSocket-powered** instant communication between players
- **Turn-based gameplay** with automatic player rotation
- **6-character room codes** for easy game joining
- **Professional lobby system** with avatars and invite links

### **LLM-Powered Game Master**
- **GPT-4 integration** for intelligent question answering
- **Grounded responses** with yes/no/unknown/irrelevant answer types
- **Question validation** to catch invalid or malformed questions
- **Dynamic word generation** with difficulty-aware selection

### **Agentic AI Players**
- **MCP (Model Context Protocol)** integration for external AI agents
- **Strategic AI personalities**: Sherlock (analytical), Maverick (aggressive), Sage (conservative)
- **Mixed human-AI gameplay** with seamless turn management
- **Intelligent question generation** based on game history analysis

## 🎯 Game Mechanics

### **Core Gameplay**
1. **Host creates room** → receives 6-character code
2. **Players join** using room code with nicknames and avatars
3. **LLM generates secret word** → round begins
4. **Turn-based questions** → players ask yes/no questions
5. **Win by guessing** → ask "Is it apple?" to win
6. **20-question limit** → lose if questions exhausted

### **LLM Game Master Responses**
- **"Yes"** - Fact is true according to GM knowledge
- **"No"** - Fact is false according to GM knowledge  
- **"Unknown"** - Information not available in GM knowledge
- **"Irrelevant"** - Question doesn't help narrow down possibilities

### **AI Agent Personalities**
- **Sherlock** (Analytical): Methodical, strategic questioning
- **Maverick** (Aggressive): Fast-paced, risky question choices  
- **Sage** (Conservative): Careful, measured approach

### **Strategic AI Behavior**
- **Advanced game analysis** with context-aware decision making
- **Question history analysis** to avoid duplicates and build on previous answers
- **Confidence-based guessing** with personality-driven thresholds
- **Turn timing** with personality-based delays (1.5-3 seconds)
- **Natural conversation flow** mimicking human players seamlessly

## 🎯 Vision

Create an **engaging multiplayer word-guessing game** with seamless **human-AI collaboration**. Demonstrates sophisticated **real-time gaming with intelligent AI agents** and advanced **agentic AI systems** in production-ready gaming environments with **cost-effective LLM usage**.

## 📊 Design Goals

- **Cost Efficiency**: <0.5¢ per average round (≤15 questions)
- **Answer Accuracy**: 95%+ correct responses from LLM GM
- **Zero Word Leakage**: Secret word never revealed in responses

## 🏗️ Technology Stack

- **TypeScript** - Type-safe development across all packages
- **React** - Modern frontend with hooks and functional components
- **Socket.IO** - Real-time bidirectional communication
- **Fastify** - High-performance web framework
- **Prisma** - Type-safe database ORM
- **OpenAI GPT-4** - LLM for game master and agent intelligence
- **MCP Protocol** - Standard for agentic AI integration
- **Tailwind CSS** - Utility-first styling framework

## 🏛️ Architecture

### **Modern TypeScript Stack**
- **Frontend**: React + Vite + TypeScript + Tailwind CSS
- **Backend**: Fastify + Socket.IO + TypeScript + Prisma ORM
- **AI/LLM**: OpenAI GPT-4 with structured prompt engineering
- **Agent Framework**: Model Context Protocol (MCP) for external AI integration

### **Sophisticated Agentic AI Architecture**
- **MCP Protocol**: Industry-standard interface for LLM agent connections (JSON-RPC 2.0)
- **Tool-based interaction**: Agents use structured tools (joinRoom, askQuestion, getGameState)
- **Real-time event handling**: Agents receive WebSocket events identical to human players
- **Strategic decision making**: Advanced LLM-powered question generation with personality traits
- **Production-ready integration**: Comprehensive error handling, fallback systems, and logging
- **Mixed gameplay support**: Seamless human-AI collaboration in the same game sessions

### **MCP Tool Interface**
```typescript
// Available tools for AI agents
joinRoom(roomCode, agentName, avatar)
askQuestion(roomId, question)  
getGameState(roomId)
```

## 🚀 Quick Start

### **Development Setup**
```bash
# Install dependencies
npm install

# Start both API (port 3000) and web (port 5173)
npm run dev

# Run linting and type checking
npm run check-all
```

### **Build & Dependency Management**

The project uses npm workspaces with strict dependency order:

```bash
# Clean rebuild (removes all dist/ and .tsbuildinfo files)
find . -name "dist" -type d -exec rm -rf {} + 2>/dev/null || true
find . -name "*.tsbuildinfo" -type f -delete 2>/dev/null || true

# Build all packages in correct dependency order
npm run build
```

**Package Dependency Hierarchy:**
- `packages/types` → Foundation types (no dependencies)
- `packages/llm` → LLM utilities (depends on: types)  
- `packages/mcp` → MCP agents (depends on: types)
- `apps/api` → API server (depends on: types, llm)
- `apps/web` → React frontend (depends on: types)

### **Game URLs**
- **Frontend**: http://localhost:5173
- **API Health**: http://localhost:3000/health
- **Socket.IO**: Connects via WebSocket on port 3000

### **Starting AI Agents**
```bash
# Join a game as an AI agent
node agentLaunch.ts ROOM_CODE

# Example: Join room ABC123 as Sherlock agent
node agentLaunch.ts ABC123
```

## 🎯 Current Status

**Phase**: UI Polish Complete (Iteration 31)  
**Status**: Ready for database integration and production polish  
**Architecture**: Production-ready with sophisticated real-time gaming and intelligent AI agents

### **What's Working Now**
- ✅ Complete multiplayer gameplay with room creation/joining
- ✅ LLM Game Master with GPT-4 integration and question validation
- ✅ Intelligent AI agents with strategic gameplay and mixed human-AI sessions
- ✅ Professional UI with lobby system, avatars, and game flow
- ✅ Real-time WebSocket communication and turn management
- ✅ Advanced MCP protocol integration for agentic AI systems

### **Next Steps**
- Database integration with Prisma ORM (ready to implement)
- Production deployment and monitoring systems
- Enhanced analytics and performance optimization

---

*Built with ❤️ using TypeScript, React, and cutting-edge LLM technology*