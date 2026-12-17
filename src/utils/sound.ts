// Old Internet Explorer's navigation "click", synthesized: two short bursts of filtered noise.
let audio: AudioContext | undefined;

export function navClick() {
  const ctx = (audio ??= new AudioContext());
  const len = ctx.sampleRate * 0.012;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  [0, 0.045].forEach((at) => {
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const band = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: 2500, Q: 1.5 });
    src
      .connect(band)
      .connect(new GainNode(ctx, { gain: 0.4 }))
      .connect(ctx.destination);
    src.start(ctx.currentTime + at);
  });
}
