#!/usr/bin/env node

// Start Agent Player with room code
// Usage: node start-agent.js ROOM_CODE [personality]

import { 
  connect,
  initializeAgentPlayer, 
  joinGameAsAgent,
  getAgentConfig
} from './dist/mcpIndex.js';

const GAME_SERVER_URL = 'http://localhost:3000';

const startAgent = async () => {
  const roomCode = process.argv[2];
  const personality = process.argv[3] || 'sherlock';
  
  if (!roomCode) {
    console.log('❌ Usage: node start-agent.js ROOM_CODE [personality]');
    console.log('📝 Available personalities: sherlock, maverick, sage');
    process.exit(1);
  }
  
  try {
    console.log('🤖 Starting MCP Agent...');
    console.log(`📍 Room Code: ${roomCode}`);
    console.log(`🧠 Personality: ${personality}`);
    console.log('');
    
    // Step 1: Connect to server
    console.log('🔗 Connecting to game server...');
    await connect({
      id: 'mcp-agent',
      name: 'MCPAgent',
      serverUrl: GAME_SERVER_URL
    });
    console.log('✅ Connected to game server');
    
    // Step 2: Initialize agent
    console.log('⚙️ Initializing agent...');
    const agentConfig = {
      agentName: 'will-be-auto-generated',
      personality: personality,
      serverUrl: GAME_SERVER_URL,
      roomCode: roomCode,
      avatar: '🤖'
    };
    
    initializeAgentPlayer(agentConfig);
    const config = getAgentConfig();
    console.log(`✅ Agent initialized: ${config.agentName}`);
    
    // Step 3: Join room
    console.log(`🎮 Joining room ${roomCode}...`);
    await joinGameAsAgent();
    console.log('✅ Successfully joined game room!');
    
    console.log('');
    console.log('🎯 Agent is now active in the game!');
    console.log('   - Using real LLM for strategic question generation');
    console.log('   - Will automatically take turns when it\'s their turn');
    console.log('   - Press Ctrl+C to disconnect');
    console.log('');
    
    // Keep process alive
    await new Promise(() => {}); // Never resolves
    
  } catch (error) {
    console.error('❌ Agent startup failed:', error.message);
    process.exit(1);
  }
};

startAgent().catch(console.error);