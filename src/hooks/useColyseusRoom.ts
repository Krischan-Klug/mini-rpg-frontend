import { useEffect, useRef, useState } from 'react';
import { Client, Room } from 'colyseus.js';
import type { PlayerSnapshot } from '@/game/types';

interface UseColyseusRoomResult {
  room: Room | null;
  sessionId: string | null;
  players: PlayerSnapshot;
  error: string | null;
  isConnecting: boolean;
}

const COLYSEUS_ENDPOINT = process.env.NEXT_PUBLIC_COLYSEUS_ENDPOINT ?? 'ws://localhost:2567';

export function useColyseusRoom(): UseColyseusRoomResult {
  const roomRef = useRef<Room | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [players, setPlayers] = useState<PlayerSnapshot>({});
  const [error, setError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const client = new Client(COLYSEUS_ENDPOINT);

    client
      .joinOrCreate('my_room')
      .then((joinedRoom) => {
        if (!isMounted) {
          joinedRoom.leave();
          return;
        }

        roomRef.current = joinedRoom;
        setRoom(joinedRoom);
        setSessionId(joinedRoom.sessionId);
        setIsConnecting(false);

        joinedRoom.onStateChange((state: any) => {
          const snapshot: PlayerSnapshot = {};
          state.players?.forEach?.((player: { x: number; y: number }, sessionIdKey: string) => {
            snapshot[sessionIdKey] = { x: player.x, y: player.y };
          });
          setPlayers(snapshot);
        });

        joinedRoom.onLeave(() => {
          if (!isMounted) {
            return;
          }
          roomRef.current = null;
          setRoom(null);
          setSessionId(null);
          setPlayers({});
        });
      })
      .catch((err) => {
        if (!isMounted) {
          return;
        }
        setError(err.message);
        setIsConnecting(false);
      });

    return () => {
      isMounted = false;
      roomRef.current?.leave();
      roomRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (room) {
      setIsConnecting(false);
    }
  }, [room]);

  return {
    room,
    sessionId,
    players,
    error,
    isConnecting,
  };
}
