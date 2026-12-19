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
            conclusions: state.conclusions,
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
  const s = state;
  if (i === 5) syncDinner();
  if (i === 7) addFact('stone', '岸边的圆', letters[7].at(-1), [], '约翰 · 湖边');
  if (i === 9) {
    addFact(
      'cloth',
      '黑布 · 断口',
      '他右手攥着一角粗厚的黑布，断口露出半截青线。布上三道弯线，向同一个圆心收拢。',
      ['里昂', '黑布', '持刀'],
      '约翰 · 十八日',
    );
    addFact('knife', '尸身的刀柄', '刀柄玫瑰最底下缺了一瓣。', ['玫瑰'], '约翰 · 十八日');
  }
  if (i === 10) {
    addFact(
      'report',
      '刀柄登记图',
      '十月三日。亚瑟签报遗失一柄玫瑰刀。绘图底端缺一瓣。',
      ['亚瑟', '报失'],
      '报失簿',
    );
    addFact('flower', '夹在书里的干花', '带锯齿的紫色干花。', [], '伊芙琳');
  }
  if (i === 11) {
    addFact(
      'window',
      '十七日 · 窗外证词',
      '“我隔窗看见母亲递酒。”伊芙琳只亲见了递酒，收杯经过听自女仆。',
      ['伊芙琳', '玛丽夫人', '递酒'],
      '伊芙琳',
    );
    if (held(10)) {
      card(10).text = sites[10][6];
      toast('卧房来信的折痕下，显出一行字。');
    }
  }
  if (i === 14) {
    s.moon = 7;
    addFact('mirror', '林恩的袍布', '黑鸦纹，另一柄玫瑰刀并不缺瓣。', ['黑鸦'], '十月三十日');
  }
  advanceTime([3, 6, 9, 11, 12, 13, 14].includes(i));
  showPage(i);
  fx('pigeon');
  if (i === 9)
    popup(
      '伯父的脚印',
      '第二幕 · 活人的证词',
      '<p>维尔把地图铺在信旁。黑布上的三道弯线，他在第八封见过。</p><p>先去湖岸界石，举灯或打开调查清单。出示拓纸，听霍夫曼怎么说。来信无须收齐物证就能读，满月出发才封路。</p>',
      [
        ['去湖岸查纹样', () => locations(), 'primary'],
        ['留在信桌', shut],
      ],
    );
}
const kitIds = [1, 5, 2, 9, 3, 8];
function equipment() {
  const missing = kitIds.filter((i) => !held(i));
  return {
    missing,
    summary:
      '<p>木盒 · ' +
      (6 - missing.length) +
      ' / 6　' +
      (missing.length
        ? '还缺 ' + missing.map((i) => sites[i][5] + '（' + sites[i][1] + '）').join('、')
        : '物证齐备') +
      '</p>',
  };
}
function begin() {
  const s = state,
    early = choice(15) === 1;
  if (early)
    return popup('驿站', 'Departure', '<p>身后传来关门声。若想回庄园，须改写第十五封。</p>', [
      ['留在信桌', shut],
      [
        '离镇',
        () => {
          s.route = 'flee';
          s.phase = 'detail';
          save();
          phase();
        },
      ],
    ]);
  popup(
    '最后一班渡船',
    '30 October · 满月',
    equipment().summary +
      '<p>撤离 · ' +
      (haveRope()
        ? '弗雷德已备红绳，可从外提闩'
        : s.promise
          ? '亚瑟答应接应'
          : s.seen['3-2']
            ? '已经知道门闩的位置'
            : '尚未探过柴房门缝，也无人接应') +
      '</p><p>私记 · ' +
      forkIds.filter((k) => threadStatus(k) === 'verified').length +
      ' / 3 已核实。' +
      forkIds
        .filter((k) => threadStatus(k) !== 'verified')
        .map((k) => forks[k].name + '（' + threadStage(k) + '）')
        .join('、') +
      (watchReady() ? '汤姆已收到口令，可往石室。' : s.watchOrder ? '口令未回，休息后再看。' : '') +
      (s.pendingCharge ? chargeNotice() : '') +
      '</p><p>治安官 · ' +
      (s.submitted.length === 2
        ? '巡警已就位，可同时赶往石室'
        : '已交 ' + s.submitted.length + ' / 2 件。亲自报案可补交拓纸与检单。') +
      '</p><p>命案笔录 · 已签 ' +
      records.filter((_, i) => confirmed(i)).length +
      ' / 5　' +
      (held('autopsy') ? '有验尸书' : '未复验') +
      (held(7) ? ' · 已核杯底' : ' · 尚缺杯底检单') +
      '</p><p class="warn">启程后不能取证、质询或改动旧信，仍可用已有材料填笔录。理智 −12，三十秒内选方向。</p>',
    [
      ['留在桌边', shut],
      ...(priorityThread()
        ? [['回看私记 · ' + forks[priorityThread()].name, () => openThread(priorityThread())]]
        : []),
      [
        '启程',
        () =>
          safe(0, 12, () => {
            shut();
            if (settle(12)) return;
            s.moon = 7;
            s.phase = 'choice';
            s.until = Date.now() + 30000;
            save();
            phase();
          }),
        'primary',
      ],
    ],
  );
}
function backdrop(i) {
  state.screen = 'FINAL_CHOICE';
  state.scene = i;
  openStage('finalScene', '<div class="theatre"><div id="frame"></div></div>');
  artScene(i);
  save();
}
function tick() {
  if (state.phase !== 'choice') return;
  const n = Math.ceil((state.until - Date.now()) / 1000);
  if (n <= 0) return end('bell', 'timeout');
  if ($('clock')) $('clock').textContent = n + ' 秒';
}
function choose(r) {
  if (Date.now() >= state.until) return tick();
  state.route = r;
  state.phase = 'detail';
  state.until = 0;
  save();
  phase();
}
function phase() {
  if (state.phase === 'out')
    return popup('灯灭了', 'Home', '<p>换班后再动身。</p>', [['回房休息', rest, 'primary']], true);
  backdrop(12);
  if (state.phase === 'choice') {
    popup(
      '月圆之夜',
      '30 October · 1896',
      '<p id="corrupt">钟舌已经拆了七十年。水下传来第一声。</p><time id="clock"></time>',
      [
        ['去石室 · 焚骨', () => choose('burn')],
        ['救人', () => choose('help')],
        ['逃镇', () => choose('flee')],
        ['报案', () => choose('police')],
      ],
      true,
    );
    modal.className = 'art';
    apparition();
    tick();
    return;
  }
  const s = state;
  function carry(rescued, via = '') {
    s.rescued = rescued;
    s.byTom = via === 'tom';
    s.byRope = via === 'rope';
    s.detail =
      via === 'rope'
        ? '红绳绷直，我推开石门。弗雷德站在木束旁，掌心勒出了一圈红印。'
        : s.byTom
          ? '我在石室里听见一声一声的呼名。没有人应。汤姆守住了约定。'
          : s.route === 'help'
            ? s.promise
              ? '亚瑟果然替我撑着门。'
              : '我往上一提，门闩就开了。'
            : rescued
              ? '霍夫曼依约带巡警守住了柴房的出口。'
              : '我离开人群，直奔石室。';
    go(15);
  }
  const routes = {
    burn: [
      '石室的路',
      '弗雷德把手稿摊在石阶上。开棺要等十一月五日正午。' +
        (watchReady() ? '汤姆已记住口令。' : s.submitted.length === 2 ? '巡警已在解绳。' : '湖边没有接应。'),
      [
        [
          held(2) ? '护住原契，等到正午' : '先撤回去，等到正午',
          () => (watchReady() ? carry(true, 'tom') : carry(s.submitted.length === 2)),
        ],
        ['先烧掉守秘人的手稿', () => end('ash', 'manuscript')],
      ],
    ],
    help: [
      '撤离',
      '河边有人撑来一艘小船。柴房那边，' +
        (haveRope()
          ? '弗雷德试了试拉环，红绳在动。'
          : s.promise
            ? '亚瑟举着灯。'
            : s.seen['3-2']
              ? '我知道怎样开门。'
              : '我还没看过门闩，也没人接应。'),
      [
        ...(haveRope() ? [['拉动红绳 · 与弗雷德接应', () => carry(true, 'rope'), 'primary']] : []),
        [s.promise ? '让亚瑟护送十二人登船' : '带十二人登船', () => end('boat')],
        [
          haveRope() ? '不用红绳，自行从柴房撤离' : '经柴房撤离，再去石室',
          () => (s.promise || s.seen['3-2'] ? carry(true) : end('bell', 'door')),
        ],
      ],
    ],
    flee: [
      '逃镇',
      choice(14) === 0
        ? '灰灰早已带着抄件离开。'
        : choice(14) === 1
          ? '抄件还在管家手里。'
          : '抄件还缝在衣襟里。',
      [
        ['乘驿车回家', () => end('home')],
        ['丢下行李，徒步离镇', () => end('road')],
      ],
    ],
    police: [
      '霍夫曼的笔录',
      '我可以先制止集会。要定杀人罪还需另外举证。签名不能撤回。' +
        [4, 7]
          .map((i) => sites[i][5] + (s.submitted.includes(i) ? '已交' : held(i) ? '在手' : '缺失'))
          .join('，') +
        '。',
      [
        [
          '指认玛丽主持集会，交呈现有物证',
          () => {
            for (const i of [4, 7]) if (held(i) && !s.submitted.includes(i)) s.submitted.push(i);
            if (s.submitted.length === 2) end('law');
            else end('lost', held(4) ? 'stone' : held(7) ? 'test' : 'neither');
          },
        ],
        ['指认弗雷德为主谋', () => end('false')],
      ],
    ],
  };
  const [title, text, actions] = routes[s.route];
  popup(title, 'The last bell', '<p>' + text + '</p>', actions, true);
  modal.className = 'art';
}
function burn() {
  backdrop(13);
  const kit = equipment(),
    kept = held(2) && choice(16) === 1,
    original = held(2);
  popup(
    '石棺前的正午',
    '05 November · 1896',
    '<p>弗雷德替我举灯。我独自移开棺盖。水面露出一排旧钉。</p>' +
      kit.summary +
      (kept ? '<p>原契已封存。动火前仍可以重写第十六封。</p>' : '') +
      '<p>最后一次核对笔录。动火之后，墨迹就定了。</p>',
    [
      [
        kit.missing.length ? '以现有物件尝试破誓' : '以两家直系之血合印，共焚原契与骨殖',
        () => {
          if (kit.missing.length) return end('debt', 'missing');
          state.burnt = true;
          purify();
        },
        'primary',
        kept,
      ],
      ['只烧原契，留下骨殖', () => end('ash', 'contract'), 'outline', !original || kept],
      ['改用弗雷德的血', () => end('debt', 'blood'), 'outline', !original || kept],
      ['留下原契作证', () => end('debt', 'keep'), 'outline', !original],
      ['返回书桌', desk],
    ],
    true,
  );
  modal.className = 'art';
}
function purify() {
  backdrop(14);
  popup(
    '沉钟又响了',
    '12 November · 1896',
    '<p>十一月五日，合印的原契与骨殖一同成灰。亚瑟撑住了石门。三天后，伯父在家门口张嘴，胸腔里有个陌生的声音说：“还剩一个。”</p><p>我带伯父回到湖边。正午。黑曜石碰到水，他忽然喘得过气来了。</p>',
    [
      ['用约翰指尖的血与留下的紫杉木余火净化', () => end('still')],
      ['让伯父喘口气，把黑曜石沉入湖里', () => end('echo')],
    ],
    true,
  );
  modal.className = 'art';
}
$('next').onclick = () => {
  const s = state;
  if (s.ending) return finale();
  if (s.page < s.at) return showPage(s.at);
  if (s.at === 14) return begin();
  if (s.at === 17) return burn();
  go(s.at + 1);
};
