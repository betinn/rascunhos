// Ferramentas: uma calculadora rabiscada faz uma conta CLT x PJ em miniatura. As teclas afundam e
// voltam, cada dígito novo sobe para o lugar do velho, e só quando o número assenta as barras e a
// resposta mudam. Sozinha, ela digita propostas de exemplo; quem toca nas teclas (ou digita no teclado do computador) assume a conta, e
// o link "Levar R$ … para a calculadora" leva o número digitado para a calculadora de verdade.
//
// A conta é a mesma da calculadora de verdade (tools.rascunhos.app/clt-x-pj), com os padrões dela
// (PJ no Simples, anexo III com fator R, 30 dias de folga sem receber, contador padrão), tirada de
// clt-x-pj/conta.js do repositório tools em 2026-12-09:
//   CLT: salário de R$ 6.000  →  contaClt(...).total = R$ 72.121 no ano (com 13º, férias e FGTS).
//   PJ:  contaPj({ valor }).bolso nos pontos da tabela abaixo; entre eles, uma reta.
// Assim, com o mesmo salário CLT, a cena e a calculadora mostram o mesmo número.
// Se a tabela fiscal do tools mudar, refaça estes números.

const CLT_BRUTO = 6000;
const CLT_ANO = 72121;
const PJ_BOLSO = [
  [0, 0], [1000, 4600], [3000, 25280], [5000, 45960], [7000, 66408], [8000, 76409], [9500, 91411],
  [12000, 116414], [15000, 146417], [20000, 193767], [30000, 276922], [50000, 450232], [100000, 874131],
];
function pjAno(mes) {
  for (let k = 1; k < PJ_BOLSO.length; k++) {
    const [x1, y1] = PJ_BOLSO[k];
    if (mes <= x1) {
      const [x0, y0] = PJ_BOLSO[k - 1];
      return y0 + ((mes - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return PJ_BOLSO.at(-1)[1];
}
const ESCALA = 140000; // o ano que enche a barra
const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '00', '⌫'];
const DEMO = ['9500', '5800', '12000', '7500'];
const MAX_DIGITOS = 5;
const ASSENTAR = 450; // ms entre a última tecla e a conta aparecer: o tempo de o número parar
// A calculadora de verdade lê o fragmento: valores em reais, número simples (contrato da /clt-x-pj/).
// Vai só o que a pessoa digitou: o salário CLT de exemplo fica aqui, e a calculadora pede o dela.
const minhaConta = (mes) => `https://tools.rascunhos.app/clt-x-pj/${mes ? `#pj=${mes}` : ''}`;
const levar = (mes) => (mes ? `Levar R$ ${mes.toLocaleString('pt-BR')} para a calculadora` : 'Abrir a calculadora');

const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
const SUBIDA = { duration: 260, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.08)', fill: 'both' };

/**
 * Um contador de casas. Quando uma casa muda, o dígito velho sai por cima e o novo entra por
 * baixo (ou o contrário, se o número diminuiu), um de cada vez, dentro de uma máscara.
 */
function contador(el, casas, { pontos = true } = {}) {
  el.classList.add('roda');
  el.innerHTML = Array.from({ length: casas }, (_, k) => {
    const resto = casas - k - 1;
    const ponto = pontos && resto > 0 && resto % 3 === 0 ? `<span class="roda-ponto" data-casa="${k}">.</span>` : '';
    return `<span class="roda-casa vazia"><span class="roda-dig"></span></span>${ponto}`;
  }).join('');
  const lista = [...el.querySelectorAll('.roda-casa')];
  const separadores = [...el.querySelectorAll('.roda-ponto')];
  let atual = ' '.repeat(casas);
  let valor = 0;

  function trocar(casa, ch, sobe, atraso) {
    for (const velho of [...casa.children].slice(0, -1)) velho.remove(); // uma troca por vez
    const velho = casa.lastElementChild;
    velho.getAnimations().forEach((a) => a.cancel());
    const novo = document.createElement('span');
    novo.className = 'roda-dig';
    novo.textContent = ch.trim();
    casa.append(novo);
    if (reduzido.matches || !velho.textContent) {
      velho.remove();
      return;
    }
    velho.classList.add('saindo');
    const d = sobe ? 1 : -1;
    const opcoes = { ...SUBIDA, delay: atraso };
    velho.animate([{ transform: 'translateY(0)', opacity: 1 }, { opacity: 0, offset: 0.55 }, { transform: `translateY(${-100 * d}%)`, opacity: 0 }], opcoes).finished.then(
      () => velho.remove(),
      () => {},
    );
    novo.animate([{ transform: `translateY(${100 * d}%)`, opacity: 0 }, { opacity: 1, offset: 0.45 }, { transform: 'translateY(0)', opacity: 1 }], opcoes);
  }

  return (n) => {
    n = Math.max(0, Math.round(n));
    const cheio = String(n).padStart(casas, ' ').slice(-casas);
    const sobe = n >= valor;
    let ordem = 0;
    for (let k = casas - 1; k >= 0; k--) {
      const casa = lista[k];
      casa.classList.toggle('vazia', cheio[k] === ' ' && k < casas - 1);
      if (cheio[k] !== atual[k]) trocar(casa, cheio[k], sobe, ordem++ * 45);
    }
    for (const p of separadores) p.classList.toggle('vazia', cheio[+p.dataset.casa] === ' ');
    atual = cheio;
    valor = n;
  };
}

export function cenaFerramentas(tela) {
  tela.classList.add('cena-ferramentas');
  tela.innerHTML = `
    <div class="calc" aria-hidden="true">
      <div class="calc-topo"><span class="calc-exemplo">Exemplo</span><span class="calc-site">uma conta CLT x PJ simplificada</span></div>
      <div class="calc-visor">
        <span class="calc-rotulo">Proposta PJ, por mês</span>
        <span class="calc-valor"><small>R$</small><span class="calc-pj"></span><b class="calc-cursor"></b></span>
      </div>
      <div class="calc-barras">
        <div class="calc-barra" data-lado="clt"><span>CLT</span><b class="calc-trilho"><i></i></b><em>salário de R$ 6.000: R$ ${Math.round(CLT_ANO / 1000)} mil no ano</em></div>
        <div class="calc-barra" data-lado="pj"><span>PJ</span><b class="calc-trilho"><i></i><s class="calc-empate"></s></b><em class="calc-pj-ano"></em></div>
      </div>
      <p class="calc-veredito"><span class="calc-quem"></span> <span class="calc-dif-linha">R$ <span class="calc-dif"></span> mil a mais por ano</span></p>
      <a class="calc-ir" href="${minhaConta(0)}" data-app="ferramentas" tabindex="-1"><b>${levar(0)}</b> <span>→</span></a>
      <div class="calc-teclado">
        ${TECLAS.map((t, k) => `<span class="calc-tecla" data-tecla="${t}" style="--torto:${((k * 37) % 7) - 3}deg">${t}</span>`).join('')}
      </div>
    </div>`;
  const calc = tela.firstElementChild;
  const $ = (s) => calc.querySelector(s);
  const pj = contador($('.calc-pj'), MAX_DIGITOS);
  const dif = contador($('.calc-dif'), 3, { pontos: false });
  const barraClt = $('[data-lado="clt"] i');
  const barraPj = $('[data-lado="pj"] i');
  const pjAnoTexto = $('.calc-pj-ano');
  const quem = $('.calc-quem');
  const veredito = $('.calc-veredito');
  const ir = $('.calc-ir');
  const teclas = new Map([...calc.querySelectorAll('.calc-tecla')].map((el) => [el.dataset.tecla, el]));
  $('.calc-empate').style.setProperty('--x', CLT_ANO / ESCALA);
  barraClt.style.setProperty('--x', CLT_ANO / ESCALA);

  let digitos = '';
  let ultimoVeredito = '';
  let espera = 0;

  /** As barras e a resposta, para o número que está no visor. */
  function contar() {
    calc.classList.remove('contando');
    const mes = +digitos || 0;
    const ano = pjAno(mes);
    barraPj.style.setProperty('--x', Math.min(1, ano / ESCALA));
    pjAnoTexto.textContent = mes ? `R$ ${Math.round(ano / 1000)} mil no ano` : 'digite a proposta';
    const d = ano - CLT_ANO;
    const lado = !mes ? 'vazio' : Math.abs(d) < 1500 ? 'empate' : d > 0 ? 'pj' : 'clt';
    veredito.dataset.lado = lado;
    quem.textContent = { vazio: 'Quanto oferecem de PJ?', empate: 'Quase empate:', pj: 'PJ rende', clt: 'A CLT rende' }[lado];
    dif(lado === 'vazio' || lado === 'empate' ? 0 : Math.abs(d) / 1000);
    // A resposta assenta de novo só quando muda de lado.
    if (lado !== ultimoVeredito) {
      ultimoVeredito = lado;
      veredito.classList.remove('assenta');
      void veredito.offsetWidth;
      veredito.classList.add('assenta');
    }
  }

  /** O visor anda na hora; a conta espera o número parar (conta = false: a demo ainda digita). */
  function mostrar(conta = true) {
    const mes = +digitos || 0;
    pj(mes);
    ir.href = minhaConta(mes);
    ir.firstElementChild.textContent = levar(mes);
    clearTimeout(espera);
    calc.classList.add('contando');
    if (conta) espera = setTimeout(contar, reduzido.matches ? 0 : ASSENTAR);
  }

  function apertar(t, conta = true) {
    const el = teclas.get(t);
    if (el) {
      el.classList.remove('afunda');
      void el.offsetWidth;
      el.classList.add('afunda');
      setTimeout(() => el.classList.remove('afunda'), 130);
    }
    if (t === '⌫') digitos = digitos.slice(0, -1);
    else if (digitos.length < MAX_DIGITOS) digitos = (digitos + t).replace(/^0+/, '').slice(0, MAX_DIGITOS);
    mostrar(conta);
  }

  // O roteiro de quando ninguém está mexendo: apaga, digita a próxima proposta e espera.
  let demo = 0;
  let fila = [];
  let pausa = 0.8;
  let parada = 0; // segundos sem demo depois de um toque de verdade
  function proximaProposta() {
    const alvo = DEMO[demo++ % DEMO.length];
    fila = [...Array(digitos.length).fill(['⌫', 0.09]), ...alvo.split('').map((c) => [c, 0.26])];
  }

  calc.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.calc-tecla');
    if (!el) return;
    e.preventDefault();
    tocar(el.dataset.tecla);
  });

  /** A cena está à vista: na janela do computador ou na linha aberta do celular. */
  const aVista = () => {
    if (getComputedStyle(tela).visibility !== 'visible' || !tela.offsetParent) return false;
    if (tela.closest('.linha:not(.aberta)')) return false; // celular: só na linha aberta
    const r = tela.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight && r.width > 0;
  };
  function tocar(t) {
    if (parada <= 0) digitos = ''; // a pessoa começa do zero
    parada = 20;
    fila = [];
    apertar(t);
  }
  // O teclado do computador também digita, enquanto a cena está à vista.
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const t = /^[0-9]$/.test(e.key) ? e.key : e.key === 'Backspace' ? '⌫' : null;
    if (!t || !aVista()) return;
    e.preventDefault();
    tocar(t);
  });

  digitos = DEMO[demo++];
  mostrar();
  contar();
  pausa = 3;
  return {
    medir() {},
    quadro(dt) {
      if (parada > 0) {
        parada -= dt;
        if (parada <= 0) pausa = 0.4;
        return;
      }
      pausa -= dt;
      if (pausa > 0) return;
      if (!fila.length) {
        proximaProposta();
        pausa = 0.1;
        return;
      }
      const [t, p] = fila.shift();
      apertar(t, !fila.length); // a demo só mostra a conta com o número inteiro
      pausa = fila.length ? p : 3.6;
    },
    parado() {
      fila = [];
      digitos = DEMO[0];
      mostrar(false);
      contar();
    },
  };
}
