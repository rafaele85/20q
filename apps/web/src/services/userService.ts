import type { ExtendedRoomState } from '@20q/types';
import * as socketService from '../lib/socket';

export const getCurrentUserAvatar = (room: ExtendedRoomState | null) => {
  if (!room) {
    return undefined;
  }
  
  const mySocketId = socketService.getSocket()?.id;
  const currentUser = room.players.find((p) => p.id === mySocketId);
  
  return currentUser?.avatar;
};

export const isCurrentUser = (playerId: string) => {
  const mySocketId = socketService.getSocket()?.id;

  return playerId === mySocketId;
};

export const getCurrentUserName = (room: ExtendedRoomState | null) => {
  if (!room) {
    return '';
  }
  
  const mySocketId = socketService.getSocket()?.id;
  const currentUser = room.players.find((p) => p.id === mySocketId);

  return currentUser?.name || '';
};
