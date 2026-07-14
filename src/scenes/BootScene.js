import Phaser from 'phaser';
import { createFigures } from '../utils/FigureFactory.js';

const INK = 0x1a1a1a;
const RED = 0xc0242b;

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    this.createLoadingBar();

    // --- Kenney CC0 environment assets (see CREDITS.md) ---
    const t = 'assets/tiles';
    const p = 'assets/props';

    // ground + platforms
    this.load.image('tile-sand-surface', `${t}/sandMid.png`);
    this.load.image('tile-sand', `${t}/sandCenter.png`);
    this.load.image('sand-half-left', `${t}/sandHalfLeft.png`);
    this.load.image('sand-half-mid', `${t}/sandHalfMid.png`);
    this.load.image('sand-half-right', `${t}/sandHalfRight.png`);
    this.load.image('tile-plank', `${t}/bridgeLogs.png`);
    this.load.image('crate', `${t}/box.png`);

    // buildings
    this.load.image('wall-saloon', `${t}/houseBeige.png`);
    this.load.image('wall-saloon-alt', `${t}/houseBeigeAlt.png`);
    this.load.image('wall-store', `${t}/houseGray.png`);
    this.load.image('wall-store-alt', `${t}/houseGrayAlt.png`);
    this.load.image('wall-fort', `${t}/houseDark.png`);
    this.load.image('wall-fort-alt', `${t}/houseDarkAlt.png`);
    this.load.image('window', `${t}/window.png`);
    this.load.image('window-low', `${t}/windowLow.png`);
    this.load.image('door-top', `${t}/doorTop.png`);
    this.load.image('door-bottom', `${t}/doorKnob.png`);
    this.load.image('awning-red', `${t}/awningRed.png`);
    this.load.image('awning-green', `${t}/awningGreenRed.png`);
    this.load.image('fence-long', `${t}/fenceLong.png`);
    this.load.image('fence-low', `${t}/fenceLow.png`);
    this.load.image('fence-gate', `${t}/fenceGate.png`);
    this.load.image('roof-red-left', `${t}/roofRedLeft.png`);
    this.load.image('roof-red-mid', `${t}/roofRedMid.png`);
    this.load.image('roof-red-right', `${t}/roofRedRight.png`);
    this.load.image('roof-yellow-left', `${t}/roofYellowLeft.png`);
    this.load.image('roof-yellow-mid', `${t}/roofYellowMid.png`);
    this.load.image('roof-yellow-right', `${t}/roofYellowRight.png`);
    this.load.image('roof-grey-left', `${t}/roofGreyLeft.png`);
    this.load.image('roof-grey-mid', `${t}/roofGreyMid.png`);
    this.load.image('roof-grey-right', `${t}/roofGreyRight.png`);
    this.load.image('sign-saloon', `${t}/signHangingCup.png`);
    this.load.image('sign-store', `${t}/signCoin.png`);
    this.load.image('chimney', `${t}/chimney.png`);

    // props
    this.load.image('cactus-deco', `${p}/cactus.png`);
    this.load.image('rock-deco', `${p}/rock.png`);
    this.load.image('bush-deco', `${p}/bush.png`);
    this.load.image('plant-deco', `${p}/plant.png`);
    this.load.image('signpost', `${p}/signRight.png`);

    // HUD
    this.load.image('heart-full', 'assets/hud/heartFull.png');
    this.load.image('heart-half', 'assets/hud/heartHalf.png');
    this.load.image('heart-empty', 'assets/hud/heartEmpty.png');
  }

  create() {
    createFigures(this);
    this.generateEffectTextures();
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

  generateEffectTextures() {
    // bullet: ink dash
    let g = this.add.graphics();
    g.fillStyle(INK);
    g.fillRect(0, 1, 8, 2);
    g.generateTexture('bullet', 8, 4);
    g.destroy();

    // dynamite
    g = this.add.graphics();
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

    // red comic muzzle flash
    g = this.add.graphics();
    g.fillStyle(RED);
    g.fillTriangle(0, 6, 12, 0, 8, 6);
    g.fillTriangle(0, 6, 12, 12, 8, 6);
    g.fillTriangle(2, 6, 14, 4, 14, 8);
    g.generateTexture('muzzle-flash', 14, 12);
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

    // watchtower flag
    g = this.add.graphics();
    g.lineStyle(2, INK);
    g.beginPath();
    g.moveTo(2, 0);
    g.lineTo(2, 24);
    g.strokePath();
    g.fillStyle(RED);
    g.fillTriangle(3, 1, 19, 5, 3, 9);
    g.generateTexture('flag', 22, 26);
    g.destroy();
  }
}
