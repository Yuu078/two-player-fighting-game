// Ember Duel — audio.js
// One clear job: every sound and the music loop, synthesized live with
// WebAudio. No audio files, no network, nothing to download.

export class SoundBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.musicGain = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    this.master = this.context.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.context.destination);
    this.musicGain = this.context.createGain();
    this.musicGain.gain.value = 0.16;
    this.musicGain.connect(this.master);
    this.startMusic();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freqStart, freqEnd, seconds, type, volume, when = 0) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + seconds);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  noise(seconds, volume, filterFreq, when = 0) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const length = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(t0);
  }

  punch() { this.noise(0.09, 0.5, 900); this.tone(160, 55, 0.12, 'sine', 0.55); }
  heavyHit() { this.noise(0.16, 0.65, 700); this.tone(120, 38, 0.22, 'sine', 0.7); }
  whoosh() { this.noise(0.14, 0.25, 2400); }
  block() { this.tone(880, 620, 0.08, 'square', 0.16); this.tone(1320, 990, 0.06, 'square', 0.08); }
  fireball() { this.tone(520, 90, 0.4, 'sawtooth', 0.22); this.noise(0.35, 0.3, 1600); }
  burn() { this.tone(300, 700, 0.18, 'triangle', 0.2); }
  jump() { this.tone(280, 520, 0.12, 'sine', 0.12); }
  bell() { this.tone(1180, 1180, 0.5, 'sine', 0.3); this.tone(1770, 1770, 0.4, 'sine', 0.14, 0.02); }
  ko() { this.noise(0.7, 0.8, 420); this.tone(90, 28, 0.8, 'sine', 0.8); }
  overburn() { this.tone(220, 880, 0.35, 'sawtooth', 0.2); this.tone(440, 1760, 0.3, 'triangle', 0.14, 0.08); }

  // A slow forge-drum loop: low root notes with a sparse ember chime.
  // 8 steps a bar, 100 bpm, minor-key walk that never gets in the way.
  startMusic() {
    if (this.musicTimer !== null) return;
    const roots = [55, 55, 65.41, 49];
    const chime = [440, 523.25, 659.25, 523.25];
    this.musicTimer = window.setInterval(() => {
      if (!this.context || this.muted) return;
      const step = this.musicStep % 8;
      const bar = Math.floor(this.musicStep / 8) % 4;
      if (step === 0 || step === 4) {
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.type = 'triangle';
        osc.frequency.value = roots[bar];
        gain.gain.setValueAtTime(0.5, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.5);
        osc.connect(gain); gain.connect(this.musicGain);
        osc.start(); osc.stop(this.context.currentTime + 0.55);
      }
      if (step === 2 || step === 6) {
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.type = 'sine';
        osc.frequency.value = chime[(bar + step) % 4];
        gain.gain.setValueAtTime(0.22, this.context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 0.7);
        osc.connect(gain); gain.connect(this.musicGain);
        osc.start(); osc.stop(this.context.currentTime + 0.75);
      }
      this.musicStep++;
    }, 300);
  }
}
