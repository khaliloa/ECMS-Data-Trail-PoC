import { renderCharacterSVG } from '../art/characters.js';
import { SoundFX } from '../audio/soundFX.js';

export function showCorporateNotification(notif, onClick) {
  const anchor = document.getElementById('notification-anchor');
  if (!anchor) return;

  const isTeams = notif.kind === 'teams';
  const isEmail = notif.kind === 'email';

  const appBadge = isTeams
    ? `<span class="notif-app-icon teams" aria-hidden="true">T</span>`
    : isEmail
      ? `<span class="notif-app-icon email" aria-hidden="true">✉</span>`
      : `<span class="notif-app-icon alert" aria-hidden="true">!</span>`;

  const accentClass = isTeams ? 'notif-teams' : isEmail ? 'notif-email' : 'notif-alert';

  anchor.innerHTML = `
    <div class="desktop-notif ${accentClass}" id="active-desktop-notif" role="button" tabindex="0">
      <div class="notif-top-bar">
        <div class="notif-app-meta">
          ${appBadge}
          <span class="notif-app-name">${notif.appName}</span>
        </div>
        <div class="notif-top-right">
          <span class="notif-time">${notif.timestamp}</span>
          <button type="button" class="notif-dismiss" id="btn-dismiss-notif" title="Dismiss" aria-label="Dismiss notification">✕</button>
        </div>
      </div>
      <div class="notif-content">
        <div class="notif-avatar">${renderCharacterSVG(notif.senderId || 'amir', 'neutral', { idle: false })}</div>
        <div class="notif-text">
          <div class="notif-sender">${notif.senderName}</div>
          ${notif.subject ? `<div class="notif-subject">${notif.subject}</div>` : ''}
          <div class="notif-preview">${notif.preview}</div>
        </div>
      </div>
      <div class="notif-footer">
        <span class="notif-cta">Click notification to respond →</span>
      </div>
    </div>
  `;

  const card = document.getElementById('active-desktop-notif');
  const dismissBtn = document.getElementById('btn-dismiss-notif');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      SoundFX.click();
      hideCorporateNotification();
    });
  }
  card.addEventListener('click', () => {
    SoundFX.click();
    if (onClick) onClick();
  });
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      SoundFX.click();
      if (onClick) onClick();
    }
  });

  if (isTeams) SoundFX.teamsNotify();
  else if (isEmail) SoundFX.emailNotify();
  else SoundFX.teamsNotify();
}

export function hideCorporateNotification() {
  const anchor = document.getElementById('notification-anchor');
  if (anchor) anchor.innerHTML = '';
}
