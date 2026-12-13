/**
 * Web Audio API sound effects and gentle Indian-inspired ambient music synthesizer.
 * Strictly initializes/resumes AudioContext only after a valid user interaction.
 */

type SfxName =
  | 'tap'
  | 'crit'
  | 'golden'
  | 'coin'
  | 'upgrade'
  | 'purchase'
  | 'manager'
  | 'trophy'
  | 'levelup'
  | 'aura'
  | 'bid'
  | 'celebrate'
  | 'hazard';

class SheruAudioEngine {
  private ctx: AudioContext | null = null;
  private soundOn = true;
  private musicOn = true;
  private unlocked = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  public configure(soundOn: boolean, musicOn: boolean): void {
    this.soundOn = soundOn;
    this.musicOn = musicOn;
    if (this.unlocked) {
      if (this.musicOn) {
        this.startMusicLoop();
      } else {
        this.stopMusicLoop();
      }
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    if (this.musicOn && !this.musicTimer) {
      this.startMusicLoop();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.09,
    delay = 0,
    slideTo?: number
  ): void {
    if (!this.soundOn || !this.unlocked || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Safe guard
    }
  }

  public play(name: SfxName): void {
    if (!this.soundOn || !this.unlocked) return;
    const jitter = 0.96 + Math.random() * 0.08;

    switch (name) {
      case 'tap':
        this.playTone(540 * jitter, 0.065, 'triangle', 0.08, 0, 780 * jitter);
        break;
      case 'crit':
        this.playTone(680 * jitter, 0.09, 'triangle', 0.11, 0, 1080);
        this.playTone(1040, 0.12, 'sine', 0.09, 0.04, 1380);
        break;
      case 'golden':
        this.playTone(784, 0.08, 'sine', 0.11, 0);
        this.playTone(1046, 0.09, 'sine', 0.11, 0.05);
        this.playTone(1318, 0.14, 'triangle', 0.11, 0.1);
        this.playTone(1568, 0.2, 'sine', 0.1, 0.15);
        break;
      case 'coin':
        this.playTone(987 * jitter, 0.07, 'sine', 0.08, 0);
        this.playTone(1318 * jitter, 0.12, 'sine', 0.08, 0.055);
        break;
      case 'upgrade':
        this.playTone(440, 0.08, 'triangle', 0.09, 0, 660);
        this.playTone(660, 0.12, 'triangle', 0.09, 0.06, 880);
        break;
      case 'purchase':
        this.playTone(523, 0.08, 'triangle', 0.1, 0);
        this.playTone(659, 0.08, 'triangle', 0.1, 0.06);
        this.playTone(784, 0.14, 'sine', 0.11, 0.12);
        break;
      case 'manager':
        this.playTone(392, 0.1, 'triangle', 0.1, 0);
        this.playTone(523, 0.1, 'triangle', 0.1, 0.08);
        this.playTone(659, 0.1, 'triangle', 0.1, 0.16);
        this.playTone(1046, 0.25, 'sine', 0.12, 0.24);
        break;
      case 'trophy':
        this.playTone(587, 0.1, 'sine', 0.1, 0);
        this.playTone(740, 0.1, 'sine', 0.1, 0.09);
        this.playTone(880, 0.12, 'sine', 0.11, 0.18);
        this.playTone(1174, 0.28, 'triangle', 0.11, 0.28);
        break;
      case 'levelup':
      case 'celebrate':
        [523, 659, 784, 1046, 1318].forEach((n, idx) => {
          this.playTone(n, 0.18, idx % 2 === 0 ? 'triangle' : 'sine', 0.1, idx * 0.075);
        });
        break;
      case 'aura':
        this.playTone(330, 0.2, 'sawtooth', 0.05, 0, 660);
        this.playTone(660, 0.25, 'triangle', 0.1, 0.08, 1320);
        this.playTone(990, 0.3, 'sine', 0.09, 0.16);
        break;
      case 'bid':
        this.playTone(620, 0.07, 'square', 0.05, 0);
        this.playTone(820, 0.09, 'triangle', 0.08, 0.05);
        break;
      case 'hazard':
        this.playTone(220, 0.16, 'sawtooth', 0.08, 0, 110);
        this.playTone(160, 0.2, 'sawtooth', 0.07, 0.1, 95);
        break;
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    // Gentle Raag Bhupali (pentatonic C-D-E-G-A) ambient pluck + tanpura drone
    const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicOn || !this.unlocked || !this.ctx || this.ctx.state !== 'running') return;
      try {
        const now = this.ctx.currentTime;
        const note = scale[this.musicStep % scale.length];

        // Soft sitar-like plucked melody note
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note, now);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.022, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.9);

        // Subtle tanpura fifth drone every 4 beats
        if (this.musicStep % 4 === 0) {
          const drone = this.ctx.createOscillator();
          const dGain = this.ctx.createGain();
          drone.type = 'sine';
          drone.frequency.setValueAtTime(130.81, now); // Low C
          dGain.gain.setValueAtTime(0.0001, now);
          dGain.gain.linearRampToValueAtTime(0.015, now + 0.35);
          dGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
          drone.connect(dGain);
          dGain.connect(this.ctx.destination);
          drone.start(now);
          drone.stop(now + 2.5);
        }

        this.musicStep += 1;
      } catch {
        // Ignore audio scheduling glitches
      }
    }, 680);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioEngine = new SheruAudioEngine();
