// Synthesized WebAudio effects — no audio files, no network.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function sfx(kind) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { play: [523, 784], attack: [220, 110], hurt: [160, 90],
      heal: [659, 880], win: [523, 659, 784, 1046], lose: [392, 330, 262], draw: [440, 554] }[kind] || [440];
    notes.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = kind === "attack" ? "sawtooth" : "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.09 + 0.22);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.09); o.stop(ctx.currentTime + i * 0.09 + 0.24);
    });
  } catch (e) { /* audio is decoration only */ }
}
