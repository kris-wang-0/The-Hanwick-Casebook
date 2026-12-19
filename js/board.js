const siteQuestions = [
  '这封信写给谁？去里昂卧房核对回信。',
  '半枚私印的另一半在哪？查立石圈空棺。',
  '两枚印怎么合？问黑鸦会客厅的劳伦。',
  '从柴房怎么出去？举灯看门缝。',
  '谁能认出袖边？拿拓纸质询治安官。',
  '拓片只有后半句。去书房找缺页。',
  '旧案间隔是否固定？去禁地侧门找誓辞。',
  '谁把七号杯交给药剂师？向女仆出示检单。',
  '净化要留哪一种火？去柴房看木束。',
  '两瓶血各归哪一族？查禁地侧门的原契。',
  '折痕下还藏着什么？回看第十二封和玫瑰丛。',
];
const held = (id) => !!card(id);
const card = (id) => state.cards.find((c) => c.id === String(id) && !c.retired);
function addFact(id, title, text, words = [], source = '现场') {
  if (held(id)) return;
  state.cards.unshift({ id: String(id), title, text, source, date: letters[state.at][0] });
  collect(...words);
}
function extraFacts() {
  const out = [];
  for (const [i, n] of Object.entries(state.changes)) {
    let [title, text, tag] = marginFor(+i)[n + 2];
    out.push({ id: 'm' + i, title: tag.split(' ·')[0], text, source: '改写 · 第' + (+i + 1) + '封' });
  }
  return out;
}
const available = () => state.cards.filter((c) => !c.retired).concat(extraFacts());
const proof = (id) => available().find((c) => c.id === String(id));
function syncDinner() {
  const indirect = choice(5) === 1;
  const id = indirect ? 'relay' : 'feast';
  for (const c of state.cards) if (['feast', 'relay'].includes(c.id)) c.retired = c.id !== id;
  addFact(
    id,
    '四日 · 碎杯',
    letterBody(5)[2].replace('我在书房也没躲过这一杯。', ''),
    ['高脚杯', '伊芙琳'],
    indirect ? '汤姆转述' : '约翰亲见',
  );
  card(id).date = '10.04';
}
function clipText(t) {
  if (!t || state.ending || !letterBody(state.page).some((p) => p.includes(t))) return;
  const id = 'q' + state.page + '·' + t;
  addFact(
    id,
    '摘句 · ' + t.slice(0, 10),
    t,
    keyWords[state.page].filter((w) => t.includes(w)),
    '家书 ' + pad(state.page + 1),
  );
  card(id).page = state.page;
  save();
  hud();
  readCard(id);
}
$('letter').onmouseup = () => {
  let t = getSelection().toString().trim();
  if (!t || state.ending) return;
  const r = getSelection().getRangeAt(0).getBoundingClientRect(),
    b = $('pick');
  b.hidden = false;
  b.style.left = clamp(r.left, 8, innerWidth - 135) + 'px';
  b.style.top = Math.max(10, r.top - 46) + 'px';
  b.onclick = () => {
    b.hidden = true;
    clipText(t);
  };
};
document.addEventListener('pointerdown', (e) => {
  if (e.target !== $('pick')) $('pick').hidden = true;
});
function targetSite() {
  const i = state.evidenceHint;
  const suggested = [10, 5, 9, 3, 4, 1, 2, 7, 3, 2, 0][i];
  if (suggested != null && canVisit(suggested) && !held(suggested)) return suggested;
  return [4, 7, 0, 10, 3, 1, 5, 9, 2, 8, 6].find((n) => canVisit(n) && !held(n)) ?? -1;
}
function promptLine() {
  const s = state,
    i = s.evidenceHint;
  if (s.page !== s.at || act() !== 1)
    return s.at === 15 && !held(2) && s.page === 15
      ? '原契未取。回看誓辞，核对封路前留下的证物。'
      : questions[s.page];
  if (s.at === 14 && choice(15) === 1) return '约翰已在驿站。重写第十五封可返回庄园。';
  if (held(7) && confirmed(0) && confirmed(3) && held('autopsy') && !s.charge && held('register'))
    return '能让治安官追查集会吗？找霍夫曼核对指控范围。';
  if (s.seen.askRoster && !held('motive')) return '首行刮掉了谁？去质询伊芙琳，出示集会名册。';
  if (held(7) && !held('maid')) return siteQuestions[7];
  if (held('register') && held('motive') && !confirmed(3))
    return '谁想改掉旧誓？去动机笔录核对名册和誓词。';
  if (held('autopsy') && !confirmed(4) && s.at >= 10)
    return '持刀一栏该写什么？去笔录核对验尸书与刀的来历。';
  if (held('autopsy') && confirmed(4) && !held('register') && s.at >= 11)
    return '首行被谁抹去？在质询室向伊芙琳借阅集会名册。';
  if (held('maid') && !held('autopsy')) return '杯中残留能解释死因吗？请霍夫曼安排验尸。';
  if (s.at === 14 && s.charge && s.submitted.length === 2)
    return '巡警已就位。启程前最后检查木盒，或亲自领人撤离。';
  if (i >= 0 && s.lastAt === s.at) {
    if (i === 4 && confirmed(1))
      return held(10)
        ? '查过里昂的房间了。去玫瑰丛核对花下的信。'
        : '袖纹已核实。去里昂卧房查他的行程。';
    if (i === 7 && confirmed(0)) return '递酒一栏已签。去柴房查撤离的路。';
    if (i === 4 && s.submitted.includes(4)) return '纹样能认出人吗？在笔录里核对黑布和拓纸。';
    if (i === 7 && held('maid')) return '谁递了酒？将窗外与屋内的证言填进笔录。';
    if (i === 3 && s.seen['3-2']) return '撤离的路记下了。去查案笔录，核对还缺的证言。';
    return siteQuestions[i];
  }
  return questions[s.page];
}
function board() {
  let s = state,
    arr = available();
  $('total').textContent = arr.length + ' 件';
  $('board').innerHTML =
    '<div class="watch"><button id="moon"><i style="--m:' +
    s.moon +
    '"></i>' +
    lunar()[0] +
    '　' +
    (s.moon + 1) +
    '/8</button><div>墨染 ' +
    s.ink +
    ' · 暴露 ' +
    s.exposed +
    '</div></div>' +
    '<div class="tools"><button id="lexicon">词库 ' +
    s.words.length +
    '</button><button id="hearing">质询室</button><button id="post">鸽房 ' +
    s.replies.length +
    '</button><button id="files">证物簿</button></div>' +
    (tainted() && !s.calm ? '<p class="stray">回去吧。你已经把卷宗交了。</p>' : '') +
    (arr.length
      ? '<h3>最近归档</h3>' +
        arr
          .slice(0, 9)
          .map(
            (c, i) =>
              '<button class="slip" data-card="' +
              i +
              '"><small>' +
              esc(c.source) +
              '　' +
              (c.date || '') +
              '</small><b>' +
              esc(c.title) +
              '</b></button>',
          )
          .join('')
      : '<div class="invite">' +
        icon('pen') +
        '<b>给维尔</b><p>替伯母念信。<br>在页边落一笔，<br>看看伯父会怎么做。</p><small>点信中划线词可收词</small></div>');
  if (s.unread?.length) {
    $('board').insertAdjacentHTML(
      'afterbegin',
      '<button class="row" id="changed">墨迹未干 · 重看第 ' + (s.unread[0] + 1) + ' 封</button>',
    );
    $('changed').onclick = () => showPage(s.unread[0]);
  }
  $('moon').onclick = moonBook;
  $('post').onclick = dovecote;
  $('files').onclick = files;
  $('hearing').onclick = bureau;
  $('lexicon').onclick = lexicon;
  all('[data-card]').forEach((b) => (b.onclick = () => readCard(arr[b.dataset.card].id)));
}
$('sub').onclick = () =>
  state.ending
    ? finale()
    : popup(
        '维尔的疑问',
        lunar()[0],
        '<p class="quote">' + esc(promptLine()) + '</p><p>' + lunar()[3] + '</p>',
        act() === 1
          ? [
              ['打开地图', () => locations(), 'primary'],
              ['质询与交证', bureau],
              ['核对笔录', () => caseLedger()],
            ]
          : [
              ['合起', shut],
              ['查笔迹', notes],
              ['月历', moonBook],
            ],
      );
