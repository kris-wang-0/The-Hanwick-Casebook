'use strict';
state = migrate(storage.read(key) || storage.read(previous) || storage.read(legacy));
function restore() {
  const layer = state.layer;
  shut();
  clearStage();
  document.body.classList.remove('haunt');
  const t = state.tab,
    screen = state.screen;
  showPage(state.page, false);
  board();
  if (t === 0 || t === 2) tab(t);
  if (state.phase && state.phase !== 'night') return phase();
  if (screen === 'MAP' || screen === 'TRAVEL') locations(true);
  else if (screen === 'SCENE' || screen === 'PREVIEW') enterScene(state.scene, screen === 'PREVIEW');
  else if (screen === 'ENDING' && state.ending) finale();
  else if (screen === 'FINAL_CHOICE') {
    if (state.scene === 13) burn();
    else purify();
  }
  if (state.phase === 'night') return phase();
  if (!layer) return;
  const { kind, i, j, id } = layer;
  if (kind === 'DIALOGUE') {
    if (i != null) converse(i, layer.second);
    else speech(layer.n, layer.line, layer.alt, layer.title);
  } else if (kind === 'FAMILY') familyItem(j);
  else if (kind === 'INVESTIGATION') investigate(i, j, false, true);
  else if (kind === 'EVIDENCE_BOARD') notes();
  else if (kind === 'LEDGER') caseLedger(layer.fromNotes ? notes : null, layer.index);
  else if (kind === 'GALLERY') {
    if (id) finale(id, true);
    else gallery();
  }
}
function size() {
  paint();
  paper();
  overflow();
}
let resizeId;
window.addEventListener('resize', () => {
  clearTimeout(resizeId);
  resizeId = setTimeout(size, 105);
});
document.body.style.setProperty('--entity', 'url("' + asset('portraits/23') + '")');
restore();
setInterval(tick, 150);
paint();
setTimeout(() => requestAnimationFrame(mist), 260);
if (!stored) toast('此浏览器无法保留存档');
document.fonts.ready.then(overflow);
