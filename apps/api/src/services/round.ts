import { randomUUID } from 'crypto';
import type { RoundState } from '@20q/types';
import { roomService } from './room.js';
import { wordService } from './word.js';

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

export class RoundService {
  async startRound(roomId: string) {
    const room = roomService.getRoomById(roomId);
    
    if (!room) {
      throw new Error('Room not found');
    }

    if (room.roundStatus !== 'idle') {
      throw new Error('Round already in progress or concluded');
    }

    // Create a new round
    const roundId = randomUUID();
    
    debugLog('🎯 CALLING: wordService.generateSecretWord()');
    
    const secretWord = await wordService.generateSecretWord(room.settings.language);
    
    debugLog('🎯 COMPLETED: wordService.generateSecretWord() - Secret word generated');

    const round: RoundState = {
      id: roundId,
      roomId,
      wordId: 'temp-word-id', // Placeholder for word selection
      secretWord,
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

    const updatedRoom = roomService.updateRoom(roomId, {
      currentRound: round,
      roundStatus: 'active',
    });
    
    debugLog(`Round started for room ${roomId}: Secret word is "${secretWord}"`);
    
    return updatedRoom;
  }

  endRound(roomId: string, winnerId?: string) {
    const room = roomService.getRoomById(roomId);
    
    if (!room) {
      throw new Error('Room not found');
    }

    if (room.roundStatus !== 'active' || !room.currentRound) {
      throw new Error('No active round to end');
    }

    const updatedRound = {
      ...room.currentRound,
      endedAt: new Date().toISOString(),
      winnerUserId: winnerId || null,
      status: 'concluded' as const,
    };

    const updatedRoom = roomService.updateRoom(roomId, {
      currentRound: updatedRound,
      roundStatus: 'concluded',
    });
    
    return updatedRoom;
  }

  getRoundById(roomId: string) {
    const room = roomService.getRoomById(roomId);
    
    return room?.currentRound || null;
  }

  updateRoundQuestionStats(roomId: string, questionsUsed: number) {
    const room = roomService.getRoomById(roomId);
    
    if (!room || !room.currentRound) {
      throw new Error('No active round to update');
    }

    const updatedRound = {
      ...room.currentRound,
      questionsUsed,
      questionsRemaining: room.settings.questionsLimit - questionsUsed,
    };

    const updatedRoom = roomService.updateRoom(roomId, { currentRound: updatedRound });

    return updatedRoom;
  }
}

export const roundService = new RoundService();
