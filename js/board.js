const byId = (id) => state.cards.find((c) => c.id === id);
const linkId = (a, b) => [a, b].sort().join(':');
// 只认指定段落内、带足动作与人物的原句。任意短摘录仍可批注，不能代替现场取证。
const excerptFacts = [
  // 信件下标、正文段落下标、最短可辨原文、事件、涉及人物
  [4, 3, '里昂今晨亲自来回帖', '里昂回帖', ['里昂']],
  [4, 4, '里昂将手套落在了玫瑰丛边', '里昂落手套', ['里昂']],
  [4, 4, '伊芙琳去捡时，从里面取出了一张折得极小的纸', '伊芙琳取纸', ['伊芙琳']],
  [4, 5, '你年轻时也这样递过信给我', '艾拉递信', ['约翰', '艾拉']],
  [4, 5, '那副手套，我至今还留着', '约翰留着旧手套', ['约翰', '艾拉']],
  [5, 5, '酒还没沾到里昂的唇，伊芙琳的袖子轻轻一扫，高脚杯便跌得粉碎', '打翻高脚杯', ['里昂', '伊芙琳']],
  [7, 3, '三十年前，西岸的橡树林里丢过十三个人', '渔民说起失踪案', ['渔民']],
  [7, 4, '岸边石头上有个圆，三道弯线向圆心收拢', '湖岸石刻', ['约翰']],
  [8, 5, '先不要告诉维尔的伯母', '信中称维尔的伯母', ['艾拉', '维尔']],
  [8, 5, '艾拉，上一句并非我写的', '约翰否认上句', ['约翰', '艾拉']],
  [9, 3, '刀，柄上有一朵红玫瑰，最底下缺了一瓣', '缺瓣的刀柄', ['里昂']],
  [10, 3, '我只看清一只黑手套，左手虎口有两针白线', '手套白线', ['约翰']],
  [10, 5, '十月三日，亚瑟·汉森报失玫瑰刀一柄', '玫瑰刀报失', ['亚瑟']],
  [11, 4, '十七日晚，我隔着小客厅的窗，看见母亲递给里昂一杯临行酒', '目睹递酒', ['伊芙琳', '里昂']],
  [11, 4, '那双黑手套是我替她补的，左手虎口两针白线', '缝补手套', ['伊芙琳']],
];
function normalizeOrigin(c) {
  c.claim ??= '';
  if (c.page != null) {
    const page = letters[c.page];
    const fact = excerptFacts.filter(
      ([i, p, text]) => i === c.page && page?.[p]?.includes(c.text) && c.text.includes(text),
    );
    // 一次划选跨多项时，不替玩家任选一项。
    const [, , , event, actors] = fact.length === 1 ? fact[0] : [];
    c.event = event || c.text;
    c.origin = '信' + (c.page + 1) + (event ? '·' + event : '');
    c.actors = actors || namesInCard(c.text);
  } else {
    c.origin = c.witness || c.object || c.site + '-0';
    c.event = c.title || c.text;
    c.actors = namesInCard(c.event + c.text);
  }
  return c;
}
function namesInCard(text) {
  return people.map((p) => p.split('·')[0]).filter((n) => text.includes(n));
}
function cardHeld(c) {
  if (!c || !state.cards.includes(c)) return false;
  if (c.page != null) return !!letters[c.page] && c.page <= state.at;
  if (c.witness) return state.at >= 11 && hasWitness(c.witness);
  const [site, pin] = (c.object || '').split('-').map(Number);
  if (!sites[site] || state.at < sites[site][2] || !state.seen[c.object]) return false;
  if (c.site != null) return c.site === site && pin === 0 && state.visited.includes(site);
  return pin > 0;
}
function pairSource(c) {
  if (c.page != null) return c.origin;
  if (c.witness) return c.witness;
  return c.site ?? c.object;
}
function kind(a, b) {
  if (a === b || !cardHeld(a) || !cardHeld(b)) return -1;
  const u = pairSource(a), v = pairSource(b);
  return pairs.findIndex(([x, y]) => (u === x && v === y) || (u === y && v === x));
}
function linked() {
  return Object.keys(state.links).map((k) => kind(...k.split(':').map(byId)));
}
const ready = (i) => i >= 0 && linked().includes(i);

