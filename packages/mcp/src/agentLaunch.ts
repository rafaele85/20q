// Agent Launch - Start AI agent with configuration file
import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

// Load environment variables from root .env file
config();
import { initializeAgentPlayer, joinGameAsAgent, connect, type AgentPlayerConfig } from './mcpIndex.js';

// Read configuration from file and command line arguments
const loadConfig = (): AgentPlayerConfig => {
  // Get room code from command line argument
  const roomCode = process.argv[2];
  
  if (!roomCode) {
    // eslint-disable-next-line no-console
    console.error('❌ Room code is required as command line argument');
    // eslint-disable-next-line no-console
    console.log('📝 Usage: npm run agent <ROOM_CODE>');
    // eslint-disable-next-line no-console
    console.log('📝 Example: npm run agent ABC123');
    process.exit(1);
  }

  try {
    const filename = fileURLToPath(import.meta.url);
    const dirName = dirname(filename);
    const configPath = `${dirName}/agentConfig.json`;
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
    // eslint-disable-next-line no-console
    console.error('❌ Failed to load config file:', error instanceof Error ? error.message : 'Unknown error');
    // eslint-disable-next-line no-console
    console.log('📝 Please ensure agentConfig.json exists with required fields: personality, serverUrl, avatar');
    process.exit(1);
  }
};

// Launch agent
const launchAgent = async () => {
  // eslint-disable-next-line no-console
  console.log('🚀 Starting AI agent...');
  
  // Load configuration
  const config = loadConfig();
  // eslint-disable-next-line no-console
  console.log(`⚙️  Configuration loaded: ${config.personality} personality, room ${config.roomCode}`);
  
  try {
    // Initialize connection to game server
    // eslint-disable-next-line no-console
    console.log('🔌 Connecting to game server...');
    const mcpConfig = {
      id: `agent-${Date.now()}`,
      name: config.agentName,
      serverUrl: config.serverUrl,
    };
    await connect(mcpConfig);
    
    // Initialize agent player
    // eslint-disable-next-line no-console
    console.log('🤖 Initializing AI agent...');
    initializeAgentPlayer(config);
    
    // Join the game room
    // eslint-disable-next-line no-console
    console.log('🎮 Joining game room...');
    const result = await joinGameAsAgent();
    
    if (result.success) {
      // eslint-disable-next-line no-console
      console.log('✅ AI agent successfully joined the game!');
      // eslint-disable-next-line no-console
      console.log('🎯 Agent is now active and will participate when it\'s their turn');
      // eslint-disable-next-line no-console
      console.log(`💡 Using ${config.personality} personality with strategic question approach`);
      
      // Keep the process running
      process.on('SIGINT', () => {
        // eslint-disable-next-line no-console
        console.log('\n👋 AI agent shutting down...');
        process.exit(0);
      });
      
    } else {
      // eslint-disable-next-line no-console
      console.error('❌ Failed to join game:', result.error);
      process.exit(1);
    }
    
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('❌ Agent launch failed:', error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
};

// Start the agent
void launchAgent();