// Only the present witness can sign. The parallel version never enters the deposition.
function takeDeposition(id, step = 0) {
  const exhibits = { bell: 1, cup: 7, lock: 3 };
  if (!Object.hasOwn(exhibits, id) || state.ending) return;
  if (!held(exhibits[id]) || !threadReady(id) || choice(15) === 1) return openThread(id);

  const inquiry = { bell: tomDocket, cup: maidSeal, lock: fredLatch }[id]();
  const page = inquiry.pages[step] || inquiry.pages[0];
  step = inquiry.pages.indexOf(page);
  const done = step === inquiry.pages.length - 1;
  const index = done ? '签认' : '复核 ' + (step + 1) + ' / ' + (inquiry.pages.length - 1);
  popup(
    inquiry.title,
    '事发 ' + inquiry.date + '　·　' + index,
    '<div class="dep-testimony">' +
      inquiry.art +
      '<div><strong>' +
      inquiry.name +
      '</strong><p>' +
      page.speech +
      '</p></div></div>' +
      '<div class="dep-sheet">' +
      page.exhibit +
      '</div>' +
      '<p class="dep-ask" tabindex="-1">' +
      page.prompt +
      '</p>' +
      '<div role="status" class="dep-feedback"></div>',
    [
      ...page.options.map(([key, label, correction]) => [
        label,
        () => {
          if (correction) {
            const feedback = inside.querySelector('.dep-feedback');
            feedback.textContent = correction;
            feedback.scrollIntoView({ block: 'nearest' });
            return;
          }
          if (done) return attestThread(id);
          fx(id === 'lock' ? 'metal' : 'paper');
          takeDeposition(id, step + 1);
        },
        done ? 'primary' : 'outline',
      ]),
      ...(step ? [['再看上一项', () => takeDeposition(id, step - 1)]] : []),
      ['回看两稿', () => openThread(id)],
    ],
  );
  modal.className = 'deposition';
  const buttons = inside.querySelectorAll('.options button');
  page.options.forEach(([key], n) => (buttons[n].dataset.depose = key));
  inside.querySelector('.dep-ask').focus({ preventScroll: true });
  rememberLayer('DEPOSE', { id, step });
}

function tomDocket() {
  const away = choice(5) === 1;
  return {
    name: '汤姆 · 老仆',
    title: '一页封过口的差事簿',
    date: '10.04',
    art: portrait(10),
    pages: [
      {
        speech:
          (away ? '“我替您守着餐桌那晚？' : '“您坐在里昂少爷对面那晚？') +
          '书房抽屉里有我的差事簿。早班交匙，管家拿薄纸封住上半页。您瞧，蜡还没破。举高些，这样就看得见了。”',
        exhibit:
          '<b>汉森庄园　·　十月四日</b>' +
          '<div class="dep-line"><i>晨班</i>七时一刻　小姐口授，灯若灭，听见人唤也别答。</div>' +
          '<div class="dep-line"><i>交匙</i>早八时　封页。　F.</div>' +
          '<div class="dep-line"><i>夜班</i>晚八时十七分　灯灭。走廊有人叫喊。</div>',
        prompt: '哪两处合起来，才能排除汤姆在停电后补写嘱咐？',
        options: [
          [
            'hour',
            '晨班口授与夜班的时刻',
            '汤姆拿笔杆敲了敲桌子。“这两行钟点都是我写的。谁能担保我没记错？”',
          ],
          ['morning', '晨班口授与交匙时的封页'],
          ['outage', '交匙封页与夜班的叫喊', '叫喊发生在封页以后。要知道小姐说过什么，还得看蜡封底下。'],
        ],
      },
      {
        speech:
          '“是伊芙琳小姐。她怕我老了记不牢，叫我当她的面记上一笔。那天夜里，走廊里有人用我母亲的嗓子叫我。她过世四十年了。”',
        exhibit: '<b>早班封页 · 汤姆按印</b>四日早八时以前，伊芙琳已经嘱咐汤姆，若熄灯，不要应声。',
        prompt: '簿上没写谁碰过发电机。把口授与封页时间一同誊下。',
        options: [['attest', '请汤姆签认预警时间']],
      },
    ],
  };
}

