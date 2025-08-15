// Agent Launch - Start AI agent with configuration file
import { config } from 'dotenv';
import { readFileSync } from 'fs';

// Load environment variables from root .env file
config();
import { initializeAgentPlayer, joinGameAsAgent, updateAgentState } from './packages/mcp/dist/agentPlayer.js';
import { connect } from './packages/mcp/dist/connection.js';
import type { AgentPlayerConfig } from './packages/mcp/src/agentPlayer.js';

// Read configuration from file and command line arguments
const loadConfig = (): AgentPlayerConfig => {
  // Get room code from command line argument
  const roomCode = process.argv[2];
  
  if (!roomCode) {
    console.error('❌ Room code is required as command line argument');
    console.log('📝 Usage: npm run agent <ROOM_CODE>');
    console.log('📝 Example: npm run agent ABC123');
    process.exit(1);
  }

  try {
    const configPath = './agentConfig.json';
    const configData = readFileSync(configPath, 'utf-8');
    const config = JSON.parse(configData);
    
    return {
      agentName: 'Agent', // Will be auto-generated with AI-xxx format
      personality: config.personality || 'sherlock',
      serverUrl: config.serverUrl || 'http://localhost:3000',
      roomCode, // ES6 shorthand for roomCode: roomCode
      avatar: config.avatar || '🤖',
    };
  } catch (error) {
    console.error('❌ Failed to load config file:', error instanceof Error ? error.message : 'Unknown error');
    console.log('📝 Please ensure agentConfig.json exists with required fields: personality, serverUrl, avatar');
    process.exit(1);
  }
};

// Launch agent
const launchAgent = async () => {
  console.log('🚀 Starting AI agent...');
  
  // Load configuration
  const config = loadConfig();
  console.log(`⚙️  Configuration loaded: ${config.personality} personality, room ${config.roomCode}`);
  
  try {
    // Initialize connection to game server
    console.log('🔌 Connecting to game server...');
    await connect(config);
    
    // Initialize agent player
    console.log('🤖 Initializing AI agent...');
    initializeAgentPlayer(config);
    
    // Join the game room
    console.log('🎮 Joining game room...');
    const result = await joinGameAsAgent();
    
    if (result.success) {
      console.log('✅ AI agent successfully joined the game!');
      console.log(`🎯 Agent is now active and will participate when it's their turn`);
      console.log(`💡 Using ${config.personality} personality with strategic question approach`);
      
      // Keep the process running
      process.on('SIGINT', () => {
        console.log('\n👋 AI agent shutting down...');
        process.exit(0);
      });
      
    } else {
      console.error('❌ Failed to join game:', result.error);
      process.exit(1);
    }
    
  } catch (error) {
    console.error('❌ Agent launch failed:', error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
};

// Start the agent
void launchAgent();