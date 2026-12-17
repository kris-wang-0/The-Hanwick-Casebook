'use strict';
const key = 'Hanwick.Casebook.1896.v2',
  legacy = 'Hanwick.Casebook.1896.v1';
const storage = {
  read(name) {
    try {
      return JSON.parse(localStorage.getItem(name));
    } catch {
      return null;
    }
  },
  write(name, value) {
    try {
      localStorage.setItem(name, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};
function fresh() {
  return {
    version: 2,
    at: 0,
    page: 0,
    tab: 1,
    oil: 100,
    san: 100,
    sight: 0,
    breaks: 0,
    cards: [],
    links: {},
    visited: [],
    ends: [],
    ending: '',
    phase: '',
    until: 0,
    route: '',
    detail: '',
    note: '',
    failed: 0,
    position: 11,
    screen: 'DESK',
    layer: null,
    scene: -1,
    seen: {},
    rewards: {},
    talk: {},
    trips: [],
    clock: 0,
    selected: null,
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
    calm: false,
    after: '',
    target: null,
  };
}
function migrate(data) {
  const s = Object.assign(fresh(), data);
  if (!data?.version) {
    for (let id of s.visited) {
      s.seen[id + '-0'] = true;
      s.trips.push(id);
    }
    if (s.ending) s.screen = 'ENDING';
  }
  // Older editions saved copies of the prose. Keep card IDs, positions and player notes.
  for (const card of s.cards) {
    const [i, j] = card.object ? card.object.split('-').map(Number) : [card.site, 0];
    if ([1, 3, 5, 8].includes(i)) Object.assign(card, clueAt(i, j));
    if (card.page === 12)
      card.text = card.text.replace('这家世袭', '这位世袭').replace('祭司', '德鲁伊守秘人');
    if (card.page === 16)
      card.text = card.text
        .replace('桃木真火', '紫杉木上燃起的圣火')
        .replace('桃木', '紫杉木')
        .replace('真火', '圣火');
    if (card.page === 17)
      card.text = card.text.replace('墨玉', '黑曜石').replaceAll('玉', '石');
  }
  return s;
}
let state = migrate(storage.read(key) || storage.read(legacy)),
  stored = true;
function save() {
  stored = storage.write(key, state);
  if (!stored && $('tip')) toast('未能写入本地存档，请检查浏览器权限');
}
function settings() {
  let s = state;
  popup(
    '卷宗设置',
    'The Hanwick Casebook  ·  II',
    '<p>灯火 ' +
      s.oil +
      '　理智 ' +
      s.san +
      '　见闻 ' +
      s.sight +
      '　崩溃 ' +
      s.breaks +
      ' 次</p>' +
      '<p class="minor">' +
      (stored
        ? '自动存档 · 第 ' + pad(s.at + 1) + ' 封 · ' + dates(letters[s.at][0])
        : '本地存储不可用') +
      '</p>' +
      '<label><input type="checkbox" id="reduce"> 减少动态效果</label><label><input type="checkbox" id="calm"> 关闭强烈视觉异常</label>',
    [
      ['回到游戏', shut, 'primary'],
      ['存档与读档', slots],
      ['结局收藏馆　' + s.ends.length + ' / 12', gallery],
      ['玩法与数值', guide],
      ['重新开始', reset],
    ],
  );
  for (let k of ['reduce', 'calm']) {
    $(k).checked = s[k];
    $(k).onchange = (e) => {
      s[k] = e.target.checked;
      conditions();
      save();
    };
  }
}
function slots() {
  let buttons = [];
  for (let i = 1; i <= 3; i++) {
    let name = key + '.' + i,
      d = storage.read(name);
    buttons.push([
      '存入 ' + pad(i) + '　' + (d ? '第 ' + pad(d.at + 1) + ' 封 · ' + letters[d.at][1] : '空白卷宗'),
      () => {
        const write = () => {
          if (storage.write(name, state)) slots();
          else popup('未能写入', 'Storage', '<p>请确认浏览器支持本地存储。</p>');
        };
        if (d)
          popup('覆盖存档 ' + pad(i) + '？', 'Overwrite', '<p>该位置原有进度将被替换。</p>', [
            ['取消', slots],
            ['确认覆盖', write, 'primary'],
          ]);
        else write();
      },
    ]);
    if (d)
      buttons.push([
        '读取 ' + pad(i) + '　灯火 ' + d.oil + ' · 理智 ' + d.san,
        () =>
          popup('载入卷宗？', 'Load', '<p>当前自动进度将被替换，已解锁的结局会保留。</p>', [
            ['取消', slots],
            [
              '确认读取',
              () => {
                let ends = [...new Set([...state.ends, ...d.ends])];
                state = migrate({ ...d, ends });
                restore();
              },
              'primary',
            ],
          ]),
      ]);
  }
  popup(
    '存档与读档',
    'Local archives',
    '<p class="minor">每次操作都会更新自动存档。手动卷宗独立保留。</p>',
    [...buttons, ['返回设置', settings]],
  );
}
function guide() {
  popup(
    '查阅须知',
    'Field guide',
    '<p>你是维尔·史考特。伯父约翰受邀前往汉威克，为玛丽夫人写自传。请替产后的伯母艾拉读完家书。</p><p>划选文字，或按「标记为线索」。拖近两卡或点卡配对。金线表示推断吻合。</p><p>第十封起，沿地图走访。举灯寻找线索，调查带菱形标记的实物来推进信件。核实三组关系并取齐实物，才能烧毁骨殖。</p><p>「史考特家」可恢复理智。理智低于 40 / 20，灯耗分别增加两成 / 四成。崩溃会损失 25 / 35 / 40 灯火。灯灭后八秒内划亮火柴。见闻越高，异象越多，满百立即封卷。</p><p>月圆时有三十秒选择。离开页面不会暂停倒计时。</p>',
    [['返回设置', settings]],
  );
}
$('gear').onclick = settings;
