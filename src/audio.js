// Render each layer once, on demand. Periodic envelopes keep the loop smooth.
function render(ctx, id) {
  const rate = 24000,
    duration = 24;
  const buffer = ctx.createBuffer(1, rate * duration, rate);
  const samples = buffer.getChannelData(0);
  const tau = 2 * Math.PI;
  const random = Math.random;
  let low = 0,
    mid = 0,
    deep = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate,
      phase = (t * tau) / duration;
    const white = random() * 2 - 1;
    low += 0.045 * (white - low);
    deep += 0.018 * (low - deep);
    mid += 0.32 * (white - mid);
    const swell = Math.sin(phase * 3 + Math.sin(phase));
    switch (id) {
      case 0:
        samples[i] = low * 0.48 + mid * 0.14 + white * 0.035;
        break;
      case 1:
        samples[i] = (low + mid * 0.14) * (0.54 + 0.38 * swell);
        break;
      case 2:
        samples[i] = low * 0.36 + mid * 0.05;
        break;
      case 3:
        samples[i] = deep * 1.2 + mid * 0.042;
        break;
      case 4:
        samples[i] =
          (deep * 1.22 + low * 0.26) *
          (0.75 + 0.38 * swell + 0.16 * Math.sin(phase * 7));
        break;
      case 5:
        samples[i] = mid * 0.19 + low * 0.46;
        break;
      case 6:
        samples[i] =
          deep *
          (0.22 +
            3 * Math.exp(-((t - 6) ** 2) / 4) +
            2 * Math.exp(-((t - 18) ** 2) / 8));
        break;
      case 7:
        samples[i] = low * 0.25;
        break;
    }
  }
  function event(start, length, fn) {
    const offset = Math.floor(start * rate);
    for (let j = 0; j < length * rate; j++) {
      samples[(offset + j) % samples.length] += fn(
        j / rate,
        j / (length * rate),
      );
    }
  }
  if (id === 2)
    for (let n = 0; n < 15; n++) {
      const start = random() * duration,
        freq = 1350 + random() * 1400;
      for (let j = 0; j < 2 + random() * 3; j++)
        event(
          start + j * 0.24,
          0.17,
          (t, u) =>
            0.08 *
            Math.sin(Math.PI * u) ** 2 *
            Math.sin(tau * t * (freq + 420 * u - 520 * u * u + j * 90)),
        );
    }
  if (id === 3)
    for (let n = 0; n < 460; n++) {
      const amp = random() ** 4 * 0.64;
      event(
        random() * duration,
        0.055,
        (_, u) => amp * (random() - 0.5) * Math.exp(-u * 8),
      );
    }
  if (id === 5)
    for (let n = 0; n < 1600; n++) {
      const freq = 300 + random() * 1150;
      event(
        random() * duration,
        0.046,
        (t, u) =>
          0.06 *
          Math.sin(Math.PI * u) *
          Math.sin(tau * t * freq * (1 + 0.21 * u)),
      );
    }
  if (id === 7)
    for (let j = 0; j < 48; j++) {
      for (let k = 0; k < 4; k++)
        event(
          j * 0.5 + k * 0.056,
          0.045,
          (t, u) =>
            0.024 *
            Math.sin(tau * t * (3850 + 100 * u)) *
            Math.sin(Math.PI * u),
        );
    }
  for (let i = 0; i < 500; i++) {
    samples[i] *= i / 500;
    samples[samples.length - 1 - i] *= i / 500;
  }
  return buffer;
}

let ctx, master, stop;
const gains = [];
export function play(levels, volume, playing) {
  if (!ctx) {
    if (!playing) return;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }
  clearTimeout(stop);
  if (playing) ctx.resume();
  else stop = setTimeout(() => ctx.suspend(), 400);
  levels.forEach((level, id) => {
    if (level && !gains[id]) {
      const source = ctx.createBufferSource();
      source.buffer = render(ctx, id);
      source.loop = true;
      gains[id] = ctx.createGain();
      gains[id].gain.value = 0;
      source.connect(gains[id]).connect(master);
      source.start();
    }
    gains[id]?.gain.setTargetAtTime(level / 100, ctx.currentTime, 0.04);
  });
  master.gain.setTargetAtTime(
    playing ? volume / 100 : 0,
    ctx.currentTime,
    0.04,
  );
}
