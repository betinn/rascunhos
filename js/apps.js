// A lista de apps do site. Para adicionar uma, acrescente um objeto aqui.
// Descreva só o que existe de verdade.
//
// id          identificador curto: vira a âncora (#id) e a classe .app-id no CSS
// nome        nome mostrado na página
// url         para onde o botão leva: a própria app ou a página dela na loja
// plataforma  onde ela roda, mostrado no índice: 'web' ou 'android'
// loja        opcional: nome da loja quando o url leva a ela, como 'Google Play'.
//             O link abre em outra aba e ganha o aviso para leitor de tela.
// cena        cena viva na janela de prévia, em js/cenas/. Sem cena própria, use 'rabisco'
// cor         cor da app: o nome no índice, o botão e a luz em volta da janela
// corTinta    cor do texto sobre a cor da app
// legenda     opcional: uma frase sob a janela, dizendo o que a cena mostra
// genero      o que a app é, em poucas palavras
// linha       uma frase, mostrada sob a janela
// resumo      um parágrafo, mostrado quando a linha da app abre
// nota        opcional: um aviso curto, como requisitos
// botao       texto do botão
// atalhos     opcional: links diretos no topo da linha aberta, lista de { texto, url },
//             com apoio opcional: uma frase curta sob o nome
// atalhosVisiveis  opcional: quantos atalhos aparecem; os outros ficam atrás de "Mais N"
// atalhosExtras    opcional: links menores sob os atalhos, lista de { texto, url }
// detalhe     opcional: os exemplos, mostrados quando a linha abre
//   titulo    título dos exemplos
//   exemplos  lista de { titulo, texto }. Com url, o título vira link, e o texto termina
//             com a ação (acao, como 'Fazer a foto 3x4') que leva ao mesmo lugar.
//   comparacao  opcional, usada pela cena 'glowup': antes e depois com uma barra
//     legenda   uma frase sobre a origem das fotos
//     largura, altura  tamanho das imagens (todas iguais)
//     pessoas   lista de { nome, original: { src, alt }, versoes: [{ nome, src, alt }] }.
//               Com mais de uma pessoa, aparecem botões para trocar.
// As calculadoras de tools.rascunhos.app. Quando uma entrar no ar (calculando de verdade),
// troque o noAr dela para true: o texto da vitrine se ajusta sozinho.
const FERRAMENTAS = [
  {
    titulo: 'Salário líquido',
    apoio: 'Quanto sobra do salário CLT depois do INSS e do IR',
    url: 'https://tools.rascunhos.app/salario-liquido/',
    acao: 'Ver o salário líquido',
    texto: 'Do salário bruto ao que cai na conta: o desconto do INSS faixa por faixa e o do imposto de renda, já com a isenção até R$ 5 mil. Também mostra o 13º, as férias e o bruto que você precisa pedir.',
    noAr: true,
  },
  {
    titulo: 'Rescisão e 13º',
    apoio: 'Quanto você recebe ao sair do emprego e no 13º',
    url: 'https://tools.rascunhos.app/rescisao/',
    acao: 'Calcular a rescisão',
    texto: 'Demissão, pedido de demissão, acordo ou fim da experiência: quanto cai na conta, o prazo para a empresa pagar, o FGTS com a multa e o seguro-desemprego. E o 13º do ano.',
    noAr: true,
  },
  {
    titulo: 'CLT x PJ',
    apoio: 'Qual paga mais: carteira assinada ou PJ',
    url: 'https://tools.rascunhos.app/clt-x-pj/',
    acao: 'Fazer a conta',
    texto: 'Compara a proposta PJ com o salário CLT no ano inteiro, com 13º, férias, FGTS e impostos dos dois lados. Mostra o ponto de equilíbrio e quanto pedir.',
    noAr: true,
  },
  {
    titulo: 'MEI: DAS e limite',
    apoio: 'Valor do boleto do mês e quanto falta para o limite',
    url: 'https://tools.rascunhos.app/mei/',
    acao: 'Ver o custo do MEI',
    texto: 'O DAS da sua atividade, quanto ainda dá para faturar no ano, com o limite proporcional, e o que acontece se passar. Os vencimentos vão para a sua agenda.',
    noAr: true,
  },
];
const ferramentasEmBreve = FERRAMENTAS.filter((f) => !f.noAr).length;
const porExtenso = ['zero', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const quantas = (n) => porExtenso[n] ?? String(n);

export const apps = [
  {
    id: 'glowup',
    nome: 'GlowUp',
    url: 'https://glowup.rascunhos.app',
    plataforma: 'web',
    cena: 'glowup',
    cor: '#ffb877',
    corTinta: '#1a0f05',
    genero: 'Editor de fotos e foto 3x4 para documento',
    linha: 'Roda inteiro no navegador. Nada sai do seu aparelho. Nem um pixel.',
    resumo:
      'Pincéis, ajustes, filtros e exportação em resolução total, tudo na GPU do seu aparelho. Sem backend, sem API, sem upload. A original fica intacta, e cada edição pode ser desfeita. E ele faz a foto 3x4 de documento, com fundo branco e folha pronta para imprimir.',
    botao: 'Abrir o GlowUp',
    atalhos: [{ texto: 'Fazer a foto 3x4', url: 'https://glowup.rascunhos.app/3x4' }],
    detalhe: {
      titulo: 'Uma luz na foto, sem sair do aparelho',
      exemplos: [
        {
          titulo: 'Foto 3x4',
          texto:
            'Foto de documento no celular: fundo branco, rosto no lugar e folha 10x15 pronta para imprimir. Também 5x7, 2x2 dos EUA e 35x45 do visto Schengen.',
          url: 'https://glowup.rascunhos.app/3x4',
          acao: 'Fazer a foto 3x4',
        },
        {
          titulo: 'Pele',
          texto: 'No Automático, as manchas somem uma a uma. Também suaviza, tira olheira e acerta o tom.',
        },
        {
          titulo: 'Olhos, make e cabelo',
          texto: 'Batom que não pinta os dentes, cor dos olhos e cor só nos fios.',
        },
        {
          titulo: 'Filtros',
          texto: 'Separados por categoria, com intensidade, favoritos e uma sugestão pelo tom da foto.',
        },
        {
          titulo: 'IA que só aponta',
          texto: 'Um detector no navegador acha rosto, olhos, boca e fios. Nunca diz quem é a pessoa.',
        },
      ],
      comparacao: {
        legenda: 'Rosto gerado por IA. Retoque e filtros feitos no GlowUp.',
        largura: 800,
        altura: 1000,
        pessoas: [
          {
            nome: 'Ela',
            original: {
              src: 'assets/capturas/glowup-ela-original.webp',
              alt: 'Retrato original de uma mulher de cabelo escuro, com pontinhos vermelhos no queixo.',
            },
            versoes: [
              {
                nome: 'Retoque',
                src: 'assets/capturas/glowup-ela-retoque.webp',
                alt: 'A mesma foto com retoque: os pontinhos do queixo somem e a pele fica uniforme.',
              },
              {
                nome: 'Noite de festa',
                src: 'assets/capturas/glowup-ela-noite-de-festa.webp',
                alt: 'A mesma foto com o filtro Noite de festa: fundo escuro, contraste alto e tom quente.',
              },
              {
                nome: 'Neon',
                src: 'assets/capturas/glowup-ela-neon.webp',
                alt: 'A mesma foto com o filtro Neon: luz em azul-petróleo e lilás.',
              },
            ],
          },
        ],
      },
    },
  },
  {
    id: 'reino',
    nome: 'Reino de Pedra',
    url: 'https://reino.rascunhos.app',
    plataforma: 'web',
    cena: 'reino',
    cor: '#ee9149',
    corTinta: '#1b0e04',
    legenda: 'Ilustração do mapa: a luz afasta a névoa.',
    genero: 'MMO de estratégia medieval',
    linha: 'Um mundo persistente, em tempo real, que continua andando com você offline.',
    resumo:
      'Sem turnos. Você dá a ordem e sai: as obras terminam, as tropas marcham e as defesas reagem com você offline. O diferencial é explorar de verdade um mapa grande, com riqueza escondida na névoa.',
    nota: 'Feito para computador, com mouse e teclado. O mapa ao vivo é aberto, sem login. Para fundar um reino, é preciso pedir convite.',
    botao: 'Ver o mundo ao vivo',
    detalhe: {
      titulo: 'Todo mundo aqui tem nome',
      exemplos: [
        {
          titulo: 'Pessoas, não números',
          texto: 'Cada pessoa tem nome, ofício e lugar. O relatório da batalha diz quem morreu.',
        },
        {
          titulo: 'A névoa esconde a riqueza',
          texto: 'Jazidas valiosas só aparecem para o prospector. Exploradores podem ser capturados.',
        },
        {
          titulo: 'Tudo viaja pelo mapa',
          texto: 'Recurso fica no local onde está. A carga anda à vista e pode ser roubada no caminho.',
        },
        {
          titulo: 'Uma relíquia por reino',
          texto: 'Escavadas em ruínas antigas, dão bônus a um local. E podem ser roubadas.',
        },
      ],
    },
  },
  {
    id: 'snakevs',
    nome: 'Snake VS',
    url: 'https://snakevs.rascunhos.app',
    plataforma: 'web',
    cena: 'snakevs',
    cor: '#6cf08a',
    corTinta: '#0b2615',
    legenda: 'Ilustração: duas cobras disputam as maçãs.',
    genero: 'Jogo da cobrinha',
    linha: 'A cobrinha de sempre, com muros, poderes e um duelo contra a CPU.',
    resumo:
      'Deslize para virar, coma maçãs para crescer e não bata em nada. Simples de aprender, com visual retrô e movimento suave. No modo VS CPU, uma cobra rival disputa as mesmas maçãs.',
    nota: 'Roda no navegador, no celular ou no computador, com toque, teclado ou controle. Na web, dá para salvar a pontuação num ranking, só com um apelido.',
    botao: 'Jogar no navegador',
    detalhe: {
      titulo: 'Coma, cresça e não bata em nada',
      exemplos: [
        {
          titulo: 'Clássico',
          texto: 'A tela é aberta e a partida não tem fim. A cobra cresce sem parar, e o jogo acelera.',
        },
        {
          titulo: 'Níveis',
          texto: 'Cada nível novo traz muros e mais velocidade. Os primeiros são desenhados à mão.',
        },
        {
          titulo: 'VS CPU',
          texto: 'Uma cobra do computador disputa as maçãs com você e foge de becos sem saída.',
        },
        {
          titulo: 'Poderes',
          texto: 'Fantasma atravessa tudo, Escudo salva de uma batida e Tesoura corta a cauda. A maçã dourada some rápido.',
        },
      ],
    },
  },
  {
    id: 'marecega',
    nome: 'Maré Cega',
    url: 'https://marecega.rascunhos.app',
    plataforma: 'web',
    cena: 'marecega',
    cor: '#a682ff',
    corTinta: '#140a2e',
    legenda: 'Ilustração: os tiros caem no mar e, de vez em quando, um navio vai ao fundo.',
    genero: 'Batalha naval com cartas',
    linha: 'Batalha naval à noite, num mar que brilha, com cartas de poder.',
    resumo:
      'Cada lado esconde cinco navios num mar de 10 × 10 e leva para a batalha três das doze cartas de poder. Dá para jogar contra a Maré, a adversária do computador, ou num duelo de duas pessoas, por link.',
    nota: 'Roda no navegador, no celular ou no computador, sem cadastro.',
    botao: 'Jogar no navegador',
    detalhe: {
      titulo: 'Atire no escuro e escolha as cartas',
      exemplos: [
        {
          titulo: 'Frota escondida',
          texto: 'São cinco navios de cada lado, num mar de 10 × 10. Você não vê os do outro: atira e descobre.',
        },
        {
          titulo: 'Cartas de poder',
          texto: 'São doze, de ataque, defesa, informação e maré. Cada lado escolhe três, no máximo uma de cada tipo.',
        },
        {
          titulo: 'Contra a Maré',
          texto: 'A adversária do computador, em três níveis.',
        },
        {
          titulo: 'Duelo por link',
          texto: 'Duas pessoas na mesma batalha: uma manda o link, a outra entra.',
        },
      ],
    },
  },
  {
    id: 'bocaaboca',
    nome: 'Boca a Boca',
    url: 'https://bocaaboca.rascunhos.app',
    plataforma: 'web',
    cena: 'bocaaboca',
    cor: '#ffe14a',
    corTinta: '#2a0b1e',
    legenda: 'Ilustração: cada boca fala um pedaço da frase, fora de ordem, e a fita emenda tudo.',
    genero: 'Jogo de festa com a voz',
    linha: 'Uma frase absurda, gravada em pedaços por pessoas diferentes.',
    resumo:
      'A frase é cortada no meio das palavras. Cada pessoa grava o seu pedaço, num tom sorteado, sem saber o resto. Depois a fita toca tudo emendado e todo mundo tenta adivinhar o que foi dito.',
    nota: 'De 3 a 8 pessoas, cada uma no seu celular, sem cadastro. Precisa do microfone.',
    botao: 'Jogar no navegador',
    detalhe: {
      titulo: 'Grave, ouça a fita e adivinhe',
      exemplos: [
        {
          titulo: 'Sala por link',
          texto: 'Uma pessoa cria a sala e manda o link. As outras entram com um nome.',
        },
        {
          titulo: 'Pedaços e tons',
          texto: 'Cada pedaço tem uns dois segundos e é lido num tom sorteado, como sussurrando ou narrador de futebol.',
        },
        {
          titulo: 'Palpite e voto',
          texto: 'Cada palavra certa vale um ponto. No fim, todos votam na fita mais engraçada.',
        },
        {
          titulo: 'Um celular só',
          texto: 'Também dá para jogar passando um aparelho de mão em mão.',
        },
        {
          titulo: 'Dois visuais',
          texto: 'Rádio ou Bocão, cada um em claro e escuro.',
        },
        {
          titulo: 'Áudio que some',
          texto: 'As gravações ficam só na memória e são apagadas quando a partida acaba.',
        },
      ],
    },
  },
  {
    id: 'gdsb',
    nome: 'GDSB',
    url: 'https://play.google.com/store/apps/details?id=gdsb.app',
    plataforma: 'android',
    loja: 'Google Play',
    cena: 'gdsb',
    cor: '#f27beb',
    corTinta: '#060b24',
    legenda: 'Ilustração: o cofre abre com a digital e tranca sozinho.',
    genero: 'Gerenciador de senhas offline',
    linha: 'Suas senhas num cofre cifrado, num arquivo que é seu. Sem conta e sem servidor.',
    resumo:
      'O cofre é um arquivo .GDSBX que você escolhe onde guardar, cifrado no próprio aparelho com AES-256-GCM e uma senha mestra. O app não pede internet: não há conta, servidor, anúncio nem rastreamento.',
    nota: 'Para Android, na Google Play.',
    botao: 'Ver na Google Play',
    detalhe: {
      titulo: 'A chave fica com você',
      exemplos: [
        {
          titulo: 'Um arquivo que é seu',
          texto: 'Guarde o cofre onde quiser, até numa pasta sincronizada do Drive ou do OneDrive. Ele só abre com a sua senha.',
        },
        {
          titulo: 'Backup a cada gravação',
          texto: 'Antes de salvar, a versão anterior vai para uma área privada do app. Dá para restaurar num arquivo novo.',
        },
        {
          titulo: 'Digital ou senha mestra',
          texto: 'A biometria abre o último cofre, se você quiser. A senha mestra sempre funciona.',
        },
        {
          titulo: 'Tranca sozinho',
          texto: 'Se você quiser, o cofre se fecha quando fica parado, e a senha copiada some da área de transferência.',
        },
      ],
    },
  },
  {
    id: 'elo',
    nome: 'Meu ELO',
    url: 'https://meuelo.app',
    plataforma: 'web',
    cena: 'elo',
    cor: '#ff7fa8',
    corTinta: '#4a0a22',
    legenda: 'Ilustração: a Lia bloqueia a tarde, fecha o dia em lote e soma o mês. Nomes e números inventados.',
    genero: 'Agenda e gestão para beleza e estética, com a Lia',
    linha: 'Você pede do seu jeito. A Lia mostra como fica e só faz depois do seu toque.',
    resumo:
      'A agenda da equipe inteira, um link de agendamento aberto 24 horas, pacotes, pagamentos e o fechamento do caixa. E, morando dentro de tudo isso, a Lia: a assistente que lê o ELO com você, responde com os seus números e faz o trabalho chato numa frase. Bloquear a sexta, remarcar a cliente, registrar o pix, fechar o dia inteiro de uma vez.',
    nota: 'Este já saiu do rascunho: está no ar, com clientes. Serve ao salão com equipe e a quem atende sozinha. A Lia só vê e só muda o que o plano e o perfil de acesso de cada pessoa deixam.',
    botao: 'Conhecer o ELO',
    detalhe: {
      titulo: 'A Lia faz. Você só confirma.',
      exemplos: [
        {
          titulo: 'Peça do seu jeito',
          texto: '"Não vou trabalhar dia 21", "a Claudia pagou no pix", "me chama de Bia". Ela entende, e quando não entende, diz o que entendeu e pergunta.',
        },
        {
          titulo: 'Mostra o que está fazendo',
          texto: 'Embaixo do nome dela: "Lendo…", "Olhando a agenda de sexta", "Somando". O rosto muda junto com cada etapa.',
        },
        {
          titulo: 'Lê o ELO com você',
          texto: 'Agenda, horários livres, pendências, clientes, pacotes, equipe, divulgação e conteúdo. Responde com o que achou, sem inventar caminho nem número.',
        },
        {
          titulo: 'Responde com os seus números',
          texto: 'Fechamento do dia, o que falta receber, faturado, ticket médio e taxa de realização, já somados. Aniversariantes do mês e quem sumiu também.',
        },
        {
          titulo: 'Nada muda sem o seu toque',
          texto: 'Cada mudança vira um cartão com dia, hora e nome por extenso. Só grava quando você confirma, pelo mesmo caminho da tela, e fica registrado que veio da Lia.',
        },
        {
          titulo: 'Desfazer até fechar o chat',
          texto: 'O que tem volta ganha o botão Desfazer. O que não tem, o cartão avisa antes de você confirmar.',
        },
        {
          titulo: 'Em lote, numa frase',
          texto: '"Passa todos de hoje para amanhã." Até 20 mudanças num cartão só, e ela marca cada linha conforme faz.',
        },
        {
          titulo: 'Agenda, dinheiro e cadastro',
          texto: 'Bloqueia o dia, lança, remarca, cancela e aceita pedidos. Registra pagamento à vista, parcelado ou no crediário, vende pacote, muda preço e horário de atendimento.',
        },
        {
          titulo: 'O resto do ELO',
          texto: 'O link vai na bio e no WhatsApp, e o horário cai na agenda. Pacotes com saldo por cliente, caixa fechado sem anotar.',
        },
        {
          titulo: 'Conteúdo',
          texto: 'Lê a agenda e sugere o que postar antes do horário vazio, com roteiro e legenda prontos para gravar.',
        },
      ],
    },
  },
  {
    id: 'ferramentas',
    nome: 'Calculadoras',
    url: 'https://tools.rascunhos.app',
    plataforma: 'web',
    cena: 'ferramentas',
    cor: '#8cc8ff',
    corTinta: '#07121e',
    legenda: 'Ilustração: a conta CLT x PJ da calculadora, em miniatura. Dá para digitar e levar a proposta para a calculadora.',
    genero: 'Salário, rescisão, CLT x PJ e MEI',
    linha: 'Contas de salário e trabalho com os valores de 2026, feitas no seu celular, sem cadastro.',
    resumo:
      'Cada calculadora faz uma conta de quem trabalha de carteira assinada, como PJ ou como MEI: mostra o resultado grande e explica a conta em linguagem simples, com os valores de 2026. As contas rodam no seu navegador: sem cadastro, e os seus números não vão para nenhum servidor.',
    nota:
      ferramentasEmBreve === FERRAMENTAS.length
        ? 'Em obra: as calculadoras abaixo estão sendo feitas e entram no ar uma a uma. Por enquanto, a página mostra o que vem.'
        : ferramentasEmBreve
          ? 'Em obra: as marcadas com "em breve" ainda não calculam e entram no ar logo.'
          : '',
    botao: 'Ver todas as calculadoras',
    atalhos: FERRAMENTAS.filter((f) => f.noAr).map((f) => ({ texto: f.titulo, apoio: f.apoio, url: f.url })),
    atalhosExtras: [
      { texto: 'Ver todas as calculadoras', url: 'https://tools.rascunhos.app/' },
      { texto: 'Tabelas INSS e IR 2026', url: 'https://tools.rascunhos.app/tabelas-2026/' },
    ],
    detalhe: {
      titulo: `${quantas(FERRAMENTAS.length)[0].toUpperCase()}${quantas(FERRAMENTAS.length).slice(1)} calculadoras, com a conta explicada`,
      exemplos: FERRAMENTAS.map((f) =>
        f.noAr ? { titulo: f.titulo, texto: f.texto, url: f.url, acao: f.acao } : { titulo: f.titulo, texto: `Em breve. ${f.texto}` },
      ),
    },
  },
  {
    id: 'orcamento',
    nome: 'Orçamento e recibo',
    url: 'https://orcamento.rascunhos.app',
    plataforma: 'web',
    cena: 'orcamento',
    cor: '#5fd6c4',
    corTinta: '#04201c',
    legenda: 'Ilustração: o orçamento se preenche e vira recibo quando é pago. Nomes e valores inventados.',
    genero: 'Orçamento e recibo para MEI e autônomo',
    linha: 'Orçamento com cara de empresa, feito no celular e pronto para mandar pelo WhatsApp.',
    resumo:
      'Você escreve o cliente e os itens, e o documento sai numerado, com total, validade e o QR Code do PIX no valor exato. Quando o cliente paga, um toque vira o orçamento em recibo. Sem cadastro: tudo fica no seu aparelho.',
    nota: 'Grátis. Funciona sem internet depois da primeira visita e dá para instalar como app.',
    botao: 'Fazer um orçamento',
    detalhe: {
      titulo: 'Do orçamento ao recibo, em um minuto',
      exemplos: [
        {
          titulo: 'Imagem ou PDF',
          texto: 'O documento sai como imagem, para mandar na conversa, ou como PDF, para quem pede arquivo.',
        },
        {
          titulo: 'PIX no valor certo',
          texto: 'Com a sua chave cadastrada, o orçamento leva o QR Code e o copia e cola com o total.',
        },
        {
          titulo: 'Recibo num toque',
          texto: 'Marcou como pago, o recibo sai com o valor por extenso e a linha de assinatura.',
        },
        {
          titulo: 'Seus dados são seus',
          texto: 'Nada vai para servidor. Dá para exportar uma cópia de tudo e importar em outro aparelho.',
        },
      ],
    },
  },
];
