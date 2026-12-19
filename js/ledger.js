// The source list on each line is a whitelist: repetitions and visions do not add a witness.
const witnesses = {
  maid: [
    '送酒女仆',
    '那一晚？您得告诉我，是哪一晚。',
    '她把杯盒转过来，指尖停在七字上。',
    '四日高脚杯破了。十七日，我端七号矮脚杯进去，玛丽夫人递给里昂。我看他喝完，才替他开侧门。杯子我收了，次晨送检。',
    '里昂先走。我给夫人披袍，右袖上的青线是我补的。她跟了出去，我落了闩。门外的事，我看不见。',
    ['7', '4', 'cloth', 'window', 'sealNote', '10', 'writ', 'v5-cup'],
  ],
  drug: [
    '药剂师',
    '送来的只是一只杯子。',
    '他用放大镜检查蜡封，没去碰酒。',
    '七号杯底的叶毛属洋地黄。检单只管这只杯，不管一个人的死因。',
    '柜台收件簿上，女仆在十八日早晨签了名。她没带高脚杯。',
    ['7', '7-1', '7-2', '4', '4-1', 'm5', 'maid', 'flower'],
  ],
  arthur: [
    '亚瑟',
    '报失之后，我再没见过那把刀，直到……',
    '他把拇指按在首行的刮痕上，又挪开了。',
    '十月三日，我亲自去报的失。半个月里谁碰过刀，我不知道。',
    '刀匣有两格。母亲说第二柄从没出过门。去看林恩那一柄的花瓣。',
    ['register', 'report', 'knife', 'mirror', 'm10', '3', '3-2', 'v5-lock'],
  ],
  eve: [
    '伊芙琳',
    '我去老地方等到天亮。他没来。',
    '她写到两家并列的地方，留下一段长长的空白。',
    '十七日午后，我看见母亲刮去黑鸦印，叫我把“两姓同受”改成“独佑汉森”。她问我，劳伦还有别的儿子吗？',
    '我只看见母亲递了矮脚杯。别叫我作证说他喝完了。隔着窗，我看不到。',
    ['register', '0', '10', '10-1', 'window', 'm17', 'v5-bell'],
  ],
  mary: [
    '玛丽夫人',
    '酒是我亲手斟的。别的事，我想不起来了。',
    '“斟”比两边淡，底下还有半个“递”字。',
    '我只说我递过酒。谁添的，你应当问送托盘的人。',
    '一张名册能换来多少年好日子，你问问格雷。',
    ['window', 'maid', '7', 'register', 'm11', 'v5-cup'],
  ],
  fred: [
    '弗雷德',
    '我替汉森家管门，只管门。',
    '他把字条翻过来，空白面向着门口。',
    '空棺上的字，要和书房残页并排读。',
    '我没说过三年以后就会好。沉钟若响，不要把黑石留给水。',
    ['1', '2', '5', '8', '3', 'm6', 'm2', 'v5-lock'],
  ],
  sheriff: [
    '霍夫曼',
    '拿证物来。你要我先保人，还是断案？',
    '他把“在场”和“持刀”分作两栏。',
    '我把断口描在拓纸旁。两家长袍都绣这三道弯线。',
    '检单只能说杯底有什么。验尸官的名字值得等。',
    ['4', '7', 'cloth', 'report', 'register', 'autopsy', 'm9', 'knife', 'v5-cup', 'v5-bell', 'v5-lock'],
  ],
};
const trustOf = (id) =>
  clamp(
    (state.trust[id] ?? 30) +
      (id === 'maid'
        ? 20 * Number(choice(10) === 1) + 20 * Number(choice(12) === 1)
        : id === 'arthur' && choice(11) === 1
          ? -15
          : 0),
  );
