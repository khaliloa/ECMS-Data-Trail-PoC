import { CHARACTER_ASSETS } from '../art/characters.js';
import { MISSIONS } from '../data/missions.js';
import { state } from '../state/gameState.js';
import { camera, LOGICAL_W, LOGICAL_H } from './camera.js';

const COLLIDERS = [
  { x: 45, y: 55, w: 228, h: 74 },   // Top-left colleague desks
  { x: 325, y: 38, w: 260, h: 174 }, // Meeting room
  { x: 294, y: 470, w: 152, h: 94 }, // Shared / messy workstation (bottom-center)
  { x: 458, y: 444, w: 162, h: 138 }, // Records & print hub (beside shared workstation)
  { x: 68, y: 472, w: 192, h: 88 },  // Player workstation
  { x: 688, y: 420, w: 128, h: 96 }, // Pantry lunch table
  { x: 874, y: 388, w: 94, h: 178 }  // Pantry counter & fridge
];

export function getSceneObjects() {
  const mId = MISSIONS[state.currentMissionIndex]?.id || 1;
  const sub = state.missionSubState;

  return [
    {
      id: 'player_laptop',
      label: 'Your Laptop',
      x: 158, y: 500, r: 46,
      interactX: 162, interactY: 434,
      zoomPoint: { x: 162, y: 495 },
      isObjective: (mId === 1) || (mId === 2 && sub.talkedAtLunch) || (mId === 3)
    },
    {
      id: 'pantry_table',
      label: 'Pantry Lunch Table',
      x: 752, y: 465, r: 62,
      interactX: 658, interactY: 470,
      zoomPoint: { x: 752, y: 455 },
      isObjective: (mId === 2 && !sub.talkedAtLunch)
    },
    {
      id: 'meeting_room',
      label: 'Meeting Room (Mei)',
      x: 454, y: 144, r: 66,
      interactX: 454, interactY: 238,
      zoomPoint: { x: 454, y: 132 },
      isObjective: (mId === 4)
    },
    {
      id: 'messy_desk',
      label: mId === 5 ? 'Cluttered Workstation' : 'Shared Workstation',
      x: 370, y: 516, r: 54,
      interactX: 370, interactY: 422,
      zoomPoint: { x: 370, y: 512 },
      isObjective: (mId === 5)
    },
    {
      id: 'storage_hub',
      label: 'Records & Shredder Hub',
      x: 539, y: 513, r: 58,
      interactX: 539, interactY: 416,
      zoomPoint: { x: 539, y: 510 },
      isObjective: false
    },
    {
      id: 'raju_desk',
      label: "Colleague Desks",
      x: 158, y: 92, r: 54,
      interactX: 158, interactY: 164,
      zoomPoint: { x: 158, y: 90 },
      isObjective: false
    }
  ];
}

function getMissionNPCs() {
  const mId = MISSIONS[state.currentMissionIndex]?.id || 1;
  if (mId === 2) {
    return [
      { id: 'mei', x: 710, y: 446, label: 'Mei', seated: true },
      { id: 'sam', x: 794, y: 446, label: 'Sam', seated: true },
      { id: 'raju', x: 120, y: 58, label: 'Raju', seated: true }
    ];
  }
  if (mId === 4) {
    return [
      { id: 'mei', x: 454, y: 108, label: 'Mei', seated: true },
      { id: 'raju', x: 120, y: 58, label: 'Raju', seated: true }
    ];
  }
  if (mId === 5) {
    return [
      { id: 'raju', x: 120, y: 58, label: 'Raju', seated: true },
      { id: 'mei', x: 215, y: 58, label: 'Mei', seated: true },
      { id: 'sam', x: 752, y: 442, label: 'Sam', seated: true }
    ];
  }
  return [
    { id: 'raju', x: 120, y: 58, label: 'Raju', seated: true },
    { id: 'mei', x: 215, y: 58, label: 'Mei', seated: true }
  ];
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
}

function drawChair(ctx, x, y, color = '#475569') {
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  roundRect(ctx, x - 12, y - 10, 24, 16, 6);
  ctx.fillStyle = color;
  ctx.fill();
  roundRect(ctx, x - 10, y - 14, 20, 7, 4);
  ctx.fillStyle = '#334155';
  ctx.fill();
  ctx.restore();
}

