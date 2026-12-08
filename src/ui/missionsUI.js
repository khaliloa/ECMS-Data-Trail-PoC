import { CHARACTER_ASSETS, renderCharacterSVG } from '../art/characters.js';
import { SoundFX } from '../audio/soundFX.js';
import { M2_DIALOGUES, M4_DIALOGUES, M5_DOCUMENTS, MISSIONS } from '../data/missions.js';
import { camera } from '../engine/camera.js';
import { getSceneObjects } from '../engine/officeMap.js';
import { resetGameState, state } from '../state/gameState.js';
import { finalizeRun, recordCorrect, recordWrong, startRun } from '../state/scoring.js';
import { closeModal, openModal } from './closeups.js';
import { renderHUD, setObjectiveText } from './hud.js';
import { hideCorporateNotification, showCorporateNotification } from './notifications.js';

export function startMission(index) {
  state.currentMissionIndex = index;
  state.missionSubState = {};
  state.player.targetX = null;
  state.player.targetY = null;
  state.player.pendingInteract = null;
  camera.reset();

  const m = MISSIONS[index];
  renderHUD();
  setObjectiveText(m.initialObjective);
  showCorporateNotification(m.notification, () => focusAndInteractObjective());
}

export function focusAndInteractObjective() {
  const obj = getSceneObjects().find((o) => o.isObjective);
  if (!obj) return;
  const dist = Math.hypot(state.player.x - obj.interactX, state.player.y - obj.interactY);
  if (dist < 42) {
    zoomAndTriggerObject(obj.id);
  } else {
    state.player.targetX = obj.interactX;
    state.player.targetY = obj.interactY;
    state.player.pendingInteract = obj.id;
  }
}

export function zoomAndTriggerObject(objId) {
  const obj = getSceneObjects().find((o) => o.id === objId);
  const zp = obj?.zoomPoint || { x: state.player.x, y: state.player.y };

  camera.focusOn(zp.x, zp.y, 1.9, () => {
    triggerObjectInteraction(objId);
  });
}

export function triggerObjectInteraction(objId) {
  const mId = MISSIONS[state.currentMissionIndex]?.id;

  if (mId === 1 && objId === 'player_laptop') return openMission1Laptop();
  if (mId === 2 && objId === 'pantry_table' && !state.missionSubState.talkedAtLunch) return openMission2LunchDialogue();
  if (mId === 2 && objId === 'player_laptop' && state.missionSubState.talkedAtLunch) return openMission2IncidentPortal();
  if (mId === 3 && objId === 'player_laptop') return openMission3MailClient();
  if (mId === 4 && objId === 'meeting_room') return openMission4Meeting();
  if (mId === 5 && objId === 'messy_desk') return openMission5Workbench();

  SoundFX.click();
  const flavor = {
    player_laptop: {
      title: 'Your Workstation',
      char: 'amir',
      expr: 'neutral',
      theme: 'laptop',
      text: 'Your workstation is locked and tidy. Follow the yellow objective beacon on the office map for your next task!'
    },
    pantry_table: {
      title: 'Office Pantry',
      char: 'sam',
      expr: 'happy',
      theme: 'pantry',
      text: 'Fresh coffee is brewing! Remember to avoid discussing confidential ECMS topics in shared break areas.'
    },
    meeting_room: {
      title: 'Glass Meeting Room',
      char: 'mei',
      expr: 'neutral',
      theme: 'meeting',
      text: 'The meeting room screen is cleared after the morning sync—great everyday data hygiene.'
    },
    messy_desk: {
      title: 'Shared Workstation',
      char: 'raju',
      expr: 'neutral',
      theme: 'messy_desk',
      text: 'This shared desk looks spotless right now. Check the active mission objective to continue.'
    },
    storage_hub: {
      title: 'Records & Shredder Hub',
      char: 'amir',
      expr: 'happy',
      theme: 'meeting',
      text: 'Lockable ECMS cabinets, a cross-cut confidential shredder, and a general paper recycling bin are clearly labelled here.'
    },
    raju_desk: {
      title: 'Colleague Workstations',
      char: 'raju',
      expr: 'happy',
      theme: 'laptop',
      text: 'Raju is working on campaign assets with a screen privacy filter fitted on his monitor.'
    }
  }[objId];

  if (flavor) {
    openModal({
      tag: '2.5D OFFICE VIEW',
      title: flavor.title,
      sceneTheme: flavor.theme,
      html: `
        <div class="closeup-flavor-card">
          <div style="width:130px; flex-shrink:0;">${renderCharacterSVG(flavor.char, flavor.expr)}</div>
          <div>
            <p style="font-size:1rem; line-height:1.55; color:var(--charcoal); margin-bottom:14px;">${flavor.text}</p>
            <button class="btn-secondary" id="btn-flavor-back">Return to 2D Office Map</button>
          </div>
        </div>
      `
    });
    document.getElementById('btn-flavor-back').onclick = () => {
      SoundFX.click();
      closeModal();
    };
  }
}

