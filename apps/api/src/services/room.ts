import { randomUUID } from 'crypto';
import type { RoomState, RoundState } from '@20q/types';

type RoundStatus = 'idle' | 'active' | 'concluded';

type InMemoryRoom = {
  // Add any server-side specific fields if needed
  currentRound: RoundState | null;
  roundStatus: RoundStatus;
} & RoomState

class RoomService {
  private static readonly ROOM_CODE_LENGTH = 6; // eslint-disable-line no-magic-numbers

  private rooms = new Map<string, InMemoryRoom>();

  generateRoomCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    
    for (let i = 0; i < RoomService.ROOM_CODE_LENGTH; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Ensure uniqueness
    if (this.rooms.has(result)) {
      return this.generateRoomCode();
    }
    
    return result;
  }

  createRoom(hostId: string) {
    const code = this.generateRoomCode();
    const roomId = randomUUID();
    
    const room: InMemoryRoom = {
      id: roomId,
      code,
      isPublic: true,
      hostId,
      players: [
        {
          id: hostId,
          name: 'Host', // Default name, can be updated later
          isHost: true,
        },
      ],
      spectators: [],
      settings: {
        category: 'Animals',
        difficulty: 1,
        maxPlayers: 8,
        questionsLimit: 20,
      },
      createdAt: new Date().toISOString(),
      currentRound: null,
      roundStatus: 'idle',
    };

    this.rooms.set(roomId, room);
    
    return room;
  }

  getRoomByCode(code: string) {
    for (const room of this.rooms.values()) {
      if (room.code === code) {
        return room;
      }
    }
    
    return null;
  }

  getRoomById(id: string) {
    return this.rooms.get(id) || null;
  }

  deleteRoom(id: string) {
    return this.rooms.delete(id);
  }

  getAllRooms() {
    return Array.from(this.rooms.values());
  }

  addPlayerToRoom({ 
    roomId, 
    playerId, 
    playerName,
  }: { 
    roomId: string; 
    playerId: string; 
    playerName: string; 
  }) {
    const room = this.rooms.get(roomId);
    
    if (!room) {
      throw new Error('Room not found');
    }

    // Check if player is already in room
    if (room.players.find((p) => p.id === playerId)) {
      throw new Error('Player already in room');
    }

    // Check room capacity
    if (room.players.length >= room.settings.maxPlayers) {
      throw new Error('Room is full');
    }

    const player = {
      id: playerId,
      name: playerName,
      isHost: playerId === room.hostId,
    };

    room.players.push(player);
    
    return room;
  }

  removePlayerFromRoom(roomId: string, playerId: string) {
    const room = this.rooms.get(roomId);
    
    if (!room) {
      return null;
    }

    const playerIndex = room.players.findIndex((p) => p.id === playerId);
    
    if (playerIndex === -1) {
      return null;
    }

    room.players.splice(playerIndex, 1);
    
    // If room is empty, delete it
    if (room.players.length === 0) {
      this.deleteRoom(roomId);
      
      return null;
    }
    
    return room;
  }

  startRound(roomId: string) {
    const room = this.rooms.get(roomId);
    
    if (!room) {
      throw new Error('Room not found');
    }

    if (room.roundStatus !== 'idle') {
      throw new Error('Round already in progress or concluded');
    }

    // Create a new round
    const roundId = randomUUID();

    const round: RoundState = {
      id: roundId,
      roomId,
      wordId: 'temp-word-id', // Placeholder for word selection
      secretWord: 'apple', // Hardcoded for mock win condition
      category: room.settings.category,
      status: 'active',
      currentTurn: 0,
      turnPlayerId: room.players[0]?.id || null,
      questionsUsed: 0,
      questionsRemaining: room.settings.questionsLimit,
      questionLog: [],
      guesses: [],
      startedAt: new Date().toISOString(),
      endedAt: null,
      winnerUserId: null,
    };

    room.currentRound = round;
    room.roundStatus = 'active';
    
    return room;
  }

