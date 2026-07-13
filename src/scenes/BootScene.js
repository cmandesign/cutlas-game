import Phaser from 'phaser';

// Calpurnio ink-on-paper palette
const INK = 0x1a1a1a;
const PAPER = 0xfdfbf5;
const RED = 0xc0242b;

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
      bar.fillStyle(RED);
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
    this.generateMuzzleFlash();
    this.generateTiles();
  }

  // Stick figure helper: draws head, body, arms, legs in ink strokes
  drawStickFigure(g, cx, headY, opts = {}) {
    const {
      headR = 4,
      bodyLen = 10,
      armSpread = 8,
      legSpread = 6,
      armY = 2,
      lineW = 2,
    } = opts;

    g.lineStyle(lineW, INK);

    // head
    g.strokeCircle(cx, headY, headR);

    const neckY = headY + headR;
    const hipY = neckY + bodyLen;

    // body
    g.beginPath();
    g.moveTo(cx, neckY);
    g.lineTo(cx, hipY);
    g.strokePath();

    // arms (slightly downward, like the comic)
    g.beginPath();
    g.moveTo(cx, neckY + armY);
    g.lineTo(cx - armSpread, neckY + armY + 5);
    g.moveTo(cx, neckY + armY);
    g.lineTo(cx + armSpread, neckY + armY + 5);
    g.strokePath();

    // legs
    g.beginPath();
    g.moveTo(cx, hipY);
    g.lineTo(cx - legSpread, hipY + 8);
    g.moveTo(cx, hipY);
    g.lineTo(cx + legSpread, hipY + 8);
    g.strokePath();

    return { neckY, hipY };
  }

  // Cowboy hat: flat brim line + small crown block
  drawHat(g, cx, brimY, brimW, crownW, crownH, color = INK) {
    g.fillStyle(color);
    g.fillRect(cx - brimW / 2, brimY, brimW, 2);
    g.fillRect(cx - crownW / 2, brimY - crownH, crownW, crownH);
  }

  generateCuttlas() {
    const g = this.add.graphics();
    // Cuttlas: classic stick figure with round cowboy hat, like the VHS cover
    this.drawStickFigure(g, 12, 12, { headR: 4, bodyLen: 9, armSpread: 9, legSpread: 6 });
    this.drawHat(g, 12, 7, 18, 9, 5);
    g.generateTexture('cuttlas', 24, 32);
    g.destroy();
  }

  generateBandit() {
    const g = this.add.graphics();
    // Bandit: stick figure, wide flat black hat, red bandana at the neck
    this.drawStickFigure(g, 12, 12, { headR: 4, bodyLen: 9, armSpread: 8, legSpread: 6 });
    this.drawHat(g, 12, 6, 20, 10, 4);
    // red bandana
    g.fillStyle(RED);
    g.fillTriangle(9, 16, 15, 16, 12, 21);
    g.generateTexture('bandit', 24, 32);
    g.destroy();
  }

  generateSheriff() {
    const g = this.add.graphics();
    // Sheriff: bigger stick figure with tall hat and a star badge
    this.drawStickFigure(g, 14, 13, { headR: 5, bodyLen: 11, armSpread: 10, legSpread: 7 });
    this.drawHat(g, 14, 7, 22, 11, 6);
    // star badge on chest
    g.fillStyle(RED);
    g.fillCircle(11, 22, 2);
    g.generateTexture('sheriff', 28, 36);
    g.destroy();
  }

  generateLookout() {
    const g = this.add.graphics();
    // Lookout: stick figure with a low, wide-brimmed hat pulled down
    this.drawStickFigure(g, 12, 13, { headR: 4, bodyLen: 8, armSpread: 8, legSpread: 6 });
    this.drawHat(g, 12, 8, 22, 12, 4);
    // little red feather on the hat
    g.lineStyle(2, RED);
    g.beginPath();
    g.moveTo(18, 6);
    g.lineTo(21, 2);
    g.strokePath();
    g.generateTexture('lookout', 24, 32);
    g.destroy();
  }

  generateBullet() {
    const g = this.add.graphics();
    // small ink dash
    g.fillStyle(INK);
    g.fillRect(0, 1, 8, 2);
    g.generateTexture('bullet', 8, 4);
    g.destroy();
  }

  generateDynamite() {
    const g = this.add.graphics();
    g.fillStyle(RED);
    g.fillRect(3, 5, 6, 11);
    g.lineStyle(1, INK);
    g.strokeRect(3, 5, 6, 11);
    g.beginPath();
    g.moveTo(6, 5);
    g.lineTo(9, 0);
    g.strokePath();
    g.generateTexture('dynamite', 12, 16);
    g.destroy();
  }

  generateMuzzleFlash() {
    const g = this.add.graphics();
    // red comic-style burst (like the BANG!! panel)
    g.fillStyle(RED);
    g.fillTriangle(0, 6, 12, 0, 8, 6);
    g.fillTriangle(0, 6, 12, 12, 8, 6);
    g.fillTriangle(2, 6, 14, 4, 14, 8);
    g.generateTexture('muzzle-flash', 14, 12);
    g.destroy();
  }

  generateTiles() {
    // solid ground fill: paper with sparse ink stipple
    let g = this.add.graphics();
    g.fillStyle(PAPER);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(INK, 0.25);
    g.fillRect(6, 9, 2, 2);
    g.fillRect(20, 5, 2, 2);
    g.fillRect(13, 20, 2, 2);
    g.fillRect(26, 26, 2, 2);
    g.fillRect(3, 28, 2, 2);
    g.generateTexture('tile-ground', 32, 32);
    g.destroy();

    // ground surface: heavy ink line on top (the horizon line of the comic)
    g = this.add.graphics();
    g.fillStyle(PAPER);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(INK);
    g.fillRect(0, 0, 32, 3);
    // sketchy hatch marks under the line
    g.lineStyle(1, INK, 0.5);
    g.beginPath();
    g.moveTo(5, 3); g.lineTo(2, 9);
    g.moveTo(14, 3); g.lineTo(11, 8);
    g.moveTo(24, 3); g.lineTo(21, 9);
    g.moveTo(30, 3); g.lineTo(28, 7);
    g.strokePath();
    g.generateTexture('tile-surface', 32, 32);
    g.destroy();

    // wood platform: hand-drawn plank box
    g = this.add.graphics();
    g.fillStyle(PAPER);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(2, INK);
    g.strokeRect(1, 1, 30, 30);
    g.lineStyle(1, INK, 0.7);
    g.beginPath();
    g.moveTo(1, 11); g.lineTo(31, 11);
    g.moveTo(1, 21); g.lineTo(31, 21);
    // wood grain ticks
    g.moveTo(8, 4); g.lineTo(12, 4);
    g.moveTo(18, 15); g.lineTo(23, 15);
    g.moveTo(6, 26); g.lineTo(10, 26);
    g.strokePath();
    g.generateTexture('tile-wood', 32, 32);
    g.destroy();

    // stone wall: sketchy brick outlines
    g = this.add.graphics();
    g.fillStyle(PAPER);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(2, INK);
    g.strokeRect(1, 1, 30, 30);
    g.lineStyle(1, INK, 0.8);
    g.beginPath();
    g.moveTo(1, 11); g.lineTo(31, 11);
    g.moveTo(1, 21); g.lineTo(31, 21);
    g.moveTo(16, 1); g.lineTo(16, 11);
    g.moveTo(8, 11); g.lineTo(8, 21);
    g.moveTo(24, 11); g.lineTo(24, 21);
    g.moveTo(16, 21); g.lineTo(16, 31);
    g.strokePath();
    g.generateTexture('tile-stone', 32, 32);
    g.destroy();

    // barrel: ink outline barrel
    g = this.add.graphics();
    g.fillStyle(PAPER);
    g.fillRoundedRect(4, 2, 24, 28, 6);
    g.lineStyle(2, INK);
    g.strokeRoundedRect(4, 2, 24, 28, 6);
    g.lineStyle(1, INK);
    g.beginPath();
    g.moveTo(5, 10); g.lineTo(27, 10);
    g.moveTo(5, 22); g.lineTo(27, 22);
    g.moveTo(16, 3); g.lineTo(16, 29);
    g.strokePath();
    g.generateTexture('barrel', 32, 32);
    g.destroy();

    // cactus: black line cactus like the comic's desert
    g = this.add.graphics();
    g.lineStyle(2, INK);
    g.beginPath();
    // trunk
    g.moveTo(16, 30); g.lineTo(16, 6);
    // left arm
    g.moveTo(16, 16); g.lineTo(8, 16); g.lineTo(8, 9);
    // right arm
    g.moveTo(16, 20); g.lineTo(24, 20); g.lineTo(24, 12);
    g.strokePath();
    // spines
    g.lineStyle(1, INK, 0.6);
    g.beginPath();
    g.moveTo(14, 10); g.lineTo(12, 9);
    g.moveTo(18, 14); g.lineTo(20, 13);
    g.moveTo(14, 24); g.lineTo(12, 23);
    g.strokePath();
    g.generateTexture('cactus-deco', 32, 32);
    g.destroy();

    // small desert sun (red circle, like the book cover)
    g = this.add.graphics();
    g.lineStyle(3, 0xe0662a);
    g.strokeCircle(16, 16, 12);
    g.generateTexture('sun-deco', 32, 32);
    g.destroy();
  }
}
