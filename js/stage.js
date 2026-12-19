const stage = $('stage');
let sceneToken = 0;
function clearStage() {
  ++sceneToken;
  document.body.classList.remove('haunt');
  stage.hidden = true;
  stage.className = '';
  stage.innerHTML = '';
  document.body.classList.remove('away');
  $('app').inert = false;
}
function openStage(mode, contents) {
  shut();
  clearStage();
  getSelection().removeAllRanges();
  $('pick').hidden = true;
  document.body.classList.add('away');
  $('app').inert = true;
  stage.hidden = false;
  stage.className = mode;
  stage.innerHTML = contents;
  window.scrollTo(0, 0);
  const first = stage.querySelector('h2');
  if (first) {
    first.tabIndex = -1;
    first.focus({ preventScroll: true });
  }
  return sceneToken;
}
function desk() {
  shut();
  clearStage();
  state.screen = 'DESK';
  state.scene = -1;
  state.target = null;
  state.selected = null;
  hud();
  board();
  tab(1);
  renderText();
  directory();
  save();
}
function stageHeader(title, caption) {
  return (
    '<div class="stageHead"><button class="outline" id="backDesk">' +
    icon('book') +
    '回到书桌</button><div><small>' +
    caption +
    '</small><h2>' +
    title +
    '</h2></div><div id="metersCopy"></div></div>'
  );
}
function bindHead() {
  $('backDesk').onclick = desk;
  conditions();
}
function viewFx(type) {
  return (
    '<div class="atmos ' +
    type +
    '" aria-hidden="true"><div class="haze"></div><div class="rain"></div><div class="aura"></div><div class="glints">' +
    times(
      21,
      (i) =>
        '<i style="--n:' + i + ';left:' + ((19 * i + 3) % 100) + '%;top:' + ((37 * i) % 90) + '%"></i>',
    ) +
    '</div></div>'
  );
}
function glass(i, canvas, points) {
  for (let [x, y, r] of points)
    canvas.insertAdjacentHTML(
      'beforeend',
      '<i class="light" style="left:' +
        x +
        '%;top:' +
        y +
        '%;width:' +
        r +
        '%;animation-delay:-' +
        (x % 4) +
        's"></i>',
    );
}
function foreground(container, url, cut) {
  let layer = document.createElement('div');
  layer.className = 'front';
  layer.style.backgroundImage = 'url("' + url + '")';
  layer.style.clipPath = 'polygon(' + cut + ')';
  container.append(layer);
}
function parallax(container) {
  container.onpointermove = (e) => {
    if (state.reduce || e.pointerType === 'touch') return;
    let r = container.getBoundingClientRect();
    container.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5) * 9 + 'px');
    container.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5) * 6 + 'px');
  };
}
function actionBar(id, buttons) {
  let bar = $(id);
  bar.textContent = '';
  for (let [text, action, style = 'outline', disabled = false] of buttons) {
    let b = document.createElement('button');
    b.className = style;
    b.textContent = text;
    b.disabled = !!disabled;
    b.onclick = action;
    bar.append(b);
  }
}
