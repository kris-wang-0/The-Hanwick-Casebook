// Survey coordinates are measured on the hand-painted 1000 × 563 plate.
// Nodes 0–10 are the interactive sites. The approach to the island is by ferry.
const nodes = [
  [354, 248],
  [232, 174],
  [97, 193],
  [383, 157],
  [549, 468],
  [853, 438],
  [201, 420],
  [311, 432],
  [106, 487],
  [842, 175],
  [886, 175],
  [310, 523],
  [316, 466],
  [270, 450],
  [397, 429],
  [469, 369],
  [447, 315],
  [393, 285],
  [407, 259],
  [426, 225],
  [445, 197],
  [398, 166],
  [378, 184],
  [328, 166],
  [187, 196],
  [119, 191],
  [487, 282],
  [533, 303],
  [583, 311],
  [657, 305],
  [727, 268],
  [774, 227],
  [802, 203],
  [817, 181],
  [448, 441],
  [513, 469],
  [618, 468],
  [704, 459],
  [758, 444],
  [167, 452],
  [309, 213],
  [276, 193],
  [848, 150],
  [874, 155],
  [472, 310],
  [462, 406],
];
const roads = [
  [11, 12, 13, 6],
  [13, 39, 8],
  [12, 7],
  [7, 14],
  [12, 14, 15, 16, 17, 18, 0, 40, 41, 1, 24, 25, 2],
  [18, 19, 20, 21, 3],
  [16, 44, 26, 27, 28, 29, 30, 31, 32, 33, 9, 42, 43, 10],
  [14, 34, 35, 4, 36, 37, 38, 5],
];
const adjacent = nodes.map(() => []);
for (let road of roads)
  road.slice(1).forEach((b, i) => {
    let a = road[i];
    adjacent[a].push(b);
    adjacent[b].push(a);
  });
