// Only Will remembers a discarded history. Each row records an observed excerpt,
// never a selectable proof. A countersigned deposition has a separate lifecycle.
const forks = {
  bell: {
    no: 'I',
    page: 4,
    read: 6,
    site: 1,
    who: '汤姆',
    name: '灯灭以前',
    date: '10.04',
    question: '灯还亮着，谁已经知道该噤声？',
    positions: ['入席', '守书房'],
    excerpts: [
      ['发电机是刚检修过的', '灯灭前她走到我身边，只说：“若停电，别应声。”', '汤姆说熄灯时他的座位是空的。'],
      ['他说伊芙琳一早便嘱咐他，若停电，别应声。', '只倒格雷管家一个', '窗沿有两道湖泥印。'],
    ],
    key: [1, 0],
    goal: '哪句话从晚宴传到了清晨？',
    miss: '谁离席、谁晕倒，都不能说明伊芙琳什么时候开口。找她说过的话。',
    discovery: '我记得她是灯灭前才走来的。可汤姆说，早上他就听过这句话。去看看四日清晨书房里记了什么。',
    find: '翻书房的手稿，找当天的差事簿',
    proof:
      '四日晨七时一刻，伊芙琳已叮嘱汤姆，若熄灯，别应声。差事簿八时已封页。晚八时十七分灯灭。谁动过发电机，簿上没写。',
    title: '汤姆 · 早班簿',
    reward: '可托灰灰把避险口令送给汤姆，另备一条撤离路。',
  },
  cup: {
    no: 'II',
    page: 11,
    read: 11,
    site: 7,
    who: '女仆',
    name: '门的两边',
    date: '10.17',
    question: '钢琴旁能看见什么？隔着门呢？',
    positions: ['钢琴旁', '门外'],
    excerpts: [
      ['漆盖映着窗子。', '谁添过酒，我没瞧见。', '亲眼看见玛丽将矮脚杯递给里昂。'],
      ['漆皮上有半枚湿指印。', '只听见落闩声。', '我守在门外。'],
    ],
    key: [2, 1],
    goal: '圈出递杯的目击，以及门外能听到的动作。',
    miss: '漆面能留下指印，却不会告诉你谁递过酒。找一个亲眼见到的动作和一个听到的动作。',
    discovery:
      '看见递酒的人没看见谁添酒。隔着门，我只记得闩落下的声音。谁能告诉我，门闩落下时，七号杯在哪儿？',
    find: '去药剂铺取七号杯检单',
    proof:
      '女仆在门内看见玛丽把七号矮脚杯递给里昂，见他喝完。里昂、玛丽先后离开。女仆落闩，封盒，次晨送检。她没见谁放了花末。',
    title: '女仆 · 门内重演',
    reward: '可签酒杯栏。女仆的重演和口供只算一个来源。',
  },
  lock: {
    no: 'III',
    page: 12,
    read: 12,
    site: 3,
    who: '弗雷德',
    name: '铁的回声',
    date: '10.27',
    question: '门里的铁响，是谁在回应？',
    positions: ['独探锁眼', '汤姆望风'],
    excerpts: [
      ['铁擦着石头往上滑。', '贴着锁眼听', '里面也有人跪了下来。'],
      ['汤姆咳了一声。', '对面窗帘动了一下。', '门内响了一声铁器。'],
    ],
    key: [0, 2],
    goal: '两回都听到什么？其中一回，能听出运动的方向。',
    miss: '咳声只出现过一回。找另一种两回都传到耳边的声音。',
    discovery: '即便没有汤姆的咳声，里面的铁也会动，而且是向上。若有人在另一面，能不能替我们抬闩？',
    find: '去柴房查看红绳捆住的木束',
    proof:
      '门内横闩向上提。弗雷德在柴房试过，用木束上的红绳穿过旧拉环，向下一拉，另一面的闩就起来了。还须有人从里面推门。',
    title: '弗雷德 · 红绳试闩',
    reward: '已备红绳。月圆选救人，可与弗雷德隔门接应。',
  },
};
const forkIds = Object.keys(forks);
const forkAt = (i) => forkIds.find((id) => forks[id].page === i);
const forkPosition = (id) => choice(forks[id].page + 1) ?? (id === 'bell' ? 0 : -1);
function recordHistory() {
  if (state.ending || state.at > 14) return;
  for (const [id, f] of Object.entries(forks)) {
    if (state.at < f.read) continue;
    const t = (state.threads[id] ??= { past: {}, pick: [-1, -1] });
    const pos = forkPosition(id);
    if (pos < 0 || t.past[pos]) continue;
    const lines = letterBody(f.read);
    // Copy the actual lines of the received letter, including other marginalia.
    t.past[pos] = lines.filter((l) => f.excerpts[pos].some((s) => l.includes(s)));
  }
}
function threadStatus(id) {
  const t = state.threads[id];
  return !t
    ? 'unseen'
    : t.stale
      ? 'stale'
      : held('v5-' + id)
        ? 'verified'
        : t.solved
          ? 'compared'
          : 'noticed';
}
const threadReady = (id) => ['compared', 'stale', 'verified'].includes(threadStatus(id));
const twoCopies = (id) => Object.keys(state.threads[id]?.past || {}).length === 2;
const canPursue = () => !state.ending && state.at <= 14 && choice(15) !== 1;
const haveRope = () => threadStatus('lock') === 'verified';
const watchReady = () => state.watchOrder === 'ready' && threadStatus('bell') === 'verified';
function forkHint(id) {
  const f = forks[id],
    s = threadStatus(id);
  if (s === 'verified') {
    if (state.at > 14 || state.ending) return f.title + ' · 在卷';
    if (id === 'bell' && state.watchOrder)
      return watchReady() ? '汤姆已回信。若你去焚骨，他会带人撤出。' : '灰灰在途。收下一封信或休息后查看。';
    return f.reward;
  }
  if (!canPursue()) return choice(15) === 1 ? '改写第十五封才能返回庄园。' : '湖岸已封。';
  if (s === 'noticed')
    return twoCopies(id)
      ? '对读两份第 ' + pad(f.read + 1) + ' 封，圈出不同。'
      : '回到第 ' +
          pad(f.page + 1) +
          ' 封，试一试' +
          (forkPosition(id) < 0 ? '两个位置。' : f.positions[1 - forkPosition(id)] + '。');
  if (held(f.site)) return (s === 'stale' ? '旧证失效，' : '') + '请' + f.who + '重演当晚的事。';
  return (canVisit(f.site) ? '' : '第 ' + pad(sites[f.site][2] + 1) + ' 封起，') + f.find + '。';
}
function priorityThread() {
  const eligible = forkIds.filter((id) => state.threads[id] && threadStatus(id) !== 'verified');
  return (
    eligible.find((id) => threadStatus(id) === 'stale') ||
    eligible.find((id) => threadReady(id) && held(forks[id].site)) ||
    eligible.find((id) => forks[id].read === state.page || forks[id].page === state.page) ||
    eligible.find((id) => id === state.focusThread) ||
    eligible[0]
  );
}
function invalidateThread(i) {
  const id = forkAt(i);
  if (!id) return;
  state.focusThread = id;
  const c = card('v5-' + id);
  if (!c) return;
  c.retired = true;
  state.threads[id].stale = true;
  if (id === 'bell') {
    state.watchOrder = '';
    state.post = state.post.filter((m) => !m.watch);
    state.replies = state.replies.filter((m) => !m.watch);
  }
}
function reviseFrom(id) {
  shut();
  showPage(forks[id].page);
  annotate();
}
function threadStage(id) {
  return {
    verified: '已核实',
    stale: '须复核',
    compared: held(forks[id].site) ? '可重演' : '待取证',
    noticed: twoCopies(id) ? '可对读' : '待改写',
  }[threadStatus(id)];
}
function openThread(id) {
  const f = forks[id],
    t = state.threads[id];
  if (!t || !f) return;
  if (state.screen !== 'DESK') desk();
  state.focusThread = id;
  const both = twoCopies(id),
    live = canPursue(),
    pos = forkPosition(id),
    status = threadStatus(id);
  const cols = [0, 1]
    .map((a) => {
      const current = pos === a;
      const content = t.past[a];
      const title =
        '<small>' +
        (current ? '现　稿' : content ? '旧　影' : '空　页') +
        '　/　' +
        f.positions[a] +
        '</small>';
      if (!content)
        return (
          '<section class="folio blank">' +
          title +
          '<div>这封信还没写过。<br>去第 ' +
          pad(f.page + 1) +
          ' 封落笔。</div></section>'
        );
      const marked = both;
      const lines = content
        .map((l) => {
          let h = esc(l);
          if (marked)
            f.excerpts[a].forEach((chunk, b) => {
              const selected = (t.solved ? f.key : t.pick)[a] === b;
              h = h.replace(
                chunk,
                '<button data-read="' +
                  a +
                  '-' +
                  b +
                  '" aria-pressed="' +
                  selected +
                  '" ' +
                  (t.solved || !live ? 'disabled' : '') +
                  '>' +
                  chunk +
                  '</button>',
              );
            });
          return '<p>' + h + '</p>';
        })
        .join('');
      return '<section class="folio ' + (current ? 'current' : 'prior') + '">' + title + lines + '</section>';
    })
    .join('');
  const actions = [];
  if (live && !both)
    actions.push([
      '改写第 ' + pad(f.page + 1) + ' 封 · ' + letters[f.page][1],
      () => reviseFrom(id),
      'primary',
    ]);
  if (both && !t.solved && live)
    actions.push(['把两句记在一起', () => compareHistory(id), 'primary compareNow', t.pick.includes(-1)]);
  if (live && t.solved && status !== 'verified') {
    if (held(f.site)) actions.push(['请' + f.who + '重演', () => takeDeposition(id), 'primary']);
    else if (canVisit(f.site))
      actions.push([
        '在地图上找' + sites[f.site][1],
        () => {
          state.selected = f.site;
          locations(true);
        },
        'primary',
      ]);
    else
      actions.push([
        state.page < state.at ? '翻到最新一封' : '读下一封',
        () => {
          shut();
          if (state.page < state.at) showPage(state.at);
          else go(state.at + 1);
        },
      ]);
  }
  if (live && status === 'verified') {
    if (id === 'bell')
      actions.push([
        state.watchOrder ? '查看鸽房' : '寄出避险口令',
        state.watchOrder ? dovecote : sendWarning,
        'primary',
      ]);
    if (id === 'cup') actions.push(['核对酒杯笔录', () => caseLedger(0), 'primary']);
    if (id === 'lock' && state.at === 14) actions.push(['核对撤离安排', begin, 'primary']);
  }
  if (live && both) actions.push(['换一段过去', () => reviseFrom(id)]);
  actions.push(['回到信桌', shut]);
  const feedback = t.solved
    ? '<p class="revelation">' +
      f.discovery +
      '</p>' +
      (status === 'verified' ? '<p class="verified">印证　' + f.proof + '</p>' : '')
    : both
      ? '<p id="pairTip" role="status">' + (t.miss ? f.miss : f.goal) + ' 每页各选一处。</p>'
      : '<p>只有我记得旧稿。若伯父换个位置，会写下什么？</p>';
  popup(
    f.name,
    'PRIVATE　/　' + f.no + '　 ·　 ' + f.date + '　 ·　 第 ' + pad(f.read + 1) + ' 封',
    '<div class="dipHead">' +
      threadPrint(id) +
      '<b>' +
      f.question +
      '</b></div>' +
      '<div class="diptych">' +
      cols +
      '</div>' +
      feedback +
      (t.solved || !live ? '<p class="follow">' + forkHint(id) + '</p>' : '') +
      (status === 'verified' && id === 'bell' && state.watchOrder
        ? '<p>灰灰 · ' + (watchReady() ? '汤姆已回信，熄灯时带人先走。' : '在途，收信或休息后查看。') + '</p>'
        : ''),
    actions,
  );
  modal.className = 'dip';
  all('[data-read]').forEach(
    (b) =>
      (b.onclick = () => {
        const [a, k] = b.dataset.read.split('-').map(Number);
        t.pick[a] = t.pick[a] === k ? -1 : k;
        t.miss = false;
        all('[data-read^="' + a + '-"]').forEach((n) =>
          n.setAttribute('aria-pressed', n === b && t.pick[a] === k ? 'true' : 'false'),
        );
        inside.querySelector('.compareNow').disabled = t.pick.includes(-1);
        $('pairTip').textContent = t.pick.includes(-1) ? f.goal : '两处墨迹已经圈好。它们能相互印证吗？';
        fx('paper');
        save();
      }),
  );
  rememberLayer('THREAD', { id });
}
function compareHistory(id) {
  const t = state.threads[id],
    f = forks[id];
  if (!canPursue() || !twoCopies(id) || t.solved) return;
  if (!f.key.every((k, n) => t.pick[n] === k)) {
    t.miss = true;
    save();
    $('pairTip').textContent = f.miss + '　换一句再试，不耗墨。';
    $('pairTip').scrollIntoView({ block: 'nearest' });
    return;
  }
  t.solved = true;
  collect(f.who);
  fx('paper');
  hud();
  openThread(id);
  inside.querySelector('.revelation').scrollIntoView({ block: 'nearest' });
}
function attestThread(id) {
  const t = state.threads[id],
    f = forks[id];
  if (!canPursue() || !t?.solved || !held(f.site)) return;
  const key = 'v5-' + id;
  const old = state.cards.find((c) => c.id === key);
  if (old) state.cards.splice(state.cards.indexOf(old), 1);
  addFact(
    key,
    f.title,
    f.proof,
    id === 'cup' ? ['女仆', '玛丽夫人', '递酒'] : [f.who],
    '当面复核 · ' + f.who,
  );
  t.stale = false;
  refreshQuotes();
  renderText();
  reconcileCharge();
  fx('paper');
  hud();
  openThread(id);
  inside.scrollTop = inside.scrollHeight;
}
function sendWarning() {
  if (!canPursue() || state.watchOrder || threadStatus('bell') !== 'verified') return;
  const busy = state.post.some((m) => m.bird === '灰灰') || (choice(14) === 0 && state.at >= 13);
  popup(
    '把警告送回去',
    'Grey · 汤姆亲收',
    '<p class="quote">汤姆，若再熄灯，别答应叫你名字的人。带被绑的人走近路，从立石圈撤出去。请回信。</p><p>灰灰走一个来回。再收一封家书，或在家休息。收到回音后，你可直奔石室，把救人托给汤姆。</p>' +
      (busy ? '<p>灰灰正在送信。先等它回来，或改动第十四封的安排。</p>' : ''),
    [
      [
        '交给灰灰',
        () => {
          state.watchOrder = 'sent';
          state.post.push({
            bird: '灰灰',
            due: state.time + 1,
            q: '熄灯口令',
            watch: true,
            text: '叫过两遍我的名字了。我没应。人交给我，您去石室。——汤姆',
          });
          fx('pigeon');
          hud();
          openThread('bell');
        },
        'primary',
        busy,
      ],
      ['返回', () => openThread('bell')],
    ],
  );
}

// After Will has identified the foreign hand, dubious marginalia retain a visible attribution.
function knowsWetInk() {
  return Object.values(state.samples).some((s) => s.name === '湖底');
}
function ghostMemo() {
  if (!tainted() || state.calm || state.at < 8 || state.ending) return '';
  const voice =
    state.at < 11
      ? '别问汤姆。他整晚都在睡。'
      : state.at === 11
        ? '你亲眼看见她下药了。'
        : '门自己会开。叫他们留在里面。';
  return (
    '<button id="wetMemo" class="stray"><small>' +
    (knowsWetInk() ? '湖底的笔迹 · 不可作证' : '页边有一行湿字 · 查笔迹') +
    '</small>' +
    voice +
    '</button>'
  );
}
function traceMemo() {
  shut();
  showPage(8);
  inspectLine(letterBody(8).findIndex((t) => t.includes('维尔的伯母')));
}
