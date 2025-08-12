import { roomService } from './room.js';
import { wordService } from './word.js';

export class AnswerService {
  checkForWinCondition(roomId: string, question: string) {
    const room = roomService.getRoomById(roomId);
    
    if (!room || !room.currentRound) {
      return {
        isWin: false,
        secretWord: null,
      };
    }

    const { secretWord } = room.currentRound;
    const isWin = wordService.isGuess(question, secretWord);
    
    return {
      isWin,
      secretWord,
    };
  }

  generateAnswer(secretWord: string, question: string): 'yes' | 'no' | 'unknown' | 'irrelevant' {
    return wordService.validateQuestion(secretWord, question);
  }

  processAnswerForQuestion({
    roomId,
    question,
  }: {
    roomId: string;
    question: string;
    playerId: string;
  }) {
    // Check for win condition first
    const { isWin, secretWord } = this.checkForWinCondition(roomId, question);

    if (isWin) {
      return {
        answer: 'yes' as const,
        isWin: true,
        secretWord: secretWord!,
      };
    }

    // Generate regular answer for non-winning questions
    const answer = this.generateAnswer(secretWord!, question);
    
    return {
      answer,
      isWin: false,
      secretWord: secretWord!,
    };
  }
}

export const answerService = new AnswerService();
