'use strict';
const paths = {
  left: 'M21 12H3l6-6m-6 6 6 6',
  right: 'M3 12h18l-6-6m6 6-6 6',
  x: 'M5 5l14 14M19 5 5 19',
  nib: 'M3 21l3-11 9-6 5 5-6 9zM14 5l2-3 6 6-3 2M3 21l7-7m1-3a1.5 1.5 0 1 0 .01 0',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M4.8 8l4.3.5M4.8 11l4.3.5M19 8l-4.3.5M19 11l-4.3.5',
  file: 'M5 2h10l4 4v16H5zM15 2v5h4M8 10h8M8 14h8M8 18h5',
  history: 'M3 12a9 9 0 1 0 2-5L3 9m0-5v5h5m4-2v6l3 2',
  gear: 'M10 2h4l.5 2.8 2 .8 2.5-1.3 2 3-1.9 2 .6 2 2.3 1-.7 3.4-2.6.1-1.3 1.9.7 2.5-3.4 1.5-1.4-2h-2.6l-1.4 2-3.4-1.5.7-2.5-1.3-1.9-2.6-.1-.7-3.4 2.3-1 .6-2-1.9-2 2-3 2.5 1.3 2-.8zM12 8.4a3.6 3.6 0 1 0 .01 0',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
  music: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q6 7 0 14',
  bottle: 'M8 3h8v3H8zM9 6v3l-5 3v8l2 2h12l2-2v-8l-5-3V6M4 13h16M7 16v3h10v-3M6 11h12',
  eye: 'M1 12Q12-1 23 12 12 25 1 12M12 8a4 4 0 1 0 .01 0M12 4V1M5 6 3 3m16 3 2-3',
  crest:
    'M12 1 14 4l7 2-1 9q-2 5-8 8-6-3-8-8L3 6l7-2zM12 3q3 3 7 4l-1 8-6 6-6-6-1-8q4-1 7-4M8 16q1-6 6-9l2 1-1 5-4 1-3 3 5-7M2 9 0 6m22 3 2-3M3 16l-3-4m21 4 3-4M6 20l-4-2m16 2 4-2',
  tick: 'M4 12l5 5L20 6',
};
function glyph(id) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
    (id === 'crest' ? '.78' : '1.5') +
    '" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    paths[id] +
    '"/></svg>'
  );
}
const fleur =
  '<svg class="fleur" viewBox="0 0 254 21" aria-hidden="true" fill="none" stroke="currentColor"><path d="M0 11H88q11-12 17 0t15 0Q95-7 95 9q0 8 6 4M10 14H85M254 11H166q-11-12-17 0t-15 0q25-18 25-2 0 8-6 4M244 14H169M112 8Q127 18 127 2q0 16 15 6M127 5l6 6-6 8-6-8z"/><path fill="currentColor" d="M127 8l3 3-3 4-3-4zM89 11l-6-2-5 2 5 2zM165 11l6-2 5 2-5 2z"/></svg>';
const john =
  '<svg class="signature" viewBox="0 0 166 50" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-label="John Scott"><path d="M3 23C2 14 44 6 41 11S24 50 9 45c-9-5 20-13 28-20-7 6-3 13 4 3 4-7-5-7-1-3s9-6 20-19C54 18 49 20 43 34q17-20 9-6t11-5l-5 10q14-17 9-7t12-1M107 14c9-15-20-4-23 4s24 1 18 8-24 14-25 8 24-8 37-13c-3-5-15 10-6 9 5 0 12-9 14-10-7 4-9 15 0 6q6-8-1-6c4 11 17-11 21-16l-13 19c-10 17 16-5 24-19-21 32-15 25 5 16M124 17l39-6M60 42q56-14 98-13M96 41l43-8"/></svg>';
