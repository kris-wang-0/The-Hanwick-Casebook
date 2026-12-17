'use strict';
// Packaged copies supply image data URLs. The source tree uses relative file URLs.
function asset(name) {
  return window.hanwickArt?.[name] || new URL('assets/' + name + '.webp', location.href).href;
}
const $ = (id) => document.getElementById(id),
  all = (q) => Array.from(document.querySelectorAll(q)),
  pad = (n) => String(n).padStart(2, '0'),
  esc = (t) =>
    String(t)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
const shapes = {
  heart: 'M12 21L3 11C-3 3 8 0 12 7C16 0 27 3 21 11ZM2 12H8L10 8L13 16L15 12H22',
  gallery: 'M2 4H22V20H2ZM4 17L9 11L13 15L16 12L21 17M16 8H17V9H16Z',
  house: 'M2 11L12 2L22 11M5 10V21H19V10M10 21V14H14V21',
  lantern:
    'M10 5C6 -1 18 -1 14 5M7 6H17L20 9H4ZM6 10V19L4 22H20L18 19V10M7 19H17M12 11Q7 18 12 18Q16 18 12 11Z',
  eye: 'M1 12Q12 -2 23 12Q12 26 1 12ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12M12 11V13M12 2V4M5 4L6 6M19 4L18 6',
  mute: 'M2 9H6L12 4V20L6 15H2ZM17 9L23 15M23 9L17 15',
  audio: 'M2 9H6L12 4V20L6 15H2ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
  gear: 'M10 2H14L15 5L17 6L20 5L22 9L20 11V13L22 15L20 19L17 18L15 19L14 22H10L9 19L7 18L4 19L2 15L4 13V11L2 9L4 5L7 6L9 5ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
  mail: 'M2 5H22V19H2ZM2 6L12 14L22 6M2 18L9 12M22 18L15 12',
  lock: 'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10M12 14V16',
  open: 'M2 9L12 2L22 9V21H2ZM2 9L12 16L22 9M2 21L9 14M22 21L15 14',
  pin: 'M14 2L22 10L19 11L14 16L13 20L4 11L8 10L13 5ZM8 16L2 22',
  pen: 'M2 22L16 8M6 18Q4 5 22 2L19 9L15 10L17 12Q13 17 6 18Z',
  book: 'M6 3H21V21H6Q3 21 3 18V6Q3 3 6 3ZM3 18Q3 15 6 15H21M7 4V15M11 7H17M11 10H15M7 18H20',
  down: 'M5 9L12 16L19 9',
  x: 'M5 5L19 19M5 19L19 5',
  arrow: 'M1 12H23M16 7L23 12L16 17M4 10L7 12L4 14',
  map: 'M2 5L8 2L16 5L22 2V19L16 22L8 19L2 22ZM8 2V19M16 5V22',
  hour: 'M5 2H19M5 22H19M7 2C6 12 11 9 11 12S6 12 7 22M17 2C18 12 13 9 13 12S18 12 17 22M9 6H15M9 19L12 16L15 19',
  tick: 'M4 12L10 18L21 6',
};
const icon = (k) =>
  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + shapes[k] + '"/></svg>';
all('[data-i]').forEach((e) => (e.outerHTML = icon(e.dataset.i)));
const svg = (box, body, cls = '') =>
  '<svg aria-hidden="true" class="' +
  cls +
  '" viewBox="' +
  box +
  '" fill="none" stroke="currentColor" stroke-width="1">' +
  body +
  '</svg>';
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const corner =
  '<path d="M0 30V0H30M3 21Q4 5 20 3Q6 10 5 20M6 6Q19 8 14 14Q8 18 6 6M1 27L4 24L1 21M27 1L24 4L21 1"/><circle cx="9" cy="9" r="1"/>';
