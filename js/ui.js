let toastId;
function toast(t) {
  $('tip').textContent = t;
  $('tip').className = 'on';
  clearTimeout(toastId);
  toastId = setTimeout(() => ($('tip').className = ''), 2600);
}
const modal = $('dlg'),
  inside = $('inside');
// Transient layers sit above the physical location. Replay them without paying twice.
function rememberLayer(kind, detail = {}) {
  state.layer = kind ? { kind, ...detail } : null;
  save();
}
function shut() {
  if (state.layer) rememberLayer(null);
  modal.close();
}
function popup(head, caption, content, actions = [], fixed = false) {
  if (state.layer) rememberLayer(null);
  $('close').hidden = fixed;
  modal.className = '';
  modal.oncancel = (e) => {
    if (fixed) e.preventDefault();
    else if (state.layer) rememberLayer(null);
  };
  inside.innerHTML =
    '<span class="en">' + caption + '</span><h2>' + head + '</h2>' + content + '<div class="options"></div>';
  for (let [label, fn, cls = 'outline', disabled = false] of actions) {
    let b = document.createElement('button');
    b.className = cls;
    b.textContent = label;
    b.onclick = fn;
    b.disabled = disabled;
    inside.lastChild.append(b);
  }
  if (!modal.open) modal.showModal();
  else if (fixed && inside.querySelector('button'))
    inside.querySelector('button').focus({ preventScroll: true });
  inside.scrollTop = 0;
}
$('close').onclick = shut;
function tab(n) {
  state.tab = n;
  save();
  document.querySelector('main').dataset.tab = n;
  all('#tabs button').forEach((b, i) => b.classList.toggle('on', i == n));
  if (n === 1) {
    paper();
    overflow();
  }
}
all('#tabs button').forEach((b, i) => (b.onclick = () => tab(i)));
function act() {
  return state.at < 9
    ? 0
    : state.at < 15 &&
        !['choice', 'detail'].includes(state.phase) &&
        (!state.ending || state.ending === 'eyes')
      ? 1
      : 2;
}
function meter(id, n) {
  let el = $(id);
  el.innerHTML = times(
    10,
    (i) =>
      '<b class="' +
      (n > i * 10 ? 'live' : '') +
      '" style="opacity:' +
      (n > i * 10 ? Math.min(1, (n - i * 10) / 10 + 0.15) : 1) +
      '"></b>',
  );
  el.title = n + ' / 100';
  el.setAttribute('aria-valuenow', n);
}
function hud() {
  let a = act(),
    s = state;
  document.body.classList.toggle('prologue', a === 0 && !s.ending);
  $('today').textContent = dates(
    s.ending ? s.endDate : ['choice', 'detail'].includes(s.phase) ? '10.30' : letters[s.at][0],
  );
  $('progress').textContent = pad(s.at + 1) + ' / 18';
  meter('oil', s.oil);
  meter('san', s.san);
  meter('sight', s.sight);
  conditions();
  $('shadow').className = tainted() && !s.calm ? 'on' : '';
  $('act').innerHTML = ornament + ['第一幕 · 两份昨日', '第二幕 · 活人的证词', '第三幕 · 沉钟'][a] + ornament;
  $('act').lastChild.style.transform = 'scaleX(-1)';
  $('sub').textContent = s.ending ? '卷宗封存 · 查阅双结算' : promptLine();
  $('sites').innerHTML = icon('map') + (a === 1 && !s.ending ? '提灯调查' : '汉威克地图');
  $('next').innerHTML =
    (s.ending
      ? '查看结局'
      : s.page < s.at
        ? '返回最新信札'
        : s.at === 14
          ? '赴月圆之约'
          : s.at === 17
            ? '开启石棺'
            : '阅读下一封') + icon('arrow');
  $('mark').disabled = !!s.ending || (s.at > 14 && s.page < 15);
  $('mark').innerHTML =
    icon('pen') + (s.changes[s.page] != null ? '重写批注' : s.page === 0 ? '写给伯父' : '落笔批注');
  $('ledger').hidden = s.at < 9;
  $('total').textContent = '';
  board();
}
function directory() {
  $('letters').innerHTML = letters
    .map(
      (l, i) =>
        '<button class="entry ' +
        (i === state.page
          ? 'active'
          : state.unread?.includes(i)
            ? 'revised'
            : state.changes[i] != null
              ? 'marked'
              : '') +
        '" ' +
        (i > state.at ? 'disabled' : '') +
        '><span>' +
        pad(i + 1) +
        '</span>' +
        (i > state.at ? '尚未收到' : l[1]) +
        icon(i > state.at ? 'lock' : i === state.page ? 'pen' : 'open') +
        '</button>',
    )
    .join('');
  let rows = all('.entry');
  rows.forEach((b, i) => {
    b.onclick = () => showPage(i);
    const id = forkAt(i);
    if (id && state.threads[id]) {
      b.classList.add('forkEntry');
      b.title = '两份昨日 · ' + forks[id].name;
    }
  });
  let list = $('letters'),
    b = rows[state.page];
  if (list.offsetHeight) {
    let y = b.offsetTop - list.offsetTop;
    if (y < list.scrollTop || y + b.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = Math.max(0, y - list.clientHeight / 2);
  }
}
$('down').onclick = () => {
  let l = $('letters');
  l.scrollTo({
    top: l.scrollTop + l.clientHeight >= l.scrollHeight - 3 ? 0 : l.scrollTop + l.clientHeight * 0.8,
    behavior: 'smooth',
  });
};
function overflow() {
  let r = $('read');
  r.classList.toggle('overflowing', r.scrollHeight > r.clientHeight + 2);
}
function showPage(i, fade = true) {
  state.page = i;
  state.unread = state.unread?.filter((n) => n !== i) || [];
  recordHistory();
  tab(1);
  hud();
  directory();
  renderText();
  $('read').scrollTop = 0;
  if (!state.reduce && fade) $('read').animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 560 });
  $('pick').hidden = true;
}
