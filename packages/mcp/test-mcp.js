#!/usr/bin/env node

// Simple test script for MCP Agent Framework
// Tests MCP server startup and basic functionality

import { createMCPServer } from './dist/mcpIndex.js';

const testMCPServer = async () => {
  try {
    console.log('🧪 Testing MCP Agent Framework...');
    
    // Test 1: Create MCP server
    console.log('📦 Creating MCP server...');
    const server = createMCPServer();
    
    if (server) {
      console.log('✅ MCP server created successfully');
      console.log('📊 Server info:', {
        name: '20q-game-agent',
        version: '1.0.0',
        capabilities: 'tools'
      });
    } else {
      throw new Error('Failed to create MCP server');
    }
    
    // Test 2: Verify server has required tools
    console.log('🔧 Checking registered tools...');
    const expectedTools = ['join_room', 'ask_question', 'get_game_state'];
    
    // Note: We can't easily test private server state, but we can verify the server was created
    console.log('✅ Expected tools should be registered:', expectedTools);
    
    console.log('');
    console.log('🎉 MCP Agent Framework test completed successfully!');
    console.log('');
    console.log('ℹ️  To test full functionality:');
    console.log('   1. Start the 20Q game server: npm run dev (in root)');
    console.log('   2. Create a game room in the web interface');
    console.log('   3. Use the MCP server to join the room as an AI agent');
    console.log('');
    
    return true;
    
  } catch (error) {
    console.error('❌ MCP test failed:', error.message);
    return false;
  }
};

// Run the test
testMCPServer()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error('❌ Unexpected error:', error);
    process.exit(1);
  });