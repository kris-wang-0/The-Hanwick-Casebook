'use strict';
// A conversation is a single, interruptible reading. No deadline runs while the player reads.
function returnToPage() {
  const item = s.pending;
  return item && completeErrand() ? flat('go:' + item.from, '回第' + item.from + '封') : '';
}
function refillButton() {
  const n =
    hearings[s.page] && !s.heard[s.page]
      ? s.page
      : Object.keys(hearings)
          .map(Number)
          .find((n) => n <= s.last && !s.heard[n]);
  if (n)
    return n === s.page
      ? flat('ask', '先问' + hearings[n].person.split('·').at(-1).trim() + '补墨')
      : flat('follow:' + n, '回第' + n + '封补墨');
  if (s.heard[14] && !s.autopsy)
    return s.page === 14 ? flat('autopsy', '先复验补墨') : flat('follow:autopsy', '先复验补墨');
  if (s.last >= 9 && !s.verified.nine) return flat('follow:nine', '查第九封补墨');
  if (s.last >= 7 && !s.verified.note) return flat('go:7', '查里昂字条补墨');
  return flat('dossier', '查阅案卷');
}
function readingAllowed(key) {
  if (lock()) return false;
  if (hearings[key]) return +key === s.page && !s.heard[key];
  if (key === 'lure') return s.page === 18 && !s.edits[18] && canLure();
  return s.page === 15 && key === rescueGap();
}
function recordLeaf(sheet, key) {
  const ruled = s.ruledOut[key] || [];
  const parts = sheet.choices
    .map(([source, phrase], i) => {
      const out = ruled.includes(i);
      return task(
        'recite:' + key + '-' + i,
        '<span>' + source + '</span><strong>' + phrase + '</strong>',
        'fragment' + (out ? ' ruled' : ''),
        out,
      );
    })
    .join('');
  return (
    '<div class="recordLeaf"><div class="leafHead"><span>' +
    sheet.stamp +
    '</span>' +
    glyph('crest') +
    '</div><h3>' +
    sheet.slip +
    '</h3>' +
    parts +
    '</div>'
  );
}
function together(key, message = '', progress = false) {
  if (!readingAllowed(key)) return;
  const interview = !!hearings[key],
    sheet = hearings[key] || repairs[key],
    n = s.page;
  const assist = s.helped[key],
    rally = wetInk === n;
  const cost = interview || key === 'lie' ? 0 : 5;
  const blocked = cost > 0 && s.ink <= cost;
  const memory = assist
    ? sheet.hint
    : n === 13 && remembers(n)
      ? '“露丝答应过让我们看交班簿。你瞧，她在门闩旁边写了什么？”'
      : sheet.context;
  const help = assist ? '' : flat('consult:' + key, interview ? '请伯母提醒我' : '听伯母再念一次');
  const rules = interview
    ? (rally
        ? '读准 +8，另追回 5 点。合上即干。'
        : assist || s.errors[n]
          ? '答对 +8 墨。'
          : '独自找出 +20 墨，听提示后 +8。') + (s.ink <= 5 ? ' 误读会用尽余墨。' : ' 误读 −5。')
    : key === 'lie'
      ? '念出冒写的一行，划掉它。'
      : '读准后用鹅毛笔改写，耗墨 5。';
  const lead = interview ? hearings[n].person : key === 'lure' ? '信末的停顿' : '第三声钟以前';
  const reader =
    '<div class="duet"><div class="spokenLine"><div class="portrait">' +
    plate(interview ? hearings[n].portrait : key === 'lure' ? 6 : 3) +
    '</div><div><small>' +
    lead +
    '</small><p id="spoken">' +
    (interview ? lie(n) : '“' + sheet.claim + '”') +
    '</p></div></div>' +
    '<div class="memory"><b>' +
    (key === 'lure' && !assist ? '旧信' : '艾拉') +
    '</b>' +
    memory +
    '</div></div>';
  const warning = message
    ? '<p class="mistake ' + (progress ? 'resolved' : '') + '" role="status">' + message + '</p>'
    : '';
  show(
    sheet.question,
    '第 ' + n + ' 封　·　余墨 ' + s.ink,
    '<div class="pair">' +
      reader +
      recordLeaf(sheet, key) +
      '</div>' +
      warning +
      '<div class="instruction"><b>' +
      glyph('nib') +
      (interview ? '点附页上的一句，反驳口供' : key === 'lie' ? '点出后添的那行' : '点一句念给伯母听') +
      '</b><span>' +
      rules +
      '</span></div>' +
      '<div class="row">' +
      flat('close', rally ? '放弃追回' : '暂时合上') +
      help +
      (blocked ? refillButton() : '') +
      '</div>',
    'wide reading' + (message && !progress ? ' avoid' : ''),
  );
  if (message) content.querySelector('.mistake').scrollIntoView({ block: 'nearest' });
}
function ask() {
  const n = s.page;
  if (!hearings[n]) return;
  if (n === 6 && !s.tips.shared) {
    s.tips.shared = true;
    render();
  }
  if (s.heard[n]) return confession(n);
  together(String(n));
}
function dispute(key, i) {
  if (!readingAllowed(key) || s.ruledOut[key]?.includes(i)) return;
  const n = s.page,
    sheet = hearings[key] || repairs[key];
  if (!sheet.choices[i]) return;
  const exact = i === sheet.answer,
    interview = !!hearings[key];
  if (!interview && !exact) (s.ruledOut[key] ||= []).push(i);
  if (interview) {
    const rally = wetInk === n,
      amount = answer(n, i);
    if (lock()) {
      closeSheet();
      noise('dry');
      render();
      premiere();
      return;
    }
    render();
    if (!exact) {
      noise('dry');
      together(key, '墨水 −5　' + sheet.choices[i][2]);
      return;
    }
    noise('stamp');
    confession(n, amount, rally);
    return;
  }
  if (!exact) {
    save();
    noise('dry');
    together(key, sheet.choices[i][2]);
    return;
  }
  if (key !== 'lie' && s.ink <= 5) {
    show(
      '先留一滴墨',
      '鹅毛笔　·　余墨 ' + s.ink,
      '<p>改这一句要 5 点墨。' +
        (s.ink === 5 ? '用完最后一滴，湖就会替你写完结局。' : '墨不够了。先把未核实的证词读完。') +
        '</p><div class="row">' +
        flat('close', '暂缓') +
        refillButton() +
        (s.ink === 5 ? primary('lastDrop:' + key, '确认墨尽') : '') +
        '</div>',
    );
    return;
  }
  applyLine(key);
}
function applyLine(key) {
  if (!readingAllowed(key)) return;
  if (key === 'lure') {
    s.pen = 0;
    write();
    return;
  }
  const ink = s.ink;
  if (!signPast(key)) {
    closeSheet();
    render();
    if (lock()) premiere();
    return;
  }
  closeSheet();
  noise('pen');
  render();
  const delta = s.ink - ink;
  const reason =
    key === 'send'
      ? s.sealMethod
        ? '寄出名册，拦下冒令'
        : '名册已寄，背面多了一行字'
      : key === 'lie'
        ? '正门的调令从副本上褪去'
        : '汤姆的近路图出现在名册里';
  flash(reason + '　墨水 ' + (delta > 0 ? '+' : '') + delta);
  if (rescued()) {
    $('watch').focus({ preventScroll: true });
    $('watch').scrollIntoView({ block: 'nearest' });
    return;
  }
  // Each missing link changes the letter underneath. Continue right at the new discrepancy.
  together(
    rescueGap(),
    reason + '。' + (rescueGap() === 'road' ? '巡警绕了远路。' : '看看巡警读到了什么。'),
    true,
  );
}
function readTicket() {
  if (s.page !== 15 || !rescued()) return;
  const fresh = !s.ned && !lock();
  if (fresh) {
    s.ned = true;
    noise('turn');
    render();
  }
  const recollection = s.rescueChanged
    ? '“上回念到这儿，船上一个人也没有。”伯母念了两遍那个人的名字。'
    : '伯母念到落款，手指刚好数完第十二道刻痕。';
  show(
    '内德的渡票',
    '冷月湖渡口　·　十月三十一日',
    '<div class="ferryTicket"><div class="leafHead"><span>HANWICK　·　ONE CROSSING</span>' +
      glyph('crest') +
      '</div>' +
      ferryMark() +
      '<p>史考特先生，您咬着绳头，腾出手来给我解绳。我却听见您叫我跳回水里。</p>' +
      '<p>我朝湖上喊：“等到明天……”话没说完，它就接了一句：“明天，谁也别来救。”</p>' +
      '<p>想知道是谁在接话，就故意把时辰说晚些。真时候，留在心里。</p><div class="ticketSign">渡工　内德</div></div>' +
      '<p>' +
      recollection +
      '</p>' +
      (!lock()
        ? '<div class="instruction"><b>学会了试探接话人</b><span>' +
          (s.edits[17]
            ? '内德听见的，和骨笔写下的，是同一个习惯。'
            : '末封可以用内德的办法，省下骨笔的 30 点墨。') +
          (s.verified.nine ? '' : '还要辨清第九封的笔迹。') +
          '</span></div>'
        : '') +
      '<div class="row">' +
      flat('close', '收好渡票') +
      (!lock() ? (s.last >= 18 ? primary('go:18', '回末封') : primary('go:16', '读下一封')) : '') +
      '</div>',
    'wide',
  );
}
function vigil() {
  const live = rescued(),
    animate = witnessVigil() && !reduced();
  const row = Array.from(
    { length: 12 },
    (_, i) => '<i style="--delay:' + (live ? i : 11 - i) * 110 + 'ms"></i>',
  ).join('');
  const label = live ? (s.ned ? '重读内德的渡票' : '拆开内德的渡票') : '再念钟响前的信';
  return (
    '<button id="watch" data-do="vigil" class="vigil ' +
    (live ? 'lit' : 'out') +
    (animate ? ' kindle' : '') +
    '"' +
    (lock() && !live ? ' disabled' : '') +
    '><span aria-hidden="true">' +
    row +
    '</span><b>' +
    (live ? '十二人归来' : '无人归来') +
    '</b>' +
    (!lock() || live ? '<em>' + label + glyph('right') + '</em>' : '') +
    '</button>'
  );
}
function installReading() {
  commands.ask = ask;
  commands.strike = (i) => {
    if (!caseReady() || s.page !== 18 || lock() || s.checkedDraft) return;
    if (+i !== 1) {
      noise('dry');
      draftCase(
        +i === 0
          ? '露丝说：“夫人递给他七号杯，我看着他喝完。”这一句有目击者。'
          : '便条上的字与请帖同手。玛丽写下了命令，至于谁动手，纸上没写。',
      );
      return;
    }
    s.checkedDraft = true;
    save();
    noise('pen');
    draftCase();
  };
  commands.readDraft = () =>
    draftCase('验尸官确认刀伤在死后。亚瑟在十月三日报失了刀。谁见过后来握刀的手？');
  commands.consult = (key) => {
    if (!readingAllowed(key)) return;
    s.helped[key] = true;
    save();
    noise('turn');
    together(key);
  };
  commands.recite = (spec) => {
    const [key, i] = spec.split('-');
    dispute(key, +i);
  };
  commands.lastDrop = (key) => {
    if (s.ink === 5) applyLine(key);
  };
  commands.vigil = () => {
    if (rescued()) readTicket();
    else together(rescueGap());
  };
  commands.lure = () => together('lure');
  commands.follow = (key) => {
    if (lock()) return;
    backtrack(key);
    if (!s.pending) return;
    go(s.pending.page);
    const dest =
      key === 'order' || key === 'dispatch' || key === 'road' || key === 'bone'
        ? 'edit'
        : key === 'ned'
          ? 'vigil'
          : key === 'nine'
            ? 'hand:nine'
            : key === 'lie'
              ? 'hand:lake14'
              : key === 'autopsy' && s.heard[14]
                ? 'autopsy'
                : 'ask';
    const el = $('book').querySelector('[data-do="' + dest + '"]');
    if (el) {
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: 'nearest' });
    }
  };
}

