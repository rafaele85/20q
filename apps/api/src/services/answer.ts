import { roomService } from './room.js';
import { wordService } from './word.js';
import { answerQuestion } from '@20q/llm';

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

  async generateAnswer(secretWord: string, question: string): Promise<'yes' | 'no' | 'unknown' | 'irrelevant'> {
    const result = await answerQuestion(secretWord, question);
    
    if (!result.success) {
      const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
      
      // eslint-disable-next-line no-console, no-undef
      console.log(`[${timestamp}] LLM answer generation failed: ${result.error}`);

      // Return 'unknown' if LLM fails
      return 'unknown';
    }
    
    return result.result!.answer;
  }

  async processAnswerForQuestion({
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
    const answer = await this.generateAnswer(secretWord!, question);
    
    return {
      answer,
      isWin: false,
      secretWord: secretWord!,
    };
  }
}

export const answerService = new AnswerService();
