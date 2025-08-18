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

  async generateAnswer(params: {
    secretWord: string;
    question: string;
    language: string;
  }): Promise<{
    success: boolean;
    answer?: 'yes' | 'no' | 'unknown' | 'irrelevant';
    error?: string;
    issues?: string[];
  }> {
    const {
      secretWord,
      question,
      language,
    } = params;
    const result = await answerQuestion({
      secretWord,
      question,
      language,
    });
    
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

      // Other LLM error - do not fallback, return failure
      return {
        success: false,
        error: result.error || 'LLM generation failed',
      };
    }
    
    if (!result.result) {
      return {
        success: false,
        error: 'No result in successful LLM response',
      };
    }

    return {
      success: true,
      answer: result.result.answer,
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

    if (isWin && secretWord) {
      return {
        answer: 'yes' as const,
        isWin: true,
        secretWord,
      };
    }

    // Get room and validate it exists
    const room = roomService.getRoomById(roomId);

    if (!room) {
      throw new Error('Room not found');
    }

    // Validate secretWord exists for regular questions
    if (!secretWord) {
      throw new Error('No active round or secret word found');
    }

    // Generate regular answer for non-winning questions
    const answerResult = await this.generateAnswer({
      secretWord,
      question,
      language: room.settings.language,
    });
    
    // Check if validation failed
    if (!answerResult.success) {
      return {
        isValidationError: true,
        error: answerResult.error,
        issues: answerResult.issues,
        isWin: false,
        secretWord: secretWord,
      };
    }
    
    return {
      answer: answerResult.answer as 'yes' | 'no' | 'unknown' | 'irrelevant',
      isWin: false,
      secretWord: secretWord,
    };
  }
}

export const answerService = new AnswerService();
