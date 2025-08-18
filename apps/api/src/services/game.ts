import { roundService } from './round.js';
import { questionService } from './question.js';
import { answerService } from './answer.js';
import { playerService } from './player.js';

type QuestionResult = 
  | { type: 'continue'; answer: 'yes' | 'no' | 'unknown' | 'irrelevant' }
  | { type: 'win'; secretWord: string; room: ReturnType<typeof roundService.endRound> }
  | { type: 'lose'; answer: 'yes' | 'no' | 'unknown' | 'irrelevant'; secretWord: string; room: ReturnType<typeof roundService.endRound> }
  | { type: 'validation_error'; error: string; issues?: string[] };

const debugLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString('en-US', { hour12: false });
  
  // eslint-disable-next-line no-console
  console.log(`[${timestamp}] ${message}`);
};

export class GameService {
  async processQuestion({
    roomId,
    question,
    playerId,
  }: {
    roomId: string;
    question: string;
    playerId: string;
  }): Promise<QuestionResult> {
    debugLog('🎯 GAME STEP 1: Starting processQuestion - Validating player turn');
    
    // Validate it's the player's turn
    const startValidation = Date.now();
    
    questionService.validateQuestionTurn(roomId, playerId);
    
    debugLog(`🎯 GAME STEP 1 COMPLETED: Player turn validation (${Date.now() - startValidation}ms)`);

    debugLog('🎯 GAME STEP 2: Starting answerService.processAnswerForQuestion');
    
    // Process the answer
    const startAnswerProcessing = Date.now();
    const result = await answerService.processAnswerForQuestion({
      roomId,
      question,
      playerId,
    });
    
    debugLog(`🎯 GAME STEP 2 COMPLETED: answerService processing (${Date.now() - startAnswerProcessing}ms) - IsWin: ${result.isWin}`);

    // Check for validation error
    if ('isValidationError' in result && result.isValidationError) {
      return {
        type: 'validation_error',
        error: result.error || 'Invalid question',
        issues: result.issues || [],
      };
    }

    // Handle win condition
    if (result.isWin) {
      debugLog('🎯 GAME STEP 3: Win condition detected - ending round');
      
      const startWinProcessing = Date.now();
      const updatedRoom = roundService.endRound(roomId, playerId);
      
      debugLog(`🎯 GAME STEP 3 COMPLETED: Win processing (${Date.now() - startWinProcessing}ms)`);
      
      return {
        type: 'win',
        secretWord: result.secretWord,
        room: updatedRoom,
      };
    }

    // Check if this would be the last question (question limit reached)
    debugLog('🎯 GAME STEP 3: Checking question limit');
    
    const startLimitCheck = Date.now();
    const isLastQuestion = questionService.checkQuestionLimit(roomId);
    
    debugLog(`🎯 GAME STEP 3 COMPLETED: Question limit check (${Date.now() - startLimitCheck}ms) - IsLastQuestion: ${isLastQuestion}`);

    if (isLastQuestion) {
      debugLog('🎯 GAME STEP 4: Question limit reached - ending round');
      
      const startLoseProcessing = Date.now();
      const updatedRoom = roundService.endRound(roomId);
      
      debugLog(`🎯 GAME STEP 4 COMPLETED: Lose processing (${Date.now() - startLoseProcessing}ms)`);
      
      if (!result.answer) {
        throw new Error('No answer provided for lose condition');
      }
      
      return {
        type: 'lose',
        answer: result.answer,
        secretWord: result.secretWord,
        room: updatedRoom,
      };
    }

    // Normal question - continue game
    debugLog('🎯 GAME COMPLETED: Returning continue result');
    
    if (!result.answer) {
      throw new Error('No answer provided for continue condition');
    }
    
    return {
      type: 'continue',
      answer: result.answer,
    };
  }

  addQuestionAndAdvanceTurn({
    roomId,
    question,
    answer,
    playerId,
  }: {
    roomId: string;
    question: string;
    answer: 'yes' | 'no' | 'unknown' | 'irrelevant';
    playerId: string;
  }) {
    // Add question to the round
    const questionEntry = questionService.addQuestionToRound(roomId, {
      question,
      answer,
      playerId,
      timestamp: new Date().toISOString(),
    });

    // Advance to next player's turn
    const { room: updatedRoom, currentTurnPlayer } = playerService.advanceTurn(roomId);

    return {
      questionEntry,
      room: updatedRoom,
      currentTurnPlayer,
    };
  }

  updateQuestionAndAdvanceTurn({
    roomId,
    questionId,
    answer,
  }: {
    roomId: string;
    questionId: string;
    answer: 'yes' | 'no' | 'unknown' | 'irrelevant';
  }) {
    // Update the existing question with the answer
    const questionEntry = questionService.updateQuestionAnswer({
 roomId,
questionId,
answer, 
});

    // Advance to next player's turn
    const { room: updatedRoom, currentTurnPlayer } = playerService.advanceTurn(roomId);

    return {
      questionEntry,
      room: updatedRoom,
      currentTurnPlayer,
    };
  }
}

export const gameService = new GameService();
