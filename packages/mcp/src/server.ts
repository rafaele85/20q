import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { connect } from './connection.js';
import type { MCPAgentConfig } from './types.js';
import {
  joinRoom,
  askQuestion,
  getGameState,
} from './tools.js';

// Create MCP Server for 20Q Game  
export const createMCPServer = () => {
  const server = new Server(
    {
      name: '20q-game-agent',
      version: '1.0.0',
    },
    { capabilities: { tools: {} } },
  );

  // Define available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: 'join_room',
          description: 'Join a 20Q game room as an AI agent player',
          inputSchema: {
            type: 'object',
            properties: {
              roomCode: {
 type: 'string',
description: 'The room code to join', 
},
              agentName: {
 type: 'string',
description: 'Name for the AI agent', 
},
              avatar: {
 type: 'string',
description: 'Avatar for the AI agent', 
},
            },
            required: [
'roomCode',
'agentName',
'avatar',
],
          },
        },
        {
          name: 'ask_question',
          description: 'Ask a yes/no question in the 20Q game',
          inputSchema: {
            type: 'object',
            properties: {
              roomId: {
 type: 'string',
description: 'The room ID', 
},
              question: {
 type: 'string',
description: 'The question to ask', 
},
            },
            required: ['roomId', 'question'],
          },
        },
        {
          name: 'get_game_state',
          description: 'Get the current state of the game room',
          inputSchema: {
            type: 'object',
            properties: {
 roomId: {
 type: 'string',
description: 'The room ID', 
}, 
},
            required: ['roomId'],
          },
        },
      ],
    };
  });

  // Handle tool execution
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    switch (name) {
      case 'join_room': {
        const {
 roomCode, agentName, avatar, 
} = args as {
          roomCode: string;
          agentName: string;
          avatar: string;
        };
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
      }
      case 'ask_question': {
        const { roomId, question } = args as { roomId: string; question: string };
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
      }
      case 'get_game_state': {
        const { roomId } = args as { roomId: string };
        const result = await getGameState({ roomId });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  });

  return server;
};

// Initialize and start MCP server
export const startMCPServer = async (agentConfig: MCPAgentConfig) => {
  // First connect to the 20Q game server
  try {
    await connect(agentConfig);
  } catch {
    throw new Error('Failed to connect to game server');
  }

  // Create the MCP server
  const server = createMCPServer();

  // Set up transport (stdio for MCP communication)
  const transport = new StdioServerTransport();
  
  // Connect server to transport
  await server.connect(transport);
};
