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
  // 旁证和主证共用六次恢复。按已获奖励计数，删线、读旧档都不重置。
  const pair = /^pair\d+$/;
  if (pair.test(key)) {
    if (Object.keys(state.rewards).filter((k) => pair.test(k)).length >= 6) return false;
    n = Math.min(n, 3);
  }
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
  if (state.trips.includes(i) || state.visited.includes(i)) return 0;
  return spend(Math.ceil(sites[i][3] * 0.59));
}
const fractureOil = [0, 25, 35, 40];
// 预警与结算共用同一计算。见闻直接满百时，不再结算昏迷。
function exposure(loss, gain) {
  const san = clamp(state.san - loss),
    sight = clamp(state.sight + gain),
    severity = !san && sight < 100 ? Math.min(state.breaks + 1, 3) : 0;
  return {
    severity,
    san: severity ? [0, 25, 20, 15][severity] : san,
    sight: severity === 2 ? clamp(sight + 5) : sight,
  };
}
function riskWarning(gain, loss = 15) {
  const { severity, sight } = exposure(loss, gain);
  if (sight < 100) return '';
  return (
    '见闻 ' + state.sight + '。' +
    (severity === 2 ? '第二次昏迷还会增加 5 点见闻。' : '') +
    '继续将到 100，触发不可逆结局。'
  );
}
function relight() {
  if (state.phase !== 'night' || state.oil) return 0;
  state.oil = state.matchOil;
  state.matchOil = 0;
  return state.oil;
}
function settle(sanLoss = 0, sightGain = 0, cost = 0, after = '') {
  const s = state,
    before = s.oil,
    { san, sight, severity } = exposure(sanLoss, sightGain);
  s.san = san;
  s.sight = sight;
  s.oil = clamp(before - cost - fractureOil[severity]);
  if (severity) s.breaks++;
  if (s.sight === 100) {
    end('eyes', ['ritual', 'false'].includes(after) ? 'moon' : '');
    return true;
  }
  // 只在灯刚熄灭时保留备用油。昏迷后查看提灯会再次进入此处。
  if (!s.oil && before) s.matchOil = Math.min(10, Math.ceil(before / 2));
  if (severity) {
    s.layer = null;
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
      '</p><p>' +
      (state.oil ? '灯火 −' + fractureOil[n] : '灯火耗尽') +
      '　昏迷醒来，理智剩余 ' +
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
  else if (task === 'observation' && state.screen === 'SCENE') {
    // The card was already recorded and charged before the flame went out.
    investigate(state.scene, 3, false, true);
  } else if (state.screen === 'DESK') desk();
}
