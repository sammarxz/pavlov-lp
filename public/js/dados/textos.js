/* Textos aprovados das cartas, dos depoimentos e das respostas. */

/** Respostas das perguntas frequentes, na ordem das cartas da mesa. */
export const RESPOSTAS = [
  'É grátis. Você decide depois. Pressão comercial melhora a taxa de arrependimento. Esse KPI a gente dispensa.',
  'Trabalhamos por mensalidade, com contrato inicial de três meses. Depois do diagnóstico, definimos o escopo com seu time e enviamos uma proposta. O valor depende da complexidade do produto e da nossa participação na operação.',
  'Produto traz o contexto. Engenharia estima o esforço. Com o seu designer, desenhamos o primeiro teste e definimos o que medir. A decisão continua com vocês.',
  'Faz mais sentido quando já existem clientes pagantes e uma decisão de crescimento em jogo. Se a dúvida ainda é quem compraria o produto, vale esperar.',
  'Seu dashboard pode ser uma planilha. Começamos com os dados que você tem, conversamos com clientes e definimos o que falta medir.',
  'Sim, quando há volume pra medir o efeito. Com uma amostra pequena demais, nem um gráfico verde salva o teste.',
  'Não. A gente define o que medir e mostra o resultado, inclusive quando a mudança piora os números.',
  'Marca, mídia, desenvolvimento e somente landing pages avulsas. Quem implementa pode ser seu time ou um parceiro.',
];

export const DEPOIMENTOS = {
  marcos: {
    titulo: 'Marcos Pamplona · Whats Agenda',
    cor: 'rosa',
    falas: [
      {
        tempo: '00:06',
        texto: 'Eu precisava de duas coisas, tá? Diminuir o meu churn e melhorar o meu design…',
      },
      {
        tempo: '00:27',
        texto:
          'Ele me entregou um design maravilhoso, mas nas nossas reuniões a gente debatia sobre o negócio em si, tá?',
      },
      {
        tempo: '00:34',
        texto: 'Inspirando, melhorando, dando opiniões, realmente ali uma consultoria do meu negócio.',
      },
    ],
  },
  daniel: {
    titulo: 'Daniel Limae · AbacatePay',
    cor: 'amarelo',
    falas: [
      {
        tempo: '00:25',
        texto:
          'Não dá pra ter um processo de inbound, ter uma operação de inbound, sem ter um onboarding bem feito e bem estruturado.',
      },
      {
        tempo: '00:32',
        texto:
          'E esses caras são bizarros em onboarding e em checkout também, e em tudo, em todo o restante que eles também fizeram aqui.',
      },
      {
        tempo: '00:40',
        texto:
          'Eu acho incrível o tanto de valor que eles já agregaram nas primeiras semanas, eles são muito rápidos fazendo tudo.',
      },
      { tempo: '00:51', texto: 'Pago com orgulho e pagaria mais ainda, só não deixa eles saberem.' },
    ],
  },
  antonio: {
    titulo: 'Antonio · RealOficial',
    cor: 'laranja',
    falas: [
      { tempo: '00:11', texto: 'Num experimento de melhorar a UI, UX do RealOficial…' },
      { tempo: '00:54', texto: 'Tem o pré-Richard e pós-Richard do RealOficial.' },
      {
        tempo: '01:06',
        texto:
          'Não adianta você ter um software bom se você não tiver uma interface boa, e o Richard ajudou demais a gente nisso.',
      },
    ],
  },
  gabriel: {
    titulo: 'Gabriel Packer · Founder do Visor',
    cor: 'azul',
    falas: [
      {
        tempo: '00:36',
        texto:
          'A gente tem pensado junto no que trazer pro produto pra resolver os problemas que a gente tem.',
      },
      {
        tempo: '00:47',
        texto: 'Quando eu comecei, eu achei até que eu só teria as telas, design pronto, assim, e tudo mais.',
      },
      { tempo: '01:00', texto: 'A gente tem tido entregas consistentes toda semana.' },
    ],
  },
};

export const CARTAS = {
  negocio: {
    titulo: 'O que mudou no negócio?',
    cor: 'laranja',
    html: `<p>Segundo Marcos, o faturamento e a base de clientes dobraram nos três primeiros meses do novo sistema. O churn caiu de 40% pra 10%.</p>
      <p>A equipe implementou as mudanças de design e de negócio em conjunto. Quanto desse resultado veio só da página? Os dados publicados não separam esse efeito.</p>`,
  },
  testariamos: {
    titulo: 'O que testaríamos',
    cor: 'lima',
    html: `<p>Deixar o cliente montar a cobrança e pedir os dados da empresa só na hora de enviar.</p>
      <h3>Como medir</h3>
      <p>Quantos enviam a primeira cobrança em 24 horas? Quantos viram pagantes?</p>`,
  },
  looe: {
    titulo: 'E o que faria esse cliente ficar?',
    cor: 'amarelo',
    html: `<p>Na proposta, quando o produtor bate R$ 10 mil em vendas no mês, ganha o Rastreio Pro e entra num grupo com outros produtores da mesma faixa.</p>
      <p>A hipótese é que essas vantagens façam o produtor manter as vendas na Looe conforme cresce. O efeito na retenção ainda precisa ser medido.</p>`,
  },
  founder: {
    titulo: 'Outro founder com backlog',
    cor: 'rosa',
    html: `<p>Sou cofundador do RepareCar, um software pra oficinas. Também tenho produto pra vender, cliente pra reter e um backlog que nunca acaba.</p>
      <h3>E se o carro vier primeiro?</h3>
      <p>Eu testaria começar pelo veículo e pedir o nome depois da aprovação. Aí mediria quantos orçamentos viram ordens de serviço.</p>`,
  },
};