/* ==================== MISSION 01: THE UNINVITED ACCESS ==================== */
function openMission1Laptop(activeTab = 'teams', warningMsg = null) {
  const inspected = !!state.missionSubState.m1Inspected;
  const resolved = !!state.missionSubState.m1Resolved;

  openModal({
    tag: '2.5D WORKSTATION CLOSE-UP',
    tagColor: '#763F98',
    tagBg: '#F3ECF8',
    title: 'Teams & ECMS Document Portal',
    sceneTheme: 'laptop',
    html: `
      ${warningMsg ? `
        <div class="consequence-box">
          <div style="font-size:1.45rem;">⚠️</div>
          <div>
            <h4>Hold on — Check Access Controls First!</h4>
            <p>${warningMsg}</p>
          </div>
        </div>
      ` : ''}

      <div class="laptop-bezel">
        <div class="app-tabs">
          <button class="app-tab ${activeTab === 'teams' ? 'active' : ''}" id="tab-m1-teams">💬 Microsoft Teams</button>
          <button class="app-tab ${activeTab === 'ecms' ? 'active' : ''}" id="tab-m1-ecms">
            📁 ECMS Document Portal ${inspected ? '✓' : '<span style="color:var(--yellow);">●</span>'}
          </button>
        </div>

        ${activeTab === 'teams' ? `
          <div class="chat-panel">
            <div class="chat-header">
              <div class="avatar-circle">${renderCharacterSVG('raju', resolved ? 'happy' : 'concerned', { talking: !resolved })}</div>
              <div>
                <div style="font-weight:800; color:var(--charcoal);">Raju (Marketing Executive)</div>
                <div style="font-size:0.82rem; color:var(--slate);">Direct Message • 09:48 AM</div>
              </div>
            </div>
            <div class="chat-bubble">
              "Hey! Can you send me the ECMS file? I can't access it, but I need it for the 10 AM meeting. Just download and forward it to me ya. Thanks!"
            </div>
            <div style="font-size:0.88rem; color:var(--slate); margin-bottom:10px;">
              ${inspected
                ? '✅ Verified in ECMS: <strong>Raju is NOT on the authorised access list</strong> for this confidential document.'
                : '💡 Step 1: Check the <strong>ECMS Document Portal</strong> tab first to verify classification & permissions.'}
            </div>
            <div class="action-bar">
              <button class="action-btn" id="btn-m1-check-ecms">🔍 Inspect Document in ECMS</button>
              <button class="action-btn" id="btn-m1-forward">📤 Download & Forward File</button>
              <button class="action-btn primary" id="btn-m1-request">🛡️ Send ECMS Access Request Link</button>
            </div>
          </div>
        ` : `
          <div class="chat-panel">
            <div class="file-card inspected">
              <div>
                <span class="class-badge class-confidential">CONFIDENTIAL — FINANCE & PROCUREMENT ONLY</span>
                <h3 style="margin-top:6px; font-size:1.05rem;">Q3_Vendor_Pricing_Strategy.pdf</h3>
                <p style="font-size:0.84rem; color:var(--slate); margin-top:3px;">ECMS ID: DOC-2026-418 • Owner: Finance Operations</p>
              </div>
              <div style="text-align:right; font-size:0.84rem;">
                <div style="font-weight:800; color:var(--charcoal);">Access Control List:</div>
                <div style="color:var(--teal); font-weight:700;">✔ Amir (You) — Authorised</div>
                <div style="color:var(--danger); font-weight:700;">✖ Raju (Marketing) — Not Authorised</div>
              </div>
            </div>
            <p style="font-size:0.88rem; color:var(--slate); line-height:1.5;">
              ECMS Policy: Restricted documents must never be downloaded and forwarded around access controls. Colleagues needing access must submit an <strong>ECMS Access Request</strong> for owner approval.
            </p>
            <div class="action-bar">
              <button class="action-btn primary" id="btn-m1-back-teams">💬 Return to Teams to Respond</button>
            </div>
          </div>
        `}
      </div>
    `
  });

  document.getElementById('tab-m1-teams').onclick = () => { SoundFX.click(); openMission1Laptop('teams'); };
  document.getElementById('tab-m1-ecms').onclick = () => {
    SoundFX.click();
    state.missionSubState.m1Inspected = true;
    openMission1Laptop('ecms');
  };

  const checkBtn = document.getElementById('btn-m1-check-ecms');
  if (checkBtn) checkBtn.onclick = () => {
    SoundFX.click();
    state.missionSubState.m1Inspected = true;
    openMission1Laptop('ecms');
  };

  const backBtn = document.getElementById('btn-m1-back-teams');
  if (backBtn) backBtn.onclick = () => { SoundFX.click(); openMission1Laptop('teams'); };

  const fwdBtn = document.getElementById('btn-m1-forward');
  if (fwdBtn) fwdBtn.onclick = () => {
    SoundFX.softWarn();
    recordWrong(1, 'm1_download_forward');
    openMission1Laptop(
      'teams',
      'Downloading and forwarding a CONFIDENTIAL file bypasses ECMS access controls and breaks the audit trail—even before a 10 AM deadline. Try guiding Raju through the official access workflow.'
    );
  };

  const reqBtn = document.getElementById('btn-m1-request');
  if (reqBtn) reqBtn.onclick = () => {
    if (!state.missionSubState.m1Inspected) {
      SoundFX.softWarn();
      openMission1Laptop('teams', 'Inspect the document in the ECMS Document Portal tab first so you know its classification and access permissions!');
      return;
    }
    SoundFX.missionComplete();
    recordCorrect(1, 'm1_access_request_link');
    state.missionSubState.m1Resolved = true;
    completeCurrentMission();
  };
}

