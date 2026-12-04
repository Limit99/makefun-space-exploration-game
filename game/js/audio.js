// Starlight Surveyor — audio.js
// Synthesised WebAudio only — no audio files, no network. A soft thrust hum,
// a scan ping, a discovery chime and a low alarm. M toggles mute.

export function createAudio() {
  return { ctx: null, muted: false, hum: null, humGain: null, started: false };
}

function ensureCtx(audio) {
  if (audio.ctx) return audio.ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio.ctx = new AC();
    return audio.ctx;
  } catch {
    return null;
  }
}

export function unlockAudio(audio) {
  const ctx = ensureCtx(audio);
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  audio.started = true;
}

export function setMuted(audio, muted) {
  audio.muted = muted;
  if (audio.humGain) audio.humGain.gain.value = 0;
}

function blip(audio, freq, dur, type, vol, slideTo) {
  if (audio.muted) return;
  const ctx = ensureCtx(audio);
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch {
    // Audio is decoration; a failure here must never break the game.
  }
}

export function playScan(audio) { blip(audio, 880, 0.35, 'sine', 0.14, 1320); }
export function playDiscovery(audio) {
  blip(audio, 523, 0.22, 'triangle', 0.14);
  setTimeout(() => blip(audio, 659, 0.22, 'triangle', 0.14), 110);
  setTimeout(() => blip(audio, 784, 0.4, 'triangle', 0.16), 220);
}
export function playHit(audio) { blip(audio, 160, 0.25, 'sawtooth', 0.16, 70); }
export function playAlarm(audio) { blip(audio, 220, 0.5, 'square', 0.07, 180); }
export function playClick(audio) { blip(audio, 660, 0.08, 'square', 0.08); }

export function setThrustHum(audio, on) {
  if (audio.muted) on = false;
  const ctx = ensureCtx(audio);
  if (!ctx) return;
  try {
    if (on && !audio.hum) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 52;
      gain.gain.value = 0.045;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 220;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audio.hum = osc;
      audio.humGain = gain;
    } else if (!on && audio.hum) {
      audio.hum.stop();
      audio.hum.disconnect();
      audio.hum = null;
      audio.humGain = null;
    }
  } catch {
    audio.hum = null;
  }
}
