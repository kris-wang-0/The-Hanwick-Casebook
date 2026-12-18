'use strict';
const key = 'Hanwick.Casebook.1896.v3',
  previous = 'Hanwick.Casebook.1896.v2',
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
    version: 3,
    promise: false,
    rescued: false,
    submitted: [],
    variant: '',
    variants: {},
    matchOil: 0,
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
  const upgrading = data && (data.version || 1) < 3;
  if (upgrading) {
    if (!s.oil && ['sanity', 'night'].includes(s.phase)) s.matchOil = 1;
    // A second-edition conversation stored a copy of the former script.
    if (s.layer?.kind === 'DIALOGUE') s.layer = null;
    if (s.route === 'help' && s.at >= 15) s.rescued = true;
    s.version = 3;
  }
  // Older editions saved copies of the prose. Keep card IDs, positions and player notes.
  for (const card of s.cards) {
    const [i, j] = card.object ? card.object.split('-').map(Number) : [card.site, 0];
    if (sites[i] && (j === 3 || places[i].pins[j])) {
      card.object = i + '-' + j;
      Object.assign(card, currentClue(i, j, s));
    }
    if (card.page === 12)
      card.text = card.text.replace('这家世袭', '这位世袭').replace('祭司', '德鲁伊守秘人');
    if (card.page === 16)
      card.text = card.text
        .replace('桃木真火', '紫杉木上燃起的圣火')
        .replace('桃木', '紫杉木')
        .replace('真火', '圣火');
    if (card.page === 17)
      card.text = card.text.replace('墨玉', '黑曜石').replaceAll('玉', '石');
    // Superseded testimony must not appear as a quotation from the revised letter.
    // Retain the original extract privately alongside its unchanged ID, position and notes.
    if (upgrading && card.page != null && [5, 9, 10, 11, 13, 14, 15].includes(card.page) &&
        !letters[card.page].slice(2).join('').includes(card.text.replace(/\n/g, ''))) {
      card.archivedText = card.text;
      card.title = '旧版摘录 · 第 ' + (card.page + 1) + ' 封';
      card.text = '原段已校订。请重读第 ' + (card.page + 1) + ' 封，另圈原句。';
    }
    normalizeOrigin(card);
  }
  if (upgrading) {
    for (const i of s.visited) {
      s.seen[i + '-0'] = true;
      if (!s.cards.some((card) => card.site === i)) {
        const n = s.cards.length;
        s.cards.push(normalizeOrigin({
          ...currentClue(i, 0, s), site: i, object: i + '-0', date: letters[sites[i][2]][0],
          id: 'c' + n, x: n % 2 ? 53 : 2, y: 13 + Math.floor(n / 2) * 108,
        }));
      }
    }
  }
  return s;
}
// Read once all evidence and inference descriptors have loaded.
let state,
  stored = true;
function save() {
  stored = storage.write(key, state);
  if (!stored && $('tip')) toast('未能写入本地存档，请检查浏览器权限');
}
function settings() {
  let s = state;
  popup(
    '卷宗设置',
    'The Hanwick Casebook  ·  III',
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
      d = storage.read(name) || storage.read(previous + '.' + i);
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
                state = migrate({ ...d, ends, variants: { ...d.variants, ...state.variants } });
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
    '<p>你是维尔·史考特。伯父约翰受邀前往汉威克，为玛丽夫人写自传。请替产后的伯母艾拉读完家书。</p><p>划选文字，或按「标记为线索」。拖近两卡或点卡配对。金线表示两张卡上的事实相合，批注仅作记录。</p><p>查案笔录按日期整理家书和现场记录。第十封起，沿地图走访。举灯寻找线索，调查带菱形标记的实物来推进信件。可从医馆或湖岸向警长递交物证。</p><p>「史考特家」可恢复理智。连线每组最多恢复 3 点，至多六组。理智低于 40 / 20，灯耗分别增加两成 / 四成。崩溃会损失 25 / 35 / 40 灯火。重访本幕已抵达的地点免收路费。灯灭后八秒内划亮火柴，只能点燃少量备用油。见闻越高，异象越多，满百立即封卷。</p><p>月圆时有三十秒选择。离开页面不会暂停倒计时。</p>',
    [['返回设置', settings]],
  );
}
$('gear').onclick = settings;
