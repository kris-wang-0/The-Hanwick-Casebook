'use strict';
// The letter belongs to the bedroom, including when it is found before the fold is legible.
function currentClue(i, j, s = state) {
  const clue = clueAt(i, j);
  if (i === 10 && j === 0 && (s.at < 11 || !s.visited.includes(10))) {
    clue.text = clue.text.split('两道折痕')[0] + '两道折痕叠在一起，底下的字辨不清。';
  }
  return clue;
}
function updateFold(index) {
  const card = state.cards.find((c) => c.site === 10);
  if (!card || ![9, 11].includes(index)) return;
  Object.assign(card, currentClue(10, 0));
  normalizeOrigin(card);
  board();
  if (index === 11 && state.visited.includes(10))
    toast('摊平信纸，折痕下还有一行小字。请重读「伊芙琳的来信」。');
}

// An old note survives a failed night. Access to a witness in this attempt does not.
function hasWitness(id) {
  return !!state.seen['witness-' + id];
}
function recordWitness(id, title, text, date = letters[state.at][0]) {
  state.seen['witness-' + id] = true;
  let card = state.cards.find((c) => c.witness === id);
  if (!card) {
    addCard({ witness: id, title, text, date });
    return state.cards.find((c) => c.witness === id);
  }
  save();
  board();
  return card;
}

// Each entry returns to a primary source. Never list unopened chapters or missing evidence by name.
function caseLedger(back = null, index = 0) {
  const s = state;
  const rows = [];
  function entry(date, tag, title, body, action) {
    rows.push({ date, tag, title, body, action });
  }
  function letterEntry(page, paragraph, title, date) {
    if (s.at < page) return;
    const l = letters[page];
    entry(date || l[0], '信中提及 · 第 ' + (page + 1) + ' 封', title, l[paragraph], () => {
      shut();
      showPage(page);
    });
  }
  if (index === 0) {
    letterEntry(0, 4, '一封邀请函');
    letterEntry(3, 4, '肖像上的黑鸦');
    letterEntry(4, 4, '廊下所见');
    letterEntry(5, 4, '欢迎宴');
    letterEntry(6, 3, '托尔金的手稿');
    letterEntry(7, 3, '渔民的话');
    letterEntry(8, 5, '信末的称呼');
    letterEntry(11, 4, '十七日晚 · 事后追述', '10.17');
    letterEntry(9, 3, '西岸橡树下');
    letterEntry(10, 3, '警长问询');
    letterEntry(11, 5, '两本名册');
    letterEntry(12, 4, '门槛上的钥匙');
    letterEntry(13, 3, '弗雷德的石匣抄件');
    letterEntry(14, 3, '月圆前夜');
    letterEntry(15, 3, '中断的仪式');
    letterEntry(16, 3, '十一月的正午');
    letterEntry(17, 3, '维尔记');
    rows.reverse();
  } else {
    for (const c of [...s.cards].reverse()) {
      if (c.page != null || (!c.object && !c.witness)) continue;
      const i = c.object ? Number(c.object.split('-')[0]) : null;
      const filed = s.submitted.includes(c.site);
      const present = c.witness ? hasWitness(c.witness) : !!s.seen[c.object];
      let tag = c.witness ? '笔录' : sites[i][1];
      if (!present) tag += ' · 上轮留存';
      else if (filed) tag += ' · 已交警长';
      else if (c.site != null) tag += ' · 已取主证';
      else if (c.object?.endsWith('-3')) tag += ' · 异象待证';
      else if (!c.witness) tag += ' · 现场观察';
      entry(c.date, tag, c.title, c.text, () => inspect(c));
    }
  }
  const tabs = ['家书纪事', '现场与证言'];
  const receipt = s.submitted.length ? '霍夫曼已收　' + s.submitted.map((i) => sites[i][5]).join('、') : '';
  const routes = [
    s.seen['3-2'] && '已查过柴房门闩',
    s.promise && '亚瑟答应撑门',
    s.rescued && '十二人已撤离',
  ].filter(Boolean);
  const status = [receipt, routes.join('　·　')].filter(Boolean);
  const source = index ? '卡片沿用案发或证言日期。点一条记录，可在板上核对。' : '依事情发生的先后排列。点一条记录，翻回原信。';
  popup('查案笔录', 'Hanwick  ·  Register  No. 07',
    '<div class="ledger-tabs">' +
      tabs.map((t,i) => '<button aria-pressed="' + (i === index) + '">' + t + '</button>').join('') +
    '</div><div class="ledger-summary">' +
      status.map((t) => '<div>' + esc(t) + '</div>').join('') + source +
    '</div><div class="ledger-pages">' +
    (rows.length ? rows.map((r) =>
      '<button class="record"><time>' + esc(r.date) + '</time><span><small>' + esc(r.tag) +
      '</small><b>' + esc(r.title) + '</b><span>' + esc(r.body) + '</span></span>' + icon('arrow') + '</button>'
    ).join('') : '<p>纸袋里只有一张空白的证物收据。待有实物或证词，再来翻查。</p>') +
    '</div>', back ? [['返回推断手记', back]] : [['合上笔录', shut]]);
  modal.className = 'ledger-dialog';
  rememberLayer('LEDGER', { index, fromNotes: !!back });
  all('.ledger-tabs button').forEach((b, i) => b.onclick = () => {
    caseLedger(back, i);
    all('.ledger-tabs button')[i].focus({preventScroll:true});
  });
  all('.ledger-pages .record').forEach((b, i) => b.onclick = () => {
    rememberLayer(null);
    rows[i].action();
  });
}
$('ledger').onclick = () => caseLedger();
