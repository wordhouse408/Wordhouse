// Short, soft sounds for right and wrong answers, made in the browser (no files to download).
let ctx: AudioContext | null = null;
function tone(freqs: number[], gap: number, len: number, type: OscillatorType = 'sine') {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = ctx ?? new AC();
    const t0 = ctx.currentTime;
    freqs.forEach((f, i) => {
      const o = ctx!.createOscillator();
      const g = ctx!.createGain();
      o.type = type;
      o.frequency.value = f;
      const t = t0 + i * gap;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(ctx!.destination);
      o.start(t);
      o.stop(t + len + 0.02);
    });
  } catch {
    /* sound is optional */
  }
}
export const playRight = () => tone([660, 880], 0.09, 0.18);
export const playWrong = () => tone([300, 220], 0.12, 0.2, 'triangle');
export const playDone = () => tone([523, 659, 784, 1047], 0.11, 0.25);
