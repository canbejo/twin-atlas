// Offline WebAudio synthesizer for The Twin Atlas.
// Generates combo-scaled find chimes, echo sonar ping, wrong-click thud,
// hint compass pulse, room-complete fanfare, and low-timer tick (<15s).

export class AudioSynth {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensureContext() {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, startOffset, duration, type = 'triangle', peakGain = 0.14) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playFind(combo = 1) {
    // Rising pentatonic chime arpeggio scaled with combo streak + Echo ping
    const semitoneShift = Math.min(8, Math.max(0, combo - 1));
    const base = 440 * Math.pow(2, semitoneShift / 12);
    const ratios = [1, 1.25, 1.5];
    ratios.forEach((r, idx) => {
      this.playTone(base * r, idx * 0.06, 0.24, 'triangle', 0.13);
    });
    // Echo sonar ping tail
    this.playTone(base * 2, 0.2, 0.42, 'sine', 0.09);
  }

  playWrong() {
    // Muted low thud
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.18);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playHint() {
    this.playTone(587.33, 0, 0.22, 'sine', 0.1);
    this.playTone(880, 0.09, 0.3, 'sine', 0.09);
  }

  playComplete() {
    // Warm atlas brass/harp fanfare
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx * 0.1, 0.48, 'triangle', 0.14);
      this.playTone(n * 0.5, idx * 0.1, 0.48, 'sine', 0.08);
    });
  }

  playTick() {
    this.playTone(980, 0, 0.055, 'square', 0.035);
  }
}
