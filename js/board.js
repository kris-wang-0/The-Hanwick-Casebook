const siteQuestions = [
  '这封信写给谁？去里昂卧房核对回信。',
  '半枚私印的另一半在哪？查立石圈空棺。',
  '两枚印怎么合？问黑鸦会客厅的劳伦。',
  '从柴房怎么出去？举灯看门缝。',
  '谁能认出袖边？拿拓纸质询治安官。',
  '拓片只有后半句。去书房找缺页。',
  '旧案间隔是否固定？去禁地侧门找誓辞。',
  '谁看见里昂喝完？拿七号杯检单问送酒女仆。',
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
const voiceId = (words) => 'voice' + words.slice().sort().join('');
const sleeveVoice = voiceId(['洋地黄', '三重螺旋', '湖底']);
const personalNote = (c) =>
  c.private || c.id.startsWith('voice') || ['waterThread', 'bell', 'knock'].includes(c.id);
const available = () => state.cards.filter((c) => !c.retired && !personalNote(c)).concat(extraFacts());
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
  const focused = priorityThread();
  if (focused && threadReady(focused) && !held(forks[focused].site) && canVisit(forks[focused].site))
    return forks[focused].site;
  const i = state.evidenceHint;
  const suggested = [10, 5, 9, 3, 4, 1, 2, 7, 3, 2, 0][i];
  if (suggested != null && canVisit(suggested) && !held(suggested)) return suggested;
  return [4, 7, 0, 10, 3, 1, 5, 9, 2, 8, 6].find((n) => canVisit(n) && !held(n)) ?? -1;
}
function promptLine() {
  const s = state,
    i = s.evidenceHint;
  if (s.pendingCharge) return chargeNotice();
  if (s.at === 14 && s.page === 14)
    return choice(15) === 1
      ? '约翰已在驿站。重写第十五封可返回庄园。'
      : '赴约前，查一遍撤离安排、笔录和仍缺的物件。';
  const focused = currentFocus();
  if (focused) return forks[focused].name + '　·　' + forkHint(focused);
  if (s.at === 0 && s.edits.length) return '那行新字还没干。翻到下一封，看看伯父记得哪一版。';
  if (s.page !== s.at || act() !== 1)
    return s.at === 15 && !held(2) && s.page === 15
      ? '原契未取。回看誓辞，核对封路前留下的证物。'
      : questions[s.page];
  if (held(7) && confirmed(0) && confirmed(3) && held('autopsy') && !s.charge && held('register'))
    return '能让治安官追查集会吗？找霍夫曼核对指控范围。';
  if (s.seen.askRoster && !held('motive')) return '首行刮掉了谁？去质询伊芙琳，出示集会名册。';
  if (held(7) && !held('maid') && !held('v5-cup')) return siteQuestions[7];
  if (held('register') && held('motive') && !confirmed(3)) return '谁想改掉旧誓？去动机笔录核对名册和誓词。';
  if (held('autopsy') && !confirmed(4) && s.at >= 10) return '持刀一栏该写什么？去笔录核对验尸书与刀的来历。';
  if (held('autopsy') && confirmed(4) && !held('register') && s.at >= 11)
    return '首行被谁抹去？在质询室向伊芙琳借阅集会名册。';
  if ((held('maid') || held('v5-cup')) && !held('autopsy')) return '杯中残留能解释死因吗？请霍夫曼安排验尸。';
  if (s.at === 14 && s.charge && s.submitted.length === 2)
    return '巡警已就位。启程前最后检查木盒，或亲自领人撤离。';
  if (i >= 0 && s.lastAt === s.at) {
    if (i === 4 && confirmed(1))
      return held(10) ? '查过里昂的房间了。去玫瑰丛核对花下的信。' : '袖纹已核实。去里昂卧房查他的行程。';
    if (i === 7 && confirmed(0)) return '递酒一栏已签。去柴房查撤离的路。';
    if (i === 4 && s.submitted.includes(4)) return '纹样能认出人吗？在笔录里核对黑布和拓纸。';
    if (i === 7 && held('maid')) return '谁递了酒？将窗外与屋内的证言填进笔录。';
    if (i === 3 && s.seen['3-2']) return '撤离的路记下了。去查案笔录，核对还缺的证言。';
    return siteQuestions[i];
  }
  return questions[s.page];
}
function board() {
  const s = state,
    arr = available(),
    focus = priorityThread(),
    active = forkIds.filter((id) => s.threads[id]);
  $('total').textContent = active.length
    ? active.filter((id) => threadStatus(id) === 'verified').length + ' / ' + active.length + ' 核实'
    : 'Will Scott';
  const intro = s.at === 0 && !s.edits.length;
  const featured = focus || active.at(-1);
  const invitation = intro
    ? '伯母叫我念慢一点。她说，最后那一句，伯父从来没写过。'
    : s.at < 4
      ? s.edits.length
        ? '我刚写下的字，已经在伯父的信里干透了。'
        : '羽毛笔搁在桌上，笔尖朝着我。一点墨也没有。'
      : s.at === 4
        ? '回帖压在手套下面。伯父打算赴宴，还是留在书房？'
        : '先听伯父说完。下一封里，他会再提到那场停电。';
  const lead = featured
    ? ''
    : '<button id="prelude" class="plateLink">' +
      threadPrint('bell') +
      '<b>' +
      (intro ? '墨还没有干' : s.at < 4 ? '纸背的字' : '四日的请柬') +
      '</b><span>' +
      invitation +
      '</span><em>' +
      (s.at < 5 ? '在信上落笔' : '读第七封') +
      '　→</em></button>';
  $('board').innerHTML =
    (s.pendingCharge ? '<button id="receipt" class="row">' + chargeNotice() + '</button>' : '') +
    (s.at >= 9
      ? '<div class="tools"><button id="hearing">质询室</button><button id="files">证物簿 ' +
        arr.length +
        '</button></div>'
      : '') +
    lead +
    active
      .sort((a, b) => Number(b === featured) - Number(a === featured))
      .map((id) => {
        const f = forks[id];
        return (
          '<button class="plateLink ' +
          (id === featured ? '' : 'spine') +
          '" data-thread="' +
          id +
          '">' +
          (id === featured ? threadPrint(id) : '') +
          '<b>' +
          f.no +
          '　' +
          f.name +
          '<em>' +
          threadStage(id) +
          '</em></b>' +
          (id === featured
            ? '<span>' +
              (s.ending
                ? '翻阅私记'
                : threadStatus(id) === 'noticed' && !twoCopies(id)
                  ? f.question
                  : forkHint(id)) +
              '</span>'
            : '') +
          '</button>'
        );
      })
      .join('') +
    (s.unread?.length
      ? '<button class="row" id="changed">新墨 · 重读第 ' + pad(s.unread[0] + 1) + ' 封</button>'
      : '') +
    ghostMemo() +
    (s.at >= 9 && arr.length
      ? '<h3>最近归档</h3>' +
        arr
          .slice(0, 3)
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
      : '');
  $('board').scrollTop = 0;
  $('wetMemo')?.addEventListener('click', traceMemo);
  const link = $('letter').querySelector('.lookback');
  if (link && s.threads[link.dataset.fork])
    link.innerHTML = icon('book') + forks[link.dataset.fork].name + ' · ' + threadStage(link.dataset.fork);
  $('prelude')?.addEventListener('click', () =>
    s.ending ? finale() : s.at === 5 ? go(6) : s.at === 4 ? reviseFrom('bell') : annotate(),
  );
  $('changed')?.addEventListener('click', () => showPage(s.unread[0]));
  $('receipt')?.addEventListener('click', () =>
    chargeReady() && canPursue() ? question('sheriff') : caseLedger(confirmed(0) ? 3 : 0),
  );
  $('files')?.addEventListener('click', files);
  $('hearing')?.addEventListener('click', bureau);
  all('[data-thread]').forEach((b) => (b.onclick = () => openThread(b.dataset.thread)));
  all('[data-card]').forEach((b) => (b.onclick = () => readCard(arr[b.dataset.card].id)));
  $('moon').innerHTML =
    '<i style="--m:' +
    s.moon +
    '"></i>' +
    lunar()[0] +
    '　墨染 ' +
    s.ink +
    (s.replies.length ? '　信 ' + s.replies.length : '');
  $('moon').onclick = moonBook;
  $('moon').setAttribute('aria-label', $('moon').textContent + ' · 查看月历');
}
function toolkit() {
  popup(
    '读信工具',
    'The writing desk',
    '<p>按住一段字可以辨认笔迹。点信中虚线收词，划选可摘句。旧稿留在墨迹簿，不能拿去作证。</p>' +
      '<p class="minor">墨染 ' +
      state.ink +
      '　暴露 ' +
      state.exposed +
      '　见闻 ' +
      state.sight +
      '</p>',
    [
      ['墨迹簿 · 辨字与旧稿', notes],
      ['鸽房 · ' + state.post.length + ' 在途，' + state.replies.length + ' 回音', dovecote],
      ['词库 · ' + state.words.length + ' 条', () => lexicon()],
      ['证物簿', files],
      ['湖上月历', moonBook],
      ['玩法与数值', guide],
    ],
  );
}
$('notes').onclick = toolkit;
function currentFocus() {
  const s = state;
  if (!canPursue() || (s.at === 14 && s.page === 14)) return;
  const id = forkIds.find((k) => s.threads[k] && [forks[k].page, forks[k].read].includes(s.page));
  if (id && (threadStatus(id) !== 'verified' || s.page !== s.at)) return id;
  return s.page === s.at && [6, 7, 10, 11, 12, 13, 14].includes(s.at) ? priorityThread() : undefined;
}
$('sub').onclick = () =>
  state.ending
    ? finale()
    : state.pendingCharge
      ? $('receipt').click()
      : state.at === 14 && state.page === 14
        ? begin()
        : currentFocus()
          ? openThread(currentFocus())
          : state.at === 0 && !state.edits.length
            ? annotate()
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
  const personal = state.cards.filter((c) => personalNote(c) && !c.retired);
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
      (personal.length ? '<h3>私记 · 不可出示</h3>' : '') +
      personal
        .map((c, i) => '<button class="row" data-private="' + i + '">' + esc(c.title) + '</button>')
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
  all('[data-private]').forEach((b) => (b.onclick = () => readCard(personal[b.dataset.private].id)));
  all('[data-c]').forEach((b) => (b.onclick = () => readCard(arr[b.dataset.c].id)));
}
function readCard(id) {
  const c = proof(id) || card(id);
  if (!c) return files();
  if (personalNote(c)) {
    let hint = '私记留在卷外，不能出示或签入笔录。';
    if (c.id === 'waterThread' || c.id === sleeveVoice) {
      if (held('mender')) hint = '女仆已辨认过袖边，口供另存于证物簿。';
      else if (state.rolls.waterThread?.pass || c.id === sleeveVoice)
        hint += ' 第十二封起，可问送酒女仆是否认得这种针法。';
      else hint += ' 界石的拓纹仍可与黑布比对。';
    }
    popup(
      esc(c.title),
      '私记 · ' + esc(c.source),
      (c.id === 'waterThread' && state.rolls.waterThread?.pass ? stitchPrint() : '') +
        '<p class="quote">' +
        esc(c.text) +
        '</p><p>' +
        hint +
        '</p>',
      [...fieldActions(c.id), ['返回证物簿', files], ['合上', shut]],
    );
    return rememberLayer('CARD', { id });
  }
  const extras = [];
  const detail = fieldNote(c.id);
  if (detail) extras.push(detail);
  if (['4', 'cloth', 'stone'].includes(c.id) || c.text.includes('三道弯线')) {
    if (held('mender') && held('cloth')) extras.push('女仆认得黑布上的袖纹。可以将她的证词与黑布合记。');
    else if (held(4) && held('cloth')) extras.push('黑布与界石的三道弯线相合。两家共用，无法据此认人。');
    else extras.push('拿黑布去湖岸界石比对。');
  }
  if (c.id === '10-1') extras.push('票边未剪。车票能证明购票，不能证明登车。');
  if (c.id === '10' && state.at >= 11) extras.push('第十二封后，折痕下的末行已经显出。');
  popup(
    esc(c.title),
    esc(c.source) + '　' + (c.date || ''),
    '<p class="quote">' + esc(c.text) + '</p>' + extras.map((t) => '<p>' + t + '</p>').join(''),
    [
      ...fieldActions(c.id),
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
  inside.insertAdjacentHTML('afterbegin', '<p class="quote" role="status" id="feedback">' + esc(t) + '</p>');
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
          picked.includes(w) ? picked.filter((v) => v !== w) : picked.length < 3 ? [...picked, w] : picked,
        );
      }),
  );
}
function chant(a) {
  safe(2, 0, () => {
    const match = (...ws) => ws.every((w) => a.includes(w));
    const t = match('洋地黄', '三重螺旋', '湖底')
      ? '水面裂开三圈。有人从里面托起一件袖口开线的黑袍。'
      : match('湿脚印', '维尔的伯母', '湖底')
        ? '杯底有一笔向左的字。吸墨纸上留着砂。回看第九封。'
        : '书桌底下有人念回你的话，漏掉了人名。字能借，去比对第九封的称呼和信头。';
    const id = voiceId(a);
    addFact(id, '低语 · ' + a.join('、'), t, [], '异象 · 不作证');
    shut();
    fx('water');
    if (settle(0, 2)) return;
    changeInk(10, 0, id);
    if (!state.knock) readCard(id);
  });
}
