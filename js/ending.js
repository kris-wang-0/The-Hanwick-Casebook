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
      ' / 12　·　每幅保留最近一次的两栏记录。</p><button id="returnGame" class="primary">继续游戏</button></div>',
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
      summaryHTML(replay ? state.conclusions[id] : state.result) +
      body
        .split('\n\n')
        .map((p, i) => '<p ' + (!i ? 'class="first"' : '') + '>' + esc(p) + '</p>')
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
function end(id, cause = '') {
  const s = state;
  if (s.ending) return;
  const [, body, alts] = endings[id],
    [first, last] = body.split('\n\n');
  let text = [alts?.[cause] || first, last];
  if (id === 'home' && choice(14) === 0)
    text[0] = '约翰乘最后一辆驿车离镇。灰灰早在二十九日就把誓辞送到了家里。';
  if (id === 'home' && choice(14) === 1)
    text = [
      '约翰乘驿车回家。弗雷德的收条在他手里，抄件却永远留在了锡盒里。',
      '次日，收条上长出一朵紫花。',
    ];
  if (cause === 'keep') text[0] = '原契封在证物袋里。约翰看着火熄灭，石棺里又传来敲击声。';
  if (cause === 'missing')
    text[0] +=
      ' 缺少' +
      equipment()
        .missing.map((i) => sites[i][5])
        .join('、') +
      '。';
  if (cause === 'san') text[0] = '我再也分不出伯父的字和自己的字。' + first;
  if (['law', 'boat'].includes(id)) s.rescued = true;
  let ritual =
    (s.rescued
      ? '十二人撤离。'
      : s.at >= 15
        ? '九人脱身，三人下落不明。'
        : s.at < 14
          ? '尚未到集会之夜。'
          : '未确认十二人平安。') +
    (id === 'still' ? '血誓已破，残魂散去。' : id === 'echo' ? '骨殖已焚，余声未息。' : '血誓仍在。');
  const lines = ['递酒有双证', '袖纹共用', '报失有据', '独占动机存疑', '持刀人留空'].filter((_, i) =>
    confirmed(i),
  );
  const complete = lines.length === 5 && held('autopsy') && held(7);
  let crime = lines.length ? lines.join('，') + '。' : '里昂案未查明。';
  if (s.at < 9) crime = '还没有收到命案的来信。';
  else crime += (held('autopsy') ? '已复验。' : '未正式验尸。') + (confirmed(4) ? '' : '持刀人未定。');
  if (s.charge) crime += '集会指控已受理。';
  if (complete) crime = '家属收到完整笔录。' + crime;
  if (complete && s.rescued && id === 'still')
    text.push('劳伦家回了一封短信。“谢谢你们把那一栏空着。”信封里，夹着一片干透的玫瑰。');
  if (held('deepmaid')) text.push('女仆只肯在“先后走出侧门”下面按印。再往外，她说她没看见。');
  if (held(0) && held(10) && ['law', 'still'].includes(id)) text.push('两封信合在一处，交还给伊芙琳。');
  if (choice(16) != null && !held(2))
    text.push(
      choice(16) === 0 ? '治安官把约翰画的站位图钉进了卷宗。' : '格雷家收到约翰寄来的目击记录。',
    );
  if (choice(17) === 0) text.push('守湖手札的誊本也送到了格雷家。');
  const hands = new Set(Object.values(s.samples).map((a) => a.name));
  if (hands.size === 3) text.push('一页纸，三个人的字。最后那两个字是我写的。——维尔');
  s.result = { ritual, crime, ink: s.edits.length, full: complete && s.rescued && id === 'still' };
  s.conclusions[id] = s.result;
  s.variant = text.join('\n\n');
  s.variants[id] = s.variant;
  s.ending = id;
  s.phase = '';
  s.until = 0;
  s.layer = null;
  s.endDate = ['still', 'echo'].includes(id)
    ? '11.12'
    : id === 'debt' || cause === 'contract'
      ? '11.05'
      : letters[s.at][0];
  if (!s.ends.includes(id)) s.ends.push(id);
  hud();
  finale();
  if (id === 'eyes') apparition();
}
function summaryHTML(r) {
  return r
    ? '<div class="outcomes"><div><b>仪式结果</b>' +
        esc(r.ritual) +
        '</div><div><b>命案结果</b>' +
        esc(r.crime) +
        '</div></div><small>维尔落笔 ' +
        r.ink +
        ' 次　' +
        (r.full ? '终卷 · 双线完结' : '') +
        '</small>'
    : '';
}
