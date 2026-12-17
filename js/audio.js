let ac,
  bus,
  soundOn = false,
  audioTick = 0,
  silentUntil = 0;
function tone(hz, to, len, gain, lag = 0, shape = 'sine') {
  if (!soundOn) return;
  let t = ac.currentTime + lag,
    o = ac.createOscillator(),
    g = ac.createGain();
  o.type = shape;
  o.frequency.setValueAtTime(hz, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + len * 0.15);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g);
  g.connect(bus);
  o.start(t);
  o.stop(t + len + 0.03);
}
function noise(freq, volume, duration, loop = false) {
  if (!soundOn) return;
  let b = ac.createBuffer(1, Math.floor(ac.sampleRate * duration), ac.sampleRate),
    a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++)
    a[i] = (Math.random() * 2 - 1) * (loop ? 1 : Math.sin((Math.PI * i) / a.length) ** 0.45);
  let o = ac.createBufferSource(),
    g = ac.createGain(),
    f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  f.Q.value = 0.72;
  o.buffer = b;
  o.loop = loop;
  g.gain.value = volume;
  o.connect(f);
  f.connect(g);
  g.connect(bus);
  o.start();
}
function pulse() {
  tone(76, 33, 0.36, 0.22);
  tone(71, 36, 0.32, 0.13, 0.24);
}
function dove() {
  tone(710, 1130, 0.45, 0.05);
  tone(1150, 721, 0.63, 0.038, 0.4);
}
function matchSound() {
  noise(3800, 0.35, 0.18);
  noise(1250, 0.21, 0.58);
  tone(230, 47, 0.5, 0.04);
}
function volume() {
  if (!bus) return;
  let t = ac.currentTime,
    delay = Math.max(0, (silentUntil - Date.now()) / 1000);
  bus.gain.cancelScheduledValues(t);
  bus.gain.setValueAtTime(soundOn && !delay ? 0.55 : 0, t);
  if (soundOn && delay) bus.gain.setTargetAtTime(0.55, t + delay, 0.17);
}
$('sound').onclick = async () => {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      bus = ac.createGain();
      bus.connect(ac.destination);
      soundOn = true;
      for (let hz of [49, 50.3, 100]) {
        let o = ac.createOscillator(),
          g = ac.createGain();
        o.frequency.value = hz;
        g.gain.value = 0.032;
        o.connect(g);
        g.connect(bus);
        o.start();
      }
      noise(310, 0.12, 5, true);
      noise(1350, 0.012, 6, true);
      setInterval(() => {
        if (!soundOn) return;
        audioTick++;
        ambience();
        if (audioTick % 3 === 0 && [4, 5, 12, 13, 14].includes(state.scene)) {
          let f = 120 + Math.random() * 140;
          tone(f, f * 1.8, 0.26, 0.04);
          tone(f * 0.86, f * 1.25, 0.25, 0.028, 0.36);
        }
        if (state.san < 40 || state.oil < 24 || state.sight > 57 || state.phase === 'choice') pulse();
      }, 1650);
    } else soundOn = !soundOn;
    volume();
    if (soundOn) {
      await ac.resume();
      matchSound();
    } else await ac.suspend();
    $('sound').innerHTML = icon(soundOn ? 'audio' : 'mute') + (soundOn ? '关闭声音' : '开启声音');
  } catch (e) {
    soundOn = false;
    toast('此浏览器未能启动音频');
  }
};
$('ghost').innerHTML = svg(
  '-220 -250 440 600',
  '<g fill="#040c0e" stroke="#102022" stroke-width="3"><path d="M-130 350Q-103 185 -97 68Q-93 9 -30 2L-30 -19Q-67 -59 -43 -105Q-20 -144 15 -131Q57 -119 52 -66L34 -12Q110 0 111 83L144 350Z"/>' +
    times(
      2,
      (j) =>
        '<g transform="scale(' +
        (j ? -1 : 1) +
        ' 1)"><path d="M10 -64Q25 -80 36 -70Q31 -53 10 -64" fill="#91a9aa"/>' +
        times(
          7,
          (i) => '<path d="M' + (37 - i) + ' ' + (-77 + 9 * i) + 'q35 2 15 34q7 -20 -19 -20"/>',
        ) +
        times(
          5,
          (i) =>
            '<path d="M' +
            10 * i +
            ' -30 Q' +
            (15 * i - 50) +
            ' 60 ' +
            (60 + i * 12) +
            ' 100T' +
            (125 + i * 10) +
            ' 204Q155 111 79 94T' +
            i * 11 +
            ' -30"/>',
        ) +
        '</g>',
    ) +
    '</g>',
);
let ruinTimer, clearTimer;
function apparition() {
  silentUntil = Date.now() + 3000;
  volume();
  if (state.calm) return;
  document.body.style.setProperty(
    '--entity',
    'url("' +
      asset(state.phase === 'choice' || state.ending === 'eyes' ? 'portraits/23' : 'portraits/11') +
      '")',
  );
  document.body.classList.add('haunt');
  clearInterval(ruinTimer);
  clearTimeout(clearTimer);
  let glyphs = '井卌#夊※刈川≋巛‰',
    j = 0;
  let e = $('corrupt'),
    t = e ? e.textContent : '';
  ruinTimer = setInterval(() => {
    if (!e || !e.isConnected || j >= t.length) return clearInterval(ruinTimer);
    e.textContent =
      Array.from({ length: ++j }, (_, i) => Array.from(glyphs)[i % 10]).join('') + t.slice(j);
  }, 85);
  clearTimer = setTimeout(() => {
    clearInterval(ruinTimer);
    document.body.classList.remove('haunt');
    if (e) e.textContent = t;
  }, 3300);
}
// Non-looping procedural Foley. Each bed fades out on leaving its location.
let bed,
  bedName = '';
