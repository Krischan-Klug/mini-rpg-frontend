import dynamic from 'next/dynamic';
import { useEffect, useRef } from 'react';
import type { Room } from 'colyseus.js';
import EventBus from '@/game/EventBus';
import { useColyseusRoom } from '@/hooks/useColyseusRoom';

const PhaserGame = dynamic(() => import('@/game/PhaserGame'), { ssr: false });

type MovementPayload = {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
};

const keyToDirection: Record<string, keyof MovementPayload> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

const GamePage = () => {
  const { room, players, sessionId, error, isConnecting } = useColyseusRoom();

  useMovementControls(room);

  useEffect(() => {
    EventBus.emit('players:update', players, sessionId);
  }, [players, sessionId]);

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#020617', color: 'white' }}>
      <main
        style={{
          maxWidth: '960px',
          margin: '0 auto',
          padding: '2rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        <header>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.25rem' }}>Phaser + Colyseus Demo</h1>
          <p style={{ color: '#a1a1aa' }}>
            {isConnecting && 'Verbinde mit Colyseus...'}
            {!isConnecting && room && `Verbunden als ${sessionId ?? 'unbekannt'}`}
            {!isConnecting && !room && !error && 'Nicht verbunden'}
            {error && `Fehler: ${error}`}
          </p>
        </header>
        <section style={{ border: '1px solid #1f2937', borderRadius: '0.5rem', overflow: 'hidden' }}>
          <PhaserGame />
        </section>
        <section>
          <h2 style={{ fontSize: '1.25rem' }}>Steuerung</h2>
          <p>Pfeiltasten bewegen den eigenen Spieler. Öffne die Seite in zwei Tabs für Multiplayer.</p>
        </section>
      </main>
    </div>
  );
};

function useMovementControls(room: Room | null) {
  const payloadRef = useRef<MovementPayload>({ left: false, right: false, up: false, down: false });

  useEffect(() => {
    if (!room) {
      return;
    }

    const sendUpdate = () => {
      room.send('move', { ...payloadRef.current });
    };

    const handleKey = (event: KeyboardEvent) => {
      const direction = keyToDirection[event.code];
      if (!direction) {
        return;
      }
      const isPressed = event.type === 'keydown';
      if (payloadRef.current[direction] === isPressed) {
        return;
      }

      payloadRef.current = { ...payloadRef.current, [direction]: isPressed };
      sendUpdate();
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('keyup', handleKey);

    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('keyup', handleKey);
    };
  }, [room]);
}

export default GamePage;
