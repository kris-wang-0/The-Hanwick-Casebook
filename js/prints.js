// Three copperplates for the paired readings. Fragment identifiers are document-wide
// even inside inline SVG, so each impression needs its own namespace.
let plateNumber = 0;
function threadPrint(id) {
  const prefix = 'etch' + ++plateNumber + '-';
  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const metal = '#ecc98c',
    silver = '#cde0d7',
    ink = '#0a1216';
  const paint = (name) => 'url(#' + prefix + name + ')';
  const use = (name, transform = '', attrs = '') =>
    `<use href="#${prefix}${name}" transform="${transform}" ${attrs}/>`;
  const pair = (lines) => lines + `<g transform="scale(-1 1)">${lines}</g>`;
  const brass = paint('brass'),
    hatch = paint('hatch');
  const drops = (x, y, scale) =>
    `<g transform="translate(${x} ${y}) scale(${scale})">
      <circle cy="2" r="2.5" stroke="${metal}"/><path fill="#579399" fill-opacity=".32" stroke="${silver}" d="M0 5 6 17 0 31 -6 17Z"/>
      <path fill="${silver}" opacity=".85" d="M0 6 -2 16 1 29 -5 17Z"/><path stroke="${silver}" d="M3 13 4 17 1 20"/>
    </g>`;
  // The slit of light between timber boards and the latch recur in two prints.
  function oak(x) {
    const panel = `<g fill="#10191b" stroke="#7f7864" stroke-width="1">
      <rect width="110" y="-48" height="340"/><path stroke="black" stroke-width="4" d="M4 -6V254M107 -6V254"/>
      ${repeat(14, (i) => `<path opacity="${0.14 + (i % 4) * 0.07}" d="M${10 + 6.8 * i} -5 q${(i % 3) * 4 - 4} 26 -2 65 t2 77 t-2 72 t2 92"/>`)}
      <path fill="#0b1315" d="M40 66q-18 42 -2 66 q21 -29 2 -66Z"/>
      <path fill="none" d="M39 78q-10 29 -1 45 q12 -24 1 -45M39 92l-1 21"/>
      <path d="M10 -12V44L6 70M102 60V150L94 177M18 201V230L11 260"/>
    </g>`;
    return `<g transform="translate(${x} 0)">
      ${repeat(5, (i) => `<g transform="translate(${110 * i} ${((i % 3) - 1) * 50}) scale(1 1.25)">${panel}</g>`)}
      <path stroke="#d6c59f" d="M110 0V152M110 172V240" opacity=".8" stroke-width="2"/>
    </g>`;
  }
  function bolt(x, y) {
    return `<g transform="translate(${x} ${y})">
      <path d="M-54 0l17 -13 6 5 10 -11H151L168 -6 185 0 166 6 155 19H-21L-31 9 -37 13Z" fill="#121618" stroke="#a0875d"/>
      <path d="M-50 0H178M-22 -16H149M-22 16H149" stroke="#78644e"/>
      <path fill="${brass}" stroke="#dcc799" d="M-27 -8H133V8H-27Z"/>
      <path stroke="#e9d7ad" stroke-width="3" d="M-27 -7H133"/>
      <path stroke="#302b24" stroke-width="3" d="M-27 5H133"/>
      ${[-16, 19, 73]
        .map(
          (dx) => `<g transform="translate(${dx} 0)">
        <rect width="25" height="74" rx="10" x="-12" y="-37" fill="#1c2625" stroke="#bd9e6e"/>
        <rect width="24" height="31" rx="5" x="-12" y="-16" fill="${brass}" stroke="${ink}"/>
        <path d="M-10 -12H9M-10 -9H9" stroke="#e3ca97"/>
        ${use('screw', 'translate(0 -27)')}${use('screw', 'translate(0 27)')}</g>`,
        )
        .join('')}
      <path d="M103 -4h10v24l-2 5 2 19h-10l2 -19 -2 -5Z" fill="${brass}" stroke="#958362"/>
      <circle fill="${brass}" stroke="${metal}" cx="108" cy="48" r="10"/>
    </g>`;
  }
  function bell() {
    const arm = `<g>
      <path d="M2 91C64 125 84 47 73 48s-15 25 23 39C176 116 168 65 154 67s-19 20 6 21" stroke="#181818" stroke-width="10"/>
      <path d="M2 91C64 125 84 47 73 48s-15 25 23 39C176 116 168 65 154 67s-19 20 6 21" stroke="${brass}" stroke-width="6"/>
      <path d="M10 91Q38 105 61 66M82 74Q110 94 143 89" stroke="${metal}" stroke-width="2"/>
      <path d="M4 97Q63 177 139 98M4 72Q46 102 70 58M16 18Q48 69 76 44" stroke="#be9b65" stroke-width="2.8" stroke-dasharray="1 5"/>
      <path d="M14 100Q82 161 144 96" stroke="#d0cdad"/>
      <path d="M9 109Q47 128 60 102T46 88Q41 99 53 99M7 87Q43 82 50 48T68 21" stroke="#baa374" stroke-width="2"/>
      <path d="M100 91Q119 112 130 87T114 78Q106 85 115 87M65 79Q78 120 97 97" stroke="#af8851" stroke-width="2"/>
      ${use('taper', 'translate(74 48) scale(.92)')}${use('taper', 'translate(152 69)')}
      ${[
        [146, 98, 1.05],
        [116, 108, 0.82],
        [87, 98, 1.14],
        [61, 105, 0.7],
        [40, 122, 1.06],
        [71, 134, 1.23],
        [111, 122, 1],
      ]
        .map((args) => drops(...args))
        .join('')}
    </g>`;
    return `<defs>
      <g id="${prefix}taper">
        <path d="M0 -33L-1 -38" stroke="#dac89a" stroke-width="2"/>
        <path d="M-5 -1V-32Q-4 -36 0 -33L5 -34V-1Z" fill="#b5b69e" stroke="#f5e8be"/>
        <path d="M-1 -2V-28L1 -31 3 -29V-2" stroke="#3a4747" fill="#777666"/>
        <path d="M-6 -28q4 -4 5 8t2 -8" stroke="#ffefc6" stroke-width="1.8"/>
        <path d="M-18 0H18L11 5Q8 7 6 12H-6Q-8 7 -11 5Z" fill="${brass}" stroke="${metal}"/>
        <path d="M-14 4H14" stroke="${ink}" stroke-width="2"/>
        <path d="M0 -42C-8 -60 19 -53 8 -73S-12 -83 1 -110" stroke="#dee5de" stroke-width="2.7" opacity=".31"/>
      </g>
      <g id="${prefix}lancet">
        <path fill="#42707c" d="M-24 184V46Q-24 13 0 0Q24 13 24 46V184Z"/>
        <path d="M-24 184V46Q-24 13 0 0Q24 13 24 46V184Z" fill="${paint('leaded')}" stroke="#8ba39f" stroke-width="1.5"/>
        <path d="M-24 40Q-24 26 -10 27Q-12 13 0 10Q12 13 10 27Q24 26 24 40M0 39V184M-23 66H24M-23 124H24" stroke="#172d35" stroke-width="3"/>
      </g>
    </defs>
    <g transform="translate(515 0)">
      <path d="M-106 223V84Q-104 6 0 -47Q103 7 106 84V223Z" stroke="#405359" stroke-width="9"/>
      <path d="M-94 222V84Q-91 10 0 -35Q93 9 94 84V222Z" stroke="#1b2327" fill="#11191b" stroke-width="7"/>
      ${use('lancet', 'translate(-56 55)')}${use('lancet', 'translate(56 55)')}${use('lancet', 'translate(0 78)')}
      <g transform="translate(0 29)" stroke="#8ba39f">
        <circle r="41" stroke-width="2" fill="#193239"/>
        ${repeat(10, (i) => `<path transform="rotate(${i * 36})" d="M0 -8Q-19 -31 0 -37Q19 -31 0 -8Z" fill="#799b9d"/>`)}
        <circle r="10" fill="#b0c2b6"/>
      </g>
      <ellipse fill="${paint('moon')}" cy="84" rx="205" ry="190" opacity=".65"/>
      <path stroke="#17262a" stroke-width="7" d="M-123 0V220M120 0V220M135 15V220M-140 42V220M-232 214H197M-247 189H236"/>
    </g>
    <g stroke="#506467" stroke-width="1.6" opacity=".7">
      ${repeat(12, (i) => `<path d="M${65 + i * 18} -22Q${67 + i * 9} 90 -30 ${148 + i * 6}"/>`)}
    </g>
    <path d="M0 166Q67 142 94 240H0Z" fill="#0b1719"/>
    <path d="M0 171Q58 159 78 240M0 178Q35 185 68 240M3 145Q144 76 152 -6" stroke="#8d7457" stroke-width="5" stroke-dasharray="2 4"/>
    <g transform="translate(239 11)">
      ${pair(arm)}
      <path fill="${brass}" stroke="#d6b985" d="M-3 -14H3V2L15 10V16H6Q22 34 9 39V55L19 59V64Q34 80 14 94L24 108V114Q13 116 8 129L0 149 -8 129Q-13 116 -24 114V108L-14 94Q-34 80 -19 64V59L-9 55V39Q-22 34 -6 16H-15V10L-3 2Z"/>
      <path d="M-17 11H17M-13 39H13M-16 56H16M-21 64H21M-15 94H15M-24 108H24M-8 129H8" stroke="#efd599" stroke-width="3"/>
      <path d="M-6 24V36M-9 67Q-19 77 -9 89" stroke="#fff2cd" stroke-width="3"/>
      ${drops(0, 145, 1.82)}
    </g>
    <g transform="translate(529 135) rotate(58) scale(.69)">${use('glass')}</g>
    <path fill="#8f3836" stroke="#b4614e" d="M572 115q25 -25 55 -13t29 -10q-5 25 -37 17t-43 12Z"/>
    <path fill="#bd7059" d="M641 119q10 -5 14 0t-14 0M668 104q10 -7 11 1t-11 -1"/>
    ${use('glint', 'translate(386 127)')}${use('glint', 'translate(240 192) scale(.8)')}`;
  }
  function cup() {
    return `
    <g transform="translate(-62 122) rotate(-15) skewX(24)">
      <path fill="#111519" stroke="#876b4c" d="M-20 -190H475V163H-20Z"/>
      <path fill="#34241d" stroke="#be915a" d="M-23 -9H475V0H-20Z"/>
      <path stroke="#927e52" d="M-18 -14H499M-18 -97H499"/>
      ${repeat(
        5,
        (i) => `<g transform="translate(${40 + i * 94} -51)">
        <path d="M-48 0Q-29 -25 0 0T48 0M-48 0Q-30 25 0 0T48 0M-18 0Q-3 -8 0 -20Q3 -7 18 0Q3 7 0 20Q-3 8 -18 0Z" stroke="#9c764d"/>
        <circle r="3.5" fill="${metal}"/></g>`,
      )}
      ${repeat(
        15,
        (i) => `<g transform="translate(${i * 30} 0)">
        <path fill="#887052" stroke="#171516" stroke-width="2" d="M0 85H30V107L0 104Z"/>
        <path d="M0 0H30V92H0Z" fill="${paint('bone')}" stroke="#201f1a" stroke-width="2"/>
        <path d="M5 15V86H26M4 94H25" stroke="#fff3c3"/><path d="M12 38L10 76M19 80V58" stroke="#554b43" opacity=".5"/>
      </g>`,
      )}
      ${repeat(14, (i) =>
        [2, 6].includes(i % 7)
          ? ''
          : `<g transform="translate(${i * 30 + 22} 0)">
        <path d="M-2 0H18V53H-1Z" fill="#0c1719" stroke="#0a1111" stroke-width="2"/>
        <path d="M0 0V44H14M3 7V42" stroke="#7f8177"/>
      </g>`,
      )}
      <path d="M0 109H456V122H0Z" fill="#7a5e37" stroke="#43372b" stroke-width="4"/><path d="M0 113H450" stroke="#e8ca92"/>
    </g>
    ${oak(434)}${bolt(544, 92)}
    <ellipse cx="363" cy="105" rx="231" ry="233" fill="${paint('shade')}"/>
    <ellipse cx="356" cy="97" rx="161" ry="166" fill="${paint('moon')}" opacity=".48"/>
    <path fill="#0d191b" d="M0 220L720 143V248H0Z"/>
    <path d="M0 224L720 146M0 229L720 150" stroke="#9b8253"/>
    ${repeat(16, (i) => `<path d="M${i * 47} 258l-27 -52" stroke="#777e71" opacity=".3"/>`)}
    <ellipse cx="353" cy="213" rx="127" ry="18" fill="#020c0d"/>
    <ellipse cx="354" cy="211" rx="103" ry="14" stroke="#888978" stroke-dasharray="52 9 5 13 24"/>
    <g transform="translate(354 112) scale(1.36)">
      ${use('glass')}
      <g transform="translate(0 -20)">
        <path d="M-57 -24Q0 -11 57 -24M-55 -17Q0 -5 55 -17" stroke="#d9b075"/>
        ${pair(`<path stroke="#d9b075" d="M22 17Q39 -8 43 5Q45 13 36 9M29 20L46 13M25 6L26 -9M33 1L35 -11"/>
        <path d="M23 15Q39 12 33 5Q27 5 23 15" fill="#e1b873"/>`)}
        <path fill="#412525" stroke="${metal}" stroke-width="1.4" d="M-23 -1L-18 -12 0 -18 18 -12 23 -1 18 16 0 22 -18 16Z"/>
        <path fill="none" stroke="#aa6f4b" d="M-20 -1L-16 -10 0 -15 16 -10 20 -1 16 14 0 19 -16 14Z"/>
        <path stroke="#ffe3ad" d="M-14 -6H-8M-6 -6H0M-12 -6L-7 10 -3 -6M1 -6H7M4 -6V10M1 10H7M9 -6H15M12 -6V10M9 10H15" stroke-width="1.7"/>
      </g>
    </g>
    ${use('glint', 'translate(279 28) scale(1.5)')}
    ${use('glint', 'translate(377 195) scale(.7)')}
    <g fill="#693134" stroke="#a65242">
      <path d="M476 195Q480 172 496 182Q516 175 520 189Q495 199 476 195Z"/>
      <path d="M524 207Q535 190 555 199Q567 208 551 208Q541 203 524 207Z"/>
    </g>
    <path d="M479 194Q492 184 516 187M530 205Q547 199 556 205" stroke="#d69376"/>`;
  }
  function lock() {
    return `
    ${oak(0)}${oak(440)}
    <ellipse cx="219" cy="134" rx="305" ry="275" fill="${paint('warm')}" opacity=".68"/>
    <g transform="translate(532 86)">
      <!-- The keeper is open at the top. The crossbar lifts clear of it. -->
      <path fill="#1c282a" stroke="#a0875d" d="M-46 -36L-20 -52 6 -36V44L-20 57 -46 44Z M119 -46L165 -66 214 -46V54L165 74 119 54Z"/>
      ${use('screw', 'translate(-20 -36)')}${use('screw', 'translate(-20 38)')}
      ${use('screw', 'translate(136 -33)')}${use('screw', 'translate(136 40)')}
      <path d="M27 -13V-21a11 11 0 1 1 22 0V-13" stroke="#a99b7b" stroke-width="6"/>
      <path d="M25 -14V-21a12 12 0 1 1 24 0" stroke="#ead6a9" stroke-width="1.5"/>
      <rect x="-43" y="-14" width="231" height="28" rx="4" fill="${brass}" stroke="#ceb481"/>
      <path d="M-42 -12H188M-40 -9H179" stroke="#e5d1a3" stroke-width="2"/>
      <path d="M-40 6H177M-42 10H176" stroke="#382616" stroke-width="3"/>
      <path fill="${brass}" stroke="#bd9e6e" d="M-40 21L-44 -10H5L0 21Z"/>
      <path d="M-43 -7H4M-39 18H0" stroke="#d7bb7f" stroke-width="2"/>
      <circle cx="151" r="17" fill="${brass}" stroke="#362819" stroke-width="4"/>
      ${use('screw', 'translate(151 0) scale(1.9)')}
    </g>
    <g transform="translate(402 127) rotate(-5)">
      <path d="M0 -116L22 -94 34 -99 32 -81Q60 -74 50 -63L68 -49Q50 -39 51 -24Q80 -7 49 16L67 43Q42 46 48 73L33 71 35 89 19 86 0 108 -19 86 -35 89 -33 71 -48 73Q-42 46 -67 43L-49 16Q-80 -7 -51 -24Q-50 -39 -68 -49L-50 -63Q-60 -74 -32 -81L-34 -99 -22 -94Z" fill="${brass}" stroke="#e4cda1" stroke-width="2"/>
      <path d="M0 -106L20 -83Q47 -83 44 -62L58 -50 46 -26Q76 -5 44 16L57 38Q39 43 43 66L20 73 0 98 -20 73 -43 66Q-39 43 -57 38L-44 16Q-76 -5 -46 -26L-58 -50 -44 -62Q-47 -83 -20 -83Z" fill="#142526" stroke="#151a16" stroke-width="2"/>
      <ellipse cy="-6" rx="41" ry="70" fill="${hatch}" stroke="#a67f4c" stroke-width="2"/>
      <ellipse cy="-6" rx="45" ry="72" stroke="#d2a663" stroke-dasharray="1 5.4" stroke-width="3"/>
      ${pair(`<path d="M11 -83Q34 -85 35 -72T26 -65Q22 -73 29 -72M33 -43Q57 -62 50 -45T43 -49M5 73Q37 40 37 58Q37 69 24 63T30 59" stroke="#d4ad73" stroke-width="2"/>
        <path d="M28 27Q26 15 36 6Q38 17 28 27M21 46Q19 32 32 29Q27 40 21 46M21 -47Q20 -57 9 -61Q7 -49 21 -47Z" fill="#b28c56"/>
        ${use('screw', 'translate(48 -4) scale(1.25)')}`)}
      ${use('screw', 'translate(0 -87) scale(1.25)')}${use('screw', 'translate(0 82) scale(1.25)')}
      <path fill="#02070a" stroke="${metal}" stroke-width="3" d="M-10 -3a23 23 0 1 1 20 0L19 47H-19Z"/>
      <path stroke="#8c7e53" d="M-13 -3a26 26 0 1 1 26 0L22 50H-22Z"/>
      <path fill="#488380" opacity=".68" d="M-20 -19Q-3 -35 17 -21Q-8 -26 -20 -19Z"/>
      <path d="M-1 -26Q-10 -23 -4 -14Q-1 -9 1 -14Q7 -24 -1 -26Z" fill="#c2c79c" opacity=".68"/>
      <path d="M0 -24V-14" stroke="${ink}" stroke-width="2"/>
      ${use('glint', 'translate(-26 -28)')}
    </g>
    <g transform="translate(179 129) rotate(5)">
      <path stroke="#7e6546" stroke-width="7" d="M-49 8C-126 -162 125 -162 49 8"/>
      <path stroke="#d5b071" stroke-width="2" d="M-53 8C-131 -166 130 -166 52 8"/>
      <path stroke="#c89554" d="M-49 -51Q-38 2 -43 57Q-47 69 -50 74H50Q47 69 43 57Q38 2 49 -51Z" fill="${paint('fire')}"/>
      <ellipse class="${prefix}light" fill="${paint('warm')}" rx="148" ry="140" cy="30"/>
      <path fill="#ffdb83" d="M-4 46C-35 17 8 9 -2 -22C10 -7 29 26 4 46Z"/>
      <path fill="#fffee3" d="M-4 46Q-11 32 2 6Q-2 27 6 32L3 46Z"/>
      <path d="M-31 75L-28 59 -9 53V44H9V53L28 59 31 75Z" fill="${brass}" stroke="#4b301e" stroke-width="2"/>
      <path fill="${brass}" stroke="#c39960" d="M-63 -55L-55 -64Q-34 -67 -29 -81V-96H29V-81Q34 -67 55 -64L63 -55 58 -49H-58Z"/>
      <path stroke="#181d17" stroke-width="6" d="M-63 -51H63M-27 -87H28"/>
      <path stroke="#eacf92" stroke-width="3" d="M-32 -95H32M-57 -58H57M-30 -81H30"/>
      <path d="M-49 -67H49M-23 -88H25" stroke="#382a1d" stroke-width="7" stroke-dasharray="4 6"/>
      ${pair(`<path d="M-56 -51L-46 77M-37 -48L-29 67M-33 -44L31 68M-34 0L8 67" stroke="#302619" stroke-width="4"/>
        <path d="M-57 -51L-47 77M-39 -49L-31 71M-34 -44L31 68" stroke="#c9a366" stroke-width="1.7"/>`)}
      <path d="M-49 65H49L61 98H-61Z" stroke="#d4a669" fill="${brass}"/>
      <path d="M-57 75H57M-64 94H64" stroke="#27211c" stroke-width="7"/>
      <path d="M-56 70H56M-65 93H65M-33 85H32" stroke="#fbd083" stroke-width="2"/>
    </g>
    <g transform="translate(476 171) rotate(2)">
      <ellipse cy="-10" rx="14" ry="20" stroke="#050e10" stroke-width="11"/>
      <ellipse cy="-10" rx="14" ry="20" stroke="#b79864" stroke-width="6"/>
      <circle cy="-24" r="10" fill="${brass}" stroke="#c59c61"/>
      ${use('screw', 'translate(0 -24)')}
      ${repeat(
        13,
        (
          i,
        ) => `<g transform="translate(${i * 23} ${62 - Math.pow(i - 5, 2) * 2.9}) rotate(${Math.atan((5 - i) * 0.25) * 57})">
        <rect x="-20" y="-${i % 2 ? 3 : 10}" width="40" height="${i % 2 ? 6 : 20}" rx="11" stroke="#090e11" stroke-width="12"/>
        <rect x="-20" y="-${i % 2 ? 3 : 10}" width="40" height="${i % 2 ? 6 : 20}" rx="11" stroke="#73654a" stroke-width="6"/>
        <path d="M-16 -${i % 2 ? 4 : 10}H14" stroke="#c7ac7f" stroke-width="2"/>
      </g>`,
      )}
    </g>`;
  }
  function gradient(name, colors, radial = false) {
    const tag = radial ? 'radialGradient' : 'linearGradient';
    return `<${tag} id="${prefix}${name}">${colors
      .map((color, i) => {
        const [shade, opacity = 1] = color.split('/');
        return `<stop offset="${i / (colors.length - 1)}" stop-color="${shade}" stop-opacity="${opacity}"/>`;
      })
      .join('')}</${tag}>`;
  }
  return `<svg class="threadPrint" style="display:block;width:100%;overflow:hidden" viewBox="0 0 720 240" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round" xmlns="http://www.w3.org/2000/svg">
    <style>
      @keyframes ${prefix}pulse { from{opacity:.5} to{opacity:1} }
      @media(prefers-reduced-motion:no-preference){
        .${prefix}light{animation:${prefix}pulse 3.7s ease-in-out alternate infinite}
      }
    </style>
    <defs>
      ${gradient('brass', ['#483926', '#d9b476', '#8b6c43', '#f2d7a2', '#463528', '#765236', '#29271e'])}
      ${gradient('shade', ['#091015', '#091015/.84', '#0b1518/0'], true)}
      ${gradient('plate', ['#385257', '#16262b', '#091215'], true)}
      ${gradient('moon', ['#b8e7e0', '#74b6b7/.51', '#8eb4b3/0'], true)}
      ${gradient('warm', ['#ffc261', '#e39636/.48', '#eba748/0'], true)}
      ${gradient('fire', ['#c56922', '#ffe3a0', '#874621'], true)}
      ${gradient('vignette', ['#0b1315/0', '#0b1315/0', '#050d10/.07', '#05090c/.67'], true)}
      ${gradient('bone', ['#af9d79', '#efe4c0', '#ad9c80'])}
      ${gradient('bowl', ['#16232b', '#698c93', '#405760', '#1b262d', '#172224', '#567179', '#152125'])}
      ${gradient('wine', ['#421e22', '#984133', '#552323', '#281619', '#452025', '#783432', '#39191e'])}
      <pattern id="${prefix}hatch" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(31)">
        <path stroke="#edda92" opacity=".55" d="M2 0V7"/>
        <path stroke="#050e12" opacity=".78" d="M5 0V7" stroke-width="2"/>
      </pattern>
      <pattern id="${prefix}leaded" patternUnits="userSpaceOnUse" width="16" height="26">
        <path stroke="#0b2130" d="M0 13L8 0 16 13 8 26Z"/>
      </pattern>
      <g id="${prefix}screw">
        <circle r="5" fill="${paint('brass')}" stroke="#c3af76"/>
        <path stroke="#2c2522" stroke-width="2" d="M-3 3L3 -3"/>
      </g>
      <g id="${prefix}glint" class="${prefix}light" fill="#ffefcd">
        <path d="M0 -14L1 0 0 14 -1 0M-10 0L0 -1 10 0 0 1"/>
        <circle r="2"/>
      </g>
      <g id="${prefix}glass">
        <path d="M-57 -62Q-65 -4 -14 15Q-5 19 -5 26V48Q-8 57 -36 62Q-45 65 -37 68Q0 75 37 68Q45 65 36 62Q8 57 5 48V26Q5 19 14 15Q65 -4 57 -62Z" fill="${paint('bowl')}" stroke="#b9d3c6" stroke-width="1.5"/>
        <ellipse cy="-62" rx="57" ry="8" stroke="#fff4d8" stroke-width="1.5" fill="#0e1b20"/>
        <ellipse cy="-62" rx="53" ry="5" stroke="#799594"/>
        <path d="M-52 -38Q-47 -3 -13 10Q0 16 13 10Q47 -3 52 -38Z" fill="${paint('wine')}"/>
        <ellipse cy="-38" rx="52" ry="8" fill="#3d151e" stroke="#e09a76"/>
        <path d="M-36 64Q0 69 36 64M-4 46V23M-22 59Q-7 58 0 48M-43 -51V-33M44 -48L42 -40" stroke="${silver}" stroke-width="1.4"/>
        <path d="M-52 -53Q-49 -13 -25 -4Q-46 -23 -46 -49M49 -48L47 -32 50 -37M-6 52Q-23 61 -31 62H-14Z" fill="#f2ebcd"/>
        <path d="M-9 19H9M-6 23H6M-6 46H6" stroke="#deb974" stroke-width="2"/>
        <rect x="-8" y="28" width="16" height="12" rx="5" fill="${brass}" stroke="${metal}"/>
      </g>
    </defs>
    <rect width="720" height="240" fill="${paint('plate')}"/>
    ${id === 'bell' ? bell() : id === 'cup' ? cup() : lock()}
    <rect width="720" height="240" fill="${hatch}" opacity=".074"/>
    ${repeat(66, (i) => `<circle cx="${(i ** 2 * 37 + 75 * i + 39) % 719}" cy="${(i ** 3 + 6 * i + 4) % 237}" r="${(i % 3) * 0.43 + 0.39}" fill="${silver}" opacity="${0.12 + (i % 7) * 0.07}"/>`)}
    <ellipse cx="360" cy="120" rx="453" ry="213" fill="${paint('vignette')}"/>
  </svg>`;
}

