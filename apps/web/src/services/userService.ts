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

export const getCurrentUser = (room: ExtendedRoomState | null) => {
  if (!room) {
    return null;
  }
  
  const mySocketId = socketService.getSocket()?.id;

  return room.players.find((p) => p.id === mySocketId) || null;
};

export const isCurrentUser = (playerId: string) => {
  const mySocketId = socketService.getSocket()?.id;

  return playerId === mySocketId;
};

export const getCurrentUserName = (room: ExtendedRoomState | null) => {
  const currentUser = getCurrentUser(room);

  return currentUser?.name || '';
};
