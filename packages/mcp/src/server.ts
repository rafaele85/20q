import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { connect } from './connection.js';
import type { MCPAgentConfig } from './types.js';
import {
  joinRoom,
  askQuestion,
  getGameState,
} from './tools.js';
import {
  JoinRoomArgsSchema,
  AskQuestionArgsSchema,
  GetGameStateArgsSchema,
} from './types.js';

// Create MCP Server for 20Q Game  
export const createMCPServer = () => {
  const server = new McpServer(
    {
      name: '20q-game-agent',
      version: '1.0.0',
    },
    { capabilities: { tools: {} } },
  );

  // Register tools using the McpServer.tool() method
  server.registerTool('join_room', {
    title: 'Join Game Room',
    description: 'Join a 20Q game room as an AI agent player',
    inputSchema: {
      roomCode: JoinRoomArgsSchema.shape.roomCode,
      agentName: JoinRoomArgsSchema.shape.agentName,
      avatar: JoinRoomArgsSchema.shape.avatar,
    },
  }, async ({
    roomCode,
    agentName,
    avatar,
  }) => {
    const result = await joinRoom({
 roomCode,
agentName,
avatar, 
});
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result),
        },
      ],
    };
  });

  server.registerTool('ask_question', {
    title: 'Ask Question',
    description: 'Ask a yes/no question in the current 20Q game',
    inputSchema: {
      roomId: AskQuestionArgsSchema.shape.roomId,
      question: AskQuestionArgsSchema.shape.question,
    },
  }, async ({
    roomId,
    question,
  }) => {
    const result = await askQuestion({
 roomId,
question, 
});
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result),
        },
      ],
    };
  });

  server.registerTool('get_game_state', {
    title: 'Get Game State',
    description: 'Get the current state of the game room',
    inputSchema: { roomId: GetGameStateArgsSchema.shape.roomId },
  }, async ({ roomId }) => {
    const result = await getGameState({ roomId });
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result),
        },
      ],
    };
  });

  return server;
};

// Initialize and start MCP server
export const startMCPServer = async (agentConfig: MCPAgentConfig) => {
  // First connect to the 20Q game server
  try {
    await connect(agentConfig);
    // eslint-disable-next-line no-console, no-undef
    console.log(`[MCP Server] Connected to game server: ${agentConfig.serverUrl}`);
  } catch (error) {
    // eslint-disable-next-line no-console, no-undef
    console.error('[MCP Server] Failed to connect to game server:', error);

    throw new Error('Failed to connect to game server');
  }

  // Create the MCP server
  const server = createMCPServer();

  // Set up transport (stdio for MCP communication)
  const transport = new StdioServerTransport();
  
  // Connect server to transport
  await server.connect(transport);
  
  // eslint-disable-next-line no-console, no-undef
  console.log(`[MCP Server] 20Q Game Agent server started for ${agentConfig.name}`);
};
