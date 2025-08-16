import type { QuestionAnswer } from '@20q/types';
import { PlayerName } from './PlayerName';
import { QuestionBubble } from './QuestionBubble';
import { Answer } from './Answer';
import * as userService from '../services/userService';

type QuestionAnswerItemProps = {
  entry: QuestionAnswer;
};

export const QuestionAnswerItem = ({ entry }: QuestionAnswerItemProps) => {
  const isCurrentUser = userService.isCurrentUser(entry.playerId);
  
  return (
    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs lg:max-w-md ${isCurrentUser ? 'order-2' : 'order-1'}`}>
        <PlayerName playerName={entry.playerName} isCurrentUser={isCurrentUser} />
        <QuestionBubble question={entry.question} isCurrentUser={isCurrentUser} />
        <Answer answer={entry.answer} isCurrentUser={isCurrentUser} />
      </div>
    </div>
  );
};