// An impression of John's sketch. Only a successful observation reveals the spacing.
function stitchPrint() {
  const waves = Array.from({ length: 35 }, (_, i) => {
    const x = (i * 107) % 456,
      y = 6 + ((i * 37) % 83);
    return '<path d="M' + x + ' ' + y + 'q12 -2 22 0t' + (11 + ((i * 13) % 42)) + ' 0"/>';
  }).join('');
  return (
    '<svg class="stitches" viewBox="0 0 500 96" fill="none" aria-hidden="true">' +
    '<g stroke="#789c9e" opacity=".32">' +
    waves +
    '</g>' +
    '<path d="M0 76Q152 -4 278 31T500 20V0H0Z" fill="#0a1115" opacity=".7"/>' +
    '<path d="M4 77Q152 -3 278 32T496 22" stroke="#61878a"/>' +
    '<path class="threadLine" d="M32 74l16 -7m10 -4 16 -6m10 -4 41 -10m12 -2 17 -3m11 -1 17 -1m11 -1 43 2m12 2 17 2m11 2 17 4m11 2 43 6m12 1 17 0m11 -1 17 -1m11 -2 43 -9" stroke="#99d7cd" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M458 43q33 -12 20 -20Q463 14 460 42" stroke="#91c2b3"/>' +
    '<path d="M358 81 458 42 461 44Z" fill="#e5c58d"/>' +
    '<circle cx="457" cy="44" r="1" fill="#182530"/></svg>'
  );
}
