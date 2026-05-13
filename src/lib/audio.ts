type SoundName = "click" | "flip" | "fail" | "complete" | "reveal";

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;

  if (!ctx) {
    try {
      const AudioContextCtor =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;

      if (!AudioContextCtor) return null;

      ctx = new AudioContextCtor();
    } catch {
      return null;
    }
  }

  return ctx;
}

/**
 * Must be called from a direct user gesture, e.g. button click.
 * Required by many browsers before audio can play.
 */
export async function unlockAudio(): Promise<void> {
  const audioCtx = getCtx();

  if (!audioCtx) return;

  try {
    if (audioCtx.state === "suspended") {
      await audioCtx.resume();
    }

    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    gain.gain.value = 0.0001;

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.01);
  } catch {
    // Audio unlock must never block the app.
  }
}

function tone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = "sine",
  gainValue = 0.05,
): void {
  const audioCtx = getCtx();

  if (!audioCtx) return;

  try {
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    gain.gain.value = gainValue;
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      audioCtx.currentTime + durationMs / 1000,
    );

    oscillator.connect(gain);
    gain.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + durationMs / 1000);
  } catch {
    // Ignore audio errors.
  }
}

export function playSound(name: SoundName): void {
  try {
    switch (name) {
      case "click":
        tone(520, 60, "sine", 0.035);
        break;

      case "flip":
        tone(720, 90, "triangle", 0.04);
        break;

      case "fail":
        tone(160, 180, "sawtooth", 0.035);
        break;

      case "complete":
        tone(660, 90, "sine", 0.04);
        window.setTimeout(() => tone(880, 120, "sine", 0.04), 90);
        break;

      case "reveal":
        tone(523, 90, "sine", 0.04);
        window.setTimeout(() => tone(659, 100, "sine", 0.04), 90);
        window.setTimeout(() => tone(784, 130, "sine", 0.045), 190);
        window.setTimeout(() => tone(1046, 180, "triangle", 0.04), 320);
        break;
    }
  } catch {
    // Audio must never break the game flow.
  }
}
