// Test AI Agent - Join game room ZCXP3K
import { initializeAgentPlayer, joinGameAsAgent, updateAgentState } from './packages/mcp/dist/agentPlayer.js';
import { initializeMCPServer } from './packages/mcp/dist/server.js';

// Initialize MCP server
console.log('Starting MCP server...');
await initializeMCPServer();

// Configure agent to join the game
const agentConfig = {
  agentName: 'TestAgent', // Will be overridden to AI-xxx format
  personality: 'sherlock', // Sherlock Holmes personality - analytical and methodical
  serverUrl: 'http://localhost:3000',
  roomCode: 'ZCXP3K',
  avatar: '🕵️', // Detective emoji for Sherlock
};

console.log('Initializing AI agent...');
initializeAgentPlayer(agentConfig);

console.log('Joining game room...');
try {
  const result = await joinGameAsAgent();
  console.log('✅ AI agent successfully joined the game!');
  console.log('Agent details:', result);
  
  // Keep the agent running to participate in the game
  console.log('🎮 AI agent is now active and will participate when it\'s their turn');
  console.log('💡 The agent will automatically take turns using strategic questions');
  
} catch (error) {
  console.error('❌ Failed to join game:', error.message);
  process.exit(1);
}