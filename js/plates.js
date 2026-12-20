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
    if (t < 0 || t > 2.9) return;
    const height = Math.min(t * 82, 144);
    layer(x, y, 0, 0.34 * ease(t * 4) * (1 - ease((t - 1) / 1.85)), () => {
      for (let j = 0; j < 4; j++) {
        c.beginPath();
        for (let k = 0; k < 23; k++) {
          const h = (height * k) / 22,
            lean = h * (0.14 + 0.075 * j + 0.21 * sin(h * 0.071 - t * 3.1 + j * 0.34));
          c.lineTo(lean, -h - 30 * Math.max(0, t - 0.98));
        }
        c.lineWidth = 1.1 + j * 0.62;
        c.strokeStyle = '#cfdee276';
        c.stroke();
      }
    });
  }
  function gold(x0, y0, x1, y1) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    ['#55351d', '#d69c54', '#fff3bf', '#885023', '#442416', '#dba668', '#82552d'].forEach((col, i) =>
      g.addColorStop(i / 6, col),
    );
    return g;
  }
  function brassRing(x, y, size, width) {
    oval(x, y, size, size, gold(x - size, y - size, x + size, y + size), false, width);
  }
  function path(shape, fill, stroke, width = 1) {
    const p = new Path2D(shape);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }
  // Fibres and the two pale folds on the stationery are anchored in paper coordinates.
  function stationery(w, h) {
    const tint = c.createLinearGradient(-w, -h, w, h);
    tint.addColorStop(0, '#b69566');
    tint.addColorStop(0.45, '#eeddb1');
    tint.addColorStop(1, '#b1966e');
    c.shadowBlur = 31;
    c.shadowColor = '#060406';
    c.shadowOffsetY = 14;
    c.fillStyle = tint;
    c.fillRect(-w, -h, 2 * w, 2 * h);
    c.shadowBlur = 0;
    c.shadowOffsetY = 0;
    times(490, (i, a, b, d) => {
      const x = (2 * a - 1) * (w - 6),
        y = (2 * b - 1) * (h - 2);
      line(x, y, x + 5 * d, y + b - 1, i % 2 ? '#63432426' : '#ffeda921', 0.9);
    });
    for (const x of [-w / 3, w / 3]) {
      line(x, -h, x, h, '#9e784337', 2);
      line(x + 2, -h, x + 2, h, '#fff6cc5e');
    }
    c.strokeStyle = '#6347299d';
    c.lineWidth = 1;
    for (const edge of [9, 13]) c.strokeRect(-w + edge, -h + edge, 2 * w - 2 * edge, 2 * h - 2 * edge);
    c.fillStyle = '#3f2b1b';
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
      stationery(250, 133);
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
  // Suspended brass watch. The fob, stem, rim and hands share a damped pendulum.
  function dial(t) {
    const p = ease((t - 0.48) / 4);
    const swing = 0.094 * sin(t * 4.8) * Math.exp(-0.53 * t);
    layer(332, -50, swing, ease(t * 1.32), () => {
      times(10, (i) => {
        const sx = 5 + 2 * sin(i * 0.9);
        oval(0, i * 11, sx, 8, '#24120c', false, 6);
        oval(0, i * 11, sx, 8, gold(-sx, 0, sx, 0), false, 3.6);
      });
      brassRing(0, 137, 27, 6);
      c.fillStyle = gold(-15, 0, 15, 0);
      c.fillRect(-15, 149, 30, 22);
      times(10, (i) => line(-14 + i * 3, 151, -14 + i * 3, 169, '#4a251a99', 1));
      c.translate(0, 360);
      c.shadowColor = '#000b';
      c.shadowBlur = 39;
      c.shadowOffsetY = 21;
      oval(0, 0, 194, 194, '#1a120d');
      c.shadowBlur = c.shadowOffsetY = 0;
      brassRing(0, 0, 187, 18);
      brassRing(0, 0, 177, 3);
      times(128, (i) =>
        layer(0, 0, (i * circle) / 128, 0.84, () => line(0, -192, 0, -184, '#24171170', 1.7)),
      );
      const enamel = c.createRadialGradient(-27, -65, 0, 0, 0, 179);
      enamel.addColorStop(0, '#484335');
      enamel.addColorStop(0.81, '#191b1b');
      enamel.addColorStop(1, '#090a0b');
      oval(0, 0, 174, 174, enamel);
      times(60, (i) =>
        layer(0, 0, (i * circle) / 60, 1, () =>
          line(0, -166, 0, i % 5 ? -159 : -152, '#d7be8c', i % 5 ? 1 : 3),
        ),
      );
      brassRing(0, 0, 113, 1.5);
      c.textAlign = 'center';
      c.fillStyle = '#ffe7b9';
      c.font = '22px Georgia,serif';
      times(12, (i) => {
        const a = ((i + 1) * PI) / 6;
        c.fillText(roman[i + 1], 133 * sin(a), 7 - 133 * cos(a));
      });
      c.font = '13px Georgia,serif';
      c.fillStyle = '#e0ca9e';
      c.fillText('H A N W I C K', 0, -74);
      c.fillStyle = '#100e0b';
      c.fillRect(-46, 45, 92, 36);
      c.strokeStyle = gold(-46, 45, 46, 81);
      c.strokeRect(-46, 45, 92, 36);
      c.fillStyle = '#f1d196';
      c.font = 'bold 26px Georgia,serif';
      c.fillText(1896 + Math.round(p * 30), 0, 72);
      function hand(angle, length, width) {
        layer(0, 0, angle, 1, () => {
          c.scale(width, length);
          c.shadowColor = '#020304';
          c.shadowBlur = 4;
          c.shadowOffsetY = 3;
          path('M-3 26L-2 -85L-7 -99L0 -122L7 -99L2 -85L3 26Z', gold(-6, 0, 6, 0), '#f7cf88', 0.7);
          c.shadowBlur = c.shadowOffsetY = 0;
          oval(0, -99, 2.3, 5.2, '#201a17');
        });
      }
      hand(p * circle * 0.25 - PI / 6, 0.86, 1.32);
      hand(p * circle * 3, 1.25, 0.87);
      brassRing(0, 0, 9, 6);
      oval(0, 0, 6, 6, '#372313');
      // A glancing reflection catches the bevel as time stops.
      const x = -318 + 612 * ease(t / 5.9);
      const glint = c.createLinearGradient(x - 100, -65, x + 100, 65);
      glint.addColorStop(0, '#ffe6b500');
      glint.addColorStop(0.34, '#fff6d51b');
      glint.addColorStop(0.45, '#ffffe92c');
      glint.addColorStop(1, '#ffe6b500');
      oval(0, 0, 174, 174, glint);
    });
  }
  function glass(t) {
    // Two separately timed fractures spread from the two wax seals.
    function branch(x, y, angle, depth, start, key) {
      for (let i = 0; i < depth; i++) {
        const age = t - start;
        if (age < 0) return;
        angle += (seed(key + i) - 0.5) * 0.68;
        const len = (15 + seed(key - i) * 39) * ease(age * 12);
        const u = x + len * cos(angle),
          v = y + len * sin(angle);
        const glint = 0.24 + 0.7 * (1 - ease(age / 0.6)) + 0.09 * sin(t * 2.1 + key);
        line(x, y, u, v, '#070705d9', depth > 7 ? 3 : 1.7);
        line(x + 1.3, y - 1.2, u + 1.3, v - 1.2, 'rgba(255,238,194,' + glint + ')', 1);
        if (i % 3 === 1 && depth > 7) {
          branch(x, y, angle + (seed(key + i * 3) < 0.5 ? 0.76 : -1.03), 4, start + 0.1, key + 22);
          if (age > 0)
            layer(x, y, angle, 0.44 * (1 - ease(age / 1.08)), () => {
              path('M0 0L20 -14L28 3Z', '#fff4d7');
            });
        }
        x = u;
        y = v;
        start += 0.073;
      }
    }
    times(7, (i, a) => branch(683, 606, PI + (i * PI) / 6, 18, 1.06 + a * 0.68, 33 * i));
    times(4, (i, a) => branch(913, 644, PI * 1.28 + i * 0.6, 13, 1.74 + a * 0.48, 71 * i));
    wash('#141a24', 0.32 * ease((t - 2.1) / 2.4));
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
    const dawn = ease(t / 5.35);
    wash('#161826', 0.34 * (1 - dawn));
    // Daylight enters through the mullions at the left of the nursery.
    c.save();
    c.globalCompositeOperation = 'screen';
    times(4, (i, a) => {
      const x = 53 + 69 * i;
      const g = c.createLinearGradient(x, 0, 875, 687);
      g.addColorStop(0, '#ffeab678');
      g.addColorStop(0.5, '#ffd38a42');
      g.addColorStop(1, '#ffc87400');
      c.globalAlpha = 0.15 + 0.62 * dawn;
      const u = 600 + 142 * i + 65 * dawn;
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x, 38);
      c.lineTo(x + 54, 38);
      c.lineTo(u + 109, 720);
      c.lineTo(u, 720);
      c.fill();
    });
    c.restore();
    bloom(244, 175, 618, '#ffe6b2', 0.38 * dawn);
    times(103, (i, a, b, d) => {
      const age = frac(b + t * (0.022 + 0.046 * d));
      const x = 40 + 810 * a + sin(t * 1.12 + b * 22) * 17;
      const y = 653 * (1 - age);
      layer(x, y, 0, dawn * sin(age * PI) * 0.86, () =>
        oval(0, 0, 1.9 * d + 0.45, 2.15 * d + 0.38, '#ffedc1'),
      );
    });
  }
  function feather(t) {
    // A downstroke rolls to the reverse side, then comes to rest on John's letter.
    const u = sat(t / 5.45);
    const flutter = sin(u * PI);
    const x = 215 + 245 * u + 123 * sin(12 * u) * flutter;
    const y = 64 + 481 * u + 27 * cos(13 * u) * flutter;
    const tilt = -0.94 + 0.86 * flutter * sin(13 * u) + 0.41 * (1 - u);
    layer(x + 11, 551, -0.31, ease((u - 0.75) * 4) * 0.37, () => oval(0, 0, 86, 7, '#331c0f'));
    layer(x, y, tilt, ease(t * 1.8), () => {
      c.scale(0.72 + 0.27 * cos(t * 4) * flutter, 0.76);
      times(92, (i, a, b) => {
        const f = i / 92,
          h = -93 + 169 * f,
          bend = 15 * sin(PI * f);
        const w = 32 * pow(sin(PI * f), 0.73) * (1 - 0.16 * b);
        const bristle = h - 12 + 39 * f;
        line(bend, h, bend + w, bristle, i % 4 ? '#fff4d5' : '#d9c8a7', 2.7);
        line(bend, h, bend - 0.77 * w, bristle - 4, i % 3 ? '#eedebf' : '#fff3d4', 2.2);
      });
      path('M0 -93Q31 -9 -8 102', null, '#a98d65', 3.3);
      path('M1 -93Q32 -9 -7 102', null, '#fffaeb', 2);
    });
  }
  function sign(t) {
    const rise = ease((t - 0.15) / 1.15);
    layer(665, 322 + 160 * (1 - rise), -0.065, rise, () => {
      stationery(320, 147);
      c.textAlign = 'center';
      c.font = 'bold 20px Georgia,serif';
      c.fillText('H A N W I C K     ·     1 8 9 6', 0, -88);
      line(-263, -64, 263, -64, '#785732');
      c.textAlign = 'left';
      c.font = 'italic 26px Georgia,serif';
      c.fillText('Leon Grey', -252, -21);
      c.fillText('VII', 171, -21);
      line(-256, 0, 254, 0, '#69462991');
      c.font = 'italic 20px Georgia,serif';
      c.fillText('By order of', -253, 67);
      times(34, (i) => line(-133 + i * 11, 69, -127 + i * 11, 69, '#61411f', 1.25));
      const tip = 2 * ease((t - 1.6) / 1.7) - 1;
      const drop = ease((t - 3.78) / 0.21);
      layer(-34 + tip * 13, -16 + drop * 78, 0, ease((t - 2.2) * 1.3), () => {
        if (t < 3.99) oval(0, 0, 5, 8, '#1b1513');
        else {
          const spread = 0.4 + 0.6 * ease((t - 3.99) / 1.56);
          c.scale(spread, spread);
          times(16, (i, a, b) =>
            oval(11 * cos(i) * b, 11 * sin(i) * b, 4 + a * 9, 3 + a * 9, '#171419ca'),
          );
          oval(28, 4, 2, 3, '#261920');
          oval(-24, -12, 3, 2, '#261920');
        }
      });
      layer(
        -34 + tip * 13 + 281 * ease((t - 4.2) / 1.25),
        -23 + 5 * sin(4 * t) - 182 * ease((t - 4.2) / 1.12),
        0.76 + 0.04 * sin(t * 2),
        ease((t - 0.6) * 1.8) * (1 - ease((t - 4.26) / 1.24)),
        () => {
          c.shadowColor = '#1a0d0a71';
          c.shadowOffsetY = 17;
          c.shadowOffsetX = 6;
          c.shadowBlur = 18;
          path('M0 0L-23 -67L-13 -103L13 -103L23 -67Z', gold(-23, 0, 20, 0), '#392212', 1.15);
          line(0, -93, 0, -321, '#2f190f', 28);
          c.shadowBlur = c.shadowOffsetX = c.shadowOffsetY = 0;
          line(-9, -96, -9, -321, '#895336', 4);
          for (const y of [-96, -105, -122]) line(-17, y, 17, y, gold(-17, 0, 17, 0), 5);
          line(0, 0, 0, -54, '#1f140d', 1.3);
          oval(0, -54, 5, 5, '#120e0b');
          brassRing(0, -54, 6, 1);
          path('M-8 -69Q-12 -37 0 -27Q12 -37 8 -69M-5 -74L0 -86L5 -74Z', null, '#56381f', 1.2);
        },
      );
    });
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
    // On the original plate, accumulated candlelight is already painted in.
    // Restore a little at each individual wick, keeping the moonlit window visible.
    wash('#050710', 0.52 + 0.27 * ease((t - 0.4) / 4.3));
    bloom(1130, 92, 360, '#6986a5', 0.14);
    lamps.forEach(([x, y], i) => {
      const age = t - 0.48 - i * 0.345;
      const alive = 1 - ease(age * 7.4);
      const strength = alive * (0.85 + 0.09 * cos(t * 19 + i) + 0.06 * sin(11 * t + i * 4));
      if (strength > 0) {
        bloom(x, y + 6, 62, '#ff841b', 0.3 * strength);
        bloom(x, y + 65, 176, '#d87931', 0.088 * strength);
        bloom(x, y, 16, '#ffb33c', 0.65 * strength, 1.45);
        layer(x, y + 7, 0.13 * sin(7 * t + i), alive, () => {
          c.scale(0.73, strength);
          path('M0 2Q-9 1 -3 -9L1 -21Q10 1 0 2', '#ffd272');
          oval(0, -4, 3, 6, '#fff9dc');
        });
      }
      layer(x, y, 0, 1 - alive, () => oval(0, 1, 10, 15, '#1b1614ae'));
      smoke(age, x, y);
    });
  }
  const motion = {
    desk(t) {
      lamp(345, 353, t, 0.74);
      sparks(t);
    },
    road(t) {
      rain(t);
      mist(t);
    },
    shed(t) {
      bloom(992 - t * 187, 401 + sin(t * 6) * 9, 290, '#ffc164', 0.41);
      bloom(992 - t * 187, 537 + sin(t * 6) * 9, 216, '#e99147', 0.38, 0.21);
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
        const w = frac(t * 0.29 + i / 4);
        layer(562, 623, 0, sin(PI * w) * 0.5, () => {
          const r = 151 + w * 426;
          for (let j = 0; j < 19; j++) {
            c.beginPath();
            c.ellipse(0, 0, r, r * 0.18, 0, j * 0.33, j * 0.33 + 0.3 * seed(j));
            c.strokeStyle = j % 3 ? '#e3d3ab' : '#95b5c2';
            c.lineWidth = 1.4;
            c.stroke();
          }
        });
      });
    },
    rose(t) {
      const u = ease((t - 1.3) * 2.3);
      const x = 183 + 222 * u,
        y = 497 - 156 * u;
      line(183, 497, x, y, '#140908b3', 4);
      line(184, 498, x + 1, y + 1, '#ffe3b5a6', 1.5);
      if (u > 0 && u < 1) bloom(x, y, 39, '#ffe9be', sin(PI * u));
      petals(t);
    },
    letter(t) {
      sparks(t);
      receipt(t);
    },
    vacant: candles,
    departure(t) {
      rain(t);
      lamp(350, 261, t, 0.68);
      bloom(702, 548, 126, '#e49853', 0.18 + 0.05 * sin(9 * t), 0.19);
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
          const fall = sat(age / 0.32);
          if (fall < 1) oval(x, y * fall * fall, 4, 9, '#612428');
          const ink = ease((age - 0.32) * 5.2);
          layer(x, y, 0, ink, () => {
            c.scale(0.7 + 0.3 * ink, 0.7 + 0.3 * ink);
            const wax = c.createRadialGradient(-8, -9, 0, 0, 0, 24);
            wax.addColorStop(0, '#9f4433');
            wax.addColorStop(0.5, '#631710');
            wax.addColorStop(1, '#35120e');
            oval(0, 0, 21, 21, wax);
            brassRing(0, 0, 18, 1.6);
            c.textAlign = 'center';
            c.font = '16px Georgia,serif';
            c.fillStyle = '#ffdfac';
            c.fillText(roman[i + 1], 0, 5);
            bloom(0, 0, 62, '#ff7231', (i === 12 ? 0.39 : 0.24) * (1 - ease((age - 0.4) * 1.9)));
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
      lamp(345, 353, t, 0.74);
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
    // Slow optical push toward the action. Foreground objects stay independent.
    const shift = ease(t / 6.4);
    const scale = 1 + 0.048 * shift;
    const y = motif === 'vacant' ? 190 : motif === 'drowned' ? 568 : 340;
    c.save();
    c.translate(640 * (1 - scale), y * (1 - scale));
    c.scale(scale, scale);
    if (image?.naturalWidth) c.drawImage(image, 0, 0, 1280, 720);
    motion[motif](t);
    c.restore();
    c.fillStyle = shade;
    c.fillRect(0, 0, 1280, 720);
  };
}
