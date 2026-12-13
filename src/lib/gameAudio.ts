const STORAGE_KEY = 'swadsangwari_games_v1';

export interface GameRecords {
  muted: boolean;
  playerName: string;
  thaliBestScore: number;
  memoryBestMovesEasy: number | null;
  memoryBestMovesClassic: number | null;
  tttWins: number;
  tttDraws: number;
  tttLosses: number;
}

const DEFAULT_RECORDS: GameRecords = {
  muted: false,
  playerName: '',
  thaliBestScore: 0,
  memoryBestMovesEasy: null,
  memoryBestMovesClassic: null,
  tttWins: 0,
  tttDraws: 0,
  tttLosses: 0,
};

export function loadGameRecords(): GameRecords {
  if (typeof window === 'undefined') return DEFAULT_RECORDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_RECORDS;
    return { ...DEFAULT_RECORDS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_RECORDS;
  }
}

export function saveGameRecords(patch: Partial<GameRecords>): GameRecords {
  const next = { ...loadGameRecords(), ...patch };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => undefined);
  }
  return audioCtx;
}

export type SoundCue = 'click' | 'flip' | 'match' | 'catch' | 'hurt' | 'win';

export function playGameSound(cue: SoundCue, muted: boolean) {
  if (muted) return;
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const tone = (
      freq: number,
      duration: number,
      type: OscillatorType = 'sine',
      delay = 0,
      peak = 0.06
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.exponentialRampToValueAtTime(peak, now + delay + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    switch (cue) {
      case 'click':
        tone(520, 0.07, 'triangle', 0, 0.04);
        break;
      case 'flip':
        tone(420, 0.08, 'sine', 0, 0.045);
        break;
      case 'catch':
        tone(587.33, 0.09, 'sine', 0, 0.055);
        tone(880, 0.11, 'sine', 0.055, 0.05);
        break;
      case 'match':
        tone(523.25, 0.12, 'triangle', 0, 0.055);
        tone(659.25, 0.14, 'triangle', 0.07, 0.055);
        break;
      case 'hurt':
        tone(190, 0.16, 'sawtooth', 0, 0.05);
        tone(140, 0.18, 'sawtooth', 0.08, 0.04);
        break;
      case 'win':
        tone(523.25, 0.14, 'triangle', 0, 0.06);
        tone(659.25, 0.14, 'triangle', 0.09, 0.06);
        tone(783.99, 0.18, 'triangle', 0.18, 0.06);
        tone(1046.5, 0.28, 'sine', 0.27, 0.07);
        break;
    }
  } catch {
    // Audio playback skipped safely
  }
}
