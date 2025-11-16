import Phaser from 'phaser';
import EventBus from '../EventBus';
import type { PlayerSnapshot } from '../types';

export default class MainScene extends Phaser.Scene {
  private playerCircles = new Map<string, Phaser.GameObjects.Arc>();

  constructor() {
    super('MainScene');
  }

  create() {
    EventBus.on('players:update', this.handlePlayersUpdate, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);
  }

  private handlePlayersUpdate(players: PlayerSnapshot, localSessionId: string | null) {
    const seen = new Set<string>();

    Object.entries(players).forEach(([sessionId, position]) => {
      seen.add(sessionId);

      let circle = this.playerCircles.get(sessionId);

      if (!circle) {
        circle = this.add.circle(position.x, position.y, 14, 0xffffff);
        this.playerCircles.set(sessionId, circle);
      }

      circle.setPosition(position.x, position.y);
      circle.setFillStyle(sessionId === localSessionId ? 0x22c55e : 0xffffff);
    });

    for (const [sessionId, circle] of this.playerCircles.entries()) {
      if (!seen.has(sessionId)) {
        circle.destroy();
        this.playerCircles.delete(sessionId);
      }
    }
  }

  private cleanup() {
    EventBus.off('players:update', this.handlePlayersUpdate, this);
    this.playerCircles.forEach((circle) => circle.destroy());
    this.playerCircles.clear();
  }
}
