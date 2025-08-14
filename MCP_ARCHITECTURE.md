# MCP Agent Framework Architecture for 20Q Game

## Research Summary

### What is Model Context Protocol (MCP)?

The Model Context Protocol (MCP) is an open standard introduced by Anthropic in November 2024 for connecting AI assistants to external systems, tools, and data sources. Think of MCP like a USB-C port for AI applications - it provides a standardized way to connect AI models to different data sources and tools.

**Current Specification**: 2025-06-18 with OAuth 2.1 security improvements

### Key MCP Components

1. **Tools** (Model-controlled): Functions that LLMs can call to perform specific actions
2. **Resources** (Application-controlled): Data sources that LLMs can access
3. **Prompts** (User-controlled): Pre-defined templates for optimal tool/resource usage

### Communication Protocol
- Uses JSON-RPC 2.0 for all client-server communication
- Establishes three-layer architecture:
  - **Hosts**: LLM applications (like Claude Desktop)
  - **Clients**: Connectors within host applications  
  - **Servers**: External programs exposing tools/resources

### Industry Adoption (2024-2025)
- **OpenAI**: Adopted MCP across ChatGPT, Agents SDK, Responses API (March 2025)
- **Google DeepMind**: MCP support in Gemini models (April 2025)
- **Microsoft**: Integration across GitHub, Microsoft 365, Azure
- **Early Adopters**: Block, Apollo, Zed, Replit, Codeium, Sourcegraph
- **Ecosystem**: 1,000+ open-source connectors by February 2025

## How MCP Works for Games

### Game Agent Implementation Pattern
```javascript
// Agent connects as MCP client to game server
const agent = new MCPAgent({
  name: "20Q Player",
  capabilities: ["ask_questions", "analyze_patterns"]
});

// Game actions exposed as MCP tools
await agent.callTool("join_room", { roomCode: "ABC123" });
await agent.callTool("ask_question", { question: "Is it alive?" });
const gameState = await agent.callTool("get_game_state", {});
```

### Real-time Communication Flow
1. LLM Agent connects to MCP Server via JSON-RPC
2. MCP Server bridges to existing Socket.IO game events
3. Game state changes broadcast to all connected clients (human + AI)
4. Agents receive updates and make strategic decisions

## Proposed Technical Architecture

```
┌─────────────────┐    JSON-RPC 2.0     ┌──────────────────┐
│ LLM Agent       │ ◄─────────────────► │ MCP Server       │
│ (MCP Client)    │                     │ (packages/mcp)   │
└─────────────────┘                     └──────────────────┘
                                                │
                                        Socket.IO Events
                                                │
                                                ▼
┌─────────────────┐    WebSocket        ┌──────────────────┐
│ Human Players   │ ◄─────────────────► │ Game Server      │
│ (apps/web)      │                     │ (apps/api)       │
└─────────────────┘                     └──────────────────┘
```

## MCP Tools for 20Q Game

### Core Game Tools
1. **`join_room`**
   - Args: `{ roomCode: string, agentName: string, avatar: string }`
   - Action: Agent joins game room as player
   - Maps to: `room:join` Socket.IO event

2. **`ask_question`**
   - Args: `{ roomId: string, question: string }`
   - Action: Agent submits question during their turn
   - Maps to: `question:submit` Socket.IO event

3. **`get_game_state`**
   - Args: `{ roomId: string }`
   - Action: Agent observes current game state
   - Returns: Room state, turn info, question history

4. **`analyze_history`**
   - Args: `{ roomId: string, lastNQuestions?: number }`
   - Action: Agent analyzes question/answer patterns
   - Returns: Strategic insights and suggestions

### Advanced Tools (Future)
- `create_room` - Agent hosts new game
- `make_guess` - Strategic guess submission
- `observe_room` - Spectator mode for analysis
- `get_player_stats` - Performance analytics

## Implementation Plan

