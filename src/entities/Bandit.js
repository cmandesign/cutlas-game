import { Enemy } from './Enemy.js';
import { ENEMIES, COMBAT } from '../config.js';
import { StateMachine } from '../systems/StateMachine.js';

export class Bandit extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'bandit', { ...ENEMIES.BANDIT, PATROL_RANGE: 120 });

    this.shootCooldown = 0;

    this.stateMachine = new StateMachine(this, 'patrol', {
      patrol: {
        enter: (enemy) => {
          enemy.body.setVelocityX(enemy.facingRight ? enemy.speed : -enemy.speed);
          enemy.playAnim('walk');
        },
        update: (enemy, dt) => {
          if (enemy.x <= enemy.patrolLeft) {
            enemy.facingRight = true;
            enemy.setFlipX(false);
            enemy.body.setVelocityX(enemy.speed);
          } else if (enemy.x >= enemy.patrolRight) {
            enemy.facingRight = false;
            enemy.setFlipX(true);
            enemy.body.setVelocityX(-enemy.speed);
          }

          if (enemy.distanceToPlayer() < ENEMIES.BANDIT.DETECT_RANGE) {
            enemy.target = enemy.scene.player;
            enemy.isAlerted = true;
            enemy.stateMachine.transition('alert');
          }
        },
      },

      alert: {
        enter: (enemy) => {
          enemy.body.setVelocityX(0);
          enemy.alertTimer = 500;
          enemy.playAnim('idle');
        },
        update: (enemy, dt) => {
          enemy.facePlayer();
          enemy.alertTimer -= dt;
          if (enemy.alertTimer <= 0) {
            enemy.stateMachine.transition('chase');
          }
        },
      },

      chase: {
        enter: (enemy) => {
          enemy.lostTargetTimer = 4000;
          enemy.playAnim('walk');
        },
        update: (enemy, dt) => {
          if (!enemy.target || !enemy.target.active) {
            enemy.stateMachine.transition('patrol');
            return;
          }

          enemy.facePlayer();
          const dist = enemy.distanceToPlayer();

          if (dist > ENEMIES.BANDIT.DETECT_RANGE * 1.5) {
            enemy.lostTargetTimer -= dt;
            if (enemy.lostTargetTimer <= 0) {
              enemy.isAlerted = false;
              enemy.stateMachine.transition('patrol');
              return;
            }
          } else {
            enemy.lostTargetTimer = 4000;
          }

          // keep shooting distance
          if (dist < 140) {
            const dir = enemy.target.x > enemy.x ? -1 : 1;
            enemy.body.setVelocityX(dir * enemy.speed);
          } else if (dist > 220) {
            const dir = enemy.target.x > enemy.x ? 1 : -1;
            enemy.body.setVelocityX(dir * enemy.speed);
          } else {
            enemy.body.setVelocityX(0);
          }

          enemy.shootCooldown -= dt;
          if (enemy.shootCooldown <= 0 && dist < ENEMIES.BANDIT.DETECT_RANGE) {
            enemy.stateMachine.transition('shoot');
          }
        },
      },

      shoot: {
        enter: (enemy) => {
          enemy.body.setVelocityX(0);
          enemy.facePlayer();
          enemy.playAnim('shoot');
          enemy.fireAtPlayer();
          enemy.shootTimer = 400;
        },
        update: (enemy, dt) => {
          enemy.shootTimer -= dt;
          if (enemy.shootTimer <= 0) {
            enemy.shootCooldown = ENEMIES.BANDIT.SHOOT_COOLDOWN;
            enemy.stateMachine.transition('chase');
          }
        },
      },
    });
  }

  fireAtPlayer() {
    if (!this.scene || !this.target) return;

    const dir = this.facingRight ? 1 : -1;
    const bulletX = this.x + dir * 18;
    const bulletY = this.y - 6;
    const bullet = this.scene.physics.add.sprite(bulletX, bulletY, 'bullet');
    bullet.body.setAllowGravity(false);
    bullet.setTintFill(0xc0242b);
    bullet.body.setVelocityX(dir * COMBAT.BULLET_SPEED * 0.7);
    bullet.damage = 15;

    const flash = this.scene.add.image(bulletX + dir * 5, bulletY, 'muzzle-flash');
    flash.setFlipX(!this.facingRight);
    this.scene.time.delayedCall(80, () => flash.destroy());

    this.scene.physics.add.overlap(bullet, this.scene.player, (b, player) => {
      if (player.takeDamage) player.takeDamage(b.damage);
      b.destroy();
    });

    this.scene.time.delayedCall(2000, () => {
      if (bullet.active) bullet.destroy();
    });
  }
}
