const BACKGROUNDS = (() => {
  const R = Math.random,
    ri = (n) => (R() * n) | 0,
    TAU = Math.PI * 2,
    C = ['#a3195b', '#1667c7', '#d97800', '#14855a', '#6b3fc0', '#c23b22'];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const dot = (g, x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fill();
  };
  const trasy = (W, H) => {
    const D = [W / 2, H / 2],
      n = Math.min(110, Math.max(36, ((W * H) / 11000) | 0)),
      K = W < 700 ? 4 : 6,
      P = [];
    for (let k = 0; P.length < n && k < 6000; k++) {
      const p = [30 + R() * (W - 60), 30 + R() * (H - 60)];
      if (P.every((q) => dist(p, q) > 40)) P.push(p);
    }
    P.sort((a, b) => Math.atan2(a[1] - D[1], a[0] - D[0]) - Math.atan2(b[1] - D[1], b[0] - D[0]));
    const T = Array.from({ length: K }, (_, k) =>
      P.slice(((k * P.length) / K) | 0, (((k + 1) * P.length) / K) | 0).sort(() => R() - 0.5),
    );
    let f = 0,
      idle = 0;
    return {
      step() {
        f++;
        let ok = false;
        for (let q = 0; q < 14; q++) {
          const r = T[ri(K)],
            m = r.length;
          if (m < 3) continue;
          const i = ri(m),
            j = i + 1 + ri(m - i),
            at = (k) => (k < 0 || k >= m ? D : r[k]);
          if (
            dist(at(i - 1), at(j - 1)) + dist(at(i), at(j)) <
            dist(at(i - 1), at(i)) + dist(at(j - 1), at(j)) - 0.01
          ) {
            r.splice(i, j - i, ...r.slice(i, j).reverse());
            ok = true;
            break;
          }
        }
        idle = ok ? 0 : idle + 1;
        return idle < 900;
      },
      draw(g) {
        T.forEach((r, k) => {
          const L = [D, ...r, D];
          g.strokeStyle = C[k];
          g.lineWidth = 3;
          g.lineJoin = 'round';
          g.beginPath();
          L.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
          g.stroke();
          r.forEach((p) => {
            dot(g, p[0], p[1], 7, C[k]);
            dot(g, p[0], p[1], 3.5, '#fff');
          });
          let s = (f * 2.4) % L.slice(1).reduce((a, p, i) => a + dist(p, L[i]), 0);
          for (let i = 1; i < L.length; i++) {
            const d = dist(L[i], L[i - 1]);
            if (s <= d) {
              const u = s / (d || 1);
              dot(
                g,
                L[i - 1][0] + (L[i][0] - L[i - 1][0]) * u,
                L[i - 1][1] + (L[i][1] - L[i - 1][1]) * u,
                10,
                C[k],
              );
              break;
            }
            s -= d;
          }
        });
        g.fillStyle = '#1c1626';
        g.fillRect(D[0] - 15, D[1] - 15, 30, 30);
      },
    };
  };
  const mecz = (W, H) => {
    const m = 26,
      w = W - 2 * m,
      h = H - 2 * m,
      F = [
        [0.05, 0.5],
        [0.2, 0.15],
        [0.18, 0.38],
        [0.18, 0.62],
        [0.2, 0.85],
        [0.38, 0.15],
        [0.36, 0.4],
        [0.36, 0.6],
        [0.38, 0.85],
        [0.47, 0.35],
        [0.47, 0.65],
      ];
    const pl = [0, 1].flatMap((t) =>
      F.map(([x, y]) => ({ t, hx: t ? 1 - x : x, hy: y, x: t ? 1 - x : x, y, s: R() * 9, tr: [] })),
    );
    let who = pl[9],
      to = null,
      u = 0,
      wait = 40,
      f = 0,
      b = [who.x, who.y];
    return {
      step() {
        f++;
        pl.forEach((p, i) => {
          const k = i % 11 ? 1 : 0.12,
            tx = p.hx + (b[0] - 0.5) * 0.42 * k + Math.sin(f / 90 + p.s) * 0.022,
            ty = p.hy + (b[1] - p.hy) * 0.3 * k + Math.cos(f / 80 + p.s) * 0.03;
          p.x += (tx - p.x) * 0.018;
          p.y += (ty - p.y) * 0.018;
          if (f % 5 === 0) {
            p.tr.push([p.x, p.y]);
            if (p.tr.length > 26) p.tr.shift();
          }
        });
        if (to) {
          u += 0.028;
          b = [who.x + (to.x - who.x) * u, who.y + (to.y - who.y) * u];
          if (u >= 1) {
            who = to;
            to = null;
            wait = 20 + ri(50);
          }
        } else {
          b = [who.x + 0.006, who.y + 0.01];
          if (--wait < 0) {
            const c = pl
              .filter((p) => p !== who && (R() < 0.14 || p.t === who.t))
              .sort((a, z) => Math.hypot(a.x - who.x, a.y - who.y) - Math.hypot(z.x - who.x, z.y - who.y));
            to = c[ri(6)];
            u = 0;
          }
        }
        return true;
      },
      draw(g) {
        const X = (x) => m + x * w,
          Y = (y) => m + y * h;
        g.strokeStyle = '#14855a';
        g.lineWidth = 3;
        g.strokeRect(m, m, w, h);
        g.beginPath();
        g.moveTo(X(0.5), m);
        g.lineTo(X(0.5), m + h);
        g.stroke();
        g.beginPath();
        g.arc(X(0.5), Y(0.5), Math.min(w, h) * 0.14, 0, TAU);
        g.stroke();
        [
          [0, 0.15],
          [0.85, 0.15],
          [0, 0.05],
          [0.95, 0.05],
        ].forEach(([x, d]) => g.strokeRect(X(x), Y(d > 0.1 ? 0.2 : 0.36), w * d, h * (d > 0.1 ? 0.6 : 0.28)));
        pl.forEach((p) => {
          const c = p.t ? C[0] : C[1];
          g.strokeStyle = c + '70';
          g.lineWidth = 3;
          g.beginPath();
          p.tr.forEach((q, i) => (i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))));
          g.stroke();
          dot(g, X(p.x), Y(p.y), 11, c);
        });
        dot(g, X(b[0]), Y(b[1]), 7, '#1c1626');
        dot(g, X(b[0]), Y(b[1]), 4, '#fff');
      },
    };
  };
  const wulkan = (W, H) => {
    let P = [],
      f = 0;
    const X = W / 2,
      Y = H * 0.62,
      s = Math.min(1.2, H / 800);
    return {
      step() {
        f++;
        const pow = 1 + 0.5 * Math.sin(f / 70);
        for (let i = 0; i < 7; i++)
          P.push({
            x: X + (R() - 0.5) * 46,
            y: Y,
            vx: (R() - 0.5) * 5 * s,
            vy: -(7 + R() * 7) * s * pow,
            l: 0,
            m: 90 + R() * 90,
            r: 2 + R() * 5,
          });
        if (f % 3 === 0)
          P.push({
            k: 1,
            x: X + (R() - 0.5) * 40,
            y: Y,
            vx: (R() - 0.3) * 0.9,
            vy: -1.4 - R(),
            l: 0,
            m: 260,
            r: 9,
          });
        P.forEach((p) => {
          p.l++;
          p.x += p.vx;
          p.y += p.vy;
          if (p.k) p.r += 0.16;
          else p.vy += 0.17 * s;
        });
        P = P.filter((p) => p.l < p.m && p.y < H + 20);
        return true;
      },
      draw(g) {
        P.forEach((p) => {
          if (p.k) {
            g.globalAlpha = 0.16 * (1 - p.l / p.m);
            dot(g, p.x, p.y, p.r, '#4a4452');
            g.globalAlpha = 1;
          }
        });
        g.fillStyle = '#4a3440';
        g.beginPath();
        g.moveTo(X - 44, Y);
        g.lineTo(X + 44, Y);
        g.quadraticCurveTo(X + W * 0.16, H * 0.86, X + W * 0.4, H);
        g.lineTo(X - W * 0.4, H);
        g.quadraticCurveTo(X - W * 0.16, H * 0.86, X - 44, Y);
        g.fill();
        P.forEach((p) => {
          if (!p.k) {
            const q = p.l / p.m;
            dot(g, p.x, p.y, p.r * (1 - q * 0.5), q < 0.25 ? '#ffb300' : q < 0.55 ? '#f26a1b' : '#b3231a');
          }
        });
      },
    };
  };
  const SEQ =
      'TTGCCGATCCGCCGCCCGTCCACACCCGCCGCCAGCTCACCATGGATGATGATATCGCCGCGCTCGTCGTCGACAACGGCTCCGGCATGTGCAAGGCCGGCTTCGCGGGCGACGATGCCCCCCGGGCCGTCTTCCCCTCCATCGTGGGGCGCCCCAGGCACCAGGGCGTGATGGTGGGCATGGGTCAGAAGGATTCCTATGTGGGCG',
    CO = { A: 'T', T: 'A', C: 'G', G: 'C' },
    KC = { A: '#14855a', C: '#1667c7', G: '#d97800', T: '#c23b22' };
  const dna = (W, H) => {
    let f = 0;
    const st = 38,
      A = H * 0.3;
    return {
      step() {
        f++;
        return true;
      },
      draw(g) {
        g.font = '700 16px system-ui,sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        const off = f * 0.5,
          i0 = Math.floor(off / st) - 1,
          items = [];
        for (let i = i0; i * st - off < W + st; i++) {
          const x = i * st - off,
            a = i * 0.3 + f * 0.012,
            c = SEQ[((i % SEQ.length) + SEQ.length) % SEQ.length],
            y = H / 2 + Math.sin(a) * A,
            z = Math.cos(a);
          g.strokeStyle = '#bdb4c6';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x, H - y);
          g.stroke();
          items.push([x, y, z, c], [x, H - y, -z, CO[c]]);
        }
        items
          .sort((a, b) => a[2] - b[2])
          .forEach(([x, y, z, c]) => {
            const r = 14 + z * 5;
            g.globalAlpha = 0.65 + z * 0.35;
            dot(g, x, y, r, KC[c]);
            g.fillStyle = '#fff';
            g.fillText(c, x, y + 1);
            g.globalAlpha = 1;
          });
      },
    };
  };
  function* quick(a, l = 0, r = a.length - 1) {
    if (l >= r) return;
    let i = l;
    for (let j = l; j < r; j++) {
      yield [j, i, r];
      if (a[j] < a[r]) {
        [a[i], a[j]] = [a[j], a[i]];
        i++;
      }
    }
    [a[i], a[r]] = [a[r], a[i]];
    yield [i];
    yield* quick(a, l, i - 1);
    yield* quick(a, i + 1, r);
  }
  function* heap(a) {
    const n = a.length;
    function* sift(i, m) {
      for (;;) {
        let c = 2 * i + 1;
        if (c >= m) return;
        if (c + 1 < m && a[c + 1] > a[c]) c++;
        yield [i, c];
        if (a[i] >= a[c]) return;
        [a[i], a[c]] = [a[c], a[i]];
        i = c;
      }
    }
    for (let i = (n / 2) | 0; i >= 0; i--) yield* sift(i, n);
    for (let e = n - 1; e > 0; e--) {
      [a[0], a[e]] = [a[e], a[0]];
      yield [0, e];
      yield* sift(0, e);
    }
  }
  function* shell(a) {
    for (let h = (a.length / 2) | 0; h; h = (h / 2) | 0)
      for (let i = h; i < a.length; i++)
        for (let j = i; j >= h && a[j - h] > a[j]; j -= h) {
          [a[j], a[j - h]] = [a[j - h], a[j]];
          yield [j, j - h];
        }
  }
  const sort = (W, H) => {
    const n = Math.max(30, Math.min(130, (W / 11) | 0)),
      a = Array.from({ length: n }, (_, i) => (i + 1) / n),
      alg = [quick, heap, shell];
    let q = ri(3),
      it,
      hot = [],
      hold = 0;
    const start = () => {
      a.sort(() => R() - 0.5);
      it = alg[q++ % 3](a);
    };
    start();
    return {
      step() {
        if (hold) {
          if (!--hold) start();
          return true;
        }
        for (let i = 0; i < 2; i++) {
          const s = it.next();
          if (s.done) {
            hot = [];
            hold = 110;
            break;
          }
          hot = s.value;
        }
        return true;
      },
      draw(g) {
        const w = W / n;
        a.forEach((v, i) => {
          g.fillStyle = hot.includes(i) ? '#1c1626' : `hsl(${325 - v * 125} 68% 46%)`;
          g.fillRect(i * w + 1, H - v * H * 0.82, w - 2, v * H * 0.82);
        });
      },
    };
  };
  const ipc = (W, H) => {
    const n = W < 700 ? 9 : 16,
      S = [W / 2, H / 2],
      N = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU;
        return {
          p: [W / 2 + Math.cos(a) * (W * 0.44 - 14), H / 2 + Math.sin(a) * (H * 0.42 - 10)],
          sub: [0, 1, 2].filter(() => R() < 0.45),
          g: 0,
        };
      });
    let M = [],
      f = 0,
      pulse = 0;
    return {
      step() {
        if (f++ % 34 === 0) M.push({ a: N[ri(n)].p, b: S, u: 0, t: ri(3), up: 1 });
        M.forEach((m) => (m.u += 0.013));
        M.filter((m) => m.u >= 1).forEach((m) => {
          if (m.up) {
            pulse = 1;
            N.forEach((c) => {
              if (c.sub.includes(m.t)) M.push({ a: S, b: c.p, u: 0, t: m.t, c });
            });
          } else m.c.g = 1;
        });
        M = M.filter((m) => m.u < 1);
        N.forEach((c) => (c.g *= 0.95));
        pulse *= 0.93;
        return true;
      },
      draw(g) {
        g.lineWidth = 2;
        g.strokeStyle = '#cfc6d8';
        N.forEach((c) => {
          g.beginPath();
          g.moveTo(...S);
          g.lineTo(...c.p);
          g.stroke();
        });
        N.forEach((c) => {
          dot(g, ...c.p, 17 + c.g * 9, '#1c1626');
          c.sub.forEach((t, i) => dot(g, c.p[0] + (i - (c.sub.length - 1) / 2) * 9, c.p[1], 3.6, C[t]));
        });
        g.fillStyle = '#1c1626';
        const r = 30 + pulse * 9;
        g.fillRect(S[0] - r, S[1] - r, 2 * r, 2 * r);
        M.forEach((m) => {
          const x = m.a[0] + (m.b[0] - m.a[0]) * m.u,
            y = m.a[1] + (m.b[1] - m.a[1]) * m.u;
          g.fillStyle = C[m.t];
          g.fillRect(x - 13, y - 9, 26, 18);
          g.strokeStyle = '#fff';
          g.beginPath();
          g.moveTo(x - 11, y - 7);
          g.lineTo(x, y + 2);
          g.lineTo(x + 11, y - 7);
          g.stroke();
        });
      },
    };
  };
  const snieg = (W, H) => {
    const c = 5,
      n = Math.ceil(W / c) + 1,
      base = (i) => {
        const x = i * c,
          k = Math.floor(x / 38);
        return H * 0.16 + (k % 2 ? 26 : 0) + (Math.floor(x / 304) % 3 === 1 ? H * 0.13 : 0);
      },
      wall = Array.from({ length: n }, (_, i) => base(i)),
      sn = new Float32Array(n),
      mk = (y) => ({ x: R() * W, y, r: 1.6 + R() * 3.4, s: R() * 9 }),
      F = Array.from({ length: Math.min(520, ((W * H) / 2200) | 0) }, () => mk(R() * H));
    let f = 0;
    return {
      step() {
        f++;
        const wind = Math.sin(f / 260) * 1.3 + 0.3;
        F.forEach((p) => {
          p.y += 0.6 + p.r * 0.42;
          p.x = (p.x + wind * p.r * 0.3 + Math.sin(f / 40 + p.s) * 0.4 + W) % W;
          const i = (p.x / c) | 0;
          if (p.y > H - wall[i] - sn[i]) {
            if (sn[i] < 46) sn[i] += p.r * 0.42;
            Object.assign(p, mk(-9));
          }
        });
        if (f % 3 === 0)
          for (let i = 1; i < n; i++) {
            const d = wall[i] + sn[i] - wall[i - 1] - sn[i - 1];
            if (Math.abs(d) > 3 && Math.abs(wall[i] - wall[i - 1]) < 1) {
              sn[i] -= d * 0.2;
              sn[i - 1] += d * 0.2;
            }
          }
        return true;
      },
      draw(g) {
        g.fillStyle = '#c4d8ee';
        g.fillRect(0, 0, W, H);
        const col = (fn, s) => {
          g.fillStyle = s;
          g.beginPath();
          g.moveTo(0, H);
          for (let i = 0; i < n; i++) {
            g.lineTo(i * c, H - fn(i));
            g.lineTo(i * c + c, H - fn(i));
          }
          g.lineTo(W, H);
          g.fill();
        };
        col((i) => wall[i] + sn[i], '#fff');
        col((i) => wall[i], '#46587c');
        F.forEach((p) => dot(g, p.x, p.y, p.r, '#fff'));
      },
    };
  };

  return [
    { id: 'cvrptw', n: { pl: 'trasy pojazdów', en: 'vehicle routes' }, make: trasy },
    { id: 'matchvision', n: { pl: 'mecz', en: 'football match' }, make: mecz },
    { id: 'wulkan', n: { pl: 'wulkan', en: 'volcano' }, make: wulkan },
    { id: 'bioinformatyka', n: { pl: 'sekwencja DNA', en: 'DNA sequence' }, make: dna },
    { id: 'aisd', n: { pl: 'sortowanie', en: 'sorting' }, make: sort },
    { id: 'ipc', n: { pl: 'wiadomości między procesami', en: 'messages between processes' }, make: ipc },
    { id: 'zimoweruiny', n: { pl: 'śnieg na murach', en: 'snow on the walls' }, make: snieg },
  ];
})();
