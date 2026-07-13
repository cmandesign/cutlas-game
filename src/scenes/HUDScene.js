import Phaser from 'phaser';
import { PLAYER } from '../config.js';

const INK = '#1a1a1a';
const RED = '#c0242b';

export class HUDScene extends Phaser.Scene {
  constructor() {
    super('HUDScene');
  }

  create() {
    this.createHealthBar();
    this.createAmmoCounter();
    this.createStealthIndicator();

    const gameScene = this.scene.get('GameScene');
    gameScene.events.on('player-health', this.updateHealth, this);
    gameScene.events.on('player-ammo', this.updateAmmo, this);
    gameScene.events.on('stealth-alert', this.updateStealth, this);

    this.events.once('shutdown', () => {
      gameScene.events.off('player-health', this.updateHealth, this);
      gameScene.events.off('player-ammo', this.updateAmmo, this);
      gameScene.events.off('stealth-alert', this.updateStealth, this);
    });
  }

  createHealthBar() {
    const x = 16;
    const y = 16;
    const width = 120;
    const height = 14;

    this.healthBg = this.add.graphics();
    this.healthBg.fillStyle(0xfdfbf5);
    this.healthBg.fillRect(x, y, width, height);
    this.healthBg.lineStyle(2, 0x1a1a1a);
    this.healthBg.strokeRect(x, y, width, height);

    this.healthBar = this.add.graphics();
    this.drawHealthBar(PLAYER.MAX_HP, PLAYER.MAX_HP);

    this.add.text(x, y - 13, 'HP', {
      fontSize: '10px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: INK,
    });
  }

  drawHealthBar(current, max) {
    const x = 19;
    const y = 19;
    const width = 114;
    const height = 8;
    const ratio = Math.max(0, current / max);

    this.healthBar.clear();
    this.healthBar.fillStyle(0xc0242b);
    this.healthBar.fillRect(x, y, width * ratio, height);
  }

  createAmmoCounter() {
    const x = 16;
    const y = 42;

    this.ammoText = this.add.text(x, y, `AMMO: ${PLAYER.AMMO_MAX}/${PLAYER.AMMO_MAX}`, {
      fontSize: '12px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: INK,
    });
  }

  createStealthIndicator() {
    const { width } = this.cameras.main;
    const x = width / 2;
    const y = 20;

    this.stealthBg = this.add.graphics();
    this.stealthBar = this.add.graphics();
    this.stealthLabel = this.add.text(x, y - 12, 'DETECTION', {
      fontSize: '9px',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      color: INK,
    }).setOrigin(0.5, 0);

    this.stealthBg.fillStyle(0xfdfbf5);
    this.stealthBg.fillRect(x - 40, y + 2, 80, 8);
    this.stealthBg.lineStyle(1, 0x1a1a1a);
    this.stealthBg.strokeRect(x - 40, y + 2, 80, 8);

    this.stealthContainer = [this.stealthBg, this.stealthBar, this.stealthLabel];
    this.stealthContainer.forEach(obj => obj.setAlpha(0));
  }

  updateHealth({ current, max }) {
    this.drawHealthBar(current, max);
  }

  updateAmmo({ current, max }) {
    this.ammoText.setText(`AMMO: ${current}/${max}`);
    this.ammoText.setColor(current <= 2 ? RED : INK);
  }

  updateStealth(alertLevel) {
    const visible = alertLevel > 0;
    this.stealthContainer.forEach(obj => obj.setAlpha(visible ? 1 : 0));

    if (!visible) return;

    const { width } = this.cameras.main;
    const x = width / 2;
    const y = 20;
    const barWidth = 76;
    const ratio = alertLevel / 100;

    this.stealthBar.clear();
    const color = alertLevel > 70 ? 0xc0242b : alertLevel > 30 ? 0xe0a000 : 0x555555;
    this.stealthBar.fillStyle(color);
    this.stealthBar.fillRect(x - 38, y + 4, barWidth * ratio, 4);
  }
}