function maidSeal() {
  const piano = choice(12) === 0;
  return {
    name: '送酒女仆 · 小客厅',
    title: '闩声前后',
    date: '10.17',
    art: '<div class="dep-wax" aria-hidden="true">VII</div>',
    pages: [
      {
        speech:
          (piano ? '“您那天站在钢琴旁边。' : '“您那天守在门外头。') +
          '窗外是小姐，托盘在我手里。玛丽夫人从盘上取了杯子，递给里昂少爷。等他喝完，我才去开侧门。”',
        exhibit: '<b>约翰的手记 · 十七日晚</b>' + esc(edited(12)[1]),
        prompt: '霍夫曼把我的名字写在她的证词旁。我能独立作证的，是哪一件事？',
        options: [
          [
            'drink',
            '我也看见里昂喝完了酒。',
            '她把“喝完”圈在自己的名字底下。“哪怕您看清杯到了谁手里，您也没记过他喝到哪一口。”',
          ],
          ...(piano
            ? [
                ['shut', '我当时在门外，只听见落闩。', '手记里，窗子映在什么上面？再看看您当时站在哪儿。'],
                ['serve', '我看见玛丽递杯给里昂。'],
              ]
            : [
                ['serve', '我听到了落闩声。'],
                ['inside', '我看见玛丽递杯给里昂。', '门板没开。“您若看见了我手上的托盘，怎会只记下闩声？”'],
              ]),
        ],
      },
      {
        speech:
          '“里昂少爷先走。夫人披好袍子也走了，我才落闩。那一声之后，我把收来的杯子封进盒里。蜡上按的是盒盖上的数目。”',
        exhibit:
          '<b>药剂铺 · 收件簿副联</b>十八日晨　女仆送达。蜡封无损，印记 VII。二十四日出检单，七号矮脚杯底有洋地黄叶毛。',
        prompt: '要把门内收走的杯子和检单对上，该核哪一处？',
        options: [
          ['seal', '核对盒号、蜡印与收件时间'],
          ['petal', '核对四日碎杯里的花瓣', '“四日那只高脚杯已经碎了。您瞧盒子的深浅，它也搁不进去。”'],
          [
            'poison',
            '核对夫人的手套和药粉',
            '检单只记了杯底的残留物。收件簿里没有手套，也没有投药人的名字。',
          ],
        ],
      },
      {
        speech: '“您得写明白，七号是我封的，也是我送的。您再问十遍，喝完那一行也只能有我一个名字。”',
        exhibit:
          '<b>杯盒 VII · 送检回执</b>女仆在门内亲见玛丽递七号矮脚杯给里昂，看着他喝完。人走后落闩、封盒，次晨送检。',
        prompt: piano
          ? '我只在递酒一栏并签。检单没有写下谁放的花末。'
          : '我的名字只落在闩声旁。门内的见闻由女仆自己签。',
        options: [['attest', '请女仆签认收杯经过']],
      },
    ],
  };
}

function latchDrawing(strung, raised) {
  const y = raised ? 38 : 67;
  return (
    '<svg class="dep-latch" viewBox="0 0 300 109" role="img" aria-label="横闩在禁地一侧，上方有穿孔，通到柴房的旧铁环。">' +
    '<g fill="none" stroke="currentColor" stroke-width="2">' +
    '<path d="M138 2H162V13H138Z M138 26H162V107H138Z M142 30V102 M156 30V102" fill="#9e754e55"/>' +
    '<circle cx="177" cy="22" r="7"/><path d="M162 16L171 22L162 26 M117 70V81H137 M163 57H195V60H163"/>' +
    '<rect x="63" y="' +
    y +
    '" width="72" height="11" fill="#846644"/>' +
    '<path d="M94 ' +
    y +
    'v-4a5 5 0 0 1 10 0v4"/>' +
    (strung
      ? '<path stroke="#8a241a" stroke-width="3" d="M99 ' +
        (y - 8) +
        'V28Q99 16 111 16H169Q178 16 178 25V' +
        (raised ? 83 : 54) +
        '"/>'
      : '') +
    '</g><g fill="currentColor" font-size="16"><text x="4" y="25">禁地</text><text x="250" y="25">柴房</text>' +
    '<text x="4" y="' +
    (y + 10) +
    '">横闩</text><text x="193" y="27">铁环</text></g></svg>'
  );
}

function fredLatch() {
  return {
    name: '弗雷德 · 柴房',
    title: '一声咳嗽，一声铁响',
    date: '10.27',
    art: portrait(8),
    pages: [
      {
        speech:
          (choice(13) === 0
            ? '“您听见门后有人跪下？咱们再试一回。我在里面，您在外面咳一声。”'
            : '“汤姆咳过一声，您就听见了铁响？我进门去，您照他的样子咳一声。”') +
          '我咳了一声。闩响。第二声，门里寂静无声。',
        exhibit: latchDrawing(false, false),
        prompt: '弗雷德伸出一只手，掌心一抹铁锈。“若我不在门里，您怎么用木束上的红绳从柴房救人？”',
        options: [
          ['cough', '叫汤姆守在这里，咳两声', '“第二声我没动手。您听见什么了？”门板上多了一只受潮的手印。'],
          ['key', '把红绳绕在铜钥匙上，转动外锁', '铜钥匙只开铁锁。横闩的另一端仍然落在闩座里。'],
          ['loop', '绳头系紧横闩，从上孔穿到铁环里'],
        ],
      },
      {
        speech: '“我在禁地那边推门，您在柴房这边试绳。闩得离开底下的铁座，我才推得动。”',
        exhibit: latchDrawing(true, false),
        prompt: '绳子绕过铁环，另一头垂在我手里。怎样约定接应？',
        options: [
          ['slack', '往上送绳，让禁地里的人推门', '绳子松了。闩落回铁座，那一声和我咳嗽时听到的一模一样。'],
          ['pull', '往下拉紧，等禁地里的人推门'],
        ],
      },
      {
        speech: '横闩升了半掌。门往我这边开了。“那晚，您带人退到这里。我替您把绳子攥紧。”',
        exhibit: latchDrawing(true, true),
        prompt: '铁响要有人应。约好弗雷德在柴房拉绳，里面的人推门撤离。',
        options: [['attest', '与弗雷德约定红绳接应']],
      },
    ],
  };
}
