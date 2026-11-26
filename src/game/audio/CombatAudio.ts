class CombatAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  public isBgmPlaying: boolean = false;

  private unlock() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // 启动/停止中东史诗风程序化背景氛围乐（Hijaz / Phrygian Dominant 音阶）
  public toggleAmbientBgm(): boolean {
    this.unlock();
    if (!this.ctx) return false;

    if (this.isBgmPlaying) {
      if (this.bgmTimer) window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
      this.isBgmPlaying = false;
      return false;
    }

    this.isBgmPlaying = true;
    // D Phrygian Dominant 频率表: D3, Eb3, F#3, G3, A3, Bb3, C4, D4
    const scale = [146.83, 155.56, 185.0, 196.0, 220.0, 233.08, 261.63, 293.66];
    let step = 0;

    const playNote = () => {
      if (!this.ctx || !this.isBgmPlaying) return;
      const now = this.ctx.currentTime;

      // 1. 低音持续 Drone (D2)
      if (step % 4 === 0) {
        const drone = this.ctx.createOscillator();
        const dGain = this.ctx.createGain();
        drone.type = 'triangle';
        drone.frequency.setValueAtTime(73.42, now);
        dGain.gain.setValueAtTime(0.001, now);
        dGain.gain.linearRampToValueAtTime(0.05, now + 0.8);
        dGain.gain.exponentialRampToValueAtTime(0.001, now + 3.8);
        drone.connect(dGain);
        dGain.connect(this.ctx.destination);
        drone.start(now);
        drone.stop(now + 3.9);
      }

      // 2. 乌德琴/竖琴拨弦旋律
      const noteFreq = scale[(step * 3 + Math.floor(Math.random() * 2)) % scale.length];
      const pluck = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const pGain = this.ctx.createGain();

      pluck.type = 'sawtooth';
      pluck.frequency.setValueAtTime(noteFreq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(240, now + 1.1);

      pGain.gain.setValueAtTime(0.045, now);
      pGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.2);

      pluck.connect(filter);
      filter.connect(pGain);
      pGain.connect(this.ctx.destination);

      pluck.start(now);
      pluck.stop(now + 1.25);

      step++;
    };

    playNote();
    this.bgmTimer = window.setInterval(playNote, 950);
    return true;
  }

  public playSlash() {
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.18);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playHolyFire() {
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.35);
    osc2.frequency.setValueAtTime(330, now);
    osc2.frequency.exponentialRampToValueAtTime(880, now + 0.35);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.42);
    osc2.stop(now + 0.42);
  }

  public playShieldBlessing() {
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(392, now);
    osc.frequency.setValueAtTime(523.25, now + 0.1);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }

  public playEnemyImpact() {
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.32);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }
}

export const combatAudio = new CombatAudioEngine();
