const scenery = [
  'outside',
  'inside',
  'inside',
  'inside',
  'outside',
  'wet',
  'inside',
  'inside',
  'inside',
  'inside',
  'wet',
  'inside',
  'outside',
  'inside',
  'dry',
];
const edgeCuts = [
  '0 15%,23% 36%,35% 77%,27% 100%,0 100%',
  '0 93%,27% 90%,47% 88%,77% 86%,100% 88%,100% 100%,0 100%',
  '0 68%,22% 56%,35% 68%,24% 100%,0 100%',
  '64% 100%,89% 80%,100% 68%,100% 100%',
  '0 74%,13% 78%,30% 100%,0 100%',
  '0 70%,22% 89%,58% 94%,100% 85%,100% 100%,0 100%',
  '0 87%,30% 90%,55% 95%,100% 88%,100% 100%,0 100%',
  '75% 75%,100% 64%,100% 100%,72% 100%',
  '39% 82%,48% 88%,68% 91%,82% 87%,100% 81%,100% 100%,40% 100%',
  '0 86%,50% 91%,100% 93%,100% 100%,0 100%',
  '0 0,15% 0,8% 48%,14% 100%,0 100%',
  '0 88%,34% 93%,61% 100%,0 100%',
  '0 46%,13% 61%,21% 100%,0 100%',
  '47% 100%,73% 39%,95% 42%,87% 100%',
  '0 66%,26% 70%,73% 76%,70% 100%,0 100%',
];
function portrait(n, alt = false) {
  const [x, y, w] = eyeLine[n],
    image = asset('portraits/' + (n + (alt ? 12 : 0)));
  let eyes =
    n === 11
      ? ''
      : [-1, 1]
          .map((sign) => '<i class="blink" style="--ex:' + (x + (sign * w) / 2) + '%;--ey:' + y + '%"></i>')
          .join('');
  return (
    '<div class="portrait ' +
    (alt ? 'tension' : '') +
    '"><div class="face" style="--portrait:url(' +
    image +
    ');--ex:' +
    x +
    '%;--ey:' +
    y +
    '%"><img alt="' +
    people[n] +
    '" src="' +
    image +
    '"><i class="eyes"></i>' +
    eyes +
    '</div></div>'
  );
}
function speech(n, line, alt = false, title = '交谈', actions = []) {
  popup(people[n], title, portrait(n, alt) + '<p>' + esc(line) + '</p>', [...actions, ['合上记录', shut]]);
  modal.className = 'speech';
  rememberLayer('DIALOGUE', { n, line, alt, title });
}
function family() {
  enterScene(11, false, 0);
}
$('family').onclick = family;
function familyItem(j) {
  const id = ['photo', 'dove', 'reply', 'rest'][j],
    key = id === 'reply' ? 'reply' : daily(id),
    gain = [10, 5, 8, 15][j];
  if (j === 1) return dovecote();
  let a = [
    '相纸边上有半枚指印。艾拉在背面写道：“今天，她已经会朝着你的椅子笑了。”',
    '灰灰缩起一只脚。白白挨了过来。小黑侧着头，听楼上的摇篮声。',
    '约翰，家里一切都好。别忘了围巾。我和孩子夜夜都在窗前留一盏灯。',
    '木椅吱呀响了一声。伯母在哼一支很慢的歌。',
  ][j];
  speech([0, 1, 2, 1][j], a, state.at > 8, places[11].pins[j][2], [
    [
      '理智 +' + gain + (j === 3 ? ' · 休息一小时' : ''),
      () => {
        shut();
        if (j === 3) return rest();
        recover(key, gain);
        save();
        refreshPins();
      },
      'primary',
      (j !== 3 && (state.san === 100 || state.rewards[key])) || state.ending,
    ],
  ]);
  rememberLayer('FAMILY', { j });
}
function artScene(i) {
  const frame = $('frame'),
    url = asset('scenes/' + i);
  frame.parentElement.style.setProperty('--back', 'url(' + url + ')');
  frame.innerHTML = '<div class="land"></div>' + viewFx(scenery[i]);
  foreground(frame, url, edgeCuts[i]);
  parallax(frame);
  glass(i, frame, [
    places[i]?.light ||
      [
        [25, 43, 17],
        [8, 34, 18],
        [69, 17, 21],
      ][i - 12],
  ]);
  if (i === 1) glass(i, frame, [[88, 56, 17]]);
}
function enterScene(i, preview = false, cost = 0) {
  state.scene = i;
  const title = i === 11 ? '史考特家' : sites[i][0] + ' · ' + sites[i][1];
  if (i !== 11 && (preview || !canVisit(i))) {
    state.screen = 'PREVIEW';
    return previewLocation(i, title);
  }
  state.screen = 'SCENE';
  openStage(
    'field',
    stageHeader(title, i === 11 ? 'Home · 1896' : 'Investigation  /  ' + letters[state.at][0]) +
      '<div class="theatre"><div id="frame"></div><button class="outline" id="observe">' +
      icon('lantern') +
      '举灯观察</button></div>' +
      '<div class="dock sceneDock"><div id="portraitDock">' +
      portrait(places[i].actor, state.at >= 12) +
      '</div><div id="sentence"></div><div id="choices"></div></div>',
  );
  bindHead();
  artScene(i);
  refreshPins();
  if (cost) {
    let trace = i === 5 && !state.seen['ruin'] ? 8 : 0;
    if (trace) state.seen.ruin = true;
    if (settle(trace, 0, cost)) return;
    toast('灯火 −' + cost + (trace ? '　理智 −8' : ''));
  }
  save();
}
let revealTimeout;
function refreshPins() {
  const i = state.scene,
    loc = places[i],
    home = i === 11,
    frame = $('frame');
  if (!frame || !loc || state.screen !== 'SCENE') return;
  all('.hot').forEach((el) => el.remove());
  const pins = loc.pins;
  const label = (j) => (home ? '' : '○ ') + pins[j][2];
  const inspectPin = (j) => (home ? familyItem(j) : investigate(i, j));
  for (const [j, [x, y]] of pins.entries()) {
    const b = document.createElement('button');
    b.className = 'hot' + (state.seen[i + '-' + j] ? ' done' : '');
    b.dataset.pin = j;
    b.style.left = x + '%';
    b.style.top = y + '%';
    b.innerHTML = '<span>' + label(j) + '</span>';
    b.onclick = () => inspectPin(j);
    frame.append(b);
  }
  const known = state.visited.includes(i);
  $('sentence').innerHTML =
    '<strong>' +
    (home ? '艾拉与维尔' : known ? '已取证 · ' + sites[i][5] : '走访 · ' + sites[i][1]) +
    '</strong><p>' +
    (known ? siteQuestions[i] : loc.hint) +
    '</p>';
  actionBar('choices', [
    [home ? '与艾拉交谈' : '质询与行动', () => converse(i)],
    [
      '调查清单',
      () =>
        popup(
          '举灯细看',
          'Inspection',
          home ? '' : '<p class="minor">' + (known ? siteQuestions[i] : loc.hint) + '</p>',
          pins.map((_, j) => [
            label(j) + (state.seen[i + '-' + j] ? ' · 已查' : ''),
            () => {
              shut();
              inspectPin(j);
            },
          ]),
        ),
    ],
    [home ? '回到书桌' : '返回地图', home ? desk : () => locations(), 'primary'],
  ]);
  $('observe').onclick = () => {
    clearTimeout(revealTimeout);
    frame.classList.add('reveal');
    fx('metal');
    if (!home) pose(false);
    revealTimeout = setTimeout(() => frame.classList.remove('reveal'), 4400);
  };
}
function pose(take) {
  // Interior actions keep the investigator at the near plane, outside the painted furniture.
  if (![0, 2, 3, 4, 5, 8].includes(state.scene)) {
    const light = document.createElement('i');
    light.className = 'light searchBeam';
    $('frame').append(light);
    setTimeout(() => light.remove(), 2100);
    return;
  }
  $('inspectMan')?.remove();
  let man = document.createElement('div');
  man.id = 'inspectMan';
  if (take) man.className = 'take';
  $('frame').append(man);
  setTimeout(() => man.remove(), take ? 900 : 2200);
}
function converse(i) {
  if (i === 11) return speech(2, state.at >= 9 ? places[11].later : places[11].line);
  const actions = [
    ['进入质询室', bureau],
    ['蹲守 · 观察月相', () => watch(i)],
  ];
  if ([0, 1, 4].includes(i)) actions.unshift(['放飞信鸽', dovecote]);
  if (i === 5) actions.unshift(['立石存档', slots]);
  if (i === 0 && state.at >= 11) actions.unshift(['借阅集会名册', roster]);
  if (i === 3 && held('register') && !state.promise)
    actions.unshift(['请求亚瑟接应', () => question('arthur')]);
  if (i === 10) {
    addFact('draft', '信稿两面', places[i].line + '\n' + places[i].later, ['里昂'], '卧房 · 未寄');
    hud();
  }
  const second = !!state.talk[i];
  state.talk[i] = true;
  const loc = places[i];
  let t = second ? loc.later : loc.line;
  if (i === 3 && !state.promise && second) t = '把那本册子给我看看。我得先知道里面都有谁。';
  if (i === 7 && !held('maid') && second) t = '送检人还在。把检单给她看，她才肯认杯子。';
  if (i === 2 && held(2)) t = '蜡封已经打开。别把原契当成抄件寄出去。';
  if (i === 4 && held(4)) t = '袖边两家都用。要让我的人出发，把物证交给我。';
  speech(loc.actor, t, second, i === 10 ? '信稿 · 未寄' : sites[i][1], actions);
}
function watch(i) {
  if (state.seen['watch' + i]) return readCard('watch' + i);
  popup(
    '蹲守 · ' + sites[i][1],
    'Stakeout',
    '<p>推进一格，灯火 −5。观察来往的人，也让信鸽有时间飞回来。</p>',
    [
      [
        '留下',
        () => {
          shut();
          advanceTime();
          state.seen['watch' + i] = true;
          addFact(
            'watch' + i,
            lunar()[0] + ' · 蹲守',
            lunar()[3] +
              [
                '有人从玫瑰丛取走一张空信封。',
                '汤姆在窗格上呵气。',
                '门后有人试银钥匙。',
                '一只手从门缝里探出来，往上摸。',
                '有人把袖口反卷起来。',
                '黑影逐一试过绳套。',
                '酒馆后门送出十三份冷餐。',
                '女仆捧着杯盒走过。',
                '钟楼下没有绳。',
                '仆人把两瓶血分开放。',
                '有人向温特伯里的方向看。',
              ][i],
            [],
            sites[i][1],
          );
          if (!settle(0, 0, 5)) readCard('watch' + i);
        },
        'primary',
      ],
      ['离开', shut],
    ],
  );
}
function investigate(i, j) {
  if (
    state.screen !== 'SCENE' ||
    state.scene !== i ||
    i >= 11 ||
    !Number.isInteger(j) ||
    !places[i]?.pins[j] ||
    !canVisit(i)
  )
    return;
  const s = state,
    k = i + '-' + j,
    id = j ? k : String(i);
  if (i === 6 && j === 2) {
    if (!recover(daily('tea'), 8)) toast('热茶已经凉了。');
    return;
  }
  if (s.seen[k]) return readCard(id);
  const gain = j === 0 ? Math.ceil(sites[i][4] / 2) : k === '7-2' && held('old-veil') ? 0 : 1,
    loss = places[i].pins[j][4] || 0;
  safe(gain, loss, () => {
    shut();
    let { title, text } = clueAt(i, j);
    const source = sites[i][1];
    if (!j) {
      s.visited.push(i);
      s.evidenceHint = i;
      s.lastAt = s.at;
    }
    if (i === 10 && !j && s.at < 11) text = text.split('两道折痕')[0] + '两道折痕叠在一起，底下的字辨不清。';
    const words = !j
      ? [
          ['里昂', '伊芙琳'],
          ['守秘人'],
          ['血誓契书'],
          ['紫杉木'],
          ['三重螺旋', '两家', '共用袖纹'],
          ['湖底'],
          ['十三人'],
          ['洋地黄', '七号杯', '女仆', '喝完'],
          ['黑曜石'],
          ['劳伦'],
          ['伊芙琳', '里昂'],
        ][i]
      : [];
    s.seen[k] = true;
    addFact(id, title, text, words, source);
    if (i === 8 && s.seen['8-1'] && s.seen['8-0'] && !s.seen.bell) {
      s.seen.bell = true;
      fx('bell');
      addFact('bell', '沉钟', '钟舌拆去七十年。水下刚敲了一声。', ['沉钟'], '修道院');
    }
    if (settle(loss, gain)) return;
    pose(true);
    refreshPins();
    fx('paper');
    popup(
      title,
      source,
      '<p class="quote">' +
        esc(text) +
        '</p><p>' +
        [fieldNote(id), j === 0 ? siteQuestions[i] : ''].filter(Boolean).join('</p><p>') +
        '</p><p class="minor">灯火 ' +
        s.oil +
        '　理智 ' +
        s.san +
        '　见闻 ' +
        s.sight +
        '</p>',
      [
        ...forkIds
          .filter((k) => j === 0 && forks[k].site === i && threadReady(k) && threadStatus(k) !== 'verified')
          .map((k) => ['重演 · ' + forks[k].name, () => openThread(k), 'primary']),
        ...fieldActions(id),
        ['继续查看', shut],
        ['去质询', bureau],
        ['回到信桌', desk, 'primary'],
      ],
    );
    rememberLayer('CARD', { id });
  });
}

