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
  $('close').hidden = fixed;
  modal.className = '';
  modal.oncancel = (e) => {
    if (fixed) e.preventDefault();
    else if (state.layer) rememberLayer(null);
  };
  inside.innerHTML =
    '<span class="en">' +
    caption +
    '</span><h2>' +
    head +
    '</h2>' +
    content +
    '<div class="options"></div>';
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
  $('today').textContent = dates(
    s.ending ? s.endDate : ['choice', 'detail'].includes(s.phase) ? '10.30' : letters[s.at][0],
  );
  $('progress').textContent = pad(s.at + 1) + ' / 18';
  meter('oil', s.oil);
  meter('san', s.san);
  meter('sight', s.sight);
  conditions();
  $('shadow').className = s.sight >= 42 ? 'on' : '';
  $('act').innerHTML = ornament + ['第一幕 · 读信', '第二幕 · 查案', '第三幕 · 月圆'][a] + ornament;
  $('act').lastChild.style.transform = 'scaleX(-1)';
  $('sub').textContent = ['The Letters', 'The Inquiry', 'The Full Moon'][a];
  $('sites').innerHTML = icon('map') + (a === 1 && !s.ending ? '调查地点' : '汉威克地图');
  $('sites').disabled = false;
  let left = mainEvidenceLeft();
  $('next').innerHTML =
    (s.ending
      ? '查看结局'
      : s.page < s.at
        ? '返回最新信札'
        : a === 1 && left
          ? '前往调查'
          : s.at === 14
            ? '赴月圆之约'
            : s.at === 15
              ? '开启石棺'
              : s.at === 17
                ? '重临冷月湖'
                : '阅读下一封') + icon('arrow');
  $('hint').innerHTML =
    icon('hour') +
    (s.ending
      ? '卷宗已封存'
      : a === 0
        ? '替伯母读信，留意异样'
        : a === 1
          ? left
            ? '再查 ' + left + ' 处，等候来信'
            : '整理线索，核对推断'
          : '月圆之后，雾锁全镇');
}
function directory() {
  $('letters').innerHTML = letters
    .map(
      (l, i) =>
        '<button class="entry ' +
        (i === state.page ? 'active' : '') +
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
  rows.forEach((b, i) => (b.onclick = () => showPage(i)));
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
function renderText() {
  let l = letters[state.page],
    snips = state.cards.filter((c) => c.page === state.page).map((c) => c.text);
  $('number').textContent = 'No. ' + pad(state.page + 1);
  $('title').textContent = l[1];
  let text = l.slice(2);
  if (state.page === 15 && state.detail) text.splice(2, 0, state.detail);
  $('letter').innerHTML =
    text
      .map((t) => {
        let mask = Array(t.length).fill(false);
        for (let str of snips)
          for (let part of str.split(/\n+/)) {
            if (!part) continue;
            let at = t.indexOf(part);
            if (at >= 0) mask.fill(true, at, at + part.length);
          }
        return (
          '<p>' +
          t
            .split('')
            .map(
              (v, j) =>
                (mask[j] && !mask[j - 1] ? '<mark>' : '') +
                esc(v) +
                (mask[j] && !mask[j + 1] ? '</mark>' : ''),
            )
            .join('') +
          '</p>'
        );
      })
      .join('') + (state.sight >= 55 ? '<p id="extra">你怎么把我的名字也念出来了。</p>' : '');
  $('sign').innerHTML =
    (state.page === 17 ? '维尔 · 史考特' : (state.page < 9 ? '永远爱你的，' : '约翰 · 史考特') + john) +
    '<time>' +
    dates(l[0]) +
    '</time>';
  renderInferenceGuide();
  overflow();
}
function showPage(i, fade = true) {
  state.page = i;
  tab(1);
  hud();
  directory();
  renderText();
  $('read').scrollTop = 0;
  if (!state.reduce && fade) $('read').animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 560 });
  $('pick').hidden = true;
}