function penArt(i) {
  let barbs = '';
  for (let j = 1; j <= 45; j++) {
    const y = 16 + 3.16 * j,
      x = 31 + 26 * (1 - j / 46) ** 2;
    const w = Math.sin((j / 46) * Math.PI) ** 0.63;
    barbs += '<path d="M' + x + ' ' + y + 'l' + -23 * w + ' -19m' + 23 * w + ' 19l' + 16 * w + ' -18"/>';
  }
  return (
    '<svg viewBox="0 0 68 209" class="penArt pen' +
    i +
    '" aria-hidden="true" stroke-linejoin="round">' +
    (i === 0
      ? '<path d="M32 177Q-2 135 11 87L7 93Q12 34 63 2Q50 36 52 81L46 83 51 87Q55 117 32 177" fill="#f6ead0" stroke="#634630"/><g stroke="#745645" opacity=".65" stroke-width=".8">' +
        barbs +
        '</g><path d="M58 13Q30 66 33 189" stroke="#866448" stroke-width="4" fill="none"/><path d="M58 13Q29 66 32 189" stroke="#fff1ce" stroke-width="2" fill="none"/>'
      : i === 1
        ? '<path d="M34 3l10 18-3 137 4 9-5 20H28l-5-20 4-9-3-137Z" fill="#8c694e" stroke="#382414"/><path d="M30 19v132m0 14v15" stroke="#e0bc8b" stroke-width="4"/><path d="M39 20v134" stroke="#483322" stroke-width="3"/><path stroke="#f0d6a2" d="M24 25h20M24 29h20M23 165h22M24 169h20M28 178h12"/>'
        : '<path d="M31 180Q35 72 13 30C-3 3 23-2 32 12 44-1 61 4 52 29Q38 67 39 180l-7 22z" fill="#f0e3c5" stroke="#476474"/><path d="M23 21Q39 47 35 176m-5-67 8-10m-9 3 9-10" stroke="#947b5c" stroke-width="2" fill="none"/>') +
    '<path d="M28 183h12l-1 12-6 13-5-13z" fill="#b59662" stroke="#382515"/><path d="M33 205v-10" stroke="#1c1b1a"/><circle cx="33" cy="194" r="2" fill="#211912"/></svg>'
  );
}
function plate(i) {
  const portrait = i >= 8,
    col = portrait ? 3 : 2,
    n = i % (col * col);
  const pos = (j) => (j * 100) / (col - 1) + '%';
  return (
    '<div role="img" aria-label="' +
    (portrait ? '人物铜版肖像' : '汉威克铜版插画') +
    '" class="plate ' +
    (portrait ? 'faces' : i < 4 ? 'scenes' : 'stories') +
    '" style="background-position:' +
    pos(portrait ? (i - 8) % 3 : n % 2) +
    ' ' +
    pos(Math.floor((portrait ? i - 8 : n) / col)) +
    '"></div>'
  );
}
// Each signature has a different ductus, slant and terminal stroke.
function scriptSample(i) {
  const shape = [
    'M5 28Q20 4 25 13T10 26q17-4 25-14L26 31l16-13q-6 15 4 5t9 1q8-17 4 2t12-6l12-16q-26 42 3 18l10-9q-18 26 10 7l8-8q-12 24 9 9l10-7',
    'M0 29C19-3 32 9 7 26L38 4 22 30 55 3C18 53 68-1 58 20Q42 47 69 16C62 36 75 23 81 13Q69 38 94 14C60 66 59 18 110 19S109 30 128 11L138 4',
    'M9 32 34 4 24 34 37 21 18 24 54 16 39 29 61 17 66 5 53 26 75 19 62 31 86 20 75 31 117 18 111 35 102 29',
    'M3 20C39-3 24 11 8 15Q25 13 10 26T38 15Q33 36 47 20q14-8 3 4t12-4q-7 14 8 3t4 5q20-6 23-5c-14 16 8 6 23 3',
    'M15 36 23 3 45 5M12 17 39 15 33 30 51 12Q38 36 63 19T79 30L87 4 84 33 117 19 114 36',
    'M11 22C49-12 37 11 7 31Q29 29 50 21c18-14-23 14 6 6q19-16 17-5t14 0T103 21C127 3 146 23 90 36',
    'M9 4L19 31Q30-1 8 13L47 27 38 7 52 29 66 14 72 33 60 29 88 19 88 5 111 28 123 15 132 32',
  ];
  return (
    '<svg class="script" viewBox="0 0 140 43" fill="none" stroke="currentColor" stroke-width="' +
    [1.6, 1.8, 2.5, 1.3, 2.2, 1.2, 2][i] +
    '"><path d="' +
    shape[i] +
    '"/>' +
    (i === 6 ? '<path stroke-dasharray="1 6 2 9" d="M11 25l68-10 40 12M20 19l54 13"/>' : '') +
    '</svg>'
  );
}
let ctx, volume;
function noise(type) {
  if (!ctx || !volume) return;
  const [len, from, to, v] = {
    turn: [0.27, 500, 110, 0.082],
    wet: [0.35, 680, 90, 0.075],
    tap: [0.12, 540, 145, 0.09],
    sink: [0.8, 720, 70, 0.075],
    pen: [1.19, 1700, 680, 0.06],
    lake: [1.5, 365, 115, 0.083],
    stamp: [0.31, 235, 55, 0.21],
    dry: [0.37, 2550, 450, 0.05],
  }[type];
  const t = ctx.currentTime,
    source = ctx.createBufferSource(),
    sound = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
  const data = sound.getChannelData(0);
  for (let j = 0; j < data.length; j++)
    data[j] =
      (Math.random() * 2 - 1) *
      (type === 'pen' || type === 'lake' ? 0.3 + 0.7 * Math.abs(Math.sin((j / ctx.sampleRate) * 26)) : 1);
  const filter = ctx.createBiquadFilter(),
    g = ctx.createGain();
  source.buffer = sound;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  source.connect(filter).connect(g).connect(volume);
  source.start();
}
function toggleSound() {
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return flash('此浏览器无法开启声音');
    ctx = new Audio();
    volume = ctx.createGain();
    volume.connect(ctx.destination);
    volume.gain.value = 0;
  }
  ctx.resume();
  const on = !volume.gain.value;
  volume.gain.value = on ? 1 : 0;
  const b = $('sound');
  b.title = on ? '关闭声音' : '开启声音';
  b.setAttribute('aria-label', b.title);
  b.innerHTML = glyph(on ? 'music' : 'mute');
  noise('turn');
}

