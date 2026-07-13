import Phaser from 'phaser';
import { GAME } from '../config.js';
import { Player } from '../entities/Player.js';
import { Bandit } from '../entities/Bandit.js';
import { Sheriff } from '../entities/Sheriff.js';
import { Lookout } from '../entities/Lookout.js';
import { InputManager } from '../systems/InputManager.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.inputManager = new InputManager(this);

    this.createLevel();
    this.createPlayer();
    this.createEnemies();
    this.setupCollisions();
    this.setupCamera();

    this.scene.launch('HUDScene');
  }

  createLevel() {
    const mapWidth = 100;
    const mapHeight = 15;
    const tileW = 32;
    const tileH = 32;

    this.cameras.main.setBackgroundColor('#fdfbf5');

    this.groundTiles = this.physics.add.staticGroup();

    for (let y = 0; y < mapHeight; y++) {
      for (let x = 0; x < mapWidth; x++) {
        const tileKey = this.getTileAt(x, y, mapWidth, mapHeight);
        if (tileKey) {
          const px = x * tileW + tileW / 2;
          const py = y * tileH + tileH / 2;
          this.groundTiles.create(px, py, tileKey);
        }
      }
    }

    this.mapWidthPx = mapWidth * tileW;
    this.mapHeightPx = mapHeight * tileH;

    this.addDecorations();
  }

  getTileAt(x, y, mapWidth, mapHeight) {
    if (y === mapHeight - 1) return 'tile-ground';
    if (y === mapHeight - 2) return 'tile-surface';
    if (y >= mapHeight - 4 && y < mapHeight - 2 && (x === 0 || x === mapWidth - 1)) return 'tile-stone';
    if (y === mapHeight - 5 && x >= 15 && x <= 18) return 'tile-wood';
    if (y === mapHeight - 7 && x >= 22 && x <= 24) return 'tile-wood';
    if (y === mapHeight - 4 && x >= 30 && x <= 34) return 'tile-wood';
    if (y >= mapHeight - 6 && x >= 40 && x <= 41) return 'tile-stone';
    if (y === mapHeight - 5 && x >= 50 && x <= 53) return 'tile-wood';
    if (y === mapHeight - 8 && x >= 52 && x <= 55) return 'tile-wood';
    if (y >= mapHeight - 4 && x >= 60 && x <= 61) return 'tile-stone';
    if (y === mapHeight - 6 && x >= 65 && x <= 68) return 'tile-wood';
    if (y >= mapHeight - 8 && x >= 75 && x <= 76) return 'tile-stone';
    if (y === mapHeight - 5 && x >= 80 && x <= 84) return 'tile-wood';
    return null;
  }

  addDecorations() {
    const decoPositions = [8, 12, 25, 35, 45, 70, 85, 92];
    for (const x of decoPositions) {
      this.add.image(x * 32 + 16, 13 * 32 - 16, 'cactus-deco').setDepth(-1);
    }

    // the red desert sun, fixed in the sky like the book cover
    this.add.image(120, 90, 'sun-deco').setScale(2).setScrollFactor(0.2).setDepth(-2);

    this.barrels = this.physics.add.staticGroup();
    const barrelPositions = [62, 66, 72, 78, 82];
    for (const x of barrelPositions) {
      this.barrels.create(x * 32 + 16, 13 * 32 - 16, 'barrel');
    }
  }

  createPlayer() {
    this.player = new Player(this, 64, 13 * 32 - 48, this.inputManager);
    this.player.setCollideWorldBounds(false);
  }

  createEnemies() {
    this.enemies = [];
    this.enemyGroup = this.add.group();

    // Zone A — Desert: Bandits
    const banditPositions = [
      { x: 20, range: [16 * 32, 24 * 32] },
      { x: 28, range: [26 * 32, 34 * 32] },
      { x: 38, range: [35 * 32, 42 * 32] },
    ];

    for (const pos of banditPositions) {
      const bandit = new Bandit(this, pos.x * 32, 13 * 32 - 48);
      bandit.setPatrolRange(pos.range[0], pos.range[1]);
      this.enemies.push(bandit);
      this.enemyGroup.add(bandit);
    }

    // Zone B — Saloon: Sheriffs
    const sheriffPositions = [
      { x: 48, range: [46 * 32, 54 * 32] },
      { x: 52, range: [50 * 32, 56 * 32] },
      { x: 56, range: [54 * 32, 60 * 32] },
    ];

    for (const pos of sheriffPositions) {
      const sheriff = new Sheriff(this, pos.x * 32, 13 * 32 - 52);
      sheriff.setPatrolRange(pos.range[0], pos.range[1]);
      this.enemies.push(sheriff);
      this.enemyGroup.add(sheriff);
    }

    // Zone C — Fort: Lookouts
    const lookoutPositions = [
      { x: 64, range: [62 * 32, 70 * 32] },
      { x: 74, range: [72 * 32, 80 * 32] },
      { x: 84, range: [80 * 32, 88 * 32] },
    ];

    for (const pos of lookoutPositions) {
      const lookout = new Lookout(this, pos.x * 32, 13 * 32 - 48);
      lookout.setPatrolRange(pos.range[0], pos.range[1]);
      this.enemies.push(lookout);
      this.enemyGroup.add(lookout);
    }
  }

  setupCollisions() {
    this.physics.add.collider(this.player, this.groundTiles);
    this.physics.add.collider(this.player, this.barrels);

    for (const enemy of this.enemies) {
      this.physics.add.collider(enemy, this.groundTiles);
      this.physics.add.collider(enemy, this.barrels);
    }
  }

  setupCamera() {
    this.cameras.main.setBounds(0, 0, this.mapWidthPx, this.mapHeightPx);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
    this.physics.world.setBounds(0, 0, this.mapWidthPx, this.mapHeightPx);
  }

  update(time, delta) {
    this.player.update(time, delta);

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      if (enemy.active) {
        enemy.update(time, delta);
      } else {
        this.enemies.splice(i, 1);
      }
    }
  }
}
