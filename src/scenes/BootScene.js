import Phaser from 'phaser';

const INK = 0x1a1a1a;
const WHITE = 0xffffff;
const RED = 0xc0242b;

// enemy difficulty colors
const EASY = 0xf2b632;   // bandit — yellow
const MEDIUM = 0x3a7bd5; // sheriff — blue
const HARD = 0xd43a3a;   // lookout — red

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
    this.generateBuildingTextures();
    this.generateTiles();
  }

  // Tall lanky stick figure, drawn stroke by stroke. Two passes:
  // a thick ink outline underneath, the body color on top — so
  // colored figures still read against any background.
  drawFigureStrokes(g, cx, headCY, opts, lineW, color) {
    const {
      headR = 4.5,
      bodyLen = 15,
      armSpread = 10,
      armDrop = 5,
      armY = 4,
      legLen = 12,
      legSpread = 7,
    } = opts;

    g.lineStyle(lineW, color);
    g.strokeCircle(cx, headCY, headR);

    const neckY = headCY + headR;
    const hipY = neckY + bodyLen;

    g.beginPath();
    g.moveTo(cx, neckY);
    g.lineTo(cx, hipY);
    g.moveTo(cx, neckY + armY);
    g.lineTo(cx - armSpread, neckY + armY + armDrop);
    g.moveTo(cx, neckY + armY);
    g.lineTo(cx + armSpread, neckY + armY + armDrop);
    g.moveTo(cx, hipY);
    g.lineTo(cx - legSpread, hipY + legLen);
    g.moveTo(cx, hipY);
    g.lineTo(cx + legSpread, hipY + legLen);
    g.strokePath();
  }

  drawFigure(g, cx, headCY, opts, color) {
    this.drawFigureStrokes(g, cx, headCY, opts, 4, INK);
    this.drawFigureStrokes(g, cx, headCY, opts, 2, color);
  }

  drawHat(g, cx, brimY, brimW, crownW, crownH) {
    g.fillStyle(INK);
    g.fillRect(cx - brimW / 2, brimY, brimW, 3);
    g.fillRect(cx - crownW / 2, brimY - crownH, crownW, crownH);
  }

  generateCuttlas() {
    const g = this.add.graphics();
    // tall & thin like the VHS cover: small head, long body, long legs
    this.drawFigure(g, 14, 15, {
      headR: 4.5, bodyLen: 15, armSpread: 10, armDrop: 5, armY: 4,
      legLen: 12, legSpread: 7,
    }, WHITE);
    this.drawHat(g, 14, 8, 22, 12, 7);
    g.generateTexture('cuttlas', 28, 48);
    g.destroy();
  }

  generateBandit() {
    const g = this.add.graphics();
    this.drawFigure(g, 14, 13, {
      headR: 4, bodyLen: 13, armSpread: 9, armDrop: 5, armY: 4,
      legLen: 11, legSpread: 7,
    }, EASY);
    this.drawHat(g, 14, 6, 24, 12, 6);
    // dark bandana
    g.fillStyle(INK);
    g.fillTriangle(11, 18, 17, 18, 14, 23);
    g.generateTexture('bandit', 28, 44);
    g.destroy();
  }

  generateSheriff() {
    const g = this.add.graphics();
    this.drawFigure(g, 16, 14, {
      headR: 4.5, bodyLen: 15, armSpread: 11, armDrop: 5, armY: 4,
      legLen: 12, legSpread: 8,
    }, MEDIUM);
    this.drawHat(g, 16, 7, 24, 12, 7);
    // gold star badge
    g.fillStyle(0xffd700);
    g.fillCircle(13, 25, 2.5);
    g.generateTexture('sheriff', 32, 48);
    g.destroy();
  }

  generateLookout() {
    const g = this.add.graphics();
    this.drawFigure(g, 14, 14, {
      headR: 4, bodyLen: 13, armSpread: 9, armDrop: 5, armY: 4,
      legLen: 11, legSpread: 7,
    }, HARD);
    // low wide brim pulled down over the eyes
    this.drawHat(g, 14, 9, 26, 12, 6);
    g.generateTexture('lookout', 28, 44);
    g.destroy();
  }

  generateBullet() {
    const g = this.add.graphics();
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
    g.fillStyle(RED);
    g.fillTriangle(0, 6, 12, 0, 8, 6);
    g.fillTriangle(0, 6, 12, 12, 8, 6);
    g.fillTriangle(2, 6, 14, 4, 14, 8);
    g.generateTexture('muzzle-flash', 14, 12);
    g.destroy();
  }

  generateBuildingTextures() {
    // saloon wall: teal wooden siding
    let g = this.add.graphics();
    g.fillStyle(0x2f8f83);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x1f6f66, 0.9);
    g.beginPath();
    for (let y = 8; y < 32; y += 8) { g.moveTo(0, y); g.lineTo(32, y); }
    g.strokePath();
    g.generateTexture('wall-saloon', 32, 32);
    g.destroy();

    // store wall: brick red
    g = this.add.graphics();
    g.fillStyle(0xc0503c);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x8f3a2b, 0.9);
    g.beginPath();
    for (let y = 8; y < 32; y += 8) { g.moveTo(0, y); g.lineTo(32, y); }
    g.moveTo(16, 0); g.lineTo(16, 8);
    g.moveTo(8, 8); g.lineTo(8, 16);
    g.moveTo(24, 8); g.lineTo(24, 16);
    g.moveTo(16, 16); g.lineTo(16, 24);
    g.moveTo(8, 24); g.lineTo(8, 32);
    g.moveTo(24, 24); g.lineTo(24, 32);
    g.strokePath();
    g.generateTexture('wall-store', 32, 32);
    g.destroy();

    // fort wall: brown logs
    g = this.add.graphics();
    g.fillStyle(0x8a5a2e);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(2, 0x6b4522);
    g.beginPath();
    for (let y = 8; y < 32; y += 8) { g.moveTo(0, y); g.lineTo(32, y); }
    g.strokePath();
    g.fillStyle(0x6b4522);
    g.fillCircle(6, 4, 1.5);
    g.fillCircle(26, 12, 1.5);
    g.fillCircle(12, 20, 1.5);
    g.fillCircle(22, 28, 1.5);
    g.generateTexture('wall-fort', 32, 32);
    g.destroy();

    // window
    g = this.add.graphics();
    g.fillStyle(0x5a3418);
    g.fillRect(0, 0, 20, 26);
    g.fillStyle(0x9fd8ef);
    g.fillRect(2, 2, 16, 22);
    g.lineStyle(1, 0x5a3418);
    g.beginPath();
    g.moveTo(10, 2); g.lineTo(10, 24);
    g.moveTo(2, 13); g.lineTo(18, 13);
    g.strokePath();
    g.generateTexture('window', 20, 26);
    g.destroy();

    // door
    g = this.add.graphics();
    g.fillStyle(0x5a3418);
    g.fillRect(0, 0, 22, 34);
    g.fillStyle(0x7a4a22);
    g.fillRect(3, 3, 16, 28);
    g.fillStyle(0xffd700);
    g.fillCircle(16, 18, 1.5);
    g.generateTexture('door', 22, 34);
    g.destroy();

    // striped awning
    g = this.add.graphics();
    for (let i = 0; i < 4; i++) {
      g.fillStyle(i % 2 === 0 ? 0xd94f3d : 0xfdf6e3);
      g.fillRect(i * 8, 0, 8, 12);
    }
    g.fillStyle(0x8f3423);
    g.fillRect(0, 12, 32, 2);
    g.generateTexture('awning', 32, 14);
    g.destroy();

    // watchtower flag
    g = this.add.graphics();
    g.lineStyle(2, INK);
    g.beginPath();
    g.moveTo(2, 0); g.lineTo(2, 24);
    g.strokePath();
    g.fillStyle(RED);
    g.fillTriangle(3, 1, 19, 5, 3, 9);
    g.generateTexture('flag', 22, 26);
    g.destroy();
  }

  generateTiles() {
    // sandy ground fill
    let g = this.add.graphics();
    g.fillStyle(0xe8c170);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0xc79a4b);
    g.fillRect(6, 9, 2, 2);
    g.fillRect(20, 5, 2, 2);
    g.fillRect(13, 20, 2, 2);
    g.fillRect(26, 26, 2, 2);
    g.fillRect(3, 28, 2, 2);
    g.generateTexture('tile-sand', 32, 32);
    g.destroy();

    // ground surface with packed-dirt top edge
    g = this.add.graphics();
    g.fillStyle(0xe8c170);
    g.fillRect(0, 0, 32, 32);
    g.fillStyle(0xc79a4b);
    g.fillRect(0, 0, 32, 4);
    g.fillStyle(0x9a7433);
    g.fillRect(0, 0, 32, 2);
    g.generateTexture('tile-sand-surface', 32, 32);
    g.destroy();

    // wooden plank platform (balconies, walkways)
    g = this.add.graphics();
    g.fillStyle(0x9c6b30);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x6e4a1f);
    g.strokeRect(0, 0, 32, 32);
    g.beginPath();
    g.moveTo(0, 10); g.lineTo(32, 10);
    g.moveTo(0, 21); g.lineTo(32, 21);
    g.strokePath();
    g.generateTexture('tile-plank', 32, 32);
    g.destroy();

    // roof shingles
    g = this.add.graphics();
    g.fillStyle(0xb5432e);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x8f3423);
    g.beginPath();
    for (let y = 8; y < 32; y += 8) { g.moveTo(0, y); g.lineTo(32, y); }
    g.moveTo(16, 0); g.lineTo(16, 8);
    g.moveTo(8, 8); g.lineTo(8, 16);
    g.moveTo(24, 8); g.lineTo(24, 16);
    g.moveTo(16, 16); g.lineTo(16, 24);
    g.strokePath();
    g.generateTexture('tile-roof', 32, 32);
    g.destroy();

    // desert rock platform
    g = this.add.graphics();
    g.fillStyle(0x9aa0aa);
    g.fillRect(0, 0, 32, 32);
    g.lineStyle(1, 0x6d7480);
    g.strokeRect(0, 0, 32, 32);
    g.beginPath();
    g.moveTo(6, 8); g.lineTo(14, 14);
    g.moveTo(20, 20); g.lineTo(27, 25);
    g.moveTo(22, 4); g.lineTo(18, 10);
    g.strokePath();
    g.generateTexture('tile-rock', 32, 32);
    g.destroy();

    // barrel
    g = this.add.graphics();
    g.fillStyle(0x9c6b30);
    g.fillRoundedRect(4, 2, 24, 28, 6);
    g.lineStyle(2, 0x4a3517);
    g.strokeRoundedRect(4, 2, 24, 28, 6);
    g.lineStyle(2, 0x4a3517);
    g.beginPath();
    g.moveTo(5, 10); g.lineTo(27, 10);
    g.moveTo(5, 22); g.lineTo(27, 22);
    g.strokePath();
    g.generateTexture('barrel', 32, 32);
    g.destroy();

    // green cactus
    g = this.add.graphics();
    g.fillStyle(0x3f9c46);
    g.fillRoundedRect(13, 4, 7, 32, 3);
    g.fillRoundedRect(4, 10, 6, 13, 3);
    g.fillRect(9, 16, 5, 5);
    g.fillRoundedRect(23, 14, 6, 13, 3);
    g.fillRect(19, 21, 5, 5);
    g.lineStyle(1, 0x66c26b, 0.8);
    g.beginPath();
    g.moveTo(16, 8); g.lineTo(16, 30);
    g.strokePath();
    g.generateTexture('cactus-deco', 32, 40);
    g.destroy();

    // rock decoration
    g = this.add.graphics();
    g.fillStyle(0x9aa0aa);
    g.fillEllipse(12, 16, 22, 14);
    g.fillEllipse(22, 18, 16, 10);
    g.lineStyle(1, 0x6d7480);
    g.beginPath();
    g.moveTo(8, 13); g.lineTo(13, 17);
    g.strokePath();
    g.generateTexture('rock-deco', 32, 24);
    g.destroy();

    // yellow sun
    g = this.add.graphics();
    g.fillStyle(0xffd23e);
    g.fillCircle(16, 16, 12);
    g.lineStyle(3, 0xf29c2b);
    g.strokeCircle(16, 16, 12);
    g.generateTexture('sun-deco', 32, 32);
    g.destroy();

    // cloud
    g = this.add.graphics();
    g.fillStyle(0xffffff, 0.95);
    g.fillEllipse(16, 14, 24, 12);
    g.fillEllipse(30, 11, 26, 14);
    g.fillEllipse(42, 15, 20, 10);
    g.generateTexture('cloud', 56, 24);
    g.destroy();
  }
}