/* ==================== MISSION 02: LUNCH TALK ==================== */
function openMission2LunchDialogue(step = 0, warningMsg = null) {
  const isChoiceStep = step >= M2_DIALOGUES.length;
  const line = M2_DIALOGUES[Math.min(step, M2_DIALOGUES.length - 1)];

  openModal({
    tag: '2.5D PANTRY CLOSE-UP',
    tagColor: '#763F98',
    tagBg: '#F3ECF8',
    title: 'Lunch at the Pantry Table',
    sceneTheme: 'pantry',
    html: `
      ${warningMsg ? `
        <div class="consequence-box">
          <div style="font-size:1.45rem;">⚠️</div>
          <div>
            <h4>Watch Out for Further Disclosure</h4>
            <p>${warningMsg}</p>
          </div>
        </div>
      ` : ''}

      <div class="dialogue-stage">
        <div class="dialogue-portraits">
          ${['amir', 'mei', 'sam'].map((id) => {
            const isSpeaking = !isChoiceStep && line.speaker === id;
            const expr = isChoiceStep ? (id === 'amir' ? 'concerned' : 'neutral') : line.expr[id];
            return `
              <div class="speaker-portrait ${isSpeaking ? 'speaking' : (!isChoiceStep ? 'dimmed' : '')}">
                ${renderCharacterSVG(id, expr, { talking: isSpeaking })}
                <div class="speaker-name">${CHARACTER_ASSETS[id].name}</div>
              </div>
            `;
          }).join('')}
        </div>

        ${!isChoiceStep ? `
          <div class="dialogue-box">
            <div style="font-weight:800; color:var(--dark-blue); font-size:0.88rem; margin-bottom:4px;">
              ${CHARACTER_ASSETS[line.speaker].name} (${CHARACTER_ASSETS[line.speaker].role})
            </div>
            <div class="dialogue-text">${line.text}</div>
            ${line.alert ? `<div class="dialogue-alert">${line.alert}</div>` : ''}
          </div>
          <div class="action-bar" style="justify-content:flex-end;">
            <button class="action-btn primary" id="btn-dialogue-next">Continue ▶</button>
          </div>
        ` : `
          <div class="dialogue-box">
            <div style="font-weight:800; color:var(--purple); font-size:0.9rem; margin-bottom:4px;">
              Sam is NOT authorised to know about Project Horizon!
            </div>
            <div class="dialogue-text">How should you handle the lunch conversation right now?</div>
          </div>
          <div class="action-bar">
            <button class="action-btn" id="btn-m2-laugh">😅 "Haha, never mind, just a rumour!" (Brush it off)</button>
            <button class="action-btn" id="btn-m2-explain">🗣️ Share more context so Sam understands</button>
            <button class="action-btn primary" id="btn-m2-pause">✋ Politely stop topic & ask Sam to keep it confidential</button>
          </div>
        `}
      </div>
    `
  });

  const nextBtn = document.getElementById('btn-dialogue-next');
  if (nextBtn) nextBtn.onclick = () => {
    SoundFX.talkBlip();
    openMission2LunchDialogue(step + 1);
  };

  const laughBtn = document.getElementById('btn-m2-laugh');
  if (laughBtn) laughBtn.onclick = () => {
    SoundFX.softWarn();
    recordWrong(2, 'm2_brush_off');
    openMission2LunchDialogue(step, 'Brushing it off leaves Sam uncertain whether the project details are confidential and fails to manage the disclosure.');
  };

  const explainBtn = document.getElementById('btn-m2-explain');
  if (explainBtn) explainBtn.onclick = () => {
    SoundFX.softWarn();
    recordWrong(2, 'm2_share_more_context');
    openMission2LunchDialogue(step, 'Sharing additional context expands the unauthorised disclosure! Halt the confidential topic immediately.');
  };

  const pauseBtn = document.getElementById('btn-m2-pause');
  if (pauseBtn) pauseBtn.onclick = () => {
    SoundFX.sortSuccess();
    recordCorrect(2, 'm2_halt_conversation');
    state.missionSubState.talkedAtLunch = true;
    closeModal();
    setObjectiveText('Return to your Laptop to log the accidental pantry disclosure in ECMS.');
    showCorporateNotification({
      kind: 'alert',
      appName: 'ECMS Incident Follow-Up',
      senderId: 'amir',
      senderName: 'Your Workstation',
      timestamp: '12:34 PM',
      preview: 'Good catch at lunch! Click your Laptop to log the accidental verbal disclosure.'
    }, () => focusAndInteractObjective());
  };
}