// An accepted accusation and a patrol request are independent acts.
// A rewrite can revoke a receipt, but never put a signature back on its own.
function chargeReady() {
  return confirmed(0) && confirmed(3) && held(7) && held('autopsy') && held('register');
}
function chargeNotice() {
  const s = state;
  if (s.charge) return '集会指控已受理。持刀人仍须另查。';
  if (!s.pendingCharge) return '';
  if (s.at > 14 || s.ending) return '集会指控搁置。旧回执失效，未重新递交。';
  if (choice(15) === 1) return '集会指控搁置。回庄园才能补证。';
  if (!confirmed(0)) return '集会指控待补证。请向女仆核实十七日晚的递酒人，重签酒杯栏。';
  if (!confirmed(3)) return '集会指控待补证。拿名册找伊芙琳核对誓词，重签动机栏。';
  if (!held(7)) return '集会指控待补证。去药剂铺取检单。';
  if (!held('autopsy')) return '集会指控待补证。请霍夫曼复验。';
  if (!held('register')) return '集会指控待补证。请伊芙琳出示原册。';
  return '依据已补齐。找霍夫曼重新签署指控，旧回执不再生效。';
}
function reconcileCharge() {
  const s = state;
  records.forEach((_, i) => {
    const signed = s.signed[i],
      draft = s.drafts[i];
    if (signed && !recordValid(i, signed)) signed.withdrawn = true;
    if (!draft) return;
    draft.proofs = draft.proofs.filter((id) => {
      if (!proof(id)) return false;
      // A marginalia ID is a position, so remember which text was selected.
      if (draft.versions?.[id] != null && draft.versions[id] !== showKeyFor(id)) return false;
      return liveSource(sourceKey(id));
    });
  });
  if (!s.charge || chargeReady()) return false;
  s.charge = false;
  s.pendingCharge = true;
  const receipt = card('charge');
  if (receipt) {
    receipt.id = 'withdrawn-' + s.cards.length;
    receipt.retired = true;
    receipt.text = '霍夫曼划去回执号。' + receipt.text;
  }
  return true;
}
function showKeyFor(id) {
  return /^m\d+$/.test(id) ? id + '-' + choice(Number(id.slice(1)) + 1) : id;
}
function bureau() {
  const s = state;
  if (s.ending || s.at < 9 || s.at > 14 || choice(15) === 1)
    return popup(
      '质询室',
      'Statements',
      '<p>' +
        (s.at < 9 ? '第十封送到后，可在这里依据伯父的走访记录质询证人。' : '此时不能再取新证。') +
        '</p>',
      [
        ['查阅已获证物', files],
        ['关闭', shut],
      ],
    );
  popup(
    '质询室',
    'Statements · ' + letters[s.at][0],
    '<p>维尔把伯父的访谈重新铺开。追问、观察，再出示证物。信任达到 70 可深问。</p>' +
      (s.pendingCharge ? '<p class="quote">' + chargeNotice() + '</p>' : ''),
    [
      ...Object.entries(witnesses)
        .filter(([k]) => s.at >= ({ drug: 11, maid: 11, eve: 11, arthur: 10 }[k] || 9))
        .map(([k, w]) => [w[0] + '　信任 ' + trustOf(k), () => question(k)]),
      ...(threadReady('bell') ? [['找汤姆核对停电的口信', () => openThread('bell')]] : []),
      ...(s.at >= 11 ? [['查阅集会名册 · 伊芙琳', roster]] : []),
      ['回到笔录', () => caseLedger()],
      ['合上', shut],
    ],
  );
  rememberLayer('INQUIRY');
}
function roster() {
  let detail =
    state.sight + (choice(1) === 1 ? 5 : 0) >= 45 && lunar()[1]
      ? '斜光下，L.G. 后还有十月十七日的压印。'
      : '刮痕下还压着两个字母，挤得很紧。';
  if (!held('register')) {
    addFact(
      'register',
      '集会名册',
      '旧册两家并列。今年黑鸦印被刮，首行有玛丽私印，一道斜杠。还余十二行。' + detail,
      ['玛丽夫人', '改誓词', '集会名册'],
      '原册',
    );
    state.seen.askRoster = true;
    hud();
    save();
  }
  popup('集会名册', 'Roster', '<p>' + card('register').text + '</p><p>首行刮掉了谁？谁改过誓词？</p>', [
    ['问伊芙琳', () => question('eve')],
    ['问亚瑟', () => question('arthur')],
    ['收好', shut],
  ]);
}
// Sort by the witness's surroundings, without marking which pieces will be accepted.
const interviewContext = {
  maid: ['feast', 'relay', 'm5', 'm11', 'flower'],
  drug: ['feast', 'relay', 'analysis', 'v5-cup', 'window'],
  arthur: ['cloth', 'motive', 'autopsy'],
  eve: ['flower', 'feast', 'relay', 'maid'],
  mary: ['motive', 'report', 'flower', 'cloth'],
  fred: ['cloth', 'stone', 'register', 'm12'],
  sheriff: ['window', 'maid', 'analysis', 'stone', 'motive'],
};
// A striking memory can suggest a question. Only the answer enters the case.
function canAskSeam() {
  return (
    held('cloth') &&
    !held('mender') &&
    (state.rolls.waterThread?.pass ||
      held(sleeveVoice) ||
      held('4-3') ||
      choice(10) === 1 ||
      trustOf('maid') >= 70)
  );
}
function askSeam() {
  if (!canAskSeam()) return;
  const detail = state.rolls.waterThread?.pass ? '两短一长？把断口给我看看。' : '这半截青线，我认得。';
  const line =
    detail + '两家的集会袍都经我的手。袖边这三道弯线，照的是同一张纸样。要我认是哪一件，我可认不出。';
  addFact('mender', '女仆 · 袖边纸样', line, ['两家', '共用袖纹'], '女仆');
  question('maid', line);
}
function canCheckBox() {
  return held(7) && (held('7-2') || held('7-3')) && !held('sealNote');
}
function checkBox() {
  if (!canCheckBox()) return;
  const line =
    '收件簿上有她的签名。十八日清晨，庄园女仆交来七号杯盒，蜡封完好。盒中一只矮脚杯，检单上也是这个号。我没去过那间客厅。';
  addFact('sealNote', '七号杯 · 收件簿核签', line, ['七号杯', '女仆'], '药剂师');
  question('drug', line);
}
function question(id, say = '') {
  const s = state,
    w = witnesses[id],
    h = (s.hearings[id] ??= { shown: [] });
  const high = trustOf(id) >= 70,
    t = !!h.trap && !h.broken;
  const intro = t
    ? '这是汉森家的账本，和格雷没关系。'
    : h.asked && !['arthur', 'eve', 'sheriff', 'mary', 'drug'].includes(id)
      ? w[3]
      : w[1];
  let actions = [
    [
      '追问 · 不耗费',
      () => {
        if (!h.asked) {
          h.asked = true;
          s.trust[id] = clamp((s.trust[id] ?? 30) + 10);
        }
        if (id === 'maid')
          addFact('maid', '女仆口供', w[3], ['玛丽夫人', '递酒', '喝完', '里昂', '七号杯'], '女仆');
        if (id === 'drug' && held(7)) addFact('analysis', '药剂师说明', w[3], ['洋地黄'], '药剂师');
        if (id === 'arthur' && h.broken) addFact('arthur', '报失人签字', w[3], ['亚瑟', '报失'], '亚瑟');
        question(
          id,
          id === 'sheriff' && !held(4)
            ? '我得先看看湖岸界石的拓纹。'
            : id === 'mary' && !held('mary')
              ? '我说了，酒是我斟的。请把当晚在场者的话拿来。'
              : id === 'arthur' && !h.broken
                ? t
                  ? intro
                  : '那把刀……报失之后，我没再见过。'
                : id === 'eve' && !held('motive')
                  ? '我替母亲抄过一页纸。给我看过原册才能说。'
                  : w[3],
        );
      },
    ],
    [
      '观察 · 看动作与笔迹',
      () => {
        h.observed = true;
        question(id, w[2]);
      },
    ],
    [
      '深问 · ' + (high ? '锁已开' : '信任需 70'),
      () => {
        addFact('deep' + id, w[0] + ' · 补述', w[4], [], w[0]);
        question(id, w[4]);
      },
      'outline',
      !high,
    ],
  ];
  const thread = { eve: 'bell', maid: 'cup', arthur: 'lock', fred: 'lock' }[id];
  if (thread && threadReady(thread)) {
    const lead = { bell: '停电前的口信', cup: '十七日晚的酒杯', lock: '侧门的动静' }[thread];
    actions.unshift(['对照两稿 · ' + lead, () => openThread(thread)]);
  }
  if (id === 'sheriff') {
    if (!s.charge && chargeReady())
      actions.unshift([
        (s.pendingCharge ? '重新签署指控' : '签署指控') + ' · 组织集会，不指控持刀',
        () => {
          if (s.charge || !chargeReady()) return question(id, chargeNotice());
          s.charge = true;
          s.pendingCharge = false;
          addFact(
            'charge',
            '指控回执',
            '附签字复验书、名册、检单及在场人笔录。调查玛丽主持集会一事，杀人案另立。',
            [],
            '霍夫曼',
          );
          question(id, '我会申请搜查庄园。持刀人那一栏不能拿动机填。');
        },
      ]);
    for (const i of [4, 7])
      if (held(i) && !s.submitted.includes(i)) actions.push(['移交' + sites[i][5], () => fileClue(i)]);
    if (!held('autopsy'))
      actions.push([
        '请验尸官复验',
        () => {
          if (!held(7) && choice(7) !== 0 && choice(10) !== 0)
            return question(id, '请拿来药剂铺的检单。若现场封过袋或留有我的收条，也可以先开函。');
          addFact(
            'autopsy',
            '验尸官签署的复验书',
            '胸前有创，衣上血量与创口不称。甲下青泥，靴面净。不能排除死后刺入。未能据现有检材确定致死毒量或持刀者。',
            ['验尸', '不详', '持刀', '死因待定'],
            '验尸官',
          );
          question(id, card('autopsy').text);
        },
      ]);
  }
  if (id === 'maid' && canAskSeam()) actions.push(['追问 · 袖边的针脚', askSeam]);
  if (id === 'drug' && canCheckBox()) actions.push(['追问 · 核对杯盒', checkBox]);
  if (id === 'arthur' && held('register') && !s.promise && h.shown.includes('register'))
    actions.push([
      '请他在柴房接应',
      () => {
        s.promise = true;
        question(id, '我会在柴房替你撑门。到时领他们往这边走。');
      },
    ]);
  const papers = available().filter((c) => !c.id.startsWith('file') && !c.id.startsWith('deep'));
  const context = new Set([...interviewContext[id], ...w[5]]);
  const related = [],
    other = [];
  for (const c of papers) (context.has(sourceKey(c.id)) ? related : other).push(c);
  const pool = related.concat(other);
  const renderCard = (c, i) =>
    '<button draggable="true" data-show="' +
    i +
    '" class="row" title="' +
    esc(c.text) +
    '">' +
    (h.shown.includes(showKeyFor(sourceKey(c.id))) ? '已示 · ' : '') +
    esc(c.title) +
    '</button>';
  popup(
    w[0],
    '信任 ' + trustOf(id) + ' / 100 · 证物可拖到口供上',
    (id === 'sheriff' && chargeNotice() ? '<p class="quote">' + chargeNotice() + '</p>' : '') +
      '<div class="interview"><div class="pool">' +
      related.map(renderCard).join('') +
      (other.length
        ? '<details' +
          (related.length ? '' : ' open') +
          '><summary class="row">其他材料 · ' +
          other.length +
          ' 件</summary>' +
          other.map((c, i) => renderCard(c, related.length + i)).join('') +
          '</details>'
        : '') +
      '</div><div id="mouth">' +
      (id === 'maid' || id === 'drug'
        ? ''
        : portrait({ arthur: 4, mary: 3, eve: 5, fred: 8, sheriff: 9 }[id])) +
      '<p>' +
      esc(say || intro).replace('亲手斟', '亲手<span class="faint">斟</span>') +
      '</p><small>点左栏出示。相合 +20，错证 −10，戳穿 −5。同一来源只计一次。</small></div></div>',
    [...actions, ['换人质询', bureau], ['合上记录', shut]],
  );
  modal.className = 'wide';
  rememberLayer('WITNESS', { id, line: say });
  function present(c) {
    const e = sourceKey(c.id),
      trap = id === 'arthur' && t && ['report', 'm10'].includes(e) && (e !== 'm10' || choice(11) === 0);
    if (trap) {
      h.broken = true;
      s.trust[id] = Math.max(0, (s.trust[id] ?? 30) - 5);
      addFact('arthur', '亚瑟签认', w[3], ['亚瑟', '报失'], '亚瑟');
      return question(id, '刀是我报失的，可我没杀人。登记图上是我签的字。');
    }
    const ok =
      w[5].includes(e) &&
      !(e === 'm10' && choice(11) !== 0) &&
      !(e === 'm17' && choice(18) !== 0) &&
      !(e === 'm11' && choice(12) !== 0) &&
      !(e === 'm9' && choice(10) !== 0);
    if (id === 'maid' && e === 'm5')
      return question(
        id,
        choice(6) === 1 ? '那是您自己的十一号杯。我收走的是七号。' : '您也喝过了？去找药剂师。',
      );
    const showKey = showKeyFor(e);
    if (!h.shown.includes(showKey)) {
      h.shown.push(showKey);
      s.trust[id] = clamp((s.trust[id] ?? 30) + (ok ? 20 : -10));
    }
    if (id === 'arthur' && e === 'mirror')
      return question(id, '林恩那柄花瓣齐全，报失的却少一瓣。你看见登记图了吗？');
    if (id === 'maid' && e === 'cloth')
      return question(
        id,
        held('mender')
          ? card('mender').text
          : canAskSeam()
            ? '请把断口转向灯光。您要问我这几针？'
            : '这线我认得。先把那晚的事说清楚，再谈针线。',
      );
    if (id === 'drug' && e === '7-1')
      return question(id, '那天下午送的是洋地黄。收条只签了姓，我没见谁往杯里放。');
    if (id === 'drug' && e === '4-1')
      return question(id, '花冠里的深斑很像洋地黄。湖边有这种花，还不能说杯底的花末就出自那里。');
    if (id === 'drug' && e === '7-2') {
      if (!held(7)) return question(id, '这是收件联。图谱里还夹着检单，拿来对对号。');
      if (canCheckBox()) return checkBox();
      return question(id, card('sealNote').text);
    }
    if (id === 'fred' && e === 'm2' && choice(3) === 1)
      return question(id, '是我把纸条放在茶盘下的。窗格上压着十三个名字。');
    if (!ok) return question(id, '“这份东西我无法作证。”纸被推回桌子中央。');
    if (id === 'arthur' && e === 'register' && !h.broken) {
      h.trap = true;
      return question(id);
    }
    if (id === 'eve' && e === 'register')
      addFact('motive', '伊芙琳 · 誓词', w[3], ['玛丽夫人', '改誓词'], '伊芙琳');
    if (id === 'maid')
      addFact('maid', '女仆口供', w[3], ['玛丽夫人', '递酒', '喝完', '里昂', '七号杯'], '女仆');
    if (id === 'maid' && e === 'sealNote') return question(id, '这字是我签的。' + w[3]);
    if (id === 'mary' && ['maid', 'window', 'm11', 'v5-cup'].includes(e))
      addFact('mary', '夫人的改口', w[3], ['玛丽夫人', '递酒'], '玛丽');
    if (id === 'sheriff' && e.startsWith('v5-'))
      return question(id, '这份补述可以归卷。只记证人见过的事，别让人替你猜。');
    if (id === 'eve' && e === 'v5-bell')
      return question(id, '汤姆记下了？我怕他认出那声音。至于谁碰了发电机，我也想知道。');
    if (e === 'v5-lock')
      return question(
        id,
        id === 'fred' ? '我攥紧绳子，您在那头推门。' : '有弗雷德照看那根红绳，门就开得了。',
      );
    if (id === 'mary' && !held('mary')) return question(id, '只凭这张纸，让我认下递杯的是哪只手？');
    if (id === 'drug' && e === 'm5')
      return question(
        id,
        choice(6) === 1
          ? '十一号杯封口完整。送检的七号杯并非这一只。'
          : '您也喝过酒？今天起别信那些自己长出来的字。',
      );
    if (id === 'sheriff' && ['4', '7'].includes(e) && !s.submitted.includes(+e)) return fileClue(+e);
    question(
      id,
      id === 'eve' && !held('motive')
        ? '原先说五月走。那一夜，我从月升等到天亮。'
        : id === 'arthur' && !h.broken
          ? '请把刀柄的登记图拿给我看。'
          : id === 'sheriff' && e !== '4'
            ? '我把这项记在簿子上。能否调人，还要看拓纸与检单。'
            : w[3],
    );
  }
  all('[data-show]').forEach((b) => {
    b.onclick = () => present(pool[b.dataset.show]);
    b.ondragstart = (e) => e.dataTransfer.setData('text/plain', b.dataset.show);
  });
  $('mouth').ondragover = (e) => e.preventDefault();
  $('mouth').ondrop = (e) => {
    e.preventDefault();
    const c = pool[e.dataTransfer.getData('text/plain')];
    if (c?.id) present(c);
  };
  hud();
  save();
}
function fileClue(i) {
  let s = state;
  s.submitted.push(i);
  const msg =
    s.submitted.length === 2
      ? '两份物证都到了。我的人会守住西岸。钟响时，你可以走另一条路。'
      : i === 4
        ? '我叫巡警去查两家长袍。还缺能交给验尸官的杯底检单。'
        : '我派人保护送检的女仆。还缺湖岸袖纹的拓纸。';
  addFact('file' + i, '收据 · ' + sites[i][5], msg, [], '治安官');
  question('sheriff', msg);
}
// Each pair [source, identity] refers to the original observer, not the number of retellings.
const records = [
  [
    '酒杯',
    '10.17 · 小客厅 · 里昂、女仆',
    '玛丽夫人',
    '递酒',
    { window: '伊芙琳', maid: '女仆', 'v5-cup': '女仆', m11: '约翰', mary: '玛丽' },
    '两名不同的在场人。收杯和递杯要分开。',
    '目击',
  ],
  [
    '黑布',
    '10.18 · 橡树林与湖岸 · 约翰、霍夫曼',
    '两家',
    '共用袖纹',
    { cloth: '现场', 4: '拓印', mender: '女仆' },
    '核对死者手里的黑布。以界石拓纸或补过袖边的证词为旁证。',
    '事实',
  ],
  [
    '失刀',
    '10.03 至 18 · 报失处与橡树林 · 亚瑟、约翰',
    '亚瑟',
    '报失',
    { report: '登记', knife: '现场', arthur: '亚瑟' },
    '要有登记图，再核对刀柄或报失人的签认。',
    '事实',
  ],
  [
    '动机',
    '10.17 · 庄园 · 伊芙琳、名册执笔人',
    '玛丽夫人',
    '改誓词',
    { register: '名册', motive: '伊芙琳', m17: '改稿' },
    '原册之外，还需誓词改动的出处。不能凭动机指认持刀人。',
    '推断',
  ],
  [
    '持刀',
    '10.18 · 橡树林 · 死者里昂，目击者待查',
    '不详',
    '持刀',
    { autopsy: '验尸', knife: '现场', report: '登记', cloth: '现场', mirror: '林恩案' },
    '核对验尸官签字、现场和报失记录。在证据尽头可以保留空白。',
    '审慎保留',
  ],
];
const subjects = ['玛丽夫人', '里昂', '伊芙琳', '女仆', '亚瑟', '弗雷德', '劳伦', '两家', '不详'];
const verbs = ['递酒', '喝完', '报失', '持刀', '改誓词', '共用袖纹', '死因待定'];
// A quotation is an alias of its original source; copying it cannot create a second witness.
function sourceKey(id) {
  const c = proof(id);
  if (!c || c.page == null) return id;
  if (c.page === 9 && c.text.includes('布上三道弯线，向同一个圆心收拢')) return 'cloth';
  if (c.page === 9 && c.text.includes('刀柄刻着玫瑰，最底下缺了一瓣')) return 'knife';
  if (c.page === 10 && c.text.includes('亚瑟·汉森报失玫瑰刀')) return 'report';
  if (c.page === 11 && c.text.includes('我隔窗看见母亲递酒')) return 'window';
  if (c.page === 11 && c.text.includes('亲眼看见玛丽将矮脚杯递给里昂')) return 'm11';
  if (c.page === 17 && c.text.includes('“佑我两姓”改成了“独佑汉森”')) return 'm17';
  return id;
}
function liveSource(id) {
  if (id === 'm11') return choice(12) === 0;
  if (id === 'm17') return choice(18) === 0;
  return true;
}
function recordValid(i, d) {
  if (!d || d.withdrawn) return false;
  const [, , who, what, allowed] = records[i];
  const ids = d.proofs.map((k) => sourceKey(k));
  if (d.who !== who || d.what !== what || !ids.every((id) => proof(id) && liveSource(id) && allowed[id]))
    return false;
  return (
    new Set(ids.map((id) => allowed[id])).size >= (i === 4 ? 3 : 2) &&
    (i !== 4 || (ids.includes('autopsy') && ids.includes('report') && ids.includes('knife'))) &&
    (i !== 1 || ids.includes('cloth')) &&
    (i !== 2 || ids.includes('report')) &&
    (i !== 3 || ids.includes('register'))
  );
}
const confirmed = (i) => recordValid(i, state.signed[i]);
// Include witnesses and items from the same night or scene, even when
// they cannot prove this particular claim. The player still interprets them.
const relatedSources = [
  ['feast', 'relay', '7', 'analysis', 'm5', 'flower'],
  ['stone', 'mirror', 'knife', 'seam', 'm9'],
  ['autopsy', 'mirror', 'cloth', 'm10'],
  ['window', '10', '0', 'v5-bell', 'flower'],
  ['arthur', 'm10', '7', 'seam'],
];
function draftProblem(i, d) {
  if (!d.who || !d.what || !d.proofs.length) return '留下草稿。请选人、动作和依据。';
  const allowed = records[i][4],
    sources = d.proofs.map((id) => allowed[sourceKey(id)]);
  const unique = new Set(sources.filter(Boolean));
  if (unique.size < sources.filter(Boolean).length)
    return '同一人的两段口供，或同一件原物和摘录，只算一个来源。再找独立的旁证。';
  if (sources.some((s) => !s)) return '有一项依据无法证明本栏。请回到现场和日期，分清哪件事是谁亲眼看见的。';
  if (i === 1 && !sources.includes('现场')) return '缺少死者手里的黑布。请核对第十封的断口记录。';
  if (unique.size < (i === 4 ? 3 : 2)) return '还缺旁证。' + records[i][5];
  return i === 4
    ? '刀归谁，和谁拿起过刀，能从同一张图上看出来吗？'
    : '所选的人、动作和依据还不能互证。' + records[i][5];
}
function caseLedger(i = 1, message = '', expanded = false) {
  const s = state;
  if (s.at < 9)
    return popup(
      '维尔的笔录',
      'Reading desk',
      '<p>第十封出现命案后才可立卷。现在请在信上点划线收词，或打开墨迹簿摘录。</p>',
      [
        ['查阅证物', files],
        ['墨迹簿', notes],
      ],
    );
  const d = (s.drafts[i] ??= { who: '', what: '', proofs: [] });
  const [title, where, , , , hint, level] = records[i];
  const missingGuide = [
    !held('maid') && !held('v5-cup') && !confirmed(0) && '可以问送酒女仆，或重读第十二封。',
    !held(4) && !held('mender') && '去湖岸拓下界石上的纹路。',
    !held('report') && '等治安官带来报失记录。',
    !held('register') && '请伊芙琳取来原册。',
    !held('autopsy') && '向霍夫曼申请复验。',
  ][i];
  const pool = available().filter((c) => !c.id.startsWith('file'));
  const related = pool.filter((c) => {
    const key = sourceKey(c.id);
    return d.proofs.includes(c.id) || records[i][4][key] || relatedSources[i].includes(key);
  });
  const more = pool.filter((c) => !related.includes(c));
  const tokens = (arr, k) =>
    arr
      .map(
        (v, n) =>
          '<button draggable="true" class="' +
          ((k === 'proofs' ? d.proofs.includes(v.id) : d[k] === v) ? 'chosen' : '') +
          (k === 'proofs' ? '" title="' + esc(v.text) : '') +
          '" data-slot="' +
          k +
          '" data-index="' +
          n +
          '">' +
          esc(v.title || v) +
          '</button>',
      )
      .join('');
  const rows = {
    who: s.words.filter((v) => subjects.includes(v)),
    what: s.words.filter((v) => verbs.includes(v)),
    proofs: expanded ? related.concat(more) : related,
  };
  const fields = ['谁', '做了什么', '依据 · ' + (i === 4 ? '三份含验尸' : '两个独立来源')];
  const chosen = d.proofs.map((id) => proof(id)).filter(Boolean);
  let status = confirmed(i) ? '已签 · ' + level : s.signed[i] ? '旧稿 · 出处已变' : '草稿';
  popup(
    '询问笔录 · ' + status,
    'Case 07　/　' + title,
    '<div class="chips">' +
      records
        .map(
          ([t], n) =>
            '<button data-rec="' +
            n +
            '" class="' +
            (n === i ? 'chosen' : '') +
            '">' +
            (confirmed(n) ? '✓ ' : '') +
            t +
            '</button>',
        )
        .join('') +
      '</div><p>' +
      (i === 0 && s.at < 11
        ? '十月 · 酒杯的去向尚待后信'
        : i === 2 && s.at < 10
          ? '十月 · 尚未查阅报失簿'
          : i === 3 && s.at < 11
            ? '十月 · 未取得集会记录'
            : where) +
      '</p><p class="minor">点选或拖入空格，再点撤下依据。先列同期、同地或相关人物的材料，其中有些不能作证。</p>' +
      (s.pendingCharge ? '<p class="quote">' + chargeNotice() + '</p>' : '') +
      (message ? '<p class="quote">' + esc(message) + '</p>' : '') +
      Object.keys(rows)
        .map(
          (k, n) =>
            '<div class="slot" data-drop="' +
            k +
            '"><small>' +
            fields[n] +
            '</small>　' +
            esc(
              (k === 'proofs' ? d.proofs.map((id) => proof(id)?.title || '旧稿').join('、') : d[k]) ||
                '________',
            ) +
            '</div><div class="chips">' +
            (tokens(rows[k], k) || (k === 'proofs' ? '还没有相关材料。' : '请从信件或质询中收词。')) +
            (k === 'proofs' && more.length
              ? '<button id="expandProofs" aria-expanded="' +
                expanded +
                '">' +
                (expanded ? '收起其他材料' : '显示全部 · ' + pool.length + ' 件') +
                '</button>'
              : '') +
            '</div>',
        )
        .join('') +
      (chosen.length
        ? '<details><summary class="row">回看所选原文 · ' +
          chosen.length +
          ' 件</summary>' +
          chosen.map((c) => '<p class="quote">' + esc(c.title) + '　' + esc(c.text) + '</p>').join('') +
          '</details>'
        : '') +
      '<p class="minor">' +
      (missingGuide || hint) +
      '</p>',
    [
      [
        '核验并签字',
        () => {
          if (!recordValid(i, d)) return caseLedger(i, draftProblem(i, d), expanded);
          s.signed[i] = JSON.parse(JSON.stringify(d));
          reconcileCharge();
          hud();
          recover('sign' + i, 3);
          fx('paper');
          caseLedger(
            i,
            '已签署 · ' +
              level +
              '。' +
              [
                '递杯不能证明投药。',
                '同纹不能认人。',
                '报失后的十五天仍然空白。',
                '独占利益属于动机假说。',
                '现有证据不足以指认持刀人。',
              ][i],
          );
        },
        'primary',
        !!s.ending || confirmed(i),
      ],
      [
        '清空草稿',
        () => {
          delete s.drafts[i];
          caseLedger(i);
        },
        'outline',
        !!s.ending || confirmed(i),
      ],
      ...(s.pendingCharge && chargeReady() && !s.ending && s.at <= 14 && choice(15) !== 1
        ? [['找霍夫曼重新递交', () => question('sheriff')]]
        : []),
      ['质询室', bureau],
      ['合起', shut],
    ],
  );
  modal.className = 'wide';
  all('[data-rec]').forEach((b) => (b.onclick = () => caseLedger(+b.dataset.rec)));
  const toggle = $('expandProofs');
  if (toggle)
    toggle.onclick = () => {
      const y = inside.scrollTop;
      caseLedger(i, message, !expanded);
      inside.scrollTop = y;
    };
  function fill(k, j) {
    if (s.ending || confirmed(i) || !rows[k]?.[j]) return;
    const v = rows[k][j];
    if (k === 'proofs') {
      d.proofs = d.proofs.includes(v.id) ? d.proofs.filter((id) => id !== v.id) : d.proofs.concat(v.id);
      if (/^m\d+$/.test(v.id)) (d.versions ??= {})[v.id] = showKeyFor(v.id);
    } else d[k] = v;
    const y = inside.scrollTop;
    caseLedger(i, '', expanded);
    inside.scrollTop = y;
  }
  all('[data-slot]').forEach((b) => {
    b.onclick = () => fill(b.dataset.slot, +b.dataset.index);
    b.ondragstart = (e) => e.dataTransfer.setData('text/plain', b.dataset.slot + ':' + b.dataset.index);
  });
  all('[data-drop]').forEach((b) => {
    b.ondragover = (e) => e.preventDefault();
    b.ondrop = (e) => {
      e.preventDefault();
      const [k, j] = e.dataTransfer.getData('text/plain').split(':');
      if (k === b.dataset.drop) fill(k, +j);
    };
  });
  rememberLayer('LEDGER', { id: i });
}
$('ledger').onclick = () => caseLedger();