// The eighth letter changes what John can see at the jetty. The water never supplies proof.
function atReflection() {
  return (
    state.screen === 'SCENE' &&
    state.scene === 4 &&
    canVisit(4) &&
    held('4-2') &&
    held('cloth') &&
    choice(8) === 0 &&
    lunar()[1] > 0 &&
    !held('mender') &&
    !held('4-3') &&
    !held('waterThread')
  );
}
function fieldNote(id) {
  if (id === '4-2' && atReflection())
    return '我把画着黑布的那页摊在膝上。纸上的青线断了，水里的那截还在往前缝。';
  if ((id === '8' || id === '8-1') && held('bell')) return card('bell').text;
  if (id === '7-2' && !held(7)) return '图谱里的检单上也有杯号。';
  return '';
}
function fieldActions(id) {
  const actions = [];
  if (id === '4-2' && atReflection()) actions.push(['看水里的针脚', inspectThread]);
  if (id === '4-2' && held('waterThread')) actions.push(['翻看栈桥私记', () => readCard('waterThread')]);
  if (state.at < 11 || !canPursue() || act() !== 1) return actions;
  if (['cloth', '4-3', 'waterThread', sleeveVoice].includes(id) && canAskSeam())
    actions.push(['问女仆袖边的针脚', askSeam]);
  if (['7', '7-2', '7-3'].includes(id) && canCheckBox()) actions.push(['请药剂师核对杯盒', checkBox]);
  if (id === 'sealNote') actions.push(['找送酒女仆', () => question('maid')]);
  return actions;
}
function inspectThread() {
  if (!atReflection()) return;
  const cost = spend(3),
    exposure = lunar()[1],
    enough = state.oil > cost;
  popup(
    '水里的针脚',
    '冷月湖 · 栈桥',
    '<p>第八封里，水下也有一圈立石。这一回，我把灯挪到纸边。</p>' +
      '<p>只有一次机会。掷出不高于 ' +
      clamp(state.sight + lunar()[2]) +
      ' 的点数，才能看清针法。也可直接比对界石拓纹。</p>' +
      '<p>灯火 −' +
      cost +
      '　理智 −7　见闻 +5　暴露 +' +
      exposure +
      '</p>' +
      (state.exposed + exposure >= 100 ? '<p class="warn">暴露将满，会有人敲门。</p>' : '') +
      (enough ? '' : '<p>灯油不足，回房补给后再来。</p>'),
    [
      ['移开目光', shut],
      [
        '掷骰辨认',
        () =>
          safe(5, 7, () => {
            if (!atReflection() || state.oil <= cost) return;
            shut();
            const roll = rollCheck('waterThread');
            addFact(
              'waterThread',
              '栈桥 · 水里的针脚',
              roll.pass
                ? '两针短，一针长。缝到断口，针尖又从第一针探了出来。'
                : '灯芯爆了一声。水面散开，纸上的断线仍在原处。',
              [],
              roll.label,
            );
            if (settle(7, 5, cost)) return;
            changeInk(0, exposure, 'waterThread');
            if (!state.knock) readCard('waterThread');
          }),
        'primary',
        !enough,
      ],
    ],
  );
}