function openMission2IncidentPortal(warningMsg = null) {
  openModal({
    tag: '2.5D WORKSTATION CLOSE-UP',
    tagColor: '#763F98',
    tagBg: '#F3ECF8',
    title: 'ECMS Accidental Disclosure Portal',
    sceneTheme: 'laptop',
    html: `
      ${warningMsg ? `
        <div class="consequence-box">
          <div style="font-size:1.45rem;">⚠️</div>
          <div>
            <h4>Reporting Protects Everyone</h4>
            <p>${warningMsg}</p>
          </div>
        </div>
      ` : ''}

      <div class="laptop-bezel">
        <div class="chat-panel">
          <div style="display:flex; align-items:center; gap:14px; margin-bottom:14px;">
            <div class="avatar-circle">${renderCharacterSVG('amir', 'relieved')}</div>
            <div>
              <h3 style="font-size:1.04rem;">Great catch at the pantry!</h3>
              <p style="font-size:0.86rem; color:var(--slate);">You halted the topic politely and asked Sam to keep it confidential. Complete the reporting step:</p>
            </div>
          </div>

          <div class="file-card inspected">
            <div>
              <span class="class-badge class-confidential">PRE-FILLED INCIDENT SUMMARY</span>
              <div style="font-weight:800; margin-top:6px;">Verbal Accidental Disclosure — Project Horizon</div>
              <div style="font-size:0.84rem; color:var(--slate); margin-top:2px;">
                Location: Office Pantry • Unauthorised listener: Sam (Events) • Mitigation: Conversation halted immediately
              </div>
            </div>
          </div>

          <div class="action-bar">
            <button class="action-btn" id="btn-m2-skip">🙈 Keep quiet so nobody finds out</button>
            <button class="action-btn primary" id="btn-m2-submit">✅ Submit ECMS Incident Report</button>
          </div>
        </div>
      </div>
    `
  });

  document.getElementById('btn-m2-skip').onclick = () => {
    SoundFX.softWarn();
    recordWrong(2, 'm2_hide_disclosure');
    openMission2IncidentPortal('Hiding an accidental disclosure prevents the Information Owner from assessing risk. ECMS reporting is supportive, not punitive.');
  };

  document.getElementById('btn-m2-submit').onclick = () => {
    SoundFX.missionComplete();
    recordCorrect(2, 'm2_submit_incident_report');
    completeCurrentMission();
  };
}

