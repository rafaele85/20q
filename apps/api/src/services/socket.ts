import type { Server, Socket } from 'socket.io'
import type { FastifyInstance } from 'fastify'
import type { SupportedLanguage } from '@20q/types'
import { DEFAULT_LANGUAGE } from '@20q/types'
import { roomService } from './room.js'
import { playerService } from './player.js'
import { roundService } from './round.js'
import { questionService } from './question.js'
import { gameService } from './game.js'
import { generateTTSForRoom } from './tts.js'

// Type guards for socket events
type RoomIdData = { roomId?: string }
type RoomCreateData = { hostId?: string; hostNickname?: string; avatar?: string; language?: SupportedLanguage }
type RoomJoinData = { roomCode?: string; playerName?: string; avatar?: string }
type QuestionSubmitData = { roomId?: string; question?: string }

const isRoomIdData = (data: unknown): data is RoomIdData =>
  typeof data === 'object' && data !== null

const isRoomCreateData = (data: unknown): data is RoomCreateData =>
  typeof data === 'object' && data !== null

const isRoomJoinData = (data: unknown): data is RoomJoinData =>
  typeof data === 'object' && data !== null

const isQuestionSubmitData = (data: unknown): data is QuestionSubmitData =>
  typeof data === 'object' && data !== null

export class SocketService {
  private io: Server
  private logger: FastifyInstance['log']

  constructor(io: Server, logger: FastifyInstance['log']) {
    this.io = io
    this.logger = logger
  }

