export const SoundFX = (() => {
  let ctx = null;
  let muted = false;

  function getCtx() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function playTone(freq, dur, type = 'sine', vol = 0.075, delay = 0) {
    if (muted) return;
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + delay);
    gain.gain.setValueAtTime(0.001, c.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(vol, c.currentTime + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + dur);
  }

  return {
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    click() {
      playTone(580, 0.065, 'triangle', 0.055);
    },
    talkBlip() {
      playTone(460, 0.045, 'sine', 0.04);
      playTone(540, 0.045, 'sine', 0.04, 0.035);
    },
    cameraZoom() {
      playTone(340, 0.12, 'sine', 0.045, 0);
      playTone(480, 0.14, 'sine', 0.04, 0.05);
    },
    teamsNotify() {
      playTone(620, 0.11, 'sine', 0.065, 0);
      playTone(784, 0.16, 'sine', 0.065, 0.085);
    },
    emailNotify() {
      playTone(523, 0.1, 'triangle', 0.065, 0);
      playTone(659, 0.15, 'triangle', 0.065, 0.08);
    },
    sortSuccess() {
      playTone(540, 0.08, 'triangle', 0.06, 0);
      playTone(760, 0.12, 'triangle', 0.065, 0.06);
    },
    softWarn() {
      playTone(300, 0.13, 'triangle', 0.065, 0);
      playTone(240, 0.18, 'triangle', 0.065, 0.09);
    },
    missionComplete() {
      playTone(523.25, 0.14, 'triangle', 0.075, 0);
      playTone(659.25, 0.14, 'triangle', 0.075, 0.1);
      playTone(783.99, 0.18, 'triangle', 0.075, 0.2);
      playTone(1046.5, 0.32, 'sine', 0.085, 0.3);
    }
  };
})();