function fx(name) {
  if (!soundOn) return;
  switch (name) {
    case 'step':
      noise(320, 0.27, 0.105);
      tone(91, 40, 0.13, 0.08);
      break;
    case 'wood':
      tone(146, 74, 0.19, 0.12);
      noise(540, 0.19, 0.16);
      break;
    case 'splash':
      noise(670, 0.2, 0.38);
      tone(211, 428, 0.26, 0.04);
      break;
    case 'door':
      tone(128, 222, 0.83, 0.043, 0, 'triangle');
      noise(180, 0.38, 0.48);
      break;
    case 'paper':
      noise(2700, 0.12, 0.26);
      break;
    case 'metal':
      tone(1420, 1330, 0.5, 0.035);
      tone(760, 735, 0.46, 0.04, 0.04);
      break;
    case 'crow':
      tone(605, 330, 0.47, 0.026, 0, 'sawtooth');
      tone(537, 318, 0.36, 0.019, 0.48, 'sawtooth');
      break;
    case 'whisper':
      noise(910, 0.125, 1.8);
      noise(2450, 0.046, 1.1);
      break;
    case 'bell':
      for (let f of [139, 278, 416, 625, 836]) tone(f, f * 0.994, 4, 0.052);
      break;
    case 'fire':
      noise(1680, 0.093, 0.09);
      tone(103, 80, 0.06, 0.042);
      break;
    case 'pigeon':
      noise(860, 0.18, 0.53);
      dove();
      break;
  }
}
function soundscape(name) {
  if (!soundOn || name === bedName) return;
  bedName = name;
  if (bed) {
    bed.g.gain.setTargetAtTime(0, ac.currentTime, 0.28);
    bed.source.stop(ac.currentTime + 1.6);
    bed = null;
  }
  if (!name) return;
  const [freq, amplitude] = {
    rain: [3400, 0.053],
    wind: [550, 0.091],
    fire: [219, 0.12],
    water: [720, 0.1],
    night: [170, 0.136],
    home: [390, 0.045],
  }[name];
  let b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate),
    a = b.getChannelData(0);
  for (let i = 0; i < a.length; i++)
    a[i] = (Math.random() * 2 - 1) * (0.74 + 0.21 * Math.sin((2 * Math.PI * i) / a.length));
  let source = ac.createBufferSource(),
    filter = ac.createBiquadFilter(),
    g = ac.createGain();
  source.buffer = b;
  source.loop = true;
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.81;
  g.gain.value = 0;
  g.gain.setTargetAtTime(amplitude, ac.currentTime, 0.45);
  source.connect(filter);
  filter.connect(g);
  g.connect(bus);
  source.start();
  bed = { g, source };
}
function ambience() {
  let n = state.scene;
  if ($('cinema')) return;
  let profile =
    [
      'rain',
      'fire',
      'night',
      'wind',
      'water',
      'wind',
      'fire',
      'home',
      'rain',
      'fire',
      'rain',
      'home',
      'night',
      'water',
      'wind',
    ][n] || ($('plate') ? 'wind' : 'home');
  soundscape(profile);
  if (profile === 'fire') fx('fire');
  if (state.san < 40) {
    tone(4110, 3990, 1.2, 0.006);
    if (audioTick % 3 === 0) fx('whisper');
  } else if (profile === 'wind' && audioTick % 9 === 0) fx('crow');
  else if (profile === 'night' && audioTick % 6 === 0) fx('bell');
}
