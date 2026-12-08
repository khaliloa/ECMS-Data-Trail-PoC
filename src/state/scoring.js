const SPEED_BONUS_LIMIT_MS = 90_000; // 1 minute 30 seconds
const LATEST_STORAGE_KEY = 'ecms_data_trail_latest_score';
const HISTORY_STORAGE_KEY = 'ecms_data_trail_score_history';

function createInitialScoreState() {
  return {
    runId: null,
    startedAt: null,
    completedAt: null,
    durationMs: 0,
    durationSeconds: 0,
    correctCount: 0,
    wrongCount: 0,
    currentStreak: 0,
    maxStreak: 0,
    streakMarks: 0,
    penaltyMarks: 0,
    speedPerfectBonus: 0,
    rawScore: 0,
    totalScore: 0,
    allCorrect: false,
    finalized: false,
    events: []
  };
}

let scoreState = createInitialScoreState();

function recomputeTotals() {
  scoreState.rawScore = scoreState.streakMarks - scoreState.penaltyMarks + scoreState.speedPerfectBonus;
  scoreState.totalScore = Math.max(0, scoreState.rawScore);
}

export function startRun(nowMs = Date.now()) {
  scoreState = createInitialScoreState();
  scoreState.runId = `run_${nowMs}_${Math.random().toString(36).slice(2, 8)}`;
  scoreState.startedAt = nowMs;
  return getLiveScoreState();
}

export function recordCorrect(missionId, actionKey) {
  if (!scoreState.startedAt) startRun();
  if (scoreState.finalized) return getLiveScoreState();

  scoreState.correctCount += 1;
  scoreState.currentStreak += 1;
  if (scoreState.currentStreak > scoreState.maxStreak) {
    scoreState.maxStreak = scoreState.currentStreak;
  }
  scoreState.streakMarks += 10;
  scoreState.events.push({
    missionId,
    actionKey,
    correct: true,
    delta: 10,
    streakAfter: scoreState.currentStreak,
    timestamp: Date.now()
  });

  recomputeTotals();
  return getLiveScoreState();
}

export function recordWrong(missionId, actionKey) {
  if (!scoreState.startedAt) startRun();
  if (scoreState.finalized) return getLiveScoreState();

  scoreState.wrongCount += 1;
  scoreState.currentStreak = 0;
  scoreState.penaltyMarks += 10;
  scoreState.events.push({
    missionId,
    actionKey,
    correct: false,
    delta: -10,
    streakAfter: 0,
    timestamp: Date.now()
  });

  recomputeTotals();
  return getLiveScoreState();
}

export function finalizeRun(nowMs = Date.now()) {
  if (!scoreState.startedAt) startRun(nowMs);
  if (scoreState.finalized) return getLatestScore();

  scoreState.completedAt = nowMs;
  scoreState.durationMs = Math.max(0, nowMs - scoreState.startedAt);
  scoreState.durationSeconds = Number((scoreState.durationMs / 1000).toFixed(2));
  scoreState.allCorrect = scoreState.wrongCount === 0 && scoreState.correctCount > 0;

  if (scoreState.allCorrect && scoreState.durationMs <= SPEED_BONUS_LIMIT_MS) {
    scoreState.speedPerfectBonus = 10;
  } else {
    scoreState.speedPerfectBonus = 0;
  }

  recomputeTotals();
  scoreState.finalized = true;

  const payload = getLiveScoreState();
  publishScorePayload(payload);
  return payload;
}

export function getElapsedMs(nowMs = Date.now()) {
  if (!scoreState.startedAt) return 0;
  if (scoreState.finalized) return scoreState.durationMs;
  return Math.max(0, nowMs - scoreState.startedAt);
}

export function getLiveScoreState() {
  return {
    ...scoreState,
    events: [...scoreState.events]
  };
}

export function getLatestScore() {
  if (scoreState.finalized) return getLiveScoreState();
  if (typeof localStorage !== 'undefined') {
    try {
      const saved = localStorage.getItem(LATEST_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage read errors
    }
  }
  return null;
}

function publishScorePayload(payload) {
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(LATEST_STORAGE_KEY, JSON.stringify(payload));
      const rawHist = localStorage.getItem(HISTORY_STORAGE_KEY);
      const history = rawHist ? JSON.parse(rawHist) : [];
      history.push(payload);
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage write errors
    }
  }

  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent('ecms:score-finalized', { detail: payload }));
    } catch {
      // Ignore event dispatch errors
    }

    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'ECMS_DATA_TRAIL_SCORE', payload }, '*');
      }
    } catch {
      // Ignore cross-origin postMessage errors
    }
  }

  const apiUrl = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_SCORE_API_URL : '';
  if (apiUrl && typeof fetch === 'function') {
    try {
      fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).catch(() => {});
    } catch {
      // Non-blocking background sync
    }
  }
}

if (typeof window !== 'undefined') {
  window.ECMSDataTrailScore = {
    getLatestScore,
    getLiveScoreState
  };
}
