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
    (s.san >= 80 ? '清醒' : s.san >= 60 ? '不安' : s.san >= 40 ? '焦虑' : s.san >= 20 ? '恍惚' : '濒临崩溃');
  for (let k of ['calm', 'reduce']) document.body.classList.toggle(k, s[k]);
  document.body.classList.toggle('shaken', s.san < 40 && !s.calm);
  document.body.classList.toggle('critical', s.san < 30);
  document.body.classList.toggle('visions', lunar()[1] > 0 && !s.calm);
  document.body.classList.toggle('delirious', s.breaks >= 3 && !s.calm);
  if (s.calm) {
    document.body.classList.remove('haunt');
    $('shadow').className = '';
  }
  if ($('metersCopy'))
    $('metersCopy').innerHTML = document.querySelector('.meters').innerHTML.replaceAll(' id="', ' data-id="');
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
  if (state.trips.includes(i) || state.visited.includes(i)) return 0;
  return spend(Math.ceil(sites[i][3] * 0.59));
}
// Eight positions on the way to the Black Loch's full moon, independent of wall time.
const phases = [
  ['新月', 0, 0, '一辆遮了车徽的马车在站外等人。'],
  ['微光', 0, 0, '有人取走了门房的第二把钥匙。'],
  ['蛾眉', 0, 0, '仆人在客房北窗钉了一颗钉子。'],
  ['上弦', 30, 5, '湖边多了一排赤足的脚印。'],
  ['盈月', 30, 5, '黑袍人用灯照过每一扇窗。'],
  ['盈凸', 30, 5, '有人把十三根绳索运过浅滩。'],
  ['望前', 30, 5, '集会名册被拆开，重新排了次序。'],
  ['满月', 100, 15, '女巫团封住了湖西的车道。'],
];
const lunar = () => phases[state.moon];
const tainted = () => state.ink >= 40 || state.shadowInk;
function advanceTime(major = true) {
  const s = state;
  if (major) s.moon = Math.min(s.at >= 14 ? 7 : 6, s.moon + 1);
  s.time++;
  for (const msg of s.post.filter((m) => m.due <= s.time)) {
    if (msg.watch) {
      s.watchOrder = 'ready';
      refreshQuotes();
    }
    s.replies.push(msg);
    fx('pigeon');
    toast(msg.bird + '回来了 · 查看鸽房');
  }
  s.post = s.post.filter((m) => m.due > s.time);
  hud();
  save();
}
function riskWarning(gain, loss = 0) {
  return state.sight + gain >= 100 || state.san <= loss
    ? '见闻 ' + state.sight + '，理智 ' + state.san + '。继续会触发不可逆结局《湖底来信》。'
    : '';
}
function safe(gain, loss, fn) {
  const warning = riskWarning(gain, loss);
  if (!warning) return fn();
  popup('封卷警告', 'No return', '<p class="warn">' + warning + '</p>', [
    ['取消，不作变动', shut],
    ['确认继续', fn],
  ]);
}
function settle(loss = 0, gain = 0, cost = 0) {
  let s = state;
  s.san = clamp(s.san - loss);
  s.sight = clamp(s.sight + gain);
  s.oil = clamp(s.oil - cost);
  if (!s.san || s.sight === 100) {
    end('eyes', s.san ? 'sight' : 'san');
    return true;
  }
  hud();
  save();
  if (!s.oil && cost) {
    s.position = 11;
    s.phase = 'out';
    desk();
    popup(
      '灯灭了',
      'Home',
      '<p>约翰摸黑回房。今夜的记录已经收好。歇到换班，补油后再出门。</p>',
      [['回房休息', rest, 'primary']],
      true,
    );
    return true;
  }
  return false;
}
function rest() {
  shut();
  const s = state;
  if (s.ending) return;
  s.phase = '';
  s.oil = clamp(s.oil + 40);
  if (!s.rewards[daily('sleep')]) {
    s.san = clamp(s.san + 15);
    s.rewards[daily('sleep')] = 1;
  }
  s.clock += 60;
  advanceTime();
  desk();
  toast('换班 · 灯火 ' + s.oil + '　理智 ' + s.san);
}
function rollCheck(id) {
  const target = clamp(state.sight + lunar()[2]),
    d = 1 + Math.floor(Math.random() * 100);
  return (state.rolls[id] = {
    target,
    d,
    pass: d <= target,
    label: 'd100 · ' + d + ' / ' + target + (d <= target ? ' 成功' : ' 失手'),
  });
}
function changeInk(ink, exposure, note = '') {
  const s = state;
  s.ink = clamp(s.ink + ink);
  s.exposed = clamp(s.exposed + exposure);
  if (s.ink === 100 || s.exposed === 100) {
    s.knock = true;
    s.knockNote = note;
  }
  hud();
  save();
  if (s.knock) knocking();
}
function knocking() {
  const s = state;
  popup(
    '有人在敲门',
    'Three knocks',
    '<p>门外的人用你的声音问：“这一笔，算谁写的？”</p><p>门铃不响。门缝里流进一线黑水。旧案卷还在桌上。</p>',
    [
      ['关灯躲过 · 回房，灯火减半', () => finish(false)],
      ['隔门听完 · 理智 −8', () => finish(true), 'outline', s.san <= 8],
    ],
    true,
  );
  function finish(listen) {
    s.ink = Math.min(65, s.ink);
    s.exposed = Math.min(30, s.exposed);
    s.knock = false;
    const note = s.knockNote;
    s.knockNote = '';
    if (listen) {
      s.san -= 8;
      addFact('knock', '门缝下的湿纸', '字向左倒。每一笔末端都有细砂。请比对第九封。', ['湖底'], '夜访');
    } else s.oil = Math.ceil(s.oil / 2);
    desk();
    renderText();
    advanceTime();
    if (note && held(note)) readCard(note);
  }
}
function moonBook() {
  popup(
    '湖上月历',
    'Lunar Watch',
    '<p>墨染 ' +
      state.ink +
      '　暴露 ' +
      state.exposed +
      '　见闻 ' +
      state.sight +
      '</p><p>读到关键来信、休息或蹲守会推进月相。满月由第十五封引来，启程才封路。手动读档退一相。重访不收路费。</p><p>本相检定修正 +' +
      lunar()[2] +
      '。检定前可查看代价。</p>' +
      phases
        .map(
          ([n, _, __, t], i) =>
            '<p class="' +
            (i === state.moon ? 'quote' : 'minor') +
            '">' +
            n +
            '　' +
            (i <= state.moon ? t : '雾未散') +
            '</p>',
        )
        .join(''),
    [...(state.replies.length ? [['查看回信', dovecote]] : []), ['合起', shut]],
  );
}
const pigeonNames = ['灰灰', '白白', '小黑'];
const mail = [
  [
    '纸上的痕迹是谁留的？',
    '管家借过一张吸墨纸。回看第一封。',
    '汤姆说第三封里的茶盘有夹层。',
    '有砂的墨是从湖底灌的。再看第九封。',
  ],
  [
    '黑布的绣法有几家在用？',
    '问霍夫曼要封袋，拿去比湖岸的石头。',
    '里昂的来信在玫瑰丛，手套在卧房。',
    '衣服不认主人。去问落闩的那个人，别问水。',
  ],
  [
    '七号杯经了谁的手？',
    '药剂铺另留了送检人的签名。',
    '伊芙琳想叫你再看第十二封。她站在窗外。',
    '别再看杯子。把笔放回十七日晚那架钢琴上。',
  ],
];
function dovecote() {
  const s = state;
  popup(
    '鸽房',
    'Pigeon Post',
    '<p>在家中、玫瑰丛、书房或湖岸发信。收新信、蹲守或休息后查看回信。墨染高时私信会迟到，暴露会招来截信。</p>' +
      s.post.map((m) => '<p>' + m.bird + ' · 在途，余 ' + (m.due - s.time) + ' 步</p>').join('') +
      s.replies
        .slice()
        .reverse()
        .map((m) => '<p class="quote">' + m.bird + '　' + m.q + '<br>' + m.text + '</p>')
        .join(''),
    [
      ...(threadStatus('bell') === 'verified' && !s.watchOrder && canPursue()
        ? [['寄出避险口令', sendWarning]]
        : []),
      ...mail
        .map(([q], i) => [
          q,
          () => dispatchBird(i),
          'outline',
          s.ending ||
            s.at > 14 ||
            (![0, 1, 4, 11].includes(s.scene) && s.screen === 'SCENE') ||
            (i === 1 && s.at < 9) ||
            (i === 2 && !held(7)),
        ])
        .filter((_, i) => i === 0 || (i === 1 && s.at >= 9) || (i === 2 && held(7))),
      ['关闭', shut],
    ],
  );
}
function dispatchBird(q) {
  const s = state;
  popup(
    mail[q][0],
    'Choose a bird',
    '<p>灰灰送公函，白白走私宅，小黑飞进雾里。每只鸽子一次只能捎一个问题。</p>',
    pigeonNames.map((bird, i) => [
      bird + [' · 公开', ' · 私下', ' · 禁忌，暴露 +30'][i],
      () => {
        let text = mail[q][i + 1],
          due = s.time + 1;
        if (i === 1 && s.ink >= 40) due++;
        if (i === 1 && choice(2) === 1 && q === 0) text = '汤姆认出小孩的鞋印了。去看第四封楼梯边的声音。';
        if (i === 1 && s.exposed >= 45) text = '封蜡已破，信纸一片空白。';
        if (i === 2 && s.ink >= 40) text += '　〔淡墨后添〕别让维尔读。';
        s.post.push({ bird, text, due, q: mail[q][0] });
        shut();
        fx('pigeon');
        changeInk(0, i === 2 ? 30 : 0);
        toast(bird + '已飞离窗台');
      },
      'outline',
      s.post.some((m) => m.bird === bird) || (i === 0 && choice(14) === 0 && s.at >= 13),
    ]),
  );
}
