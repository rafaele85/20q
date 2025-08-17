import { randomUUID } from 'crypto';
import { roomService } from './room.js';

export class QuestionService {
  addQuestionToRound(roomId: string, questionData: {
    question: string;
    answer: 'yes' | 'no' | 'unknown' | 'irrelevant' | '';
    playerId: string;
    timestamp: string;
  }) {
    const room = roomService.getRoomById(roomId);
    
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

    const updatedQuestionLog = [...room.currentRound.questionLog, questionEntry];
    const newQuestionsUsed = room.currentRound.questionsUsed + 1;

    const updatedRound = {
      ...room.currentRound,
      questionLog: updatedQuestionLog,
      questionsUsed: newQuestionsUsed,
      questionsRemaining: room.settings.questionsLimit - newQuestionsUsed,
    };

    roomService.updateRoom(roomId, { currentRound: updatedRound });
    
    return questionEntry;
  }

  updateQuestionAnswer(params: { roomId: string; questionId: string; answer: 'yes' | 'no' | 'unknown' | 'irrelevant' }) {
    const {
 roomId, questionId, answer, 
} = params;
    const room = roomService.getRoomById(roomId);
    
    if (!room || !room.currentRound) {
      throw new Error('No active round to update question in');
    }

    const questionIndex = room.currentRound.questionLog.findIndex((q) => q.id === questionId);

    if (questionIndex === -1) {
      throw new Error('Question not found');
    }

    const updatedQuestionLog = [...room.currentRound.questionLog];
    const existingQuestion = updatedQuestionLog[questionIndex];
    
    if (!existingQuestion) {
      throw new Error('Question not found in log');
    }

    const updatedQuestion = {
      ...existingQuestion,
      answer,
    };
    
    updatedQuestionLog[questionIndex] = updatedQuestion;

    const updatedRound = {
      ...room.currentRound,
      questionLog: updatedQuestionLog,
    };

    roomService.updateRoom(roomId, { currentRound: updatedRound });
    
    return updatedQuestionLog[questionIndex];
  }

  getQuestionHistory(roomId: string) {
    const room = roomService.getRoomById(roomId);
    
    if (!room || !room.currentRound) {
      return [];
    }

    return room.currentRound.questionLog;
  }

  validateQuestionTurn(roomId: string, playerId: string) {
    const room = roomService.getRoomById(roomId);

    if (!room) {
      throw new Error('Room not found');
    }

    if (room.roundStatus !== 'active' || !room.currentRound) {
      throw new Error('No active round');
    }

    if (room.currentRound.turnPlayerId !== playerId) {
      throw new Error('Not your turn');
    }

    return true;
  }

  checkQuestionLimit(roomId: string) {
    const room = roomService.getRoomById(roomId);

    if (!room || !room.currentRound) {
      return false;
    }

    return room.currentRound.questionsUsed >= room.settings.questionsLimit - 1;
  }
}

export const questionService = new QuestionService();
