import Phaser from 'phaser';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  create() {
    const { width, height } = this.cameras.main;

    // red panel with jagged white burst, like the BANG!! frame in the strip
    this.cameras.main.setBackgroundColor('#c0242b');

    const burst = this.add.graphics();
    burst.fillStyle(0xfdfbf5);
    const cx = width / 2;
    const cy = height / 2 - 20;
    const points = [];
    const spikes = 14;
    for (let i = 0; i < spikes * 2; i++) {
      const angle = (i / (spikes * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? 190 : 120;
      points.push({ x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r * 0.6 });
    }
    burst.fillPoints(points, true);

    this.add.text(cx, cy - 30, 'BANG!!', {
      fontSize: '56px',
      fontFamily: 'Georgia, serif',
      fontStyle: 'bold',
      color: '#c0242b',
      stroke: '#1a1a1a',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.add.text(cx, cy + 35, 'GAME OVER', {
      fontSize: '24px',
      fontFamily: 'Georgia, serif',
      fontStyle: 'bold',
      color: '#1a1a1a',
    }).setOrigin(0.5);

    const retryText = this.add.text(cx, height - 70, 'Press ENTER to retry', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#fdfbf5',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: retryText,
      alpha: 0.3,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    this.input.keyboard.once('keydown-ENTER', () => {
      this.scene.stop('HUDScene');
      this.scene.start('GameScene');
    });
  }
}
