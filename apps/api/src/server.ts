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
    
    // Basic connection logging
    io.on('connection', (socket) => {
      fastify.log.info(`Client connected: ${socket.id}`);
      
      socket.on('disconnect', () => {
        fastify.log.info(`Client disconnected: ${socket.id}`);
        
        // Clean up player from any rooms they were in
        const allRooms = roomService.getAllRooms();
        
        for (const room of allRooms) {
          const wasInRoom = room.players.some((p) => p.id === socket.id);
          
          if (wasInRoom) {
            const updatedRoom = roomService.removePlayerFromRoom(room.id, socket.id);
            
            if (updatedRoom) {
              // Broadcast player left to remaining players
              socket.to(room.id).emit('player:left', {
                playerId: socket.id,
                room: updatedRoom,
              });
              
              fastify.log.info(`Player ${socket.id} left room ${room.code}`);
            } else {
              fastify.log.info(`Room ${room.code} deleted (empty)`);
            }
            
            break; // Player can only be in one room at a time
          }
        }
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
          
          // Join the host to the Socket.IO room automatically
          void socket.join(room.id);
          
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

      // Room joining
      socket.on('room:join', (data) => {
        try {
          const { roomCode, playerName } = data;
          const playerId = socket.id;
          
          if (!roomCode || !playerName) {
            socket.emit('room:joined', {
              success: false,
              error: 'Room code and player name are required',
            });
            
            return;
          }

          const room = roomService.getRoomByCode(roomCode);
          
          if (!room) {
            socket.emit('room:joined', {
              success: false,
              error: 'Room not found',
            });
            
            return;
          }

          const updatedRoom = roomService.addPlayerToRoom({
            roomId: room.id,
            playerId,
            playerName, 
          });
          
          // Join the socket to the room for broadcasting
          void socket.join(room.id);
          
          fastify.log.info(`Player ${playerName} (${playerId}) joined room ${room.code}`);
          
          // Notify the player they joined successfully
          socket.emit('room:joined', {
            success: true,
            room: updatedRoom,
            playerId,
          });

          // Broadcast to all other players in the room
          socket.to(room.id).emit('player:joined', {
            player: updatedRoom.players.find((p) => p.id === playerId),
            room: updatedRoom,
          });
        } catch (error) {
          fastify.log.error(`Error joining room: ${String(error)}`);
          socket.emit('room:joined', {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to join room',
          });
        }
      });

      // Round management
      socket.on('round:start', (data) => {
        try {
          const { roomId } = data;
          
          if (!roomId) {
            socket.emit('round:started', {
              success: false,
              error: 'Room ID is required',
            });
            
            return;
          }

          const room = roomService.getRoomById(roomId);
          
          if (!room) {
            socket.emit('round:started', {
              success: false,
              error: 'Room not found',
            });
            
            return;
          }

          // Check if user is the host
          if (room.hostId !== socket.id) {
            socket.emit('round:started', {
              success: false,
              error: 'Only the host can start rounds',
            });
            
            return;
          }

          const updatedRoom = roomService.startRound(roomId);
          const currentTurnPlayer = roomService.getCurrentTurnPlayer(roomId);
          
          fastify.log.info(`Round started in room ${room.code} - Status: ${updatedRoom.roundStatus}, Current turn: ${currentTurnPlayer?.name || 'Unknown'} (${currentTurnPlayer?.id})`);
          
          // Notify all players in the room
          socket.to(roomId).emit('round:started', {
            success: true,
            room: updatedRoom,
          });

          // Also notify the host
          socket.emit('round:started', {
            success: true,
            room: updatedRoom,
          });
        } catch (error) {
          fastify.log.error(`Error starting round: ${String(error)}`);
          socket.emit('round:started', {
            success: false,
            error: error instanceof Error ? error.message : 'Failed to start round',
          });
        }
      });

      // Question submission
      socket.on('question:submit', (data) => {
        try {
          const { roomId, question } = data;

          if (!roomId || !question) {
            fastify.log.error('Missing roomId or question in question:submit');

            return;
          }

          const room = roomService.getRoomById(roomId);

          if (!room) {
            fastify.log.error(`Room not found for question submission: ${roomId}`);

            return;
          }

          // Check if it's an active round
          if (room.roundStatus !== 'active' || !room.currentRound) {
            fastify.log.error(`No active round in room ${room.code} for question submission`);

            return;
          }

          // Check if it's the player's turn
          if (room.currentRound.turnPlayerId !== socket.id) {
            fastify.log.error(`Player ${socket.id} tried to ask question but it's not their turn in room ${room.code}`);

            return;
          }

          fastify.log.info(`Question received: "${question}" from player ${socket.id} in room ${room.code}`);

          // Check for win condition
          const { isWin, secretWord } = roomService.checkForWinCondition(roomId, question);

          let answer: 'yes' | 'no' | 'unknown' | 'irrelevant' = 'no';

          if (isWin) {
            answer = 'yes';
            
            // End the round with the winner
            const updatedRoom = roomService.endRound(roomId, socket.id);
            
            fastify.log.info(`Player ${socket.id} won the round in room ${room.code} with answer: "${secretWord}"`);

            // Add question and answer to room's question log
            const questionEntry = roomService.addQuestionToRound(roomId, {
              question,
              answer,
              playerId: socket.id,
              timestamp: new Date().toISOString(),
            });

            // Broadcast the winning question and answer
            io.to(roomId).emit('question:answered', {
              questionEntry,
              room: roomService.getRoomById(roomId),
            });

            // Broadcast win event
            io.to(roomId).emit('round:ended', {
              result: 'win',
              winnerId: socket.id,
              winnerName: room.players.find((p) => p.id === socket.id)?.name || 'Unknown',
              secretWord,
              room: updatedRoom,
            });
          } else if (room.currentRound.questionsUsed >= room.settings.questionsLimit - 1) { // -1 because we haven't added this question yet
            // This will be the last question - game over with lose condition
            const updatedRoom = roomService.endRound(roomId); // No winner
            
            fastify.log.info(`Question limit reached in room ${room.code} - players lost`);

            // Add final question and answer to room's question log
            const questionEntry = roomService.addQuestionToRound(roomId, {
              question,
              answer,
              playerId: socket.id,
              timestamp: new Date().toISOString(),
            });

            // Broadcast the final question and answer
            io.to(roomId).emit('question:answered', {
              questionEntry,
              room: roomService.getRoomById(roomId),
            });

            // Broadcast lose event
            io.to(roomId).emit('round:ended', {
              result: 'lose',
              secretWord,
              room: updatedRoom,
            });
          } else {
            // Normal question - add to log and advance turn
            fastify.log.info(`Mock answer generated: "${answer}" for question: "${question}"`);

            // Add question and answer to room's question log
            const questionEntry = roomService.addQuestionToRound(roomId, {
              question,
              answer,
              playerId: socket.id,
              timestamp: new Date().toISOString(),
            });

            // Broadcast the question and answer to all players
            io.to(roomId).emit('question:answered', {
              questionEntry,
              room: roomService.getRoomById(roomId),
            });

            // Advance to next player's turn
            const { room: updatedRoom, currentTurnPlayer } = roomService.advanceTurn(roomId);
            
            fastify.log.info(`Turn advanced to: ${currentTurnPlayer.name} (${currentTurnPlayer.id}) in room ${room.code}`);

            // Broadcast updated room state to all players
            io.to(roomId).emit('turn:advanced', {
              room: updatedRoom,
              currentTurnPlayer,
            });
          }
        } catch (error) {
          fastify.log.error(`Error handling question submission: ${String(error)}`);
        }
      });
    });
  } catch (err) {
    fastify.log.error(err);

    throw err;
  }
};

void start();
