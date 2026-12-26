// Maré Cega: um mar à noite, 10 x 10, com cinco navios escondidos. As balas caem sozinhas:
// água abre um anel claro, acerto vira brasa e o navio inteiro atingido vai ao fundo. Com o
// ponteiro sobre o mar, a mira segue a casa e o tiro sai ali.

import { telaCanvas } from './tela.js';

const N = 10;
const FROTA = [5, 4, 3, 3, 2];
const FUNDURA = 1.3; // quanto a borda de longe fica menor que a de perto
const QUEDA = 0.7; // s de voo da bala
const INTERVALO = 0.95; // s entre os tiros de quem joga sozinho
const AFUNDA = 2.8; // s do navio indo ao fundo
const PLANCTON = '55 240 203';
const CLARO = '196 255 245';
const BRASA = '255 92 46';
const OSSO = '244 236 217';
const LUA = '180 205 216';

// Um ponto de luz desenhado uma vez só; depois é só carimbar.
function brilho(rgb) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgb(${rgb} / 1)`);
  g.addColorStop(0.3, `rgb(${rgb} / 0.42)`);
  g.addColorStop(1, `rgb(${rgb} / 0)`);
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return c;
}

export function cenaMareCega(tela) {
  const { canvas, ctx, medir: medirTela } = telaCanvas(tela);
  const fundo = document.createElement('canvas');
  const fctx = fundo.getContext('2d');
  const luzes = { plancton: brilho(PLANCTON), brasa: brilho(BRASA), osso: brilho(OSSO) };

  let W = 1;
  let H = 1;
  let lado = 1; // largura da borda de perto
  let alto = 1;
  let topo = 0;
  let pontos = []; // o plâncton espalhado
  let navios = [];
  let marcas = []; // por casa: 0 sem tiro, 1 água, 2 acerto
  let balas = [];
  let aneis = [];
  let tiros = 0;
  let espera = 0.5;
  let recarga = 0;
  let fim = 0;
  let surge = 1;
  let tempo = 0;
  let quieto = false;
  let toque = null; // a última casa tocada, para a mira ficar um instante
  const rato = { x: 0, y: 0, dentro: false };

  const casa = (i, j) => j * N + i;
  const escala = (v) => 1 / (FUNDURA - ((FUNDURA - 1) * v) / N);

  /** Ponto do tabuleiro (em casas) na tela, e a largura de uma casa ali. */
  function ponto(u, v) {
    const s = escala(v);
    const s0 = 1 / FUNDURA;
    return [W / 2 + (u / N - 0.5) * lado * s, topo + (alto * (s - s0)) / (1 - s0), (lado * s) / N];
  }

  /** A casa sob um ponto da tela, ou null fora do tabuleiro. */
  function onde(x, y) {
    const s0 = 1 / FUNDURA;
    const s = s0 + ((y - topo) / alto) * (1 - s0);
    if (s < s0 || s > 1) return null;
    const i = Math.floor(((x - W / 2) / (lado * s) + 0.5) * N);
    const j = Math.floor(((FUNDURA - 1 / s) / (FUNDURA - 1)) * N);
    return i >= 0 && i < N && j >= 0 && j < N ? { i, j } : null;
  }

  function carimbo(c, luz, x, y, r, alfa) {
    c.globalAlpha = Math.max(0, Math.min(1, alfa));
    c.drawImage(luz, x - r, y - r, r * 2, r * 2);
    c.globalAlpha = 1;
  }

  function caminho(c, pts) {
    c.beginPath();
    for (const [u, v] of pts) {
      const [x, y] = ponto(u, v);
      c.lineTo(x, y);
    }
    c.closePath();
  }

  // ---- A partida ----------------------------------------------------------------------
  function recomecar() {
    const ocupadas = new Set();
    navios = FROTA.map((n) => {
      for (;;) {
        const deitado = Math.random() < 0.5;
        const i = Math.floor(Math.random() * (deitado ? N - n + 1 : N));
        const j = Math.floor(Math.random() * (deitado ? N : N - n + 1));
        const casas = Array.from({ length: n }, (_, k) => casa(i + (deitado ? k : 0), j + (deitado ? 0 : k)));
        if (casas.some((c) => ocupadas.has(c))) continue;
        casas.forEach((c) => ocupadas.add(c));
        return { n, i, j, deitado, casas, fundo: -1 }; // fundo: há quanto tempo está afundando
      }
    });
    marcas = new Array(N * N).fill(0);
    balas = [];
    aneis = [];
    tiros = 0;
    espera = 0.5;
    fim = 0;
    toque = null;
  }

  const livre = (c) => !marcas[c] && !balas.some((b) => b.c === c);

  function atirar(c) {
    if (fim || !livre(c)) return false;
    balas.push({ c, p: 0, desvio: Math.random() - 0.5 });
    return true;
  }

  function cair(c) {
    const i = c % N;
    const j = Math.floor(c / N);
    const navio = navios.find((n) => n.casas.includes(c));
    marcas[c] = navio ? 2 : 1;
    tiros++;
    aneis.push({ u: i + 0.5, v: j + 0.5, vida: 1, cor: navio ? BRASA : CLARO, raio: navio ? 0.9 : 1.15 });
    if (navio && navio.casas.every((k) => marcas[k] === 2)) {
      navio.fundo = 0;
      if (navios.every((n) => n.fundo >= 0)) fim = AFUNDA + 1.2;
    }
  }

  /** A escolha de quem joga sozinho: termina o navio ferido, senão procura de duas em duas casas. */
  function escolher() {
    const sorteia = (l) => l[Math.floor(Math.random() * l.length)];
    const perto = [];
    const linha = [];
    for (const n of navios) {
      if (n.fundo >= 0) continue;
      const feridas = n.casas.filter((c) => marcas[c] === 2);
      for (const c of feridas) {
        const i = c % N;
        const j = Math.floor(c / N);
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const a = i + di;
          const b = j + dj;
          if (a < 0 || b < 0 || a >= N || b >= N || !livre(casa(a, b))) continue;
          perto.push(casa(a, b));
          if (feridas.includes(c - di - dj * N)) linha.push(casa(a, b));
        }
      }
    }
    if (linha.length) return sorteia(linha);
    if (perto.length) return sorteia(perto);
    const todas = marcas.map((_, c) => c).filter(livre);
    const xadrez = todas.filter((c) => ((c % N) + Math.floor(c / N)) % 2 === 0);
    return sorteia(xadrez.length ? xadrez : todas);
  }

  // ---- O desenho ----------------------------------------------------------------------
  // O que não se mexe: a noite, a luz sobre a água, a grade e as coordenadas.
  function pintarFundo(dpr) {
    fundo.width = canvas.width;
    fundo.height = canvas.height;
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = fctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#02060a');
    g.addColorStop(0.55, '#07141d');
    g.addColorStop(1, '#040b11');
    fctx.fillStyle = g;
    fctx.fillRect(0, 0, W, H);
    carimbo(fctx, luzes.plancton, W / 2, topo + alto * 0.6, Math.max(lado, alto) * 0.75, 0.13);

    caminho(fctx, [[0, 0], [N, 0], [N, N], [0, N]]);
    fctx.fillStyle = 'rgb(2 6 10 / 0.42)';
    fctx.fill();
    fctx.lineWidth = 1;
    for (let k = 0; k <= N; k++) {
      fctx.strokeStyle = `rgb(${LUA} / ${k === 0 || k === N ? 0.34 : 0.14})`;
      for (const [a, b] of [[[k, 0], [k, N]], [[0, k], [N, k]]]) {
        fctx.beginPath();
        fctx.moveTo(...ponto(...a).slice(0, 2));
        fctx.lineTo(...ponto(...b).slice(0, 2));
        fctx.stroke();
      }
    }
    fctx.fillStyle = `rgb(${LUA} / 0.5)`;
    fctx.font = `${Math.max(8, Math.round(lado / 44))}px ui-monospace, Consolas, monospace`;
    fctx.textAlign = 'center';
    fctx.textBaseline = 'middle';
    for (let k = 0; k < N; k++) {
      const [x, y, c] = ponto(k + 0.5, 0);
      fctx.fillText('ABCDEFGHIJ'[k], x, y - c * 0.36);
      const [lx, ly, lc] = ponto(0, k + 0.5);
      fctx.fillText(k + 1, lx - lc * 0.38, ly);
    }
  }

  function medir() {
    const m = medirTela();
    W = m.w;
    H = m.h;
    lado = Math.max(1, Math.min(W * 0.86, (H * 0.74) / 0.9));
    alto = lado * 0.9;
    topo = (H - alto) / 2 + Math.min(20, H * 0.035);
    pontos = Array.from({ length: Math.round((W * H) / 4200) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      fase: Math.random() * 6.2832,
      ritmo: 0.5 + Math.random() * 1.4,
      r: 1.5 + Math.random() * 3.5,
    }));
    pintarFundo(m.dpr);
  }

  // As ondas de brilho e o plâncton que pisca.
  function mar() {
    const faixas = 11;
    ctx.lineWidth = 1.2;
    for (let k = 0; k < faixas; k++) {
      const y = ((k + 0.5) / faixas) * H;
      const pulso = Math.max(0, Math.sin(tempo * 0.55 + k * 1.9));
      ctx.strokeStyle = `rgb(${PLANCTON} / ${0.04 + 0.13 * pulso ** 3})`;
      ctx.beginPath();
      for (let p = 0; p <= 24; p++) {
        const x = (p / 24) * W;
        const sobe = Math.sin(p * 0.55 + tempo * 0.9 + k * 2.3) * 4 + Math.sin(p * 0.23 - tempo * 0.6 + k) * 6;
        ctx.lineTo(x, y + sobe);
      }
      ctx.stroke();
    }
    for (const p of pontos) {
      const a = Math.max(0, Math.sin(tempo * p.ritmo + p.fase));
      if (a > 0.05) carimbo(ctx, luzes.plancton, p.x, p.y, p.r, a * a * 0.75);
    }
  }

  // Os cinco navios no alto: acesos enquanto boiam, em brasa depois que afundam.
  function placar() {
    const passo = Math.min(11, (W - 40) / 24);
    const vao = passo * 0.9;
    let x = (W - (FROTA.reduce((s, n) => s + n, 0) * passo + vao * (FROTA.length - 1))) / 2;
    const y = Math.max(8, topo / 2 - 6);
    for (const n of navios) {
      ctx.fillStyle = n.fundo >= 0 ? `rgb(${BRASA} / 0.4)` : `rgb(${PLANCTON} / 0.85)`;
      const w = n.n * passo;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w - passo * 0.55, y + 6);
      ctx.lineTo(x + passo * 0.35, y + 6);
      ctx.fill();
      x += w + vao;
    }
  }

  /** O casco aparece quando o navio afunda, desce de popa e some; fica só o contorno. */
  function navio(n) {
    if (n.fundo < 0) return;
    const p = Math.min(1, n.fundo / AFUNDA);
    const no = (ao, atraves) => (n.deitado ? [n.i + ao, n.j + atraves] : [n.i + atraves, n.j + ao]);
    const casco = [
      no(0.14, 0.32), no(n.n - 0.6, 0.22), no(n.n - 0.08, 0.5),
      no(n.n - 0.6, 0.78), no(0.14, 0.68),
    ];
    // O que sobra no fundo.
    caminho(ctx, casco);
    ctx.fillStyle = `rgb(${BRASA} / ${0.1 * p})`;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgb(${BRASA} / ${0.45 * p})`;
    ctx.stroke();
    if (p >= 1) return;

    const [mx, my, c] = ponto(...no(n.n / 2, 0.5));
    const some = 1 - Math.max(0, (p - 0.45) / 0.55);
    carimbo(ctx, luzes.brasa, mx, my, c * n.n * 0.75, 0.55 * some);
    ctx.save();
    ctx.translate(mx, my + p * p * c * 0.7);
    ctx.rotate((n.deitado ? 1 : 0.45) * p * p * 0.22);
    ctx.scale(1 - p * 0.18, 1 - p * 0.18);
    ctx.translate(-mx, -my);
    ctx.globalAlpha = some;
    caminho(ctx, casco);
    ctx.fillStyle = '#10303f';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `rgb(${OSSO} / 0.8)`;
    ctx.stroke();
    // Mastros e velas, de trás para a frente.
    for (let k = 1; k < n.n; k += n.n > 3 ? 2 : 1) {
      const [x, y, s] = ponto(...no(k, 0.5));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y - s * 0.95);
      ctx.stroke();
      ctx.fillStyle = `rgb(${OSSO} / 0.7)`;
      ctx.beginPath();
      ctx.moveTo(x, y - s * 0.92);
      ctx.lineTo(x + s * 0.46, y - s * 0.34);
      ctx.lineTo(x, y - s * 0.28);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    // Bolhas subindo.
    for (let k = 0; k < n.n * 3; k++) {
      const [x, y, s] = ponto(...no(((k * 0.618) % 1) * n.n, 0.25 + ((k * 0.377) % 1) * 0.5));
      const u = (n.fundo * 0.9 + k * 0.29) % 1;
      carimbo(ctx, luzes.plancton, x, y - u * s * 0.8, s * 0.16, (1 - u) * Math.min(1, p * 4) * (1 - p * p));
    }
  }

  function marca(c) {
    if (!marcas[c]) return;
    const [x, y, s] = ponto((c % N) + 0.5, Math.floor(c / N) + 0.5);
    if (marcas[c] === 1) {
      ctx.strokeStyle = `rgb(${CLARO} / 0.55)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(x, y, s * 0.17, s * 0.12, 0, 0, 6.2832);
      ctx.stroke();
      return;
    }
    const n = navios.find((v) => v.casas.includes(c));
    const apaga = n.fundo < 0 ? 1 : 1 - 0.55 * Math.min(1, n.fundo / AFUNDA);
    const treme = 0.8 + 0.2 * Math.sin(tempo * 7 + c * 2.3) * Math.sin(tempo * 3.1 + c);
    carimbo(ctx, luzes.brasa, x, y, s * 0.82 * treme, 0.95 * apaga);
    carimbo(ctx, luzes.osso, x, y, s * 0.24 * treme, 0.85 * apaga);
    // Fagulhas que sobem da brasa.
    for (let k = 0; k < 2; k++) {
      const u = (tempo * 0.55 + c * 0.37 + k * 0.5) % 1;
      carimbo(ctx, luzes.brasa, x + Math.sin(u * 5 + c + k * 3) * s * 0.14, y - u * s * 0.85, s * 0.11, (1 - u) * apaga);
    }
  }

  function bala(b) {
    const i = b.c % N;
    const j = Math.floor(b.c / N);
    const [x, y, s] = ponto(i + 0.5, j + 0.5);
    // A sombra fecha sobre a casa enquanto a bala desce.
    ctx.strokeStyle = `rgb(${OSSO} / ${0.15 + 0.4 * b.p})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, s * (0.55 - 0.3 * b.p), s * (0.4 - 0.22 * b.p), 0, 0, 6.2832);
    ctx.stroke();
    const voo = (p) => [x + b.desvio * (1 - p) * s * 4, y - (1 - p * p) * H * 0.5];
    for (let k = 6; k > 0; k--) {
      const q = b.p - k * 0.035;
      if (q > 0) carimbo(ctx, luzes.osso, ...voo(q), s * (0.26 - k * 0.025), 0.5 - k * 0.07);
    }
    const [bx, by] = voo(b.p);
    carimbo(ctx, luzes.osso, bx, by, s * 0.45, 0.6);
    ctx.fillStyle = `rgb(${OSSO})`;
    ctx.beginPath();
    ctx.arc(bx, by, s * 0.13, 0, 6.2832);
    ctx.fill();
  }

  function mira({ i, j }) {
    const [x, y, s] = ponto(i + 0.5, j + 0.5);
    caminho(ctx, [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]);
    ctx.fillStyle = `rgb(${PLANCTON} / 0.14)`;
    ctx.fill();
    ctx.strokeStyle = `rgb(${PLANCTON})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const r = s * (0.66 + 0.05 * Math.sin(tempo * 6));
    ctx.beginPath();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      ctx.moveTo(x + dx * r, y + dy * r * 0.82);
      ctx.lineTo(x + dx * r * 0.62, y + dy * r * 0.5);
    }
    ctx.stroke();
  }

  function desenhar(alvo) {
    ctx.drawImage(fundo, 0, 0, W, H);
    mar();
    ctx.globalAlpha = surge;
    placar();
    ctx.globalAlpha = 1;
    // A partida aparece e some de leve entre uma e outra.
    if (surge > 0.02) {
      for (const n of navios) navio(n);
      for (let c = 0; c < N * N; c++) marca(c);
    }
    for (const a of aneis) {
      const [x, y, s] = ponto(a.u, a.v);
      const p = 1 - a.vida;
      for (const [atraso, larg] of [[0, 2.4], [0.28, 1.2]]) {
        const q = (p - atraso) / (1 - atraso);
        if (q <= 0) continue;
        ctx.strokeStyle = `rgb(${a.cor} / ${(1 - q) * 0.95})`;
        ctx.lineWidth = larg;
        ctx.beginPath();
        ctx.ellipse(x, y, s * a.raio * q, s * a.raio * q * 0.78, 0, 0, 6.2832);
        ctx.stroke();
      }
      carimbo(ctx, a.cor === BRASA ? luzes.brasa : luzes.plancton, x, y, s * 1.3, (a.vida - 0.5) * 2);
    }
    if (alvo) mira(alvo);
    for (const b of balas) bala(b);
    if (surge < 1) {
      ctx.globalAlpha = 1 - surge;
      ctx.drawImage(fundo, 0, 0, W, H);
      ctx.globalAlpha = 1;
    }
  }

  function quadro(dt) {
    if (quieto) {
      quieto = false;
      recomecar();
    }
    tempo += dt;
    recarga -= dt;

    let alvo = rato.dentro ? onde(rato.x, rato.y) : null;
    if (alvo && recarga <= 0 && atirar(casa(alvo.i, alvo.j))) recarga = 0.3;
    if (toque && (toque.resta -= dt) > 0) alvo ||= toque;

    // Sem ninguém mirando, o mar joga sozinho.
    if (alvo) espera = INTERVALO;
    else if (!fim && (espera -= dt) <= 0) {
      atirar(escolher());
      espera = INTERVALO;
    }

    balas = balas.filter((b) => {
      b.p += dt / QUEDA;
      if (b.p < 1) return true;
      cair(b.c);
      return false;
    });
    aneis = aneis.filter((a) => (a.vida -= dt * 0.9) > 0);
    for (const n of navios) if (n.fundo >= 0) n.fundo += dt;

    surge = Math.min(1, surge + dt * 1.6);
    if (fim) {
      fim -= dt;
      surge = Math.min(surge, Math.max(0, fim));
      if (fim <= 0) {
        recomecar();
        surge = 0;
      }
    }
    desenhar(alvo);
  }

  // No toque (e no clique) o tiro sai na hora, sem atrapalhar a rolagem da página.
  canvas.addEventListener('click', (e) => {
    if (quieto) return;
    const r = canvas.getBoundingClientRect();
    const alvo = onde(e.clientX - r.left, e.clientY - r.top);
    if (!alvo) return;
    atirar(casa(alvo.i, alvo.j));
    toque = { ...alvo, resta: 1.6 };
  });

  recomecar();

  return {
    medir,
    quadro,
    ponteiro(x, y, dentro) {
      rato.x = x;
      rato.y = y;
      rato.dentro = dentro;
    },
    // O quadro parado: uma partida no meio, com um navio indo ao fundo.
    parado() {
      quieto = true;
      recomecar();
      tempo = 2;
      surge = 1;
      const [primeiro, segundo] = [navios[1], navios[0]];
      for (const c of primeiro.casas) cair(c);
      for (const c of segundo.casas.slice(0, 2)) cair(c);
      let agua = 0;
      for (let c = 7; agua < 14; c = (c + 23) % (N * N)) {
        if (marcas[c] || navios.some((n) => n.casas.includes(c))) continue;
        cair(c);
        agua++;
      }
      primeiro.fundo = AFUNDA * 0.4;
      aneis = aneis.slice(-1).map((a) => ({ ...a, vida: 0.55 }));
      desenhar(null);
    },
  };
}