// Tom's pencil map. The drawing belongs to the edited letter, not a separate travel screen.
function mapSketch() {
  const lake = 'M-2 26Q83 68 57 104T88 182Q120 212 60 241T78 315Q121 337 94 407L-2 407Z';
  const ring = Array.from({ length: 13 }, (_, i) => {
    const a = (2 * Math.PI * i) / 13;
    return (
      '<path d="M-6 -6l11 -1 2 9-10 3z" fill="#423429" transform="translate(' +
      (159 + 47 * Math.cos(a)) +
      ' ' +
      (278 + 34 * Math.sin(a)) +
      ') rotate(' +
      i * 27.6923 +
      ')"/>'
    );
  }).join('');
  const woods = Array.from({ length: 68 }, (_, i) => {
    const x = i < 37 ? 88 + ((i * 37) % 99) : 264 + ((i * 71) % 113),
      y = i < 37 ? 33 + ((i * 17) % 113) : 225 + ((i * 53) % 92);
    return (
      '<path d="M0 6v-10m-5 6 4-5h-3l5-10 4 10H3l4 5z" fill="#89704b55" stroke-width="1.2" transform="translate(' +
      x +
      ' ' +
      y +
      ')"/>'
    );
  }).join('');
  return (
    '<svg class="mapDrawing" viewBox="0 0 408 400" fill="none" aria-label="汤姆的路图，柴房直通立石圈。正门要绕过围墙。">' +
    '<defs><pattern id="w" width="18" height="9" patternUnits="userSpaceOnUse"><path d="M0 4l9 -1 M4 8h12" stroke="#3e5a6b" opacity=".63"/></pattern></defs>' +
    '<path d="' +
    lake +
    '" fill="url(#w)" stroke="#3e5a6b" stroke-width="2"/><path d="' +
    lake +
    '" transform="translate(6)" stroke="#3e5a6b" stroke-opacity=".5"/>' +
    '<g stroke="#57432e" stroke-width="2">' +
    woods +
    ring +
    '<path d="M223 90H378V184H217V99z" stroke-dasharray="4 3"/><path fill="#b79a69" d="M245 97v48h39v-14h29v14h47V95h-20V79h-76v18Z"/>' +
    '<path d="M249 104h29l-14 12-15-12v36l15-13 14 13v-36m-14 12v12M324 105h30l-14 10-16-10v35l16-13 14 13v-35m-14 10v12M278 104H324M282 119h41M288 85h25v19h-25zM294 147v41l10 2v-44"/>' +
    '<path d="M299 180C292 224 388 176 382 274Q399 377 236 330L199 306" stroke-width="9" stroke-opacity=".48"/><path d="M299 180C292 224 388 176 382 274Q399 377 236 330L199 306" stroke-width="5" stroke="#e2cfa6"/>' +
    '<path d="M198 127h35v35h-35zm0 0 35 35m0-35-35 35" fill="#a78f6e"/>' +
    '<path d="M214 163Q227 174 212 192T189 215Q158 213 157 243" stroke="#5b3a5e" stroke-width="3.5" stroke-dasharray="7 5"/><path d="M151 232l6 11 9-10"/>' +
    '<circle cx="343" cy="42" r="21"/><path d="M343 7l5 31 23 4-23 4-5 30-4-30-24-4 24-4Z"/><path d="M343 7l-4 31 4 4z" fill="#432d22"/></g>' +
    '<g font-size="18" text-anchor="middle" fill="#402c21"><text x="258" y="65">汉森庄园</text><text x="174" y="172">柴房</text><text x="341" y="179">正门</text><text x="246" y="228" fill="#5b3a5e">六分钟</text><text x="160" y="339">立石圈</text><text x="312" y="375">半小时</text><text x="34" y="164" fill="#3e5a6b" style="writing-mode:vertical-rl;letter-spacing:9px">冷月湖</text></g></svg>'
  );
}
function sleevePair() {
  const cuff =
    '<path d="M-77-27Q0-18 77-27L71 28Q0 36-71 28Z" fill="#302927"/><path d="M-75-20Q0-11 75-20M-73 20Q0 28 73 20" stroke="#e4c899" stroke-dasharray="4 3"/>' +
    [-48, 0, 48]
      .map(
        (x) =>
          '<g transform="translate(' +
          x +
          ' 3)">' +
          [0, 120, 240]
            .map(
              (a) =>
                '<path d="M0 0C8-1 10-17 1-16S-6-6-1-8Q2-9 1-12" transform="rotate(' +
                a +
                ')" stroke="#e4c899" stroke-width="1.8" fill="none"/>',
            )
            .join('') +
          '</g>',
      )
      .join('');
  return (
    '<svg class="cuffs" viewBox="0 0 400 110" role="img" aria-label="两件不同家族的袖口上，三重螺旋完全相同。"><g text-anchor="middle" fill="#60432d" font-size="15"><text x="103" y="20">汉森 · 玫瑰</text><text x="297" y="20">格雷 · 黑鸦</text></g><g transform="translate(103 64) rotate(-4)">' +
    cuff +
    '</g><g transform="translate(297 64) rotate(4)">' +
    cuff +
    '</g></svg>'
  );
}

