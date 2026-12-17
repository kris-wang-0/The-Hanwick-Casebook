function end(id) {
  let s = state;
  s.ending = id;
  s.layer = null;
  s.phase = '';
  s.until = 0;
  s.endDate =
    id === 'eyes'
      ? letters[s.at][0]
      : ['still', 'echo'].includes(id)
        ? '11.12'
        : ['ash', 'debt'].includes(id)
          ? '11.05'
          : '10.30';
  if (!s.ends.includes(id)) s.ends.push(id);
  save();
  hud();
  finale();
  if (id === 'eyes') apparition();
}
function reset() {
  popup(
    '重新开始？',
    'New Case',
    '<p>当前进度、线索与批注将被清除。已解锁的结局会保留。</p>',
    [
      [
        '取消',
        () => {
          shut();
          if (state.phase) phase();
        },
      ],
      [
        '确认重新开始',
        () => {
          state = { ...fresh(), ends: state.ends, reduce: state.reduce, calm: state.calm };
          clearStage();
          shut();
          save();
          showPage(0);
          board();
          $('letters').scrollTop = 0;
          toast('卷宗已重启，结局记录保留');
        },
        'primary',
      ],
    ],
    true,
  );
}
function go(i) {
  shut();
  clearStage();
  state.screen = 'DESK';
  state.scene = -1;
  state.phase = '';
  state.until = 0;
  state.at = i;
  showPage(i);
  fx('pigeon');
  if ([6, 8, 9, 17].includes(i) && !state.seen['letter' + i]) {
    state.seen['letter' + i] = true;
    if (settle(2)) return;
  }
  if (i === 3)
    speech(
      3,
      '请从一百年前写起，史考特先生。那以前的事，我不愿意让孩子们读到。',
      false,
      '汉森庄园 · 口述记录',
    );
  if (i === 5) speech(4, '你在看谁的酒杯，先生？', false, '晚宴 · 维尔的旁注');
  if (i === 15) speech(3, '还少一个。去把花园的门关好。', true, '庄园 · 玫瑰丛');
  if (i === 16) speech(4, '带他们出去。这扇门，我还撑得住。', true, '石室 · 余音');

  if (i === 9)
    popup(
      '橡树林的来信',
      'Act II · 18 October',
      '<p>伯母哄孩子睡下了。我把地图铺在信旁，沿着伯父的铅笔印，重走他查访的路。</p><p>沿地图点选地点，抵达后举灯寻找实物。每取一件新证物，便能推进来信。线索卡按案件发生日标注。</p><p class="minor">出发前留意灯耗。理智低于四十，灯油会烧得更快。见闻满百将封卷。</p>',
      [['展开第十封信', shut, 'primary']],
    );
}
function begin() {
  let hits = [0, 1, 2].filter(ready).length;
  popup(
    '月圆将至',
    '30 October · 1896',
    '<p>庄园的钟就要响了。一旦离开，不能再查访或补写推断。</p><p>木盒上的刻痕已核实 ' +
      hits +
      ' / 3。' +
      (hits < 3
        ? '若想焚骨，请先取齐实物并核对三组连线。推断手记中留有提示。'
        : '弗雷德已将木盒交到你手里。') +
      '</p><p class="warn">祭坛与湖邪将使理智下降 37。钟响后有三十秒选择去路。</p>',
    [
      ['留在信桌', shut],
      [
        '启程',
        () => {
          shut();
          if (!settle(12 + 25, 0, 0, 'ritual')) ritual();
        },
        'primary',
      ],
    ],
  );
}
function choose(r) {
  if (Date.now() >= state.until) return timeout();
  state.route = r;
  state.phase = 'detail';
  state.until = 0;
  save();
  phase();
}
function carry(text) {
  state.detail = text;
  go(15);
}
function detail() {
  let r = state.route;
  let routes = {
    burn: [
      '焚骨殖',
      '石匣里，一本是守秘人的手稿，一本是血契原件。弗雷德说，真正动火须等十一月五日正午。',
      [
        ['护住原契，等候正午', () => carry('我护住原契，从石阶下退了回来。手里握着的木盒，响了三下。')],
        ['先烧掉守秘人的手稿', () => end('ash')],
      ],
    ],
    help: [
      '救人',
      '亚瑟站在水里，解开了第一道绳结。他把一头递给你。远处驶来一只小船。',
      [
        ['托付亚瑟，护送众人登船', () => end('boat')],
        [
          '引众人走柴房，与守秘人会合',
          () =>
            state.visited.includes(3)
              ? carry('亚瑟为我们撑开柴房的门。十二个人都走了出去。他将钥匙留给我。')
              : end('bell'),
        ],
      ],
    ],
    flee: [
      '逃镇',
      '驿车刚好能容一个人。灰灰在车顶等着。你的怀里揣着石匣中的抄件。',
      [
        ['把抄件系在灰灰脚上', () => end('home')],
        ['丢下所有行李，徒步越过镇界', () => end('road')],
      ],
    ],
    police: [
      '报案',
      '警长问：“你要指认谁？”他要一份来自医馆的检单，还要湖边的物证。笔录一旦签署便不能撤回。',
      [
        [
          '指认玛丽夫人，呈递物证',
          () => end(state.visited.includes(4) && state.visited.includes(7) ? 'law' : 'lost'),
        ],
        [
          '指认德鲁伊守秘人弗雷德',
          () => {
            if (!settle(15, 0, 0, 'false')) end('false');
          },
        ],
      ],
    ],
  };
  let [title, body, actions] = routes[r];
  popup(
    title,
    '30 October · The broken rite',
    '<p>劳伦率人闯入，祭祀就此中断。</p><p>' + body + '</p>',
    actions,
    true,
  );
}
function phase() {
  switch (state.phase) {
    case 'sanity':
      sanityEvent();
      break;
    case 'night':
    case 'choice': {
      if (Date.now() >= state.until) return timeout();
      let night = state.phase === 'night';
      if (!night) backdrop(12);
      popup(
        night ? '湖邪夜行' : '月圆之夜',
        night ? 'Strike a match' : '30 October · Midnight',
        '<p id="corrupt">' +
          (night
            ? '灯芯熄了。玻璃里有一双没有眼白的眼睛。'
            : '石板下伸出一只青灰色的手。它从水里站了起来。') +
          '</p><p>' +
          (night ? '盒底只剩一根火柴。' : '第十二声钟响之前，约翰只能选一条路。') +
          '</p><time id="clock"></time>',
        night
          ? [
              [
                '划亮火柴',
                () => {
                  if (Date.now() >= state.until) return timeout();
                  state.oil = 46;
                  state.phase = '';
                  state.until = 0;
                  save();
                  shut();
                  hud();
                  setTimeout(matchSound, Math.max(0, silentUntil - Date.now() + 110));
                  toast('灯火复燃');
                  resumeAfter();
                },
                'primary',
              ],
            ]
          : [
              ['焚骨殖', () => choose('burn')],
              ['救人', () => choose('help')],
              ['逃镇', () => choose('flee')],
              ['报案', () => choose('police')],
            ],
        true,
      );
      modal.className = 'art';
      if (!night) {
        $('clock').insertAdjacentHTML('afterend', '<div class="warning">祭祀 −12　湖邪 −25</div>');
      }
      tick();
      apparition();
      break;
    }
    case 'detail':
      backdrop(12);
      detail();
      modal.className = 'art';
      break;
    case 'restart':
      popup(
        '灯已熄灭',
        '18 October · Reprise',
        '<p>水从桌角滴下。再睁开眼，是十月十八日早晨。</p><p>本幕须从头查起。线索、连线和手记留在桌上，实物需重新取得。</p>',
        [['重返第二幕', () => go(9), 'primary']],
        true,
      );
      break;
  }
}
function tick() {
  if (!['night', 'choice'].includes(state.phase)) return;
  let left = state.until - Date.now();
  if (left <= 0) return timeout();
  if ($('clock')) $('clock').textContent = '00 : ' + pad(Math.ceil(left / 1000));
}
setInterval(tick, 150);
function timeout() {
  if (state.phase === 'choice') return end('bell');
  if (state.phase !== 'night') return;
  Object.assign(state, {
    at: 9,
    page: 9,
    phase: 'restart',
    oil: 100,
    sight: 0,
    visited: [],
    until: 0,
    failed: state.failed + 1,
  });
  Object.assign(state, {
    after: '',
    position: 11,
    scene: -1,
    screen: 'DESK',
    seen: {},
    trips: [],
    san: 100,
    breaks: 0,
  });
  clearStage();
  showPage(9);
  phase();
}
function burn() {
  backdrop(13);
  popup(
    '石棺前的正午',
    '05 November · 1896',
    '<p>弗雷德托起棺盖。两只小瓶、一页旧契、半截紫杉木摆在青石上。水开始沿石阶倒流。</p><p class="minor">木盒的刻痕　' +
      [0, 1, 2].filter(ready).length +
      ' / 3</p>',
    [
      [
        '合两族直系之血，以紫杉木圣火共焚原契与骨殖',
        () => ([0, 1, 2].every(ready) ? go(16) : end('debt')),
      ],
      ['只焚血契，保留骨殖作证', () => end('ash')],
      ['以守秘人的血代替两族的血', () => end('debt')],
      ['返回书桌', desk],
    ],
    true,
  );
  modal.className = 'art';
}
function purify() {
  backdrop(14);
  popup(
    '最后一滴水',
    '12 November · 1896',
    '<p>我与伯父重回冷月湖。弗雷德手中托着守湖者的黑曜石圣遗物。日影将尽，伯父衣襟里的东西忽然安静了。</p>',
    [
      ['趁正午，以约翰的三滴血和紫杉木圣火唤醒圣遗物', () => end('still')],
      ['将黑曜石圣遗物沉入湖底', () => end('echo')],
      ['返回书桌', desk],
    ],
    true,
  );
  modal.className = 'art';
}
$('next').onclick = () => {
  let s = state;
  if (s.ending) return finale();
  if (s.page < s.at) return showPage(s.at);
  if (act() === 1 && s.visited.length < s.at - 8) return locations();
  if (s.at === 14) return begin();
  if (s.at === 15) return burn();
  if (s.at === 17) return purify();
  go(s.at + 1);
};

function ritual() {
  state.phase = 'choice';
  state.until = Date.now() + 30000;
  save();
  hud();
  phase();
}
function backdrop(i) {
  state.screen = 'FINAL_CHOICE';
  state.scene = i;
  save();
  openStage('finalScene', '<div class="theatre"><div id="frame"></div></div>');
  artScene(i);
}
