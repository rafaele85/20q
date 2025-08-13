import { roundService } from './round.js';
import { questionService } from './question.js';
import { answerService } from './answer.js';
import { playerService } from './player.js';

type QuestionResult = 
  | { type: 'continue'; answer: 'yes' | 'no' | 'unknown' | 'irrelevant' }
  | { type: 'win'; secretWord: string; room: ReturnType<typeof roundService.endRound> }
  | { type: 'lose'; answer: 'yes' | 'no' | 'unknown' | 'irrelevant'; secretWord: string; room: ReturnType<typeof roundService.endRound> };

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
    // Validate it's the player's turn
    questionService.validateQuestionTurn(roomId, playerId);

    // Process the answer
    const {
      answer,
      isWin,
      secretWord,
    } = await answerService.processAnswerForQuestion({
      roomId,
      question,
      playerId,
    });

    // Handle win condition
    if (isWin) {
      const updatedRoom = roundService.endRound(roomId, playerId);
      
      return {
        type: 'win',
        secretWord,
        room: updatedRoom,
      };
    }

    // Check if this would be the last question (question limit reached)
    const isLastQuestion = questionService.checkQuestionLimit(roomId);

    if (isLastQuestion) {
      const updatedRoom = roundService.endRound(roomId);
      
      return {
        type: 'lose',
        answer,
        secretWord,
        room: updatedRoom,
      };
    }

    // Normal question - continue game
    return {
      type: 'continue',
      answer,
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
}

export const gameService = new GameService();
