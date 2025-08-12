import { roomService } from './room.js';

export class AnswerService {
  checkForWinCondition(roomId: string, question: string) {
    const room = roomService.getRoomById(roomId);
    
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

  generateAnswer(): 'yes' | 'no' | 'unknown' | 'irrelevant' {
    // Mock answer system - currently returns 'no' for all non-winning questions
    // This will be replaced with actual LLM integration
    return 'no';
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
    const answer = this.generateAnswer();
    
    return {
      answer,
      isWin: false,
      secretWord: secretWord!,
    };
  }
}

export const answerService = new AnswerService();
