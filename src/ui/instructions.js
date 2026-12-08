import { SoundFX } from '../audio/soundFX.js';
import { openModal, closeModal } from './closeups.js';

export function showVisualInstructions(onConfirm = null) {
  openModal({
    tag: 'QUICK CONTROLS',
    tagColor: '#20419A',
    tagBg: '#EBF0FA',
    title: 'How to Play ECMS: Data Trail',
    allowClose: !onConfirm,
    html: `
      <div class="instr-grid">
        <div class="instr-card">
          <svg width="52" height="60" viewBox="0 0 48 58" aria-hidden="true">
            <rect x="6" y="4" width="36" height="50" rx="18" fill="#FFFFFF" stroke="#20419A" stroke-width="3"/>
            <path d="M 8 22 L 40 22" stroke="#CBD5E1" stroke-width="2"/>
            <path d="M 24 4 L 24 22" stroke="#CBD5E1" stroke-width="2"/>
            <path d="M 8 22 Q 8 6 24 6 L 24 22 Z" fill="#00A19C"/>
          </svg>
          <h3>Click to Move & Zoom</h3>
          <p>Click anywhere on the office floor to walk, or click a glowing object to zoom into a 2.5D close-up.</p>
        </div>

        <div class="instr-card">
          <div class="key-cluster">
            <div class="key-row"><span class="big-key">W</span></div>
            <div class="key-row"><span class="big-key">A</span><span class="big-key">S</span><span class="big-key">D</span></div>
          </div>
          <h3>Optional Keys</h3>
          <p>You can also walk with <strong>WASD</strong> or <strong>Arrow Keys</strong> if you prefer.</p>
        </div>

        <div class="instr-card">
          <div style="margin: 14px 0 10px;">
            <span class="big-key" style="width: 118px;">SPACEBAR</span>
          </div>
          <h3>Continue</h3>
          <p>Press <strong>Space</strong> to continue dialogue or interact nearby.</p>
        </div>
      </div>

      <div class="demo-strip">
        <div class="demo-visual">
          <div class="demo-laptop-box">
            <span style="font-size: 1.5rem;">💻</span>
            <svg class="demo-cursor" width="24" height="24" viewBox="0 0 24 24">
              <polygon points="4,2 20,12 12,14 9,21" fill="#20419A" stroke="#FFFFFF" stroke-width="1.5"/>
            </svg>
          </div>
          <div>
            <div style="font-weight: 800; color: var(--dark-blue); font-size: 0.98rem;">Follow the Yellow Beacons & Notifications</div>
            <div style="font-size: 0.85rem; color: var(--slate);">No typing or quizzes — inspect workplace items and make responsible choices!</div>
          </div>
        </div>
        <button id="btn-begin-workday" class="btn-primary" style="padding: 13px 28px; font-size: 1rem;">
          ${onConfirm ? 'BEGIN WORKDAY ▶' : 'GOT IT!'}
        </button>
      </div>
    `
  });

  document.getElementById('btn-begin-workday').addEventListener('click', () => {
    SoundFX.click();
    closeModal();
    if (onConfirm) onConfirm();
  });
}
