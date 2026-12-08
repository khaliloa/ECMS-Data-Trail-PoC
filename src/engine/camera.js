import { SoundFX } from '../audio/soundFX.js';

export const LOGICAL_W = 1000;
export const LOGICAL_H = 620;

export const camera = {
  x: LOGICAL_W / 2,
  y: LOGICAL_H / 2,
  zoom: 1,
  targetX: LOGICAL_W / 2,
  targetY: LOGICAL_H / 2,
  targetZoom: 1,
  onArrive: null,
  isTransitioning: false,

  focusOn(wx, wy, zoom = 1.9, onArrive = null) {
    // Clamp camera target so zoomed view stays nicely framed within office bounds
    const halfW = (LOGICAL_W / 2) / zoom;
    const halfH = (LOGICAL_H / 2) / zoom;
    this.targetX = Math.min(Math.max(wx, halfW), LOGICAL_W - halfW);
    this.targetY = Math.min(Math.max(wy, halfH), LOGICAL_H - halfH);
    this.targetZoom = zoom;
    this.onArrive = onArrive;
    this.isTransitioning = true;
    SoundFX.cameraZoom();
  },

  reset() {
    this.targetX = LOGICAL_W / 2;
    this.targetY = LOGICAL_H / 2;
    this.targetZoom = 1;
    this.onArrive = null;
    this.isTransitioning = false;
  },

  update(dt) {
    const ease = 1 - Math.exp(-8.5 * dt);
    this.x += (this.targetX - this.x) * ease;
    this.y += (this.targetY - this.y) * ease;
    this.zoom += (this.targetZoom - this.zoom) * ease;

    const doneZoom = Math.abs(this.targetZoom - this.zoom) < 0.025;
    const donePos = Math.hypot(this.targetX - this.x, this.targetY - this.y) < 3;

    if (doneZoom && donePos) {
      this.x = this.targetX;
      this.y = this.targetY;
      this.zoom = this.targetZoom;
      if (this.isTransitioning) {
        this.isTransitioning = false;
        const cb = this.onArrive;
        this.onArrive = null;
        if (cb) cb();
      }
    }
  },

  applyTransform(ctx) {
    ctx.translate(LOGICAL_W / 2, LOGICAL_H / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  },

  screenToWorld(sx, sy) {
    return {
      x: (sx - LOGICAL_W / 2) / this.zoom + this.x,
      y: (sy - LOGICAL_H / 2) / this.zoom + this.y
    };
  }
};
