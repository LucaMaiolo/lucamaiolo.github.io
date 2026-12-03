// The LM/OS start-up chime. It is synthesized in the browser with Web Audio, so there is no
// audio file to download and nothing borrowed: a quick rising bell arpeggio that settles on a
// warm E major 9 pad, about three seconds long.

const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);

// a short noise tail, so the chime sounds like it is in a room rather than in a box
function room(ctx, seconds = 2.2) {
  const rate = ctx.sampleRate, len = Math.floor(rate * seconds), buf = ctx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  const conv = ctx.createConvolver(); conv.buffer = buf; return conv;
}

// a soft FM bell: one sine nudging another
function bell(ctx, out, midi, at, len, level) {
  const car = ctx.createOscillator(), mod = ctx.createOscillator(), modGain = ctx.createGain(), amp = ctx.createGain();
  car.frequency.value = hz(midi); mod.frequency.value = hz(midi) * 2;
  modGain.gain.setValueAtTime(hz(midi) * 0.9, at); modGain.gain.exponentialRampToValueAtTime(1, at + len);
  amp.gain.setValueAtTime(0.0001, at); amp.gain.exponentialRampToValueAtTime(level, at + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + len);
  mod.connect(modGain).connect(car.frequency); car.connect(amp).connect(out);
  car.start(at); mod.start(at); car.stop(at + len + 0.05); mod.stop(at + len + 0.05);
}

// a pad voice: two slightly detuned saws through a filter that opens and closes
function pad(ctx, out, midi, at, len, level) {
  const f = ctx.createBiquadFilter(), amp = ctx.createGain();
  f.type = 'lowpass'; f.Q.value = 0.7;
  f.frequency.setValueAtTime(350, at); f.frequency.linearRampToValueAtTime(2600, at + 0.7); f.frequency.exponentialRampToValueAtTime(500, at + len);
  amp.gain.setValueAtTime(0.0001, at); amp.gain.exponentialRampToValueAtTime(level, at + 0.35);
  amp.gain.setValueAtTime(level, at + len * 0.45); amp.gain.exponentialRampToValueAtTime(0.0001, at + len);
  f.connect(amp).connect(out);
  for (const det of [-7, 7]) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(midi); o.detune.value = det;
    o.connect(f); o.start(at); o.stop(at + len + 0.05);
  }
}

/** Schedules the chime on `ctx` starting at time `t0`. Returns its length in seconds. */
export function scheduleJingle(ctx, dest, t0) {
  const master = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), verb = room(ctx);
  master.gain.value = 1.4; dry.gain.value = 0.8; wet.gain.value = 0.35;
  dry.connect(master); verb.connect(wet).connect(master); master.connect(dest);
  const bus = ctx.createGain(); bus.connect(dry); bus.connect(verb);

  // E4 B4 E5 G#5 D#6: up the chord, landing on the major seventh
  [64, 71, 76, 80, 87].forEach((n, i) => bell(ctx, bus, n, t0 + i * 0.085, 1.6, i === 4 ? 0.16 : 0.12));
  // the pad blooms under the last bell
  const p = t0 + 0.34;
  [52, 59, 63, 66, 68, 71].forEach((n) => pad(ctx, bus, n, p, 2.6, 0.035));
  // a round low E to sit it on
  const sub = ctx.createOscillator(), subAmp = ctx.createGain();
  sub.frequency.value = hz(40);
  subAmp.gain.setValueAtTime(0.0001, p); subAmp.gain.exponentialRampToValueAtTime(0.18, p + 0.08); subAmp.gain.exponentialRampToValueAtTime(0.0001, p + 2.2);
  sub.connect(subAmp).connect(bus); sub.start(p); sub.stop(p + 2.3);
  return 0.34 + 2.6 + 0.6;
}

let ctx = null;

/** Call this inside a key or tap handler: browsers only let sound start from a user's press. */
export function unlockAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') ctx.resume();
    // older Safari only unlocks once something has actually played inside the press
    const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);
    return true;
  } catch (e) { return false; }
}

/** Plays the chime, if audio was unlocked by an earlier press. */
export function playJingle() {
  if (!ctx) return;
  try { scheduleJingle(ctx, ctx.destination, ctx.currentTime + 0.03); } catch (e) { /* no sound is fine */ }
}
