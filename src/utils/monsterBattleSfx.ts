let battleAudioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!battleAudioCtx) battleAudioCtx = new Ctx();
  if (battleAudioCtx.state === 'suspended') {
    void battleAudioCtx.resume();
  }
  return battleAudioCtx;
}

function playOsc(
  ctx: AudioContext,
  freq: number,
  endFreq: number,
  startOffset: number,
  dur: number,
  vol: number,
  type: OscillatorType = 'triangle'
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur + 0.03);
}

/**
 * Synthesized 60fps-friendly RPG combat sound effects via Web Audio API.
 */
export function playBattleSfx(
  kind:
    | 'charge'
    | 'slash'
    | 'sakura'
    | 'ice'
    | 'shield'
    | 'thunder'
    | 'dragon'
    | 'starfall'
    | 'phoenix'
    | 'monsterHit'
    | 'bossUlt'
    | 'blocked'
    | 'victory'
    | 'defeat',
  enabled = true
): void {
  if (!enabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  if (kind === 'charge') {
    playOsc(ctx, 440, 660, 0, 0.12, 0.06, 'triangle');
    playOsc(ctx, 554, 880, 0.08, 0.16, 0.065, 'sine');
    return;
  }
  if (kind === 'slash') {
    playOsc(ctx, 1180, 240, 0, 0.16, 0.09, 'sawtooth');
    playOsc(ctx, 620, 140, 0.06, 0.14, 0.07, 'triangle');
    return;
  }
  if (kind === 'sakura') {
    playOsc(ctx, 880, 1320, 0, 0.16, 0.06, 'sine');
    playOsc(ctx, 1174, 1568, 0.08, 0.18, 0.055, 'triangle');
    playOsc(ctx, 1396, 2093, 0.16, 0.22, 0.05, 'sine');
    return;
  }
  if (kind === 'starfall') {
    playOsc(ctx, 1760, 440, 0, 0.22, 0.085, 'triangle');
    playOsc(ctx, 1320, 320, 0.09, 0.22, 0.08, 'sawtooth');
    playOsc(ctx, 988, 196, 0.18, 0.26, 0.09, 'sawtooth');
    playOsc(ctx, 2093, 1046, 0.24, 0.3, 0.06, 'sine');
    return;
  }
  if (kind === 'bossUlt') {
    playOsc(ctx, 160, 48, 0, 0.42, 0.14, 'sawtooth');
    playOsc(ctx, 310, 62, 0.06, 0.36, 0.12, 'square');
    playOsc(ctx, 640, 96, 0.18, 0.32, 0.11, 'sawtooth');
    return;
  }
  if (kind === 'ice') {
    playOsc(ctx, 1320, 880, 0, 0.14, 0.065, 'sine');
    playOsc(ctx, 1760, 1046, 0.05, 0.18, 0.06, 'triangle');
    playOsc(ctx, 2093, 1568, 0.11, 0.2, 0.045, 'sine');
    return;
  }
  if (kind === 'thunder') {
    playOsc(ctx, 980, 110, 0, 0.14, 0.11, 'sawtooth');
    playOsc(ctx, 420, 74, 0.06, 0.28, 0.1, 'square');
    playOsc(ctx, 1480, 260, 0.02, 0.12, 0.07, 'triangle');
    return;
  }
  if (kind === 'phoenix') {
    playOsc(ctx, 523, 1046, 0, 0.2, 0.08, 'triangle');
    playOsc(ctx, 659, 1318, 0.07, 0.24, 0.085, 'sine');
    playOsc(ctx, 320, 110, 0.14, 0.34, 0.095, 'sawtooth');
    playOsc(ctx, 1568, 2093, 0.22, 0.28, 0.065, 'sine');
    return;
  }
  if (kind === 'dragon') {
    playOsc(ctx, 220, 92, 0, 0.36, 0.11, 'sawtooth');
    playOsc(ctx, 523, 1046, 0.04, 0.22, 0.08, 'triangle');
    playOsc(ctx, 980, 140, 0.18, 0.28, 0.09, 'sawtooth');
    return;
  }
  if (kind === 'shield') {
    playOsc(ctx, 523, 784, 0, 0.18, 0.075, 'sine');
    playOsc(ctx, 659, 988, 0.09, 0.22, 0.08, 'sine');
    playOsc(ctx, 1046, 1318, 0.18, 0.28, 0.065, 'triangle');
    return;
  }
  if (kind === 'monsterHit') {
    playOsc(ctx, 190, 68, 0, 0.22, 0.11, 'sawtooth');
    playOsc(ctx, 140, 52, 0.09, 0.24, 0.09, 'square');
    return;
  }
  if (kind === 'blocked') {
    playOsc(ctx, 360, 480, 0, 0.12, 0.065, 'triangle');
    playOsc(ctx, 720, 540, 0.05, 0.14, 0.055, 'sine');
    return;
  }
  if (kind === 'victory') {
    playOsc(ctx, 523.25, 523.25, 0, 0.14, 0.085, 'triangle');
    playOsc(ctx, 659.25, 659.25, 0.11, 0.14, 0.09, 'triangle');
    playOsc(ctx, 783.99, 783.99, 0.22, 0.16, 0.095, 'triangle');
    playOsc(ctx, 1046.5, 1046.5, 0.34, 0.42, 0.11, 'sine');
    return;
  }
  if (kind === 'defeat') {
    playOsc(ctx, 330, 294, 0, 0.2, 0.075, 'sine');
    playOsc(ctx, 277, 220, 0.18, 0.24, 0.075, 'sine');
    playOsc(ctx, 207, 146, 0.38, 0.36, 0.08, 'triangle');
  }
}
