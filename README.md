# 20Q (Twenty Questions) 🎯

A **multiplayer web game** where an LLM Game Master thinks of a secret word and players take turns asking yes/no questions to guess it. Built with modern **TypeScript**, **React**, and **agentic AI** capabilities.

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
- **Question history analysis** to avoid duplicates
- **Turn timing** with personality-based delays (1.5-3 seconds)
- **Natural conversation flow** mimicking human players

## 🎯 Vision

Create an **engaging multiplayer word-guessing game** with seamless **human-AI collaboration**. Demonstrate the power of **agentic AI systems** in real-time gaming environments with **cost-effective LLM usage**.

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

### **Agentic AI Architecture**
- **MCP Protocol**: Standard interface for LLM agent connections
- **Tool-based interaction**: Agents use structured tools (joinRoom, askQuestion, getGameState)
- **Real-time event handling**: Agents receive WebSocket events like human players
- **Strategic decision making**: LLM-powered question generation with personality traits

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

---

*Built with ❤️ using TypeScript, React, and cutting-edge LLM technology*