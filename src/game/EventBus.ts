import type PhaserType from 'phaser';
import { EventEmitter } from 'events';

let instance: PhaserType.Events.EventEmitter;

if (typeof window !== 'undefined') {
  const Phaser = require('phaser') as typeof PhaserType;
  instance = new Phaser.Events.EventEmitter();
} else {
  instance = new EventEmitter() as unknown as PhaserType.Events.EventEmitter;
}

export default instance;
