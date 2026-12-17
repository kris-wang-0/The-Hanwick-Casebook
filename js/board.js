const byId = (id) => state.cards.find((c) => c.id === id);
const linkId = (a, b) => [a, b].sort().join(':');
function kind(a, b) {
  let tags = [a.site, b.site];
  for (let c of [a, b])
    if (c.page != null) {
      let patterns = [
        /手套|三年/,
        /初代守秘人|血洗|族长的?血肉/,
        /血契原件|血契文书/,
        /紫杉木|圣火/,
        /三道弯线|黑布/,
        /祭坛下|石棺/,
        /十三个人|三十年前/,
        /幽莲/,
        /圣遗物|黑曜石/,
        /直系之血|两滴血/,
        /里昂|黑鸦/,
      ];
      tags[a === c ? 0 : 1] = patterns.findIndex((r) => r.test(c.text));
    }
  return pairs.findIndex(([x, y]) => tags.includes(x) && tags.includes(y));
}
function linked() {
  return Object.keys(state.links).map((k) => kind(...k.split(':').map(byId)));
}
const ready = (i) =>
  pairs[i].slice(0, 2).every((n) => state.visited.includes(n)) && linked().includes(i);
function addCard(c) {
  let cards = state.cards;
  let y = 0,
    x = 2;
  for (let i = 0; i <= cards.length * 2; i++) {
    x = i % 2 ? 53 : 2;
    y = 13 + Math.floor(i / 2) * 108;
    if (!cards.some((a) => Math.abs(x - a.x) < 44 && Math.abs(a.y - y) < 88)) break;
  }
  cards.push({ ...c, x, y, id: 'c' + cards.length });
  save();
  board();
  $('board').scrollTop = y - 50;
}
function board() {
  let cards = state.cards;
  $('total').textContent = pad(cards.length);
  all('#tabs button')[2].textContent = '线索板' + (cards.length ? ' · ' + cards.length : '');
  $('notes').innerHTML =
    icon('book') +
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
    line(u, v, false);
  }
  if (b) line(a, b, true);
}
const label = (c) => c.title || c.text.slice(0, 16);
function inspect(c) {
  let others = state.cards.filter((x) => x !== c);
  popup(
    '线索 · ' + pad(+c.id.slice(1) + 1),
    c.date.replace('.', ' / ') + ' / 1896',
    '<strong>' +
      esc(c.title || '第 ' + pad(c.page + 1) + ' 封摘录') +
      '</strong><p>' +
      esc(c.text) +
      '</p>' +
      (others.length
        ? '<label for="other">与哪一张卡片连线？</label><select id="other">' +
          others.map((a) => '<option value="' + a.id + '">' + esc(label(a)) + '</option>').join('') +
          '</select>'
        : '<p class="minor">再收录一条线索，即可对照两卡。</p>'),
    [
      ...(others.length ? [['对照并批注', () => annotate(c, byId($('other').value)), 'primary']] : []),
      ['返回线索板', shut],
    ],
  );
}
function annotate(a, b) {
  let k = linkId(a.id, b.id);
  popup(
    '两纸相接',
    'Deduction',
    '<strong>' +
      esc(label(a)) +
      '　×　' +
      esc(label(b)) +
      '</strong><p>' +
      esc(a.text) +
      '</p><p>' +
      esc(b.text) +
      '</p><label for="annotation">推断批注</label><textarea maxlength="360" id="annotation" rows="2" placeholder="写下推断，或直接核对……">' +
      esc(state.links[k] || '') +
      '</textarea>',
    [
      [
        '保存连线并核对',
        () => {
          state.links[k] = $('annotation').value;
          let i = kind(a, b);
          if (i >= 0) recover('pair' + i, 6);
          save();
          board();
          popup(
            i >= 0 ? pairs[i][2] : '未能相合',
            i >= 0 ? 'Confirmed' : 'Unconfirmed',
            '<p>' + (i >= 0 ? pairs[i][3] : '两纸之间尚缺旁证。红线与批注已记入手记。') + '</p>',
            [['返回线索板', shut, 'primary']],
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
  let complete = linked(),
    list = Object.entries(state.links);
  popup(
    '推断手记',
    'Field Notes',
    (state.at >= 12
      ? '<p>木盒的三处凹痕</p>' +
        ['棺与残页', '契与血印', '圣火与黑曜石']
          .map(
            (n, i) =>
              '<p class="minor">' +
              (ready(i) ? '◆ ' : '◇ ') +
              n +
              '　' +
              (ready(i) ? '已查明' : complete.includes(i) ? '须取齐两件实物' : '待连线核对') +
              '</p>',
          )
          .join('') +
        '<hr>'
      : '') +
      '<p class="minor">将两张卡拖近，或点开一张卡选取另一张。金线表示推断吻合。点击下方记录可修改。</p>' +
      list
        .map(([k, v], i) => {
          let [a, b] = k.split(':').map(byId),
            j = kind(a, b);
          return (
            '<hr><button class="outline editLink" data-k="' +
            k +
            '">' +
            esc(label(a)) +
            ' × ' +
            esc(label(b)) +
            '</button><p>' +
            (j < 0 ? '未核实' : pairs[j][3]) +
            '</p><p class="minor">' +
            esc(v) +
            '</p>'
          );
        })
        .join('') +
      '<label for="memo">随笔 · 自动保存</label><textarea id="memo" maxlength="1600" rows="3">' +
      esc(state.note) +
      '</textarea>',
    [['合上手记', shut]],
  );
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
      'Mark a clue',
      '<p class="minor">选取一句收录，或直接在信纸上划选任意文字。</p>',
      lines.map((t) => [t, () => mark(t)]),
    );
  };
}
