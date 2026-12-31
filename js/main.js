import { apps } from './apps.js';
import { cenaReino } from './cenas/reino.js';
import { cenaGlowup } from './cenas/glowup.js';
import { cenaGdsb } from './cenas/gdsb.js';
import { cenaSnake } from './cenas/snakevs.js';
import { cenaMareCega } from './cenas/marecega.js';
import { cenaBocaABoca } from './cenas/bocaaboca.js';
import { cenaElo } from './cenas/elo.js';
import { cenaFerramentas } from './cenas/ferramentas.js';
import { cenaOrcamento } from './cenas/orcamento.js';
import { cenaRabisco } from './cenas/rabisco.js';

// As cenas vivas, pelo nome usado em apps.js. Sem cena própria, a app usa o rabisco.
const CENAS = { reino: cenaReino, glowup: cenaGlowup, gdsb: cenaGdsb, snakevs: cenaSnake, marecega: cenaMareCega, bocaaboca: cenaBocaABoca, elo: cenaElo, ferramentas: cenaFerramentas, orcamento: cenaOrcamento, rabisco: cenaRabisco };

const raiz = document.documentElement;
const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
const largo = matchMedia('(min-width: 900px)'); // duas colunas: o índice e a janela
const LUZ_NEUTRA = '#ffffff';
const PLATAFORMA = { web: 'Web', android: 'Android' };
const PROXIMO = { nome: 'Próximo rascunho', linha: 'Ainda sem nome. Quando sair do papel, aparece aqui.' };

// ---- Conteúdo vindo da lista de apps ------------------------------------------------
const seta = '<svg viewBox="0 0 24 12" width="22" height="11" fill="none" aria-hidden="true"><path d="M1 6h21M17 1l5 5-5 5"/></svg>';
const tipo = (a) => PLATAFORMA[a.plataforma] || a.plataforma;

// Um exemplo com url leva direto ao lugar: o título vira link e o texto ganha a ação no fim.
function htmlExemplo(e, a) {
  if (!e.url) return `<li><h4>${e.titulo}</h4><p>${e.texto}</p></li>`;
  const ir = (texto, classe = '') => `<a${classe} href="${e.url}" data-app="${a.id}">${texto}</a>`;
  return `<li><h4>${ir(e.titulo)}</h4><p>${e.texto} ${ir(`${e.acao || 'Abrir'} ${seta}`, ' class="exemplo-ir" tabindex="-1"')}</p></li>`;
}

// Atalhos no topo da linha aberta. Com atalhosVisiveis, os demais ficam escondidos atrás de
// um botão "Mais N", para a linha caber no celular; os extras são links menores logo abaixo.
function htmlAtalhos(a) {
  if (!a.atalhos) return '';
  const vis = a.atalhosVisiveis ?? a.atalhos.length;
  const resto = a.atalhos.length - vis;
  const itens = a.atalhos
    .map((x, n) => `<li${n >= vis ? ' hidden' : ''}><a href="${x.url}" data-app="${a.id}"><span class="atalho-nome">${x.texto}${x.apoio ? `<small>${x.apoio}</small>` : ''}</span> ${seta}</a></li>`)
    .join('');
  const mais =
    resto > 0
      ? `<li class="atalhos-mais"><button type="button">Mais ${resto} ferramentas</button></li>`
      : '';
  const extras = a.atalhosExtras
    ? `<p class="atalhos-extras">${a.atalhosExtras.map((x) => `<a href="${x.url}" data-app="${a.id}">${x.texto} ${seta}</a>`).join('')}</p>`
    : '';
  return `<ul class="atalhos">${itens}${mais}</ul>${extras}`;
}