export function canStandAt(nx, ny) {
  if (nx < 30 || nx > 970 || ny < 45 || ny > 588) return false;
  for (const box of COLLIDERS) {
    if (nx > box.x - 16 && nx < box.x + box.w + 16 && ny > box.y - 12 && ny < box.y + box.h + 14) {
      return false;
    }
  }
  return true;
}

export function drawOfficeMap(canvas, dt) {
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = LOGICAL_W * dpr;
  const targetH = LOGICAL_H * dpr;
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  state.animTime += dt;
  const mId = MISSIONS[state.currentMissionIndex]?.id || 1;
  const objs = getSceneObjects();

  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

  camera.applyTransform(ctx);

  // 1. Warm light office floor & subtle carpet texture
  ctx.fillStyle = '#F5F8FC';
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  ctx.strokeStyle = '#E8EFF6';
  ctx.lineWidth = 1;
  for (let gx = 40; gx < LOGICAL_W; gx += 40) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, LOGICAL_H); ctx.stroke();
  }
  for (let gy = 40; gy < LOGICAL_H; gy += 40) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(LOGICAL_W, gy); ctx.stroke();
  }

  // Soft sunlit diagonal rays from top-left windows
  const rayGrad = ctx.createLinearGradient(0, 0, 520, 420);
  rayGrad.addColorStop(0, 'rgba(255, 250, 224, 0.36)');
  rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = rayGrad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(360, 0);
  ctx.lineTo(620, 460);
  ctx.lineTo(0, 320);
  ctx.closePath();
  ctx.fill();

  // Outer perimeter walls with 2.5D bevel
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, LOGICAL_W - 10, LOGICAL_H - 10);

  // 2. Pantry / Lunch Zone (warm oak floor)
  roundRect(ctx, 635, 358, 345, 242, 20);
  ctx.fillStyle = '#FCF3E3';
  ctx.fill();
  ctx.strokeStyle = '#E8D5B7';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(205, 168, 114, 0.32)';
  ctx.lineWidth = 1.2;
  for (let py = 388; py < 596; py += 24) {
    ctx.beginPath(); ctx.moveTo(646, py); ctx.lineTo(970, py); ctx.stroke();
  }
  ctx.fillStyle = '#B45309';
  ctx.font = '800 12px Segoe UI, sans-serif';
  ctx.fillText('PANTRY & LUNCH AREA', 656, 382);

  // 3. Glass Meeting Room (top-center)
  roundRect(ctx, 320, 28, 268, 188, 18);
  ctx.fillStyle = '#EDF5FB';
  ctx.fill();
  ctx.strokeStyle = '#7DD3FC';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  // Door opening
  ctx.fillStyle = '#F5F8FC';
  ctx.fillRect(422, 212, 64, 10);

  // Presentation Screen with subtle animated chart
  roundRect(ctx, 392, 31, 124, 16, 4);
  ctx.fillStyle = '#1E293B';
  ctx.fill();
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(398, 34, 24, 9);
  ctx.fillStyle = '#BFD730';
  ctx.fillRect(426, 34, 32, 9);
  ctx.fillStyle = '#FDB924';
  ctx.fillRect(462, 34, 46, 9);

  ctx.fillStyle = '#20419A';
  ctx.font = '800 12px Segoe UI, sans-serif';
  ctx.fillText('MEETING ROOM', 336, 56);

  // Meeting room chairs + table shadow + 2.5D table
  drawChair(ctx, 412, 86, '#20419A');
  drawChair(ctx, 494, 86, '#20419A');
  drawChair(ctx, 412, 178, '#20419A');
  drawChair(ctx, 494, 178, '#20419A');

  roundRect(ctx, 374, 96, 158, 78, 22);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
  ctx.fill();
  roundRect(ctx, 374, 90, 158, 76, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Presentation laptop on meeting table
  roundRect(ctx, 434, 112, 38, 22, 4);
  ctx.fillStyle = '#334155';
  ctx.fill();
  ctx.fillStyle = '#99F6E4';
  ctx.fillRect(438, 115, 30, 14);

  // 4. Colleague Workstations (top-left)
  ctx.fillStyle = '#64748B';
  ctx.font = '800 12px Segoe UI, sans-serif';
  ctx.fillText('COLLEAGUE DESKS', 48, 38);
  drawChair(ctx, 120, 58, '#00A19C');
  drawChair(ctx, 215, 58, '#763F98');

  roundRect(ctx, 46, 62, 228, 68, 14);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
  ctx.fill();
  roundRect(ctx, 46, 56, 228, 68, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Dual monitors + privacy filter sheen
  [96, 188].forEach((mx) => {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(mx, 66, 48, 26);
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(mx + 4, 70, 40, 18);
    // Privacy filter dark subtle stripe
    ctx.fillStyle = 'rgba(30, 41, 59, 0.25)';
    ctx.fillRect(mx + 4, 70, 10, 18);
  });

  // 5. Records & Print Hub (bottom-center right, beside Shared Workstation)
  roundRect(ctx, 458, 444, 162, 138, 16);
  ctx.fillStyle = '#EFF4F9';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#475569';
  ctx.font = '800 10.5px Segoe UI, sans-serif';
  ctx.fillText('RECORDS & PRINT', 474, 461);

  // Locked ECMS Filing Cabinet with visible coloured folders
  roundRect(ctx, 468, 471, 70, 50, 7);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fill();
  roundRect(ctx, 468, 468, 70, 48, 7);
  ctx.fillStyle = '#20419A';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(477, 478, 52, 8);
  ctx.fillStyle = '#FDB924';
  ctx.fillRect(480, 479.5, 14, 5);
  ctx.fillStyle = '#00A19C';
  ctx.fillRect(497, 479.5, 14, 5);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(477, 498, 52, 7);
  ctx.fillStyle = '#FDB924';
  ctx.beginPath(); ctx.arc(503, 492, 3.5, 0, Math.PI * 2); ctx.fill();

  // Office Printer with visible stack of printed sheets + status LED
  roundRect(ctx, 546, 471, 64, 50, 8);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
  ctx.fill();
  roundRect(ctx, 546, 468, 64, 48, 8);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#94A3B8';
  ctx.stroke();
  ctx.fillStyle = '#334155';
  ctx.fillRect(554, 481, 48, 18);
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = '#CBD5E1';
  ctx.fillRect(560, 462, 34, 11);
  ctx.strokeRect(560, 462, 34, 11);
  ctx.fillStyle = '#22C55E';
  ctx.beginPath(); ctx.arc(599, 475, 2.8, 0, Math.PI * 2); ctx.fill();

  // Shredder (Purple) & Recycling Bin (Teal)
  roundRect(ctx, 484, 528, 40, 44, 7);
  ctx.fillStyle = '#763F98';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(492, 535, 24, 4);

  roundRect(ctx, 544, 528, 40, 44, 7);
  ctx.fillStyle = '#00A19C';
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(552, 535, 24, 4);

  // 6. Shared / Messy Workstation (beside Amir's Workstation)
  drawChair(ctx, 370, 468, '#64748B');
  const isM5Active = mId === 5 && !state.completedMissions.includes(5);
  roundRect(ctx, 294, 478, 152, 88, 15);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
  ctx.fill();
  roundRect(ctx, 294, 472, 152, 88, 15);
  ctx.fillStyle = isM5Active ? '#FFFBEB' : '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = isM5Active ? '#F59E0B' : '#CBD5E1';
  ctx.lineWidth = isM5Active ? 3 : 2;
  ctx.stroke();

  // Monitor on shared desk
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(348, 482, 44, 22);
  ctx.fillStyle = '#99F6E4';
  ctx.fillRect(352, 485, 36, 15);

  if (isM5Active) {
    // Expressive cluttered desk: red confidential folder, yellow sticky notes, scattered papers!
    const messyProps = [
      { x: 304, y: 486, w: 24, h: 28, rot: -0.28, col: '#FECDD3', border: '#E11D48' },
      { x: 320, y: 520, w: 24, h: 26, rot: 0.22, col: '#FFFFFF', border: '#94A3B8' },
      { x: 404, y: 484, w: 24, h: 26, rot: 0.34, col: '#FEF08A', border: '#EAB308' },
      { x: 410, y: 520, w: 25, h: 26, rot: -0.18, col: '#E9D5FF', border: '#763F98' },
      { x: 356, y: 520, w: 26, h: 24, rot: 0.12, col: '#FFFFFF', border: '#94A3B8' },
      { x: 302, y: 524, w: 22, h: 24, rot: -0.35, col: '#CCFBF1', border: '#00A19C' },
      { x: 388, y: 508, w: 16, h: 16, rot: 0.18, col: '#FDE047', border: '#CA8A04' }
    ];
    messyProps.forEach(p => {
      ctx.save();
      ctx.translate(p.x + p.w / 2, p.y + p.h / 2);
      ctx.rotate(p.rot);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
      ctx.fillRect(-p.w / 2 + 2, -p.h / 2 + 2, p.w, p.h);
      ctx.fillStyle = p.col;
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 1.4;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
  }

  // 7. Player's Workstation (bottom-left)
  roundRect(ctx, 52, 444, 224, 134, 18);
  ctx.fillStyle = '#EBF5F8';
  ctx.fill();
  ctx.fillStyle = '#00A19C';
  ctx.font = '800 12px Segoe UI, sans-serif';
  ctx.fillText('YOUR WORKSTATION', 68, 466);

  drawChair(ctx, 162, 560, '#00A19C');
  roundRect(ctx, 70, 482, 188, 82, 14);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
  ctx.fill();
  roundRect(ctx, 70, 476, 188, 82, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#00A19C';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Player Laptop with notification glow in M1 / M3
  roundRect(ctx, 130, 490, 56, 36, 7);
  ctx.fillStyle = '#1E293B';
  ctx.fill();
  roundRect(ctx, 134, 494, 48, 26, 4);
  ctx.fillStyle = (mId === 1 || mId === 3) ? '#38BDF8' : '#7DD3FC';
  ctx.fill();
  if (mId === 1 || mId === 3) {
    // Notification badge on laptop screen
    ctx.fillStyle = mId === 1 ? '#763F98' : '#E11D48';
    ctx.beginPath(); ctx.arc(178, 496, 6.5, 0, Math.PI * 2); ctx.fill();
  }
  roundRect(ctx, 124, 526, 68, 12, 4);
  ctx.fillStyle = '#94A3B8';
  ctx.fill();
  // Coffee mug
  ctx.beginPath(); ctx.arc(218, 514, 9, 0, Math.PI * 2); ctx.fillStyle = '#FDB924'; ctx.fill();
  ctx.beginPath(); ctx.arc(218, 514, 5.5, 0, Math.PI * 2); ctx.fillStyle = '#78350F'; ctx.fill();

  // 8. Pantry Table & Counter
  drawChair(ctx, 710, 446, '#D97706');
  drawChair(ctx, 794, 446, '#D97706');
  ctx.beginPath();
  ctx.arc(752, 470, 45, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(752, 465, 45, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Lunch boxes on table
  roundRect(ctx, 728, 456, 18, 14, 4); ctx.fillStyle = '#BFD730'; ctx.fill();
  roundRect(ctx, 758, 458, 18, 14, 4); ctx.fillStyle = '#00A19C'; ctx.fill();

  // Pantry counter, Fridge & Coffee Maker
  roundRect(ctx, 882, 396, 76, 168, 12);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
  ctx.fill();
  roundRect(ctx, 882, 392, 76, 166, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

  roundRect(ctx, 894, 404, 52, 56, 6);
  ctx.fillStyle = '#E2E8F0';
  ctx.fill();
  roundRect(ctx, 898, 488, 44, 44, 6);
  ctx.fillStyle = '#334155';
  ctx.fill();

  const steamOffset = Math.sin(state.animTime * 3.2) * 3.5;
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(914, 483);
  ctx.quadraticCurveTo(914 + steamOffset, 473, 914, 464);
  ctx.stroke();

  // Decorative Plants (top-right quadrant kept clear for notifications)
  [{ x: 42, y: 300 }, { x: 42, y: 410 }, { x: 298, y: 185 }, { x: 650, y: 568 }].forEach(pt => {
    ctx.beginPath(); ctx.arc(pt.x, pt.y + 4, 19, 0, Math.PI * 2); ctx.fillStyle = 'rgba(15,23,42,0.1)'; ctx.fill();
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 18, 0, Math.PI * 2); ctx.fillStyle = '#D9F99D'; ctx.fill();
    ctx.beginPath(); ctx.arc(pt.x - 6, pt.y - 4, 10, 0, Math.PI * 2); ctx.fillStyle = '#84CC16'; ctx.fill();
    ctx.beginPath(); ctx.arc(pt.x + 7, pt.y + 2, 10, 0, Math.PI * 2); ctx.fillStyle = '#65A30D'; ctx.fill();
    ctx.beginPath(); ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2); ctx.fillStyle = '#FDB924'; ctx.fill();
  });

  // 9. NPCs & Player with idle breathing & walking animation
  getMissionNPCs().forEach(npc => drawCharacterToken(ctx, npc.id, npc.x, npc.y, npc.label, false));
  drawCharacterToken(ctx, 'amir', state.player.x, state.player.y, 'You (Amir)', true);

  // 10. Clean Objective Beacons (yellow/teal only on active mission targets)
  objs.forEach(obj => {
    const isHover = state.hoveredObjectId === obj.id;
    if (obj.isObjective) {
      const pulse = 1 + Math.sin(state.animTime * 4) * 0.14;
      ctx.save();
      ctx.beginPath();
      ctx.arc(obj.x, obj.y, obj.r * 0.7 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(253, 185, 36, 0.9)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      const bob = Math.sin(state.animTime * 4) * 5;
      drawPin(ctx, obj.x, obj.y - 38 + bob, '#FDB924', '!');
    }

    if (isHover || obj.isObjective) {
      ctx.font = '800 12px Segoe UI, sans-serif';
      const tw = ctx.measureText(obj.label).width + 20;
      const lx = Math.min(Math.max(obj.x - tw / 2, 10), 990 - tw);
      const ly = Math.max(obj.y + 30, 32);
      roundRect(ctx, lx, ly, tw, 25, 12);
      ctx.fillStyle = isHover ? '#20419A' : 'rgba(30, 41, 59, 0.88)';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(obj.label, lx + 10, ly + 17);
    }
  });

  // Walk destination indicator
  if (state.player.targetX !== null) {
    ctx.beginPath();
    ctx.arc(state.player.targetX, state.player.targetY, 10 + Math.sin(state.animTime * 8) * 3, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 161, 156, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  ctx.restore();
}

function drawPin(ctx, x, y, color, glyph) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 13.5, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#1E293B';
  ctx.font = '900 14px Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(glyph, x, y + 5);
  ctx.textAlign = 'left';
  ctx.restore();
}

function drawCharacterToken(ctx, charId, x, y, label, isPlayer) {
  const c = CHARACTER_ASSETS[charId];
  const isWalking = isPlayer && Math.abs(state.player.walkFrame) > 0;
  const bob = isWalking
    ? Math.sin(state.player.walkFrame * 14) * 3
    : Math.sin(state.animTime * 2.4 + x * 0.02) * 1.3;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y + 20, 18, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fill();

  if (isPlayer) {
    ctx.beginPath();
    ctx.ellipse(x, y + 20, 23, 9.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#00A19C';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Suit torso
  roundRect(ctx, x - 14, y - 4 + bob, 28, 22, 9);
  ctx.fillStyle = c.blazer;
  ctx.fill();

  ctx.fillStyle = c.shirt;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 4 + bob);
  ctx.lineTo(x + 6, y - 4 + bob);
  ctx.lineTo(x, y + 9 + bob);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.beginPath();
  ctx.arc(x, y - 16 + bob, 14, 0, Math.PI * 2);
  ctx.fillStyle = c.skin;
  ctx.fill();
  ctx.strokeStyle = 'rgba(15,23,42,0.12)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Hair
  ctx.beginPath();
  ctx.arc(x, y - 19 + bob, 14.5, Math.PI, Math.PI * 2);
  ctx.fillStyle = c.hair;
  ctx.fill();

  if (c.headband) {
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y - 17 + bob, 13, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  ctx.fillStyle = '#111827';
  ctx.fillRect(x - 5, y - 17 + bob, 2.8, 4.5);
  ctx.fillRect(x + 2.5, y - 17 + bob, 2.8, 4.5);

  if (c.glasses) {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x - 3.8, y - 15 + bob, 4.8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 3.8, y - 15 + bob, 4.8, 0, Math.PI * 2); ctx.stroke();
  }

  ctx.font = '800 11px Segoe UI, sans-serif';
  const nw = ctx.measureText(label).width + 12;
  roundRect(ctx, x - nw / 2, y - 44 + bob, nw, 18, 9);
  ctx.fillStyle = isPlayer ? '#20419A' : 'rgba(255,255,255,0.94)';
  ctx.fill();
  if (!isPlayer) {
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.fillStyle = isPlayer ? '#FFFFFF' : '#1E293B';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y - 31 + bob);
  ctx.textAlign = 'left';
  ctx.restore();
}
