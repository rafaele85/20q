import Fastify from 'fastify';
import { Server } from 'socket.io';
import type { RoomState } from '@20q/types';
import { roomService } from './services/room.js';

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
    await fastify.listen({ port: 3000 });
    fastify.log.info('Server listening on http://localhost:3000');
    
    // Initialize Socket.IO server
    const io = new Server(fastify.server, {
      cors: {
        origin: 'http://localhost:5173', // Vite dev server
        methods: ['GET', 'POST'],
      },
    });
    
    fastify.log.info('Socket.IO server started');
    
    // Basic connection logging
    io.on('connection', (socket) => {
      fastify.log.info(`Client connected: ${socket.id}`);
      
      socket.on('disconnect', () => {
        fastify.log.info(`Client disconnected: ${socket.id}`);
      });

      // Ping/pong for latency testing
      socket.on('ping', (timestamp) => {
        socket.emit('pong', timestamp);
      });

      // Room creation
      socket.on('room:create', (data) => {
        try {
          const hostId = data?.hostId || socket.id;
          const room = roomService.createRoom(hostId);
          
          fastify.log.info(`Room created: ${room.code} (ID: ${room.id})`);
          
          socket.emit('room:created', {
            success: true,
            room,
          });
        } catch (error) {
          fastify.log.error(`Error creating room: ${String(error)}`);
          socket.emit('room:created', {
            success: false,
            error: 'Failed to create room',
          });
        }
      });
    });
  } catch (err) {
    fastify.log.error(err);

    throw err;
  }
};

void start();