### Phase 1: MCP Server Foundation (Iteration 28)
**Goal**: Create MCP server that exposes 20Q game as tools to LLM agents

**Step 1**: Package Structure
- Create `packages/mcp` with MCP SDK dependency
- TypeScript configuration following project standards
- Basic type definitions for agent configuration

**Step 2**: MCP Tool Definitions
- Define JSON-RPC tool schemas for game actions
- Create Zod validation schemas
- Type-safe tool argument interfaces

**Step 3**: MCP Server Implementation
- JSON-RPC 2.0 server using MCP SDK
- Tool handler functions with arrow function architecture
- Bridge MCP calls to Socket.IO game events

**Step 4**: Socket.IO Integration
- Connect to existing game server Socket.IO instance
- Translate MCP tool calls to socket events
- Route game events back to MCP clients

### Phase 2: Agent Capabilities (Iteration 29)
**Goal**: Create intelligent LLM agent that plays strategically

**Features**:
- Question strategy analysis based on game history
- Pattern recognition from yes/no answers  
- Strategic question generation (broad categories → specific items)
- Win condition detection and optimal guess timing
- Personality traits (aggressive, conservative, analytical)

### Phase 3: Mixed Gameplay (Iteration 30)
**Goal**: Enable human + AI player games

**Features**:
- Room settings for AI player limits and difficulty
- UI indicators distinguishing human vs AI players
- Turn management with mixed player types
- Balanced gameplay pacing and difficulty adjustment

## Technical Benefits

### For 20Q Game
- **Enhanced Gameplay**: AI players provide consistent competition
- **Testing Platform**: Automated testing of game mechanics
- **Scalability**: Fill empty rooms with AI players
- **Learning Tool**: Players learn strategy by observing AI

### For MCP Ecosystem
- **Game Use Case**: Demonstrates MCP for interactive, real-time applications
- **Multi-Agent Systems**: Shows agent coordination and competition
- **Protocol Extension**: May drive MCP feature requests for gaming

### For Development
- **Standardized Interface**: Any MCP-compatible LLM can join games
- **Modular Architecture**: Clean separation between game logic and AI
- **Extensibility**: Easy to add new agent capabilities
- **Reusability**: MCP server can support multiple game types

## Security Considerations

### MCP Security Features (2025 Spec)
- OAuth 2.1 authentication for remote servers
- Resource Indicators (RFC 8707) for token scoping
- Explicit user consent requirements
- Tool execution treated as potentially risky code

### 20Q-Specific Security
- Agent rate limiting to prevent spam
- Turn validation to ensure fair play
- Room access control and permissions
- Audit logging for agent actions

## Implementation Approach

### Development Principles
- **Module-based**: No classes, arrow functions only (project standard)
- **Incremental**: 3-4 files per development step
- **Test-Driven**: Test with existing game mechanics first
- **Standards-Compliant**: Follow TypeScript/ESLint project rules

### Integration Strategy
- **Non-Breaking**: MCP layer sits alongside existing web client
- **Backward Compatible**: Human players unaffected by agent addition
- **Performance**: Minimal impact on existing game server
- **Monitoring**: Comprehensive logging and error handling

## Future Enhancements

### Advanced Agent Features
- Multi-game learning and strategy adaptation
- Team-based play with coordinated AI agents
- Tournament systems with AI participants
- Cross-game agent personalities and skills

### MCP Protocol Extensions
- Real-time streaming resources for live game updates
- Batch tool execution for complex strategies
- Agent-to-agent communication protocols
- Game-specific MCP extensions and standards

## References

- [MCP Specification 2025-06-18](https://modelcontextprotocol.io/specification/2025-06-18)
- [Anthropic MCP Introduction](https://www.anthropic.com/news/model-context-protocol)
- [OpenAI Agents SDK MCP Support](https://openai.github.io/openai-agents-python/mcp/)
- [MCP Agent Implementation Examples](https://github.com/lastmile-ai/mcp-agent)