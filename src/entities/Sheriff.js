import { Enemy } from './Enemy.js';
import { ENEMIES } from '../config.js';
import { StateMachine } from '../systems/StateMachine.js';

export class Sheriff extends Enemy {
  constructor(scene, x, y) {
    super(scene, x, y, 'sheriff', { ...ENEMIES.SHERIFF, PATROL_RANGE: 80 });

    this.attackCooldown = 0;

    this.stateMachine = new StateMachine(this, 'patrol', {
      patrol: {
        enter: (enemy) => {
          enemy.body.setVelocityX(enemy.facingRight ? enemy.speed : -enemy.speed);
          enemy.playAnim('walk');
        },
        update: (enemy) => {
          if (enemy.x <= enemy.patrolLeft) {
            enemy.facingRight = true;
            enemy.setFlipX(false);
            enemy.body.setVelocityX(enemy.speed);
          } else if (enemy.x >= enemy.patrolRight) {
            enemy.facingRight = false;
            enemy.setFlipX(true);
            enemy.body.setVelocityX(-enemy.speed);
          }

          if (enemy.distanceToPlayer() < 200) {
            enemy.target = enemy.scene.player;
            enemy.isAlerted = true;
            enemy.stateMachine.transition('chase');
          }
        },
      },

      chase: {
        enter: (enemy) => {
          enemy.playAnim('walk');
        },
        update: (enemy, dt) => {
          if (!enemy.target || !enemy.target.active) {
            enemy.stateMachine.transition('patrol');
            return;
          }

          enemy.facePlayer();
          const dist = enemy.distanceToPlayer();

          if (dist > 300) {
            enemy.isAlerted = false;
            enemy.stateMachine.transition('patrol');
            return;
          }

          const dir = enemy.target.x > enemy.x ? 1 : -1;
          enemy.body.setVelocityX(dir * ENEMIES.SHERIFF.CHARGE_SPEED);

          enemy.attackCooldown -= dt;
          if (dist < 36 && enemy.attackCooldown <= 0) {
            enemy.stateMachine.transition('attack');
          }
        },
      },

      attack: {
        enter: (enemy) => {
          enemy.body.setVelocityX(0);
          enemy.playAnim('punch');
          enemy.performAttack();
          enemy.attackTimer = 400;
        },
        update: (enemy, dt) => {
          enemy.attackTimer -= dt;
          if (enemy.attackTimer <= 0) {
            enemy.attackCooldown = ENEMIES.SHERIFF.ATTACK_COOLDOWN;
            enemy.stateMachine.transition('chase');
          }
        },
      },
    });
  }

  performAttack() {
    if (!this.scene || !this.target) return;

    const offsetX = this.facingRight ? 20 : -20;
    const hitbox = this.scene.add.zone(this.x + offsetX, this.y, 28, 24);
    this.scene.physics.add.existing(hitbox, false);
    hitbox.body.setAllowGravity(false);

    this.scene.physics.add.overlap(hitbox, this.scene.player, (_, player) => {
      if (player.takeDamage) {
        player.takeDamage(20);
        const knockDir = this.facingRight ? 1 : -1;
        player.body.setVelocityX(knockDir * 200);
        player.body.setVelocityY(-100);
      }
    });

    this.scene.time.delayedCall(150, () => hitbox.destroy());
  }
}
