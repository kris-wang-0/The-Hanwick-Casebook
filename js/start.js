'use strict';
state = migrate(storage.read(key));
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
  if (state.phase) return phase();
  if (screen === 'MAP' || screen === 'TRAVEL') locations(true);
  else if (screen === 'SCENE' || screen === 'PREVIEW') enterScene(state.scene, screen === 'PREVIEW');
  else if (screen === 'ENDING' && state.ending) finale();
  else if (screen === 'FINAL_CHOICE') state.scene === 13 ? burn() : purify();
  if (state.knock && !state.ending) return knocking();
  if (!layer) return;
  if (layer.kind === 'THREAD') return openThread(layer.id);
  if (layer.kind === 'DEPOSE') return takeDeposition(layer.id, layer.step);
  if (layer.kind === 'GALLERY') return layer.id ? finale(layer.id, true) : gallery();
  if (layer.kind === 'LEDGER') return caseLedger(layer.id);
  if (layer.kind === 'WITNESS') return question(layer.id, layer.line);
  if (layer.kind === 'INQUIRY') return bureau();
  if (layer.kind === 'CARD') return readCard(layer.id);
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