function htmlLinha(a, i) {
  if (!a) {
    return `
      <li class="linha linha-proximo" data-i="${i}" style="--i:${i}">
        <div class="linha-cabeca">
          <span class="linha-nome"><span>${PROXIMO.nome}</span></span>
          <span class="linha-meta">${PROXIMO.linha}</span>
        </div>
      </li>`;
  }
  const d = a.detalhe;
  const fora = a.loja ? ' target="_blank" rel="noopener"' : '';
  const aviso = a.loja ? `<span class="so-leitor"> (abre a ${a.loja} em outra aba)</span>` : '';
  return `
    <li class="linha" id="${a.id}" data-i="${i}" style="--i:${i};--cor-app:${a.cor};--cor-app-tinta:${a.corTinta}">
      <h2 class="linha-titulo">
        <button type="button" class="linha-cabeca" id="botao-${a.id}" aria-expanded="false" aria-controls="painel-${a.id}">
          <span class="linha-nome"><span>${a.nome}</span></span>
          <span class="linha-meta">${a.genero}<span class="linha-tipo"><i></i>${tipo(a)}</span></span>
          <span class="linha-sinal" aria-hidden="true"></span>
        </button>
      </h2>
      <div class="painel" id="painel-${a.id}" role="region" aria-labelledby="botao-${a.id}" inert>
        <div class="painel-dentro">
          ${htmlAtalhos(a)}
          <div class="painel-cena"></div>
          <p class="painel-resumo">${a.resumo}</p>
          <a class="botao" href="${a.url}" data-app="${a.id}"${fora}><span>${a.botao}${aviso}</span> ${seta}</a>
          ${a.nota ? `<p class="painel-nota">${a.nota}</p>` : ''}
          ${
            d
              ? `<h3 class="painel-titulo">${d.titulo}</h3>
                 <ul class="exemplos">${d.exemplos.map((e) => htmlExemplo(e, a)).join('')}</ul>`
              : ''
          }
        </div>
      </div>
    </li>`;
}

const itens = [...apps, null]; // a última linha é o próximo rascunho
const indice = document.getElementById('indice');
const palco = document.getElementById('palco');
const varredura = document.getElementById('varredura');
const janela = {
  link: document.getElementById('janela-link'),
  tipo: document.getElementById('janela-tipo'),
  linha: document.getElementById('janela-linha'),
  legenda: document.getElementById('janela-legenda'),
};

indice.innerHTML = itens.map(htmlLinha).join('');

// ---- As linhas e as cenas -----------------------------------------------------------
const linhas = [...indice.children].map((el, i) => {
  const app = itens[i];
  const tela = document.createElement('div');
  tela.className = 'tela';
  if (app) tela.style.cssText = `--cor-app:${app.cor};--cor-app-tinta:${app.corTinta}`;
  palco.append(tela);
  const cena = (CENAS[app?.cena] || cenaRabisco)(tela, app || { cor: '#ffffff' }) || cenaRabisco(tela, app);
  cena.medir();
  return {
    el,
    app,
    tela,
    cena,
    alvoCena: tela.querySelector('canvas') || tela,
    nome: el.querySelector('.linha-nome > span'),
    botao: el.querySelector('button.linha-cabeca'),
    painel: el.querySelector('.painel'),
    vaga: el.querySelector('.painel-cena'), // onde a cena fica na tela estreita
  };
});

const parada = (l) => (l.cena.parado ? l.cena.parado() : l.cena.quadro(0.016, 0));
for (const l of linhas) {
  // A cena se refaz quando a tela dela muda de tamanho.
  new ResizeObserver(() => {
    l.cena.medir();
    if (reduzido.matches) parada(l);
  }).observe(l.tela);
}

let foco = -1;
let aberta = null;

/** Tela larga: todas as cenas moram na janela. Tela estreita: cada uma dentro da sua linha. */
function arrumar() {
  for (const l of linhas) (largo.matches || !l.vaga ? palco : l.vaga).append(l.tela);
}
largo.addEventListener('change', arrumar);
arrumar();

/** A app em destaque: a linha acende e a janela mostra a cena dela. */
function focar(i) {
  if (i === foco) return;
  foco = i;
  const a = itens[i];
  linhas.forEach((l, k) => {
    l.el.classList.toggle('em-foco', k === i);
    l.tela.classList.toggle('ativa', k === i);
  });
  raiz.style.setProperty('--luz', a ? a.cor : LUZ_NEUTRA);
  if (a) {
    janela.link.textContent = a.loja || new URL(a.url).host;
    janela.link.href = a.url;
    if (a.loja) janela.link.target = '_blank';
    else janela.link.removeAttribute('target');
    janela.link.rel = a.loja ? 'noopener' : '';
    janela.link.dataset.app = a.id;
  } else {
    janela.link.textContent = '';
    janela.link.removeAttribute('href');
    delete janela.link.dataset.app;
  }
  janela.tipo.textContent = a ? tipo(a) : '';
  janela.linha.textContent = (a || PROXIMO).linha;
  janela.legenda.textContent = a ? a.legenda || a.detalhe?.comparacao?.legenda || '' : '';
  // Uma faixa de luz atravessa a janela a cada troca.
  varredura.classList.remove('varrendo');
  void varredura.offsetWidth;
  varredura.classList.add('varrendo');
}

