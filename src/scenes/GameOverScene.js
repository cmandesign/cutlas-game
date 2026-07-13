import Phaser from 'phaser';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  create() {
    const { width, height } = this.cameras.main;
    this.cameras.main.setBackgroundColor('rgba(0, 0, 0, 0.8)');

    this.add.text(width / 2, height / 3, 'GAME OVER', {
      fontSize: '48px',
      fontFamily: 'Georgia, serif',
      color: '#f44336',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    const retryText = this.add.text(width / 2, height / 2 + 40, 'Press ENTER to retry', {
      fontSize: '18px',
      fontFamily: 'monospace',
      color: '#ffffff',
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
