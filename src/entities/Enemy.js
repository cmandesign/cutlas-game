import Phaser from 'phaser';
import { StateMachine } from '../systems/StateMachine.js';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture, config) {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.body.setSize(14, 32);
    this.body.setOffset(7, 10);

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
    this.setAlpha(0.35);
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