  endRound(roomId: string, winnerId?: string) {
    const room = this.rooms.get(roomId);
    
    if (!room) {
      throw new Error('Room not found');
    }

    if (room.roundStatus !== 'active' || !room.currentRound) {
      throw new Error('No active round to end');
    }

    room.currentRound.endedAt = new Date().toISOString();
    room.currentRound.winnerUserId = winnerId || null;
    room.currentRound.status = 'concluded';
    room.roundStatus = 'concluded';
    
    return room;
  }

  resetRoom(roomId: string) {
    const room = this.rooms.get(roomId);
    
    if (!room) {
      throw new Error('Room not found');
    }

    room.currentRound = null;
    room.roundStatus = 'idle';
    
    return room;
  }

  getCurrentTurnPlayer(roomId: string) {
    const room = this.rooms.get(roomId);
    
    if (!room || !room.currentRound) {
      return null;
    }

    const currentPlayerId = room.currentRound.turnPlayerId;
    
    return room.players.find((player) => player.id === currentPlayerId) || null;
  }

  advanceTurn(roomId: string) {
    const room = this.rooms.get(roomId);
    
    if (!room || !room.currentRound || room.players.length === 0) {
      throw new Error('Cannot advance turn - invalid room or round state');
    }

    const currentTurnIndex = room.currentRound.currentTurn;
    const nextTurnIndex = (currentTurnIndex + 1) % room.players.length;
    const nextPlayer = room.players[nextTurnIndex];

    if (!nextPlayer) {
      throw new Error('No next player found');
    }

    room.currentRound.currentTurn = nextTurnIndex;
    room.currentRound.turnPlayerId = nextPlayer.id;
    
    return {
      room,
      currentTurnPlayer: nextPlayer,
    };
  }

  getTurnOrder(roomId: string) {
    const room = this.rooms.get(roomId);
    
    if (!room) {
      return [];
    }

    return room.players.map((player, index) => ({
      ...player,
      turnIndex: index,
      isCurrent: room.currentRound?.currentTurn === index,
    }));
  }

  addQuestionToRound(roomId: string, questionData: {
    question: string;
    answer: 'yes' | 'no' | 'unknown' | 'irrelevant';
    playerId: string;
    timestamp: string;
  }) {
    const room = this.rooms.get(roomId);
    
    if (!room || !room.currentRound) {
      throw new Error('No active round to add question to');
    }

    const questionEntry = {
      id: randomUUID(),
      question: questionData.question,
      answer: questionData.answer,
      playerId: questionData.playerId,
      playerName: room.players.find((p) => p.id === questionData.playerId)?.name || 'Unknown',
      timestamp: questionData.timestamp,
    };

    room.currentRound.questionLog.push(questionEntry);
    room.currentRound.questionsUsed += 1;
    room.currentRound.questionsRemaining = room.settings.questionsLimit - room.currentRound.questionsUsed;
    
    return questionEntry;
  }

  checkForWinCondition(roomId: string, question: string) {
    const room = this.rooms.get(roomId);
    
    if (!room || !room.currentRound) {
      return {
        isWin: false,
        secretWord: null,
      };
    }

    const secretWord = room.currentRound.secretWord.toLowerCase();
    const questionLower = question.toLowerCase().trim();
    
    // Check if question is asking "Is it [secretWord]?" in various formats
    const winPatterns = [
      `is it ${secretWord}?`,
      `is it ${secretWord}`,
      `is it a ${secretWord}?`,
      `is it a ${secretWord}`,
      `is it an ${secretWord}?`,
      `is it an ${secretWord}`,
    ];

    const isWin = winPatterns.some((pattern) => questionLower === pattern);
    
    return {
      isWin,
      secretWord: room.currentRound.secretWord,
    };
  }
}

export const roomService = new RoomService();
