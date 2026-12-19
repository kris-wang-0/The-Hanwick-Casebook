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
    evac: state.rescued
      ? '十二个人都过了柴房的门。我反复点了两回。'
      : '我找到了九个人。另三根绳子垂进水里，拉不上来。',
  };
  let body = letters[i].slice(2).map((s) => s.replace(/\{(\w+)\}/g, (_, k) => fragments[k]));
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
    if (
      !cur &&
      (t === margins[i][1] || (i === 8 && n === 2)) &&
      !state.ending &&
      !(state.at > 14 && i < 15)
    )
      text +=
        '<button class="tipInk" title="落笔批注" aria-label="在这段落笔">' + icon('pen') + '</button>';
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
    (tainted() && cur ? '<div class="stray whisper">我没有叫你这样写。把它交给水。</div>' : '');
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
  popup(
    title,
    'MARGINALIA　/　' + pad(i + 1) + '　·　墨染 ' + s.ink,
    '<p class="quote">' +
      (edited(i + 1)?.[1] || raw) +
      '</p><p>维尔，挑一句写进页边。伯父会在那天读到它。</p><p class="minor">每笔污染 +15。此前批注会沉入旧稿，已付代价不返还。' +
      (i === 4 ? '第六、七、十一封的叙述将随之改变。' : '') +
      (i === 15 && held(2) ? '这笔决定将约束正午的选择。' : '') +
      '</p>',
    [
      ...opts.map(([t, _, effect], n) => [
        t + '　·　' + effect,
        () => rewrite(i, n),
        n === 0 ? 'primary' : 'outline',
        s.changes[i] === n,
      ]),
      ['保留原文', shut],
    ],
  );
}
function rewrite(i, n) {
  const s = state,
    opt = marginFor(i)[2 + n],
    drink = i === 5 && !n,
    solo = i === 12 && !n;
  if (s.ending || s.page !== i || s.changes[i] === n || (i < 15 && s.at > 14)) return;
  if (solo && s.oil <= spend(3)) return popup('灯芯太短', 'Oil', '<p>先回史考特家歇一歇再来。</p>');
  const risk = drink ? 6 : solo ? 4 : 0;
  safe(0, risk, () => {
    const before = letters.map((_, j) => (j <= s.at ? letterBody(j).join('') : ''));
    const old = edited(i + 1)?.[1] || margins[i][1];
    s.changes[i] = n;
    const changed = before.flatMap((t, j) => (j !== i && t && t !== letterBody(j).join('') ? [j] : []));
    s.unread = [...new Set([...(s.unread || []), ...changed])];
    s.edits.push({ i, n, old, now: opt[1], changed });
    // Retain the earlier source as an archive, not a new independent witness.
    for (const c of s.cards)
      if (c.page != null) c.retired = !letterBody(c.page).some((t) => t.includes(c.text));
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
        roll.pass
          ? '有人将银钥匙搁在石门内侧。去查石匣。'
          : '锁眼灌进冷风，下面有条通柴房的窄道。去找门闩。',
        [],
        roll.label,
      );
    }
    const trace =
      { 1: [15, 0], 7: [15, 0], 8: [20, 0], 12: [0, 10], 14: [15, 0], 16: [15, 0] }[i]?.[n] || 0;
    shut();
    fx('paper');
    directory();
    if (settle(risk, 0, solo ? spend(3) : 0)) return;
    changeInk(drink ? 45 : 15, trace);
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
        '过去已改写 · ' +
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
  $('memo').oninput = (e) => {
    state.note = e.target.value;
    save();
  };
}
function sunk() {
  return (
    state.edits
      .slice()
      .reverse()
      .map((e) => '<p class="minor">' + pad(e.i + 1) + '　<del>' + e.old + '</del> → ' + e.now + '</p>')
      .join('') || '纸上还没有你的字。'
  );
}
function inspectLine(n) {
  const i = state.page,
    t = letterBody(i)[n],
    k = i + ':' + n;
  const name =
    i === 8 && t.includes('维尔的伯母') ? '湖底' : t === edited(i + 1)?.[1] ? '维尔' : '约翰';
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
$('notes').onclick = notes;
