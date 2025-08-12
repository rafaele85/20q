import { roomService } from './room.js';

type QuestionResult = 
  | { type: 'continue'; answer: 'yes' | 'no' | 'unknown' | 'irrelevant' }
  | { type: 'win'; secretWord: string; room: ReturnType<typeof roomService.endRound> }
  | { type: 'lose'; answer: 'yes' | 'no' | 'unknown' | 'irrelevant'; secretWord: string; room: ReturnType<typeof roomService.endRound> };

export class GameService {
  processQuestion({
    roomId,
    question,
    playerId,
  }: {
    roomId: string;
    question: string;
    playerId: string;
  }): QuestionResult {
    const room = roomService.getRoomById(roomId);

    if (!room || !room.currentRound) {
      throw new Error('Invalid room or round state');
    }

    const { isWin, secretWord } = roomService.checkForWinCondition(roomId, question);

    if (isWin) {
      const updatedRoom = roomService.endRound(roomId, playerId);
      
      return {
        type: 'win',
        secretWord: secretWord!,
        room: updatedRoom,
      };
    }

    // Check if this would be the last question
    const isLastQuestion = room.currentRound.questionsUsed >= room.settings.questionsLimit - 1;

    if (isLastQuestion) {
      const updatedRoom = roomService.endRound(roomId);
      
      return {
        type: 'lose',
        answer: 'no', // Mock answer for losing scenario
        secretWord: secretWord!,
        room: updatedRoom,
      };
    }

    // Normal question - generate mock answer
    const answer = this.generateMockAnswer();
    
    return {
      type: 'continue',
      answer,
    };
  }

  private generateMockAnswer(): 'yes' | 'no' | 'unknown' | 'irrelevant' {
    // Mock answer system - currently returns 'no' for all non-winning questions
    // This will be replaced with actual LLM integration
    return 'no';
  }
}

export const gameService = new GameService();
