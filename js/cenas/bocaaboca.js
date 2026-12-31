// Boca a Boca: uma frase absurda cortada no meio das palavras. Cada boca fala o seu pedaço,
// fora de ordem, e a fita embaixo emenda tudo na ordem certa. Com o ponteiro sobre uma boca,
// ela fala o pedaço dela de novo.

import { telaCanvas } from './tela.js';

// Os pedaços na ordem da frase. Quem fala primeiro é sorteado.
const FRASES = [
  { inteira: 'o vampiro tomou sorvete de alho', pedacos: ['o vam', 'piro to', 'mou sor', 'vete de', 'alho'] },
  { inteira: 'o pinguim pediu pizza de abacaxi', pedacos: ['o pin', 'guim pe', 'diu piz', 'za de aba', 'caxi'] },
  { inteira: 'a baleia pediu carona pro shopping', pedacos: ['a ba', 'leia pe', 'diu caro', 'na pro', 'shopping'] },
  { inteira: 'o jacaré vendeu pastel na lua', pedacos: ['o ja', 'caré ven', 'deu pas', 'tel na', 'lua'] },
];
const FALA = 0.95; // s de cada boca falando
const PAUSA = 0.25; // s entre uma boca e a outra
const FITA = 3.2; // s da fita tocando inteira
const FIM = 1.6; // s com a frase à mostra
const AMARELO = '#ffe14a';
const FRAMBOESA = '#ff2d78';
const CREME = '#fff1e0';
const AMEIXA = '#2b0a20';
const BATONS = ['#ff2d78', '#ff7a3d', '#b46bff', '#37e0b4', '#ff5a5a'];

const suave = (u) => u * u * (3 - 2 * u);
const limite = (v) => Math.max(0, Math.min(1, v));

