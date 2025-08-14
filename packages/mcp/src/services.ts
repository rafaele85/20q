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

// Handle tools/list request
export const handleToolsList = async () => {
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
              description: 'Room code to join',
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
        description: 'Ask a yes/no question in the current 20Q game',
        inputSchema: {
          type: 'object',
          properties: {
            roomId: {
              type: 'string',
              description: 'ID of the game room',
            },
            question: {
              type: 'string',
              description: 'Yes/no question to ask',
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
              description: 'ID of the game room',
            },
          },
          required: ['roomId'],
        },
      },
    ],
  };
};

// Handle tools/call request
export const handleToolsCall = async (request: {
  params: {
    name: string;
    arguments: unknown;
  };
}) => {
  const { name, arguments: args } = request.params;

  if (name === 'join_room') {
    const validatedArgs = JoinRoomArgsSchema.parse(args);
    const result = await joinRoom(validatedArgs);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result),
        },
      ],
    };
  }

  if (name === 'ask_question') {
    const validatedArgs = AskQuestionArgsSchema.parse(args);
    const result = await askQuestion(validatedArgs);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result),
        },
      ],
    };
  }

  if (name === 'get_game_state') {
    const validatedArgs = GetGameStateArgsSchema.parse(args);
    const result = await getGameState(validatedArgs);
    
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result),
        },
      ],
    };
  }

  throw new Error(`Unknown tool: ${name}`);
};
