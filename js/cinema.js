'use strict';
// Painted plates from the earlier cut, re-scored and re-staged for Will's case.
const codas = [
  ['endings/10', 'drowned', '水面把帽子还了回来。帽檐里，缝着十二个名字。'],
  ['scenes/0', 'rose', '亚瑟的名字被划去。纸上留下的刀口，仍有一指长。'],
  ['scenes/7', 'letter', '复验书的回执到了。十二份寻人启事，仍然贴在门上。'],
  ['endings/9', 'vacant', '劳伦给湖岸那十二个人留了座。最后一盏烛也灭了。'],
  ['endings/5', 'departure', '十二个人各自回家。去格雷家的那辆车，没带上笔录。'],
  ['scenes/10', 'custody', '亚瑟在铁窗后数着脚步。十二双鞋，从窗下走过。'],
  ['endings/7', 'clock', '卷宗还摊在第七页。窗外，三十年过去了。'],
  ['scenes/8', 'oath', '十二个人签完了字。原契上，正洇出第十三滴墨。'],
  ['scenes/14', 'ashes', '灰飞过湖岸。劳伦摊开手，没有一片写着儿子的名字。'],
  ['scenes/9', 'broken', '两家的血印烧尽了。写错的那份笔录，还在。'],
  ['scenes/1', 'blank', '劳伦把笔搁下。命人往杯里添药的那一栏，依然空着。'],
  ['scenes/11', 'dawn', '伯父推门的时候，女儿伸手去接落下的白羽。'],
];
const dryCoda = ['endings/11', 'abyss', '最后一滴墨沉下去。另一只手接过了信。'];
const dispatchShots = {
  held: ['scenes/1', 'desk', '灰灰在窗台等到天黑。名册一直在伯父的衣袋里。'],
  diverted: ['scenes/0', 'road', '那句“改走正门”没有被划掉。巡警等了一夜。'],
  late: ['scenes/15', 'road', '送到了名册，却没送到近路。巡警绕墙走了半个钟头。'],
  map: ['scenes/3', 'shed', '循着汤姆画的炭笔线，巡警只走了六分钟。'],
  arthur: ['scenes/3', 'shed', '亚瑟提着灯，领巡警拐进了柴房的侧门。'],
};
const fates = [
  ['scenes/12', 'storm', '第三声钟落下去。岸上只剩十二段空绳。'],
  ['endings/3', 'deed', '十二个人过了桥。治安所收下原契，旧誓还在。'],
  ['endings/2', 'fire', '十二个人全数归来。十一月五日，原契与骨殖一同化灰。'],
];
const registry = new Set(
  [...Object.values(dispatchShots), ...fates, ...codas, dryCoda].map((row) => row[0]),
);
function painting(name) {
  if (!registry.has(name)) return '';
  return window.hanwickPaintings?.[name] || 'assets/' + name + '.webp';
}
const codaFor = (id) => (id === 'dry' ? dryCoda : codas[id]);
const titleFor = (id) => (id === 'dry' ? '最后一滴墨' : conclusionTitles[Math.floor(id / 4)][id % 4]);
function traceEnding(e) {
  if (e.dry) return '墨尽封卷。下次留一滴墨，或先找证人核对口供。';
  if (!e.r)
    return e.route === 'diverted'
      ? '第十四封的假回令，把巡警留在了正门。'
      : e.route === 'held'
        ? '若把名册系上鸽足，霍夫曼就会动身。'
        : '第八封的图或亚瑟的引路，都能省下二十四分钟。';
  const path =
    e.route === 'arthur' ? '亚瑟带路' : e.route === 'map' ? '汤姆的图指了路' : '巡警从柴房赶到';
  const mark = {
    sample: '第九封的砂痕让你封住了回令',
    signed: '霍夫曼的副签挡下了假命令',
    caught: '你划掉了冒写的回令',
  }[e.seal];
  return path + '。' + (mark ? mark + '。' : e.r === 2 ? '原契只剩灰烬。' : '原契还在治安所。');
}
function filmPrint(id) {
  return task(
    'film:' + id,
    '<img alt="" src="' + painting(codaFor(id)[0]) + '"><span><i></i>重映尾声</span>',
    'filmPrint',
  );
}
function filmShots(id, memory = {}) {
  if (id === 'dry') return [['scenes/1', 'desk', '笔尖刮过信纸，一个字也没能留下。'], dryCoda];
  const row = Math.floor(id / 4);
  const first =
    dispatchShots[memory.route] ||
    (row
      ? ['scenes/3', 'shed', '巡警穿过柴房，向湖边赶去。']
      : ['scenes/0', 'road', '霍夫曼赶到湖边时，天已经亮了。']);
  // A first-person account is possible only when the witness made it home.
  const opening = [...first],
    consequence = [...fates[row]];
  if (row) {
    const byMap = memory.route === 'map';
    if (memory.named && (byMap || memory.route === 'arthur')) {
      opening[2] = byMap
        ? '内德说，汤姆画的那条路只走了六分钟。'
        : '内德认得那盏灯。亚瑟提着它，走在巡警前面。';
    } else if (memory.seal === 'caught') opening[2] = '你划去“正门”两个字。柴房外，终于响起了脚步。';
    else if (memory.seal === 'sample') opening[2] = '细砂停在蜡线外。巡警从柴房直奔湖岸。';
    else if (memory.seal === 'signed') opening[2] = '改道令上少了霍夫曼的副签。巡警穿过了柴房。';
    if (memory.rescueChanged && !memory.named) {
      consequence[2] =
        row === 1
          ? '上回桥上空无一人。这回十二人过了桥，原契仍在。'
          : '上回的十二段空绳，换成了十二双湿鞋。原契烧尽了。';
    }
  } else if (memory.named) {
    consequence[2] = '十二段空绳。摆渡人的船还在岸边，内德没有回来。';
  }
  const coda = [...codas[id]];
  if (memory.named && id === 0) coda[2] = '内德的帽子漂回了桥下。没有人去数那十二道刻痕。';
  if (memory.named && row && memory.rescueChanged)
    opening[2] = '上一次，桥上空无一人。这次，内德数到了第十二道刻痕。';
  const list = [opening, consequence, coda];
  if (memory.hidden) list.push(['scenes/1', 'desk', '信角那一行字，我没有念。伯母睡得很安稳。']);
  return list;
}
// The score and all scheduled tones belong to one screening.
function chime(fundamental, voices) {
  if (!ctx || !volume?.gain.value) return;
  const at = ctx.currentTime;
  for (const [ratio, loud] of [
    [1, 0.078],
    [2.003, 0.03],
    [3.02, 0.015],
    [4.14, 0.008],
  ]) {
    const o = ctx.createOscillator(),
      env = ctx.createGain();
    o.frequency.value = fundamental * ratio;
    env.gain.setValueAtTime(0.00001, at);
    env.gain.exponentialRampToValueAtTime(loud, at + 0.042);
    env.gain.exponentialRampToValueAtTime(0.00001, at + 2.5);
    o.connect(env).connect(volume);
    o.onended = () => {
      o.disconnect();
      env.disconnect();
      voices.delete(o);
    };
    voices.add(o);
    o.start(at);
    o.stop(at + 2.54);
  }
}
// A filtered breath of wind, falling water, or a dry crackle under the bell.
function ambience(motif, voices) {
  if (!ctx || !volume?.gain.value) return;
  const water = ['drowned', 'storm', 'road', 'departure', 'abyss'].includes(motif);
  const flame = ['fire', 'vacant', 'desk'].includes(motif);
  const dry = ['letter', 'rose', 'broken', 'blank', 'custody'].includes(motif);
  const size = Math.ceil(ctx.sampleRate * (dry ? 1.2 : 3.3));
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  let crack = 0;
  for (let i = 0; i < size; i++) {
    const pos = i / size;
    if (flame && Math.random() < 0.00042) crack = 1;
    const level = flame
      ? 0.28 + crack
      : water
        ? 0.5 + 0.28 * Math.sin(pos * 11)
        : dry
          ? 0.4 + 0.33 * Math.sin(pos * 36)
          : 0.32;
    samples[i] = (Math.random() - 0.5) * level * Math.sin(pos * Math.PI);
    crack *= 0.993;
  }
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain();
  source.buffer = buffer;
  filter.type = 'lowpass';
  filter.frequency.value = flame ? 1280 : dry ? 1800 : water ? 490 : 300;
  gain.gain.value = dry ? 0.07 : water ? 0.21 : 0.13;
  source.connect(filter).connect(gain).connect(volume);
  source.onended = () => {
    voices.delete(source);
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
  };
  voices.add(source);
  source.start();
}
// Synchronized, short diegetic sounds share the screening's stop/pause lifecycle.
function filmAccent(hz, span, level, pitch, voices) {
  const now = ctx.currentTime,
    wave = ctx.createOscillator(),
    envelope = ctx.createGain();
  wave.frequency.setValueAtTime(hz, now);
  wave.frequency.exponentialRampToValueAtTime(pitch, now + span);
  envelope.gain.setValueAtTime(0.00001, now);
  envelope.gain.exponentialRampToValueAtTime(level, now + Math.min(0.014, span * 0.18));
  envelope.gain.exponentialRampToValueAtTime(0.00001, now + span);
  wave.connect(envelope).connect(volume);
  wave.onended = () => {
    voices.delete(wave);
    wave.disconnect();
    envelope.disconnect();
  };
  voices.add(wave);
  wave.start(now);
  wave.stop(now + span + 0.01);
}
function filmFoley(motif, t, before, voices) {
  if (!ctx || !volume?.gain.value || t <= before) return;
  const hit = (at) => before < at && t >= at;
  const tone = (...args) => filmAccent(...args, voices);
  if (motif === 'clock' && t > 0.48 && t < 4.55) {
    const k = Math.floor((t - 0.48) * 4);
    if (hit(0.48 + k / 4)) {
      tone(k % 2 ? 1180 : 910, 0.055, 0.027, 540);
      tone(385, 0.087, 0.018, 268);
    }
  }
  if (motif === 'letter' && hit(2.33)) {
    tone(168, 0.29, 0.11, 52);
    tone(894, 0.08, 0.027, 233);
  }
  if (motif === 'blank' && hit(3.99)) tone(205, 0.13, 0.045, 530);
  if (motif === 'broken')
    for (const at of [1.06, 1.36, 1.74, 2.18]) {
      if (hit(at)) {
        tone(2300 * at, 0.13, 0.015, 1660);
        tone(825, 0.06, 0.038, 145);
      }
    }
  if (motif === 'dawn')
    for (const at of [2.1, 2.39, 3.77])
      if (hit(at)) {
        tone(560, 0.31, 0.016, 798);
        tone(1120, 0.32, 0.008, 1596);
      }
  if (motif === 'departure' || motif === 'shed')
    for (const at of [0.47, 0.82, 1.58, 1.91, 2.62, 2.97])
      if (hit(at)) {
        tone(148, 0.2, 0.072 / (1 + at), 57);
      }
  if (motif === 'oath')
    for (let i = 0; i < 13; i++) if (hit(i * 0.32 + 0.32)) tone(338, 0.106, 0.023, 504);
}
function premiere() {
  if (!lock() || reduced()) return;
  const e = s.ending;
  playFilm(e.dry ? 'dry' : e.r * 4 + e.c, e);
}
function playFilm(id, memory = {}) {
  const screen = $('cinema');
  if (screen.open) return;
  const shots = filmShots(id, memory),
    landing = id === 'dry' ? 1 : 2;
  const print = $('moving'),
    subtitle = $('subtitle'),
    heading = $('filmTitle'),
    pause = $('hold');
  const draw = projection(print),
    voices = new Set();
  const still = reduced();
  const transition = document.createElement('canvas');
  transition.width = print.width;
  transition.height = print.height;
  const copy = transition.getContext('2d', { alpha: false });
  const stage = print.getContext('2d');
  let previousTime = 0;
  let total = 0;
  const sequence = shots.map(([file, motif, line], i) => {
    const picture = new Image();
    picture.src = painting(file);
    const length = i === landing ? 6.4 : 3.8;
    const start = total;
    total += length;
    return { start, length, picture, motif, line };
  });
  let frame,
    time = 0,
    last = 0,
    paused = false,
    part = -1,
    cue = -1,
    ready = false,
    closed = false;
  function stopVoices() {
    for (const o of voices) o.stop();
    voices.clear();
  }
  function exit() {
    closed = true;
    cancelAnimationFrame(frame);
    stopVoices();
    document.removeEventListener('visibilitychange', visibility);
    screen.oncancel =
      screen.onkeydown =
      $('filmSound').onclick =
      pause.onclick =
      $('leaveFilm').onclick =
        null;
    screen.close();
    document.body.classList.remove('projecting');
    if (!modal.open) document.querySelector('.filmPrint')?.focus({ preventScroll: true });
  }
  const notes =
    id === 'dry'
      ? [98, 65.41]
      : [146.83, 196, 164.81, 220, 130.81, 110, 146.83, 98, 246.94, 130.81, 174.61, 293.66];
  function note() {
    if (part < 0) return;
    const pitch =
      part === landing
        ? id === 'dry'
          ? notes[1]
          : notes[id]
        : part === 0
          ? 110
          : part === 1
            ? 82.41
            : 220;
    chime(pitch, voices);
    ambience(sequence[part].motif, voices);
  }
  function soundLabel() {
    $('filmSound').innerHTML = glyph(volume?.gain.value ? 'music' : 'mute');
    $('filmSound').setAttribute('aria-label', $('sound').title);
    $('filmSound').title = $('sound').title;
  }
  function display() {
    const index = sequence.findLastIndex((shot) => time >= shot.start);
    const { start, length, picture, motif, line } = sequence[index];
    const t = time - start;
    if (index !== part) {
      if (!still && part >= 0) copy.drawImage(print, 0, 0);
      previousTime = 0;
      part = index;
      heading.textContent = part === landing ? titleFor(id) : '';
      subtitle.textContent = line;
      note();
    }
    if (cue !== part && t > length * 0.56) {
      cue = part;
      if (part === landing) chime(id === 'dry' ? 55 : notes[id] * (id === 11 ? 1.5 : 0.75), voices);
    }
    if (!still) filmFoley(motif, t, previousTime, voices);
    previousTime = t;
    draw(picture, motif, t);
    // Dissolve through the previous painting, keeping the captions separate.
    if (!still && part > 0 && t < 0.68) {
      const fade = t / 0.68;
      stage.save();
      stage.globalAlpha = 1 - fade * fade * (3 - 2 * fade);
      stage.drawImage(transition, 0, 0);
      stage.restore();
    }
    const alpha = still ? 1 : Math.max(0, Math.min(1, t / 0.52, (length - t) / 0.6));
    print.style.opacity = still ? 1 : Math.min(1, time / 0.66, (total - time) / 0.66);
    $('filmWords').style.opacity = still ? 1 : Math.min(1, alpha * 1.25, t / 0.58);
    heading.style.opacity = still ? 1 : Math.max(0, Math.min(1, (t - 0.23) / 0.75));
    $('filmMeter').style.transform = 'scaleX(' + time / total + ')';
    if (still) pause.textContent = part === sequence.length - 1 ? '回到案卷' : '下一幕';
  }
  function advance(now) {
    if (paused || closed) return;
    if (last && now - last < 1000 / 30 - 1) {
      frame = requestAnimationFrame(advance);
      return;
    }
    if (last) time += Math.min((now - last) / 1000, 0.18);
    last = now;
    if (time >= total) return exit();
    display();
    frame = requestAnimationFrame(advance);
  }
  function hold() {
    if (!ready) return;
    if (still) {
      if (part === sequence.length - 1) return exit();
      time = sequence[part + 1].start + sequence[part + 1].length * 0.78;
      display();
      return;
    }
    paused = !paused;
    pause.textContent = paused ? '继续' : '暂停';
    if (paused) {
      cancelAnimationFrame(frame);
      stopVoices();
    } else {
      if (part >= 0) ambience(sequence[part].motif, voices);
      last = 0;
      frame = requestAnimationFrame(advance);
    }
  }
  function visibility() {
    if (document.hidden) {
      stopVoices();
      if (!paused && !still && ready) hold();
    }
  }
  screen.oncancel = (e) => {
    e.preventDefault();
    exit();
  };
  screen.onkeydown = (e) => {
    if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      hold();
    }
  };
  document.addEventListener('visibilitychange', visibility);
  $('leaveFilm').onclick = exit;
  $('filmSound').onclick = () => {
    toggleSound();
    soundLabel();
    stopVoices();
    if (!paused) note();
  };
  soundLabel();
  $('filmNo').textContent = id === 'dry' ? 'EX' : roman[id + 1];
  pause.textContent = still ? '下一幕' : '暂停';
  pause.onclick = hold;
  $('filmMeter').style.transform = 'scaleX(0)';
  subtitle.textContent = heading.textContent = '';
  print.style.opacity = 0;
  document.body.classList.add('projecting');
  screen.showModal();
  pause.focus();
  Promise.all(sequence.map(({ picture }) => picture.decode().catch(() => null))).then(() => {
    if (closed) return;
    ready = true;
    if (still) {
      time = sequence[0].length * 0.78;
      display();
    } else if (document.hidden) hold();
    else frame = requestAnimationFrame(advance);
  });
}
function installCinema() {
  commands.rewind = () =>
    show(
      '回到钟响前？',
      '第十四封　·　十月三十日',
      '<p>回到第一次拆开第十四封时。墨水、证词和改写一并恢复。此后所做的选择会清除，已收录的尾声保留。</p><div class="row">' +
        flat('close', '取消') +
        primary('return14', '重新拆信') +
        '</div>',
    );
  commands.return14 = () => {
    closeSheet();
    if (!reopen()) return;
    browsing = false;
    go(14);
  };
  commands.gallery = () => {
    const cards = codas.map((row, i) => {
      const open = s.ends.includes(i);
      const onlyDry = !i && s.reels.dry && !s.reels[0];
      const key = onlyDry ? 'dry' : i;
      const art = open ? '<img alt="" src="' + painting(codaFor(key)[0]) + '">' : '';
      return task(
        'film:' + key,
        art + '<small>' + roman[i + 1] + '</small><b>' + (open ? titleFor(key) : '未拆封') + '</b>',
        'frame',
        !open,
      );
    });
    show(
      '尾声放映室',
      'E P I L O G U E S　·　' + s.ends.length + ' / 12',
      '<div class="collection">' +
        cards.join('') +
        '</div>' +
        '<p class="small">' +
        (s.ends.length ? '每四幕是同一场救援的四份笔录。重映不改动本局。' : '封卷后，尾声会收在这里。') +
        (s.reduce ? ' 已减少动态，可逐幕翻看。' : '') +
        '</p>' +
        '<div class="row">' +
        (s.reels.dry && s.reels[0] ? flat('film:dry', '墨尽异篇') : '') +
        flat('close', '合上') +
        '</div>',
      'wide',
    );
  };
  commands.film = (key) => {
    const id = key === 'dry' ? 'dry' : Number(key);
    if (id === 'dry' ? !s.reels.dry && !s.ending?.dry : !s.ends.includes(id)) return;
    playFilm(id, s.reels[id] || {});
  };
}
