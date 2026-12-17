const clamp = (x, a = 0, b = 100) => Math.min(b, Math.max(a, x));
function conditions() {
  let s = state;
  for (let [id, v] of [
    ['oil', s.oil],
    ['san', s.san],
    ['sight', s.sight],
  ])
    $(id).dataset.value = v;
  $('san').title =
    s.san +
    ' · ' +
    (s.san >= 80
      ? '清醒'
      : s.san >= 60
        ? '不安'
        : s.san >= 40
          ? '焦虑'
          : s.san >= 20
            ? '恍惚'
            : '濒临崩溃');
  for (let k of ['calm', 'reduce']) document.body.classList.toggle(k, s[k]);
  document.body.classList.toggle('shaken', s.san < 40 && !s.calm);
  document.body.classList.toggle('critical', s.san < 30);
  document.body.classList.toggle('visions', s.sight >= 40 && !s.calm);
  document.body.classList.toggle('delirious', s.breaks >= 3 && !s.calm);
  if (s.calm) {
    document.body.classList.remove('haunt');
    $('shadow').className = '';
  }
  if ($('metersCopy'))
    $('metersCopy').innerHTML = document
      .querySelector('.meters')
      .innerHTML.replaceAll(' id="', ' data-id="');
}
function recover(key, n) {
  if (state.rewards[key] || state.ending) return false;
  let before = state.san;
  if (before === 100) return false;
  state.san = clamp(before + n);
  state.rewards[key] = true;
  hud();
  save();
  toast('理智 +' + (state.san - before));
  return true;
}
function daily(k) {
  return letters[state.at][0] + ':' + k;
}
function spend(n) {
  return Math.ceil(n * (state.san < 20 ? 1.4 : state.san < 40 ? 1.2 : 1));
}
function fare(i) {
  return spend(state.trips.includes(i) ? 3 : Math.ceil(sites[i][3] * 0.59));
}
// Resolve in one transaction. Resume a pending ritual only after all survival events.
function settle(sanLoss = 0, sightGain = 0, cost = 0, after = '') {
  let s = state;
  s.san = clamp(s.san - sanLoss);
  s.sight = clamp(s.sight + sightGain);
  s.oil = clamp(s.oil - cost);
  if (s.sight === 100) {
    end('eyes');
    return true;
  }
  if (!s.san) {
    s.layer = null;
    let severity = Math.min(++s.breaks, 3);
    s.san = [0, 25, 20, 15][severity];
    s.oil = clamp(s.oil - [0, 25, 35, 40][severity]);
    if (severity === 2) s.sight = clamp(s.sight + 5);
    if (s.sight === 100) {
      end('eyes');
      return true;
    }
    s.phase = 'sanity';
    s.position = 11;
    s.after = after;
    s.screen = 'DESK';
    s.scene = -1;
    clearStage();
    hud();
    save();
    phase();
    return true;
  }
  if (!s.oil) {
    s.layer = null;
    s.phase = 'night';
    s.after = after;
    s.until = Date.now() + 8000;
    save();
    hud();
    phase();
    return true;
  }
  hud();
  save();
  return false;
}
function sanityEvent() {
  let n = Math.min(3, state.breaks);
  popup(
    '迷失 · 第 ' + state.breaks + ' 次',
    'Sanity fracture',
    '<p>' +
      [
        '',
        '你在镇口醒来。提灯横卧在鞋旁，煤油淌了一地。',
        '井底传来维尔读信的声音。你睁开眼，已经坐在镇口的石阶上。',
        '镇口的路牌写着你的名字。你在口袋里摸到一张回家的车票，日期是一百年前。',
      ][n] +
      '</p><p>灯火 −' +
      [0, 25, 35, 40][n] +
      '　理智回到 ' +
      state.san +
      (n === 2 ? '　见闻 +5' : '') +
      '</p><p class="minor">已退回安全地点。证物与推断全部保留。</p>',
    [
      [
        state.oil ? '稳住呼吸' : '查看提灯',
        () => {
          state.phase = '';
          shut();
          if (!state.oil) settle(0, 0, 0, state.after);
          else resumeAfter();
        },
        'primary',
      ],
    ],
    true,
  );
}
function resumeAfter() {
  let task = state.after;
  state.after = '';
  save();
  if (task === 'ritual') ritual();
  else if (task === 'false') end('false');
  else if (state.screen === 'DESK') desk();
}
