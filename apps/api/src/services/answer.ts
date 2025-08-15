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

  async generateAnswer(secretWord: string, question: string): Promise<{ success: boolean; answer?: 'yes' | 'no' | 'unknown' | 'irrelevant'; error?: string; issues?: string[] }> {
    const result = await answerQuestion(secretWord, question);
    
    if (!result.success) {
      const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
      
      // eslint-disable-next-line no-console
      console.log(`[${timestamp}] LLM answer generation failed: ${result.error}`);

      // Check if it's a validation error
      if ('isValid' in result && result.isValid === false) {
        const issues = 'issues' in result ? result.issues : [];

        return {
          success: false,
          error: result.error || 'Invalid question',
          issues: Array.isArray(issues) ? issues : [],
        };
      }

      // Other LLM error - return unknown
      return {
        success: true,
        answer: 'unknown',
      };
    }
    
    return {
      success: true,
      answer: result.result!.answer,
    };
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
    const answerResult = await this.generateAnswer(secretWord!, question);
    
    // Check if validation failed
    if (!answerResult.success) {
      return {
        isValidationError: true,
        error: answerResult.error,
        issues: answerResult.issues,
        isWin: false,
        secretWord: secretWord!,
      };
    }
    
    return {
      answer: answerResult.answer!,
      isWin: false,
      secretWord: secretWord!,
    };
  }
}

export const answerService = new AnswerService();
