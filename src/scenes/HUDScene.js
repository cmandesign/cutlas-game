import Phaser from 'phaser';
import { PLAYER } from '../config.js';

const INK = '#1a1a1a';
const RED = '#c0242b';

const HEARTS = 5; // 100 hp / 20 per heart

export class HUDScene extends Phaser.Scene {
  constructor() {
    super('HUDScene');
  }

  create() {
    this.createHearts();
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

  createHearts() {
    this.hearts = [];
    for (let i = 0; i < HEARTS; i++) {
      const heart = this.add.image(28 + i * 30, 26, 'heart-full');
      heart.setDisplaySize(26, 22);
      this.hearts.push(heart);
    }
  }

  createAmmoCounter() {
    this.ammoText = this.add.text(16, 44, `AMMO: ${PLAYER.AMMO_MAX}/${PLAYER.AMMO_MAX}`, {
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
    const perHeart = max / HEARTS;
    for (let i = 0; i < HEARTS; i++) {
      const heartHp = current - i * perHeart;
      let key = 'heart-empty';
      if (heartHp >= perHeart) key = 'heart-full';
      else if (heartHp >= perHeart / 2) key = 'heart-half';
      this.hearts[i].setTexture(key).setDisplaySize(26, 22);
    }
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
