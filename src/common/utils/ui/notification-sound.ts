import { ElMessage, ElNotification } from 'element-plus';

type SoundKind = 'success' | 'error';

const SOUND_COOLDOWN_MS = 150;
let audioCtx: AudioContext | null = null;
const lastPlayedAt: Record<SoundKind, number> = {
  success: 0,
  error: 0,
};
let hooksInstalled = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  const Ctx =
    window.AudioContext ||
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!Ctx) return null;

  if (!navigator.userActivation?.hasBeenActive) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
  }

  return audioCtx;
}

function playToneSequence(
  notes: Array<{ freq: number; start: number; duration: number }>,
  type: OscillatorType,
  peakGain: number
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + note.start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.02);
    }
  } catch {
    // Ignore audio playback errors when browser blocks autoplay
  }
}

function canPlay(kind: SoundKind): boolean {
  const now = Date.now();
  if (now - lastPlayedAt[kind] < SOUND_COOLDOWN_MS) return false;
  lastPlayedAt[kind] = now;
  return true;
}

export function playSuccessSound(): void {
  if (!canPlay('success')) return;
  playToneSequence(
    [
      { freq: 587.33, start: 0, duration: 0.1 },
      { freq: 880, start: 0.09, duration: 0.16 },
    ],
    'sine',
    0.12
  );
}

export function playErrorSound(): void {
  if (!canPlay('error')) return;
  playToneSequence(
    [
      { freq: 392, start: 0, duration: 0.12 },
      { freq: 261.63, start: 0.11, duration: 0.2 },
    ],
    'triangle',
    0.14
  );
}

export function installNotificationSoundHooks(): void {
  if (hooksInstalled) return;
  hooksInstalled = true;

  const unlockAudio = () => {
    const ctx = getAudioContext();
    if (ctx?.state === 'suspended') void ctx.resume().catch(() => undefined);
  };
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio);

  const originalMsgSuccess = ElMessage.success;
  const originalMsgError = ElMessage.error;
  const originalNotifSuccess = ElNotification.success;
  const originalNotifError = ElNotification.error;

  ElMessage.success = ((options: any, context?: any) => {
    playSuccessSound();
    return originalMsgSuccess(options, context);
  }) as typeof ElMessage.success;

  ElMessage.error = ((options: any, context?: any) => {
    playErrorSound();
    return originalMsgError(options, context);
  }) as typeof ElMessage.error;

  ElNotification.success = ((options: any, context?: any) => {
    playSuccessSound();
    return originalNotifSuccess(options, context);
  }) as typeof ElNotification.success;

  ElNotification.error = ((options: any, context?: any) => {
    playErrorSound();
    return originalNotifError(options, context);
  }) as typeof ElNotification.error;
}
