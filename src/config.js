export const GAME = {
  WIDTH: 800,
  HEIGHT: 480,
  GRAVITY: 900,
  DEBUG: false,
};

export const PLAYER = {
  SPEED: 200,
  JUMP_VELOCITY: -350,
  DOUBLE_JUMP_VELOCITY: -300,
  WALL_SLIDE_VELOCITY: 60,
  WALL_JUMP_VELOCITY: { x: 250, y: -300 },
  SNEAK_SPEED: 80,
  COYOTE_TIME: 80,
  JUMP_BUFFER: 100,
  MAX_HP: 100,
  AMMO_MAX: 6,
  RELOAD_TIME: 1200,
};

export const COMBAT = {
  BULLET_SPEED: 500,
  BULLET_DAMAGE: 25,
  MELEE_COMBO: [
    { name: 'punch1', width: 24, height: 20, offsetX: 16, damage: 15, knockback: 100 },
    { name: 'punch2', width: 24, height: 20, offsetX: 18, damage: 15, knockback: 120 },
    { name: 'kick', width: 28, height: 24, offsetX: 20, damage: 25, knockback: 200 },
  ],
  COMBO_WINDOW: 400,
  COMBO_COOLDOWN: 600,
  INVULNERABILITY_TIME: 500,
};

export const STEALTH = {
  CONE_ANGLE: 45,
  CONE_RANGE: 200,
  ALERT_FILL_RATE: 50,
  ALERT_DRAIN_RATE: 25,
  SNEAK_DETECTION_REDUCTION: 0.4,
};

export const ENEMIES = {
  BANDIT: {
    SPEED: 60,
    HP: 50,
    SHOOT_COOLDOWN: 1500,
    DETECT_RANGE: 250,
  },
  SHERIFF: {
    SPEED: 80,
    HP: 75,
    ATTACK_COOLDOWN: 800,
    CHARGE_SPEED: 120,
  },
  LOOKOUT: {
    SPEED: 40,
    HP: 40,
    PATROL_PAUSE: 2000,
  },
};