// O histórico: abrir uma linha com tudo fechado cria um passo (pushState), e o voltar do
// navegador fecha a linha em vez de sair do site. Trocar de linha aberta só reescreve o passo.
// historia = false: a mudança veio do próprio histórico (voltar, avançar, endereço com #id).
const PASSO = { vitrine: true };
const comPasso = () => history.state?.vitrine === true;
let manterRolagem = null;

function abrir(i, { rolar = true, historia = true } = {}) {
  const l = linhas[i];
  if (!l?.app) return;
  if (aberta === i) return fecharLinha({ historia });
  if (historia) {
    if (aberta === null && !comPasso()) history.pushState(PASSO, '', `#${l.app.id}`);
    else history.replaceState(history.state, '', `#${l.app.id}`);
  }
  aberta = i;
  linhas.forEach((x, k) => {
    x.el.classList.toggle('aberta', k === i);
    x.botao?.setAttribute('aria-expanded', k === i);
    if (x.painel) x.painel.inert = k !== i;
  });
  raiz.classList.add('com-aberta');
  focar(i);
  // Espera a outra linha fechar para saber onde esta foi parar.
  if (rolar) seguir(l.el);
}

/**
 * Leva o título da linha aberta para o topo e o mantém lá enquanto a linha de cima fecha:
 * a cada quadro, mede onde o título está e anda parte do caminho, até tudo assentar.
 * Um toque, roda do mouse ou tecla de quem lê interrompe. Com movimento reduzido, pula direto.
 */
let seguindo = 0;
function seguir(el) {
  const id = ++seguindo;
  const alvo = () => el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  if (reduzido.matches) {
    requestAnimationFrame(() => requestAnimationFrame(() => id === seguindo && scrollBy(0, alvo())));
    return;
  }
  const fim = performance.now() + 900; // a linha de cima leva 0,7 s para fechar
  const eventos = ['wheel', 'touchstart', 'keydown'];
  const soltar = () => eventos.forEach((ev) => removeEventListener(ev, parar));
  const parar = () => {
    if (id === seguindo) seguindo += 1;
    soltar();
  };
  for (const ev of eventos) addEventListener(ev, parar, { passive: true });
  let antes = NaN;
  const passo = (agora) => {
    if (id !== seguindo) return soltar();
    const falta = alvo();
    // Acabou quando o título chegou, ou quando a página não rola mais (fim da página).
    if (agora >= fim && (Math.abs(falta) < 1 || scrollY === antes)) return parar();
    antes = scrollY;
    scrollBy(0, Math.abs(falta) < 1 ? falta : falta * 0.18);
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

function fecharLinha({ historia = true } = {}) {
  if (aberta === null) return;
  const l = linhas[aberta];
  aberta = null;
  l.el.classList.remove('aberta');
  l.botao.setAttribute('aria-expanded', 'false');
  l.painel.inert = true;
  raiz.classList.remove('com-aberta');
  if (!historia) return;
  // Se a linha abriu com um passo nosso, fechar desfaz o passo; senão, só limpa o endereço.
  if (comPasso()) {
    manterRolagem = scrollY; // o voltar restaura a rolagem antiga; quem fechou com o X fica onde está
    history.back();
  } else history.replaceState(null, '', location.pathname + location.search);
}

indice.addEventListener('click', (e) => {
  const b = e.target.closest('button.linha-cabeca');
  if (b) abrir(+b.closest('.linha').dataset.i);
  // "Mais N": mostra os atalhos escondidos e leva o foco ao primeiro deles.
  const mais = e.target.closest('.atalhos-mais');
  if (mais) {
    const ocultos = [...mais.parentElement.querySelectorAll('li[hidden]')];
    ocultos.forEach((li) => li.removeAttribute('hidden'));
    mais.remove();
    ocultos[0]?.querySelector('a')?.focus();
  }
});
// Com uma linha aberta, a janela fica com ela: passar por outra linha não troca a cena.
const destacar = (e) => {
  const l = e.target.closest('.linha');
  if (l && aberta === null) focar(+l.dataset.i);
};
indice.addEventListener('pointerover', (e) => e.pointerType === 'mouse' && destacar(e));
indice.addEventListener('focusin', destacar);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && aberta !== null) {
    const b = linhas[aberta].botao;
    fecharLinha();
    b.focus();
  }
});
// Voltar, avançar ou trocar o #id à mão: a página segue o endereço.
addEventListener('popstate', () => {
  if (manterRolagem !== null) {
    const y = manterRolagem;
    manterRolagem = null;
    scrollTo(0, y);
    requestAnimationFrame(() => scrollTo(0, y));
  }
  const i = apps.findIndex((a) => a.id === location.hash.slice(1));
  if (i >= 0) {
    if (i !== aberta) abrir(i, { historia: false });
  } else fecharLinha({ historia: false });
});

