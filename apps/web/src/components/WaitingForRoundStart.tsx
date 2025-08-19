import type { ExtendedRoomState } from '@20q/types';
import * as socketService from '../lib/socket';
import { useTranslation } from '../i18n/useTranslation';

type WaitingForRoundStartProps = {
  room: ExtendedRoomState;
  onStartRound: () => void;
  roomStatus: 'idle' | 'generating-word' | 'processing-question';
};

export const WaitingForRoundStart = ({
 room, onStartRound, roomStatus, 
}: WaitingForRoundStartProps) => {
  const { t } = useTranslation();
  const isHost = room.hostId === socketService.getSocket()?.id;
  const canStartRound = isHost && room.players.length > 0 && roomStatus === 'idle';

  return (
    <div className="flex-1 flex items-center justify-center">
      {canStartRound ? (
        <button
          onClick={onStartRound}
          className="w-1/2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-bold py-6 px-8 rounded-lg shadow-lg hover:shadow-2xl hover:shadow-green-500/25 transform hover:scale-105 hover:-translate-y-0.5 transition-all duration-300 text-xl"
        >
          {t('lobby.startRound')}
        </button>
      ) : (
        <div className="text-center">
          <div className="text-blue-200 text-sm font-medium mb-2">
            {t('lobby.waitingForHost')}
          </div>
          <div className="text-blue-300/60 text-xs">
            {room.players.find((p) => p.id === room.hostId)?.name || 'Host'} {t('lobby.hostWillStart')}
          </div>
        </div>
      )}
    </div>
  );
};
