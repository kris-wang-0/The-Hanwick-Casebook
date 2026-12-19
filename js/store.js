'use strict';
const key = 'Hanwick.Casebook.1896.v5';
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
    version: 5,
    threads: {},
    byTom: false,
    byRope: false,
    charge: false,
    pendingCharge: false,
    watchOrder: '',
    focusThread: '',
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
    knockNote: '',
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
  if (d?.version !== 5) return fresh();
  const s = { ...fresh(), ...d };
  // Keep earned rolls and notes, but never present an old vision as testimony.
  for (const c of s.cards) {
    if (c.private) continue;
    if (/^(?:[0-9]|10)-3$/.test(c.id)) {
      c.private = true;
      c.title = '旧稿 · ' + sites[Number(c.id.split('-')[0])][1];
      c.original = c.text;
      // The old success suffix sent players to witnesses who could not respond.
      c.text =
        s.rolls[c.id]?.pass && c.original.includes(' ')
          ? c.original.slice(0, c.original.lastIndexOf(' '))
          : c.original.match(/^.+?。(?=.+。)/)?.[0] || '旧稿上的所见未经核实，留在私记中。';
    } else if (c.id === '7-2' && c.title === '白帘') {
      c.id = 'old-veil';
      c.private = true;
      delete s.seen['7-2'];
      if (s.layer?.kind === 'CARD' && s.layer.id === '7-2') s.layer.id = c.id;
    }
  }
  return s;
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
    'The Hanwick Casebook  ·  V5.0.1',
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
      (stored ? '自动存档 · 第 ' + pad(s.at + 1) + ' 封 · ' + dates(letters[s.at][0]) : '本地存储不可用') +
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
    '<p>你是维尔。念给伯母听的，是约翰从汉威克寄来的家书。你写进页边的嘱咐，会落到他当时的桌上。只有你记得改动前的事。</p>' +
      '<h3>两份昨日</h3><p>第七封起，打开私记里的画页。回到岔路，试另一种做法。对读新旧两份信，各圈一句能互相解释的话。旧稿只能引路。去现场拿物证，再请当事人重演。</p>' +
      '<p>每次改写前可看代价。重新改变岔路会撤回相关证词和安排。补证后须亲自重签。回看与对读免费，不推月相。</p>' +
      '<h3>走访与封卷</h3><p>第十封起可提灯调查。选地点，举灯看实物。质询时向人出示物件。笔录要求独立出处。可以只查命案、只救人，或一并完成。</p>' +
      '<p>灯灭回房休息。现场所见可以引出问话，私记不能用来作证。见闻到百或理智归零会封卷。墨染四十起有假旁批，墨染或暴露满百会有人敲门。点月相查看详情。</p>' +
      '<p>启程前可回看旧信。启程后封路，三十秒内选方向，随后可慢读。收信与改写在本机自动保存。</p>',
    [['回到游戏', shut, 'primary']],
  );
}
$('gear').onclick = settings;
