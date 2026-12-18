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
// The police log is separate from the player's inventory. Showing a document
// leaves it on the board and never commits the player to a final accusation.
const exhibits = [4, 7, 0, 10];
const witnessTitles = {
  register: '名册首行',
  motive: '伊芙琳的证言',
  maid: '送酒女仆的证言',
  followup: '女仆的补述',
};
function sheriffDialogue(i, filing) {
  const held = (id) => state.visited.includes(id);
  const filed = (id) => state.submitted.includes(id);
  const pending = exhibits.filter((id) => held(id) && !filed(id));
  const logged = exhibits.filter(filed).map((id) => sites[id][5]);
  const lines = [];
  if (logged.length) lines.push('已收' + logged.join('、') + '。');
  if (filed(0) && !filed(10) && !held(10)) lines.push('想核对回信，还要去里昂卧房找来信。');
  if (filed(10) && !filed(0) && !held(0)) lines.push('若有回信，去庄园的玫瑰丛找找。');
  if (filed(4) && filed(7)) {
    if (!hasWitness('maid'))
      lines.push('十月四日打翻了杯子。十七日晚，谁见过里昂把酒喝下去？医馆还有女仆的口供。');
    else if (state.seen['4-3'] && !hasWitness('followup'))
      lines.push('你在湖边看到的那个身影，回医馆找女仆再问一句。');
    else lines.push('四日和十七日的两只杯子，得分开记。喝完到遇害之间，还有一段时间没人说得清。');
  } else {
    if (!held(i) && !logged.length) lines.push(places[i].line);
    if (!held(4) && (i !== 4 || logged.length)) lines.push('还缺拓纹，去冷月湖岸查刻符石头。');
    if (!held(7) && (i !== 7 || logged.length))
      lines.push(canVisit(7) ? '还缺检单，去医馆查看桌上的图谱。' : '检单要到十月二十四日才能去医馆取。');
    if (held(7) && !hasWitness('maid'))
      lines.push(places[7].later + (i === 4 ? '去医馆就能查阅。' : ''));
  }
  if (pending.length)
    lines.push((filing ? '待登记的还有' : '请交给我登记的有') + pending.map((id) => sites[id][5]).join('、') + '。');
  return lines.join('');
}
function witnessActions(i) {
  const choices = [];
  const offer = (id, label) => {
    const known = hasWitness(id);
    choices.push([
      known ? '重读' + witnessTitles[id] : label,
      () => {
        if (!known)
          recordWitness(id, witnessTitles[id], caseTestimony[id], id === 'followup' ? letters[state.at][0] : '10.24');
        converse(i, id);
      },
    ]);
  };
  if (i === 0 && state.at >= 11) {
    offer('register', '查看名册首行');
    if (hasWitness('register')) offer('motive', '追问名册上的人');
  }
  if (i === 7 && state.visited.includes(7)) {
    offer('maid', '查看女仆证言');
    if (state.seen['4-3'] && hasWitness('maid')) offer('followup', '追问湖边的身影');
  }
  return choices;
}
function converse(i, repeat = null) {
  if (state.screen !== 'SCENE' || state.scene !== i || (i !== 11 && !canVisit(i))) return;
  const loc = places[i];
  let second = repeat ?? !!state.talk[i];
  if (repeat === null) state.talk[i] = (state.talk[i] || 0) + 1;
  let title = i === 11 ? '史考特家' : '证言 · ' + sites[i][1];
  let more = [];
  let line;
  if (Object.hasOwn(witnessTitles, repeat) && hasWitness(repeat)) {
    const next = witnessActions(i).filter(([label]) => !label.startsWith('重读'));
    popup(
      witnessTitles[repeat],
      sites[i][1] + ' · 已收录至线索板',
      '<p>' + esc(caseTestimony[repeat]) + '</p>',
      [...next, ['返回交谈', () => converse(i)], ['合上记录', shut]],
    );
    rememberLayer('DIALOGUE', { i, second: repeat });
    return;
  }
  if (i === 4 || i === 7) {
    second = repeat === 'file' ? 'file' : false;
    line = sheriffDialogue(i, second === 'file');
    if (second === 'file') {
      title = '提交物证 · 只作登记';
      for (const id of exhibits) {
        if (!state.visited.includes(id)) continue;
        const logged = state.submitted.includes(id);
        more.push([
          (logged ? '已交 · ' : '提交 · ') + sites[id][5],
          () => {
            if (!state.submitted.includes(id)) state.submitted.push(id);
            converse(i, 'file');
          },
          logged ? 'outline' : 'primary',
          logged,
        ]);
      }
      more.push(['返回交谈', () => converse(i, false)]);
    } else more.push(['提交物证', () => converse(i, 'file'), 'primary']);
    more.push(...witnessActions(i));
  } else if (i === 10) {
    second = repeat === true;
    title = second ? '给发现者的附言' : '未寄的信稿';
    more.push([second ? '翻回正面' : '翻到背面', () => converse(i, !second), 'primary']);
  } else if (i === 3) {
    second = state.promise;
    if (!second && hasWitness('register'))
      more.push([
        '出示名册',
        () => {
          state.promise = true;
          converse(i, true);
        },
        'primary',
      ]);
  } else if (i === 0) {
    const dateKnown = state.seen['10-1'] || state.at >= 11;
    second = !!(second && dateKnown);
    if (dateKnown && !second) more.push(['核对会合日期', () => converse(i, true)]);
    more.push(...witnessActions(i));
  } else {
    const canAsk = i === 11 || state.visited.includes(i);
    second = !!(second && canAsk);
    if (canAsk && !second) more.push(['继续询问', () => converse(i, true), 'primary']);
  }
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
  speech(loc.actor, line ?? (second ? loc.later : loc.line), second === true, title, more);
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
  const i = state.scene,
    loc = places[i],
    home = i === 11,
    frame = $('frame');
  if (!frame || !loc || state.screen !== 'SCENE') return;
  all('.hot').forEach((el) => el.remove());
  const revealed = state.sight >= 20 && !home;
  const pins = loc.pins.slice();
  if (revealed) pins.push(i === 8 ? [47, 49, '重影 · 深入'] : [49, 35, '重影 · 深入']);
  const label = (j) => (home ? '' : j === 0 ? '◆ ' : j === 3 ? '△ ' : '○ ') + pins[j][2];
  const inspectPin = (j) => home ? familyItem(j) : investigate(i, j);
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
  const guide = '◆ 主证推进来信　○ 观察　△ 重影有风险';
  $('sentence').innerHTML =
    '<strong>' +
    (home ? '艾拉与维尔' : known ? '已取证 · ' + sites[i][5] : '寻物 · ' + loc.pins[0][2]) +
    '</strong><p>' + loc.hint +
    (revealed && !state.seen[i + '-3'] ? '　灯下有一处重影。' : '') +
    '</p>' +
    (home ? '' : '<p class="pinGuide">' + guide + '</p>');
  actionBar('choices', [
    [
      home ? '与艾拉交谈' : i === 10 ? '读未寄的信稿' : '询问' + people[loc.actor].split('·')[0],
      () => converse(i),
    ],
    [
      '调查清单',
      () =>
        popup(
          '举灯细看',
          'Inspection',
          home ? '' : '<p class="minor">' + guide + '</p>',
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
function investigate(i, j, probe = false, replay = false) {
  if (state.screen !== 'SCENE' || state.scene !== i || !canVisit(i)) return;
  const k = i + '-' + j,
    [zone, name, req, , rise] = sites[i],
    loc = places[i],
    deep = j === 3;
  const found = state.seen[k];
  const drain = deep ? 15 : j === 0 && [1, 2].includes(i) ? 8 : loc.pins[j]?.[4] || 0;
  const gain = deep ? 7 : j === 0 ? rise : 0;
  const warning = !found && riskWarning(gain, drain);
  if (!probe && !found && (deep || warning)) {
    popup(
      deep ? '细看重影' : '继续调查？',
      name,
      (deep ? '<p>灯下有一张脸。再走近些，便能看清它的嘴形。</p>' : '') +
        '<p class="minor">' +
        (deep ? '灯火 −' + spend(3) + '　' : '') +
        '理智 −' + drain + '　见闻 +' + gain + '</p>' +
        (warning ? '<p class="warn">' + esc(warning) + '</p>' : ''),
      [
        ['移开目光', shut],
        [
          deep ? '举灯凑近' : '继续调查',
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
    state.seen[k] = true;
    if (!j && !state.visited.includes(i)) state.visited.push(i);
  }
  // Only reveal the fold once this visit is confirmed and the player holds the original.
  const { title: label, text: content } = currentClue(i, j);
  if (!found) {
    const kept = state.cards.find((c) => c.object === k || (!j && c.site === i));
    if (kept) {
      normalizeOrigin(Object.assign(kept, { title: label, text: content }));
      board();
    } else if (i !== 6 || j !== 2) {
      addCard({
        date: letters[req][0],
        object: k,
        ...(!j ? { site: i } : {}),
        title: label,
        text: content,
      });
    }
    if (settle(drain, gain, deep ? spend(3) : 0, deep ? 'observation' : '')) return;
    if (i === 8 && j !== 1 && state.seen['8-1'] && !state.seen.chapelBell) {
      state.seen.chapelBell = true;
      fx('bell');
      toast('石板下传来一声钟响。');
    }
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
  const repeatRisk = deep && riskWarning(8);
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
      '</p>' +
      (i === 4 && deep && !hasWitness('followup')
        ? '<p>重影里的身影，或许有人认得。去医馆问问女仆。</p>'
        : '') +
      (repeatRisk ? '<p class="warn">再看一眼　' + esc(repeatRisk) + '</p>' : ''),
    buttons,
  );
  rememberLayer('INVESTIGATION', { i, j });
  if (!replay && deep) apparition();
}
