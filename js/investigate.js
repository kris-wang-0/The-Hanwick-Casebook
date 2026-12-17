const scenery = [
  'outside',
  'inside',
  'inside',
  'inside',
  'outside',
  'wet',
  'inside',
  'inside',
  'outside',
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
  '0 95%,52% 91%,100% 93%,100% 100%,0 100%',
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
          .map(
            (sign) =>
              '<i class="blink" style="--ex:' + (x + (sign * w) / 2) + '%;--ey:' + y + '%"></i>',
          )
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
  popup(people[n], title, portrait(n, alt) + '<p>' + esc(line) + '</p>', [
    ...actions,
    ['合上记录', shut],
  ]);
  modal.className = 'speech';
  rememberLayer('DIALOGUE', { n, line, alt, title });
}
function converse(i, repeat = null) {
  let loc = places[i],
    late = state.at >= 12 || state.san < 40;
  let second = repeat ?? (!!state.talk[i] || late);
  if (repeat === null) state.talk[i] = (state.talk[i] || 0) + 1;
  save();
  let line = second ? loc.later : loc.line;
  let more = [];
  if (!second && i !== 2) more.push(['继续询问', () => converse(i), 'primary']);
  if (i === 1 || i === 8)
    more.push([
      '请管家点一盏灯',
      () => {
        shut();
        if (!recover('fred', 10)) toast('管家已经离开，灯还亮着。');
      },
      'outline',
      !!state.rewards.fred || state.san === 100,
    ]);
  speech(
    loc.actor,
    line,
    second,
    i === 10 ? '里昂的遗信' : i === 11 ? '史考特家' : '证言 · ' + sites[i][1],
    more,
  );
  rememberLayer('DIALOGUE', { i, second });
}
function family() {
  enterScene(11, false, 0);
}
$('family').onclick = family;
function familyItem(j) {
  const id = ['photo', 'dove', 'reply', 'rest'][j],
    key = id === 'reply' ? 'reply' : daily(id),
    gain = [10, 5, 8, 15][j];
  if (j === 1) fx('pigeon');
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
        if (recover(key, gain) && j === 3) state.clock += 60;
        save();
        refreshPins();
      },
      'primary',
      state.san === 100 || state.rewards[key] || state.ending,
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
  if (state.sight >= 40 && !state.calm && i < 11)
    frame.insertAdjacentHTML('beforeend', '<div id="silhouette"></div>');
}
function enterScene(i, preview = false, cost = 0) {
  state.screen = preview ? 'PREVIEW' : 'SCENE';
  state.scene = i;
  let title = i === 11 ? '史考特家' : sites[i][0] + ' · ' + sites[i][1];
  openStage(
    'field',
    stageHeader(
      title,
      preview
        ? 'Preview · 外景预览'
        : i === 11
          ? 'Home · 1896'
          : 'Investigation  /  ' + letters[state.at][0],
    ) +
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
    let anomaly = state.sight > 22 && Math.random() < (state.sight - 12) / 160;
    if (anomaly && !state.seen['whisper' + i]) {
      state.seen['whisper' + i] = true;
      if (settle(5)) return;
      toast('背后有人念出你的姓氏。理智 −5');
      fx('whisper');
    } else toast('灯火 −' + cost + (trace ? '　理智 −8' : ''));
  }
  save();
}
let revealTimeout;
function refreshPins() {
  let i = state.scene,
    loc = places[i],
    home = i === 11,
    preview = state.screen === 'PREVIEW';
  if (!$('frame') || !loc) return;
  all('.hot').forEach((el) => el.remove());
  let revealed = state.sight >= 20 && !preview && !home;
  let pins = loc.pins.slice();
  if (revealed) pins.push([49, 35, '重影 · 深入']);
  for (let [j, [x, y, name]] of pins.entries()) {
    let b = document.createElement('button');
    b.className = 'hot' + (state.seen[i + '-' + j] ? ' done' : '');
    b.dataset.pin = j;
    b.style.left = x + '%';
    b.style.top = y + '%';
    b.innerHTML = '<span>' + (j === 0 && !home ? '◆ ' : '') + name + '</span>';
    b.onclick = () =>
      preview ? toast('第二幕查案时才能取证') : home ? familyItem(j) : investigate(i, j);
    $('frame').append(b);
  }
  let known = state.visited.includes(i);
  $('sentence').innerHTML =
    '<strong>' +
    (preview
      ? '外景预览 · 未消耗灯火'
      : home
        ? '艾拉与维尔'
        : known
          ? '已取证 · ' + sites[i][5]
          : '寻物 · ' + loc.pins[0][2]) +
    '</strong><p>' +
    (preview ? '第十封起可实地调查。' : loc.hint) +
    (revealed && !state.seen[i + '-3'] ? '　灯下有一处重影。' : '') +
    '</p>';
  actionBar('choices', [
    ...(!preview
      ? [
          [
            home ? '与艾拉交谈' : i === 10 ? '读遗信' : '询问' + people[loc.actor].split('·')[0],
            () => converse(i),
          ],
        ]
      : []),
    [
      '调查清单',
      () =>
        popup(
          '举灯细看',
          'Inspection',
          preview
            ? '<p>当前仅可预览外景。</p>'
            : '<p class="minor">普通观察不耗灯火。深入重影消耗少量灯油。</p>',
          pins.map((a, j) => [
            (j === 0 && !home ? '◆ ' : '') + a[2] + (state.seen[i + '-' + j] ? ' · 已查' : ''),
            () => {
              shut();
              if (home) familyItem(j);
              else investigate(i, j);
            },
            'outline',
            preview,
          ]),
        ),
    ],
    [home ? '回到书桌' : '返回地图', home ? desk : () => locations(), 'primary'],
  ]);
  $('observe').onclick = () => {
    clearTimeout(revealTimeout);
    let f = $('frame');
    f.classList.add('reveal');
    fx('metal');
    if (!home) pose(false);
    revealTimeout = setTimeout(() => f.classList.remove('reveal'), 4400);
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
function investigate(i, j, probe = false, replay = false) {
  const k = i + '-' + j,
    [zone, name, req, , rise, title, text] = sites[i],
    loc = places[i],
    deep = j === 3;
  const found = state.seen[k],
    label = deep ? '重影 · ' + name : j === 0 ? title : loc.pins[j][2];
  const content = deep ? extraClues[i] : j === 0 ? text : loc.pins[j][3];
  if (deep && !found && !probe) {
    popup(
      '细看重影',
      'Insight',
      '<p>灯下有一张脸。再走近些，便能看清它的嘴形。</p><p class="minor">灯火 −' +
        spend(3) +
        '　理智 −15　见闻 +7</p>',
      [
        ['移开目光', shut],
        [
          '举灯凑近',
          () => {
            shut();
            investigate(i, j, true);
          },
          'primary',
        ],
      ],
    );
    return;
  }
  if (!replay && i === 6 && j === 2) {
    if (!recover(daily('tea'), 8)) toast('杯中只剩一点茶渍。');
  }
  if (!found) {
    let drain = deep ? 15 : j === 0 && [1, 2].includes(i) ? 8 : loc.pins[j]?.[4] || 0;
    state.seen[k] = true;
    if (!j && !state.visited.includes(i)) state.visited.push(i);
    if ((j !== 2 || i !== 6) && !state.cards.some((c) => c.object === k || (!j && c.site === i))) {
      addCard({
        date: letters[req][0],
        object: k,
        ...(!j ? { site: i } : {}),
        title: label,
        text: content,
      });
    }
    if (settle(drain, deep ? 7 : j === 0 ? rise : 0, deep ? spend(3) : 0)) return;
    if (deep) fx('whisper');
  }
  if (!replay) pose(true);
  refreshPins();
  fx('paper');
  let buttons = [
    ['继续查看', shut],
    ['回到信桌', desk, 'primary'],
  ];
  if (deep)
    buttons.unshift([
      '再看一眼 · 见闻 +8　理智 −15　灯火 −' + spend(3),
      () => {
        rememberLayer(null);
        if (!settle(15, 8, spend(3))) {
          shut();
          apparition();
          toast('理智 −15　见闻 +8');
        }
      },
    ]);
  popup(
    label,
    (j === 0 ? 'Physical evidence' : 'Observation') + ' · ' + letters[req][0],
    '<p class="minor">' +
      zone +
      ' · ' +
      name +
      '</p><p id="corrupt">' +
      esc(content) +
      '</p><p class="minor">' +
      (found ? '已查阅' : i === 6 && j === 2 ? '热气正散去。' : '已收录至线索板') +
      '　灯火 ' +
      state.oil +
      '　理智 ' +
      state.san +
      '　见闻 ' +
      state.sight +
      '</p>',
    buttons,
  );
  rememberLayer('INVESTIGATION', { i, j });
  if (!replay && deep) apparition();
}