export function cenaBocaABoca(tela) {
  const { ctx, medir: medirTela } = telaCanvas(tela);
  const n = FRASES[0].pedacos.length;

  let W = 1;
  let H = 1;
  let qual = 0; // a frase da vez
  let ordem = []; // quem fala em cada vez
  let tempo = 0;
  let quieto = false;
  let onda = []; // a altura de cada risco da fita
  const aberta = new Array(n).fill(0); // quanto cada boca está aberta, de 0 a 1
  const cutuca = new Array(n).fill(0); // s que restam da fala pedida pelo ponteiro
  const rato = { x: 0, y: 0, dentro: false, sobre: -1 };

  const gravar = () => n * (FALA + PAUSA);
  const total = () => gravar() + FITA + FIM;

  function sortear() {
    ordem = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
    }
    onda = Array.from({ length: n * 14 }, (_, k) => 0.25 + 0.75 * Math.abs(Math.sin(k * 1.7 + qual) * Math.cos(k * 0.61)));
  }

  // Onde cada boca fica: uma fileira em arco.
  function lugar(i) {
    const passo = W / (n + 0.4);
    const r = Math.min(passo * 0.42, H * 0.13);
    const x = W / 2 + (i - (n - 1) / 2) * passo;
    const y = H * 0.36 + Math.abs(i - (n - 1) / 2) * r * 0.22;
    return { x, y, r };
  }

  function boca(i, t) {
    const { x, y, r } = lugar(i);
    const a = aberta[i];
    const fala = a * (0.55 + 0.45 * Math.abs(Math.sin(t * 13 + i * 2)));
    const alto = r * (0.16 + 0.62 * fala);
    ctx.save();
    ctx.translate(x, y - a * r * 0.12);
    ctx.rotate((i - (n - 1) / 2) * 0.05);

    // Os lábios.
    ctx.fillStyle = BATONS[i % BATONS.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, r, alto + r * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Por dentro: o escuro, a língua e os dentes.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.78, alto, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#1a0511';
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.fillStyle = '#ff6b8f';
    ctx.beginPath();
    ctx.ellipse(0, alto * 0.95, r * 0.5, alto * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CREME;
    const dente = (r * 1.4) / 5;
    for (let k = 0; k < 5; k++) {
      if (i === 1 && k === 2) continue; // a banguela
      ctx.fillRect(-r * 0.7 + k * dente + 1, -alto - 2, dente - 2, Math.min(alto * 0.55, r * 0.24) + 2);
    }
    ctx.restore();
    ctx.restore();
  }

  function pedaco(i, luz) {
    const { x, y, r } = lugar(i);
    const texto = FRASES[qual].pedacos[i];
    ctx.font = `700 ${Math.max(10, Math.min(r * 0.42, 17))}px "Instrument Sans", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.25 + 0.75 * luz;
    ctx.fillStyle = luz > 0.5 ? AMARELO : CREME;
    ctx.fillText(luz > 0 ? texto : '· · ·', x, y + r * 1.15);
    ctx.globalAlpha = 1;
  }

  // A fita: um trilho com um bloco de onda por pedaço, na ordem da frase.
  function fita(feitos, cabeca) {
    const x0 = W * 0.08;
    const largo = W * 0.84;
    const y = H * 0.74;
    const alto = Math.min(H * 0.12, 46);
    ctx.fillStyle = 'rgb(255 255 255 / 0.09)';
    ctx.beginPath();
    ctx.roundRect(x0, y - alto / 2, largo, alto, alto / 2);
    ctx.fill();
    const cada = largo / n;
    const riscos = onda.length / n;
    for (let i = 0; i < n; i++) {
      const u = feitos[i];
      if (u <= 0) continue;
      for (let k = 0; k < riscos * u; k++) {
        const px = x0 + i * cada + ((k + 0.5) / riscos) * cada;
        const tocou = cabeca >= 0 && (px - x0) / largo <= cabeca;
        const h = alto * 0.7 * onda[i * riscos + k];
        ctx.fillStyle = tocou ? AMARELO : BATONS[i % BATONS.length];
        ctx.fillRect(px - 1.25, y - h / 2, 2.5, h);
      }
    }
    if (cabeca >= 0) {
      ctx.fillStyle = CREME;
      ctx.fillRect(x0 + largo * cabeca - 1, y - alto * 0.62, 2, alto * 1.24);
    }
  }

  function frase(quanto) {
    const { inteira } = FRASES[qual];
    const mostra = inteira.slice(0, Math.round(inteira.length * quanto));
    let corpo = Math.max(13, Math.min(W * 0.058, 26));
    ctx.font = `700 ${corpo}px "Instrument Sans", system-ui, sans-serif`;
    const cabe = (W * 0.88) / Math.max(1, ctx.measureText(inteira).width);
    if (cabe < 1) ctx.font = `700 ${(corpo *= cabe)}px "Instrument Sans", system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = CREME;
    ctx.fillText(mostra, W / 2 - ctx.measureText(inteira).width / 2, H * 0.9);
  }

  function desenhar(t) {
    const g = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, Math.max(W, H));
    g.addColorStop(0, '#551240');
    g.addColorStop(0.55, AMEIXA);
    g.addColorStop(1, '#190511');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const feitos = new Array(n).fill(0);
    const falando = new Array(n).fill(false);
    let cabeca = -1;
    let escrita = 0;
    if (tempo < gravar()) {
      const vez = Math.floor(tempo / (FALA + PAUSA));
      const dentro = tempo - vez * (FALA + PAUSA);
      for (let k = 0; k < vez; k++) feitos[ordem[k]] = 1;
      feitos[ordem[vez]] = limite(dentro / FALA);
      falando[ordem[vez]] = dentro < FALA;
    } else {
      feitos.fill(1);
      const u = limite((tempo - gravar()) / FITA);
      cabeca = tempo < gravar() + FITA ? u : -1;
      escrita = u;
      if (cabeca >= 0) falando[Math.min(n - 1, Math.floor(u * n))] = true;
    }

    // Um selo pequeno no alto diz o que está acontecendo.
    ctx.font = `700 ${Math.max(9, Math.min(W * 0.03, 12))}px "Instrument Sans", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = tempo < gravar() ? FRAMBOESA : AMARELO;
    ctx.fillText(tempo < gravar() ? '● GRAVANDO' : '▶ A FITA', W / 2, H * 0.1);

    for (let i = 0; i < n; i++) {
      const alvo = falando[i] || cutuca[i] > 0 ? 1 : 0;
      aberta[i] += (alvo - aberta[i]) * (quieto ? 1 : 0.3);
      boca(i, t);
      pedaco(i, Math.max(feitos[i] > 0 ? 0.45 : 0, aberta[i], cutuca[i] > 0 ? 1 : 0));
    }
    fita(feitos, cabeca);
    if (escrita > 0) frase(suave(escrita));
  }

  function quadro(dt, t) {
    quieto = false;
    tempo += dt;
    if (tempo >= total()) {
      tempo = 0;
      qual = (qual + 1) % FRASES.length;
      sortear();
    }
    for (let i = 0; i < n; i++) cutuca[i] = Math.max(0, cutuca[i] - dt);
    desenhar(t);
  }

  sortear();
  return {
    medir() {
      ({ w: W, h: H } = medirTela());
    },
    quadro,
    ponteiro(x, y, dentro) {
      rato.dentro = dentro;
      let sobre = -1;
      if (dentro) {
        for (let i = 0; i < n; i++) {
          const p = lugar(i);
          if (Math.hypot(x - p.x, y - p.y) < p.r * 1.15) sobre = i;
        }
      }
      if (sobre >= 0 && sobre !== rato.sobre) cutuca[sobre] = FALA;
      rato.sobre = sobre;
    },
    parado() {
      quieto = true;
      tempo = gravar() + FITA + 0.01;
      aberta.fill(0);
      desenhar(0);
    },
  };
}
