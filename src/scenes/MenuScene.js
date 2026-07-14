import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.cameras.main;

    // paper background, black frame — like the VHS cover
    this.cameras.main.setBackgroundColor('#fdfbf5');

    const frame = this.add.graphics();
    frame.lineStyle(3, 0x1a1a1a);
    frame.strokeRect(40, 30, width - 80, height - 60);

    // title
    this.add.text(width / 2, 80, 'EL  BUENO  DE', {
      fontSize: '20px',
      fontFamily: 'Georgia, serif',
      color: '#1a1a1a',
      letterSpacing: 4,
    }).setOrigin(0.5);

    this.add.text(width / 2, 125, '★ CUTTLAS ★', {
      fontSize: '52px',
      fontFamily: 'Georgia, serif',
      fontStyle: 'bold',
      color: '#c0242b',
      stroke: '#1a1a1a',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.add.text(width / 2, 165, 'by Calpurnio — a western platformer', {
      fontSize: '13px',
      fontFamily: 'Georgia, serif',
      fontStyle: 'italic',
      color: '#1a1a1a',
    }).setOrigin(0.5);

    // Cuttlas with radiating "aura" lines, like the film poster
    const cx = width / 2;
    const cy = height / 2 + 60;
    this.add.image(cx, cy, 'cuttlas-idle-0').setScale(1.3);

    const rays = this.add.graphics();
    rays.lineStyle(3, 0x1a1a1a);
    const rayDefs = [
      [-42, -68, -62, -92], [0, -72, 0, -100], [42, -68, 62, -92],
      [-58, -35, -82, -46], [58, -35, 82, -46],
    ];
    rays.beginPath();
    for (const [x1, y1, x2, y2] of rayDefs) {
      rays.moveTo(cx + x1, cy + y1);
      rays.lineTo(cx + x2, cy + y2);
    }
    rays.strokePath();

    // start prompt
    const startText = this.add.text(width / 2, height - 90, 'Press ENTER or SPACE to start', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#1a1a1a',
    }).setOrigin(0.5);

    this.tweens.add({
      targets: startText,
      alpha: 0.25,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    this.add.text(width / 2, height - 58, 'ARROWS: Move | Z: Jump | X: Shoot | C: Melee | V: Sneak', {
      fontSize: '11px',
      fontFamily: 'monospace',
      color: '#777777',
    }).setOrigin(0.5);

    // difficulty legend
    const legendY = height - 42;
    this.add.text(width / 2 - 110, legendY, '● easy', { fontSize: '11px', fontFamily: 'monospace', color: '#d99b13' }).setOrigin(0.5);
    this.add.text(width / 2, legendY, '● medium', { fontSize: '11px', fontFamily: 'monospace', color: '#3a7bd5' }).setOrigin(0.5);
    this.add.text(width / 2 + 110, legendY, '● hard', { fontSize: '11px', fontFamily: 'monospace', color: '#d43a3a' }).setOrigin(0.5);

    this.input.keyboard.once('keydown-SPACE', () => this.startGame());
    this.input.keyboard.once('keydown-ENTER', () => this.startGame());
  }

  startGame() {
    this.scene.start('GameScene');
  }
}
