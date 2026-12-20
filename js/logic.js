'use strict';
const KEY = 'Hanwick.Casebook.1896.v6';
const clamp = (n) => Math.min(100, Math.max(0, n));
const roman = ' I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII'.split(' ');
function fresh() {
  return {
    v: 6,
    page: 5,
    last: 5,
    ink: 20,
    sight: 0,
    sanity: 100,
    exposure: 0,
    pen: 0,
    tutor: 0,
    edits: {},
    heard: {},
    errors: {},
    rejected: {},
    reels: {},
    bookmark: null,
    verified: {},
    ghosts: {},
    tips: {},
    history: [],
    gifts: {},
    ending: null,
    ends: [],
    reduce: matchMedia('(prefers-reduced-motion:reduce)').matches,
  };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s?.v === 6 && letters[s.page]) {
      const restored = { ...fresh(), ...s };
      if (s.ending?.dry && !restored.reels.dry) restored.reels.dry = { route: 'dry' };
      return restored;
    }
  } catch {}
  return fresh();
}
let s = load();
let storageOK = true;
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    storageOK = true;
  } catch {
    storageOK = false;
  }
}
function lock() {
  return !!s.ending;
}
const diverted = () => !!s.ghosts[14] && !s.verified.lake14;
const rescued = () => !!(s.edits[14] && (s.edits[8] || s.heard[11]) && !diverted());
const caseReady = () => !!(s.autopsy && s.heard[11] && s.heard[12] && s.heard[13] && s.verified.order);
const isDeep = () => s.sight >= 100 && s.verified.bait && s.verified.nine && s.edits[17];
const nearLake = () => s.last >= 17;
const allowedPens = () => (nearLake() ? 3 : s.last >= 15 ? 2 : 1);
const remembers = (p) => p === 13 && s.heard[6] === 2;
const windowMs = (p) => Math.max(200, (remembers(p) ? 1200 : 800) - 200 * (s.errors[p] || 0));
// A reply can still save the last five drops, only within this interview.
let wetInk = null;
const sealMethod = () => (s.verified.nine ? 'sample' : s.heard[14] === 2 ? 'signed' : '');
function bookmark() {
  // No recursive saves, and no collection or settings to roll back.
  const { bookmark, ends, reels, reduce, ...position } = s;
  s.bookmark = JSON.parse(JSON.stringify(position));
}
function reopen() {
  if (!lock() || !s.bookmark) return false;
  s = {
    ...fresh(),
    ...JSON.parse(JSON.stringify(s.bookmark)),
    bookmark: s.bookmark,
    ends: s.ends,
    reels: s.reels,
    reduce: s.reduce,
  };
  wetInk = null;
  save();
  return true;
}
const findings = {
  6: '四日的高脚杯摔碎时，里昂还没有喝。',
  11: '亚瑟三日就报失了刀。此后谁拿过它，登记簿没有写。',
  12: '十八日露丝送检的七号矮脚杯里，有洋地黄。',
  13: '露丝亲眼看见玛丽递杯、里昂喝完。她没看见谁下药。',
  14: '初勘簿缺验尸官签字。可以请他复验。',
};
const oldPhrase = (n) => letters[n][5].find((t) => t.includes('~'))?.split('~')[1];
const lie = (n) => letters[n][5].find((t) => t.includes('^'))?.split('^')[1];
function read(n) {
  let [, dateTitle, img, cap, memo, text] = letters[n];
  let lines = text.map((line) =>
    s.edits[n] ? line.replace('~' + oldPhrase(n) + '~', '~' + changes[n][2] + '~') : line,
  );
  if (s.edits[n]) lines.splice(n === 17 || n === 18 ? 3 : lines.length, 0, changes[n][3]);
  if (n === 5 && s.edits[5]) {
    img = 1;
    cap = '汉森庄园 · 书房';
    memo = '我只改了最后一句。下一封的火漆还完好，信封里却多了一张有酒渍的单子。';
  }
  if (n === 6 && !s.edits[5]) {
    img = 4;
    memo = '我记得伯父原来写的是这句话。';
    lines = ['艾拉：', '我在四日晚的宴会上，看见伊芙琳碰碎了一只高脚杯。人群挡住了里昂。'];
  }
  if (n === 7 && s.verified.note) memo = '里昂在宴前就有了戒心。伊芙琳碰碎酒杯，是他自己求她做的。';
  if (n === 10 && s.fred) memo = '弗雷德愿意在两件袍子的拓样下签字。他亲手保管两家的礼袍。';
  if (n === 7 && s.verified.note) img = 16;
  if (n === 7 && s.verified.note) cap = '里昂·格雷';
  if (n === 8 && s.edits[8]) cap = '汤姆的小径图';
  if (n === 8 && s.edits[8]) memo = '炭笔的粉末落在手掌上。等有东西要寄给治安官，记得把图也捎上。';
  if (n === 9 && s.verified.nine) memo = '湿墨沿折痕向左洇开。往后寄要紧的东西，得在信末划一道封线。';
  if (n === 10 && s.heard[11]) memo = findings[11];
  if (n === 13 && s.edits[13]) {
    cap = '伊芙琳交出的便条';
    img = 14;
    memo = s.verified.order
      ? '写便条的是玛丽。她授意下药，谁动了手仍没有目击者。'
      : '第三封请帖和便条上，那两道收笔真像。';
  }
  if (n === 14 && s.edits[14]) {
    const flight = lines.pop();
    lines.push(
      s.edits[8]
        ? '抄件里卷着汤姆的小径图。'
        : s.heard[11]
          ? '亚瑟已动身去给巡警带路。'
          : '我没来得及告诉他们怎么绕过正门。',
    );
    if (s.sealMethod === 'sample') lines.push('封住末行的蜡线外，停着几粒细砂。');
    if (s.sealMethod === 'signed') lines.push('霍夫曼答应，改道须有他的副签。');
    lines.push(flight);
    if (s.verified.lake14) lines.push('背面那句“改走正门”，在副本上也褪了。');
  }
  if (n === 15) {
    if (rescued()) {
      img = 7;
      cap = '柴房 · 天亮时';
      lines.push('霍夫曼的人从柴房抄近路，第三声钟响前割开了绳索。十二个人，一个不少。我最后才过桥。');
    } else if (diverted()) {
      lines.push(
        '巡警在正门等了我一夜。霍夫曼给我看名册背面的命令。艾拉，我没有写过那一行。十二个人都没回来。',
      );
      memo = '回看第十四封。巡警收到的回令，是谁写的？';
    } else
      lines.push(
        s.edits[14]
          ? '巡警是从正门来的。等他们绕到湖边，绳索空了。十二个人，都没能回来。'
          : '名册还在我的衣袋里。没有巡警来。雾散时，十二根绳子已经空了。',
      );
  }
  if (n === 16 && s.edits[13])
    memo = '伊芙琳交出的那张便条，日子早于她母亲的死。动笔改的是信任，纸上的命令一直在。';
  if (n === 17 && s.edits[17])
    memo = '水里那只手先我一步。若能骗它落笔，也许能认出第一封信里是谁在道别。';
  if (n === 18 && s.edits[18]) memo = '正午才是约定的时间。只有想让伯父迟到的人，才会顺着“午夜”写。';
  if (n === 17 && s.edits[17] && s.sight >= 60)
    lines.push('它从不另起一行。我故意把钟点写了一半，水里的笔就来接我的末笔。');
  if (n === 1 && s.hidden) memo = '信纸背面尽是细砂。让伯父留笔给我的那句话，墨色和第九封一模一样。';
  if (n === 18 && s.hidden)
    memo = '纸背的旧字连到了第九封。那东西借伯父的笔写信，竟比我更早学会了他的签名。';
  return { dateTitle, img, cap, memo, lines };
}
function guide(n = s.page) {
  if (lock()) return '案卷已封存，可回看家书与结局';
  if (s.last >= 9 && s.ghosts[n] && !s.verified['lake' + n])
    return n === 18 ? '假时辰旁多了字，查是谁写的' : '页边添了一行湿字，看看笔迹';
  if (n < 5) return '前四封是旧信，从第五封开始改写';
  if (n === 5 && !s.edits[5])
    return ['点信中紫色的「赴宴」', '点开这句话旁的墨痕', '选「别去晚宴」，让伯父换个去处'][s.tutor];
  if (n === 5) return '读第六封，看看他在书房听见了什么';
  if (hearings[n] && !s.heard[n])
    return {
      6: '问露丝，杯子碎时还有酒吗？',
      11: '拿报失日期问亚瑟',
      12: '核对药剂师收的是哪只杯子',
      13: '问露丝，十七日晚她站在哪里',
      14: '问霍夫曼，谁在验尸栏签了字',
    }[n];
  if (n === 7 && !s.verified.note) return '手套里的字条，是谁写的？';
  if (n === 8 && s.edits[8] && diverted()) return '近路找到了。还要查第十四封的回令';
  if (n === 8 && s.last >= 15 && s.edits[8] && s.edits[14] && !diverted())
    return '重读第十五封，看巡警这一次走了哪条路';
  if (n === 8 && !s.edits[8]) return '要不要请汤姆留下柴房的近路？';
  if (n === 9 && !s.verified.nine) return '伯父为何把收信人称为「维尔的伯母」？';
  if (n === 10 && !s.fred) return '向弗雷德核实黑布上的袖纹';
  if (n === 10 && s.last === 10) return '翻看第十一封，查这把刀的来历';
  if (n === 13 && s.edits[13] && !s.verified.order) return '对照便条和旧信，辨认下令的人';
  if (n === 14 && !s.autopsy) return '请验尸官复验，刀伤是致命伤吗？';
  if (n === 14 && !s.edits[14]) return '钟响前，怎样让治安官知道谁有危险？';
  if (n === 14 && !rescued()) return '巡警还缺近路，翻回第八封';
  if (n === 14 && s.edits[14] && s.last >= 15) return '重读第十五封，查看救援结果';
  if (n === 15 && !s.edits[14]) return '名册还在口袋里，回第十四封试试';
  if (n === 15 && s.edits[14] && !diverted() && !rescued()) return '半小时太迟。翻回第八封，找汤姆画图';
  if (n === 15 && diverted()) return '巡警被调走了，查第十四封的回令';
  if (n === 15 && s.last === 15 && !s.edits[13]) return '铜版笔到了，读下一封找出它的用处';
  if (n === 16 && !s.edits[13]) return '用铜版笔回到第十三封，问那张便条';
  if (n === 17 && !s.edits[17]) return '骨匣已经打开，要看清水下吗？';
  if (n === 18 && isDeep() && !s.hidden) return '信角还有一行很淡的小字';
  if (n === 18 && s.edits[17] && !s.verified.nine) return '对照第九封，水里的手是谁的？';
  if (n === 18 && s.edits[17] && s.verified.nine && !s.edits[18]) return '在页边设个套，看谁会接着写';
  if (n === 18) return '重读疑点，或为两件事分别落笔';
  if (n < s.last) return '可回到第' + s.last + '封，继续读信';
  return '读下一封 · ' + letters[n + 1][1];
}
const credit = (v) => {
  const prev = s.ink;
  s.ink = clamp(prev + v);
  return s.ink - prev;
};
function gift(id, amount, insight = 0) {
  if (s.gifts[id]) return 0;
  s.gifts[id] = true;
  s.sight = clamp(s.sight + insight);
  return credit(amount);
}
function truth() {
  if (s.autopsy && s.heard[12] && s.heard[13]) gift('cup', 0, 20);
  if (s.verified.nine && s.edits[17] && s.verified.bait) gift('editor', 0, 20);
}
function spend(v) {
  credit(-v);
  if (!s.ink) {
    seal(0, 0, true);
    return false;
  }
  return true;
}
function odds(n) {
  return Math.min(0.94, 0.07 + s.sight * 0.005 + s.exposure * 0.006 + (changes[n][0] === 1 ? 0.09 : 0));
}
function rewrite(n, roll = Math.random()) {
  if (lock() || n !== s.page || !changes[n] || s.edits[n]) return false;
  const pen = changes[n][0];
  if (
    pen >= allowedPens() ||
    s.pen !== pen ||
    s.ink < pens[pen][2] ||
    (n === 18 && !(s.verified.nine && s.edits[17]))
  )
    return false;
  if (!spend(pens[pen][2])) {
    save();
    return false;
  }
  s.edits[n] = true;
  if (n === 17) {
    s.sanity -= 15;
    s.exposure += 25;
    s.sight = clamp(s.sight + 15);
    gift('reflex', 0, 20);
  }
  // The first reply can only be read once John has noticed the other hand.
  if (n === 14) {
    // Dispatch is determined by what the reader learned before sending it.
    s.sealMethod = sealMethod();
    if (!s.sealMethod) s.ghosts[n] = true;
    else s.blockedInk = gift('lake14', 10, 10);
  } else if (n === 18 || roll < odds(n)) s.ghosts[n] = true;
  s.pen = 0;
  save();
  return true;
}
function answer(n, k, perfect) {
  const w = hearings[n];
  if (lock() || !w || s.heard[n] || !w[4][k] || s.page !== n) return;
  const recover = wetInk === n && perfect;
  wetInk = null;
  if (k !== w[5]) {
    s.errors[n] = (s.errors[n] || 0) + 1;
    if (spend(5)) wetInk = n;
    save();
    return -5;
  }
  s.heard[n] = perfect ? 2 : 1;
  const earned = gift('statement' + n, recover ? 25 : perfect ? 20 : 8);
  truth();
  save();
  return earned;
}
const hands = {
  note: [
    '手套里的字条',
    '明晚若有人给我酒，请你打翻它。',
    '连笔极细，末笔从纸背绕回来。两道折痕都压在墨上。',
    [0, 5, 3],
    5,
    '字迹和里昂的回帖相同。折起前写成，无涂改。他早有提防。',
  ],
  nine: [
    '第九封 · 称呼',
    '别告诉维尔的伯母。',
    '左斜的字混着砂，压过已经干透的信纸折痕。',
    [0, 4, 6],
    6,
    '湖底的湿墨后添了一整句。约翰的字没有被刮掉。',
  ],
  order: [
    '十七日 · 便条',
    '七号杯添洋地黄末，送里昂。',
    '末笔挑刺，同一行字一气写完。落款下的纸纤维完好。',
    [3, 1, 2],
    1,
    '与第三封请帖同手。原笔书写，无添改。玛丽授意下药。',
  ],
  blot: [
    '信边 · 另一只手',
    '',
    '笔锋向左偏。细砂压着你刚留下的笔画，没有刮擦。',
    [6, 0, 1],
    6,
    '是湖底那只手。它趁墨未干添了一句，你写的原话还在。',
  ],
};
function handValue(id) {
  return (['note', 'order'].includes(id) ? 6 : 10) - (s.rejected[id] ? 2 : 0);
}
function identify(id, k) {
  if (lock() || s.verified[id]) return;
  const page = { nine: 9, order: 13, note: 7 }[id];
  if (page ? page !== s.page : id !== 'lake' + s.page || !s.ghosts[s.page] || s.last < 9) return;
  if (id === 'order' && !s.edits[13]) return;
  const h = hands[id] || hands.blot;
  if (!h[3].includes(k)) return;
  if (k !== h[4]) {
    const misses = (s.rejected[id] ||= []);
    if (!misses.includes(k)) misses.push(k);
    save();
    return false;
  }
  s.verified[id] = true;
  const v = gift(id, handValue(id), id === 'note' ? 0 : id === 'order' ? 20 : 10);
  if (id === 'lake18') s.verified.bait = true;
  truth();
  save();
  return v;
}
const rescueLabels = ['钟声之后', '十二人归来', '誓约焚尽'];
const chargeLabels = ['未寄的笔录', '错认持刀人', '有据可查', '七号杯的来历'];
const conclusionTitles = [
  ['水里的人名', '错落的刀', '迟到的回执', '十二张空椅'],
  ['离岸', '玫瑰的替身', '开封的卷宗', '幸存者的证词'],
  ['无名的灰', '两种冤屈', '尚缺一笔', '天光入室'],
];
function seal(r, c, dry = false) {
  if (
    lock() ||
    !rescueLabels[r] ||
    !chargeLabels[c] ||
    (!dry && s.page !== 18) ||
    (r > 0 && !rescued()) ||
    (c === 3 && !caseReady()) ||
    (c === 2 && !s.autopsy)
  )
    return;
  const id = r * 4 + c;
  const route = dry
    ? 'dry'
    : !s.edits[14]
      ? 'held'
      : diverted()
        ? 'diverted'
        : !rescued()
          ? 'late'
          : s.edits[8]
            ? 'map'
            : 'arthur';
  const memory = { route, hidden: !!s.hidden, seal: s.sealMethod || (s.verified.lake14 ? 'caught' : '') };
  s.ending = { r, c, dry, ...memory, first: !s.ends.includes(id) };
  s.reels[dry ? 'dry' : id] = memory;
  if (!s.ends.includes(id)) s.ends.push(id);
  save();
}