// ---- Saídas: quantas pessoas seguem para cada app ----------------------------------
// O clique num link de app manda um sinal curto ao próprio servidor antes de a página sair.
// O servidor só responde 204; a contagem sai do log de acesso. Nada vai para terceiros.
function saida(e) {
  if (e.type === 'auxclick' && e.button !== 1) return; // auxclick só conta o botão do meio
  const a = e.target.closest('a[data-app][href]');
  if (!a) return;
  const url = `/saida?app=${encodeURIComponent(a.dataset.app)}`;
  try {
    if (!navigator.sendBeacon?.(url)) fetch(url, { method: 'POST', keepalive: true }).catch(() => {});
  } catch {
    // contar o clique nunca pode atrapalhar a ida para a app
  }
}
document.addEventListener('click', saida);
document.addEventListener('auxclick', saida);

// ---- A luz: o ponteiro acende os nomes por onde passa -------------------------------
const rato = { x: 0, y: 0, ultimo: -1e9 };
const luz = { x: -999, y: -999, pronta: false };
addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse') return;
    rato.x = e.clientX;
    rato.y = e.clientY;
    rato.ultimo = performance.now();
  },
  { passive: true },
);

let anterior = performance.now();
let t = 0;
let rodando = false;

function quadro(agora) {
  if (!rodando) return;
  requestAnimationFrame(quadro);
  const real = (agora - anterior) / 1000;
  anterior = agora;
  if (real > 0.5 || real <= 0) return; // voltou de outra aba
  const dt = Math.min(real, 1 / 30);
  t += dt;

  // Com o mouse parado, ou sem mouse, a luz passeia sozinha pelo índice.
  const comMouse = agora - rato.ultimo < 3000;
  let ax = rato.x;
  let ay = rato.y;
  if (!comMouse) {
    const r = indice.getBoundingClientRect();
    ax = r.left + r.width * (0.32 + 0.24 * Math.sin(t * 0.5));
    ay = r.top + r.height * (0.5 + 0.5 * Math.sin(t * 0.33));
  }
  if (!luz.pronta) {
    luz.x = ax;
    luz.y = ay;
    luz.pronta = true;
  }
  const pega = Math.min(1, dt * (comMouse ? 14 : 2.2));
  luz.x += (ax - luz.x) * pega;
  luz.y += (ay - luz.y) * pega;
  raiz.style.setProperty('--px', `${luz.x.toFixed(1)}px`);
  raiz.style.setProperty('--py', `${luz.y.toFixed(1)}px`);
  for (const l of linhas) {
    const r = l.nome.getBoundingClientRect();
    l.nome.style.setProperty('--lx', `${(luz.x - r.left).toFixed(1)}px`);
    l.nome.style.setProperty('--ly', `${(luz.y - r.top).toFixed(1)}px`);
  }

  // Só roda a cena que está à vista: a da janela, ou a da linha aberta na tela estreita.
  const viva = linhas[largo.matches ? foco : aberta];
  if (!viva) return;
  if (viva.cena.ponteiro) {
    const r = viva.alvoCena.getBoundingClientRect();
    const dentro = comMouse && rato.x >= r.left && rato.x <= r.right && rato.y >= r.top && rato.y <= r.bottom;
    viva.cena.ponteiro(rato.x - r.left, rato.y - r.top, dentro);
  }
  viva.cena.quadro(dt, t);
}

function comecar() {
  if (rodando || reduzido.matches || document.hidden) return;
  rodando = true;
  anterior = performance.now();
  requestAnimationFrame(quadro);
}

// Movimento reduzido: a luz não passeia e cada cena mostra um quadro parado.
function aplicarPreferencia() {
  raiz.classList.toggle('parado', reduzido.matches);
  if (reduzido.matches) {
    rodando = false;
    linhas.forEach(parada);
  } else comecar();
}
reduzido.addEventListener('change', aplicarPreferencia);
document.addEventListener('visibilitychange', () => (document.hidden ? (rodando = false) : comecar()));

{
  // Abre na linha do endereço, se houver.
  const i = apps.findIndex((a) => a.id === location.hash.slice(1));
  if (i >= 0) abrir(i, { rolar: !largo.matches, historia: false });
  else focar(0);
}
aplicarPreferencia();