  private debugLog(message: string) {
    const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false })
    
    this.logger.debug(`[${timestamp}] ${message}`)
  }

  handleConnection(socket: Socket) {
    this.logger.info(`Client connected: ${socket.id}`)
    
    socket.on('disconnect', () => this.handleDisconnect(socket))
    socket.on('ping', (timestamp) => this.handlePing(socket, timestamp))
    socket.on('room:create', (data) => this.handleRoomCreate(socket, data))
    socket.on('room:join', (data) => this.handleRoomJoin(socket, data))
    socket.on('room:leave', (data) => this.handleRoomLeave(socket, data))
    socket.on('room:get_state', (data) => this.handleRoomGetState(socket, data))
    socket.on('round:start', (data) => this.handleRoundStart(socket, data))
    socket.on('round:reset', (data) => this.handleRoundReset(socket, data))
    socket.on('question:submit', (data) => this.handleQuestionSubmit(socket, data))
  }

  private handleDisconnect(socket: Socket) {
    this.logger.info(`Client disconnected: ${socket.id}`)
    
    const allRooms = roomService.getAllRooms()
    
    for (const room of allRooms) {
      const wasInRoom = room.players.some((p) => p.id === socket.id)
      
      if (wasInRoom) {
        // Check if the disconnecting player was the current turn player
        const wasCurrentTurnPlayer = room.currentRound?.turnPlayerId === socket.id
        
        const updatedRoom = playerService.removePlayerFromRoom(room.id, socket.id)
        
        if (updatedRoom) {
          // If the disconnected player was the current turn player, advance the turn
          let finalRoom = updatedRoom
          if (wasCurrentTurnPlayer && updatedRoom.currentRound && updatedRoom.players.length > 0) {
            try {
              const turnResult = playerService.advanceTurn(updatedRoom.id)
              finalRoom = turnResult.room
              
              this.logger.info(`Turn advanced automatically after player ${socket.id} disconnected during their turn`)
            } catch (error) {
              this.logger.error(`Failed to advance turn after disconnect: ${String(error)}`)
              // Continue with player removal even if turn advance fails
            }
          }
          
          socket.to(room.id).emit('player:left', {
            playerId: socket.id,
            room: finalRoom,
          })
          
          this.logger.info(`Player ${socket.id} left room ${room.code}${wasCurrentTurnPlayer ? ' (was current turn player)' : ''}`)
        } else {
          this.logger.info(`Room ${room.code} deleted (empty)`)
        }
        
        break
      }
    }
  }

  private handleRoomLeave(socket: Socket, data: unknown) {
    try {
      if (!isRoomIdData(data)) {
        socket.emit('room:left', {
          success: false,
          error: 'Invalid request data',
        })
        return
      }
      
      const { roomId } = data
      
      if (!roomId) {
        socket.emit('room:left', {
          success: false,
          error: 'Room ID is required',
        })
        
        return
      }

      const room = roomService.getRoomById(roomId)
      
      if (!room) {
        socket.emit('room:left', {
          success: false,
          error: 'Room not found',
        })
        
        return
      }

      // Check if player is actually in the room
      const wasInRoom = room.players.some((p) => p.id === socket.id)
      
      if (!wasInRoom) {
        socket.emit('room:left', {
          success: false,
          error: 'Player not in room',
        })
        
        return
      }

      // Check if the leaving player was the current turn player
      const wasCurrentTurnPlayer = room.currentRound?.turnPlayerId === socket.id
      
      // Remove player from room (same logic as disconnect)
      const updatedRoom = playerService.removePlayerFromRoom(room.id, socket.id)
      
      if (updatedRoom) {
        // If the leaving player was the current turn player, advance the turn
        let finalRoom = updatedRoom
        if (wasCurrentTurnPlayer && updatedRoom.currentRound && updatedRoom.players.length > 0) {
          try {
            const turnResult = playerService.advanceTurn(updatedRoom.id)
            finalRoom = turnResult.room
            
            this.logger.info(`Turn advanced automatically after player ${socket.id} left during their turn`)
          } catch (error) {
            this.logger.error(`Failed to advance turn after voluntary leave: ${String(error)}`)
            // Continue with player removal even if turn advance fails
          }
        }
        
        // Notify other players in the room
        socket.to(room.id).emit('player:left', {
          playerId: socket.id,
          room: finalRoom,
        })
        
        this.logger.info(`Player ${socket.id} left room ${room.code} (voluntary)${wasCurrentTurnPlayer ? ' (was current turn player)' : ''}`)
      } else {
        this.logger.info(`Room ${room.code} deleted (empty after voluntary leave)`)
      }

      // Confirm to the leaving player
      socket.emit('room:left', {
        success: true,
        message: 'Successfully left room',
      })

      // Leave the socket room
      void socket.leave(room.id)
      
    } catch (error) {
      this.logger.error(`Error leaving room: ${String(error)}`)
      socket.emit('room:left', {
        success: false,
        error: 'Failed to leave room',
      })
    }
  }

  private handlePing(socket: Socket, timestamp: number) {
    socket.emit('pong', timestamp)
  }

  private handleRoomCreate(socket: Socket, data: unknown) {
    try {
      if (!isRoomCreateData(data)) {
        socket.emit('room:created', {
          success: false,
          error: 'Invalid request data',
        })
        return
      }
      
      const { hostId, hostNickname, avatar, language } = data
      
      // Debug logging to see what language is received
      // eslint-disable-next-line no-console
      console.log(`🌐 ROOM CREATE DEBUG: Received language="${language}", DEFAULT_LANGUAGE="${DEFAULT_LANGUAGE}"`)
      
      const actualHostId = hostId || socket.id
      const actualLanguage = language || DEFAULT_LANGUAGE
      
      // eslint-disable-next-line no-console
      console.log(`🌐 ROOM CREATE: Using language="${actualLanguage}" for room creation`)
      
      if (!hostNickname || !avatar) {
        socket.emit('room:created', {
          success: false,
          error: 'Host nickname and avatar are required',
        })
        
        return
      }
      
      const room = roomService.createRoom(actualHostId, actualLanguage)
      
      // Add the host as the first player
      const updatedRoom = playerService.addPlayerToRoom({
        roomId: room.id,
        playerId: actualHostId,
        playerName: hostNickname,
        avatar,
      })
      
      void socket.join(updatedRoom.id)
      
      this.logger.info(`Room created: ${updatedRoom.code} (ID: ${updatedRoom.id}) by host ${hostNickname}`)
      
      socket.emit('room:created', {
        success: true,
        room: updatedRoom,
      })
    } catch (error) {
      this.logger.error(`Error creating room: ${String(error)}`)
      socket.emit('room:created', {
        success: false,
        error: 'Failed to create room',
      })
    }
  }

  private handleRoomJoin(socket: Socket, data: unknown) {
    try {
      if (!isRoomJoinData(data)) {
        socket.emit('room:joined', {
          success: false,
          error: 'Invalid request data',
        })
        return
      }
      
      const { roomCode, playerName, avatar } = data
      const playerId = socket.id
      
      if (!roomCode || !playerName || !avatar) {
        socket.emit('room:joined', {
          success: false,
          error: 'Room code, player name, and avatar are required',
        })
        
        return
      }

      const room = roomService.getRoomByCode(roomCode)
      
      if (!room) {
        socket.emit('room:joined', {
          success: false,
          error: 'Room not found',
        })
        
        return
      }

      const updatedRoom = playerService.addPlayerToRoom({
        roomId: room.id,
        playerId,
        playerName,
        avatar,
      })
      
      void socket.join(room.id)
      
      this.logger.info(`Player ${playerName} (${playerId}) joined room ${room.code}`)
      
      socket.emit('room:joined', {
        success: true,
        room: updatedRoom,
        playerId,
      })

      socket.to(room.id).emit('player:joined', {
        player: updatedRoom.players.find((p) => p.id === playerId),
        room: updatedRoom,
      })
    } catch (error) {
      this.logger.error(`Error joining room: ${String(error)}`)
      socket.emit('room:joined', {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to join room',
      })
    }
  }

  private handleRoomGetState(socket: Socket, data: unknown) {
    try {
      if (!isRoomIdData(data)) {
        socket.emit('room:state', {
          success: false,
          error: 'Invalid request data',
        })
        return
      }
      
      const { roomId } = data
      
      if (!roomId) {
        socket.emit('room:state', {
          success: false,
          error: 'Room ID is required',
        })
        
        return
      }

      const room = roomService.getRoomById(roomId)
      
      if (!room) {
        socket.emit('room:state', {
          success: false,
          error: 'Room not found',
        })
        
        return
      }

      // Ensure socket is in the room
      void socket.join(roomId)
      
      this.logger.info(`Fetching room state for ${room.code} (${roomId}) for socket ${socket.id}`)
      
      socket.emit('room:state', {
        success: true,
        room,
      })
    } catch (error) {
      this.logger.error(`Error fetching room state: ${String(error)}`)
      socket.emit('room:state', {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch room state',
      })
    }
  }

  private async handleRoundStart(socket: Socket, data: unknown) {
    try {
      this.debugLog('🎯 EVENT: round:start received')
      if (!isRoomIdData(data)) {
        socket.emit('round:started', {
          success: false,
          error: 'Invalid request data',
        })
        return
      }
      
      const { roomId } = data
      
      if (!roomId) {
        socket.emit('round:started', {
          success: false,
          error: 'Room ID is required',
        })
        
        return
      }

      const room = roomService.getRoomById(roomId)
      
      if (!room) {
        socket.emit('round:started', {
          success: false,
          error: 'Room not found',
        })
        
        return
      }

      if (room.hostId !== socket.id) {
        socket.emit('round:started', {
          success: false,
          error: 'Only the host can start rounds',
        })
        
        return
      }

      // Set processing status to generating-word and broadcast to all players
      roomService.updateRoom(roomId, { processingStatus: 'generating-word' })
      const roomWithGeneratingStatus = roomService.getRoomById(roomId)
      const socketsInRoom = await this.io.in(roomId).fetchSockets()

      this.logger.info(`🔄 Broadcasting status 'generating-word' to room ${room.code} (${socketsInRoom.length} sockets)`)
      for (const roomSocket of socketsInRoom) {
        this.logger.info(`  - Sending to socket ${roomSocket.id}`)
      }
      this.io.to(roomId).emit('room:status_changed', {
        room: roomWithGeneratingStatus,
        status: 'generating-word',
      })
      
      this.debugLog('🎯 CALLING: roundService.startRound()')
      
      const updatedRoom = await roundService.startRound(roomId)
      
      this.debugLog('🎯 COMPLETED: roundService.startRound()')
      
      // Clear processing status and broadcast to all players
      roomService.updateRoom(roomId, { processingStatus: 'idle' })
      const roomWithIdleStatus = roomService.getRoomById(roomId)

      this.logger.info(`🔄 Broadcasting status 'idle' to room ${room.code}`)
      this.io.to(roomId).emit('room:status_changed', {
        room: roomWithIdleStatus,
        status: 'idle',
      })
      
      const currentTurnPlayer = playerService.getCurrentTurnPlayer(roomId)
      
      this.logger.info(`Round started in room ${room.code} - Status: ${updatedRoom.roundStatus}, Current turn: ${currentTurnPlayer?.name || 'Unknown'} (${currentTurnPlayer?.id})`)
      
      socket.to(roomId).emit('round:started', {
        success: true,
        room: updatedRoom,
      })

      socket.emit('round:started', {
        success: true,
        room: updatedRoom,
      })
    } catch (error) {
      this.logger.error(`Error starting round: ${String(error)}`)
      socket.emit('round:started', {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to start round',
      })
    }
  }

  private handleRoundReset(socket: Socket, data: unknown) {
    try {
      if (!isRoomIdData(data)) {
        socket.emit('round:reset', {
          success: false,
          error: 'Invalid request data',
        })
        return
      }
      
      const { roomId } = data
      
      if (!roomId) {
        socket.emit('round:reset', {
          success: false,
          error: 'Room ID is required',
        })
        
        return
      }

      const room = roomService.getRoomById(roomId)
      
      if (!room) {
        socket.emit('round:reset', {
          success: false,
          error: 'Room not found',
        })
        
        return
      }

      // Reset room to lobby state
      const resetRoom = roomService.resetRoom(roomId)
      
      this.logger.info(`Room ${room.code} reset to lobby by ${socket.id}`)
      
      // Broadcast to all players in the room
      this.io.to(roomId).emit('round:reset', {
        success: true,
        room: resetRoom,
      })
    } catch (error) {
      this.logger.error(`Error resetting round: ${String(error)}`)
      socket.emit('round:reset', {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to reset round',
      })
    }
  }

  private async handleQuestionSubmit(socket: Socket, data: unknown) {
    try {
      if (!isQuestionSubmitData(data)) {
        socket.emit('question:error', { error: 'Invalid request data' })
        return
      }
      
      const { roomId, question } = data

      if (!roomId || !question) {
        this.logger.error('Missing roomId or question in question:submit')
        socket.emit('question:error', { error: 'Missing required fields' })

        return
      }

      const room = roomService.getRoomById(roomId)

      if (!room) {
        this.logger.error(`Room not found for question submission: ${roomId}`)
        socket.emit('question:error', { error: 'Room not found' })

        return
      }

      this.logger.info(`Question received: "${question}" from player ${socket.id} in room ${room.code}`)

      // Set processing status to processing-question and broadcast to all players
      roomService.updateRoom(roomId, { processingStatus: 'processing-question' })
      const roomWithProcessingStatus = roomService.getRoomById(roomId)

      this.logger.info(`🔄 Broadcasting status 'processing-question' to room ${room.code}`)
      this.io.to(roomId).emit('room:status_changed', {
        room: roomWithProcessingStatus,
        status: 'processing-question',
      })

      // Add question immediately to question log with empty answer (pending state) - BEFORE validation
      const pendingQuestionEntry = questionService.addQuestionToRound(roomId, {
        question,
        answer: '', // Empty answer indicates pending
        playerId: socket.id,
        timestamp: new Date().toISOString(),
      })

      // Broadcast updated room with pending question immediately
      const roomWithPendingQuestion = roomService.getRoomById(roomId)

      this.logger.info(`📤 Broadcasting pending question to room ${room.code}`)
      this.io.to(roomId).emit('room:updated', roomWithPendingQuestion)

      this.debugLog('🎯 CALLING: gameService.processQuestion() - Starting LLM processing')
      
      const result = await gameService.processQuestion({
        roomId,
        question,
        playerId: socket.id,
      })
      
      this.debugLog('🎯 COMPLETED: gameService.processQuestion() - LLM processing done')

      if (result.type === 'validation_error') {
        this.logger.info(`Question validation failed: ${result.error} - Issues: ${result.issues?.join(', ')}`)
        
        // Remove the invalid question from the log
        const currentRoom = roomService.getRoomById(roomId)

        if (currentRoom && currentRoom.currentRound) {
          const filteredQuestionLog = currentRoom.currentRound.questionLog.filter((q) => q.id !== pendingQuestionEntry.id)
          const updatedRound = {
            ...currentRoom.currentRound,
            questionLog: filteredQuestionLog,
            questionsUsed: currentRoom.currentRound.questionsUsed - 1,
            questionsRemaining: currentRoom.currentRound.questionsRemaining + 1,
          }

          roomService.updateRoom(roomId, { currentRound: updatedRound })
        }
        
        // Clear processing status on validation error
        roomService.updateRoom(roomId, { processingStatus: 'idle' })
        const roomWithIdleStatus = roomService.getRoomById(roomId)

        this.io.to(roomId).emit('room:status_changed', {
          room: roomWithIdleStatus,
          status: 'idle',
        })

        // Broadcast room update to remove the invalid question
        this.io.to(roomId).emit('room:updated', roomWithIdleStatus)
        
        socket.emit('question:validation_error', {
          error: result.error || 'Invalid question',
          issues: result.issues || [],
        })

        return
      }

      if (result.type === 'win') {
        // Update the pending question with the final answer
        const updatedQuestionEntry = questionService.updateQuestionAnswer({
 roomId,
questionId: pendingQuestionEntry.id,
answer: 'yes', 
})

        // Clear processing status
        roomService.updateRoom(roomId, { processingStatus: 'idle' })
        const finalRoom = roomService.getRoomById(roomId)
        
        this.debugLog('📡 BROADCASTING: question:answered event (WIN case)')
        this.io.to(roomId).emit('question:answered', {
          questionEntry: updatedQuestionEntry,
          room: finalRoom,
        })
        
        this.io.to(roomId).emit('room:status_changed', {
          room: finalRoom,
          status: 'idle',
        })

        this.io.to(roomId).emit('round:ended', {
          result: 'win',
          winnerId: socket.id,
          winnerName: room.players.find((p) => p.id === socket.id)?.name || 'Unknown',
          secretWord: result.secretWord,
          room: result.room,
        })

        this.logger.info(`Player ${socket.id} won the round in room ${room.code} with answer: "${result.secretWord}"`)
      } 
      
      if (result.type === 'lose') {
        // Update the pending question with the final answer
        const updatedQuestionEntry = questionService.updateQuestionAnswer({
 roomId,
questionId: pendingQuestionEntry.id,
answer: result.answer, 
})

        // Clear processing status
        roomService.updateRoom(roomId, { processingStatus: 'idle' })
        const finalRoom = roomService.getRoomById(roomId)

        this.debugLog('📡 BROADCASTING: question:answered event (LOSE case)')
        this.io.to(roomId).emit('question:answered', {
          questionEntry: updatedQuestionEntry,
          room: finalRoom,
        })
        
        this.io.to(roomId).emit('room:status_changed', {
          room: finalRoom,
          status: 'idle',
        })

        this.io.to(roomId).emit('round:ended', {
          result: 'lose',
          secretWord: result.secretWord,
          room: result.room,
        })

        this.logger.info(`Question limit reached in room ${room.code} - players lost`)
      }
      
      if (result.type === 'continue') {
        const {
          questionEntry,
          currentTurnPlayer,
        } = gameService.updateQuestionAndAdvanceTurn({
          roomId,
          questionId: pendingQuestionEntry.id,
          answer: result.answer,
        })

        // Clear processing status
        roomService.updateRoom(roomId, { processingStatus: 'idle' })
        const finalRoom = roomService.getRoomById(roomId)


        // Generate TTS if enabled for room
        const ttsData = finalRoom ? await generateTTSForRoom({
          room: finalRoom,
          questionEntry,
          logger: this.logger,
        }) : {}

        this.debugLog('📡 BROADCASTING: question:answered event (CONTINUE case)')
        this.io.to(roomId).emit('question:answered', {
          questionEntry,
          room: finalRoom,
          ...ttsData,
        })
        
        this.logger.info(`🔄 Broadcasting status 'idle' to room ${room.code}`)
        this.io.to(roomId).emit('room:status_changed', {
          room: finalRoom,
          status: 'idle',
        })
        
        this.logger.info(`Turn advanced to: ${currentTurnPlayer.name} (${currentTurnPlayer.id}) in room ${room.code}`)

        this.io.to(roomId).emit('turn:advanced', {
          room: finalRoom,
          currentTurnPlayer,
        })

        this.logger.info(`LLM answer generated: "${result.answer}" for question: "${question}"`)
      }
    } catch (error) {
      // Clear processing status on error
      const roomId = isQuestionSubmitData(data) ? data.roomId : ''
      const room = roomService.getRoomById(roomId || '')

      if (room) {
        roomService.updateRoom(room.id, { processingStatus: 'idle' })
        const finalRoom = roomService.getRoomById(room.id)

        this.io.to(room.id).emit('room:status_changed', {
          room: finalRoom,
          status: 'idle',
        })
      }
      
      this.logger.error(`Error handling question submission: ${String(error)}`)
    }
  }

}
