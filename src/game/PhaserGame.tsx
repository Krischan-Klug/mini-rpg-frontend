import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import config from './main';

const PhaserGame = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) {
      return;
    }

    const gameConfig: Phaser.Types.Core.GameConfig = {
      ...config,
      parent: containerRef.current,
    };

    gameRef.current = new Phaser.Game(gameConfig);

    return () => {
      gameRef.current?.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return <div ref={containerRef} style={{ width: '100%', height: '100%', minHeight: 600 }} />;
};

export default PhaserGame;
