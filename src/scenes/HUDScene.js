import Phaser from 'phaser';
import { PLAYER } from '../config.js';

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
    this.healthBg.fillStyle(0x333333);
    this.healthBg.fillRect(x, y, width, height);
    this.healthBg.lineStyle(1, 0xffffff, 0.5);
    this.healthBg.strokeRect(x, y, width, height);

    this.healthBar = this.add.graphics();
    this.drawHealthBar(PLAYER.MAX_HP, PLAYER.MAX_HP);

    this.add.text(x, y - 12, 'HP', {
      fontSize: '10px',
      fontFamily: 'monospace',
      color: '#ffffff',
    });
  }

  drawHealthBar(current, max) {
    const x = 18;
    const y = 18;
    const width = 116;
    const height = 10;
    const ratio = Math.max(0, current / max);

    this.healthBar.clear();
    const color = ratio > 0.5 ? 0x4caf50 : ratio > 0.25 ? 0xff9800 : 0xf44336;
    this.healthBar.fillStyle(color);
    this.healthBar.fillRect(x, y, width * ratio, height);
  }

  createAmmoCounter() {
    const x = 16;
    const y = 42;

    this.ammoText = this.add.text(x, y, `AMMO: ${PLAYER.AMMO_MAX}/${PLAYER.AMMO_MAX}`, {
      fontSize: '12px',
      fontFamily: 'monospace',
      color: '#ffeb3b',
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
      color: '#ffffff',
    }).setOrigin(0.5, 0);

    this.stealthBg.fillStyle(0x333333);
    this.stealthBg.fillRect(x - 40, y + 2, 80, 8);
    this.stealthBg.lineStyle(1, 0xffffff, 0.3);
    this.stealthBg.strokeRect(x - 40, y + 2, 80, 8);

    this.stealthContainer = [this.stealthBg, this.stealthBar, this.stealthLabel];
    this.stealthContainer.forEach(obj => obj.setAlpha(0));
  }

  updateHealth({ current, max }) {
    this.drawHealthBar(current, max);
  }

  updateAmmo({ current, max }) {
    this.ammoText.setText(`AMMO: ${current}/${max}`);
    this.ammoText.setColor(current <= 2 ? '#f44336' : '#ffeb3b');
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
    const color = alertLevel > 70 ? 0xff0000 : alertLevel > 30 ? 0xffaa00 : 0x00ff00;
    this.stealthBar.fillStyle(color);
    this.stealthBar.fillRect(x - 38, y + 4, barWidth * ratio, 4);
  }
}