/* ==================== MISSION 03: THE WRONG RECIPIENT ==================== */
function openMission3MailClient(warningMsg = null) {
  const dirChecked = !!state.missionSubState.m3CheckedRecipient;
  const recalled = !!state.missionSubState.m3Recalled;
  const reported = !!state.missionSubState.m3Reported;

  openModal({
    tag: '2.5D WORKSTATION CLOSE-UP',
    tagColor: '#20419A',
    tagBg: '#EBF0FA',
    title: 'Corporate Mail — Sent Items Check',
    sceneTheme: 'laptop',
    html: `
      ${warningMsg ? `
        <div class="consequence-box">
          <div style="font-size:1.45rem;">⚠️</div>
          <div>
            <h4>That Won't Resolve the Disclosure</h4>
            <p>${warningMsg}</p>
          </div>
        </div>
      ` : ''}

      <div class="laptop-bezel">
        <div class="chat-panel">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
            <span class="class-badge class-restricted">SENT 2 MINUTES AGO</span>
            <span style="font-size:0.84rem; color:var(--slate);">Intended Recipient: <strong>David Lim (HR Payroll)</strong></span>
          </div>

          <div class="file-card ${dirChecked ? 'inspected' : ''}">
            <div>
              <div style="font-size:0.9rem; margin-bottom:6px;">
                <strong>To:</strong>
                <button id="btn-m3-inspect-chip" class="action-btn" style="padding:5px 12px; font-size:0.84rem; border-color:var(--danger); color:var(--danger); background:var(--danger-soft);">
                  david.tan@corp.internal 🔍
                </button>
              </div>
              <div style="font-size:0.92rem; font-weight:800;">Subject: Confidential — 2026 Salary Review Sheet</div>
              <div style="font-size:0.84rem; color:var(--slate); margin-top:4px;">
                Attachment: <strong>ECMS_Staff_Salary_Review_2026.xlsx</strong> (RESTRICTED)
              </div>
            </div>
            ${dirChecked ? `
              <div style="background:var(--danger-soft); border:1px solid #FECDD3; border-radius:10px; padding:9px 13px; font-size:0.82rem;">
                <strong>Directory Lookup:</strong><br/>
                David Tan — External Communications<br/>
                <span style="color:var(--danger); font-weight:800;">✖ Not authorised for HR Payroll data!</span>
              </div>
            ` : `
              <div style="font-size:0.82rem; color:var(--dark-blue); font-weight:800;">
                👈 Click recipient address to verify department
              </div>
            `}
          </div>

          <div style="font-size:0.88rem; font-weight:800; color:var(--charcoal); margin-top:10px;">
            Approved Incident Response Actions:
          </div>
          <div class="action-bar">
            <button class="action-btn" id="btn-m3-delete">🗑️ Delete from Sent Folder Only</button>
            <button class="action-btn ${recalled ? 'done' : 'primary'}" id="btn-m3-recall" ${recalled ? 'disabled' : ''}>
              ${recalled ? '✔ 1. Deletion Notice Sent to David Tan' : '📩 1. Send Recall / Deletion Request'}
            </button>
            <button class="action-btn ${reported ? 'done' : 'purple'}" id="btn-m3-report">
              ${reported ? '✔ 2. Reported to ECMS Governance' : '🚨 2. Report to ECMS Governance Portal'}
            </button>
          </div>
        </div>
      </div>
    `
  });

  document.getElementById('btn-m3-inspect-chip').onclick = () => {
    SoundFX.click();
    state.missionSubState.m3CheckedRecipient = true;
    openMission3MailClient();
  };

  document.getElementById('btn-m3-delete').onclick = () => {
    SoundFX.softWarn();
    recordWrong(3, 'm3_delete_sent_only');
    openMission3MailClient('Deleting from your Sent folder only removes your local copy—David Tan still has the attachment! Notify him to delete it and report the incident.');
  };

  document.getElementById('btn-m3-recall').onclick = () => {
    if (!state.missionSubState.m3CheckedRecipient) {
      SoundFX.softWarn();
      openMission3MailClient('Click the recipient address chip first to verify who received the file.');
      return;
    }
    SoundFX.sortSuccess();
    recordCorrect(3, 'm3_send_recall');
    state.missionSubState.m3Recalled = true;
    openMission3MailClient();
  };

  document.getElementById('btn-m3-report').onclick = () => {
    if (!state.missionSubState.m3CheckedRecipient || !state.missionSubState.m3Recalled) {
      SoundFX.softWarn();
      openMission3MailClient('Verify the recipient and send an immediate deletion/recall request first, then report the incident to ECMS Governance.');
      return;
    }
    SoundFX.missionComplete();
    recordCorrect(3, 'm3_governance_report');
    state.missionSubState.m3Reported = true;
    completeCurrentMission();
  };
}

