import Phaser from 'phaser';
import { FIGURE_SCALE } from '../utils/FigureFactory.js';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, figureName, config) {
    super(scene, x, y, `${figureName}-idle-0`);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.figureName = figureName;
    this.setScale(FIGURE_SCALE);
    // body sizes in unscaled texture pixels (56x96 canvas)
    this.body.setSize(28, 64);
    this.body.setOffset(14, 28);

    this.config = config;
    this.hp = config.HP;
    this.maxHp = config.HP;
    this.speed = config.SPEED;
    this.facingRight = false;
    this.isAlerted = false;
    this.target = null;
    this.patrolLeft = x - (config.PATROL_RANGE || 100);
    this.patrolRight = x + (config.PATROL_RANGE || 100);
    this.stateMachine = null;
  }

  playAnim(anim, ignoreIfPlaying = true) {
    const key = `${this.figureName}-${anim}`;
    if (this.scene && this.scene.anims.exists(key)) {
      this.play(key, ignoreIfPlaying);
    }
  }

  setPatrolRange(left, right) {
    this.patrolLeft = left;
    this.patrolRight = right;
  }

  takeDamage(amount) {
    if (this.hp <= 0) return;

    this.hp -= amount;
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(100, () => {
      if (this.active) this.clearTint();
    });

    if (this.hp <= 0) {
      this.die();
    } else if (this.stateMachine) {
      this.isAlerted = true;
      this.target = this.scene.player;
      if (this.stateMachine.states.has('chase')) {
        this.stateMachine.transition('chase');
      }
    }
  }

  die() {
    this.body.setVelocity(0, -150);
    this.body.setAcceleration(0);
    this.clearTint();
    this.playAnim('hurt');
    this.setRotation(this.facingRight ? -Math.PI / 2 : Math.PI / 2);
    this.setAlpha(0.5);
    this.body.checkCollision.none = true;

    this.scene.time.delayedCall(800, () => {
      this.destroy();
    });
  }

  distanceToPlayer() {
    if (!this.scene || !this.scene.player) return Infinity;
    return Phaser.Math.Distance.Between(this.x, this.y, this.scene.player.x, this.scene.player.y);
  }

  facePlayer() {
    if (!this.scene || !this.scene.player) return;
    this.facingRight = this.scene.player.x > this.x;
    this.setFlipX(!this.facingRight);
  }

  update(time, delta) {
    if (this.stateMachine) {
      this.stateMachine.update(delta);
    }
  }
}
