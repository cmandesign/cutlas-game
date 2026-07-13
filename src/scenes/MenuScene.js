import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const { width, height } = this.cameras.main;

    this.cameras.main.setBackgroundColor('#1a1a2e');

    // title
    this.add.text(width / 2, height / 3, 'EL BUENO DE CUTTLAS', {
      fontSize: '36px',
      fontFamily: 'Georgia, serif',
      color: '#d2691e',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // subtitle
    this.add.text(width / 2, height / 3 + 50, 'A Western Platformer', {
      fontSize: '16px',
      fontFamily: 'Georgia, serif',
      color: '#c4a67a',
    }).setOrigin(0.5);

    // cuttlas sprite
    this.add.image(width / 2, height / 2 + 20, 'cuttlas').setScale(3);

    // start prompt
    const startText = this.add.text(width / 2, height - 100, 'Press ENTER or SPACE to start', {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#ffffff',
    }).setOrigin(0.5);

    // blink effect
    this.tweens.add({
      targets: startText,
      alpha: 0.3,
      duration: 800,
      yoyo: true,
      repeat: -1,
    });

    // controls info
    this.add.text(width / 2, height - 50, 'ARROWS: Move | Z: Jump | X: Shoot | C: Melee | V: Sneak', {
      fontSize: '11px',
      fontFamily: 'monospace',
      color: '#888888',
    }).setOrigin(0.5);

    // input
    this.input.keyboard.once('keydown-SPACE', () => this.startGame());
    this.input.keyboard.once('keydown-ENTER', () => this.startGame());
  }

  startGame() {
    this.scene.start('GameScene');
  }
}