/* ==================== MISSION 04: THE DIGITAL LEFTOVER ==================== */
function openMission4Meeting(step = 0, selectedRow = null, warningMsg = null) {
  const isDirectoryStep = step >= M4_DIALOGUES.length;
  const line = M4_DIALOGUES[Math.min(step, M4_DIALOGUES.length - 1)];

  openModal({
    tag: isDirectoryStep ? 'ECMS ACCESS DIRECTORY' : '2.5D MEETING ROOM CLOSE-UP',
    tagColor: '#3F6212',
    tagBg: '#F7FAD9',
    title: isDirectoryStep ? "Review Mei's ECMS Permissions" : 'Meeting Room — Mei',
    sceneTheme: 'meeting',
    html: `
      ${warningMsg ? `
        <div class="consequence-box">
          <div style="font-size:1.45rem;">⚠️</div>
          <div>
            <h4>Access Lifecycle Principle</h4>
            <p>${warningMsg}</p>
          </div>
        </div>
      ` : ''}

      ${!isDirectoryStep ? `
        <div class="dialogue-stage">
          <div class="dialogue-portraits">
            ${['amir', 'mei'].map((id) => {
              const isSpeaking = line.speaker === id;
              return `
                <div class="speaker-portrait ${isSpeaking ? 'speaking' : 'dimmed'}">
                  ${renderCharacterSVG(id, line.expr[id], { talking: isSpeaking })}
                  <div class="speaker-name">${CHARACTER_ASSETS[id].name}</div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="dialogue-box">
            <div style="font-weight:800; color:var(--dark-blue); font-size:0.88rem; margin-bottom:4px;">
              ${CHARACTER_ASSETS[line.speaker].name} (${CHARACTER_ASSETS[line.speaker].role})
            </div>
            <div class="dialogue-text">${line.text}</div>
          </div>
          <div class="action-bar" style="justify-content:flex-end;">
            <button class="action-btn primary" id="btn-dialogue-next">
              ${step === M4_DIALOGUES.length - 1 ? 'Open ECMS Access Directory ▶' : 'Continue ▶'}
            </button>
          </div>
        </div>
      ` : `
        <div class="chat-panel">
          <div style="display:flex; align-items:center; gap:12px; margin-bottom:10px;">
            <div class="avatar-circle">${renderCharacterSVG('mei', 'neutral')}</div>
            <div>
              <div style="font-weight:800;">Mei — Current Role: Marketing (Dept B)</div>
              <div style="font-size:0.82rem; color:var(--slate);">Transferred from Finance (Dept A) • Click the outdated folder permission below</div>
            </div>
          </div>

          <div class="access-list">
            <div class="access-row ${selectedRow === 'marketing' ? 'selected' : ''}" data-row="marketing">
              <div>
                <div style="font-weight:800; font-size:0.94rem;">Marketing Campaign Assets (Dept B)</div>
                <div style="font-size:0.8rem; color:var(--slate);">Current Role • Internal Use</div>
              </div>
              <span class="class-badge class-public">ACTIVE & VALID</span>
            </div>

            <div class="access-row ${selectedRow === 'finance' ? 'selected' : ''}" data-row="finance">
              <div>
                <div style="font-weight:800; font-size:0.94rem;">Finance Audit & Payroll Files (Dept A)</div>
                <div style="font-size:0.8rem; color:var(--danger); font-weight:700;">Old Department • Confidential</div>
              </div>
              <span class="class-badge class-confidential">OUTDATED ACCESS</span>
            </div>

            <div class="access-row ${selectedRow === 'general' ? 'selected' : ''}" data-row="general">
              <div>
                <div style="font-weight:800; font-size:0.94rem;">Company Staff Handbook & Policies</div>
                <div style="font-size:0.8rem; color:var(--slate);">Organisation-Wide • General</div>
              </div>
              <span class="class-badge class-public">ACTIVE & VALID</span>
            </div>
          </div>

          <div class="action-bar">
            <button class="action-btn" id="btn-m4-keep">👍 Leave It — Mei Is Trusted Staff</button>
            <button class="action-btn primary" id="btn-m4-remove">🔑 Submit Access Review & Removal Request</button>
          </div>
        </div>
      `}
    `
  });

  const nextBtn = document.getElementById('btn-dialogue-next');
  if (nextBtn) nextBtn.onclick = () => {
    SoundFX.talkBlip();
    openMission4Meeting(step + 1);
  };

  document.querySelectorAll('.access-row').forEach((el) => {
    el.onclick = () => {
      SoundFX.click();
      openMission4Meeting(step, el.dataset.row);
    };
  });

  const keepBtn = document.getElementById('btn-m4-keep');
  if (keepBtn) keepBtn.onclick = () => {
    SoundFX.softWarn();
    recordWrong(4, 'm4_keep_outdated_access');
    openMission4Meeting(step, selectedRow, 'Access permissions follow current job duties—not personal trust. Outdated departmental access should always be reviewed and removed.');
  };

  const remBtn = document.getElementById('btn-m4-remove');
  if (remBtn) remBtn.onclick = () => {
    if (selectedRow !== 'finance') {
      SoundFX.softWarn();
      openMission4Meeting(step, selectedRow, 'Click the outdated Finance Audit & Payroll (Dept A) row first to flag it for removal.');
      return;
    }
    SoundFX.missionComplete();
    recordCorrect(4, 'm4_submit_access_removal');
    completeCurrentMission();
  };
}

/* ==================== MISSION 05: THE PAPER TRAIL (2.5D DESK CLEANUP) ==================== */
function openMission5Workbench(warningMsg = null, highlightBin = null) {
  if (!state.missionSubState.m5Sorted) state.missionSubState.m5Sorted = {};
  if (!state.missionSubState.m5Counts) state.missionSubState.m5Counts = { cabinet: 0, shredder: 0, recycle: 0 };

  const sorted = state.missionSubState.m5Sorted;
  const remaining = M5_DOCUMENTS.filter((doc) => !sorted[doc.id]);
  const selectedId = state.missionSubState.m5Selected || remaining[0]?.id || null;
  const inspectedDoc = M5_DOCUMENTS.find((d) => d.id === selectedId) || null;
  const sortedCount = M5_DOCUMENTS.length - remaining.length;

  openModal({
    tag: '2.5D WORKSTATION CLOSE-UP',
    tagColor: '#92400E',
    tagBg: '#FFF8E6',
    title: `The Paper Trail — Desk Cleanup (${sortedCount} / ${M5_DOCUMENTS.length} Sorted)`,
    sceneTheme: 'messy_desk',
    html: `
      ${warningMsg ? `
        <div class="consequence-box">
          <div style="font-size:1.45rem;">⚠️</div>
          <div>
            <h4>Check Retention & Disposal Rules</h4>
            <p>${warningMsg}</p>
          </div>
        </div>
      ` : `
        <div class="m5-topbar">
          <span><strong>Drag & Drop</strong> papers from the cluttered desk into the right destination (or <strong>click a paper, then click a bin</strong>).</span>
          <span class="progress-chip">${sortedCount} / ${M5_DOCUMENTS.length} Sorted</span>
        </div>
      `}

      <div class="workbench-grid">
        <div class="desk-perspective-wrap">
          <div class="messy-desk-surface" id="m5-desk">
            <div class="desk-prop-mug" aria-hidden="true">☕</div>
            <div class="desk-prop-sticky" aria-hidden="true">Note: Call vendor!</div>
            ${remaining.map((doc) => `
              <div
                class="desk-paper ${selectedId === doc.id ? 'selected' : ''}"
                draggable="true"
                data-paper="${doc.id}"
                style="left:${doc.x}%; top:${doc.y}%; --rot:${doc.rot}deg; background:${doc.color};"
              >
                <span class="class-badge ${doc.cls}" style="font-size:0.62rem;">${doc.tag}</span>
                <div class="paper-title">📄 ${doc.title}</div>
              </div>
            `).join('')}
          </div>

          ${inspectedDoc ? `
            <div class="doc-inspector">
              <div>
                <span class="class-badge ${inspectedDoc.cls}">${inspectedDoc.tag}</span>
                <strong style="margin-left:8px; font-size:0.95rem;">${inspectedDoc.title}</strong>
              </div>
              <div style="font-size:0.83rem; color:var(--slate); margin-top:4px;">
                <strong>Retention Status:</strong> ${inspectedDoc.retention} — ${inspectedDoc.desc}
              </div>
            </div>
          ` : ''}
        </div>

        <div class="bins-column">
          <div class="drop-bin ${highlightBin === 'cabinet' ? 'highlight-hint' : ''}" data-bin="cabinet">
            <div class="bin-icon" style="background:var(--dark-blue);">🗄️</div>
            <div>
              <div style="font-weight:800; font-size:0.94rem;">Locked ECMS Cabinet</div>
              <div style="font-size:0.78rem; color:var(--slate);">Official records & originals to retain securely</div>
            </div>
            <span class="bin-count">${state.missionSubState.m5Counts.cabinet}</span>
          </div>

          <div class="drop-bin ${highlightBin === 'shredder' ? 'highlight-hint' : ''}" data-bin="shredder">
            <div class="bin-icon" style="background:var(--purple);">✂️</div>
            <div>
              <div style="font-weight:800; font-size:0.94rem;">Confidential Shredder</div>
              <div style="font-size:0.78rem; color:var(--slate);">Confidential/PII copies authorised for disposal</div>
            </div>
            <span class="bin-count">${state.missionSubState.m5Counts.shredder}</span>
          </div>

          <div class="drop-bin ${highlightBin === 'recycle' ? 'highlight-hint' : ''}" data-bin="recycle">
            <div class="bin-icon" style="background:var(--teal);">♻️</div>
            <div>
              <div style="font-weight:800; font-size:0.94rem;">General Recycling Bin</div>
              <div style="font-size:0.78rem; color:var(--slate);">Non-confidential flyers & public handouts</div>
            </div>
            <span class="bin-count">${state.missionSubState.m5Counts.recycle}</span>
          </div>
        </div>
      </div>
    `
  });

  function attemptSort(paperId, binKey) {
    const item = M5_DOCUMENTS.find((p) => p.id === paperId);
    if (!item) return;

    if (item.target === binKey) {
      SoundFX.sortSuccess();
      recordCorrect(5, `m5_sort_${paperId}_${binKey}`);
      const paperEl = document.querySelector(`.desk-paper[data-paper="${paperId}"]`);
      if (paperEl) paperEl.classList.add('sorting-out');

      setTimeout(() => {
        state.missionSubState.m5Sorted[paperId] = true;
        state.missionSubState.m5Counts[binKey] += 1;
        state.missionSubState.m5Selected = null;

        const allDone = M5_DOCUMENTS.every((p) => state.missionSubState.m5Sorted[p.id]);
        if (allDone) {
          SoundFX.missionComplete();
          completeCurrentMission();
        } else {
          openMission5Workbench();
        }
      }, 170);
    } else {
      SoundFX.softWarn();
      recordWrong(5, `m5_wrong_${paperId}_${binKey}`);
      state.missionSubState.m5Selected = paperId;
      let reason = '';
      if (item.target === 'cabinet' && binKey === 'shredder') {
        reason = `"${item.title}" is an official retention record—never shred required originals! Store it safely in the Locked ECMS Cabinet.`;
      } else if (binKey === 'recycle' && item.target !== 'recycle') {
        reason = `"${item.title}" contains sensitive or confidential data! Never place it in a general recycling bin.`;
      } else if (item.target === 'shredder' && binKey === 'cabinet') {
        reason = `"${item.title}" is an unnecessary duplicate whose disposal is authorised under retention rules—shred it in the Confidential Shredder.`;
      } else {
        reason = `"${item.title}" is non-confidential material—it belongs in the General Recycling Bin rather than locked storage or shredding.`;
      }
      openMission5Workbench(reason, item.target);
    }
  }

  document.querySelectorAll('.desk-paper').forEach((el) => {
    el.addEventListener('click', () => {
      SoundFX.click();
      state.missionSubState.m5Selected = el.dataset.paper;
      openMission5Workbench();
    });
    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', el.dataset.paper);
      el.classList.add('dragging');
    });
    el.addEventListener('dragend', () => el.classList.remove('dragging'));
  });

  document.querySelectorAll('.drop-bin').forEach((bin) => {
    bin.addEventListener('dragover', (e) => {
      e.preventDefault();
      bin.classList.add('drag-over');
    });
    bin.addEventListener('dragleave', () => bin.classList.remove('drag-over'));
    bin.addEventListener('drop', (e) => {
      e.preventDefault();
      bin.classList.remove('drag-over');
      const paperId = e.dataTransfer.getData('text/plain');
      attemptSort(paperId, bin.dataset.bin);
    });
    bin.addEventListener('click', () => {
      const activePaper = state.missionSubState.m5Selected || remaining[0]?.id;
      if (activePaper) attemptSort(activePaper, bin.dataset.bin);
    });
  });
}

/* ==================== MISSION COMPLETION & FINAL SCREEN ==================== */
export function completeCurrentMission() {
  const m = MISSIONS[state.currentMissionIndex];
  if (!state.completedMissions.includes(m.id)) {
    state.completedMissions.push(m.id);
  }
  renderHUD();
  hideCorporateNotification();

  const isLast = state.currentMissionIndex >= MISSIONS.length - 1;
  if (isLast) {
    finalizeRun();
  }
  openModal({
    tag: `MISSION 0${m.id} COMPLETED`,
    tagColor: '#FFFFFF',
    tagBg: m.badgeColor,
    title: `Badge Unlocked: ${m.badgeName}`,
    allowClose: false,
    html: `
      <div class="debrief-hero">
        <div class="badge-medallion" style="background:${m.badgeColor};">${m.badgeIcon}</div>
        <h3 style="font-size:1.3rem; color:var(--dark-blue); margin-bottom:4px;">Well Handled!</h3>
        <p style="font-size:0.94rem; color:var(--slate);">${m.title} — ${m.topic}</p>

        <div class="principle-card" style="border-left-color:${m.badgeColor};">
          <h4>Why This Matters</h4>
          <p>${m.principle}</p>
        </div>
        <div class="principle-card" style="border-left-color:var(--dark-blue);">
          <h4>Workplace Practice Reminder</h4>
          <p>${m.reminder}</p>
        </div>

        <button class="btn-primary" id="btn-next-mission" style="margin-top:8px;">
          ${isLast ? 'VIEW FINAL COMPLETION 🏆' : `CONTINUE TO MISSION 0${m.id + 1} ▶`}
        </button>
      </div>
    `
  });

  document.getElementById('btn-next-mission').onclick = () => {
    SoundFX.click();
    closeModal();
    if (isLast) {
      showFinalScreen();
    } else {
      startMission(state.currentMissionIndex + 1);
    }
  };
}

export function renderCastRow(containerId, expr = 'neutral') {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = `
    <div class="cast-card">
      <span class="cast-badge">Mei</span>
      ${renderCharacterSVG('mei', expr)}
    </div>
    <div class="cast-card lead">
      <span class="cast-badge you">Amir (You)</span>
      ${renderCharacterSVG('amir', expr)}
    </div>
    <div class="cast-card">
      <span class="cast-badge">Raju</span>
      ${renderCharacterSVG('raju', expr)}
    </div>
  `;
}

export function showFinalScreen() {
  document.getElementById('game-screen').classList.add('hidden');
  document.getElementById('final-screen').classList.remove('hidden');

  const grid = document.getElementById('final-badges-grid');
  grid.innerHTML = MISSIONS.map((m) => `
    <div class="final-badge-pill">
      <div class="final-badge-icon" style="background:${m.badgeColor};">${m.badgeIcon}</div>
      <div>
        <div style="font-weight:800; font-size:0.9rem; color:var(--charcoal);">${m.badgeName}</div>
        <div style="font-size:0.78rem; color:var(--slate);">Mission 0${m.id}: ${m.title}</div>
      </div>
    </div>
  `).join('');

  renderCastRow('final-cast-row', 'happy');
  SoundFX.missionComplete();
}

export function restartGame() {
  resetGameState();
  startRun();
  camera.reset();
  document.getElementById('final-screen').classList.add('hidden');
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  startMission(0);
}
