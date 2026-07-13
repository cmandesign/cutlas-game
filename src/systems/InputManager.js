import Phaser from 'phaser';

export class InputManager {
  constructor(scene) {
    this.scene = scene;

    this.keys = scene.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      jump: Phaser.Input.Keyboard.KeyCodes.Z,
      shoot: Phaser.Input.Keyboard.KeyCodes.X,
      melee: Phaser.Input.Keyboard.KeyCodes.C,
      sneak: Phaser.Input.Keyboard.KeyCodes.V,
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      pause: Phaser.Input.Keyboard.KeyCodes.ESC,
    });
  }

  get left() { return this.keys.left.isDown; }
  get right() { return this.keys.right.isDown; }
  get up() { return this.keys.up.isDown; }
  get down() { return this.keys.down.isDown; }

  get jumpPressed() { return Phaser.Input.Keyboard.JustDown(this.keys.jump); }
  get jumpHeld() { return this.keys.jump.isDown; }

  get shootPressed() { return Phaser.Input.Keyboard.JustDown(this.keys.shoot); }
  get meleePressed() { return Phaser.Input.Keyboard.JustDown(this.keys.melee); }
  get sneakHeld() { return this.keys.sneak.isDown; }
  get interactPressed() { return Phaser.Input.Keyboard.JustDown(this.keys.interact); }
  get pausePressed() { return Phaser.Input.Keyboard.JustDown(this.keys.pause); }

  get horizontalAxis() {
    if (this.left) return -1;
    if (this.right) return 1;
    return 0;
  }
}