// The same hooked sample is available on the plate and in the comparison drawer.
function orderSlip() {
  const petals = Array.from(
    { length: 5 },
    (_, i) =>
      '<path transform="rotate(' +
      72 * i +
      ')" d="M0 0C-25 -9 -15 -28 -3 -23Q13 -29 14 -13Q14 -6 0 0Z" fill="#7d2924" stroke="#e7bb80" stroke-width="1.5"/>',
  ).join('');
  return (
    '<div class="orderPrint">' +
    plate(14) +
    '<div class="slip"><small>XVII　·　OCT. 1896</small><strong>七号杯添洋地黄末，送里昂。</strong>' +
    '<span>' +
    scriptSample(1) +
    (s.verified.order ? '<b>玛丽亲笔</b>' : '') +
    '</span>' +
    '<svg viewBox="-33 -33 66 66" class="rose" aria-label="玫瑰印"><circle r="32" fill="#69221d"/><circle r="29" fill="#762a20" stroke="#dea774"/>' +
    petals +
    '<circle r="10" fill="#6b2118" stroke="#dea774"/><path d="M0 0Q0 -5 4 -3T2 6T-6 -2" stroke="#dea774" stroke-width="1.6" fill="none"/></svg></div></div>'
  );
}

// The ferryman punches one mark for each passenger. Etched with the same two inks as his ticket.
function ferryMark() {
  const reeds = Array.from({ length: 34 }, (_, i) => {
    const x = (i * 31) % 109,
      y = 18 + ((i * 13) % 21);
    return '<path d="M' + x + ' 52l-5 -' + y + ' 7 12 4 -16 -3 22 5 -4"/>';
  }).join('');
  const lake = Array.from(
    { length: 44 },
    (_, i) =>
      '<path d="M' +
      (((i * 127) % 480) + 8) +
      ' ' +
      (59 + ((i * 31) % 20)) +
      'h' +
      (7 + (i % 7) * 4) +
      '"/>',
  ).join('');
  return (
    '<svg class="ferryMark" viewBox="0 0 520 85" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">' +
    '<g opacity=".65"><path d="M5 55Q64 14 151 43T297 39Q374 10 512 52M6 58H516M20 64H500"/>' +
    '<circle cx="334" cy="30" r="19"/><g stroke-width=".75">' +
    reeds +
    '<g transform="translate(520 0) scale(-1 1)">' +
    reeds +
    '</g>' +
    lake +
    '</g></g>' +
    '<g transform="translate(174 8)"><path d="M-4 29Q76 52 179 25L154 48H20Z" fill="currentColor"/>' +
    '<path d="M5 34Q80 54 168 32M16 42Q87 55 160 39" stroke="#d8c8a4"/>' +
    '<path d="M96 37V3M91 6L98 0L107 4 106 13H91Z" fill="#d1b88d"/>' +
    '<path d="M14 17L92 62M102 49l47 -35" stroke-width="3"/><path d="M78 51l23 12 -4 5 -24 -12Z" fill="currentColor"/></g>' +
    '<path d="M118 14q7-4 12 4q2-9 12-6M139 8q6-2 10 4q2-6 10-5M372 14q8-4 13 3q4-6 12-4"/></svg>'
  );
}