function draftCase(message = '') {
  if (!caseReady() || lock() || s.page !== 18) return;
  const lines = [
    '十七日晚，露丝看见里昂喝完七号杯里的酒。',
    '里昂死后，亚瑟拿自己那把玫瑰刀刺了他一刀。',
    '据十七日的亲笔便条，玛丽授意在七号杯中添药。',
  ];
  const done = s.checkedDraft;
  const rows = lines
    .map((text, i) =>
      task(
        'strike:' + i,
        '<small>' + roman[i + 1] + '</small><span>' + text + '</span>',
        'deposition' + (done && i === 1 ? ' removedLine' : ''),
        !!done,
      ),
    )
    .join('');
  show(
    done ? '有一行，留给后来的人' : '哪一句不能签？',
    '致劳伦·格雷　·　笔录草稿',
    '<p>' +
      (done
        ? '我把伯母念得出的两句留下。这次，笔尖在我停下的地方也停住了。'
        : '我只念了两句。伯母却摸出三行凸起的字。她把笔递给我。“没有证据的那一句，你自己划掉。”') +
      '</p>' +
      '<div class="draft">' +
      rows +
      (done ? '<div class="addition">刀伤在死后。持刀人待查。　维尔·史考特</div>' : '') +
      '</div>' +
      (message ? '<div class="mistake" role="status">' + message + '</div>' : '') +
      '<div class="row">' +
      flat('finish', '重拟笔录') +
      (done ? primary('settle:3', '签下这份笔录') : flat('readDraft', '请伯母念出原证')) +
      '</div>',
    'wide',
  );
}
