import type { ExtendedRoomState } from '@20q/types';
import { PlayersList } from './PlayersList';
import { useTranslation } from '../i18n/useTranslation';

type LeftSidebarProps = {
  show: boolean;
  room: ExtendedRoomState | null;
};

export const LeftSidebar = ({ show, room }: LeftSidebarProps) => {
  const { t } = useTranslation();
  
  if (!show || !room) {
    return null;
  }

  return (
    <div className="w-64 bg-black/20 backdrop-blur-sm border-r border-white/10 p-4">
      <div className="mb-4">
        <p className="text-white text-sm mb-2">{t('lobby.room')}: {room.code}</p>
        <h3 className="text-white/80 text-sm font-medium">
          {t('lobby.players')} ({room.players.length}/{room.settings.maxPlayers})
        </h3>
      </div>
      <PlayersList room={room} />
    </div>
  );
};
