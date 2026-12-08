import './styles/main.css';
import { SoundFX } from './audio/soundFX.js';
import { MISSIONS } from './data/missions.js';
import { camera, LOGICAL_H, LOGICAL_W } from './engine/camera.js';
import { canStandAt, drawOfficeMap, getSceneObjects } from './engine/officeMap.js';
import { state } from './state/gameState.js';
import { startRun } from './state/scoring.js';
import { initModalCloseHandler } from './ui/closeups.js';
import { renderHUD, setObjectiveText, updateTimerHUD } from './ui/hud.js';
import { showVisualInstructions } from './ui/instructions.js';
import { renderCastRow, restartGame, startMission, zoomAndTriggerObject } from './ui/missionsUI.js';

const canvas = document.getElementById('office-canvas');
const canvasStage = document.getElementById('canvas-stage');
const canvasFrame = document.getElementById('canvas-frame');

function fitCanvasToViewport() {
  if (!canvasStage || !canvasFrame) return;
  const availW = Math.max(320, canvasStage.clientWidth - 20);
  const availH = Math.max(220, canvasStage.clientHeight - 16);
  const aspect = LOGICAL_W / LOGICAL_H;

  let frameW = availW;
  let frameH = frameW / aspect;
  if (frameH > availH) {
    frameH = availH;
    frameW = frameH * aspect;
  }

  canvasFrame.style.width = `${Math.floor(frameW)}px`;
  canvasFrame.style.height = `${Math.floor(frameH)}px`;
}

if (typeof ResizeObserver !== 'undefined' && canvasStage) {
  const ro = new ResizeObserver(() => fitCanvasToViewport());
  ro.observe(canvasStage);
}
window.addEventListener('resize', fitCanvasToViewport);

function getWorldCoords(evt) {
  const rect = canvas.getBoundingClientRect();
  const sx = ((evt.clientX - rect.left) / rect.width) * LOGICAL_W;
  const sy = ((evt.clientY - rect.top) / rect.height) * LOGICAL_H;
  return camera.screenToWorld(sx, sy);
}

canvas.addEventListener('mousemove', (e) => {
  if (state.modalOpen || camera.isTransitioning) return;
  const pt = getWorldCoords(e);
  const hit = getSceneObjects().find((o) => Math.hypot(pt.x - o.x, pt.y - o.y) <= o.r);
  state.hoveredObjectId = hit ? hit.id : null;
  canvas.style.cursor = hit ? 'pointer' : 'default';
});

canvas.addEventListener('click', (e) => {
  if (state.modalOpen || camera.isTransitioning) return;
  const pt = getWorldCoords(e);
  const hit = getSceneObjects().find((o) => Math.hypot(pt.x - o.x, pt.y - o.y) <= o.r);
  SoundFX.click();

  if (hit) {
    const dist = Math.hypot(state.player.x - hit.interactX, state.player.y - hit.interactY);
    if (dist < 42) {
      zoomAndTriggerObject(hit.id);
    } else {
      state.player.targetX = hit.interactX;
      state.player.targetY = hit.interactY;
      state.player.pendingInteract = hit.id;
    }
  } else if (canStandAt(pt.x, pt.y)) {
    state.player.targetX = pt.x;
    state.player.targetY = pt.y;
    state.player.pendingInteract = null;
  }
});

window.addEventListener('keydown', (e) => {
  state.keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    if (!document.getElementById('game-screen').classList.contains('hidden')) {
      e.preventDefault();
    }
  }
  if (e.code === 'Space' || e.code === 'KeyE') {
    if (state.modalOpen) {
      const advanceBtn = document.getElementById('btn-dialogue-next');
      if (advanceBtn) advanceBtn.click();
      return;
    }
    if (!document.getElementById('game-screen').classList.contains('hidden') && !camera.isTransitioning) {
      const near = getSceneObjects().find((o) => Math.hypot(state.player.x - o.interactX, state.player.y - o.interactY) < 78);
      if (near) zoomAndTriggerObject(near.id);
    }
  }
});

window.addEventListener('keyup', (e) => {
  state.keys[e.code] = false;
});

function updatePlayer(dt) {
  if (state.modalOpen || camera.isTransitioning) return;
  const speed = 230;
  let dx = 0;
  let dy = 0;

  if (state.keys['ArrowUp'] || state.keys['KeyW']) dy -= 1;
  if (state.keys['ArrowDown'] || state.keys['KeyS']) dy += 1;
  if (state.keys['ArrowLeft'] || state.keys['KeyA']) dx -= 1;
  if (state.keys['ArrowRight'] || state.keys['KeyD']) dx += 1;

  if (dx !== 0 || dy !== 0) {
    state.player.targetX = null;
    state.player.targetY = null;
    state.player.pendingInteract = null;
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
  } else if (state.player.targetX !== null) {
    const tx = state.player.targetX - state.player.x;
    const ty = state.player.targetY - state.player.y;
    const dist = Math.hypot(tx, ty);
    if (dist < 10) {
      state.player.targetX = null;
      state.player.targetY = null;
      const pending = state.player.pendingInteract;
      state.player.pendingInteract = null;
      if (pending) zoomAndTriggerObject(pending);
    } else {
      dx = tx / dist;
      dy = ty / dist;
    }
  }

  if (dx !== 0 || dy !== 0) {
    state.player.walkFrame += dt;
    const nextX = state.player.x + dx * speed * dt;
    const nextY = state.player.y + dy * speed * dt;
    if (canStandAt(nextX, state.player.y)) state.player.x = nextX;
    if (canStandAt(state.player.x, nextY)) state.player.y = nextY;
  } else {
    state.player.walkFrame = 0;
  }
}

let lastTs = 0;
function gameLoop(ts) {
  const dt = Math.min((ts - lastTs) / 1000 || 0.016, 0.05);
  lastTs = ts;
  if (!document.getElementById('game-screen').classList.contains('hidden')) {
    updateTimerHUD();
    camera.update(dt);
    updatePlayer(dt);
    drawOfficeMap(canvas, dt);
  }
  requestAnimationFrame(gameLoop);
}

// Bootstrap
renderCastRow('start-cast-row', 'happy');
initModalCloseHandler();

document.getElementById('btn-start-game').addEventListener('click', () => {
  SoundFX.click();
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  fitCanvasToViewport();
  renderHUD();
  setObjectiveText(MISSIONS[0].initialObjective);
  showVisualInstructions(() => {
    startRun();
    startMission(0);
  });
});

document.getElementById('btn-restart-game').addEventListener('click', () => {
  SoundFX.click();
  restartGame();
  fitCanvasToViewport();
});

document.getElementById('btn-help').addEventListener('click', () => {
  SoundFX.click();
  showVisualInstructions(null);
});

document.getElementById('btn-sound').addEventListener('click', (e) => {
  const muted = SoundFX.toggleMute();
  e.currentTarget.textContent = muted ? '🔇' : '🔊';
});

requestAnimationFrame(gameLoop);