// 只核对两卡能支持的事实。手记与弹窗共用此函数，重查时按目前在手的物证更新。
function compareCards(a, b) {
  if (!cardHeld(a) || !cardHeld(b))
    return ['证据不全', '旧卷留存', '有一条线索尚未在本轮取得。重读原信或重访现场后，再来核对。'];
  const i = kind(a, b);
  if (i >= 0) return ['事实成立', pairs[i][2], pairs[i][3]];
  const sources = [pairSource(a), pairSource(b)];
  const is = (x, y) => sources.includes(x) && sources.includes(y);
  if (is('信5·约翰留着旧手套', '信5·里昂回帖'))
    return ['事实成立', '同一封信', '两句都出自第 5 封。一句说约翰留着旧手套，另一句说里昂来回帖。两件事有无关联，尚无凭据。'];
  if (is('信5·里昂落手套', '信5·伊芙琳取纸')) {
    if (state.cards.some((c) => c.site === 10 && cardHeld(c)))
      return ['事实成立', '传纸的旁证', '第 5 封写下取纸经过。卧房那封来信里，伊芙琳亲笔向里昂确认，三日那张纸她收到了。'];
    return ['方向正确 · 缺佐证', '廊下所见', '两句都出自第 5 封。里昂落下手套，伊芙琳随即取纸。要核实是否有意传纸，还缺当事人的信或口供。'];
  }
  if (is('信5·艾拉递信', '信5·约翰留着旧手套'))
    return ['事实成立', '旧日信物', '约翰记起艾拉年轻时递过的信，又说自己还留着那副手套。'];
  if (is('信9·信中称维尔的伯母', '信9·约翰否认上句'))
    return ['方向正确 · 缺佐证', '称谓存疑', '上一句称她为维尔的伯母，下一句又直呼艾拉。翻回早些的家信，核对约翰一贯的称呼。'];
  if (is('信5·里昂落手套', '10-1') || is('信5·伊芙琳取纸', '10-1'))
    return ['证据不全', '手套的来历', '卧房里找到的手套，是否就是玫瑰丛边的那只？还需要能辨认它的书信或证词。'];
  if (is('信5·约翰留着旧手套', '10-1') || is('信5·约翰留着旧手套', '信5·里昂落手套'))
    return ['事实成立', '两件旧物', '约翰说往日那副手套仍由他收着。里昂的手套须另记一笔。'];
  if (is('1-1', 5) || is('1-1', 1))
    return ['证据不全', '半枚私印', '窗前读出的称谓还不足以认定身份。试将书房与祭坛遗址的两件实物对印。'];
  if (is('2-1', 9) || is('2-1', 2))
    return ['证据不全', '石门双印', '门上的印记可作参照。要查两枚印如何用，还得把禁地与格雷家取得的实物放在一起。'];
  if (is('8-1', 3) || is('8-1', 8))
    return ['证据不全', '旧册旁注', '旧册记下了时辰与血滴。还需核对柴房和礼拜堂的两件实物。'];
  if (is('4-3', 4) || is('4-3', 7) || is('4-3', 'maid'))
    return ['方向正确 · 缺佐证', '重影存疑', '灯下重影无法充当目击证词。请核对在场人的补述，查清当晚谁跟了出去。'];
  if (a.page != null && a.page === b.page)
    return ['无法确认', '同一封信', '两段都摘自第 ' + (a.page + 1) + ' 封。单凭出处无法认定关联，试着圈出写明人物和动作的整句。'];
  return ['无法确认', '留待查证', '两条记录还不能互证。可先对照事情发生的时日、地点和经手人。'];
}
function addCard(c) {
  let cards = state.cards;
  let y = 0,
    x = 2;
  for (let i = 0; i <= cards.length * 2; i++) {
    x = i % 2 ? 53 : 2;
    y = 13 + Math.floor(i / 2) * 108;
    if (!cards.some((a) => Math.abs(x - a.x) < 44 && Math.abs(a.y - y) < 88)) break;
  }
  cards.push(normalizeOrigin({ ...c, x, y, id: 'c' + cards.length }));
  save();
  board();
  $('board').scrollTop = y - 50;
}
function board() {
  let cards = state.cards;
  $('total').textContent = pad(cards.length);
  all('#tabs button')[2].textContent = '线索板' + (cards.length ? ' · ' + cards.length : '');
  $('notes').innerHTML =
    icon('pen') +
    '推断手记' +
    (Object.keys(state.links).length ? ' · ' + Object.keys(state.links).length : '');
  if (!cards.length) {
    $('board').innerHTML =
      '<div id="empty">' +
      '<button id="cameo" title="探访史考特家" aria-label="探访史考特家"><img src="' +
      asset('portraits/0') +
      '" alt="约翰"></button>' +
      '<b>尚未收录线索</b>选取信中的文字<br>标记后将在此显示</div>';
    $('cameo').onclick = family;
    return;
  }
  let top = $('board').scrollTop;
  $('board').innerHTML =
    '<div id="guide">拖近两卡连线 · 点卡片批注</div><div id="surface"><svg id="threads"></svg></div>';
  let sf = $('surface');
  sf.style.height = Math.max(...cards.map((a) => a.y + 125)) + 'px';
  for (let c of cards) {
    let el = document.createElement('button');
    el.className = 'card';
    el.id = c.id;
    el.innerHTML =
      '<time>' +
      c.date.replace('.', ' 月 ').replace('月 0', '月 ') +
      ' 日</time><span>' +
      esc(c.title || c.text) +
      '</span>';
    el.title = c.text;
    el.style.left = c.x + '%';
    el.style.top = c.y + 'px';
    sf.append(el);
    el.onclick = (e) => {
      if (!el.moved || !e.detail) inspect(c);
      el.moved = false;
    };
    el.onpointerdown = (e) => {
      if (e.button !== 0) return;
      el.moved = false;
      let x = e.clientX,
        y = e.clientY,
        x0 = c.x,
        y0 = c.y,
        candidate = null;
      let par = $('board'),
        r = par.getBoundingClientRect(),
        scroll = par.scrollTop;
      el.setPointerCapture(e.pointerId);
      el.onpointermove = (ev) => {
        if (Math.hypot(ev.clientX - x, ev.clientY - y) < 5 && !el.moved) return;
        el.moved = true;
        el.style.zIndex = 3;
        if (ev.clientY < r.top + 25) par.scrollTop -= 16;
        if (ev.clientY > r.bottom - 25) par.scrollTop += 16;
        c.x = Math.min(55, Math.max(1, x0 + (100 * (ev.clientX - x)) / sf.clientWidth));
        c.y = Math.min(sf.offsetHeight - 88, Math.max(8, y0 + ev.clientY - y + par.scrollTop - scroll));
        el.style.left = c.x + '%';
        el.style.top = c.y + 'px';
        let nearest = 1;
        candidate = null;
        for (let a of cards)
          if (a !== c) {
            let d = Math.hypot((a.x - c.x) / 46, (a.y - c.y) / 91);
            if (d < nearest) {
              candidate = a;
              nearest = d;
            }
          }
        wires(c, candidate);
      };
      el.onpointerup = el.onpointercancel = (ev) => {
        el.onpointermove = el.onpointerup = el.onpointercancel = null;
        el.style.zIndex = '';
        if (candidate || ev.type === 'pointercancel') {
          c.x = x0;
          c.y = y0;
          el.style.left = c.x + '%';
          el.style.top = c.y + 'px';
        }
        save();
        wires();
        if (candidate && ev.type === 'pointerup') annotate(c, candidate);
      };
    };
  }
  $('board').scrollTop = top;
  wires();
}
function wires(a, b) {
  let svg = $('threads');
  if (!svg) return;
  svg.innerHTML = '';
  all('.card').forEach((el) => (el.className = 'card'));
  function line(u, v, preview) {
    let correct = kind(u, v) >= 0;
    for (let c of [u, v]) if (preview || correct) $(c.id).classList.add(preview ? 'near' : 'lit');
    svg.insertAdjacentHTML(
      'beforeend',
      '<line x1="' +
        (u.x + 22) +
        '%" y1="' +
        (u.y + 4) +
        '" x2="' +
        (v.x + 22) +
        '%" y2="' +
        (v.y + 4) +
        '" stroke="' +
        (preview ? '#fff6c7' : correct ? '#e8c07a' : '#a44332') +
        '" stroke-width="2" ' +
        (preview ? 'stroke-dasharray="5 3"' : '') +
        '/>',
    );
  }
  for (let k in state.links) {
    let [u, v] = k.split(':').map(byId);
    if (u && v) line(u, v, false);
  }
  if (b) line(a, b, true);
}
const label = (c) => c.title || c.text.slice(0, 16);
function sourceLabel(c) {
  const prefix = cardHeld(c) ? '' : '上轮留存 · ';
  if (c.page != null) return prefix + '信中提及 · 第 ' + (c.page + 1) + ' 封';
  if (c.witness) return prefix + (c.witness === 'register' ? '名册抄录' : '证言') +
    ' · ' + (['maid', 'followup'].includes(c.witness) ? '医馆' : '玫瑰丛');
  const [i, j] = (c.object || '').split('-').map(Number);
  const tag = c.site != null ? '主证' : j === 3 ? '重影待证' : '现场观察';
  return prefix + tag + ' · ' + (sites[i]?.[1] || '出处待查');
}
function quoteCard(c) {
  return '<p class="minor">' + esc(sourceLabel(c)) + (c.title ? ' · ' + esc(c.title) : '') +
    '</p><p class="quote">' + esc(c.text) + '</p>';
}
function inspect(c) {
  let others = state.cards.filter((x) => x !== c);
  popup(
    '线索 · ' + pad(+c.id.slice(1) + 1),
    c.date.replace('.', ' / ') + ' / 1896',
    quoteCard(c) +
      '<details class="card-note"' + (c.claim ? ' open' : '') +
      '><summary>单卡随记 · 自动保存</summary>' +
      '<textarea id="claim" aria-label="单卡随记" maxlength="360" rows="2" placeholder="只供自己查阅">' +
      esc(c.claim) + '</textarea></details>' +
      (others.length
        ? '<label for="other">与哪一张卡片连线？</label><select id="other">' +
          others.map((a) => '<option value="' + esc(a.id) + '">' +
            esc(label(a) + '　' + sourceLabel(a)) + '</option>').join('') +
          '</select>'
        : '<p class="minor">再收录一条线索，即可对照两卡。</p>'),
    [
      ...(others.length ? [['对照并批注', () => annotate(c, byId($('other').value)), 'primary']] : []),
      ['返回线索板', shut],
    ],
  );
  $('claim').oninput = () => {
    c.claim = $('claim').value;
    save();
  };
}
function annotate(a, b) {
  let k = linkId(a.id, b.id);
  popup(
    '两纸相接',
    '对照原文',
    quoteCard(a) + quoteCard(b) +
      '<label for="annotation">推断批注</label><textarea maxlength="360" id="annotation" rows="2" placeholder="写下推断，或直接核对……">' +
      esc(state.links[k] || '') +
      '</textarea><p class="minor">批注仅作记录，判定依据是原文与证据。</p>',
    [
      [
        '保存连线并核对',
        () => {
          state.links[k] = $('annotation').value;
          const i = kind(a, b);
          const [grade, title, text] = compareCards(a, b);
          if (i >= 0) recover('pair' + i, 6);
          save();
          board();
          popup(
            grade,
            esc(title),
            '<p>' + esc(text) + '</p><p class="minor">' +
              (i >= 0 ? '金线 · 已核实，记入案卷。' : '红线 · 已存入手记，可随时补证。') + '</p>',
            [['返回线索板', shut, 'primary'], ['查看推断手记', notes]],
          );
        },
        'primary',
      ],
      ...(k in state.links
        ? [
            [
              '移除连线',
              () => {
                delete state.links[k];
                save();
                board();
                shut();
              },
            ],
          ]
        : []),
    ],
  );
}
function notes() {
  const list = Object.entries(state.links);
  popup(
    '推断手记',
    '维尔 · 核对记录',
    '<button class="outline" id="notesLedger">' + icon('book') + '查看查案笔录</button>' +
    (state.at >= 14
      ? '<p>木盒的三处凹痕</p>' +
        ['棺纹', '双印', '火纹']
          .map((n, i) => {
            const confirmed = ready(i);
            const count = pairs[i].slice(0, 2).filter((site) =>
              state.cards.some((c) => c.site === site && cardHeld(c))).length;
            return '<p class="minor">' + (confirmed ? '◆ ' : '◇ ') + n + '　' +
              (confirmed ? '已核实' : count === 2 ? '待连线核对' : '本轮已取 ' + count + ' / 2 件实物') + '</p>';
          })
          .join('') +
        '<hr>'
      : '') +
      '<p class="minor">拖近两卡或点开卡片连线。金线表示两份记录可以互证。批注仅作记录，点选下方卡名可修改。</p>' +
      list
        .map(([k, v]) => {
          const [a, b] = k.split(':').map(byId);
          if (!a || !b) return '';
          const [grade, title, text] = compareCards(a, b);
          return (
            '<hr><button class="outline editLink" data-k="' +
            esc(k) +
            '">' +
            esc(label(a)) +
            ' × ' +
            esc(label(b)) +
            '</button><p class="minor">' + esc(sourceLabel(a) + ' × ' + sourceLabel(b)) +
            '</p><strong>' + (kind(a, b) >= 0 ? '已核实 · ' : '') + esc(grade + '　' + title) +
            '</strong><p>' + esc(text) + '</p>' +
            (v ? '<p class="minor quote">我的批注　' + esc(v) + '</p>' : '')
          );
        })
        .join('') +
      '<label for="memo">随笔 · 自动保存</label><textarea id="memo" maxlength="1600" rows="3">' +
      esc(state.note) +
      '</textarea>',
    [['合上手记', shut]],
  );
  $('notesLedger').onclick = () => caseLedger(notes);
  rememberLayer('EVIDENCE_BOARD');
  $('memo').oninput = () => {
    state.note = $('memo').value;
    save();
  };
  all('.editLink').forEach((b) => (b.onclick = () => annotate(...b.dataset.k.split(':').map(byId))));
}
$('notes').onclick = notes;
function excerpt() {
  let sel = getSelection();
  if (
    !sel.rangeCount ||
    sel.isCollapsed ||
    !$('letter').contains(sel.getRangeAt(0).commonAncestorContainer)
  )
    return '';
  return sel.toString().trim();
}
document.addEventListener('selectionchange', () => {
  let word = excerpt(),
    b = $('pick');
  b.hidden = !word || modal.open;
  if (b.hidden) return;
  let r = getSelection().getRangeAt(0).getBoundingClientRect();
  b.style.left =
    Math.max(4, Math.min(innerWidth - b.offsetWidth - 4, r.left + r.width / 2 - b.offsetWidth / 2)) +
    'px';
  b.style.top = (r.top > 75 ? r.top - b.offsetHeight - 7 : r.bottom + 3) + 'px';
});
function mark(word) {
  if (!word) return;
  if (state.cards.some((c) => c.page === state.page && c.text === word)) {
    shut();
    getSelection().removeAllRanges();
    return toast('这段话已夹进卷宗');
  }
  addCard({ date: letters[state.page][0], page: state.page, text: word });
  getSelection().removeAllRanges();
  renderText();
  shut();
  toast('已收录至线索板 · ' + pad(state.cards.length));
}
for (let el of [$('pick'), $('mark')]) {
  el.onmousedown = (e) => e.preventDefault();
  el.onclick = () => {
    let word = excerpt();
    if (word) return mark(word);
    let lines = all('#letter p')
      .flatMap((p) => p.textContent.split(/(?<=[。！？：])/))
      .map((a) => a.trim())
      .filter(Boolean);
    popup(
      '圈出字句',
      '家书摘录',
      '<p class="minor">选取一句收录，或直接在信纸上划选任意文字。</p>',
      lines.map((t) => [t, () => mark(t)]),
    );
  };
}

