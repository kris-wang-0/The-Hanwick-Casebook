const roll = ['still', 'echo', 'ash', 'debt', 'boat', 'road', 'home', 'law', 'false', 'lost', 'bell', 'eyes'];
const reels = [
  ['sun', 'home', 'pigeon', 37, 23],
  ['wet', 'rain', 'wood', 57, 82],
  ['wet ember', 'fire', 'fire', 50, 33],
  ['cold', 'night', 'door', 85, 49],
  ['lake', 'water', 'splash', 50, 66],
  ['wet', 'rain', 'wood', 26, 32],
  ['violet', 'home', 'metal', 53, 40],
  ['sepia', 'home', 'paper', 23, 49],
  ['ember', 'night', 'metal', 12, 39],
  ['ember', 'fire', 'bell', 57, 32],
  ['lake', 'water', 'bell', 40, 35],
  ['deep', 'night', 'whisper', 50, 54],
];
// Only the findings that still have a witness on this timeline earn a reply.
// These letters are never added to the pool of available evidence.
const caseReplies = {
  bell: {
    clue: '停电前的叮嘱',
    from: '汤姆',
    title: '差事簿的夹页',
    lines: [
      '四日早晨七时一刻，小姐叫我记牢，夜里灯要是灭了，有人喊也别答应。我当着她的面记在差事簿上。八时交匙，管家封了页。',
      '治安官问，既然她早知道，可见是她弄灭的灯？我说，先生，我早上就知道今晚会下雨。',
      '他把那句话划了。过了一会儿，叫人给我拿了把伞。',
    ],
  },
  cup: {
    clue: '七号杯与门闩',
    from: '送酒女仆',
    title: '一道墨线',
    lines: [
      '劳驾，把我画的这道线留在纸上。左边是小客厅，右边是门外。',
      '我看见夫人把七号杯递给格雷少爷。他喝完了。往后我落了闩，眼睛就到这条线为止。',
      '您问杯里是谁放的东西。那一格我想了好久，还是请您空着。',
    ],
  },
  lock: {
    clue: '柴房的侧门',
    from: '弗雷德',
    title: '给木匠的嘱托',
    lines: [
      '您照着柴房那道门再做一扇。人在里面提得起闩，人在外面也得能放他出来。',
      '上孔要磨得光些，别让木刺咬住红绳。做好了，我站在里面，您站在外面。等一会儿就把绳子往下拉。',
      '千万别等我叫您。有些人到了门口，已经没力气出声了。',
    ],
  },
  secret: {
    from: '维尔',
    title: '第十九封 · 未寄出的回信',
    lines: [
      '伯父，今天堂妹叫了爸爸。您转过身的工夫，我把三张纸塞进了您的手稿。',
      '汤姆记得那个早晨。收杯的姑娘记得门闩。弗雷德知道怎样从外面把人放出来。这些，我都找得到人作证。',
      '可我记得您坐在里昂对面，也记得您独自守在书房。只有我记得。',
      '您问我怎么从来没在第一封信的第一行写上“别去”。',
      '我写过。',
    ],
  },
};
const replyCases = ['bell', 'cup', 'lock'];
function earnedReplies(result) {
  return Object.keys(caseReplies).filter((k) =>
    k === 'secret' ? result.secret : result.threads[k] === 'verified',
  );
}
function readReplies(keys) {
  // A transient reader does not dismiss or overwrite the saved gallery layer.
  const reader = document.createElement('dialog');
  reader.id = 'replyReader';
  reader.setAttribute('aria-label', '封卷回函');
  reader.innerHTML =
    '<div class="replyIndex">' +
    keys.map((k) => '<button data-reply="' + k + '">' + caseReplies[k].from + '</button>').join('') +
    '<button aria-label="合起回函" id="foldReplies">合起</button></div>' +
    '<div id="replyLeaf" tabindex="0" aria-live="polite"></div>';
  stage.append(reader);
  reader.onclose = () => reader.remove();
  $('foldReplies').onclick = () => reader.close();
  const buttons = reader.querySelectorAll('[data-reply]');
  const select = (k) => {
    const r = caseReplies[k];
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.reply === k)));
    const leaf = $('replyLeaf');
    leaf.innerHTML =
      '<small>HANWICK　 /　 ' +
      (r.clue || '手稿夹页') +
      '</small><h3>' +
      r.title +
      '</h3>' +
      r.lines.map((line) => '<p>' + line + '</p>').join('') +
      '<p class="replySig">—— ' +
      r.from +
      '</p>' +
      (k === 'secret'
        ? '<details><summary>翻看纸背</summary>纸背留着两行反字，像从别处印过来的。' +
          '<p>“维尔，我收到你的话了。可那十二个人呢？”</p>' +
          '字向右斜，收笔向上。底下是伯父临行那天的日期。九月十二日。</details>'
        : '');
    const reverse = leaf.querySelector('details');
    if (reverse)
      reverse.ontoggle = () => {
        if (reverse.open) reverse.scrollIntoView({ block: 'nearest' });
      };
    leaf.scrollTop = 0;
  };
  buttons.forEach((b) => (b.onclick = () => select(b.dataset.reply)));
  select(keys.at(-1));
  reader.showModal();
  reader.querySelector('[aria-pressed="true"]').focus();
}
function gallery() {
  const collected = Object.keys(caseReplies).filter((k) =>
    Object.values(state.conclusions).some((r) => r.keepsakes?.includes(k)),
  );
  let count = state.ends.length,
    items = roll
      .map((key, i) => {
        let unlocked = state.ends.includes(key);
        return (
          '<button data-ending="' +
          i +
          '" ' +
          (unlocked ? '' : 'disabled') +
          '>' +
          (unlocked
            ? '<img src="' + asset('endings/' + i) + '" alt="">'
            : '<div class="stamp">' + $('seal').innerHTML.replaceAll('wax', 'stamp' + i) + '</div>') +
          '<span>' +
          pad(i + 1) +
          '　' +
          (unlocked ? endings[key][0] : '封存') +
          '</span></button>'
        );
      })
      .join('');
  openStage(
    'museum',
    stageHeader('结局收藏馆', 'Epilogues · ' + pad(count) + ' / 12') +
      '<div class="collection">' +
      items +
      '</div><div class="dock"><p>已解锁 ' +
      count +
      ' / 12　·　每幅保留最近一次结局，历次回函另存。</p><div>' +
      (collected.length
        ? '<button id="readArchive" class="outline">历次回函 · ' + collected.length + '</button>'
        : '') +
      '<button id="returnGame" class="primary">继续游戏</button></div></div>',
  );
  bindHead();
  rememberLayer('GALLERY');
  if (collected.length) $('readArchive').onclick = () => readReplies(collected);
  $('returnGame').onclick = () => {
    rememberLayer(null);
    restore();
  };
  all('[data-ending]').forEach((b) => (b.onclick = () => finale(roll[+b.dataset.ending], true)));
}
function finale(id = state.ending, replay = false) {
  if (!replay) {
    state.screen = 'ENDING';
    state.scene = -1;
    save();
  }
  const result = replay ? state.conclusions[id] : state.result;
  const replies = earnedReplies(result);
  let index = roll.indexOf(id),
    [title, original] = endings[id],
    body = (replay ? state.variants[id] : state.variant) || original,
    [type, bed, effect, x, y] = reels[index];
  let token = openStage(
    'endScene',
    '<div id="cinema" class="' +
      type +
      '"><div class="painting" style="background-image:url(' +
      asset('endings/' + index) +
      ')">' +
      viewFx(type) +
      '</div><div class="caption"><small>EPILOGUE　·　' +
      pad(index + 1) +
      ' / 12</small><h2>' +
      title +
      '</h2><div class="narration">' +
      summaryHTML(result) +
      body
        .split('\n\n')
        .map((p, i) => '<p ' + (!i ? 'class="first"' : '') + '>' + esc(p) + '</p>')
        .join('') +
      '</div><div id="endActions"></div></div></div><button class="outline" id="skip">跳过演出</button>',
  );
  if (replay) rememberLayer('GALLERY', { id });
  glass(index, stage.querySelector('.painting'), [[x, y, 23]]);
  const actions = replay
    ? [
        ['返回收藏馆', gallery, 'primary'],
        ['回到书桌', desk],
      ]
    : [
        ['回看信札', desk],
        ['结局收藏馆', gallery],
        [
          '回到首页',
          () => {
            desk();
            showPage(0);
          },
        ],
        ['重新开始', reset, 'primary'],
      ];
  if (replies.length)
    actions.unshift([
      result.secret ? '拆开第十九封' : '拆开回函 · ' + replies.length,
      () => readReplies(replies),
      'replyButton',
    ]);
  actionBar('endActions', actions);
  let show = () => {
    if (token !== sceneToken) return;
    $('cinema').classList.add('complete');
    $('skip').hidden = true;
    $('endActions').inert = false;
  };
  $('endActions').inert = true;
  $('skip').onclick = show;
  if (state.reduce) show();
  else setTimeout(show, 15800);
  soundscape('');
  setTimeout(
    () => {
      if (token === sceneToken) {
        soundscape(bed);
        fx(effect);
        tone(98 + index * 6, 63 + index * 4, 6, 0.048);
      }
    },
    id === 'eyes' ? 3200 : 850,
  );
}
$('gallery').onclick = gallery;
function end(id, cause = '') {
  const s = state;
  if (s.ending) return;
  const [, body, alts] = endings[id],
    [first, last] = body.split('\n\n');
  let text = [alts?.[cause] || first, last];
  if (id === 'boat' && !s.promise) text[0] = text[0].replace('亚瑟把', '船夫把');
  if (id === 'home' && choice(14) === 0)
    text[0] = '约翰乘最后一辆驿车离镇。灰灰早在二十九日就把誓辞送到了家里。';
  if (id === 'home' && choice(14) === 1)
    text = ['约翰乘驿车回家。弗雷德的收条在他手里，抄件却永远留在了锡盒里。', '次日，收条上长出一朵紫花。'];
  if (cause === 'keep') text[0] = '原契封在证物袋里。约翰看着火熄灭，石棺里又传来敲击声。';
  if (cause === 'missing')
    text[0] +=
      ' 缺少' +
      equipment()
        .missing.map((i) => sites[i][5])
        .join('、') +
      '。';
  if (cause === 'san') text[0] = '我再也分不出伯父的字和自己的字。' + first;
  if (['law', 'boat'].includes(id)) s.rescued = true;
  let ritual =
    (s.rescued
      ? '十二人撤离。'
      : s.at >= 15
        ? '九人脱身，三人下落不明。'
        : s.at < 14
          ? '尚未到集会之夜。'
          : '未确认十二人平安。') +
    (id === 'still' ? '血誓已破，残魂散去。' : id === 'echo' ? '骨殖已焚，余声未息。' : '血誓仍在。');
  const lines = ['递酒有双证', '袖纹共用', '报失有据', '独占动机存疑', '持刀人留空'].filter((_, i) =>
    confirmed(i),
  );
  const complete = lines.length === 5 && held('autopsy') && held(7);
  let crime = lines.length ? lines.join('，') + '。' : '里昂案未查明。';
  if (s.at < 9) crime = '还没有收到命案的来信。';
  else crime += (held('autopsy') ? '已复验。' : '未正式验尸。') + (confirmed(4) ? '' : '持刀人未定。');
  if (s.pendingCharge) {
    const missing = [!confirmed(0) && '递酒', !confirmed(3) && '动机'].filter(Boolean);
    crime += missing.length ? '集会指控暂缓，缺' + missing.join('与') + '佐证。' : '集会指控尚未重新递交。';
  } else if (s.charge) crime += '集会指控已受理。';
  if (complete) crime = '家属收到完整笔录。' + crime;
  if (complete && s.rescued && id === 'still')
    text.push('劳伦家回了一封短信。“谢谢你们把那一栏空着。”信封里，夹着一片干透的玫瑰。');
  if (held('deepmaid')) text.push('女仆只肯在“先后走出侧门”下面按印。再往外，她说她没看见。');
  if (held(0) && held(10) && ['law', 'still'].includes(id)) text.push('两封信合在一处，交还给伊芙琳。');
  if (choice(16) != null && !held(2))
    text.push(choice(16) === 0 ? '治安官把约翰画的站位图钉进了卷宗。' : '格雷家收到约翰寄来的目击记录。');
  if (choice(17) === 0) text.push('守湖手札的誊本也送到了格雷家。');
  const hands = new Set(Object.values(s.samples).map((a) => a.name));
  if (hands.size === 3) text.push('一页纸，三个人的字。最后那两个字是我写的。——维尔');
  const full = complete && s.rescued && id === 'still';
  const threads = Object.fromEntries(replyCases.map((k) => [k, threadStatus(k)]));
  const secret = full && replyCases.every((k) => threads[k] === 'verified');
  s.result = { ritual, crime, ink: s.edits.length, full, threads, secret };
  // Later runs can replace the two-column snapshot, never earned correspondence.
  const previous = s.conclusions[id]?.keepsakes || [];
  s.result.keepsakes = [...new Set([...previous, ...earnedReplies(s.result)])];
  s.conclusions[id] = s.result;
  s.variant = text.join('\n\n');
  s.variants[id] = s.variant;
  s.ending = id;
  s.phase = '';
  s.until = 0;
  s.layer = null;
  s.endDate = ['still', 'echo'].includes(id)
    ? '11.12'
    : id === 'debt' || cause === 'contract'
      ? '11.05'
      : letters[s.at][0];
  if (!s.ends.includes(id)) s.ends.push(id);
  hud();
  finale();
  if (id === 'eyes') apparition();
}
function summaryHTML(r) {
  if (!r) return '';
  const privateNotes = replyCases
    .filter((k) => r.threads[k] === 'stale' || r.threads[k] === 'compared')
    .map((k) => caseReplies[k].clue + (r.threads[k] === 'stale' ? '（旧证失效）' : '（未核实）'));
  return (
    '<div class="outcomes"><div><b>仪式结果</b>' +
    esc(r.ritual) +
    '</div><div><b>命案结果</b>' +
    esc(r.crime) +
    '</div></div><small>' +
    (r.full ? '终卷 · 双线完结　' : '') +
    (r.secret ? '手稿里多了一封信' : '维尔落笔 ' + r.ink + ' 次') +
    '</small>' +
    (privateNotes.length
      ? '<div class="privateNotes">只留在维尔的私记里　' + privateNotes.join('、') + '</div>'
      : '')
  );
}
