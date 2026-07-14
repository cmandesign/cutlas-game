// Parametric stick-figure renderer in Calpurnio's comic style.
// Frames are drawn at 2x (56x96) and displayed at 0.5 scale so the
// ink lines stay smooth. Every character is a pose-driven rig:
// angles are degrees from straight-down, positive = toward facing (right).

const INK = 0x1a1a1a;

const DEG = Math.PI / 180;

// Frame canvas
const W = 56;
const H = 96;
const CX = 28;

// Rig proportions (2x scale)
const HEAD_R = 9;
const HEAD_CY = 26;
const BODY_LEN = 28;
const ARM_LEN = 20;
const LEG_LEN = 30;

const CHARACTERS = {
  cuttlas: { color: 0xffffff, hat: 'round', gun: true, coat: true, lineW: 2.5 },
  bandit: { color: 0xf2b632, hat: 'flat', gun: true, coat: false, lineW: 2.5 },
  sheriff: { color: 0x3a7bd5, hat: 'tall', gun: false, coat: false, lineW: 3.2, star: true },
  lookout: { color: 0xd43a3a, hat: 'low', gun: true, coat: false, lineW: 2.5 },
};

// pose: { lArm, rArm, lLeg, rLeg, crouch (px down), aim (gun arm raised) }
const P = (lArm, rArm, lLeg, rLeg, crouch = 0) => ({ lArm, rArm, lLeg, rLeg, crouch });

const PLAYER_POSES = {
  idle: [P(-10, 12, -14, 14), P(-13, 15, -14, 14)],
  run: [
    P(-35, 40, 32, -22), P(-18, 25, 16, -6), P(10, -5, -12, 26),
    P(30, -25, -26, 38), P(12, -8, -8, 20), P(-15, 20, 14, -10),
  ],
  jump: [P(-50, 55, 24, -32)],
  fall: [P(-75, 80, 34, -14)],
  shoot: [P(-25, 90, -18, 18), P(-25, 74, -18, 18)],
  melee: [P(-15, 45, -18, 18), P(-30, 92, -20, 24), P(-35, 60, -16, 60)],
  sneak: [P(-20, 25, -32, 34, 14), P(-25, 30, -38, 26, 14)],
  hurt: [P(-120, 125, -24, 26)],
};

const ENEMY_POSES = {
  idle: [P(-10, 12, -14, 14)],
  walk: [P(-25, 30, 24, -16), P(-8, 12, 8, -2), P(15, -12, -14, 22), P(-5, 8, 4, -8)],
  shoot: [P(-25, 90, -18, 18), P(-25, 74, -18, 18)],
  punch: [P(-20, 50, -18, 18), P(-35, 92, -22, 24)],
  hurt: [P(-120, 125, -24, 26)],
};

function drawGun(g, hx, hy, armAngle, lineW) {
  // barrel follows the arm when aiming, sits perpendicular when lowered
  const aiming = armAngle > 55;
  const dir = aiming
    ? { x: Math.sin(armAngle * DEG), y: Math.cos(armAngle * DEG) }
    : { x: Math.cos(armAngle * DEG), y: -Math.sin(armAngle * DEG) };

  const bx = hx + dir.x * 9;
  const by = hy + dir.y * 9;

  g.lineStyle(lineW + 1, INK);
  g.beginPath();
  g.moveTo(hx, hy);
  g.lineTo(bx, by);
  // grip
  g.moveTo(hx, hy);
  g.lineTo(hx - dir.y * 4, hy + dir.x * 4);
  g.strokePath();
  // cylinder
  g.fillStyle(INK);
  g.fillCircle(hx + dir.x * 3, hy + dir.y * 3, 2.2);
}

