'use strict';
const key = 'Hanwick.Casebook.1896.v4';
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
    version: 4,
    changes: {},
    edits: [],
    ink: 0,
    exposed: 0,
    moon: 0,
    time: 0,
    post: [],
    replies: [],
    words: [],
    trust: {},
    hearings: {},
    rolls: {},
    drafts: {},
    signed: {},
    samples: {},
    suspicions: {},
    conclusions: {},
    result: null,
    shadowInk: false,
    knock: false,
    seals: [],
    rumor: '',
    evidenceHint: -1,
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
    san: 60,
    sight: 30,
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
function migrate(d) {
  return d?.version === 4 ? { ...fresh(), ...d } : fresh();
}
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
    'The Hanwick Casebook  ·  IV',
    '<p>灯火 ' +
      s.oil +
      '　理智 ' +
      s.san +
      '　见闻 ' +
      s.sight +
      '　墨染 ' +
      s.ink +
      '</p>' +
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
          popup(
            '载入卷宗？',
            'Load',
            '<p>当前自动进度将被替换，已解锁的结局会保留。立石记录回退一相，家书日期不变。</p>',
            [
              ['取消', slots],
              [
                '确认读取',
                () => {
                  let ends = [...new Set([...state.ends, ...d.ends])];
                  state = migrate({
                    ...d,
                    moon: Math.max(0, d.moon - 1),
                    conclusions: { ...d.conclusions, ...state.conclusions },
                    ends,
                    variants: { ...d.variants, ...state.variants },
                  });
                  restore();
                },
                'primary',
              ],
            ],
          ),
      ]);
  }
  popup(
    '存档与读档',
    'Local archives',
    '<p class="minor">每次操作都会更新自动存档。手动卷宗是立石印记，载入会退一相，不影响日期。</p>',
    [...buttons, ['返回设置', settings]],
  );
}
function guide() {
  popup(
    '维尔的读信法',
    'The Annotator',
    '<p>伯父约翰远赴汉威克。替伯母读信时，你发现写在页边的话，竟能传回写信的那一天。</p><p>点下划线收词。落笔批注会改变一项行动，污染 +15。翻回旧信也能改。长按一段或打开墨迹簿鉴字。</p><p>第十封起可以调查。按标题下的疑问寻找去处，质询时出示实物。填笔录须从已收词句和依据中挑选。可单独救人或查案。</p><p>调查值取见闻，另加月光修正。见闻满百或理智耗尽将封卷。灯灭强制回房，可在家休息。墨染达四十，旁批未必可信，证物与笔录始终不变。</p><p>点月相查看动静。满月启程后无法取证，三十秒选方向，随后可慢读。</p>',
    [['回到游戏', shut, 'primary']],
  );
}
$('gear').onclick = settings;
