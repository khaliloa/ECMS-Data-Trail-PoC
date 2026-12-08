import { SoundFX } from '../audio/soundFX.js';
import { MISSIONS } from '../data/missions.js';
import { state } from '../state/gameState.js';
import { getElapsedMs } from '../state/scoring.js';
import { openModal, closeModal } from './closeups.js';

let lastFormattedTimer = '';

export function updateTimerHUD() {
  const el = document.getElementById('hud-timer');
  if (!el) return;
  const totalSecs = Math.floor(getElapsedMs() / 1000);
  const mins = String(Math.floor(totalSecs / 60)).padStart(2, '0');
  const secs = String(totalSecs % 60).padStart(2, '0');
  const formatted = `⏱ ${mins}:${secs}`;
  if (formatted !== lastFormattedTimer) {
    lastFormattedTimer = formatted;
    el.textContent = formatted;
  }
}

export function setObjectiveText(text) {
  const el = document.getElementById('hud-objective-text');
  if (el) el.textContent = text;
}

export function renderHUD() {
  updateTimerHUD();
  const m = MISSIONS[state.currentMissionIndex];
  const doneCount = state.completedMissions.length;

  document.getElementById('hud-mission-num').textContent = `MISSION 0${m.id} / 05`;
  document.getElementById('hud-progress-text').textContent = `${doneCount} / 5 Completed`;
  document.getElementById('hud-mission-title').textContent = m.title;

  const navWrap = document.getElementById('hud-badges');
  navWrap.innerHTML = '';

  MISSIONS.forEach((mis, idx) => {
    const isCompleted = state.completedMissions.includes(mis.id);
    const isActive = idx === state.currentMissionIndex && !isCompleted;
    const isLocked = !isCompleted && !isActive;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `nav-step ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''} ${isLocked ? 'locked' : ''}`;

    if (isCompleted) {
      btn.style.setProperty('--badge-col', mis.badgeColor);
      btn.innerHTML = `<span class="step-num">${mis.badgeIcon}</span><span class="step-label">M${mis.id} ✓</span>`;
      btn.title = `${mis.badgeName} (Completed) — Click to review`;
      btn.addEventListener('click', () => showBadgeReview(mis));
    } else if (isActive) {
      btn.innerHTML = `<span class="step-num">0${mis.id}</span><span class="step-label">Active</span>`;
      btn.title = `Current Mission 0${mis.id}: ${mis.title}`;
      btn.disabled = true;
    } else {
      btn.innerHTML = `<span class="step-num">🔒</span><span class="step-label">M${mis.id}</span>`;
      btn.title = `Mission 0${mis.id} (Complete previous missions to unlock)`;
      btn.disabled = true;
    }

    navWrap.appendChild(btn);
  });
}

function showBadgeReview(mis) {
  SoundFX.click();
  openModal({
    tag: 'EARNED BADGE',
    tagColor: '#FFFFFF',
    tagBg: mis.badgeColor,
    title: `${mis.badgeName} — Mission 0${mis.id}`,
    html: `
      <div class="debrief-hero">
        <div class="badge-medallion" style="background: ${mis.badgeColor};">${mis.badgeIcon}</div>
        <h3 style="margin-bottom: 6px; font-size:1.18rem;">${mis.title}</h3>
        <div class="principle-card" style="border-left-color: ${mis.badgeColor};">
          <h4>Data Ethics Takeaway</h4>
          <p>${mis.principle}</p>
        </div>
        <div class="principle-card" style="border-left-color: var(--dark-blue);">
          <h4>Everyday Practice</h4>
          <p>${mis.reminder}</p>
        </div>
        <button class="btn-primary" id="btn-review-close">Back to Office Map</button>
      </div>
    `
  });
  document.getElementById('btn-review-close').onclick = () => {
    SoundFX.click();
    closeModal();
  };
}
