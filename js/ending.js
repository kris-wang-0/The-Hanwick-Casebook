const roll = [
  'still',
  'echo',
  'ash',
  'debt',
  'boat',
  'road',
  'home',
  'law',
  'false',
  'lost',
  'bell',
  'eyes',
];
const reels = [
  ['sun', 'home', 'pigeon', 37, 23],
  ['wet', 'rain', 'wood', 57, 82],
  ['wet ember', 'fire', 'fire', 50, 33],
  ['cold', 'night', 'door', 85, 49],
  ['lake', 'water', 'splash', 50, 66],
  ['wet', 'rain', 'wood', 26, 32],
  ['violet', 'home', 'metal', 53, 40],
  ['sepia', 'home', 'paper', 23, 49],
  ['ember', 'night', 'metal', 12, 39],
  ['ember', 'fire', 'bell', 57, 32],
  ['lake', 'water', 'bell', 40, 35],
  ['deep', 'night', 'whisper', 50, 54],
];
// 结案时写下这一次的经过。读档、重开和回看都不再按桌上的新线索重算。
function epilogue(id, cause) {
  const [, body, openings] = endings[id];
  const [opening, closing] = body.split('\n\n');
  const paragraphs = [openings?.[cause] || opening];
  if (id === 'debt' && cause !== 'blood') {
    const { missing, pending } = ritualKit();
    let marks = '';
    if (missing.length) marks += '盒底的清单上还缺' + missing.join('、') + '。';
    if (pending.length) marks += pending.join('、') + '的刻痕没有合拢。相应的证物还没连线核对。';
    if (marks) paragraphs.push(marks);
  }
  if (state.rescued && state.route === 'help')
    paragraphs.push('从柴房逃出去的十二个人，后来都给史考特家寄了平安信。');
  if (id === 'law' || id === 'still') {
    const record = [];
    if (hasWitness('maid')) record.push('女仆认出十七日晚的七号杯。');
    if (hasWitness('followup')) record.push('她补述，玛丽夫人跟着里昂出了侧门。');
    if (hasWitness('register')) record.push('名册首行压着“L. G.”。');
    if (hasWitness('motive')) record.push('伊芙琳记得改过的祷词，“佑我汉森”。');
    if (record.length) paragraphs.push('里昂案附记　' + record.join(''));
    if (id === 'still' && ready(3))
      paragraphs.push('我把两封私信交还伊芙琳。她把里昂的回信折得很小，收进了手套。');
  }
  return [...paragraphs, closing].join('\n\n');
}
function gallery() {
  let count = state.ends.length,
    items = roll
      .map((key, i) => {
        let unlocked = state.ends.includes(key);
        return (
          '<button data-ending="' +
          i +
          '" ' +
          (unlocked ? '' : 'disabled') +
          '>' +
          (unlocked
            ? '<img src="' + asset('endings/' + i) + '" alt="">'
            : '<div class="stamp">' + $('seal').innerHTML.replaceAll('wax', 'stamp' + i) + '</div>') +
          '<span>' +
          pad(i + 1) +
          '　' +
          (unlocked ? endings[key][0] : '封存') +
          '</span></button>'
        );
      })
      .join('');
  openStage(
    'museum',
    stageHeader('结局收藏馆', 'Epilogues · ' + pad(count) + ' / 12') +
      '<div class="collection">' +
      items +
      '</div><div class="dock"><p>已解锁 ' +
      count +
      ' / 12　·　每幅保留最近一次的结局旁白。</p><button id="returnGame" class="primary">继续游戏</button></div>',
  );
  bindHead();
  rememberLayer('GALLERY');
  $('returnGame').onclick = () => {
    rememberLayer(null);
    restore();
  };
  all('[data-ending]').forEach((b) => (b.onclick = () => finale(roll[+b.dataset.ending], true)));
}
function finale(id = state.ending, replay = false) {
  if (!replay) {
    state.screen = 'ENDING';
    state.scene = -1;
    save();
  }
  let index = roll.indexOf(id),
    [title, original] = endings[id],
    body = (replay ? state.variants[id] : state.variant) || original,
    [type, bed, effect, x, y] = reels[index];
  let token = openStage(
    'endScene',
    '<div id="cinema" class="' +
      type +
      '"><div class="painting" style="background-image:url(' +
      asset('endings/' + index) +
      ')">' +
      viewFx(type) +
      '</div><div class="caption"><small>EPILOGUE　·　' +
      pad(index + 1) +
      ' / 12</small><h2>' +
      title +
      '</h2><div class="narration">' +
      body
        .split('\n\n')
        .map((p, i) => '<p ' + (!i ? 'id="corrupt"' : '') + '>' + esc(p) + '</p>')
        .join('') +
      '</div><div id="endActions"></div></div></div><button class="outline" id="skip">跳过演出</button>',
  );
  if (replay) rememberLayer('GALLERY', { id });
  glass(index, stage.querySelector('.painting'), [[x, y, 23]]);
  actionBar(
    'endActions',
    replay
      ? [
          ['返回收藏馆', gallery, 'primary'],
          ['回到书桌', desk],
        ]
      : [
          ['回看信札', desk],
          ['结局收藏馆', gallery],
          [
            '回到首页',
            () => {
              desk();
              showPage(0);
            },
          ],
          ['重新开始', reset, 'primary'],
        ],
  );
  let show = () => {
    if (token !== sceneToken) return;
    $('cinema').classList.add('complete');
    $('skip').hidden = true;
    $('endActions').inert = false;
  };
  $('endActions').inert = true;
  $('skip').onclick = show;
  if (state.reduce) show();
  else setTimeout(show, 15800);
  soundscape('');
  setTimeout(
    () => {
      if (token === sceneToken) {
        soundscape(bed);
        fx(effect);
        tone(98 + index * 6, 63 + index * 4, 6, 0.048);
      }
    },
    id === 'eyes' ? 3200 : 850,
  );
}
$('gallery').onclick = gallery;
