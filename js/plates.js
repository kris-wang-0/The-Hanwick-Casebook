'use strict';
// The plates are still paintings. The moving parts are drawn in plate coordinates.
// Time is absolute so that a paused or hidden page can resume on exactly the same frame.
function projection(canvas) {
  const c = canvas.getContext('2d', { alpha: false });
  const { PI, sin, cos, floor, pow } = Math;
  const circle = 2 * PI;
  const sat = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => sat(x) ** 2 * (3 - 2 * sat(x));
  const frac = (x) => x - floor(x);
  const seed = (i) => frac(sin(79.31 * i + 5.52) * 4219.456);
  const times = (n, f) => {
    for (let i = 0; i < n; i++) f(i, seed(i), seed(i + 137), seed(i - 341));
  };
  function layer(x, y, angle, alpha, f) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.globalAlpha *= sat(alpha);
    f();
    c.restore();
  }
  function line(x1, y1, x2, y2, color, width = 1) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  }
  function oval(x, y, w, h, color, fill = true, width = 1) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, circle);
    if (fill) {
      c.fillStyle = color;
      c.fill();
    } else {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function bloom(x, y, r, col, a, h = 1) {
    layer(x, y, 0, a, () => {
      c.globalCompositeOperation = 'screen';
      c.scale(1, h);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, col);
      g.addColorStop(1, col + '00');
      c.fillStyle = g;
      c.fillRect(-r, -r, 2 * r, 2 * r);
    });
  }
  function wash(color, opacity) {
    layer(0, 0, 0, opacity, () => {
      c.fillStyle = color;
      c.fillRect(0, 0, 1280, 720);
    });
  }
  function mist(t) {
    times(16, (i, a, b, d) =>
      bloom(
        frac(a + t * (b + 0.2) * 0.05) * 1840 - 280,
        370 + 180 * d,
        175 + 160 * b,
        '#99c4ce',
        0.18,
        0.18 + d * 0.23,
      ),
    );
  }
  function lamp(x, y, t, intensity = 1) {
    const light = intensity * (0.88 + 0.06 * sin(t * 18) + 0.055 * sin(t * 29 + 3.7));
    bloom(x, y, 152, '#ff952f', 0.59 * light);
    bloom(x, y, 40, '#ffb440', light);
    bloom(x, y, 13, '#ffecbd', light, 1.6);
  }
  function ripples(t, level) {
    times(26, (i, a, b, d) => {
      const w = frac(d + t * 0.55);
      const size = 3 + w * (22 + 64 * b);
      layer(1280 * a, level + b * (720 - level), 0, 0.57 * (1 - w), () => {
        oval(0, 0, size, size * 0.16, '#cae1ce', false, 1.7);
        oval(0, 1, size * 0.78, size * 0.13, '#091820', false, 1.4);
      });
    });
  }
  function rain(t) {
    times(370, (i, a, b, d) => {
      const y = frac(a + t * (0.9 + d)) * 810 - 60;
      const x = b * 1550 - y * 0.29;
      line(x, y, x - 7 * d, y + 24 * d, '#c8dde050', 0.5 + d);
    });
    ripples(t, 574);
  }
  function sparks(t, hot = false) {
    times(hot ? 142 : 76, (i, a, b, d) => {
      const age = frac(b + t * (0.09 + 0.12 * d));
      const x = (hot ? 240 + 790 * a : 1280 * a) + sin(age * 8 + d * 11) * 38;
      const y = (hot ? 430 : 750) - age * (hot ? 480 : 800);
      layer(x, y, t * 3 + b * 7, sin(age * PI), () => {
        if (hot) bloom(0, 0, 10 * d, '#ff7a25', 0.9);
        oval(0, 0, 0.7 + d * 2, 1 + d * 4, hot ? '#ffd98c' : '#fae6bbbc');
      });
    });
  }
  function smoke(t, x, y) {
    if (t < 0) return;
    times(19, (i, a, b) => {
      const age = t - i * 0.1;
      if (age < 0) return;
      bloom(
        x + sin(i * 0.43 + t * 2) * age * 13 + age * 22,
        y - age * 78,
        9 + age * 17,
        '#d8d7bc',
        0.11 * sat(2.3 - age) * sat(t),
        1.3,
      );
    });
  }
  function petals(t) {
    times(27, (i, a, b, d) => {
      const age = frac(b + t * (0.11 + 0.11 * d));
      const x = a * 1330 - 210 + 270 * age + 70 * sin(age * 6 + b * 18);
      layer(x, age * 850 - 70, t * 2 + a * 23, 1, () => {
        c.scale(0.24 + 1.04 * d, (0.45 + d) * (0.28 + sin(t * 2 + 19 * d) * 0.72));
        const g = c.createLinearGradient(-4, -15, 8, 16);
        g.addColorStop(0, '#d95954');
        g.addColorStop(0.5, '#841c29');
        g.addColorStop(1, '#320813');
        c.fillStyle = g;
        c.fill(new Path2D('M-18 -8 Q-7 -14 0 -10 Q21 -21 15 2 Q10 13 -1 18 Q-19 11 -18 -8'));
        line(-6, 2, -2, 15, '#ffb5a162');
      });
    });
  }
  function bars(t) {
    const slide = 1 - ease(t / 3.4);
    layer(-1100 * slide - 150, -40, -0.13, 0.78, () => {
      c.shadowBlur = 17;
      c.shadowColor = '#080508';
      c.fillStyle = '#080609';
      times(10, (i) => c.fillRect(i * 154, 0, 39, 1070));
      c.fillRect(0, 320, 1470, 38);
    });
  }
  function receipt(t) {
    const p = ease((t - 0.3) / 1.7),
      stamp = ease((t - 2.2) * 4);
    layer(875 + 600 * (1 - p), 350 + 430 * (1 - p), -0.14, p, () => {
      c.shadowColor = '#030303';
      c.shadowBlur = 40;
      const paper = c.createLinearGradient(-250, -130, 260, 140);
      paper.addColorStop(0, '#b9a176');
      paper.addColorStop(0.6, '#ebd8ad');
      paper.addColorStop(1, '#907249');
      c.fillStyle = paper;
      c.fillRect(-250, -133, 500, 266);
      c.shadowBlur = 0;
      c.strokeStyle = '#684634';
      c.strokeRect(-238, -121, 476, 242);
      c.textAlign = 'center';
      c.fillStyle = '#37271a';
      c.font = 'bold 23px Georgia,serif';
      c.fillText('H A N W I C K', 0, -70);
      c.font = 'italic 20px Georgia,serif';
      c.fillText('Office of the Coroner   ·   1896', 0, -38);
      times(4, (i) => line(-198, i * 29, 191, i * 29, '#775d3f88'));
      c.textAlign = 'left';
      c.font = 'italic 31px Georgia,serif';
      c.fillText('L. Grey', -167, 46);
      layer(116, 28, 0.37, stamp, () => {
        c.scale(2 - stamp, 2 - stamp);
        c.textAlign = 'center';
        for (const r of [62, 68]) oval(0, 0, r, r, '#81251f', false, 2);
        c.font = 'bold 17px Georgia,serif';
        c.fillStyle = '#81251f';
        c.fillText('RECEIVED', 0, 3);
        c.font = '16px Georgia,serif';
        c.fillText('XI   1896', 0, 29);
        line(-49, -15, 49, -15, '#81251f', 2);
      });
    });
  }
  function dial(t) {
    const p = ease((t - 0.4) / 3.7);
    layer(338, 291, -0.18, ease(t) * 0.91, () => {
      oval(0, 0, 192, 192, '#120e0ac9');
      for (const r of [170, 183, 191]) oval(0, 0, r, r, '#e9c997', false, 1.7);
      times(60, (i) =>
        layer(0, 0, (i * circle) / 60, 1, () =>
          line(0, -170, 0, i % 5 ? -162 : -154, '#dac291', i % 5 ? 1 : 4),
        ),
      );
      c.textAlign = 'center';
      c.fillStyle = '#ffdfa5';
      c.font = '24px Georgia, serif';
      times(12, (i) =>
        c.fillText(roman[i + 1], 132 * sin(((i + 1) * PI) / 6), 8 - 132 * cos(((i + 1) * PI) / 6)),
      );
      layer(0, 0, p * circle * 3, 1, () => line(0, 15, 0, -151, '#f4dfb3', 3));
      layer(0, 0, p * circle * 0.25, 1, () => line(0, 15, 0, -92, '#f4dfb3', 6));
      oval(0, 0, 8, 8, '#ffdb98');
      c.font = 'bold 34px Georgia,serif';
      c.fillText(String(1896 + Math.round(p * 30)), 0, 74);
    });
  }
  function glass(t) {
    // A fracture branches from the wax on the table, leaving both halves in view.
    function branch(x, y, dir, depth, start, key) {
      let angle = dir;
      for (let j = 0; j < depth; j++) {
        if (t < start) return;
        angle += (seed(key + j) - 0.5) * 0.81;
        const len = (16 + seed(key - j) * 40) * ease((t - start) * 10);
        const u = x + len * cos(angle),
          v = y + len * sin(angle);
        line(x, y, u, v, '#0e0908cc', 4);
        line(x + 1, y - 2, u + 1, v - 2, '#ffe6b6b5', 1.7);
        if (j === 3 || j === 8) branch(x, y, angle + (j === 3 ? 0.79 : -0.95), 3, start + 0.1, key + 22);
        x = u;
        y = v;
        start += 0.11;
      }
    }
    times(6, (i, a) => branch(782, 522, (i * circle) / 6, 16, 1.1 + a * 0.7, 33 * i));
  }
  function birds(t) {
    times(9, (i, a, b, d) => {
      const u = sat((t - 0.4 - b * 1.3) / 4);
      layer(398 + u * 1090 - b * 340, 370 - u * (280 + 400 * a) + 60 * b, -0.18, u * 8, () => {
        const f = sin(t * 10 + d * 12) * 19;
        c.scale(0.23 + d * 0.8, 0.24 + d * 0.8);
        c.fillStyle = '#302d26';
        c.fill(
          new Path2D(
            'M0 2 Q-7 ' +
              (f - 6) +
              ' -29 ' +
              f +
              ' Q-9 ' +
              (f + 5) +
              ' 0 8 Q12 ' +
              (f + 4) +
              ' 29 ' +
              f +
              ' Q8 ' +
              (f - 7) +
              ' 0 2',
          ),
        );
      });
    });
  }
  function sunlight(t) {
    c.save();
    c.globalCompositeOperation = 'screen';
    times(12, (i, a, b) => {
      const x = 286 + 184 * a;
      c.beginPath();
      c.moveTo(x, 28);
      c.lineTo(x + 29, 28);
      c.lineTo(1220 - b * 275, 720);
      c.lineTo(860 - b * 151, 720);
      c.fillStyle = 'rgba(255,216,130,' + (0.022 + 0.024 * sin(t + b) + 0.033 * ease(t / 4)) + ')';
      c.fill();
    });
    c.restore();
    bloom(383, 179, 610, '#ffe6a8', 0.46 * ease(t / 4));
    sparks(t);
  }
  function feather(t) {
    const u = ease(t / 5.5);
    layer(481 + u * 323 + sin(t * 2) * 54, 42 + u * 505, 0.5 + sin(t * 2) * 0.54, 0.93 * ease(t), () => {
      times(64, (i) => {
        const y = i * 2 - 72;
        const w = 25 * pow(sin((i / 64) * PI), 0.7);
        line(0, y, w, y + 31, '#fff3d3', 2.5);
        line(0, y, -0.73 * w, y + 22, '#ecdaba', 2.2);
      });
      line(0, -69, 0, 99, '#fff9dd', 2.5);
    });
  }
  function sign(t) {
    const x = 340 + 560 * ease(t / 3.5);
    times(33, (i) => {
      if (340 + 17 * i < x) line(340 + 17 * i, 420, 350 + 17 * i, 420, '#ffe7af', 2);
    });
    layer(x, 397 + 7 * sin(t * 4), 0.47, ease(t), () => {
      c.strokeStyle = '#ffe2ab';
      c.lineWidth = 3;
      c.fillStyle = '#301c15';
      const nib = new Path2D('M0 0L-24 -76L-14 -107L14 -107L24 -76Z');
      c.fill(nib);
      c.stroke(nib);
      line(0, -2, 0, -53, '#ffe2ab', 2);
      oval(0, -54, 6, 6, '#ffe2ab');
      line(0, -107, 0, -263, '#2b1c19', 26);
      line(-10, -107, -10, -263, '#e5b87a', 2);
    });
    const age = Math.max(0, t - 3.7);
    oval(x, 405 + 265 * age * age, 7 * ease(t / 3), 11 * ease(t / 3), '#110817');
  }
  function blot(t, x, y, max) {
    const p = ease(t * 0.86);
    if (!p) return;
    times(32, (i, a, b, d) => {
      const r = max * p * (0.42 + 0.46 * a);
      oval(
        x + cos(i) * max * p * b * 0.51,
        y + sin(i) * max * p * b * 0.51,
        r,
        r * (0.69 + 0.41 * d),
        '#080e12bf',
      );
    });
  }
  function candles(t) {
    const lamps = [
      [430, 151],
      [455, 142],
      [465, 119],
      [495, 182],
      [505, 158],
      [533, 170],
      [774, 169],
      [802, 155],
      [834, 179],
      [843, 118],
      [869, 161],
      [873, 147],
    ];
    wash('#050911', 0.46 + 0.48 * ease((t - 0.5) / 4.4));
    lamps.forEach(([x, y], i) => {
      const age = t - 0.48 - i * 0.34;
      lamp(x, y, t + i, 1 - ease(age * 6));
      smoke(age, x, y);
    });
  }
  const motion = {
    desk(t) {
      lamp(297, 325, t);
      sparks(t);
    },
    road(t) {
      rain(t);
      mist(t);
    },
    shed(t) {
      lamp(992 - t * 187, 400 + sin(t * 6) * 12, t);
      sparks(t);
    },
    storm(t) {
      mist(t);
      wash('#151928', ease(t / 3) * 0.56);
      rain(t);
    },
    deed(t) {
      bloom(510, 551, 160, '#b93522', 0.5 + 0.29 * sin(t * 3));
      mist(t);
    },
    fire(t) {
      sparks(t, true);
      bloom(706, 180, 542, '#ed560a', 0.33 + 0.1 * sin(t * 12));
    },
    drowned(t) {
      mist(t);
      ripples(t, 487);
      times(4, (i) => {
        const w = frac(t * 0.32 + i / 4);
        layer(562, 620, 0, (1 - w) * 0.77, () =>
          oval(0, 0, 155 + w * 500, 32 + w * 112, '#fad6a8', false, 2.3),
        );
      });
    },
    rose(t) {
      petals(t);
      const u = ease((t - 1.3) * 2.3);
      line(214, 650, 214 + u * 830, 650 - 644 * u, '#fff3cc', 4 * (1 - u));
    },
    letter(t) {
      sparks(t);
      receipt(t);
    },
    vacant: candles,
    departure(t) {
      rain(t);
      lamp(222 + t * 90, 323 + 8 * sin(9 * t), t, 1 - ease(t / 5));
      mist(t);
    },
    custody(t) {
      petals(t * 0.58);
      bars(t);
    },
    clock(t) {
      sparks(t);
      dial(t);
    },
    oath(t) {
      layer(640, 293, 0, ease(t) * 0.94, () => {
        oval(0, 0, 224, 224, '#1b0d0ada');
        for (const r of [141, 147, 215, 221]) oval(0, 0, r, r, '#c49a63', false, 1.6);
        times(13, (i) => {
          const a = (i * circle) / 13 - PI / 2,
            b = a + (circle * 5) / 13;
          line(141 * cos(a), 141 * sin(a), 141 * cos(b), 141 * sin(b), '#ebc48b99', 1.2);
          oval(181 * cos(a), 181 * sin(a), 26, 26, '#c49a6388', false);
        });
      });
      times(13, (i) => {
        const a = (circle * (i + 1)) / 13 - PI / 2;
        const x = 640 + 181 * cos(a),
          y = 293 + 181 * sin(a);
        const age = t - i * 0.32;
        if (age > 0) {
          const drop = y * ease(age * 2.4);
          oval(x, drop, 5, 11, '#5d1923');
          layer(x, y, 0, ease((age - 0.24) * 4), () => {
            oval(0, 0, 20, 20, '#86212b');
            oval(0, 0, 18, 18, '#ffc987', false);
            c.textAlign = 'center';
            c.font = '16px Georgia,serif';
            c.fillStyle = '#ffdfac';
            c.fillText(roman[i + 1], 0, 5);
            bloom(0, 0, 72, '#ff5533', i === 12 ? 0.75 : 0.32);
          });
        }
      });
    },
    ashes(t) {
      sparks(t);
      birds(t);
      bloom(894, 108, 490, '#ffeeb8', 0.47 * ease(t / 4));
    },
    broken(t) {
      glass(t);
      sparks(t);
    },
    blank(t) {
      lamp(300, 336, t);
      sign(t);
    },
    dawn(t) {
      sunlight(t);
      feather(t);
    },
    abyss(t) {
      ripples(t, 350);
      blot(t - 2, 716, 483, 760);
    },
  };
  const shade = c.createRadialGradient(640, 328, 195, 640, 328, 757);
  shade.addColorStop(0, '#04060600');
  shade.addColorStop(0.67, '#080a1024');
  shade.addColorStop(1, '#040606cd');
  return (image, motif, t) => {
    c.fillStyle = '#090b0c';
    c.fillRect(0, 0, 1280, 720);
    if (image?.naturalWidth) c.drawImage(image, 0, 0, 1280, 720);
    motion[motif](t);
    c.fillStyle = shade;
    c.fillRect(0, 0, 1280, 720);
  };
}
