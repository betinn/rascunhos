// Orçamento e recibo: o orçamento se preenche linha por linha, o total soma,
// e um toque em "pago" vira o documento em recibo, com carimbo.

const ITENS = [
  ['Instalação de ar-condicionado', 450],
  ['Suporte e tubulação', 195],
  ['Limpeza de 2 aparelhos', 240],
];
const TOTAL = ITENS.reduce((s, [, v]) => s + v, 0);
const FASES = [
  ['preenchendo', 3.6],
  ['pronto', 1.8],
  ['pago', 3.6],
];

const reais = (n) => 'R$ ' + Math.round(n).toLocaleString('pt-BR') + ',00';

export function cenaOrcamento(tela) {
  tela.classList.add('cena-orcamento');
  tela.innerHTML = `
    <div class="folha-orc" data-fase="preenchendo" aria-hidden="true">
      <div class="folha-orc-topo">
        <span class="folha-orc-quem">Clima Certo</span>
        <span class="folha-orc-tipo"><b></b><i></i></span>
      </div>
      <div class="folha-orc-cliente"><small>Cliente</small><span>Marina Albuquerque</span></div>
      <ul class="folha-orc-itens">
        ${ITENS.map(() => '<li><span class="folha-orc-desc"></span><span class="folha-orc-valor"></span></li>').join('')}
      </ul>
      <div class="folha-orc-total"><small></small><strong></strong></div>
      <div class="folha-orc-carimbo">Pago</div>
    </div>`;
  const folha = tela.firstElementChild;
  const tipo = folha.querySelector('.folha-orc-tipo b');
  const numero = folha.querySelector('.folha-orc-tipo i');
  const rotuloTotal = folha.querySelector('.folha-orc-total small');
  const total = folha.querySelector('.folha-orc-total strong');
  const linhas = [...folha.querySelectorAll('li')].map((li, k) => ({
    li,
    desc: li.querySelector('.folha-orc-desc'),
    valor: li.querySelector('.folha-orc-valor'),
    texto: ITENS[k][0],
    preco: ITENS[k][1],
  }));

  let fase = 0;
  let tempo = 0;

  function entrar(f) {
    fase = f;
    tempo = 0;
    const nome = FASES[f][0];
    folha.dataset.fase = nome;
    const pago = nome === 'pago';
    tipo.textContent = pago ? 'Recibo' : 'Orçamento';
    numero.textContent = pago ? 'REC-0001' : 'ORC-0001';
    rotuloTotal.textContent = pago ? 'Total pago' : 'Total';
  }

  /** u = 0: folha em branco. u = 1: tudo preenchido. */
  function escrever(u) {
    let soma = 0;
    linhas.forEach((l, k) => {
      const parte = Math.min(1, Math.max(0, u * linhas.length - k));
      l.desc.textContent = l.texto.slice(0, Math.round(l.texto.length * Math.min(1, parte * 1.25)));
      l.valor.textContent = parte >= 0.8 ? reais(l.preco) : '';
      l.li.classList.toggle('cheia', parte > 0);
      if (parte >= 0.8) soma += l.preco;
    });
    total.textContent = reais(soma);
  }

  function quadro(dt) {
    tempo += dt;
    const [nome, dura] = FASES[fase];
    if (tempo >= dura) {
      entrar((fase + 1) % FASES.length);
      if (FASES[fase][0] === 'preenchendo') escrever(0);
      return;
    }
    if (nome === 'preenchendo') escrever(Math.min(1, tempo / (dura - 0.4)));
  }

  // Tocar ou passar o mouse no orçamento pronto marca como pago na hora.
  tela.addEventListener('pointerenter', () => FASES[fase][0] === 'pronto' && entrar(2));

  entrar(0);
  escrever(0);
  return {
    medir() {},
    quadro,
    parado() {
      escrever(1);
      entrar(2);
    },
  };
}
