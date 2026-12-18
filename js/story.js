function end(id, cause = '') {
  let s = state;
  s.ending = id;
  s.variant = epilogue(id, cause);
  s.variants[id] = s.variant;
  s.layer = null;
  s.phase = '';
  s.until = 0;
  s.endDate =
    id === 'eyes' && cause !== 'moon'
      ? letters[s.at][0]
      : ['still', 'echo'].includes(id)
        ? '11.12'
        : id === 'debt' || (id === 'ash' && cause === 'contract')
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
          state = {
            ...fresh(),
            ends: state.ends,
            variants: state.variants,
            reduce: state.reduce,
            calm: state.calm,
          };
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
  updateFold(i);
  showPage(i);
  if (i === 8) toast('维尔的旁注　再读一遍信头和末尾的称呼。');
  if (i === 12) toast('禁地侧门、祭坛遗址和守湖礼拜堂现可查访。');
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
      '<p>伯母哄孩子睡下了。我把地图铺在信旁，沿着伯父的铅笔印，重走他查访的路。</p><p>点选地图上的地名，取带 ◆ 的主证推进来信。可直接点选，也能举灯看标记或从调查清单查找。线索卡按案件发生日标注。</p><p class="minor">出发前留意灯耗。理智低于四十，灯油会烧得更快。见闻满百将封卷。</p>',
      [['展开第十封信', shut, 'primary']],
    );
}
// 主证按本幕实际取回的物件清点。上次迷失前留下的卡片不能替代实物。
function ritualKit() {
  const packed = [], missing = [], pending = [];
  const marks = ['棺纹', '双印', '火纹'];
  let hits = 0;
  for (let i = 0; i < marks.length; i++) {
    const objects = pairs[i].slice(0, 2);
    for (const n of objects) {
      (state.visited.includes(n) ? packed : missing).push(sites[n][5]);
    }
    if (ready(i)) hits++;
    else if (objects.every((n) => state.visited.includes(n))) pending.push(marks[i]);
  }
  const summary =
    '<p>木盒的刻痕　' + hits + ' / 3</p>' +
    (packed.length ? '<p class="minor">已备　' + packed.join('、') + '</p>' : '') +
    (missing.length ? '<p class="warn">缺物　' + missing.join('、') + '</p>' : '') +
    (pending.length ? '<p>待连线核对　' + pending.join('、') + '</p>' : '');
  return { hits, missing, pending, summary };
}
function escapeHint() {
  if (state.promise) return '亚瑟答应在柴房撑门接应。';
  if (state.seen['3-2']) return '你从柴房门缝看过那条近路，知道门闩在哪儿。';
  return '还没探过门后的路，也没有人答应接应。';
}
function begin() {
  const kit = ritualKit();
  popup(
    '月圆将至',
    '30 October · 1896',
    '<p>钟响后不能再取证。动火前仍可回书桌，用现有证物补全推断。</p>' +
      kit.summary +
      (kit.missing.length ? '<p>若要焚骨，请在启程前取齐实物。</p>' : '') +
      '<p>柴房撤离　' + escapeHint() + '</p>' +
      '<p class="warn">祭坛与湖邪将使理智下降 37。钟响后有三十秒选择去路。' +
      riskWarning(0, 37) + '</p>',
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
function evacuate() {
  const path = state.seen['3-2'];
  if (!path && !state.promise) return end('bell', 'door');
  state.rescued = true;
  carry(
    (path ? '我领着众人沿门缝后那条近路退到柴房。' : '我循着亚瑟的喊声找到了柴房。') +
    (state.promise ? '亚瑟果然替我们撑着门。' : '我往上一提门闩，门就开了。') +
    '十二个人都走了出去。我回头数了两遍。',
  );
}
function accuseMary() {
  for (const i of [4, 7]) {
    if (state.visited.includes(i) && !state.submitted.includes(i)) state.submitted.push(i);
  }
  const stone = state.submitted.includes(4), test = state.submitted.includes(7);
  if (!stone || !test) return end('lost', stone ? 'stone' : test ? 'test' : 'neither');
  state.rescued = true;
  end('law');
}
function detail() {
  let r = state.route;
  const original = state.visited.includes(2);
  const evidence = [4, 7].map((i) =>
    sites[i][5] + (state.submitted.includes(i) ? '已交' : state.visited.includes(i) ? '在手' : '缺失'),
  );
  let routes = {
    burn: [
      '焚骨殖',
      '守秘人的手稿摊在石阶上。弗雷德说，动火须等十一月五日正午。' +
        (original ? '血契原件就在你身上。' : '你只有石匣抄件，不能拿它代替血契原件。'),
      [
        [
          original ? '护住原契，等候正午' : '护住抄件，等候正午',
          () => carry(original
            ? '我护住血契原件，从石阶上退了回来。'
            : '我护住怀里的抄件，退下石阶。血契原件还留在石匣里。'),
        ],
        ['先烧掉守秘人的手稿', () => end('ash', 'manuscript')],
      ],
    ],
    help: [
      '救人',
      '亚瑟站在水里，解开了第一道绳结。远处驶来一只小船。</p><p>柴房撤离　' + escapeHint(),
      [
        ['托付亚瑟，护送众人登船', () => end('boat')],
        ['引众人走柴房，与守秘人会合', evacuate],
      ],
    ],
    flee: [
      '逃镇',
      '驿车刚好能容一个人。灰灰在车顶等着。弗雷德给你的石匣抄件还在怀里。',
      [
        ['把抄件系在灰灰脚上，乘驿车离镇', () => end('home')],
        ['丢下所有行李，徒步越过镇界', () => end('road')],
      ],
    ],
    police: [
      '报案',
      '霍夫曼问：“你要指认谁？”笔录一旦签署便不能撤回。' +
        '</p><p>' + evidence.join('，') + '。两件齐备，警长就能先去制止献祭。' +
        '</p><p class="warn">指认弗雷德将使理智下降 15。' + riskWarning(0, 15),
      [
        ['指认玛丽夫人，呈递现有物证', accuseMary],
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
    '<p>劳伦率人闯上祭坛。钟声盖住了祷词。</p><p>' + body + '</p>',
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
          (night ? '盒底只剩一根火柴。八秒内划亮它，点燃备用油（灯火 ' + state.matchOil + '）。' : '第十二声钟响之前，约翰只能选一条路。') +
          '</p><time id="clock"></time>',
        night
          ? [
              [
                '划亮火柴',
                () => {
                  if (Date.now() >= state.until) return timeout();
                  relight();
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
function timeout() {
  if (state.phase === 'choice') return end('bell', 'timeout');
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
    talk: {},
    submitted: [],
    promise: false,
    rescued: false,
    variant: '',
    matchOil: 0,
    route: '',
    detail: '',
    san: 100,
    breaks: 0,
  });
  clearStage();
  updateFold(9);
  showPage(9);
  phase();
}
function burn() {
  const kit = ritualKit();
  const original = state.visited.includes(2);
  backdrop(13);
  popup(
    '石棺前的正午',
    '05 November · 1896',
    (state.rescued ? '<p>从柴房撤出的十二人都已平安。</p>' : '') +
      '<p>弗雷德在旁举灯。约翰独自移开棺盖。盖上红蜡封着一句告诫：“焚骨须佩黑曜石，照见残魂，留待净化。”</p>' +
      kit.summary +
      (kit.missing.length ? '<p>已无法再取证。缺物强行施仪，血契不会解除。</p>' : '') +
      (kit.pending.length ? '<p>动火前仍可回书桌补齐连线。</p>' : ''),
    [
      [
        kit.hits === 3 ? '合两族直系之血，以紫杉木圣火共焚原契与骨殖' : '用现有物品尝试焚骨',
        () => (kit.hits === 3 ? go(16) : end('debt')),
      ],
      ['只焚血契，保留骨殖作证' + (original ? '' : '（缺原契）'), () => end('ash', 'contract'), 'outline', !original],
      ['以守秘人的血代替两族的血' + (original ? '' : '（缺原契）'), () => end('debt', 'blood'), 'outline', !original],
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
    '<p>我与伯父重回冷月湖。弗雷德点起留下的那枝紫杉木。我从伯父衣袋里取出的黑曜石，在掌心里发烫。</p>' +
      '<p>伯父喘不过气来。我把圣遗物往水面一探，他的呼吸竟慢慢平复了。</p>',
    [
      ['趁正午，以约翰的三滴血和紫杉木圣火唤醒圣遗物', () => end('still')],
      ['为让伯父喘口气，将黑曜石圣遗物沉入湖底', () => end('echo')],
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
  if (act() === 1 && mainEvidenceLeft() > 0) return locations();
  if (s.at === 14) return begin();
  if (s.at === 15) return burn();
  if (s.at === 16 && !s.seen.letter17) {
    const warning = riskWarning(0, 2);
    if (warning)
      return popup(
        '第十八封信',
        '08 November · 1896',
        '<p class="warn">读信将使理智下降 2。' + warning + '</p>',
        [
          ['留在信桌', shut],
          ['继续读信', () => go(17), 'primary'],
        ],
      );
  }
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
