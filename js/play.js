'use strict';
const $ = (id) => document.getElementById(id);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const modal = $('sheet'),
  content = $('content');
const pad = (n) => String(n).padStart(2, '0');
const date = (n) => '1896 年 ' + letters[n][0].split('.').map(Number).join(' 月 ') + ' 日';
const esc = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const chars = (t) =>
  Array.from(t, (c, i) => '<span style="--j:' + i + '">' + esc(c) + '</span>').join('');
const reduced = () => s.reduce;
let busy = false,
  toastTimer,
  cancelClock,
  focusFrom;
const commands = {};
function task(id, label, cls = '', disabled = false) {
  return (
    '<button data-do="' +
    id +
    '" class="' +
    cls +
    '"' +
    (disabled ? ' disabled' : '') +
    '>' +
    label +
    '</button>'
  );
}
function primary(id, label, disabled = false) {
  return task(id, label + glyph('right'), 'act main', disabled);
}
function flat(id, label) {
  return task(id, label, 'act');
}
document
  .querySelectorAll('[data-glyph]')
  .forEach((el) =>
    el.replaceWith(document.createRange().createContextualFragment(glyph(el.dataset.glyph))),
  );
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-do]');
  if (!t || busy || t.disabled) return;
  const [cmd, arg] = t.dataset.do.split(':');
  commands[cmd]?.(arg, t);
});
function flash(msg) {
  const el = $('feedback');
  el.textContent = msg;
  el.className = 'show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.className = ''), 2550);
}
function once(id, t) {
  if (s.tips[id]) return '';
  s.tips[id] = true;
  save();
  return '<div class="bubble">' + glyph('nib') + t + '</div>';
}
function stop() {
  if (cancelClock) cancelClock();
  cancelClock = null;
}
function closeSheet() {
  wetInk = null;
  stop();
  modal.close();
  if (focusFrom?.isConnected) focusFrom.focus({ preventScroll: true });
}
function show(title, kind, html, cls = '') {
  stop();
  if (!modal.open) focusFrom = document.activeElement;
  modal.className = cls;
  content.innerHTML =
    '<div class="eyebrow">' +
    kind +
    '</div><h2 id="heading" tabindex="-1">' +
    title +
    '</h2>' +
    fleur +
    html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $('heading').focus({ preventScroll: true });
}
modal.querySelector('.x').onclick = closeSheet;
modal.oncancel = () => {
  wetInk = null;
  stop();
};
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    const b = modal.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
      closeSheet();
  }
});
commands.close = closeSheet;
function updateBar() {
  const hint = guide();
  if ($('direction').textContent !== hint) {
    $('direction').textContent = hint;
    if (!reduced())
      $('direction').animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], {
        duration: Math.min(700, 40 * hint.length),
        easing: 'ease-out',
      });
  }
  if (hint !== s.history.at(-1)?.[1]) {
    s.history.push([s.page, hint]);
    s.history = s.history.slice(-100);
  }
  $('ink').textContent = s.ink;
  document.body.style.setProperty('--supply', s.ink + '%');
  document.body.style.setProperty('--fog', s.sight / 240);
  $('reserve').title = '墨水 ' + s.ink + ' / 100' + (s.sight ? ' · 灵视 ' + s.sight : '');
  document.body.classList.toggle('reduce', s.reduce);
  $('reserve').classList.toggle('low', s.ink <= 5);
  $('records').innerHTML = glyph('file') + '案卷';
}
function passage(t, n) {
  const hit = t.match(/([~^@])(.+?)\1/);
  if (!hit) return t;
  const [, tag, v] = hit;
  let form = v;
  if (tag === '~') {
    if (s.edits[n])
      form = '<span class="changed ' + ['', 'copper', 'bone'][changes[n][0]] + '">' + v + '</span>';
    else if (!lock() && n === 5) {
      form =
        '我已答应' +
        (s.tutor === 0 ? task('point', '赴宴', 'mark start') : '<b class="chosenWord">赴宴</b>') +
        '。' +
        (s.tutor === 1
          ? task('edit', glyph('nib') + '墨痕', 'quick')
          : s.tutor === 2
            ? task('edit', '选批注', 'quick')
            : '');
    } else if (!lock() && n !== 18 && changes[n][0] < allowedPens())
      form = task('edit', glyph('nib') + v, 'mark');
  } else if (tag === '^') {
    if (s.heard[n]) form = '<s>' + v + '</s> ' + task('ask', glyph('tick') + '改口', 'readback');
    else if (!lock()) form = task('ask', glyph('file') + v, 'mark claim');
  } else
    form =
      s.verified.nine || lock()
        ? '<span class="wet">' + chars(v) + '</span>'
        : task('hand:nine', chars(v), 'mark wet');
  return t.replace(hit[0], form);
}
function actionsFor(n) {
  if (lock()) return task('result', '回到结局', 'mark');
  const out = [],
    line = (cmd, label) => out.push(task(cmd, label, 'mark'));
  if (n === 7 && !s.verified.note) line('hand:note', '比对字条与回帖');
  if (n === 10 && !s.fred) line('fred', '请弗雷德取出两家袖样');
  if (n === 15 && !rescued()) {
    if (!s.edits[14]) line('go:14', '回第十四封寄出名册');
    else if (diverted()) line('go:14', '追查正门的回令');
    else line('go:8', '回第八封找近路');
  }
  if (n === 13 && s.edits[13] && !s.verified.order) line('hand:order', '辨认便条上的笔迹');
  if (n === 14 && s.heard[14] && !s.autopsy) line('autopsy', '请验尸官复验');
  if (n === 14 && s.edits[14] && !rescued() && !diverted()) line('go:8', '回第八封找近路');
  if (n === 16 && !s.edits[13]) line('go:13', '把铜版笔带回第十三封');
  if (n === 16 && s.edits[13] && !s.verified.order) line('go:13', '回第十三封辨认便条');
  if (n === 18) {
    if (!s.edits[17]) line('go:17', '重看骨匣');
    else if (!s.verified.nine) line('go:9', '追查第九封的笔迹');
    else if (!s.edits[18]) line('edit', '在信角设套');
    if (isDeep() && !s.hidden) line('secret', '··· 纸角那一行小字');
  }
  if (s.last >= 9 && s.ghosts[n] && !s.verified['lake' + n])
    out.unshift(task('hand:lake' + n, chars(hiddenLines[n]), 'mark wet foreign'));
  if ((n === 8 || n === 14) && s.last > 15 && rescued()) line('go:15', '重读救援结果');
  if (n === 8 && s.edits[8] && diverted()) line('go:14', '追查冒写的回令');
  if (n < s.last && n >= 5) line('go:' + s.last, '回第' + s.last + '封');
  if (n === 13 && s.verified.order) out.push('便条已核实 · 玛丽亲笔');
  if (n === 14 && s.autopsy) line('report', '复验书已签字');
  return out.join(' ');
}
function vigil() {
  const live = rescued();
  const row = Array.from(
    { length: 12 },
    (_, i) => '<i style="--delay:' + (live ? i : 11 - i) * 110 + 'ms"></i>',
  ).join('');
  return (
    '<div class="vigil ' +
    (live ? 'lit' : 'out') +
    '"><span aria-hidden="true">' +
    row +
    '</span><b>' +
    (live ? '十二人归来' : '无人归来') +
    '</b></div>'
  );
}
function render() {
  const n = s.page,
    l = read(n);
  updateBar();
  const left = $('verso'),
    right = $('recto');
  document.body.classList.toggle('sealed', lock());
  const note =
    n === 14 && s.autopsy
      ? '复验书上多了验尸官的签名。刀是人死以后才刺进去的。'
      : s.heard[n] && !(n === 13 && s.edits[13])
        ? findings[n]
        : l.memo;
  left.innerHTML =
    '<span class="ribbon">' +
    glyph('crest') +
    '</span><div class="plateHeading">H A N W I C K</div>' +
    (n === 8 && s.edits[8] ? mapSketch() : n === 13 && s.edits[13] ? orderSlip() : plate(l.img)) +
    (n === 15 ? vigil() : '<div class="caption">' + l.cap + '</div>') +
    '<p class="memo"><b>维尔手记</b>' +
    note +
    '</p>';
  right.innerHTML =
    '<div class="tabline"><span class="number">LETTER &nbsp;' +
    roman[n] +
    '</span><span>' +
    date(n) +
    '</span></div><h1>' +
    l.dateTitle +
    '</h1>' +
    fleur +
    '<article>' +
    l.lines.map((t) => '<p>' + passage(t, n) + '</p>').join('') +
    '</article>' +
    '<div class="sign">' +
    john +
    '</div><div class="after">' +
    actionsFor(n) +
    '</div>';
  if (n === 5 && !s.edits[5] && s.tutor === 1 && !s.tips.ink)
    right.querySelector('article').insertAdjacentHTML('beforeend', once('ink', '墨痕能改写一句话'));
  $('folio').innerHTML = pad(n) + ' <small> / 18</small>';
  $('prev').disabled = n <= 1;
  $('next').disabled = (n === 5 && !s.edits[5]) || (lock() && n === s.last);
  $('next').innerHTML = (n === 18 ? '为此案落笔' : '下一封') + glyph('right');
  $('next').classList.toggle('lead', (n === 5 && !!s.edits[5]) || n === 18);
  if (lock()) endPage();
  save();
}
function go(n) {
  n = +n;
  if (!letters[n] || busy || n > s.last + 1 || (n > 5 && !s.edits[5]) || (lock() && n > s.last)) return;
  if (lock()) browsing = true;
  closeSheet();
  noise('turn');
  $('feedback').className = '';
  const first = n > s.last;
  s.last = Math.max(n, s.last);
  s.page = n;
  s.pen = 0;
  if (first && n === 14) bookmark();
  render();
  window.scrollTo(0, 0);
  if (!reduced())
    $('recto').animate(
      [
        { opacity: 0.4, transform: 'rotateY(-6deg)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 340, easing: 'ease-out' },
    );
  if (first && n === 15) flash('伊芙琳寄来了玛丽的铜版笔');
  if (first && n === 17) flash('骨笔落在桌上，纸边湿了一线');
}
commands.go = go;
commands.point = () => {
  if (s.tutor !== 0) return;
  s.tutor = 1;
  noise('wet');
  render();
  $('recto').querySelector('.quick').focus({ preventScroll: true });
};
$('prev').onclick = () => go(s.page - 1);
$('next').onclick = () => {
  if (busy) return;
  s.page === 18 ? finish() : go(s.page + 1);
};
$('sound').onclick = toggleSound;
function penChoices() {
  return (
    '<div class="pens">' +
    pens
      .slice(0, allowedPens())
      .map(([name, type, cost], i) =>
        task(
          'pen:' + i,
          penArt(i) + '<span>' + name + '<small>' + type + '　−' + cost + '</small></span>',
          s.pen === i ? 'choice active' : 'choice',
        ),
      )
      .join('') +
    '</div>'
  );
}
function dispatchPreview() {
  const road = s.edits[8]
    ? '已附汤姆的近路图。'
    : s.heard[11]
      ? '亚瑟会带路。'
      : '巡警还缺近路，可先翻第八封。';
  const seal = sealMethod();
  return (
    road +
    (seal ? '拦下添笔可回墨 10。' : '') +
    (seal === 'sample'
      ? '沿第九封的砂痕封蜡。'
      : seal === 'signed'
        ? '霍夫曼会另签收条，冒写的回令无效。'
        : '末行没封，湖会添字。先辨第九封，或寄出后核对回令。')
  );
}
function dispatchResult() {
  if (!s.edits[14]) return '名册仍在衣袋里。';
  if (diverted()) return '巡警收到改道令。辨认第十四封末行，仍来得及。';
  if (!rescued()) return '名册送到了，但还缺一条近路。';
  const seal =
    s.sealMethod === 'sample'
      ? '封蜡挡住了湿墨'
      : s.sealMethod === 'signed'
        ? '副签保住了原令'
        : s.verified.lake14
          ? '假回令已撤'
          : '原令已送达';
  return seal + (s.edits[8] ? '，巡警按图走柴房。' : '，亚瑟从柴房带路。');
}
function edit() {
  const n = s.page;
  if (!changes[n] || lock() || s.edits[n]) return;
  if (n === 5) {
    s.tutor = 2;
    updateBar();
  }
  const [tool, label, after] = changes[n],
    p = pens[s.pen],
    wrong = tool !== s.pen,
    poor = s.ink < p[2],
    last = s.ink === p[2];
  if (tool >= allowedPens()) return flash('还没有能改这一句的笔。');
  const msg = wrong
    ? '这支笔只能改' + p[1] + '，试试能改' + pens[tool][1] + '的笔。'
    : poor
      ? '墨水不足。回到案卷，找还没有问完的话。'
      : last
        ? '这一笔用尽墨水，信将由湖底那只手写完。'
        : n === 14
          ? dispatchPreview()
          : p[3];
  show(
    n === 18 ? '让它接着写' : '改写第' + n + '封',
    p[0] + ' &nbsp; · &nbsp; 余墨 ' + s.ink,
    (n === 5 ? once('write', '批注会改变后来的信') : '') +
      (allowedPens() > 1 ? penChoices() : '<div class="lone">' + penArt(0) + '</div>') +
      '<blockquote>' +
      oldPhrase(n) +
      '</blockquote>' +
      '<p class="explain">' +
      (n === 18 ? '约定在正午。写一个假时辰，盯住同一行的末尾。' : '') +
      msg +
      '</p>' +
      (wrong ? '' : '<p class="rewritePreview">将写成　' + after + '</p>') +
      '<div class="row">' +
      flat('close', '不改') +
      (wrong
        ? primary('write', '请先换笔', true)
        : poor
          ? primary('dossier', '查看案卷')
          : primary('write', (last ? '确认墨尽 · ' : '') + label + '　−' + p[2])) +
      '</div>',
  );
  save();
}
commands.edit = edit;
commands.pen = (i) => {
  s.pen = +i;
  noise('tap');
  edit();
  const a = document.querySelector('.active .penArt');
  if (a && !reduced())
    a.animate(
      [
        { transform: 'rotate(-360deg)' },
        { transform: 'rotate(-160deg) scale(.9)' },
        { transform: 'none' },
      ],
      { duration: 400, easing: 'ease-out' },
    );
};
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
async function write() {
  const n = s.page;
  if (busy || !changes[n] || s.edits[n] || changes[n][0] !== s.pen) return;
  closeSheet();
  if (!rewrite(n)) {
    render();
    if (lock()) premiere();
    return;
  }
  busy = true;
  $('recto').querySelector('.bubble')?.remove();
  $('direction').textContent = '信上的墨正在流动……';
  $('ink').textContent = s.ink;
  document.body.style.setProperty('--supply', s.ink + '%');
  const before = $('recto').querySelectorAll('article p');
  const i = letters[n][5].findIndex((t) => t.includes('~'));
  const t = before[i];
  const freshLine = read(n).lines[i].replaceAll('~', '');
  const stem = letters[n][5][i].split('~')[0];
  if (!reduced()) {
    $('book').classList.add('inMotion');
    document.querySelector('header').inert = true;
    document.querySelector('footer').inert = true;
    $('book').inert = true;
    t.innerHTML =
      stem +
      '<span class="inking">' +
      chars(oldPhrase(n)) +
      '<i class="spot"></i>' +
      penArt(changes[n][0]) +
      '</span>';
    t.scrollIntoView({ block: 'nearest' });
    noise('tap');
    await delay(300);
    noise('sink');
    t.classList.add('absorb');
    await delay(800);
    noise('pen');
    t.classList.remove('absorb');
    if (n === 5 || n === 13) {
      const surface = $('verso').querySelector('.plate');
      surface.insertAdjacentHTML('beforeend', plate(read(n).img));
      surface.firstElementChild.classList.add('washIn');
    }
    t.innerHTML =
      stem +
      '<span class="stroke changed ' +
      ['', 'copper', 'bone'][changes[n][0]] +
      '">' +
      chars(freshLine.slice(stem.length)) +
      '<i class="tracking">' +
      penArt(changes[n][0]) +
      '</i></span>';
    await delay(1200);
    noise('turn');
    $('book').classList.add('reflow');
    await delay(280);
  }
  render();
  window.scrollTo(0, 0);
  const alien = $('recto').querySelector('.foreign');
  if (alien && !reduced()) alien.style.visibility = 'hidden';
  if (!reduced()) await delay(320);
  $('book').classList.remove('inMotion', 'reflow');
  document.querySelector('header').inert = false;
  document.querySelector('footer').inert = false;
  $('book').inert = false;
  if (alien) {
    alien.style.visibility = '';
    noise('lake');
    alien.classList.add('emerge');
  }
  const protection = n === 14 && s.sealMethod ? '，拦下添笔 +' + s.blockedInk : '';
  flash(
    '墨水 −' + pens[changes[n][0]][2] + protection + '　' + (n === 14 ? dispatchResult() : changes[n][4]),
  );
  busy = false;
}
commands.write = write;
let chosen = null;
function balance(delta, label) {
  const before = s.ink - delta;
  return (
    '<div class="balance ' +
    (delta < 0 ? 'debit' : '') +
    '" role="status"><strong>' +
    glyph('bottle') +
    ' 墨水 ' +
    before +
    ' → ' +
    s.ink +
    '</strong><span>' +
    label +
    '</span></div>'
  );
}
function ask(message = '') {
  const n = s.page,
    w = hearings[n];
  if (!w) return;
  if (s.heard[n]) return confession(n);
  const rally = wetInk === n;
  const intro = rally
    ? balance(-5, '墨未干 · 下一次趁停顿答对，追回 5 点')
    : once('ask', '先选证物，等引文亮起再出示');
  const timing = (windowMs(n) / 1000).toFixed(1);
  show(
    w[0],
    w[2] + '　·　余墨 ' + s.ink + (remembers(n) ? '　·　露丝多停 0.4 秒' : ''),
    intro +
      '<div class="hearing"><div class="portrait">' +
      plate(w[1]) +
      '</div><div><p>' +
      w[3] +
      '</p><blockquote class="lie" id="spoken">' +
      lie(n) +
      '</blockquote></div></div>' +
      '<div class="two">' +
      w[4]
        .map(([name, note], k) =>
          task('select:' + k, '<strong>' + name + '</strong><span>' + note + '</span>', 'choice proof'),
        )
        .join('') +
      '</div>' +
      '<div class="prompt" id="prompt">' +
      (message || '选一件能反驳这句话的证物。') +
      '</div>' +
      '<div class="row">' +
      flat('close', rally ? '放弃追回' : '稍后再问') +
      primary('submit', '出示证物', true) +
      '</div>' +
      '<p class="small">停顿 ' +
      timing +
      ' 秒内答对 +20，其余时间 +8。错证 −5。' +
      (s.ink <= 5 ? '再错一次，墨尽封卷。' : rally ? '离开即干。' : s.errors[n] ? '证人已有戒心。' : '') +
      (n === 14 && !s.edits[14] && !sealMethod() ? '趁停顿追问，可让霍夫曼另签收条。' : '') +
      '</p>',
    'wide',
  );
  chosen = null;
}
commands.ask = () => ask();
commands.select = (k, btn) => {
  all('.proof').forEach((el) => el.classList.toggle('active', el === btn));
  if (chosen) {
    chosen.k = +k;
    content.querySelector('[data-do=submit]').focus({ preventScroll: true });
    return;
  }
  stop();
  const p = s.page,
    t = windowMs(p);
  chosen = { k: +k, start: performance.now() + 1200 };
  const speech = $('spoken'),
    hint = $('prompt'),
    action = content.querySelector('[data-do=submit]');
  action.disabled = false;
  const rally = wetInk === p;
  hint.textContent = rally ? '等引文亮起，追回刚才的墨。' : '等引文亮起，或直接出示。';
  action.scrollIntoView({ block: 'nearest' });
  action.focus({ preventScroll: true });
  let fired = false,
    tick;
  function windowCue() {
    if (!chosen) return;
    const elapsed = performance.now() - chosen.start;
    if (elapsed >= t) {
      hint.textContent = rally ? '墨已干。答对仍可得口供和 8 点墨。' : '仍可出示，关键口供不会漏掉。';
      hint.style.removeProperty('--wait');
      action.textContent = '出示证物';
      hint.classList.remove('live');
      speech.classList.remove('pause');
      return;
    }
    if (elapsed >= 0 && !fired) {
      fired = true;
      noise('tap');
      speech.classList.add('pause');
      hint.textContent = rally ? '现在出示 · 追回 5 点！' : '现在出示！';
      hint.classList.add('live');
      action.textContent = rally ? '趁墨未干' : '趁停顿出示';
    }
    if (fired) hint.style.setProperty('--wait', clamp(100 - (elapsed / t) * 100) + '%');
    else hint.style.setProperty('--wait', clamp(100 + elapsed / 12) + '%');
    tick = requestAnimationFrame(windowCue);
  }
  tick = requestAnimationFrame(windowCue);
  cancelClock = () => {
    cancelAnimationFrame(tick);
    speech.classList.remove('pause');
    hint.style.removeProperty('--wait');
    chosen = null;
  };
};
commands.submit = () => {
  if (!chosen) return;
  const n = s.page,
    t = performance.now() - chosen.start;
  const perfect = t >= 0 && t < windowMs(n),
    k = chosen.k;
  stop();
  const rally = wetInk === n && perfect;
  const amount = answer(n, k, perfect);
  if (lock()) {
    closeSheet();
    noise('dry');
    render();
    premiere();
    return;
  }
  render();
  if (amount < 0) {
    noise('dry');
    ask(hearings[n][8]);
    modal.classList.add('avoid');
    return;
  }
  noise('stamp');
  confession(n, amount, rally);
};
function confession(n, amount, rally) {
  const w = hearings[n],
    perfect = s.heard[n] === 2;
  const next = n === 14 && !s.autopsy ? primary('autopsy', '申请复验') : flat('close', '回到信上');
  show(
    w[0],
    amount == null ? '口供原件' : perfect ? '当场戳穿' : '核对属实',
    (amount == null
      ? ''
      : balance(
          amount,
          (rally ? '追回 5 点　·　' : '') +
            '口供 +' +
            (amount - (rally ? 5 : 0)) +
            (s.ink === 100 ? '　墨瓶已满' : ''),
        )) +
      (n === 6 && perfect && !s.heard[13]
        ? '<p class="small">露丝收起了损耗单。下一次面对你，她会多停 0.4 秒。</p>'
        : '') +
      (n === 14 && perfect && !s.edits[14] && !s.verified.nine
        ? '<p class="small">霍夫曼答应另签收条。寄出名册时，他会拦下冒写的命令。</p>'
        : '') +
      '<div class="hearing"><div class="portrait">' +
      plate(w[1]) +
      '</div><div><s>' +
      lie(n) +
      '</s><p>“' +
      w[6] +
      '”</p></div></div>' +
      (perfect
        ? '<blockquote>' + (w[1] === 8 ? '她' : '他') + '又补了一句<br>“' + w[7] + '”</blockquote>'
        : '') +
      '<div class="signed">' +
      w[4][w[5]][0] +
      '　·　已核实</div><div class="row">' +
      next +
      '</div>',
    'wide admission' + (perfect ? ' perfect' : ''),
  );
}
commands.autopsy = () => {
  if (!s.heard[14] || s.autopsy || lock()) return;
  s.autopsy = true;
  const v = gift('autopsy', 12);
  truth();
  render();
  commands.report(v);
};
commands.report = (v) => {
  show(
    '验尸官的复函',
    v == null ? '验尸官签字原件' : '复验确认　墨水 +' + v,
    '<blockquote>胃中残留与洋地黄一致。胸口刀伤在死后形成。现有检材不足以断定死因。</blockquote><p>只凭玫瑰刀，不能把刀的主人写成凶手。</p><div class="row">' +
      flat('close', '收好复函') +
      '</div>',
  );
};

// Samples come from pages that have already arrived. The player compares them in place.
function hand(id, msg = '') {
  if (s.verified[id] || lock()) return;
  const h = hands[id] || hands.blot;
  const specimen = id.startsWith('lake') ? hiddenLines[+id.slice(4)] : h[1];
  show(
    h[0],
    '笔迹鉴定　·　核准 +' + handValue(id) + (s.rejected[id] ? '　已扣损耗' : '　首次误认少得 2 点'),
    once('hand', '比笔锋，再看墨层') +
      '<div class="specimen">' +
      scriptSample(h[4]) +
      '<span>' +
      specimen +
      '</span></div><p>' +
      h[2] +
      '</p>' +
      '<p class="explain">把这行字和哪一份笔迹对照？</p><div class="samples">' +
      h[3]
        .map((i) =>
          task(
            'match:' + id + '-' + i,
            scriptSample(i) +
              '<b>' +
              ['伯父签名', '夫人请帖', '报失簿', '伊芙琳书签', '管家附笺', '里昂回帖', '来历不明的湿墨'][
                i
              ] +
              '</b><small>' +
              traits[i] +
              '</small>',
            'choice',
            !!s.rejected[id]?.includes(i),
          ),
        )
        .join('') +
      '</div>' +
      '<p class="explain" role="status">' +
      msg +
      '</p>',
    'wide',
  );
}
commands.fred = () => {
  if (s.fred || s.page !== 10 || lock()) return;
  s.fred = true;
  const v = gift('fred', 6);
  render();
  show(
    '弗雷德',
    '关键证言　墨水 +' + v,
    '<div class="hearing"><div class="portrait">' +
      plate(15) +
      '</div><p>“我是管家，两家的袍子都由我保管。先生，把领口遮住，连我都分不出来。”</p></div>' +
      sleevePair() +
      '<div class="row">' +
      flat('close', '记下证词') +
      '</div>',
  );
};
commands.hand = (id) => hand(id);
commands.match = (key) => {
  const [id, k] = key.split('-'),
    h = hands[id] || hands.blot;
  const previous = handValue(id);
  const v = identify(id, +k);
  if (v === false) {
    noise('dry');
    hand(
      id,
      (previous !== handValue(id) ? '纸面擦薄了，少回 2 点墨。' : '不再扣墨。') +
        '这份样本' +
        traits[+k] +
        '，与原迹不合。',
    );
    const warning = content.querySelector('[role=status]');
    warning.scrollIntoView({ block: 'nearest' });
    return;
  }
  if (v == null) return;
  noise('wet');
  render();
  show(
    handNames[h[4]] + '的笔迹',
    '核验完成　墨水 +' + v,
    '<blockquote>' +
      h[5] +
      '</blockquote>' +
      (id === 'lake14' ? '<p>' + dispatchResult() + '</p>' : '') +
      (id === 'nine' && !s.edits[14]
        ? '<p>维尔学会了沿砂痕封蜡。此后寄出名册，湖便无法添写回令。</p>'
        : '') +
      (id === 'lake18' ? '<p>正午没有改，暗处那只手却急着把假时辰认了下来。它在读我的批注。</p>' : '') +
      (s.sight
        ? once('sight', '灵视越高，湖也越常回笔') + '<p class="small">灵视 ' + s.sight + ' / 100</p>'
        : '') +
      '<div class="row">' +
      flat('close', '回到信上') +
      '</div>',
  );
};
commands.secret = () => {
  if (!isDeep()) return;
  s.hidden = true;
  render();
  show(
    '第一封的落款',
    '纸角 · 透光处',
    '<p>我把第九封叠在最早的家书底下。一粒砂穿过两张纸，正落在“约翰”的末笔上。</p>' +
      '<blockquote class="wet">维尔。他教你写名字那年，我也在学。</blockquote>' +
      '<p>伯父在第九封才发觉，湖底那东西一直借他的笔写信。最早那封叫他把鹅毛笔留给我的话，也向左斜。</p>' +
      '<div class="row">' +
      flat('go:1', '重看第一封') +
      primary('close', '合上纸角') +
      '</div>',
  );
};
function historySheet() {
  show(
    '维尔的手记',
    '引导记录',
    s.history
      .slice()
      .reverse()
      .map(([n, line]) => task('go:' + n, '<small>' + pad(n) + '</small> ' + esc(line), 'choice entry'))
      .join(''),
  );
}
$('guide').onclick = historySheet;
function directory() {
  show(
    '家书十八封',
    '往来信札',
    '<div class="contents">' +
      letters
        .slice(1)
        .map(([d, t], i) => {
          const n = i + 1,
            done = !!s.edits[n];
          return task(
            'go:' + n,
            '<small>' +
              d +
              '</small> ' +
              (n <= s.last ? t : '未拆封') +
              (done ? glyph('nib') : '') +
              (s.last >= 9 && s.ghosts[n] && !s.verified['lake' + n] ? '<span class="dot"></span>' : ''),
            'choice' + (s.page === n ? ' active' : ''),
            n > s.last,
          );
        })
        .join('') +
      '<div class="row">' +
      flat('history', '引导记录') +
      flat('close', '合上目录') +
      '</div>',
    'wide',
  );
}
$('letters').onclick = directory;
commands.history = historySheet;
function tools() {
  const offer = pens
    .slice(0, allowedPens())
    .map(
      ([name, type, cost, desc], i) =>
        '<div class="toolLine">' +
        penArt(i) +
        '<div><strong>' +
        name +
        '　·　' +
        type +
        '　−' +
        cost +
        '</strong><br>' +
        desc +
        '</div></div>',
    )
    .join('');
  show(
    '墨水 ' + s.ink + ' / 100',
    '维尔的笔匣',
    offer +
      '<p>点信上的紫字，依照疑点改写或出示证物。每句只能改一次。核实口供和笔迹能补墨。最后一滴用完，湖会替你写下结局。</p>' +
      (s.sight || nearLake()
        ? '<blockquote>灵视 ' +
          s.sight +
          ' / 100' +
          (s.edits[17] ? '　理智 ' + s.sanity + '　暴露 ' + s.exposure : '') +
          '<br>灵视越高，越容易看见信角的字，也越容易被湖看见。</blockquote>'
        : '') +
      '<div class="row">' +
      flat('dossier', '查阅案卷') +
      flat('close', '收起') +
      '</div>',
  );
}
$('reserve').onclick = tools;
function dossier() {
  const entries = [];
  const add = (n, title, text) => {
    if (n <= s.last)
      entries.push(
        task(
          'go:' + n,
          '<strong>第 ' + n + ' 封　' + title + '</strong><span>' + text + '</span>',
          'choice proof entry',
        ),
      );
  };
  for (let n = 5; n <= s.last; n++) {
    if (s.edits[n]) add(n, pens[changes[n][0]][0], '<s>' + oldPhrase(n) + '</s>　' + changes[n][2]);
    if (hearings[n]) add(n, hearings[n][0], s.heard[n] ? findings[n] : hearings[n][3]);
    if (n === 7) add(n, '两折的纸条', s.verified.note ? hands.note[5] : '笔迹与谁的回帖相近？');
    if (n === 9) add(n, '湿墨', s.verified.nine ? hands.nine[5] : '谁写了不合称呼的那句？');
    if (n === 10) add(n, '黑布与刀', s.fred ? '弗雷德确认两家共用袖纹。' : '这片袖口能认出谁？');
    if (n === 13 && s.last >= 15)
      add(13, '伊芙琳的便条', s.verified.order ? hands.order[5] : '能让她相信伯父吗？');
    if (n === 14 && s.edits[14]) add(n, '巡警的去向', dispatchResult());
    if (n === 14)
      add(n, '复验', s.autopsy ? '刀伤在死后，胃中检出洋地黄，死因仍待查。' : '谁能补上验尸栏的签字？');
    if (s.last >= 9 && s.ghosts[n])
      add(n, s.verified['lake' + n] ? '已辨明 · 湖底添笔' : '待辨明的湿字', hiddenLines[n]);
  }
  show(
    '维尔的案卷',
    '随信归档',
    '<p>点一项回到原信。墨痕和证言都留在原处。</p>' +
      entries.reverse().join('') +
      (entries.length ? '' : '<p>还没有收进来的证言。先看第五封末尾。</p>') +
      '<div class="row">' +
      flat('history', '引导记录') +
      flat('close', '回到信上') +
      '</div>',
    'wide',
  );
}
$('records').onclick = dossier;
commands.dossier = dossier;
function settings() {
  show(
    '卷宗设置',
    'The Hanwick Casebook VI · 6.1.0',
    '<p>' +
      (storageOK ? '自动保存于本机　·　已拆第 ' + s.last + ' 封' : '存档不可用。关闭页面会丢失进度。') +
      '</p>' +
      '<label class="control"><input type="checkbox" id="motion" ' +
      (s.reduce ? 'checked' : '') +
      '> 减少动态效果</label>' +
      '<p class="small">声音默认关闭。按 Esc 可合上纸页。质询时错过停顿也能核实证词。</p>' +
      flat('gallery', '尾声放映室　' + s.ends.length + ' / 12') +
      '<div class="row">' +
      flat('reset', '重新开始') +
      primary('close', '继续读信') +
      '</div>',
  );
  $('motion').onchange = (e) => {
    s.reduce = e.target.checked;
    document.body.classList.toggle('reduce', s.reduce);
    save();
  };
}
$('gear').onclick = settings;
commands.reset = () =>
  show(
    '重新拆信？',
    '重开卷宗',
    '<p>本次改写和证词会清空。已经读过的结局会保留。</p><div class="row">' +
      flat('close', '取消') +
      primary('clear', '确认重新开始') +
      '</div>',
  );
commands.clear = () => {
  closeSheet();
  s = { ...fresh(), ends: s.ends, reels: s.reels, reduce: s.reduce };
  browsing = false;
  go(5);
};
function missing() {
  return [
    [11, s.heard[11], '刀的报失日期'],
    [12, s.heard[12], '药剂铺的杯号'],
    [13, s.heard[13], '露丝的目击'],
    [13, s.verified.order, '便条的出处'],
    [14, s.autopsy, '签字复验书'],
  ].filter((t) => !t[1]);
}
function finish() {
  if (lock()) {
    browsing = false;
    return render();
  }
  const gaps = missing();
  const item = (c, label, condition = true) =>
    task('verdict:' + c, label + glyph('right'), 'choice entry', !condition);
  show(
    '给里昂的家人',
    '最后一页　·　一 / 二',
    '<p>霍夫曼把笔录推给我。“这页纸会交到劳伦先生手里。你能在上面写下谁的名字？”</p>' +
      item(0, '把笔录留在家里') +
      item(1, '凭玫瑰刀指认亚瑟持刀') +
      item(2, '只寄复验书，暂不指认', s.autopsy) +
      item(3, '玛丽授意下药，持刀人待查', caseReady()) +
      (gaps.length
        ? '<p class="small">还可回信核实</p><div class="tags">' +
          gaps.map(([n, , t]) => flat('go:' + n, t)).join('') +
          '</div>'
        : '') +
      '<div class="row">' +
      flat('close', '再读一遍') +
      '</div>',
  );
}
commands.finish = finish;
const verdicts = ['留下笔录', '指认亚瑟持刀', '寄出复验书', '指认玛丽授意下药，持刀人待查'];
commands.verdict = (c) => {
  const saved = rescued();
  show(
    '正午的火',
    '最后一页　·　二 / 二',
    '<p>笔录已拟好　·　' +
      verdicts[c] +
      '</p>' +
      (+c === 1 && s.heard[11]
        ? '<p class="conflict">你见过三日的报失簿。签下名字，亚瑟就会被带走。有谁见过他在湖岸持刀？</p>'
        : '') +
      (saved
        ? '<blockquote>十二个人已经过桥。原契只剩这一份。烧了它，原件将无法呈堂。留下它，三十年后，名单上又会有十三个名字。</blockquote>' +
          task('end:2-' + c, '以两家之血合印，焚原契与骨殖', 'choice entry') +
          task('end:1-' + c, '向治安所移交原契，停止破契', 'choice entry')
        : '<blockquote>十二个人没有回来。' +
          (diverted() ? '名册背面有一条冒写的回令。' : '要改变这一夜，得先改钟响以前的安排。') +
          '</blockquote>' +
          '<div class="row">' +
          flat('go:14', '回到钟响以前') +
          primary('end:0-' + c, '接受这一夜') +
          '</div>') +
      '<p class="small">确认后封卷。' +
      (s.bookmark ? '可从第十四封重走另一条路。' : '') +
      '</p><div class="row">' +
      flat('finish', '重拟笔录') +
      flat('close', '暂不封卷') +
      '</div>',
  );
};
let browsing = false;
commands.end = (key) => {
  const [r, c] = key.split('-').map(Number);
  closeSheet();
  seal(r, c);
  noise('stamp');
  render();
  window.scrollTo(0, 0);
  premiere();
};
function endPage() {
  if (browsing) return;
  const { r, c, dry } = s.ending;
  const res = dry
    ? '墨水淹没了钟响前的安排。最后一封里只剩十二个向左倾斜的名字。'
    : [
        '没有人赶在第三声钟前抵达。十二件外套还挂在礼拜堂里。约翰没能独自打开石棺。',
        '十二个人走过柴房后的桥。原契成了治安所的呈堂证物。三十年后的日历上，十月三十日被墨水圈住了。',
        '十二人全部脱险。十一月五日，原契和骨殖在紫杉木火里一同化灰。三日后，黑曜石与余火净去了附在约翰身上的残魂。',
      ][r];
  const crime = dry
    ? '署名那一行留给了水。霍夫曼没有收到维尔的笔录。'
    : [
        '格雷家没有收到笔录。劳伦仍在等一封能告诉他儿子最后见了谁的信。',
        '登记图能认出刀，认不出行凶的人。亚瑟被带去问话。待霍夫曼撤回指控，庄园的证人已经离开了。',
        '验尸官确认刀伤在死后。劳伦终于知道，玫瑰刀解释不了儿子的死。谁动过酒，仍待查明。',
        '七号杯、露丝的目击和亲笔便条连在一起。玛丽授意下药。验尸官确认刀伤在死后。霍夫曼把持刀人一栏留空。',
      ][c];
  $('verso').innerHTML =
    '<div class="plateHeading">E P I L O G U E</div>' +
    filmPrint(dry ? 'dry' : r * 4 + c) +
    '<div class="caption">' +
    (dry ? '最后一滴墨' : rescueLabels[r]) +
    '</div><p class="memo">' +
    (dry
      ? '纸还是湿的。笔尖刮过纸面，没留下一点黑。'
      : s.hidden
        ? '我终于认得落款里的砂了。这一回，我没有替它念出最后一句。'
        : r === 2
          ? '春天，邮差在门外叫了两声。第三声，是伯父亲口叫我的名字。'
          : '我把没念完的家书放回抽屉。第二天，纸角又湿了。') +
    '</p>';
  $('recto').innerHTML =
    '<div class="eyebrow">' +
    (s.ending.first ? '初次收录' : '卷宗封存') +
    '　·　尾声 No. ' +
    pad(r * 4 + c + 1) +
    (dry ? '　异篇' : '') +
    '</div><h1>' +
    conclusionTitles[r][c] +
    '</h1>' +
    fleur +
    (dry ? '<p class="wet">墨已尽。余下的纸页，由湖底那只手写完。</p>' : '') +
    '<div class="sides"><section><h3>救了谁</h3>' +
    res +
    '</section><section><h3>查清了谁</h3>' +
    crime +
    '</section></div><p class="trace">' +
    traceEnding(s.ending) +
    '</p>' +
    '<div class="row endActions">' +
    flat('gallery', '尾声 ' + s.ends.length + '/12') +
    flat('browse', '重读家书') +
    flat('reset', '重新开始') +
    (s.bookmark ? primary('rewind', '回到钟响前') : '') +
    '</div>';
  $('next').disabled = true;
  $('feedback').className = '';
}
commands.browse = () => {
  browsing = true;
  render();
};
commands.result = () => {
  browsing = false;
  render();
};
installCinema();
render();
