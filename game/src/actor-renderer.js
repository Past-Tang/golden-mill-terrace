import { CROPS, PALETTE, TILE } from './farm-config.js';
import { drawProduceBadgeIcon } from './crop-sprites.js';

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function rrect(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function drawAimReticle(ctx, state, aimedPlots, time) {
  if (!aimedPlots || aimedPlots.length === 0 || state.almanacOpen || state.ledgerOpen) return;

  const pulse = 0.65 + 0.35 * Math.sin(time * 6.0);
  const tool = state.farmer.tool;
  const fillTint =
    tool === 'water'
      ? `rgba(116, 224, 248, ${0.14 + pulse * 0.08})`
      : tool === 'scythe'
        ? `rgba(255, 224, 102, ${0.14 + pulse * 0.09})`
        : `rgba(255, 244, 184, ${0.12 + pulse * 0.08})`;
  const strokeCol = tool === 'water' ? '#7CE4FA' : '#FFE37A';

  ctx.save();
  for (const p of aimedPlots) {
    const x = p.x + 2;
    const y = p.y + 2;
    const s = TILE - 4;
    const c = 11;

    rrect(ctx, x, y, s, s, 6, fillTint);
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y + c); ctx.lineTo(x, y); ctx.lineTo(x + c, y);
    ctx.moveTo(x + s - c, y); ctx.lineTo(x + s, y); ctx.lineTo(x + s, y + c);
    ctx.moveTo(x + s, y + s - c); ctx.lineTo(x + s, y + s); ctx.lineTo(x + s - c, y + s);
    ctx.moveTo(x + c, y + s); ctx.lineTo(x, y + s); ctx.lineTo(x, y + s - c);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFarmer(ctx, state, time) {
  const f = state.farmer;
  const moving = Math.hypot(f.vx, f.vy) > 6;
  const bob = moving ? Math.abs(Math.sin(f.walkPhase)) * 3.2 : Math.sin(time * 2.5) * 0.7;
  const stride = moving ? Math.sin(f.walkPhase) * 5.5 : 0;
  const facingLeft = f.facingX < -0.15;

  ctx.save();
  ctx.translate(f.x, f.y);
  ellipse(ctx, 0, 4, 15, 6.5, 'rgba(38, 46, 20, 0.34)');

  ellipse(ctx, -5 + stride * 0.5, 1 - Math.max(0, stride * 0.35), 4.6, 3.2, '#57351B');
  ellipse(ctx, 5 - stride * 0.5, 1 - Math.max(0, -stride * 0.35), 4.6, 3.2, '#57351B');

  ctx.translate(0, -bob);
  rrect(ctx, -9, -14, 18, 13, 4, '#5D6E45');
  rrect(ctx, -11, -29, 22, 19, 6, '#FAF0D9');
  rrect(ctx, -8, -23, 16, 17, 4, PALETTE.terracotta);
  ctx.fillStyle = '#F2C14B';
  ctx.fillRect(-5, -24, 3, 3);
  ctx.fillRect(2, -24, 3, 3);

  circle(ctx, 0, -35, 9.5, '#F4C59B');
  circle(ctx, facingLeft ? 4 : -4, -36, 5.2, '#6A4024');

  const ex = f.facingX * 2.5;
  const ey = Math.max(-1.5, Math.min(2, f.facingY * 2));
  if (f.facingY > -0.65) {
    circle(ctx, -3 + ex, -34.5 + ey, 1.5, '#332014');
    circle(ctx, 3 + ex, -34.5 + ey, 1.5, '#332014');
    circle(ctx, -5 + ex, -32 + ey, 2, 'rgba(226, 118, 98, 0.45)');
    circle(ctx, 5 + ex, -32 + ey, 2, 'rgba(226, 118, 98, 0.45)');
  }

  // Golden straw sun-hat with terracotta ribbon
  ellipse(ctx, 0, -41.5, 17.5, 6.2, '#C9963A');
  ellipse(ctx, 0, -42.5, 17, 5.8, '#F4CF74');
  ctx.fillStyle = '#EBC262';
  ctx.beginPath(); ctx.arc(0, -43.5, 10, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = PALETTE.terracotta;
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -43.5, 9.6, Math.PI + 0.15, -0.15); ctx.stroke();

  drawHeldTool(ctx, state, f);
  ctx.restore();
}

function drawHeldTool(ctx, state, f) {
  const isSwinging = f.swingTimer > 0;
  const toolId = isSwinging ? f.swingTool : f.tool;
  const aimAngle = isSwinging ? f.swingAngle : Math.atan2(f.facingY, f.facingX);
  const progress = isSwinging ? 1 - f.swingTimer / f.swingDuration : 0;

  ctx.save();
  ctx.translate(0, -18);

  if (isSwinging) {
    ctx.save();
    ctx.rotate(aimAngle);
    if (toolId === 'scythe') {
      const upgraded = state.upgrades.gilded_scythe;
      ctx.strokeStyle = upgraded ? 'rgba(255, 224, 96, 0.88)' : 'rgba(255, 248, 214, 0.8)';
      ctx.lineWidth = upgraded ? 11 : 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, upgraded ? 44 : 33, -1.2 + progress * 0.4, -1.1 + progress * 2.3);
      ctx.stroke();
    } else if (toolId === 'hoe') {
      ctx.strokeStyle = 'rgba(255, 232, 180, 0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(4, 0, 26, -0.8, -0.6 + progress * 1.6);
      ctx.stroke();
    } else if (toolId === 'water') {
      const upgraded = state.upgrades.copper_can;
      const count = upgraded ? 12 : 7;
      const reach = upgraded ? 78 : 42;
      for (let i = 0; i < count; i++) {
        const t = ((i / count) + progress * 0.8) % 1;
        const dx = 18 + t * reach;
        const dy = Math.sin(t * Math.PI) * -10 + t * t * 14 + ((i % 3) - 1) * (upgraded ? 5 : 3);
        ellipse(ctx, dx, dy, 3.4, 2, i % 2 === 0 ? '#74E3FC' : '#D6F8FF', 0.3);
      }
    }
    ctx.restore();
  }

  const swingOffset = isSwinging
    ? toolId === 'water'
      ? Math.sin(progress * Math.PI) * 0.42
      : -1.1 + progress * 2.25
    : 0.25;

  ctx.rotate(aimAngle + swingOffset);
  ctx.translate(12, 0);

  if (toolId === 'hoe') {
    ctx.fillStyle = '#7A4A24'; ctx.fillRect(-4, -2, 24, 4);
    ctx.fillStyle = '#9EAAB2';
    ctx.beginPath(); ctx.moveTo(18, -2); ctx.lineTo(24, -2); ctx.lineTo(25, 11); ctx.lineTo(17, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#DCE6EB'; ctx.fillRect(19, 8, 5, 2.5);
  } else if (toolId === 'water') {
    const copper = state.upgrades.copper_can;
    ctx.strokeStyle = copper ? '#D97B3A' : '#5E98AD'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(10, -2); ctx.lineTo(21, -8); ctx.stroke();
    ellipse(ctx, 22, -9, 3, 4.5, copper ? '#FFD27A' : '#A9DCEB', 0.4);
    rrect(ctx, -2, -7, 15, 13, 3, copper ? '#C8662B' : '#4C869C');
    ctx.fillStyle = copper ? '#F2A35C' : '#7DBBD0'; ctx.fillRect(0, -5, 11, 4);
  } else if (toolId === 'scythe') {
    const gilded = state.upgrades.gilded_scythe;
    ctx.fillStyle = '#7A4A24'; ctx.fillRect(-4, -2, 26, 4);
    ctx.fillStyle = gilded ? '#F7C948' : '#C2CED4';
    ctx.beginPath();
    ctx.moveTo(20, -2); ctx.quadraticCurveTo(30, 8, 12, 18); ctx.quadraticCurveTo(22, 8, 16, 1);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = gilded ? '#FFF4B2' : '#FFFFFF'; ctx.lineWidth = 1.2; ctx.stroke();
  } else if (toolId === 'seed') {
    const crop = CROPS[f.selectedSeed];
    rrect(ctx, -1, -7, 13, 14, 4, '#D9B37C');
    ctx.strokeStyle = '#7A4F2B'; ctx.lineWidth = 1.5; ctx.stroke();
    circle(ctx, 5.5, 0, 4, crop ? crop.color : '#E7B634');
  }
  ctx.restore();
}

export function drawAnimal(ctx, animal, time) {
  const walking = Math.hypot(animal.vx, animal.vy) > 1.5;
  const bob = walking ? Math.abs(Math.sin(animal.walkPhase)) * 2.8 : 0;
  const peck = !walking && animal.peckTimer > 0 ? Math.sin(time * 12) * 3.5 : 0;

  ctx.save();
  ctx.translate(animal.x, animal.y);
  ellipse(ctx, 0, 4, animal.type === 'sheep' ? 17 : 11, animal.type === 'sheep' ? 6.5 : 4.5, 'rgba(42, 54, 22, 0.3)');

  ctx.save();
  ctx.translate(0, -bob);
  ctx.scale(animal.facing, 1);

  if (animal.type === 'hen') {
    ctx.strokeStyle = '#DF9B35'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-3, 4); ctx.moveTo(3, 0); ctx.lineTo(3, 4); ctx.stroke();
    ellipse(ctx, 0, -7, 11, 8.5, '#B86234');
    ctx.fillStyle = '#8F4620';
    ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-15, -16); ctx.lineTo(-12, -6); ctx.closePath(); ctx.fill();
    ellipse(ctx, -1, -7, 6.5, 4.5, '#F2D8B2', -0.2);
    circle(ctx, -2, -7, 1.2, '#B86234');
    circle(ctx, 2, -6, 1.2, '#B86234');

    ctx.save();
    ctx.translate(8, -13 + Math.max(0, peck));
    circle(ctx, 0, 0, 5.5, '#CC733F');
    circle(ctx, -1, -6, 2.3, '#E0352B');
    circle(ctx, 2, -5.5, 2.1, '#E0352B');
    ctx.fillStyle = '#F5B832';
    ctx.beginPath(); ctx.moveTo(5, -1); ctx.lineTo(10, 1); ctx.lineTo(5, 3); ctx.closePath(); ctx.fill();
    circle(ctx, 2, -1.2, 1.2, '#24140B');
    ctx.restore();
  } else {
    ctx.fillStyle = '#533B2A';
    for (const lx of [-10, -3, 4, 9]) ctx.fillRect(lx, -4, 4, 8);

    if (animal.ready) {
      const puffs = [[-11, -12, 9], [-3, -15, 10.5], [6, -14, 10], [10, -9, 8.5], [-7, -7, 8.5], [2, -7, 9]];
      for (const [px, py, pr] of puffs) circle(ctx, px, py + 1.5, pr, '#E2C579');
      for (const [px, py, pr] of puffs) circle(ctx, px, py, pr * 0.92, '#FFF7DF');
    } else {
      ellipse(ctx, 0, -11, 14, 9.5, '#F4DFCA');
    }
    ellipse(ctx, 15, -14, 7, 5.8, '#6D4B34', 0.15);
    ellipse(ctx, 11, -13, 3.2, 5.2, '#583A27', 0.5);
    circle(ctx, 13, -19, 4.2, '#FFF7DF');
    circle(ctx, 17.5, -15, 1.3, '#24140B');
  }
  ctx.restore();

  if (animal.ready) {
    const by = (animal.type === 'sheep' ? -44 : -38) + Math.sin(time * 4 + animal.id) * 3;
    circle(ctx, 0, by + 2, 15, 'rgba(72, 46, 20, 0.3)');
    circle(ctx, 0, by, 14.5, '#FFF5D8');
    ctx.fillStyle = '#FFF5D8';
    ctx.beginPath(); ctx.moveTo(-4, by + 12); ctx.lineTo(0, by + 18); ctx.lineTo(4, by + 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#B87E2A'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, by, 14.5, 0, Math.PI * 2); ctx.stroke();
    drawProduceBadgeIcon(ctx, animal.type === 'hen' ? 'egg' : 'wool', 0, by, 9);
  }
  ctx.restore();
}

export function drawParticlesAndPopups(ctx, state) {
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    if (p.kind === 'coin') {
      circle(ctx, p.x, p.y + 1, p.size, '#B87E14');
      circle(ctx, p.x, p.y, p.size * 0.85, '#FFE05C');
    } else if (p.kind === 'heart') {
      ctx.fillStyle = '#FF7E75';
      ctx.beginPath();
      ctx.arc(p.x - 2.2, p.y, 2.8, 0, Math.PI * 2);
      ctx.arc(p.x + 2.2, p.y, 2.8, 0, Math.PI * 2);
      ctx.lineTo(p.x, p.y + 5.5); ctx.closePath(); ctx.fill();
    } else {
      circle(ctx, p.x, p.y, p.size, p.color);
    }
    ctx.restore();
  }

  ctx.save();
  ctx.textAlign = 'center';
  for (const pop of state.popups) {
    ctx.globalAlpha = Math.max(0, Math.min(1, (pop.life / pop.maxLife) * 1.4));
    ctx.font = `800 ${pop.size}px system-ui, sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(46, 26, 12, 0.88)';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.restore();
}
