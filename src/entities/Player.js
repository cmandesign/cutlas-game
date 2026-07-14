import Phaser from 'phaser';
import { PLAYER, COMBAT } from '../config.js';
import { StateMachine } from '../systems/StateMachine.js';
import { FIGURE_SCALE } from '../utils/FigureFactory.js';

export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, inputManager) {
    super(scene, x, y, 'cuttlas-idle-0');
    this.inputManager = inputManager;

    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setScale(FIGURE_SCALE);
    // body sizes are in unscaled texture pixels (56x96 canvas)
    this.body.setSize(28, 68);
    this.body.setOffset(14, 26);

    this.hp = PLAYER.MAX_HP;
    this.maxHp = PLAYER.MAX_HP;
    this.ammo = PLAYER.AMMO_MAX;
    this.ammoMax = PLAYER.AMMO_MAX;
    this.facingRight = true;
    this.isInvulnerable = false;
    this.canDoubleJump = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.comboStage = 0;
    this.comboTimer = 0;
    this.isSneaking = false;
    this.isHidden = false;

    this.stateMachine = new StateMachine(this, 'idle', {
      idle: {
        enter: (player) => {
          player.body.setVelocityX(0);
          player.canDoubleJump = true;
          player.play('cuttlas-idle', true);
        },
        update: (player) => {
          player.handleCombatTransitions();

          if (!player.body.blocked.down) {
            player.coyoteTimer = PLAYER.COYOTE_TIME;
            player.stateMachine.transition('fall');
            return;
          }

          if (player.inputManager.jumpPressed) {
            player.stateMachine.transition('jump');
            return;
          }

          player.isSneaking = player.inputManager.sneakHeld;

          if (player.inputManager.horizontalAxis !== 0) {
            player.stateMachine.transition('run');
          }
        },
      },

      run: {
        enter: (player) => {
          player.play(player.isSneaking ? 'cuttlas-sneak' : 'cuttlas-run', true);
        },
        update: (player) => {
          player.handleCombatTransitions();

          const dir = player.inputManager.horizontalAxis;
          const wasSneaking = player.isSneaking;
          player.isSneaking = player.inputManager.sneakHeld;
          if (wasSneaking !== player.isSneaking) {
            player.play(player.isSneaking ? 'cuttlas-sneak' : 'cuttlas-run', true);
          }
          const speed = player.isSneaking ? PLAYER.SNEAK_SPEED : PLAYER.SPEED;

          if (dir === 0) {
            player.stateMachine.transition('idle');
            return;
          }

          player.body.setVelocityX(dir * speed);
          player.facingRight = dir > 0;
          player.setFlipX(!player.facingRight);

          if (!player.body.blocked.down) {
            player.coyoteTimer = PLAYER.COYOTE_TIME;
            player.stateMachine.transition('fall');
            return;
          }

          if (player.inputManager.jumpPressed) {
            player.stateMachine.transition('jump');
          }
        },
      },

      jump: {
        enter: (player) => {
          player.body.setVelocityY(PLAYER.JUMP_VELOCITY);
          player.coyoteTimer = 0;
          player.jumpBufferTimer = 0;
          player.play('cuttlas-jump', true);
        },
        update: (player) => {
          player.handleAirMovement();

          if (player.body.velocity.y > 0) {
            player.stateMachine.transition('fall');
            return;
          }

          player.checkWallSlide();
        },
      },

      doubleJump: {
        enter: (player) => {
          player.body.setVelocityY(PLAYER.DOUBLE_JUMP_VELOCITY);
          player.canDoubleJump = false;
          player.play('cuttlas-jump', true);
        },
        update: (player) => {
          player.handleAirMovement();

          if (player.body.velocity.y > 0) {
            player.stateMachine.transition('fall');
            return;
          }

          player.checkWallSlide();
        },
      },

      fall: {
        enter: (player) => {
          player.play('cuttlas-fall', true);
        },
        update: (player, dt) => {
          player.handleAirMovement();

          if (player.coyoteTimer > 0) {
            player.coyoteTimer -= dt;
            if (player.inputManager.jumpPressed) {
              player.stateMachine.transition('jump');
              return;
            }
          }

          if (player.jumpBufferTimer > 0) {
            player.jumpBufferTimer -= dt;
          }

          if (player.inputManager.jumpPressed) {
            if (player.canDoubleJump) {
              player.stateMachine.transition('doubleJump');
              return;
            }
            player.jumpBufferTimer = PLAYER.JUMP_BUFFER;
          }

          if (player.body.blocked.down) {
            if (player.jumpBufferTimer > 0) {
              player.stateMachine.transition('jump');
            } else {
              player.stateMachine.transition('idle');
            }
            return;
          }

          player.checkWallSlide();
        },
      },

      wallSlide: {
        enter: (player) => {
          player.body.setVelocityY(PLAYER.WALL_SLIDE_VELOCITY);
          player.play('cuttlas-fall', true);
        },
        update: (player) => {
          const onWall = player.body.blocked.left || player.body.blocked.right;
          const holdingToward = (player.body.blocked.left && player.inputManager.left) ||
                               (player.body.blocked.right && player.inputManager.right);

          if (!onWall || !holdingToward || player.body.blocked.down) {
            player.stateMachine.transition('fall');
            return;
          }

          player.body.setVelocityY(PLAYER.WALL_SLIDE_VELOCITY);

          if (player.inputManager.jumpPressed) {
            player.stateMachine.transition('wallJump');
          }
        },
      },

      wallJump: {
        enter: (player) => {
          const dir = player.body.blocked.left ? 1 : -1;
          player.body.setVelocity(
            PLAYER.WALL_JUMP_VELOCITY.x * dir,
            PLAYER.WALL_JUMP_VELOCITY.y,
          );
          player.facingRight = dir > 0;
          player.setFlipX(!player.facingRight);
          player.canDoubleJump = true;
          player.play('cuttlas-jump', true);
        },
        update: (player) => {
          if (player.body.velocity.y > 0) {
            player.stateMachine.transition('fall');
            return;
          }

          const dir = player.inputManager.horizontalAxis;
          if (dir !== 0) {
            player.body.setVelocityX(dir * PLAYER.SPEED * 0.7);
          }
        },
      },

      shoot: {
        enter: (player) => {
          player.play('cuttlas-shoot', true);
          player.shootBullet();
          player.shootTimer = 200;
        },
        update: (player, dt) => {
          player.shootTimer -= dt;
          if (player.shootTimer <= 0) {
            player.stateMachine.transition(player.body.blocked.down ? 'idle' : 'fall');
          }
        },
      },

      melee: {
        enter: (player) => {
          player.play('cuttlas-melee', true);
          player.performMelee();
          player.meleeTimer = 250;
        },
        update: (player, dt) => {
          player.meleeTimer -= dt;
          if (player.meleeTimer <= 0) {
            player.comboTimer = COMBAT.COMBO_WINDOW;
            player.stateMachine.transition(player.body.blocked.down ? 'idle' : 'fall');
          }
        },
      },

      hurt: {
        enter: (player) => {
          player.isInvulnerable = true;
          player.hurtTimer = COMBAT.INVULNERABILITY_TIME;
          player.play('cuttlas-hurt', true);
          player.setTintFill(0xc0242b);

          const knockDir = player.facingRight ? -1 : 1;
          player.body.setVelocity(knockDir * 100, -150);
        },
        update: (player, dt) => {
          player.hurtTimer -= dt;
          if (player.hurtTimer <= 0) {
            player.clearTint();
            player.isInvulnerable = false;
            player.stateMachine.transition('idle');
          } else {
            player.setAlpha(Math.sin(player.hurtTimer * 0.05) > 0 ? 1 : 0.3);
            if (player.hurtTimer < COMBAT.INVULNERABILITY_TIME - 120) player.clearTint();
          }
        },
        exit: (player) => {
          player.setAlpha(1);
          player.clearTint();
        },
      },

      dead: {
        enter: (player) => {
          player.body.setVelocity(0, -200);
          player.body.setAcceleration(0);
          player.play('cuttlas-hurt', true);
          player.setRotation(Math.PI / 2);
          player.setAlpha(0.6);
          player.scene.time.delayedCall(1500, () => {
            player.scene.scene.stop('HUDScene');
            player.scene.scene.start('GameOverScene');
          });
        },
        update: () => {},
      },
    });
  }

  handleAirMovement() {
    const dir = this.inputManager.horizontalAxis;
    if (dir !== 0) {
      this.body.setVelocityX(dir * PLAYER.SPEED);
      this.facingRight = dir > 0;
      this.setFlipX(!this.facingRight);
    }
  }

  handleCombatTransitions() {
    if (this.inputManager.shootPressed && this.ammo > 0) {
      this.stateMachine.transition('shoot');
      return true;
    }
    if (this.inputManager.meleePressed) {
      this.stateMachine.transition('melee');
      return true;
    }
    return false;
  }

  checkWallSlide() {
    if (this.body.blocked.down) return;
    const onWall = this.body.blocked.left || this.body.blocked.right;
    const holdingToward = (this.body.blocked.left && this.inputManager.left) ||
                          (this.body.blocked.right && this.inputManager.right);
    if (onWall && holdingToward && this.body.velocity.y > 0) {
      this.stateMachine.transition('wallSlide');
    }
  }

  shootBullet() {
    if (this.ammo <= 0) return;
    this.ammo--;

    // gun barrel is at shoulder height when the arm is extended
    const dir = this.facingRight ? 1 : -1;
    const bulletX = this.x + dir * 20;
    const bulletY = this.y - 6;
    const bullet = this.scene.physics.add.sprite(bulletX, bulletY, 'bullet');
    bullet.body.setAllowGravity(false);
    bullet.body.setVelocityX(dir * COMBAT.BULLET_SPEED);
    bullet.damage = COMBAT.BULLET_DAMAGE;
    bullet.setFlipX(!this.facingRight);

    // red comic muzzle flash at the barrel tip
    const flash = this.scene.add.image(bulletX + dir * 6, bulletY, 'muzzle-flash');
    flash.setFlipX(!this.facingRight);
    this.scene.time.delayedCall(80, () => flash.destroy());

    if (this.scene.enemyGroup) {
      this.scene.physics.add.overlap(bullet, this.scene.enemyGroup, (b, enemy) => {
        if (enemy.takeDamage) enemy.takeDamage(b.damage);
        b.destroy();
      });
    }

    this.scene.time.delayedCall(2000, () => {
      if (bullet.active) bullet.destroy();
    });

    this.scene.events.emit('player-ammo', { current: this.ammo, max: this.ammoMax });
  }

  performMelee() {
    if (this.comboTimer <= 0) {
      this.comboStage = 0;
    }

    const attack = COMBAT.MELEE_COMBO[this.comboStage];
    const offsetX = this.facingRight ? attack.offsetX : -attack.offsetX;

    const hitbox = this.scene.add.zone(this.x + offsetX, this.y, attack.width, attack.height);
    this.scene.physics.add.existing(hitbox, false);
    hitbox.body.setAllowGravity(false);

    if (this.scene.enemyGroup) {
      this.scene.physics.add.overlap(hitbox, this.scene.enemyGroup, (_, enemy) => {
        if (enemy.takeDamage) {
          enemy.takeDamage(attack.damage);
          const knockDir = this.facingRight ? 1 : -1;
          enemy.body.setVelocityX(knockDir * attack.knockback);
          enemy.body.setVelocityY(-80);
        }
      });
    }

    this.scene.time.delayedCall(100, () => hitbox.destroy());

    this.comboStage = (this.comboStage + 1) % COMBAT.MELEE_COMBO.length;
  }

  takeDamage(amount) {
    if (this.isInvulnerable) return;
    if (this.stateMachine.currentStateName === 'dead') return;

    this.hp -= amount;
    this.scene.events.emit('player-health', { current: this.hp, max: this.maxHp });

    if (this.hp <= 0) {
      this.hp = 0;
      this.stateMachine.transition('dead');
    } else {
      this.stateMachine.transition('hurt');
    }
  }

  update(time, delta) {
    if (this.comboTimer > 0) {
      this.comboTimer -= delta;
    }

    this.stateMachine.update(delta);
  }
}
