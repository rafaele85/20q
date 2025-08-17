import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import { Server } from 'socket.io';
import { SocketService } from './services/socket.js';

const fastify = Fastify({ logger: true });

fastify.get('/health', async () => {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(), 
  };
});

const start = async () => {
  try {
    // Register CORS plugin for Fastify
    await fastify.register(cors, {
      origin: /^http:\/\/localhost:\d+$/, // Allow any localhost port for development
      methods: [
'GET',
'POST',
'PUT',
'DELETE',
'OPTIONS',
],
    });

    // Initialize Socket.IO server BEFORE starting Fastify
    const io = new Server(fastify.server, {
      cors: {
        origin: /^http:\/\/localhost:\d+$/, // Allow any localhost port for development
        methods: ['GET', 'POST'],
      },
    });
    
    fastify.log.info('Socket.IO server initialized');
    
    // Initialize socket service and handle connections BEFORE starting server
    const socketService = new SocketService(io, fastify.log);

    io.on('connection', (socket) => socketService.handleConnection(socket));
    
    fastify.log.info('Socket service initialized');
    
    await fastify.listen({ port: 3000 });
    fastify.log.info('Server listening on http://localhost:3000');
    fastify.log.info('Socket.IO server started');
  } catch (err) {
    fastify.log.error(err);

    throw err;
  }
};

void start();
