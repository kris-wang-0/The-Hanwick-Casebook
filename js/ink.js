// The letter is a projection. Only the narrator's actions and the source of an account can vary.
const choice = (n) => state.changes[n - 1];
function marginFor(i) {
  if (i === 15 && !held(2))
    return [
      '原契不在手里，留什么给家属？',
      '还来得及给霍夫曼留个信。',
      ['封存目击经过', '我按顺序写下每个人站的位置，封好交给霍夫曼。', '现场简图 · 随卷归档'],
      ['先写给家人', '我把昨晚的事单独写给了格雷家。', '家属留函'],
    ];
  return margins[i];
}
function edited(n) {
  return marginFor(n - 1)[choice(n) + 2];
}
function letterBody(i) {
  const away = choice(5) === 1,
    line = edited(i + 1);
  const fragments = {
    banquet: away
      ? '我在书房听见走廊有人试门。汤姆后来告诉我，亚瑟往高脚杯添了酒，女仆放了花瓣。里昂还没喝，伊芙琳就碰碎了杯子。弗雷德让汤姆把我的那杯撤下，送进书房。'
      : '劳伦说：“滩地归属未定。”玛丽摩挲着戒指：“黑鸦飞错领地，迟早折翼。”亚瑟给里昂添了酒，女仆放了花瓣。一只黑手套递过高脚杯，酒还没沾唇，伊芙琳便碰碎了它。弗雷德按住我举杯的手。',
    recall: away
      ? '第三，汤姆。他说伊芙琳一早便嘱咐他，若停电，别应声。'
      : '第三，伊芙琳。灯灭前她走到我身边，只说：“若停电，别应声。”',
    glove: away ? '我说我不在席上，得问汤姆。' : '我只看清黑手套左手虎口的两针白线。',
    evac: state.byTom
      ? '汤姆绕到立石圈，领了十二个人出来。回头看，雾里还排着一队人。'
      : state.rescued
        ? '十二个人都过了柴房的门。我反复点了两回。'
        : '我找到了九个人。另三根绳子垂进水里，拉不上来。',
  };
  let body = letters[i].slice(2).map((s) => s.replace(/\{(\w+)\}/g, (_, k) => fragments[k]));
  if (i === 1 && choice(1) === 0)
    body.push('维尔，吸墨纸收到了吗？奇怪，你写给我的那行字，落款竟在我动身之后。');
  if (i === 1 && choice(1) === 1) body.push('请照旧誊好再投火。维尔，留意背面的反字。');
  if (i === 2 && choice(2) === 0) body[1] = '一夜过去，门口只剩十三道湿印。' + body[1];
  if (i === 2 && line) body.splice(1, 0, line[1]);
  if (i === 3 && line) body.push(margins[i][1]);
  if (i === 5 && choice(5) === 1 && choice(6) === 0) body[2] += '我在书房也没躲过这一杯。';
  if (i === 6 && choice(4) === 1) body.push('八点十七分。连怀表停下的分针也跟这数字对上了。');
  if (i === 7 && choice(3) === 2) body.push('我想起汤姆摆的那十三根火柴。');
  if (i === 8 && choice(8) === 0) body[2] += '湿印的间距，和岸边量过的一样。';
  if (i === 9 && line) body.splice(3, 0, line[1]);
  if (i === 9 && choice(9) === 0) body[1] += '湿纸上的砂从我袖口落进了泥里。';
  if (i === 11 && choice(11) === 1) body[1] += '她问我，为什么要在霍夫曼面前提她母亲。';
  if (i === 17 && choice(17) === 1) body[1] += '你收到的那句平安，我自己也不信。';
  if (i === 9 && !line) body.splice(3, 0, margins[i][1]);
  if (i === 10 && choice(12) === 0) body.push('我又添了一句：十七日晚，我也进了小客厅。');
  if (i === 13 && choice(13) === 1) body[1] = '汤姆替我引开人。我进了禁地。这会儿手还是凉的。';
  if (i === 14 && choice(14) != null)
    body.push(
      [
        '搜查的人没有找到抄件。昨夜灰灰已经飞走了。',
        '管家把那只锡盒藏在炉台后面。',
        '搜查的人没摸到我衣襟里的纸。',
      ][choice(14)],
    );
  if (i === 15) body.splice(4, 0, state.detail);
  if (i === 5 && choice(5) === 1)
    body[4] = '从书房折回客房时，落地窗开着。托尔金的散页失踪了。上面还有“血誓、湖边、失踪”几个字。';
  if (i === 16 && choice(17) === 1)
    body = ['艾拉：', '我平安。等我回家。', '〔夹在日记里，未寄〕', ...body.slice(1)];
  if (i === 17 && held(2) && choice(16) === 1) body[1] = '明日正午，原契就得烧掉。我已答应将它封存。';
  if (i !== 8 && !body.includes(line?.[1] || margins[i][1])) {
    const at =
      {
        0: body.length,
        1: body.length - 1,
        4: body.length,
        5: 3,
        6: body.length - 1,
        11: 3,
        12: 4,
        17: body.length - 1,
      }[i] ?? body.length;
    body.splice(at, 0, line?.[1] || margins[i][1]);
  }
  if (i === 8 && line) body.push(line[1]);
  if (i === 14) {
    if (watchReady()) body.push('灰灰带回的那张纸已烧了。听到有人叫名字，汤姆知道该怎么做。');
    if (haveRope()) body.push('柴房门下伸进半寸红线。我用靴尖碰了碰。另一头也碰了我一下。');
    if (state.pendingCharge) body.push('霍夫曼退了我一张纸。原先写着回执号的地方，一行墨把纸都划破了。');
  }
  if (i === 15 && threadStatus('cup') === 'verified')
    body.push('那姑娘把一只空杯盒放在窗台上。湖里每响一声，她就把盒子扣紧一点。');
  if (i === 16 && state.byRope) body.push('弗雷德伸手翻过手札。他掌上有一道绳印，和柴房拉环一般宽。');
  if (i === 17 && threadStatus('bell') === 'verified')
    body.splice(-1, 0, '四日早晨那一行字，到今晚我才明白。钟没有舌头，只好借人的。');
  return body;
}
function renderText() {
  const i = state.page,
    l = letters[i],
    cur = edited(i + 1),
    words = keyWords[i];
  $('number').textContent = 'No. ' + pad(i + 1);
  $('title').textContent = l[1];
  const body = letterBody(i);
  const pieces = body.map((t, n) => {
    let scar = cur && cur[1] === t,
      foreign = i === 8 && t.includes('维尔的伯母');
    let text = esc(t).replace(
      new RegExp(words.join('|'), 'g'),
      (w) =>
        '<button class="term ' +
        (state.words.includes(w) ? 'collected' : '') +
        '" data-word="' +
        w +
        '">' +
        w +
        '</button>',
    );
    if (!cur && (t === margins[i][1] || (i === 8 && n === 2)) && !state.ending && !(state.at > 14 && i < 15))
      text += '<button class="tipInk" title="落笔批注" aria-label="在这段落笔">' + icon('pen') + '</button>';
    return (
      '<p data-line="' +
      n +
      '" class="' +
      (scar ? 'scar' : foreign ? 'stray' : '') +
      (state.suspicions[i + ':' + n] === t ? ' suspect' : '') +
      '">' +
      text +
      '</p>'
    );
  });
  $('letter').innerHTML =
    pieces.join('') +
    (cur ? '<div class="inknote">维尔批　「' + cur[0] + '」<br>' + cur[2] + '</div>' : '') +
    (tainted() && cur && !state.calm
      ? '<div class="stray whisper">' +
        (knowsWetInk() ? '〔湖底的字〕' : '') +
        '我没有叫你这样写。把它交给水。</div>'
      : '');
  const topic = forkIds.find((k) => state.threads[k] && [forks[k].read, forks[k].page].includes(i));
  if (topic) {
    const link = document.createElement('button');
    link.className = 'lookback';
    link.dataset.fork = topic;
    link.innerHTML = icon('book') + forks[topic].name + ' · ' + threadStage(topic);
    link.onclick = () => openThread(topic);
    $('letter').append(link);
  }
  let last = state.edits.length - 1;
  while (last >= 0 && !state.edits[last].diffs[i]) last--;
  if (last >= 0) {
    const lift = document.createElement('button');
    lift.className = 'carbon';
    lift.textContent = '揭起旧稿 · 第 ' + pad(last + 1) + ' 笔';
    lift.onclick = () => revision(last, i);
    $('letter').append(lift);
  }
  $('sign').innerHTML = '约翰 · 史考特' + john + '<time>' + dates(l[0]) + '</time>';
  all('.tipInk').forEach((b) => (b.onclick = annotate));
  all('#letter [data-word]').forEach(
    (b) =>
      (b.onclick = () => {
        if (state.ending) return;
        b.classList.add('collected');
        collect(b.dataset.word);
        toast('已收入词库 · ' + b.dataset.word);
        hud();
        save();
      }),
  );
  all('#letter p').forEach((p) => {
    let timer;
    p.onpointerdown = (e) => {
      if (!state.ending && !e.target.closest('button') && e.button === 0)
        timer = setTimeout(() => inspectLine(+p.dataset.line), 620);
    };
    p.onpointerup = p.onpointercancel = p.onpointerleave = () => clearTimeout(timer);
  });
  overflow();
}
function collect(...words) {
  for (const w of words) if (w && !state.words.includes(w)) state.words.push(w);
}
function annotate() {
  const s = state,
    i = s.page,
    [title, raw, ...opts] = marginFor(i);
  if (s.ending || (s.at > 14 && i < 15)) return;
  const id = forkAt(i),
    thread = s.threads[id],
    trial = i === 0 && !s.edits.length;
  const risk =
    id && threadStatus(id) === 'verified'
      ? '换位会撤下' + forks[id].title + '，相关安排及签字须重办。'
      : i === 11 && confirmed(0) && choice(12) === 0
        ? '离开钢琴旁，依赖约翰目击的签字将失效。'
        : i === 17 && confirmed(3) && choice(18) === 0
          ? '换人后，请重新核对动机栏。'
          : '';
  popup(
    title,
    'MARGINALIA　/　' + pad(i + 1) + '　·　墨染 ' + s.ink,
    (id ? '<div class="marginArt">' + threadPrint(id) + '</div>' : '') +
      '<p class="quote">' +
      (edited(i + 1)?.[1] || raw) +
      '</p><p>' +
      (trial
        ? '我在伯父出发那天的信上添了一句。墨从纸背渗过去。'
        : id && thread
          ? forks[id].question
          : '维尔，挑一句写进页边。伯父会在那天读到它。') +
      '</p>' +
      (risk ? '<p class="warn">' + risk + '</p>' : '') +
      '<p class="minor">' +
      (trial
        ? '首笔试写 · 不耗墨'
        : '改变过去 · 墨染 +15　' +
          (s.ink >= 85 ? '会引来敲门' : s.ink < 40 && s.ink >= 25 ? '会出现不可信的旁批' : '重读不扣墨')) +
      (i === 4 ? '。若改变出席，留意第六、七、十一封的来源。' : '') +
      '</p>',
    [
      ...opts.map(([t, _, effect], n) => {
        const same = i === 4 && (choice(5) ?? 0) === n;
        return [
          t + '　·　' + (same ? '维持现状，不耗墨' : effect),
          same
            ? () => {
                shut();
                toast('赴宴安排不变 · 未耗墨');
              }
            : () => rewrite(i, n),
          same || s.changes[i] === n ? 'outline' : 'primary',
          !same && s.changes[i] === n,
        ];
      }),
      ...(thread ? [['翻开私记 · ' + threadStage(id), () => openThread(id)]] : []),
      ['不动笔', shut],
    ],
  );
}
function rewrite(i, n) {
  const s = state,
    opt = marginFor(i)[2 + n],
    drink = i === 5 && !n,
    solo = i === 12 && !n;
  if (s.ending || s.page !== i || s.changes[i] === n || (i < 15 && s.at > 14)) return;
  if (i === 4 && (choice(5) ?? 0) === n) return shut();
  const free = i === 0 && !s.edits.length;
  if (solo && s.oil <= spend(3)) return popup('灯芯太短', 'Oil', '<p>先回史考特家歇一歇再来。</p>');
  const risk = drink ? 6 : solo ? 4 : 0;
  safe(0, risk, () => {
    const before = letters.map((_, j) => (j <= s.at ? letterBody(j) : null));
    recordHistory();
    const old = edited(i + 1)?.[1] || marginFor(i)[1];
    s.changes[i] = n;
    if (i === 4 && s.at >= 5) syncDinner();
    if (i === 11 && n === 0) collect('玛丽夫人', '递酒');
    if (i === 17 && n === 0) collect('玛丽夫人', '改誓词');
    if (i === 9 && n === 1) collect('女仆');
    if (i === 5) s.shadowInk = n === 0;
    if (i === 17 && n === 2 && !s.rewards.slept) {
      s.rewards.slept = true;
      s.san = clamp(s.san + 8);
    }
    if (i === 12) {
      const keyhole = s.cards.find((c) => c.id === 'lock');
      if (keyhole) keyhole.retired = !solo;
    }
    if (solo && !s.rolls.lock) {
      const roll = rollCheck('lock');
      addFact(
        'lock',
        '锁眼的声音',
        roll.pass ? '有人将银钥匙搁在石门内侧。去查石匣。' : '锁眼灌进冷风，下面有条通柴房的窄道。去找门闩。',
        [],
        roll.label,
      );
    }
    invalidateThread(i);
    recordHistory();
    refreshQuotes();
    const suspended = reconcileCharge();
    const diffs = {};
    before.forEach((lines, j) => {
      if (!lines) return;
      const next = letterBody(j);
      const minus = lines.filter((t) => !next.includes(t)),
        plus = next.filter((t) => !lines.includes(t));
      if (minus.length || plus.length) diffs[j] = { minus, plus };
    });
    const changed = Object.keys(diffs)
      .map(Number)
      .filter((j) => j !== i);
    s.unread = [...new Set([...(s.unread || []), ...changed])];
    s.edits.push({ i, n, changed, diffs });
    refreshQuotes();
    const trace = { 1: [15, 0], 7: [15, 0], 8: [20, 0], 12: [0, 10], 14: [15, 0], 16: [15, 0] }[i]?.[n] || 0;
    shut();
    fx('paper');
    directory();
    if (settle(risk, 0, solo ? spend(3) : 0)) return;
    changeInk(free ? 0 : drink ? 45 : 15, trace);
    renderText();
    const p = document.querySelector('.scar');
    if (p) {
      $('read').scrollTop = p.offsetTop - 55;
      if (!s.reduce) {
        const ghost = document.createElement('span');
        ghost.className = 'oldInk';
        ghost.textContent = old;
        p.before(ghost);
        ghost
          .animate(
            [
              { opacity: 1 },
              { opacity: 0.6, offset: 0.4 },
              { opacity: 0, filter: 'blur(4px)', maxHeight: '0px' },
            ],
            { duration: 1400, fill: 'forwards' },
          )
          .finished.then(() => ghost.remove());
        p.animate(
          [
            { clipPath: 'inset(0 100% 0 0)', filter: 'blur(3px)' },
            { clipPath: 'inset(0 0% 0 0)', filter: 'none' },
          ],
          { duration: 950 },
        );
      }
    }
    toast(
      (solo ? s.rolls.lock.label + ' · ' : '') +
        (suspended ? '霍夫曼划销回执 · ' : free ? '维尔，回信收到了。——约翰　' : '过去已改写 · ') +
        (changed.length ? '第 ' + changed.map((j) => j + 1).join('、') + ' 封也变了' : opt[2]),
    );
    save();
  });
}
$('mark').onclick = annotate;
const samples = {
  约翰: '右倾；收笔向上，字距均匀',
  维尔: '褐墨；页边双划',
  湖底: '向左斜；墨里有砂，笔画洇开',
  玛丽: '浅墨；花体长钩',
  亚瑟: '短横；句点刺破纸背',
  伊芙琳: '向右急斜；短尾连写',
  里昂: '直立；重按末笔',
  弗雷德: '窄字；闭口的圆',
  劳伦: '粗横；断墨两次',
};
function sampleNames() {
  return [
    '约翰',
    state.edits.length && '维尔',
    state.at >= 8 && '湖底',
    (state.at >= 2 || held('register')) && '玛丽',
    (held('report') || state.at >= 10) && '亚瑟',
    held(10) && '伊芙琳',
    held(0) && '里昂',
    (held(1) || held(3) || choice(3) === 1) && '弗雷德',
    held(9) && '劳伦',
  ].filter(Boolean);
}
function notes() {
  const i = state.page,
    body = letterBody(i);
  popup(
    '墨迹簿',
    'Hands · ' + pad(i + 1),
    '<p>按住信中一段，或在这里挑一段看笔迹。长短、收笔与墨色比署名可靠。</p><div class="chips">' +
      sampleNames()
        .map((n) => '<span>' + n + ' · ' + samples[n] + '</span>')
        .join('') +
      '</div>' +
      '<h3>对照本信</h3>' +
      body
        .map(
          (t, n) =>
            '<button class="row" data-n="' +
            n +
            '">' +
            (state.samples[i + ':' + n]?.text === t ? state.samples[i + ':' + n].name + ' · ' : '') +
            esc(t.slice(0, 35)) +
            '…</button>',
        )
        .join('') +
      '<h3>旧稿 · ' +
      state.edits.length +
      ' 笔</h3>' +
      sunk() +
      '<textarea id="memo" placeholder="维尔的私记，自动保存" maxlength="3000">' +
      esc(state.note) +
      '</textarea>',
    [['返回书桌', shut]],
  );
  all('[data-n]').forEach((b) => (b.onclick = () => inspectLine(+b.dataset.n)));
  all('[data-revision]').forEach(
    (b) => (b.onclick = () => revision(+b.dataset.revision, state.edits[+b.dataset.revision].i)),
  );
  $('memo').oninput = (e) => {
    state.note = e.target.value;
    save();
  };
}
function refreshQuotes() {
  for (const c of state.cards)
    if (c.page != null) c.retired = !letterBody(c.page).some((t) => t.includes(c.text));
}
function sunk() {
  return (
    state.edits
      .map(
        (e, k) =>
          '<button class="row" data-revision="' +
          k +
          '">' +
          pad(k + 1) +
          '　' +
          letters[e.i][1] +
          ' · ' +
          marginFor(e.i)[e.n + 2][0] +
          '</button>',
      )
      .reverse()
      .join('') || '纸上还没有你的字。'
  );
}
function revision(k, i) {
  const e = state.edits[k],
    d = e.diffs[i];
  const side = (title, lines) =>
    '<section class="folio"><small>' +
    title +
    '</small><p>' +
    (lines.map(esc).join('<br>') || '〔此处空白〕') +
    '</p></section>';
  popup(
    letters[i][1],
    '第 ' + pad(k + 1) + ' 笔　/　当时的两份信',
    '<p>我在第 ' +
      pad(e.i + 1) +
      ' 封写下「' +
      esc(marginFor(e.i)[e.n + 2][0]) +
      '」。那一刻，以下字句改变了。</p>' +
      '<div class="diptych">' +
      side('落笔前', d.minus) +
      side('落笔后', d.plus) +
      '</div>' +
      '<p class="minor">这里只记当时的变化。今天能用作证词的，以信桌上的现稿为准。</p>',
    [
      ...Object.keys(e.diffs)
        .map(Number)
        .filter((j) => j !== i)
        .map((j) => ['看第 ' + pad(j + 1) + ' 封的变化', () => revision(k, j)]),
      [
        '翻到现稿',
        () => {
          shut();
          showPage(i);
        },
        'primary',
      ],
      ['墨迹簿', notes],
    ],
  );
  modal.className = 'dip';
}
function inspectLine(n) {
  const i = state.page,
    t = letterBody(i)[n],
    k = i + ':' + n;
  const name = i === 8 && t.includes('维尔的伯母') ? '湖底' : t === edited(i + 1)?.[1] ? '维尔' : '约翰';
  const hints = samples[name].split('；');
  popup(
    '辨认笔迹',
    'No. ' + pad(i + 1) + ' · 墨样',
    '<p class="quote">' +
      esc(t) +
      '</p><p>斜光下，' +
      hints[0] +
      '。' +
      (state.suspicions[k] === t || choice(1) === 0
        ? '吸墨纸上，' + hints[1] + '。'
        : '再取一处特征，才好比对。') +
      '</p><p class="minor">' +
      sampleNames()
        .map((n) => n + ' · ' + samples[n])
        .join('<br>') +
      '</p>',
    [
      [
        '标记可疑 · 取第二处印迹',
        () => {
          state.suspicions[k] = t;
          save();
          renderText();
          inspectLine(n);
        },
        'outline',
        !!state.ending,
      ],
      ...sampleNames()
        .filter((v) => ['约翰', '维尔', '湖底'].includes(v))
        .map((v) => [
          '比对 · ' + v,
          () => {
            if (v !== name) return toastIn('两处笔迹并不相合。');
            state.samples[k] = { text: t, name };
            if (name === '湖底') {
              hud();
              renderText();
            }
            save();
            popup(
              '墨样已归档',
              name,
              '<p>' +
                {
                  约翰: '和临行那封同手。',
                  湖底: '墨中的砂沉在纸背。约翰否认写下的那句，如今有了第二道印。',
                  维尔: '纸边留下两道短划。伯父照着你的话做了。这行字，你也有份。',
                }[name] +
                '</p>',
              [['回墨迹簿', notes]],
            );
          },
          'outline',
          !!state.ending || (state.suspicions[k] !== t && choice(1) !== 0),
        ]),
      ['摘入案卷', () => clipText(t), 'outline', !!state.ending],
      ['返回', notes],
    ],
  );
}
