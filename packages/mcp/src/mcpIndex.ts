// MCP Agent Framework for 20Q Game
// Allows LLM agents to join and play 20Q games via Model Context Protocol

// Export types and schemas
export type {
  MCPAgentConfig,
  JoinRoomArgs,
  AskQuestionArgs,
  GetGameStateArgs,
  JoinRoomResult,
  AskQuestionResult,
  GameStateResult,
} from './types.js';

export {
  JoinRoomArgsSchema,
  AskQuestionArgsSchema,
  GetGameStateArgsSchema,
} from './types.js';

// Export connection functions
export {
  connect,
  disconnect,
  isConnected,
} from './connection.js';

// Export tool functions
export {
  joinRoom,
  askQuestion,
  getGameState,
} from './tools.js';

// Export MCP server functions
export {
  createMCPServer,
  startMCPServer,
} from './server.js';

// Export services
export {
  handleToolsList,
  handleToolsCall,
} from './services.js';

// Export agent player functions
export {
  initializeAgentPlayer,
  joinGameAsAgent,
  takeTurn,
  handleRoomStateChange,
} from './agentPlayer.js';

// Export state functions
export {
  getAgentConfig,
  isAgentInitialized,
  type AgentPlayerConfig,
} from './state.js';

// Package version
export const MCP_VERSION = '0.1.0';