function drawFigureFrame(g, spec, pose) {
  const crouch = pose.crouch || 0;
  const headCY = HEAD_CY + crouch;
  const neckY = headCY + HEAD_R;
  const bodyLen = BODY_LEN - crouch * 0.5;
  const hipY = neckY + bodyLen;
  const legLen = LEG_LEN - crouch * 0.4;

  const limb = (originX, originY, angle, len) => ({
    x: originX + Math.sin(angle * DEG) * len,
    y: originY + Math.cos(angle * DEG) * len,
  });

  const shoulderY = neckY + 5;
  const lHand = limb(CX, shoulderY, pose.lArm, ARM_LEN);
  const rHand = limb(CX, shoulderY, pose.rArm, ARM_LEN);
  const lFoot = limb(CX, hipY, pose.lLeg, legLen);
  const rFoot = limb(CX, hipY, pose.rLeg, legLen);

  const strokes = (lw, color) => {
    g.lineStyle(lw, color);
    g.beginPath();
    g.moveTo(CX, neckY);
    g.lineTo(CX, hipY);
    g.moveTo(CX, shoulderY);
    g.lineTo(lHand.x, lHand.y);
    g.moveTo(CX, shoulderY);
    g.lineTo(rHand.x, rHand.y);
    g.moveTo(CX, hipY);
    g.lineTo(lFoot.x, lFoot.y);
    g.moveTo(CX, hipY);
    g.lineTo(rFoot.x, rFoot.y);
    g.strokePath();
  };

  // ink outline pass then color pass
  strokes(spec.lineW + 2.5, INK);
  strokes(spec.lineW, spec.color);

  // open coat (Cuttlas)
  if (spec.coat) {
    g.lineStyle(spec.lineW + 2.5, INK);
    g.beginPath();
    g.moveTo(CX - 5, neckY + 4);
    g.lineTo(CX - 9, hipY + 5);
    g.moveTo(CX + 5, neckY + 4);
    g.lineTo(CX + 9, hipY + 5);
    g.strokePath();
    g.lineStyle(spec.lineW, spec.color);
    g.beginPath();
    g.moveTo(CX - 5, neckY + 4);
    g.lineTo(CX - 9, hipY + 5);
    g.moveTo(CX + 5, neckY + 4);
    g.lineTo(CX + 9, hipY + 5);
    g.strokePath();
    // belt
    g.lineStyle(2.5, INK);
    g.beginPath();
    g.moveTo(CX - 6, hipY - 2);
    g.lineTo(CX + 6, hipY - 2);
    g.strokePath();
  }

  // head: white fill, ink outline, dot eyes looking forward
  g.fillStyle(0xffffff);
  g.fillCircle(CX, headCY, HEAD_R);
  g.lineStyle(2.5, INK);
  g.strokeCircle(CX, headCY, HEAD_R);
  g.fillStyle(INK);
  g.fillCircle(CX + 2, headCY - 1, 1.6);
  g.fillCircle(CX + 6, headCY - 1, 1.6);

  // hat
  g.fillStyle(INK);
  const brimY = headCY - HEAD_R + 2;
  if (spec.hat === 'round') {
    g.fillRect(CX - 16, brimY - 2, 32, 4);
    g.fillRoundedRect(CX - 9, brimY - 13, 18, 12, 4);
  } else if (spec.hat === 'flat') {
    g.fillRect(CX - 17, brimY - 2, 34, 4);
    g.fillRect(CX - 9, brimY - 10, 18, 9);
  } else if (spec.hat === 'tall') {
    g.fillRect(CX - 16, brimY - 2, 32, 4);
    g.fillRoundedRect(CX - 8, brimY - 16, 16, 15, 3);
  } else if (spec.hat === 'low') {
    g.fillRect(CX - 18, brimY, 36, 4);
    g.fillRect(CX - 9, brimY - 7, 18, 8);
  }

  // star badge (sheriff)
  if (spec.star) {
    g.fillStyle(0xffd700);
    g.fillCircle(CX - 4, neckY + 10, 3);
  }

  // revolver in the right hand, always carried
  if (spec.gun) {
    drawGun(g, rHand.x, rHand.y, pose.rArm, spec.lineW);
  }
}

function generateFrames(scene, name, spec, poses) {
  for (const [anim, frames] of Object.entries(poses)) {
    frames.forEach((pose, i) => {
      const g = scene.make.graphics({ x: 0, y: 0, add: false });
      drawFigureFrame(g, spec, pose);
      g.generateTexture(`${name}-${anim}-${i}`, W, H);
      g.destroy();
    });
  }
}

function registerAnims(scene, name, poses, rates) {
  for (const [anim, frames] of Object.entries(poses)) {
    const key = `${name}-${anim}`;
    if (scene.anims.exists(key)) continue;
    scene.anims.create({
      key,
      frames: frames.map((_, i) => ({ key: `${name}-${anim}-${i}` })),
      frameRate: rates[anim] ?? 8,
      repeat: ['idle', 'run', 'walk', 'sneak'].includes(anim) ? -1 : 0,
    });
  }
}

export const FIGURE_SCALE = 0.5;

export function createFigures(scene) {
  generateFrames(scene, 'cuttlas', CHARACTERS.cuttlas, PLAYER_POSES);
  registerAnims(scene, 'cuttlas', PLAYER_POSES, {
    idle: 2, run: 12, sneak: 6, shoot: 12, melee: 14, jump: 1, fall: 1, hurt: 1,
  });

  for (const name of ['bandit', 'sheriff', 'lookout']) {
    const poses = { ...ENEMY_POSES };
    if (name === 'sheriff') delete poses.shoot;
    else delete poses.punch;
    generateFrames(scene, name, CHARACTERS[name], poses);
    registerAnims(scene, name, poses, { idle: 2, walk: 8, shoot: 10, punch: 12, hurt: 1 });
  }
}
