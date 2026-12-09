// Ferramentas: uma calculadora rabiscada faz uma conta CLT x PJ em miniatura. As teclas afundam e
// voltam, os números rolam até o valor novo e as barras assentam no lugar. Sozinha, ela digita
// propostas de exemplo; quem toca nas teclas assume a conta por uns segundos.
//
// A conta é de enfeite, simplificada de propósito (a de verdade está em tools.rascunhos.app):
//   CLT: salário bruto de R$ 6.000, 13,33 salários no ano (13º e 1/3 de férias), cerca de 78% no
//        bolso depois de INSS e IR, mais 8% de FGTS.  6.000 × 13,33 × (0,78 + 0,08) ≈ R$ 68,8 mil.
//   PJ:  11 meses faturados (um de folga sem receber), cerca de 83% no bolso depois de imposto e
//        contador.  9.500 × 11 × 0,83 ≈ R$ 86,7 mil.  Empata perto de R$ 7.500 por mês.

const CLT_BRUTO = 6000;
const CLT_ANO = CLT_BRUTO * (40 / 3) * (0.78 + 0.08);
const pjAno = (mes) => mes * 11 * 0.83;
const ESCALA = 140000; // o ano que enche a barra
const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '00', '⌫'];
const DEMO = ['9500', '5800', '12000', '7500'];
const MAX_DIGITOS = 5;

/** Um contador de rodinhas: cada casa é uma fita com vazio e 0 a 9, que rola até o dígito. */
function rodinhas(el, casas, { pontos = true } = {}) {
  const fita = '<span class="roda-fita"><i></i>' + '0123456789'.split('').map((d) => `<i>${d}</i>`).join('') + '</span>';
  el.classList.add('roda');
  el.innerHTML = Array.from({ length: casas }, (_, k) => {
    const resto = casas - k - 1;
    const ponto = pontos && resto > 0 && resto % 3 === 0 ? `<span class="roda-ponto" data-casa="${k}">.</span>` : '';
    return `<span class="roda-casa">${fita}</span>${ponto}`;
  }).join('');
  const lista = [...el.querySelectorAll('.roda-casa')];
  const separadores = [...el.querySelectorAll('.roda-ponto')];
  lista.forEach((c, k) => c.style.setProperty('--atraso', `${(casas - 1 - k) * 35}ms`));
  return (n) => {
    const s = String(Math.max(0, Math.round(n)));
    const cheio = s.padStart(casas, ' ').slice(-casas);
    lista.forEach((c, k) => {
      const ch = cheio[k];
      const pos = ch === ' ' ? 0 : +ch + 1;
      c.style.setProperty('--pos', pos);
      c.classList.toggle('vazia', ch === ' ' && k < casas - 1);
    });
    for (const p of separadores) p.classList.toggle('vazia', cheio[+p.dataset.casa] === ' ');
  };
}

export function cenaFerramentas(tela) {
  tela.classList.add('cena-ferramentas');
  tela.innerHTML = `
    <div class="calc" aria-hidden="true">
      <div class="calc-topo"><span class="calc-site">conta de exemplo</span><span class="calc-selo">CLT x PJ</span></div>
      <div class="calc-visor">
        <span class="calc-rotulo">Proposta PJ, por mês</span>
        <span class="calc-valor"><small>R$</small><span class="calc-pj"></span><b class="calc-cursor"></b></span>
      </div>
      <div class="calc-barras">
        <div class="calc-barra" data-lado="clt"><span>CLT</span><b class="calc-trilho"><i></i></b><em>salário de R$ 6.000: R$ ${Math.round(CLT_ANO / 1000)} mil no ano</em></div>
        <div class="calc-barra" data-lado="pj"><span>PJ</span><b class="calc-trilho"><i></i><s class="calc-empate"></s></b><em class="calc-pj-ano"></em></div>
      </div>
      <p class="calc-veredito"><span class="calc-quem"></span> <span class="calc-dif-linha">R$ <span class="calc-dif"></span> mil a mais por ano</span></p>
      <div class="calc-teclado">
        ${TECLAS.map((t, k) => `<span class="calc-tecla" data-tecla="${t}" style="--torto:${((k * 37) % 7) - 3}deg">${t}</span>`).join('')}
      </div>
    </div>`;
  const calc = tela.firstElementChild;
  const $ = (s) => calc.querySelector(s);
  const pj = rodinhas($('.calc-pj'), MAX_DIGITOS);
  const dif = rodinhas($('.calc-dif'), 3, { pontos: false });
  const barraClt = $('[data-lado="clt"] i');
  const barraPj = $('[data-lado="pj"] i');
  const pjAnoTexto = $('.calc-pj-ano');
  const quem = $('.calc-quem');
  const veredito = $('.calc-veredito');
  const teclas = new Map([...calc.querySelectorAll('.calc-tecla')].map((el) => [el.dataset.tecla, el]));
  $('.calc-empate').style.setProperty('--x', CLT_ANO / ESCALA);
  barraClt.style.setProperty('--x', CLT_ANO / ESCALA);

  let digitos = '';
  let ultimoVeredito = '';

  /** conta = false: só o visor anda (a demo ainda está digitando); barras e veredito esperam. */
  function mostrar(conta = true) {
    const mes = +digitos || 0;
    pj(mes);
    if (!conta) return;
    const ano = pjAno(mes);
    barraPj.style.setProperty('--x', Math.min(1, ano / ESCALA));
    pjAnoTexto.textContent = mes ? `R$ ${Math.round(ano / 1000)} mil no ano` : 'digite a proposta';
    const d = ano - CLT_ANO;
    const lado = !mes ? 'vazio' : Math.abs(d) < 1500 ? 'empate' : d > 0 ? 'pj' : 'clt';
    veredito.dataset.lado = lado;
    quem.textContent = { vazio: 'Quanto oferecem de PJ?', empate: 'Quase empate:', pj: 'PJ rende', clt: 'A CLT rende' }[lado];
    dif(lado === 'vazio' || lado === 'empate' ? 0 : Math.abs(d) / 1000);
    // O veredito assenta de novo só quando muda de lado.
    if (lado !== ultimoVeredito) {
      ultimoVeredito = lado;
      veredito.classList.remove('assenta');
      void veredito.offsetWidth;
      veredito.classList.add('assenta');
    }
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

  // O roteiro de quem ninguém está mexendo: apaga, digita a próxima proposta e espera.
  let demo = 0;
  let fila = [];
  let espera = 0.8;
  let parada = 0; // segundos sem demo depois de um toque de verdade (20 s após o último)
  function proximaProposta() {
    const alvo = DEMO[demo++ % DEMO.length];
    fila = [...Array(digitos.length).fill(['⌫', 0.07]), ...alvo.split('').map((c) => [c, 0.22])];
  }

  calc.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.calc-tecla');
    if (!el) return;
    e.preventDefault();
    if (parada <= 0) digitos = ''; // a pessoa começa do zero
    parada = 20;
    fila = [];
    apertar(el.dataset.tecla);
  });

  mostrar();
  return {
    medir() {},
    quadro(dt) {
      if (parada > 0) {
        parada -= dt;
        if (parada <= 0) espera = 0.4;
        return;
      }
      espera -= dt;
      if (espera > 0) return;
      if (!fila.length) {
        proximaProposta();
        espera = 0.1;
        return;
      }
      const [t, pausa] = fila.shift();
      apertar(t, !fila.length); // a demo só mostra a conta com o número inteiro
      espera = fila.length ? pausa : 3.4;
    },
    parado() {
      fila = [];
      digitos = DEMO[0];
      mostrar();
    },
  };
}
