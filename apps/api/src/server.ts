import 'dotenv/config';
import Fastify from 'fastify';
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