function files() {
  const arr = available();
  popup(
    '证物簿',
    'Archive',
    '<p>点开证物查原文。旧历史中失效的摘录已沉底。</p>' +
      arr
        .map(
          (c, i) =>
            '<button class="row" data-c="' +
            i +
            '">' +
            esc(c.title) +
            '　<small>' +
            esc(c.source) +
            '</small></button>',
        )
        .join('') +
      state.cards
        .filter((c) => c.retired)
        .map((c) => '<p><del>' + esc(c.text) + '</del> · 旧稿</p>')
        .join(''),
    [
      ['填笔录', () => caseLedger()],
      ['合上', shut],
    ],
  );
  all('[data-c]').forEach((b) => (b.onclick = () => readCard(arr[b.dataset.c].id)));
}
function readCard(id) {
  const c = proof(id);
  if (!c) return files();
  const extras = [];
  if (['4', 'cloth', 'stone'].includes(c.id) || c.text.includes('三道弯线')) {
    if (held(4) && held('cloth')) extras.push('黑布与界石的三道弯线相合。两家共用，无法据此认人。');
    else extras.push('拿黑布去湖岸界石比对。');
  }
  if (c.id === '10-1') extras.push('票边未剪。车票能证明购票，不能证明登车。');
  if (c.id === '10' && state.at >= 11) extras.push('第十二封后，折痕下的末行已经显出。');
  popup(
    esc(c.title),
    esc(c.source) + '　' + (c.date || ''),
    '<p class="quote">' + esc(c.text) + '</p>' + extras.map((t) => '<p>' + t + '</p>').join(''),
    [
      ['返回证物簿', files],
      ['质询', bureau, 'outline', act() !== 1 || !!state.ending],
      ['填笔录', () => caseLedger()],
      ['合上', shut],
    ],
  );
  rememberLayer('CARD', { id });
}
function toastIn(t) {
  $('feedback')?.remove();
  inside.insertAdjacentHTML(
    'afterbegin',
    '<p class="quote" role="status" id="feedback">' + esc(t) + '</p>',
  );
  inside.scrollTop = 0;
}
function lexicon(picked = []) {
  let words = state.words;
  popup(
    '词库 · 低声读',
    'Watch your words',
    '<p>点信中划线词、收证和追问可添词。选三个词试读，顺序无关。墨染 +10，见闻 +2。证据不受低语影响。</p><div class="chips">' +
      words
        .map(
          (w, i) =>
            '<button data-w="' +
            i +
            '" class="' +
            (picked.includes(w) ? 'chosen' : '') +
            '">' +
            esc(w) +
            '</button>',
        )
        .join('') +
      '</div><p class="minor">旧谱边注　草木、纹样、水下之地。同声读出，水面便会回答。</p>',
    [
      [
        '朗读 ' + picked.length + ' / 3',
        () => chant(picked),
        'primary',
        picked.length !== 3 || !!state.ending,
      ],
      ['笔录', () => caseLedger()],
      ['合上', shut],
    ],
  );
  all('[data-w]').forEach(
    (b) =>
      (b.onclick = () => {
        let w = words[b.dataset.w];
        lexicon(
          picked.includes(w)
            ? picked.filter((v) => v !== w)
            : picked.length < 3
              ? [...picked, w]
              : picked,
        );
      }),
  );
}
function chant(a) {
  safe(2, 0, () => {
    const match = (...ws) => ws.every((w) => a.includes(w));
    const t = match('洋地黄', '三重螺旋', '湖底')
      ? '水面裂开三圈。有人从里面托起一件袖口开线的黑袍。去问女仆，谁曾补它？'
      : match('湿脚印', '维尔的伯母', '湖底')
        ? '杯底有一笔向左的字。吸墨纸上留着砂。回看第九封。'
        : '书桌底下有人念回你的话，漏掉了人名。字能借，去比对第九封的称呼和信头。';
    const id = 'voice' + a.slice().sort().join('');
    addFact(id, '低语 · ' + a.join('、'), t, [], '异象 · 不作证');
    shut();
    fx('water');
    if (settle(0, 2)) return;
    changeInk(10, 0);
    if (!state.knock) readCard(id);
  });
}