all('.panel,.box').forEach((e) =>
  e.insertAdjacentHTML(
    'beforeend',
    times(4, (i) => svg('0 0 34 34', corner, 'corner c' + i)),
  ),
);
const ornament = svg(
  '0 0 124 26',
  '<path d="M0 13H105M39 13Q54 1 74 8T98 8C110 -4 107 19 87 12M39 13Q54 25 74 18T98 18C110 30 107 7 87 14M110 13l6 -5 6 5 -6 5Z"/><path fill="currentColor" d="M47 13L60 10L73 13L60 16ZM82 13l6 -3 6 3 -6 3Z"/>',
  'orn',
);
function sigil(small) {
  let r = small ? 43 : 78;
  return svg(
    small ? '-54 -54 108 108' : '-118 -107 236 218',
    '<g stroke-width="' +
      (small ? 1.55 : 0.85) +
      '">' +
      [r, r - 4, r * 0.78].map((x) => '<circle r="' + x + '"/>').join('') +
      times(
        small ? 48 : 120,
        (i) =>
          '<path transform="rotate(' +
          (360 * i) / (small ? 48 : 120) +
          ')" d="M0 -' +
          (r - 7) +
          'V-' +
          (r - (i % 3 ? 11 : 15)) +
          '"/>',
      ) +
      times(
        8,
        (i) =>
          '<g transform="rotate(' +
          45 * i +
          ')"><path d="M-5 -' +
          r * 0.7 +
          'L0 -' +
          r * 1.2 +
          'L5 -' +
          r * 0.7 +
          'L0 -' +
          r * 0.56 +
          'Z"/><path fill="currentColor" d="M0 -' +
          r * 0.7 +
          'V-' +
          r * 1.2 +
          'L4 -' +
          r * 0.7 +
          'Z"/></g>',
      ) +
      '<g transform="scale(' +
      (small ? 0.55 : 1) +
      ')"><path d="M0 -58L53 32H-53ZM0 57L-53 -32H53Z"/><path fill="#131c1d" stroke-width="2" d="M-48 0Q-4 -40 48 0Q0 39 -48 0Z"/><circle r="17"/><circle r="13"/><circle r="8" fill="currentColor"/><circle cx="4" cy="-4" r="3" fill="#121b1c"/>' +
      times(32, (i) => '<path transform="rotate(' + i * 11.25 + ')" d="M0 9v4"/>') +
      '</g></g>' +
      (small
        ? ''
        : times(
            96,
            (i) =>
              '<path opacity=".62" transform="rotate(' +
              i * 3.75 +
              ')" d="M0 81v' +
              (3 + Math.sin(i * 721) ** 2 * 16) +
              '"/>',
          ) +
          times(
            2,
            (i) =>
              '<g transform="scale(' +
              (i ? -1 : 1) +
              ' 1)"><path fill="#131a1c" d="M0 89C-30 52 -66 99 -83 60S-111 15 -101 6C-119 16 -88 53 -98 77Q-91 74 -91 63C-84 97 -42 76 -34 97Q-36 86 -42 84Q-22 77 0 96Z"/><path d="M0 92C-44 55 -89 115 -100 25M-4 93C-39 67 -32 111 -64 98C-77 92 -63 86 -62 93M-73 70C-55 79 -54 48 -68 53C-80 57 -65 67 -65 59M-96 49Q-90 22 -79 38T-92 42"/>' +
              times(
                13,
                (j) =>
                  '<circle cx="' +
                  (-9 - j * 5.7) +
                  '" cy="' +
                  (80 + Math.cos(2 + j * 0.31) * 4) +
                  '" r="1.25"/>',
              ) +
              '</g>',
          )),
  );
}
$('crest').innerHTML = sigil(true);
function rng(x) {
  return () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const petals =
  times(4, (j) =>
    times(
      3 + j,
      (i) =>
        '<path transform="rotate(' +
        ((i * 360) / (3 + j) + j * 40) +
        ') scale(' +
        (1 - j * 0.21) +
        ')" d="M-29 -10Q-38 -34 -14 -33C-5 -38 20 -39 24 -29Q36 -17 23 8Q24 -17 1 -18Q-18 -23 -29 -10Z" fill="currentColor" fill-opacity=".15"/>',
    ),
  ) + '<path d="M-4 3C-12 -12 14 -9 5 3Q-1 8 -2 0L2 1"/>';
function wax() {
  let R = rng(9),
    rim =
      times(90, (i) => {
        let t = (i * Math.PI) / 45,
          d = 53 + Math.sin(5 * t) * 2 + Math.cos(7 * t) * 1.4 + R() * 2;
        return (i ? 'L' : 'M') + d * Math.cos(t) + ' ' + d * Math.sin(t);
      }) + 'Z';
  let relief =
    '<circle r="39" stroke-width="3"/><circle r="35" stroke-dasharray="1.5 2"/><g transform="scale(.84)" stroke-width="2.4">' +
    petals +
    '</g>';
  $('seal').innerHTML = svg(
    '-60 -60 120 120',
    '<defs><radialGradient id="wax" cx=".45" cy=".38" r=".59"><stop stop-color="#a43323"/><stop offset=".68" stop-color="#68110e"/><stop offset=".75" stop-color="#360505"/><stop offset=".83" stop-color="#af3322"/><stop offset=".92" stop-color="#6d100d"/><stop offset="1" stop-color="#2c0706"/></radialGradient></defs><path d="' +
      rim +
      '" fill="#370505" stroke="#3d0a04" transform="translate(0 2)"/><path d="' +
      rim +
      '" fill="url(#wax)" stroke="#7a170b"/><path d="M-53 0Q-48 -47 -6 -52M-48 -3Q-49 -29 -20 -42" stroke="#f89765" stroke-width="2" opacity=".5"/><g color="#330300" transform="translate(1 2)" stroke="currentColor">' +
      relief +
      '</g><g color="#ff9660" stroke="currentColor" transform="translate(-1 -1)">' +
      relief +
      '</g><g color="#8a2116" opacity=".74" stroke="currentColor">' +
      relief +
      '</g>',
  );
  let leaf =
    '<path d="M0 0Q-19 -18 0 -49Q19 -21 0 0L0 -46"/>' +
    times(
      11,
      (i) =>
        '<path d="M0 -' +
        (2 + i * 3) +
        'l' +
        Math.sin((i + 1) * 0.245) * 10 +
        ' -10M0 -' +
        (2 + i * 3) +
        'l-' +
        Math.sin((i + 1) * 0.245) * 10 +
        ' -10"/>',
    );
  $('rose').innerHTML = svg(
    '0 0 202 142',
    '<g stroke-width="1.3"><path d="M4 139Q52 103 92 60M6 140Q50 110 96 60M51 100Q43 71 47 54M32 119Q75 107 105 120M59 94Q103 96 139 70M64 91L74 87L67 87M42 112L44 101L38 114"/><g transform="translate(94 52) rotate(26)" stroke-width="1.8">' +
      petals +
      '</g>' +
      [
        [47, 85, -49],
        [45, 70, 7],
        [95, 88, 62],
        [123, 79, 87],
        [119, 79, 19],
        [77, 114, 108],
        [59, 114, 152],
        [26, 121, -16],
      ]
        .map(
          ([x, y, a]) =>
            '<g transform="translate(' + x + ' ' + y + ') rotate(' + a + ')">' + leaf + '</g>',
        )
        .join('') +
      '</g>',
  );
}
wax();
const john = svg(
  '0 0 195 44',
  '<path stroke-width="1.65" stroke-linecap="round" d="M9 23C2 9 54 -3 44 5C35 12 20 49 7 41S53 17 56 22C61 32 40 36 48 25S58 31 64 23S83 -1 73 9L59 31Q83 8 68 30Q70 32 84 21L78 30Q97 10 87 29Q87 32 104 22M136 12C149 -5 94 13 111 19S138 22 120 31S92 29 110 27M138 23C142 14 114 40 143 26C155 11 133 34 145 30S150 17 147 23Q149 29 159 21L171 7Q145 39 165 27L185 6Q155 43 192 22M155 17L190 13M45 39Q114 32 173 35"/>',
);
const TAU = Math.PI * 2;
function disk(c, x, y, r, col) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fillStyle = col;
  c.fill();
}
function glaze(c, x, y, r, color, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(1, s);
  let g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = g;
  c.fillRect(-r, -r, 2 * r, 2 * r);
  c.restore();
}
function path(c, pts, color, l = 0) {
  c.beginPath();
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  if (l) {
    c.strokeStyle = color;
    c.lineWidth = l;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}
function noiseCanvas(w, h, seed, alpha = false) {
  let b = document.createElement('canvas');
  b.width = w;
  b.height = h;
  let c = b.getContext('2d', { willReadFrequently: true }),
    R = rng(seed),
    im = c.createImageData(w, h),
    a = im.data;
  for (let i = 0; i < a.length; i += 4) {
    let v = R() * 255;
    a[i] = a[i + 1] = a[i + 2] = alpha ? 230 : v;
    a[i + 3] = alpha ? v : 255;
  }
  c.putImageData(im, 0, 0);
  return b;
}
const fuzz = noiseCanvas(640, 480, 124),
  fog = noiseCanvas(256, 128, 424, true);
function grain(c, w, h, scales) {
  c.save();
  c.globalCompositeOperation = 'overlay';
  for (let [x, y, a] of scales) {
    c.globalAlpha = a;
    c.drawImage(fuzz, 0, 0, w / x, h / y, 0, 0, w, h);
  }
  c.restore();
}
function paper() {
  let el = $('texture'),
    w = el.offsetWidth,
    h = el.offsetHeight;
  if (!w) return;
  let c = el.getContext('2d', { willReadFrequently: true }),
    R = rng(97 + state.page);
  el.width = w;
  el.height = h;
  c.fillStyle = '#e5d3ae';
  c.fillRect(0, 0, w, h);
  for (let [x, y, r, color] of [
    [w * 0.44, h * 0.36, w * 0.64, '#fff6daaa'],
    [0, h, h * 0.56, '#93501355'],
    [w, h * 0.94, h * 0.44, '#8b4a1c55'],
    [w, 0, w * 0.32, '#ae662f44'],
    [w * 0.1, h * 0.1, h * 0.3, '#e8bd7d44'],
  ])
    glaze(c, x, y, r, color);
  for (let j = 0; j < 4; j++) {
    c.save();
    c.translate(j % 2 ? w : 0, j > 1 ? h : 0);
    c.scale(j % 2 ? -1 : 1, j > 1 ? -1 : 1);
    if (j % 2) c.transform(0, 1, 1, 0, 0, 0);
    let g = c.createLinearGradient(0, 0, 0, 50);
    ['#59290ac7', '#a7642466', '#8a4b1918', '#85361100'].forEach((v, i) =>
      g.addColorStop([0, 0.11, 0.48, 1][i], v),
    );
    c.fillStyle = g;
    c.fillRect(0, 0, w + h, 50);
    for (let i = 0; i < 110; i++) {
      let x = R() * (w + h),
        y = R() ** 4 * 26;
      glaze(c, x, y, R() * 16, '#83410e29');
    }
    c.restore();
  }
  for (let j = 0; j < 14; j++) {
    let x = R() < 0.5 ? R() * 25 : w - R() * 26,
      y = R() * h,
      r = R() ** 3 * 44 + 5;
    if (j == 0) {
      x = w - 8;
      y = h * 0.82;
      r = state.page > 4 ? 72 : 38;
    }
    let pts = [];
    for (let t = 0; t < TAU + 0.03; t += 0.03) {
      let d = r * (1 + 0.05 * Math.cos(t * 7) + 0.07 * Math.sin(t * 4) + 0.03 * R());
      pts.push(x + Math.cos(t) * d, y + Math.sin(t) * d * 1.13);
    }
    path(c, pts, '#9051170c');
    path(c, pts, '#8d4b1826', 0.5 + R());
  }
  for (let i = 0; i < 1100; i++) disk(c, R() * w, R() * h, R() ** 6 * 1.35 + 0.18, '#56250626');
  if (state.page >= 9)
    for (let i = 0; i < 60; i++)
      disk(c, w - R() ** 3 * 60, h * 0.48 + R() ** 2 * 90, R() ** 6 * 6 + 0.45, '#7a1d1d55');
  for (let y of [h * 0.37, h * 0.71]) {
    let g = c.createLinearGradient(0, y - 10, 0, y + 10);
    ['#e9d4b000', '#ab783512', '#fff9d936', '#87602912', '#ffe9b400'].forEach((v, i) =>
      g.addColorStop([0, 0.45, 0.5, 0.56, 1][i], v),
    );
    c.fillStyle = g;
    c.fillRect(0, y - 10, w, 20);
  }
  grain(c, w, h, [
    [81, 73, 0.12],
    [18, 17, 0.1],
    [4, 3, 0.08],
    [1.5, 1.5, 0.12],
    [1, 1, 0.17],
  ]);
}
let landscape = {},
  lastFrame = 0;
function paint() {
  let scale = Math.min(1, 1320 / innerWidth),
    el = $('scene'),
    w = (el.width = Math.round(innerWidth * scale)),
    h = (el.height = Math.round(innerHeight * scale)),
    H = $('vista').offsetHeight * scale,
    top = $('vista').offsetTop * scale,
    sea = top + 0.82 * H,
    c = el.getContext('2d', { willReadFrequently: true }),
    R = rng(1896);
  $('mist').width = w;
  $('mist').height = Math.ceil(sea + H * 0.65);
  $('mist').style.height = $('mist').height / scale + 'px';
  let mobile = innerWidth <= 980,
    X = w * (mobile ? 0.805 : 0.767),
    Y = top + H * 0.32,
    M = Math.min(H * 0.171, w * 0.047);
  landscape = { w, h, X, Y, M, sea, H };
  let sky = c.createLinearGradient(0, top - 15, 0, sea + 20);
  ['#12202a', '#334956', '#68828a', '#a0b4b0'].forEach((v, i) => sky.addColorStop(i / 3, v));
  c.fillStyle = sky;
  c.fillRect(0, 0, w, sea + 20);
  glaze(c, w * 0.19, top + H * 0.56, H * 1.6, '#bbcac786', 0.5);
  glaze(c, X, Y, M * 6, '#d5e5dc99');
  glaze(c, X, Y, M * 2.2, '#e3f1dedd');
  disk(c, X, Y, M, '#faf5d9');
  c.save();
  c.clip();
  for (let i = 0; i < 140; i++)
    glaze(c, X + (R() - 0.5) * M * 2, Y + (R() - 0.5) * M * 2, M * R() * 0.3, '#68767136');
  c.restore();
  for (let i = 0; i < 175; i++) {
    let x = R() * w,
      y = top + R() * H * 0.8;
    if (Math.hypot(X - x, Y - y) > M) disk(c, x, y, R() * 0.85, '#e7ebd993');
  }
  function clouds(n) {
    for (let i = 0; i < n; i++) {
      let x = R() * w,
        y = top + H * (R() * 0.83 - 0.06);
      glaze(c, x, y, H * (R() * 0.86 + 0.12), R() < 0.4 ? '#d4e9e614' : '#0c1b2933', 0.06 + R() * 0.22);
    }
  }
  clouds(195);
  glaze(c, w * 0.5, top + H * 0.49, w * 0.295, '#06131af5', (H * 1.36) / (w * 0.295));
  function pine(x, y, d, color) {
    c.fillStyle = color;
    c.fillRect(x - d * 0.024, y - d, d * 0.045, d);
    for (let i = 0; i < 13; i++) {
      let a = (i + 1) / 15,
        b = y - d + a * d * 0.9,
        l = d * (0.022 + a * 0.19);
      path(
        c,
        [
          x,
          b - d * 0.09,
          x - l * (0.38 + R() * 0.72),
          b + d * 0.13,
          x - l * 0.35,
          b + d * 0.108,
          x,
          b + d * 0.135,
          x + l * 0.6,
          b + d * 0.1,
          x + l * (0.6 + R() * 0.45),
          b + d * 0.14,
        ],
        color,
      );
    }
  }
  for (let j = 0; j < 4; j++) {
    let color = ['#506a7394', '#364e59ab', '#243d47d9', '#152b32'][j];
    for (let x = 0; x < w; x += 2) {
      let t = x / w,
        high =
          (0.13 +
            0.12 * Math.sin(13 * t + j * 2) +
            0.06 * Math.sin(t * 28 + j) +
            0.28 * Math.pow(Math.abs(0.63 - t), 2) +
            0.045 * Math.cos(t * 66 - j)) *
            (0.81 - j * 0.12) +
          0.19 * Math.max(0, t - 0.82) * 5;
      let y = sea - H * high + H * (j - 2) * 0.055;
      if (y > sea) y = sea;
      c.fillStyle = color;
      c.fillRect(x, y, 2, sea - y + 1);
      if (R() < 0.39) pine(x, y + 3, (R() * 0.089 + 0.013) * H * (j + 1) * 0.44, color);
    }
    glaze(c, w * 0.68, sea - 5, w * 0.53, '#b3cfcc49', 0.038);
  }
  let water = c.createLinearGradient(0, sea, 0, h);
  water.addColorStop(0, '#557079');
  water.addColorStop(0.13, '#20363e');
  water.addColorStop(0.58, '#0f1b20');
  water.addColorStop(1, '#080d10');
  c.fillStyle = water;
  c.fillRect(0, sea, w, h - sea);
  glaze(c, X, sea, M * 2, '#b5c7be94', 4);
  for (let i = 0; i < w * 3; i++) {
    let x = R() * w,
      y = sea + R() ** 2 * (h - sea);
    c.fillStyle = R() < 0.4 ? '#c7dfd627' : '#05161c44';
    c.fillRect(x, y, R() * 46, 1);
  }
  function mansion(cx, base, scale) {
    c.save();
    c.translate(cx, base);
    c.scale(scale, scale);
    const black = '#091117',
      lit = '#1b282c';
    function win(x, y, d) {
      let light = R() > 0.79;
      c.fillStyle = light ? (R() > 0.4 ? '#efae5b' : '#ffe6a1') : '#03090d';
      c.fillRect(x, y, 4, d);
      if (light) glaze(c, x + 2, y + 3, 12, '#f394376b');
      c.fillStyle = black;
      c.fillRect(x + 1.6, y, 0.8, d);
      c.fillRect(x, y + 3, 4, 0.8);
      c.fillStyle = '#58605c66';
      c.fillRect(x - 1, y + d, 6, 0.7);
    }
    function tower(x, b, height, roof, type) {
      let y = -height;
      c.fillStyle = black;
      c.fillRect(x, y, b, height);
      c.fillStyle = lit;
      c.fillRect(x + b * 0.67, y, b * 0.33, height);
      c.fillStyle = '#101a1e';
      c.fillRect(x + 2, y + 3, b * 0.55, height - 4);
      if (type == 1) {
        path(c, [x - 3, y, x + b * 0.5, y - roof, x + b + 3, y], black);
        path(c, [x + b * 0.5, y - roof, x + b * 0.6, y, x + b + 1, y], '#172226');
        path(c, [x + b * 0.5, y - roof - 10, x + b * 0.5, y - roof + 7], black, 1.2);
        disk(c, x + b * 0.5, y - roof - 3, 1.4, black);
      } else if (type == 2) {
        path(c, [x - 3, y + 1, x + 4, y - roof, x + b - 2, y - roof, x + b + 4, y + 1], black);
        for (let i = x + 5; i < x + b - 6; i += 13) {
          path(c, [i - 3, y - 3, i + 2, y - roof + 2, i + 7, y - 3], '#1b2526');
          win(i, y - 10, 6);
        }
      } else {
        for (let i = x; i < x + b; i += 5) {
          c.fillStyle = black;
          c.fillRect(i, y - 4, 3.5, 5);
        }
      }
      for (let i = y; i < -5; i += 17) {
        c.fillStyle = black;
        c.fillRect(x - 1, i, b + 2, 2);
        c.fillStyle = '#5661645e';
        c.fillRect(x - 1, i + 2, b + 2, 0.65);
        for (let j = x + 3; j < x + b - 4; j += 8) win(j, i + 5, 9);
      }
      c.fillStyle = black;
      c.fillRect(x - 2, y, b + 4, 2);
    }
    for (let i = 0; i < 9; i++) {
      let x = -66 + R() * 125,
        y = -56 - R() * 33;
      c.fillStyle = black;
      c.fillRect(x, y, 4, 51);
      c.fillRect(x - 1, y, 6, 2);
    }
    tower(-92, 48, 33, 21, 2);
    tower(-61, 31, 60, 21, 2);
    tower(-29, 23, 83, 39, 1);
    tower(-5, 64, 48, 25, 2);
    tower(53, 20, 56, 33, 1);
    tower(-87, 15, 47, 28, 1);
    tower(66, 33, 25, 16, 2);
    tower(-44, 61, 29, 22, 2);
    tower(12, 26, 71, 0, 0);
    tower(32, 11, 74, 22, 1);
    tower(-10, 27, 35, 29, 1);
    c.restore();
  }
  let k = Math.min(H / 165, w / 1050),
    cx = w * (mobile ? 0.163 : 0.174),
    base = sea - H * 0.094;
  mansion(cx, base, k);
  for (let x = 0; x < w; x += 2) {
    let d = Math.abs(x - cx) / k,
      y = base - k * 5 + Math.max(0, d - 80) * 0.33 + Math.sin(x / 27) * 3 + R() * 5;
    if (x > w * 0.78) y = sea + (w * 0.9 - x) * 0.29 + Math.sin(x / 25) * 3 + R() * 3;
    let edge =
      sea +
      H * (0.149 - 0.032 * Math.sin(x / 41) - 0.014 * Math.cos(x / 17)) -
      Math.max(0, d - 66) * 0.07 * k;
    if (x > w * 0.78) edge = sea + H * 0.18 - (w - x) * 0.08 + Math.sin(x / 47) * 3;
    if (y > edge) continue;
    let color = '#0a161b';
    c.fillStyle = color;
    c.fillRect(x, y, 2, Math.max(1, edge - y + R() * 3));
    if ((d > 78 || R() < 0.13) && R() < 0.6)
      pine(x, y + 2, (d < 78 ? R() * 14 : R() * 59 + 7) * k * Math.min(1, (edge - y) / 28), color);
  }
  glaze(c, w * 0.5, top + H * 0.64, w * 0.21, '#08121bd9', H / (w * 0.29));
  glaze(c, X, Y, M * 1.4, '#fffcdcda');
  for (let i = 0; i < 22; i++) {
    glaze(c, w * R(), sea + H * (R() * 0.18 - 0.06), w * 0.18, '#b7cecc30', 0.055);
  }
  for (let i = 0; i < 13; i++) {
    let x = w * (i < 7 ? 0.26 + R() * 0.105 : 0.63 + R() * 0.09),
      y = top + H * (0.16 + R() * 0.4),
      d = (R() * 7 + 3) * k;
    c.save();
    c.translate(x, y);
    c.rotate(R() * 0.9 - 0.45);
    path(
      c,
      [
        -d,
        -d * 0.34,
        -d * 0.44,
        -d * 0.4,
        0,
        0,
        d * 0.36,
        -d * 0.54,
        d,
        -d * 0.67,
        d * 0.42,
        -d * 0.31,
        0,
        d * 0.37,
        -d * 0.37,
        -d * 0.16,
      ],
      '#09151a',
    );
    c.restore();
  }
  function limb(x, y, a, l, n, b) {
    if (n <= 0) return;
    let u = x + Math.cos(a) * l,
      v = y + Math.sin(a) * l;
    path(c, [x, y, x + (u - x) * 0.44 + l * 0.07, y + (v - y) * 0.51, u, v], '#070e12', b);
    limb(u, v, a + (R() - 0.5) * 0.7, l * (0.69 + R() * 0.22), n - 1, b * 0.73);
    limb(u, v, a + (R() < 0.5 ? -1 : 1) * (0.35 + R() * 0.8), l * (0.43 + R() * 0.39), n - 1, b * 0.52);
    if (n > 5) limb((u + x) / 2, (v + y) / 2, a + 0.76, l * 0.64, n - 2, b * 0.5);
  }
  for (let side of [0, 1]) {
    c.save();
    if (side) {
      c.translate(w, 0);
      c.scale(-1, 1);
    }
    limb(-15, sea + H * 0.39, -1.29, Math.min(H * 0.46, w * 0.055), 10, H * 0.094);
    limb(-4, top + H * 0.42, -0.47, Math.min(H * 0.42, w * 0.054), 9, H * 0.041);
    limb(-6, top + H * 0.21, 0.15, Math.min(H * 0.27, w * 0.046), 8, H * 0.022);
    for (let i = 0; i < 19; i++) limb(R() * w * 0.085, h + 20, -1.55 + R() * 0.48, h * 0.117, 7, 5);
    c.restore();
  }
  grain(c, w, h, [
    [94, 53, 0.24],
    [33, 18, 0.16],
    [9, 5, 0.1],
    [3, 2, 0.09],
  ]);
  let f = $('film');
  f.width = innerWidth;
  f.height = innerHeight;
  let fc = f.getContext('2d', { willReadFrequently: true });
  fc.fillStyle = fc.createPattern(fuzz, 'repeat');
  fc.fillRect(0, 0, f.width, f.height);
}
function mist(t) {
  requestAnimationFrame(mist);
  if (document.body.classList.contains('away') || document.body.classList.contains('reduce')) return;
  if (t - lastFrame < 72) return;
  lastFrame = t;
  let { w, h, X, Y, M, sea, H } = landscape,
    c = $('mist').getContext('2d', { willReadFrequently: true });
  c.clearRect(0, 0, w, h);
  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; i++) {
    c.globalAlpha = [0.09, 0.14, 0.09][i];
    c.drawImage(
      fog,
      (t * 0.0009 * (i + 1)) % 172,
      9 + i * 24,
      68,
      14,
      0,
      sea - H * (i ? 0.21 : 0.64),
      w,
      H * (i ? 0.64 : 1.14),
    );
  }
  c.globalCompositeOperation = 'destination-in';
  c.globalAlpha = 1;
  let fade = c.createLinearGradient(0, sea - H * 0.64, 0, sea + H * 0.5);
  for (let [j, a] of [
    [0, 0],
    [0.32, 0.52],
    [0.365, 0],
    [0.49, 0.78],
    [0.84, 0.43],
    [0.93, 0],
    [1, 0],
  ])
    fade.addColorStop(j, 'rgba(0,0,0,' + a + ')');
  c.fillStyle = fade;
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'screen';
  c.globalAlpha = 1;
  let R = rng(111);
  for (let j = 0; j < 130; j++) {
    let y = R() ** 2 * H * 0.7,
      x = (R() - 0.5) * (M * 1.5 + y * 0.7);
    c.fillStyle =
      'rgba(236,240,203,' + (1 + Math.sin(j + t * 0.0017)) * 0.32 * (1 - Math.abs(x) / (M + y)) + ')';
    c.fillRect(X + x + Math.sin(t * 0.0018 + j) * 3, sea + y, R() * M * 0.73, 1.1);
  }
}
