import 'dotenv/config';
import Fastify from 'fastify';
import { Server } from 'socket.io';
import type { RoomState } from '@20q/types';
import { SocketService } from './services/socket.js';

const fastify = Fastify({ logger: true });

fastify.get('/health', async () => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(), 
  };
});

// Test endpoint to verify types sharing works
fastify.get('/test-types', async () => {
  const mockRoom: RoomState = {
    id: 'test-room',
    code: 'ABC123',
    isPublic: true,
    hostId: 'host-1',
    players: [],
    spectators: [],
    settings: {
      category: 'Animals',
      difficulty: 1,
      maxPlayers: 8,
      questionsLimit: 20,
    },
    createdAt: new Date().toISOString(),
  };
  
  return { room: mockRoom };
});

const start = async () => {
  try {
    // Initialize Socket.IO server BEFORE starting Fastify
    const io = new Server(fastify.server, {
      cors: {
        origin: /^http:\/\/localhost:\d+$/, // Allow any localhost port for development
        methods: ['GET', 'POST'],
      },
    });
    
    fastify.log.info('Socket.IO server initialized');
    
    await fastify.listen({ port: 3000 });
    fastify.log.info('Server listening on http://localhost:3000');
    
    fastify.log.info('Socket.IO server started');
    
    // Initialize socket service and handle connections
    const socketService = new SocketService(io, fastify.log);
    
    io.on('connection', (socket) => socketService.handleConnection(socket));
  } catch (err) {
    fastify.log.error(err);

    throw err;
  }
};

void start();