// 保留自由圈句。练习收录的也是原文卡片，须经玩家亲自保存连线。
function renderInferenceGuide() {
  $('excerptGuide')?.remove();
  if (state.page !== 4 || state.seen.excerptGuide || state.ending) return;
  const strip = document.createElement('aside');
  strip.id = 'excerptGuide';
  strip.innerHTML =
    '<button id="tryPair">' + icon('pen') + '试连两句</button><button id="skipPair">跳过示范</button>';
  $('letter').after(strip);
  function dismiss() {
    state.seen.excerptGuide = true;
    strip.remove();
    overflow();
    save();
  }
  $('skipPair').onclick = dismiss;
  $('tryPair').onclick = () => {
    const lines = letters[4][4].split(/(?<=。)/).slice(1, 3);
    popup(
      '试连两句',
      '第 5 封 · 维尔的旁注',
      lines.map((t) => '<p class="quote">' + esc(t) + '</p>').join('') +
        '<p>先圈出两句，想一想，伯父亲眼看见了什么？</p>' +
        '<p class="minor">保存连线后可在手记中核对。自己查案时，划选文字或点「标记为线索」即可收录。</p>',
      [
        ['圈出两句并试连', () => {
          dismiss();
          const cards = lines.map((text) => {
            const old = state.cards.find((c) => c.page === 4 && c.text === text);
            if (old) return old;
            addCard({ date: letters[4][0], page: 4, text });
            return state.cards.at(-1);
          });
          renderText();
          tab(2);
          annotate(...cards);
        }, 'primary'],
        ['跳过示范', () => { dismiss(); shut(); }],
      ],
    );
  };
}
