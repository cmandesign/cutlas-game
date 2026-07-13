import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.createLoadingBar();
  }

  create() {
    this.generatePlaceholderTextures();
    this.scene.start('MenuScene');
  }

  createLoadingBar() {
    const { width, height } = this.cameras.main;
    const barW = 300;
    const barH = 20;
    const x = (width - barW) / 2;
    const y = height / 2;

    const bg = this.add.graphics();
    bg.fillStyle(0x333333);
    bg.fillRect(x, y, barW, barH);

    const bar = this.add.graphics();
    this.load.on('progress', (value) => {
      bar.clear();
      bar.fillStyle(0xd2691e);
      bar.fillRect(x + 2, y + 2, (barW - 4) * value, barH - 4);
    });
  }

  generatePlaceholderTextures() {
    this.generateCuttlas();
    this.generateBandit();
    this.generateSheriff();
    this.generateLookout();
    this.generateBullet();
    this.generateDynamite();
    this.generateTiles();
  }

  generateCuttlas() {
    const g = this.add.graphics();
    // body (cactus green)
    g.fillStyle(0x4caf50);
    g.fillRect(6, 10, 12, 18);
    // arms (cactus bumps)
    g.fillRect(2, 14, 6, 6);
    g.fillRect(16, 16, 6, 6);
    // hat (brown cowboy hat)
    g.fillStyle(0x8b4513);
    g.fillRect(2, 4, 20, 4);
    g.fillRect(6, 0, 12, 6);
    // eyes
    g.fillStyle(0xffffff);
    g.fillCircle(9, 16, 2);
    g.fillCircle(15, 16, 2);
    g.fillStyle(0x000000);
    g.fillCircle(10, 16, 1);
    g.fillCircle(16, 16, 1);
    g.generateTexture('cuttlas', 24, 32);
    g.destroy();
  }

  generateBandit() {
    const g = this.add.graphics();
    g.fillStyle(0xf44336);
    g.fillRect(4, 8, 16, 20);
    // hat
    g.fillStyle(0x222222);
    g.fillRect(2, 2, 20, 4);
    g.fillRect(6, 0, 12, 4);
    // bandana
    g.fillStyle(0x1a1a1a);
    g.fillRect(6, 18, 12, 4);
    // eyes
    g.fillStyle(0xffffff);
    g.fillCircle(9, 13, 2);
    g.fillCircle(15, 13, 2);
    g.generateTexture('bandit', 24, 32);
    g.destroy();
  }

  generateSheriff() {
    const g = this.add.graphics();
    g.fillStyle(0x2196f3);
    g.fillRect(2, 8, 24, 24);
    // hat
    g.fillStyle(0x8b4513);
    g.fillRect(0, 2, 28, 4);
    g.fillRect(4, 0, 20, 4);
    // badge (star)
    g.fillStyle(0xffd700);
    g.fillRect(11, 16, 6, 6);
    // eyes
    g.fillStyle(0xffffff);
    g.fillCircle(10, 12, 2);
    g.fillCircle(18, 12, 2);
    g.generateTexture('sheriff', 28, 36);
    g.destroy();
  }

  generateLookout() {
    const g = this.add.graphics();
    g.fillStyle(0x9c27b0);
    g.fillRect(4, 8, 16, 20);
    // hat
    g.fillStyle(0x4a0072);
    g.fillRect(2, 2, 20, 4);
    g.fillRect(6, 0, 12, 4);
    // eyes (shifty)
    g.fillStyle(0xffeb3b);
    g.fillCircle(9, 14, 2);
    g.fillCircle(15, 14, 2);
    g.generateTexture('lookout', 24, 32);
    g.destroy();
  }

  generateBullet() {
    const g = this.add.graphics();
    g.fillStyle(0xffeb3b);
    g.fillRect(0, 0, 8, 4);
    g.generateTexture('bullet', 8, 4);
    g.destroy();
  }

  generateDynamite() {
    const g = this.add.graphics();
    g.fillStyle(0xff5722);
    g.fillRect(2, 4, 8, 12);
    // fuse
    g.lineStyle(1, 0xffffff);
    g.lineBetween(6, 4, 8, 0);
    g.generateTexture('dynamite', 12, 16);
    g.destroy();
  }

  generateTiles() {
    // desert ground
    let g = this.add.graphics();
    g.fillStyle(0xd2b48c);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0xc4a67a);
    g.strokeRect(0, 0, 32, 32);
    g.generateTexture('tile-ground', 32, 32);
    g.destroy();

    // desert ground surface (top layer with grass/dirt detail)
    g = this.add.graphics();
    g.fillStyle(0xc4a67a);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0xa0522d);
    g.fillRect(0, 0, 32, 8);
    g.generateTexture('tile-surface', 32, 32);
    g.destroy();

    // wood platform
    g = this.add.graphics();
    g.fillStyle(0x8b4513);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x6b3410);
    g.lineBetween(0, 8, 32, 8);
    g.lineBetween(0, 16, 32, 16);
    g.lineBetween(0, 24, 32, 24);
    g.generateTexture('tile-wood', 32, 32);
    g.destroy();

    // stone wall
    g = this.add.graphics();
    g.fillStyle(0x808080);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x696969);
    g.strokeRect(2, 2, 13, 13);
    g.strokeRect(17, 2, 13, 13);
    g.strokeRect(2, 17, 13, 13);
    g.strokeRect(17, 17, 13, 13);
    g.generateTexture('tile-stone', 32, 32);
    g.destroy();

    // cover (barrel)
    g = this.add.graphics();
    g.fillStyle(0x8b4513);
    g.fillRoundedRect(4, 2, 24, 28, 4);
    g.lineStyle(2, 0x5c2d0e);
    g.lineBetween(4, 10, 28, 10);
    g.lineBetween(4, 20, 28, 20);
    g.generateTexture('barrel', 32, 32);
    g.destroy();

    // cactus decoration
    g = this.add.graphics();
    g.fillStyle(0x2e7d32);
    g.fillRect(12, 4, 8, 24);
    g.fillRect(4, 10, 10, 6);
    g.fillRect(18, 14, 10, 6);
    g.generateTexture('cactus-deco', 32, 32);
    g.destroy();

    // sky background tile
    g = this.add.graphics();
    g.fillStyle(0x87ceeb);
    g.fillRect(0, 0, 32, 32);
    g.generateTexture('tile-sky', 32, 32);
    g.destroy();
  }
}