function routeTo(origin, goal) {
  let queue = [[origin]],
    done = new Set([origin]);
  while (queue.length) {
    let path = queue.shift(),
      last = path.at(-1);
    if (last === goal) return path;
    for (let n of adjacent[last])
      if (!done.has(n)) {
        queue.push([...path, n]);
        done.add(n);
      }
  }
  throw Error('未连接的道路');
}
const pins = [
  [336, 215],
  [208, 74],
  [84, 128],
  [386, 110],
  [567, 423],
  [861, 382],
  [172, 347],
  [316, 389],
  [85, 400],
  [806, 101],
  [918, 56],
];
let camera, tripDone;
function canVisit(i) {
  return !state.ending && act() === 1 && state.at >= sites[i][2];
}
// A letter needs one more main exhibit than its predecessor. Unsearched sites
// are a separate count, and only the last invitation mentions the ritual.
function mainEvidenceLeft() {
  return Math.max(0, state.at - 8 - state.visited.length);
}
// Preview crops use the same outdoor painting as the atlas. Do not load the
// scene, actor, clue names or inspection controls until the visit is unlocked.
const viewpoints = [
  [30, 35], [17, 20], [9, 31], [37, 23], [55, 80], [86, 73],
  [16, 62], [34, 69], [8, 77], [83, 17], [91, 13],
];
function previewLocation(i, title) {
  const date = letters[sites[i][2]][0];
  const open = state.ending || act() === 2 ? '卷宗已封存' : dates(date) + '开放调查';
  openStage(
    'exterior',
    stageHeader(title, '汉威克镇 · 外景预览') +
      '<div class="theatre"><div id="frame"><div class="mapart"></div>' +
      viewFx('outside') +
      '</div><button id="observe" class="outline"></button></div>' +
      '<div class="dock"><div><strong>外景预览 · 不耗灯火</strong><p>' +
      open +
      '</p></div><div id="choices"></div></div>',
  );
  bindHead();
  actionBar('choices', [['返回地图', () => locations(), 'primary']]);
  const art = stage.querySelector('.mapart');
  let close = false;
  function focus() {
    const scale = close ? 3.8 : 2.2;
    const axis = (v) => clamp((v * scale - 50) / (scale - 1)) + '%';
    art.style.backgroundSize = scale * 100 + '%';
    art.style.backgroundPosition = viewpoints[i].map(axis).join(' ');
    $('observe').textContent = close ? '缩小外景' : '放大外景';
  }
  $('observe').onclick = () => {
    close = !close;
    focus();
  };
  focus();
  save();
}
function mapProgress() {
  const left = mainEvidenceLeft();
  const waiting = sites.filter((_, i) => canVisit(i) && !state.visited.includes(i)).length;
  const locked = sites.length - state.visited.length - waiting;
  const eve = state.at === 14;
  const goal = eve ? '赴约' : '推进来信';
  const next = left ? '再取 ' + left + ' 件主证' + goal : eve ? '可赴约' : '可回书桌收信';
  return (
    '<div class="mapProgress"><strong>已取证 ' + state.visited.length + ' / ' + sites.length +
    '</strong><p>' + next +
    (eve ? ' · 焚骨 ' + [0, 1, 2].filter(ready).length + ' / 3' : '') +
    '</p><p>剩余可查 ' + waiting + ' 处' +
    (locked ? ' · 未开放 ' + locked + ' 处' : '') +
    '</p></div>'
  );
}
function mapHint(i) {
  if (i === 0 && state.at >= 11) {
    if (!hasWitness('register')) return '伊芙琳带来了名册。';
    if (!hasWitness('motive')) return '还可向伊芙琳追问名册上的人。';
  }
  if (i === 3 && hasWitness('register') && !state.promise) return '可给亚瑟看看名册。';
  if (i === 7 && state.visited.includes(7)) {
    if (!hasWitness('maid')) return '找霍夫曼查看女仆证言。';
    if (state.seen['4-3'] && !hasWitness('followup')) return '可向女仆追问湖边的身影。';
  }
  if ((i === 4 || i === 7) && exhibits.some((n) => state.visited.includes(n) && !state.submitted.includes(n)))
    return '可向霍夫曼提交物证。';
  return places[i].hint;
}
function locations(resume = false) {
  const active = act() === 1 && !state.ending;
  const isNew = (i) => canVisit(i) && state.at === sites[i][2] && !state.trips.includes(i);
  let selected = resume === true ? state.selected : null;
  let start = resume === true && state.screen === 'TRAVEL' ? state.target : null;
  state.screen = 'MAP';
  state.scene = -1;
  if (start === null) state.selected = null;
  let token = openStage(
    'atlas',
    stageHeader('汉威克镇', 'Hanwick  ·  ' + letters[state.at][0] + '  /  1896') +
      '<div id="viewport"><div id="plate"><div class="mapart"></div><div class="water"></div><div class="tree"></div>' +
      viewFx('outside') +
      '<svg class="route" viewBox="0 0 1000 563"><polyline id="trail" fill="none" stroke="#ffdd8e" stroke-width="2.3" stroke-dasharray="5 4"/></svg>' +
      '<div id="walker"><div class="sprite"></div><i></i><small></small></div><div id="raven"></div><div id="pins"></div></div>' +
      '<div class="zoom"><button id="plus" aria-label="放大地图">＋</button><button id="minus" aria-label="缩小地图">−</button><button id="centre" aria-label="定位约翰">' +
      icon('pin') +
      '</button></div></div>' +
      '<div class="dock"><div class="mapInfo" id="mapInfo"></div><div id="mapActs"></div></div>',
  );
  bindHead();
  let plate = $('plate'),
    vp = $('viewport'),
    walker = $('walker');
  camera = { zoom: 1, x: 500, y: 281.5, w: 0, fit: 1 };
  let cam = camera;
  function placeMap() {
    let w = vp.clientWidth,
      h = vp.clientHeight;
    cam.fit = Math.min(w / 1000, h / 563);
    cam.w = cam.fit * cam.zoom;
    let scale = cam.w;
    cam.x = scale * 1000 <= w ? 500 : clamp(cam.x, w / (2 * scale), 1000 - w / (2 * scale));
    cam.y = scale * 563 <= h ? 281.5 : clamp(cam.y, h / (2 * scale), 563 - h / (2 * scale));
    plate.style.width = 1000 * scale + 'px';
    plate.style.height = 563 * scale + 'px';
    plate.style.transform =
      'translate(' + (w / 2 - scale * cam.x) + 'px,' + (h / 2 - scale * cam.y) + 'px)';
    plate.style.setProperty('--scale', clamp(scale, 0.72, 1.45));
  }
  cam.update = placeMap;
  cam.zoom = vp.clientWidth < 740 ? clamp(vp.clientHeight / (vp.clientWidth * 0.563), 1.75, 3.55) : 1;
  function centre() {
    [cam.x, cam.y] = nodes[state.position];
    placeMap();
  }
  if (vp.clientWidth < 740) centre();
  else placeMap();
  function zoom(n, x = vp.clientWidth / 2, y = vp.clientHeight / 2) {
    if (state.screen === 'TRAVEL') return;
    let old = cam.w;
    cam.zoom = clamp(cam.zoom * n, 1, 4);
    let delta = 1 / old - 1 / (cam.zoom * cam.fit);
    cam.x += (x - vp.clientWidth / 2) * delta;
    cam.y += (y - vp.clientHeight / 2) * delta;
    placeMap();
  }
  $('plus').onclick = () => zoom(1.25);
  $('minus').onclick = () => zoom(0.8);
  $('centre').onclick = centre;
  vp.onwheel = (e) => {
    e.preventDefault();
    let r = vp.getBoundingClientRect();
    zoom(Math.exp(-e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top);
  };
  let touches = new Map(),
    distance = () => {
      let [a, b] = touches.values();
      return Math.hypot(a[0] - b[0], a[1] - b[1]);
    };
  vp.onpointerdown = (e) => {
    if (state.screen === 'TRAVEL' || e.target.closest('button')) return;
    vp.setPointerCapture(e.pointerId);
    touches.set(e.pointerId, [e.clientX, e.clientY]);
  };
  vp.onpointerup = vp.onpointercancel = (e) => touches.delete(e.pointerId);
  vp.onpointermove = (e) => {
    let old = touches.get(e.pointerId);
    if (!old || state.screen === 'TRAVEL') return;
    let d = touches.size === 2 ? distance() : 0;
    touches.set(e.pointerId, [e.clientX, e.clientY]);
    if (d > 0) zoom(distance() / d);
    else {
      cam.x -= (e.clientX - old[0]) / cam.w;
      cam.y -= (e.clientY - old[1]) / cam.w;
      placeMap();
    }
  };
  for (let [i, [x, y]] of pins.entries()) {
    let button = document.createElement('button');
    button.className =
      'pin' + (canVisit(i) ? '' : ' locked') + (state.visited.includes(i) ? ' found' : '');
    button.style.left = x / 10 + '%';
    button.style.top = y / 5.63 + '%';
    button.dataset.site = i;
    button.innerHTML =
      icon(!canVisit(i) ? 'lock' : state.visited.includes(i) ? 'tick' : 'pin') +
      '<span>' +
      sites[i][1].replace('橡树林', '').replace(/^废弃的/, '<span class="chapelPrefix">$&</span>') +
      '</span>';
    button.title = sites[i][0] + ' · ' + sites[i][1];
    if (isNew(i)) button.classList.add('newSite');
    if (i === 8) button.setAttribute('aria-label', sites[i][1]);
    button.onclick = () => select(i);
    button.onfocus = () => {
      if (button.matches(':focus-visible') && cam.zoom > 1) {
        cam.x = x;
        cam.y = y;
        placeMap();
      }
    };
    $('pins').append(button);
    if (!canVisit(i))
      plate.insertAdjacentHTML(
        'beforeend',
        '<i class="cloud" style="left:' + x / 10 + '%;top:' + y / 5.63 + '%"></i>',
      );
  }
  glass(0, plate, [
    [21, 25, 7],
    [82, 27, 6],
    [39, 41, 4],
    [20, 69, 9],
    [33, 75, 6],
    [9, 79, 5],
    [67, 46, 6],
    [52, 34, 5],
    [86, 73, 7],
  ]);
  function walk(x, y, frame = 0, flip = false, sail = false) {
    walker.style.left = x / 10 + '%';
    walker.style.top = y / 5.63 + '%';
    walker.style.setProperty('--oil', state.oil + '%');
    const bulbs = [
      [49, 61],
      [63, 52],
      [66, 53],
      [75, 45],
      [34, 60],
      [34, 60],
      [65, 60],
      [65, 60],
    ];
    walker.style.setProperty('--lx', (flip ? 100 - bulbs[frame][0] : bulbs[frame][0]) + '%');
    walker.style.setProperty('--ly', bulbs[frame][1] + '%');
    walker.style.setProperty('--radius', 34 + state.oil * 0.64 + 'px');
    walker.classList.toggle('sail', sail);
    walker.classList.toggle('dim', state.oil < 25);
    walker.firstChild.style.backgroundPosition =
      ((frame % 4) * 100) / 3 + '% ' + (frame >= 4 ? 100 : 0) + '%';
    walker.firstChild.style.transform = 'scaleX(' + (flip ? -1 : 1) + ')';
  }
  walker.lastChild.textContent = '灯火 ' + state.oil;
  walk(...nodes[state.position], state.oil < 20 ? 3 : 0);
  function fareLabel(i) {
    const cost = fare(i);
    return cost ? '灯火 −' + cost : '重访不耗灯火';
  }
  function select(i, focus = false) {
    if (state.screen === 'TRAVEL') return;
    let [zone, name, req] = sites[i],
      ok = canVisit(i);
    state.selected = i;
    all('.pin').forEach((b, j) => b.classList.toggle('selected', i === j));
    $('mapInfo').innerHTML =
      '<strong>' +
      zone +
      ' · ' +
      name +
      '</strong><p>' +
      (ok
        ? (state.visited.includes(i) ? '已取证' : '未取证') +
          ' · ' + fareLabel(i) +
          '　' + mapHint(i)
        : state.ending || act() === 2 ? '卷宗已封存' : dates(letters[req][0]) + ' 开放') +
      '</p>';
    $('trail').setAttribute(
      'points',
      routeTo(state.position, i)
        .map((n) => nodes[n].join(','))
        .join(' '),
    );
    actionBar('mapActs', [
      ['地点索引', directoryMap],
      [ok ? '提灯前往' : '预览外景', () => {
        const ruin = i === 5 && !state.seen.ruin ? 8 : 0;
        const extra = state.oil > fare(i) && state.sight > 22 && !state.seen['whisper' + i] ? 5 : 0;
        const warning = ok && fare(i) && riskWarning(0, ruin + extra);
        if (!warning) return travel(i, !ok);
        popup('行前提醒', name, '<p class="warn">' +
          (riskWarning(0, ruin) ? '' : '若遇异象，理智还会降低 5。') + esc(warning) + '</p>', [
          ['留在地图', shut],
          ['仍要前往', () => { shut(); travel(i, false); }],
        ]);
      }, 'primary'],
    ]);
    if (focus || cam.zoom > 1) {
      [cam.x, cam.y] = pins[i];
      placeMap();
    }
    save();
  }
  function directoryMap() {
    popup(
      '汉威克地图',
      'Location index',
      '<p class="minor">选择地名定位，再沿金色路线前往。</p>',
      sites.map(([z, n, req], i) => [
        z +
          ' · ' +
          n +
          '　' +
          (canVisit(i)
            ? (state.visited.includes(i) ? '已取证 · ' : isNew(i) ? '新开放 · ' : '') + fareLabel(i)
            : active || act() === 0 ? letters[req][0] + ' 开放' : '已封存'),
        () => {
          shut();
          select(i, true);
        },
      ]),
    );
  }
  function locate() {
    const i = sites.findIndex((_, i) => canVisit(i) && !state.visited.includes(i));
    if (i >= 0) return select(i, true);
    desk();
    if (state.visited.length === sites.length) {
      tab(2);
      notes();
    }
  }
  function travel(i, preview) {
    const cost = preview ? 0 : fare(i);
    state.target = i;
    state.screen = 'TRAVEL';
    save();
    stage.classList.add('moving');
    $('backDesk').disabled = true;
    $('pins').inert = true;
    $('mapInfo').innerHTML =
      '<strong>' +
      sites[i][1] +
      '</strong><p>循路而行　·　' +
      (preview ? '沿途预览，不耗灯火' : cost ? '抵达后扣除 ' + cost + ' 灯火' : '重访不耗灯火') +
      '</p>';
    let route = routeTo(state.position, i),
      len = 0,
      steps = [];
    for (let j = 1; j < route.length; j++) {
      let a = nodes[route[j - 1]],
        b = nodes[route[j]],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        size = Math.hypot(dx, dy);
      steps.push({
        a,
        dx,
        dy,
        size,
        from: len,
        boat: [36, 37].some((n) => [route[j - 1], route[j]].includes(n)),
      });
      len += size;
    }
    let ms = state.reduce ? 100 : clamp(len * 5, 1400, 4700),
      begin = performance.now(),
      finished = false,
      last = -1;
    function finish() {
      if (finished || token !== sceneToken) return;
      finished = true;
      if (!preview) {
        state.position = i;
        state.clock += 12;
        if (!state.trips.includes(i)) state.trips.push(i);
      }
      state.target = null;
      fx('door');
      enterScene(i, preview, cost);
    }
    tripDone = finish;
    actionBar('mapActs', state.trips.includes(i) || preview ? [['跳过行程', finish]] : []);
    let startZoom = cam.zoom;
    function animate(t) {
      if (finished || token !== sceneToken) return;
      let f = clamp((t - begin) / ms, 0, 1),
        d = f * len,
        step = steps.find((s) => d < s.from + s.size);
      if (!step || f >= 1) {
        walk(...nodes[i], 3);
        if (!state.reduce && state.san < 30) walker.classList.add('recoil');
        setTimeout(finish, state.reduce ? 0 : 550);
        return;
      }
      let { a, dx, dy, size, from, boat } = step,
        x = a[0] + (dx * (d - from)) / size,
        y = a[1] + (dy * (d - from)) / size;
      let frame = Math.floor((t - begin) / 145);
      if (frame !== last) {
        last = frame;
        fx(boat ? 'splash' : x > 390 && y > 422 ? 'wood' : 'step');
      }
      let sprite =
        Math.abs(dx) > Math.abs(dy) ? [1, 0, 2, 0][frame % 4] : (dy > 0 ? 4 : 6) + (frame % 2);
      walk(x, y, sprite, dx < 0 && sprite < 4, boat);
      if (!state.reduce) {
        cam.zoom = Math.max(startZoom, 1 + 0.52 * Math.min(f * 5, 1));
        cam.x += (x - cam.x) * 0.15;
        cam.y += (y - cam.y) * 0.15;
        placeMap();
      }
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }
  $('mapInfo').innerHTML = active
    ? mapProgress()
    : '<strong>冷月湖 · 沿岸图</strong><p>' +
      (act() === 0 ? '点选地名预览外景。第十封起，陆续开放调查。' : '卷宗已封存，仅可预览外景。') +
      '</p>';
  actionBar('mapActs', [
    ['地点索引', directoryMap],
    active ? ['定位目标', locate, 'primary'] : ['回到书桌', desk, 'primary'],
  ]);
  if (start !== null) {
    select(start);
    travel(start, !canVisit(start));
  } else if (selected !== null) select(selected, true);
  else save();
}
$('sites').onclick = () => locations();
addEventListener('resize', () => {
  if ($('plate')) camera.update();
});
