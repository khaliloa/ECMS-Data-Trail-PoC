import { SoundFX } from '../audio/soundFX.js';
import { camera } from '../engine/camera.js';
import { state } from '../state/gameState.js';

const backdrop = () => document.getElementById('modal-backdrop');
const modalTitle = () => document.getElementById('modal-title');
const modalTag = () => document.getElementById('modal-tag');
const modalBody = () => document.getElementById('modal-body');
const closeBtn = () => document.getElementById('modal-close');

export function openModal({ tag = 'WORKPLACE', tagColor = '#00A19C', tagBg = '#E6F7F6', title, html, allowClose = true, sceneTheme = null }) {
  state.modalOpen = true;
  modalTag().textContent = tag;
  modalTag().style.color = tagColor;
  modalTag().style.background = tagBg;
  modalTitle().textContent = title;
  closeBtn().classList.toggle('hidden', !allowClose);

  if (sceneTheme) {
    modalBody().innerHTML = `
      <div class="scene-25d scene-${sceneTheme}" id="scene-25d-stage">
        <div class="scene-25d-bg" id="scene-25d-bg"></div>
        <div class="scene-25d-foreground">
          ${html}
        </div>
      </div>
    `;
    attachParallax();
  } else {
    modalBody().innerHTML = html;
  }

  backdrop().classList.remove('hidden');
}

export function closeModal() {
  state.modalOpen = false;
  backdrop().classList.add('hidden');
  modalBody().innerHTML = '';
  camera.reset();
}

function attachParallax() {
  const stage = document.getElementById('scene-25d-stage');
  const bg = document.getElementById('scene-25d-bg');
  if (!stage || !bg) return;

  stage.addEventListener('mousemove', (e) => {
    const rect = stage.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    bg.style.transform = `translate3d(${-nx}px, ${-ny}px, 0) scale(1.04)`;
  });
}

export function initModalCloseHandler() {
  closeBtn().addEventListener('click', () => {
    SoundFX.click();
    closeModal();
  });
}
