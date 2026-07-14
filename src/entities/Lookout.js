import Phaser from 'phaser';
import { Enemy } from './Enemy.js';
import { ENEMIES, STEALTH } from '../config.js';
import { StateMachine } from '../systems/StateMachine.js';

export class Lookout extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'lookout', { ...ENEMIES.LOOKOUT, PATROL_RANGE: 100 });

    this.alertMeter = 0;
    this.detectionCone = null;
    this.coneGraphics = scene.add.graphics();
    this.pauseTimer = 0;

    this.stateMachine = new StateMachine(this, 'patrol', {
      patrol: {
        enter: (enemy) => {
          enemy.body.setVelocityX(enemy.facingRight ? enemy.speed : -enemy.speed);
          enemy.playAnim('walk');
        },
        update: (enemy, dt) => {
          if (enemy.pauseTimer > 0) {
            enemy.pauseTimer -= dt;
            enemy.body.setVelocityX(0);
            enemy.updateDetectionCone(dt);
            return;
          }

          if (enemy.x <= enemy.patrolLeft) {
            enemy.facingRight = true;
            enemy.setFlipX(false);
            enemy.body.setVelocityX(enemy.speed);
            enemy.pauseTimer = ENEMIES.LOOKOUT.PATROL_PAUSE;
          } else if (enemy.x >= enemy.patrolRight) {
            enemy.facingRight = false;
            enemy.setFlipX(true);
            enemy.body.setVelocityX(-enemy.speed);
            enemy.pauseTimer = ENEMIES.LOOKOUT.PATROL_PAUSE;
          }

          enemy.updateDetectionCone(dt);

          if (enemy.alertMeter >= 100) {
            enemy.stateMachine.transition('alert');
          }
        },
      },

      alert: {
        enter: (enemy) => {
          enemy.body.setVelocityX(0);
          enemy.alertTimer = 1500;
          enemy.playAnim('idle');
          enemy.setTintFill(0xe0a000);
        },
        update: (enemy, dt) => {
          enemy.facePlayer();
          enemy.alertTimer -= dt;

          if (enemy.alertTimer <= 0) {
            enemy.stateMachine.transition('chase');
          }
        },
        exit: (enemy) => {
          enemy.clearTint();
        },
      },

      chase: {
        enter: (enemy) => {
          enemy.isAlerted = true;
          enemy.target = enemy.scene.player;
          enemy.lostTimer = 3000;
          enemy.playAnim('walk');
          enemy.scene.events.emit('alarm-triggered', enemy);
        },
        update: (enemy, dt) => {
          if (!enemy.target || !enemy.target.active) {
            enemy.stateMachine.transition('search');
            return;
          }

          enemy.facePlayer();
          const dist = enemy.distanceToPlayer();

          if (dist > 300) {
            enemy.lostTimer -= dt;
            if (enemy.lostTimer <= 0) {
              enemy.stateMachine.transition('search');
              return;
            }
          } else {
            enemy.lostTimer = 3000;
          }

          const dir = enemy.target.x > enemy.x ? 1 : -1;
          enemy.body.setVelocityX(dir * enemy.speed * 1.5);
        },
      },

      search: {
        enter: (enemy) => {
          enemy.body.setVelocityX(0);
          enemy.searchTimer = 5000;
          enemy.playAnim('idle');
          enemy.setTintFill(0xe0662a);
        },
        update: (enemy, dt) => {
          enemy.searchTimer -= dt;
          if (enemy.searchTimer <= 0) {
            enemy.alertMeter = 0;
            enemy.isAlerted = false;
            enemy.clearTint();
            enemy.stateMachine.transition('patrol');
          }
        },
        exit: (enemy) => {
          enemy.clearTint();
        },
      },
    });
  }

  updateDetectionCone(dt) {
    if (!this.scene || !this.scene.player) return;

    const player = this.scene.player;
    const coneRange = STEALTH.CONE_RANGE;
    const coneHalfAngle = (STEALTH.CONE_ANGLE / 2) * (Math.PI / 180);
    const baseAngle = this.facingRight ? 0 : Math.PI;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx);

    let angleDiff = Math.abs(angle - baseAngle);
    if (angleDiff > Math.PI) angleDiff = 2 * Math.PI - angleDiff;

    const inCone = dist < coneRange && angleDiff < coneHalfAngle;

    let visibility = 1;
    if (player.isSneaking) visibility *= STEALTH.SNEAK_DETECTION_REDUCTION;
    if (player.isHidden) visibility *= 0.1;

    if (inCone && visibility > 0.05) {
      const distFactor = 1 - (dist / coneRange);
      this.alertMeter += STEALTH.ALERT_FILL_RATE * distFactor * visibility * (dt / 1000);
    } else {
      this.alertMeter -= STEALTH.ALERT_DRAIN_RATE * (dt / 1000);
    }

    this.alertMeter = Phaser.Math.Clamp(this.alertMeter, 0, 100);

    this.scene.events.emit('stealth-alert', this.alertMeter);

    this.drawCone(baseAngle, coneHalfAngle, coneRange);
  }

  drawCone(baseAngle, halfAngle, range) {
    this.coneGraphics.clear();

    const alpha = this.alertMeter > 70 ? 0.3 : this.alertMeter > 30 ? 0.22 : 0.12;
    const color = this.alertMeter > 70 ? 0xc0242b : this.alertMeter > 30 ? 0xe0a000 : 0x555555;

    this.coneGraphics.fillStyle(color, alpha);
    this.coneGraphics.beginPath();
    this.coneGraphics.moveTo(this.x, this.y);

    const steps = 12;
    for (let i = 0; i <= steps; i++) {
      const a = baseAngle - halfAngle + (2 * halfAngle * i / steps);
      this.coneGraphics.lineTo(
        this.x + Math.cos(a) * range,
        this.y + Math.sin(a) * range,
      );
    }

    this.coneGraphics.closePath();
    this.coneGraphics.fillPath();
  }

  destroy() {
    if (this.coneGraphics) this.coneGraphics.destroy();
    super.destroy();
  }
}
