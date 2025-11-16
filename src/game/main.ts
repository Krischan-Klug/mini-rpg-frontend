import Phaser from 'phaser';
import MainScene from './scenes/MainScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  backgroundColor: '#0f172a',
  parent: undefined,
  physics: {
    default: 'arcade',
  },
  scene: [MainScene],
};

export default config;
