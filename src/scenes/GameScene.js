import Phaser from 'phaser';
import { GAME } from '../config.js';
import { Player } from '../entities/Player.js';
import { Bandit } from '../entities/Bandit.js';
import { Sheriff } from '../entities/Sheriff.js';
import { Lookout } from '../entities/Lookout.js';
import { InputManager } from '../systems/InputManager.js';

const T = 32; // grid size (Kenney 70x70 tiles are display-scaled to 32x32)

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

  // --- level construction helpers ---

  addSolid(x1, x2, row, key) {
    for (let x = x1; x <= x2; x++) {
      const tile = this.groundTiles.create(x * T + T / 2, row * T + T / 2, key);
      tile.setDisplaySize(T, T).refreshBody();
    }
  }

  // one-way platform, with optional left/right edge tiles.
  // wooden walkways ('tile-plank') render as a thin board whose top
  // aligns with the tile row's top, so figures stand on the wood.
  addPlatform(x1, x2, row, midKey = 'tile-plank', leftKey = null, rightKey = null) {
    for (let x = x1; x <= x2; x++) {
      const key = (x === x1 && leftKey) ? leftKey : (x === x2 && rightKey) ? rightKey : midKey;
      const thin = key === 'tile-plank';
      const h = thin ? 14 : T;
      const tile = this.platformTiles.create(x * T + T / 2, row * T + h / 2, key);
      tile.setDisplaySize(T, h).refreshBody();
      tile.body.checkCollision.down = false;
      tile.body.checkCollision.left = false;
      tile.body.checkCollision.right = false;
    }
  }

  addBackdrop(x1, x2, r1, r2, key, altKey = null) {
    for (let x = x1; x <= x2; x++) {
      for (let r = r1; r <= r2; r++) {
        const useAlt = altKey && (x * 7 + r * 3) % 5 === 0;
        this.add.image(x * T + T / 2, r * T + T / 2, useAlt ? altKey : key)
          .setDisplaySize(T, T).setDepth(-1);
      }
    }
  }

  addProp(px, py, key, w, h, depth = -0.5) {
    return this.add.image(px, py, key).setDisplaySize(w, h).setDepth(depth);
  }

  addCrate(tileX, tileYFromGround = 0) {
    const crate = this.barrels.create(
      tileX * T + T / 2,
      13 * T - T / 2 - tileYFromGround * T,
      'crate',
    );
    crate.setDisplaySize(T, T).refreshBody();
  }

  addSign(px, py, label) {
    this.add.text(px, py, label, {
      fontSize: '15px',
      fontFamily: 'Georgia, serif',
      fontStyle: 'bold',
      color: '#fdf6e3',
      backgroundColor: '#5a3418',
      padding: { x: 8, y: 3 },
    }).setOrigin(0.5).setDepth(-0.3);
  }

  createLevel() {
    this.cameras.main.setBackgroundColor('#4ec0e8');

    const mapW = 100;
    const mapH = 15;
    this.mapWidthPx = mapW * T;
    this.mapHeightPx = mapH * T;

    this.groundTiles = this.physics.add.staticGroup();
    this.platformTiles = this.physics.add.staticGroup();
    this.barrels = this.physics.add.staticGroup();

    // ground strip (top of ground = y 416)
    this.addSolid(0, mapW - 1, 13, 'tile-sand-surface');
    this.addSolid(0, mapW - 1, 14, 'tile-sand');

    this.createDesert();
    this.createTown();
    this.createFort();
    this.createSky();
  }

  // Zone A — open desert (bandit country)
  createDesert() {
    this.addPlatform(14, 16, 10, 'sand-half-mid', 'sand-half-left', 'sand-half-right');
    this.addPlatform(20, 21, 8, 'sand-half-mid', 'sand-half-left', 'sand-half-right');
    this.addPlatform(26, 29, 10, 'sand-half-mid', 'sand-half-left', 'sand-half-right');

    for (const x of [6, 10, 24, 33, 41]) {
      this.addProp(x * T + 16, 13 * T - 20, 'cactus-deco', 40, 40, -1);
    }
    for (const x of [8, 31, 39]) {
      this.addProp(x * T + 16, 13 * T - 12, 'rock-deco', 28, 24, -1);
    }
    for (const x of [17, 36]) {
      this.addProp(x * T + 16, 13 * T - 10, 'bush-deco', 24, 20, -1);
    }
    // signpost pointing to town
    this.addProp(42 * T + 16, 13 * T - 18, 'signpost', 32, 36, -1);
  }

  // Zone B — town: two-floor saloon + general store
  createTown() {
    // SALOON
    this.addBackdrop(44, 52, 10, 12, 'wall-saloon', 'wall-saloon-alt'); // floor 1
    this.addBackdrop(44, 52, 6, 8, 'wall-saloon', 'wall-saloon-alt');   // floor 2
    this.addPlatform(43, 53, 9);                                        // balcony
    this.addPlatform(44, 52, 5, 'roof-red-mid', 'roof-red-left', 'roof-red-right');
    this.addProp(51 * T + 16, 4 * T + 16, 'chimney', 32, 32, -0.5);

    // swinging-door entrance
    this.addProp(47 * T + 16, 11 * T + 16, 'door-top', 32, 32);
    this.addProp(47 * T + 16, 12 * T + 16, 'door-bottom', 32, 32);
    this.addProp(47 * T + 16, 10 * T + 22, 'awning-red', 32, 20, -0.4);
    // hanging saloon sign (beer mug)
    this.addProp(49 * T + 16, 10 * T + 12, 'sign-saloon', 28, 28, -0.4);

    for (const wx of [45, 50]) {
      this.addProp(wx * T + 16, 11 * T + 16, 'window-low', 28, 28);
    }
    for (const wx of [45, 51]) {
      this.addProp(wx * T + 16, 7 * T + 8, 'window', 26, 30);
    }
    this.addSign(48 * T + 16, 7 * T + 8, 'SALOON');

    // fence between saloon and store
    this.addProp(54 * T + 16, 13 * T - 16, 'fence-long', 32, 32, -1);
    this.addProp(55 * T, 13 * T - 16, 'fence-gate', 32, 32, -1);

    // GENERAL STORE
    this.addBackdrop(56, 61, 10, 12, 'wall-store', 'wall-store-alt');
    this.addPlatform(55, 62, 9, 'roof-yellow-mid', 'roof-yellow-left', 'roof-yellow-right');

    this.addProp(57 * T + 16, 11 * T + 16, 'door-top', 32, 32);
    this.addProp(57 * T + 16, 12 * T + 16, 'door-bottom', 32, 32);
    for (const ax of [56, 57, 58, 59, 60, 61]) {
      this.addProp(ax * T + 16, 10 * T + 24, 'awning-green', 32, 20, -0.4);
    }
    this.addProp(59 * T + 16, 11 * T + 20, 'window-low', 28, 28);
    this.addProp(60 * T + 24, 11 * T + 20, 'window-low', 28, 28);
    this.addProp(56 * T, 10 * T + 12, 'sign-store', 28, 28, -0.4);
    this.addSign(58 * T + 24, 10 * T + 10, 'STORE');

    // fence at the town edge
    this.addProp(63 * T, 13 * T - 16, 'fence-low', 32, 32, -1);
  }

  // Zone C — fort with gate wall, patrol yard, watchtower
  createFort() {
    // gate wall — climbed via stacked crates and walkway
    this.addSolid(66, 67, 10, 'wall-fort');
    this.addSolid(66, 67, 11, 'wall-fort');
    this.addSolid(66, 67, 12, 'wall-fort');
    this.addPlatform(65, 69, 9);

    // stacked crates to climb the gate
    this.addCrate(63, 0);
    this.addCrate(63, 1);

    // patrol yard cover crates
    for (const x of [71, 75, 79, 83]) {
      this.addCrate(x, 0);
    }
    for (const x of [73, 81]) {
      this.addProp(x * T + 16, 13 * T - 10, 'plant-deco', 20, 20, -1);
    }

    // watchtower
    this.addBackdrop(87, 87, 9, 12, 'wall-fort', 'wall-fort-alt');
    this.addPlatform(85, 89, 8);
    this.add.image(87 * T + 16, 8 * T - 14, 'flag').setDepth(-0.3);

    // far wall — end of the level
    this.addSolid(95, 96, 9, 'wall-fort');
    this.addSolid(95, 96, 10, 'wall-fort');
    this.addSolid(95, 96, 11, 'wall-fort');
    this.addSolid(95, 96, 12, 'wall-fort');
  }

  createSky() {
    this.add.image(120, 80, 'sun-deco').setScale(2).setScrollFactor(0.2).setDepth(-2);
    const cloudSpots = [[300, 60], [700, 100], [1300, 70], [2000, 110], [2600, 60]];
    for (const [x, y] of cloudSpots) {
      this.add.image(x, y, 'cloud').setScrollFactor(0.3).setDepth(-2).setScale(1.4);
    }
  }

  createPlayer() {
    this.player = new Player(this, 64, 13 * T - 48, this.inputManager);
    this.player.setCollideWorldBounds(false);
  }

  createEnemies() {
    this.enemies = [];
    this.enemyGroup = this.add.group();

    const groundY = 13 * T - 44;

    // Zone A — Bandits (easy, yellow)
    const bandits = [
      { x: 18, range: [16, 24] },
      { x: 28, range: [26, 33] },
      { x: 38, range: [34, 41] },
    ];
    for (const pos of bandits) {
      const bandit = new Bandit(this, pos.x * T, groundY);
      bandit.setPatrolRange(pos.range[0] * T, pos.range[1] * T);
      this.enemies.push(bandit);
      this.enemyGroup.add(bandit);
    }

    // Zone B — Sheriffs (medium, blue)
    const sheriffs = [
      { x: 47, y: groundY, range: [44, 52] },
      { x: 48, y: 9 * T - 30, range: [44, 52] },   // saloon balcony
      { x: 58, y: groundY, range: [55, 61] },
    ];
    for (const pos of sheriffs) {
      const sheriff = new Sheriff(this, pos.x * T, pos.y);
      sheriff.setPatrolRange(pos.range[0] * T, pos.range[1] * T);
      this.enemies.push(sheriff);
      this.enemyGroup.add(sheriff);
    }

    // Zone C — Lookouts (hard, red)
    const lookouts = [
      { x: 72, y: groundY, range: [69, 77] },
      { x: 80, y: groundY, range: [77, 84] },
      { x: 87, y: 8 * T - 30, range: [85.4, 88.6] }, // watchtower platform
    ];
    for (const pos of lookouts) {
      const lookout = new Lookout(this, pos.x * T, pos.y);
      lookout.setPatrolRange(pos.range[0] * T, pos.range[1] * T);
      this.enemies.push(lookout);
      this.enemyGroup.add(lookout);
    }
  }

  setupCollisions() {
    this.physics.add.collider(this.player, this.groundTiles);
    this.physics.add.collider(this.player, this.platformTiles);
    this.physics.add.collider(this.player, this.barrels);

    for (const enemy of this.enemies) {
      this.physics.add.collider(enemy, this.groundTiles);
      this.physics.add.collider(enemy, this.platformTiles);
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
