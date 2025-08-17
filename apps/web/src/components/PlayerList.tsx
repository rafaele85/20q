import type { Player } from '@20q/types';
import { useTranslation } from '../i18n/useTranslation';

type PlayerListProps = {
  players: Player[];
};

export const PlayerList = ({ players }: PlayerListProps) => {
  const { t } = useTranslation();
  
  return (
    <div className="text-white text-sm">
      <p className="font-semibold mb-1">{t('lobby.turnOrder')}</p>
      <div className="space-y-1">
        {players.map((player, index) => (
          <div key={player.id} className="flex items-center space-x-2">
            <span className="w-5 h-5 bg-blue-500 text-white text-xs rounded-full flex items-center justify-center">
              {index + 1}
            </span>
            <span className="text-xs">
              {player.name} {player.isHost && <span className="text-yellow-400">{t('lobby.host')}</span>}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
