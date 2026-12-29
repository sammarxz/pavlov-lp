/* Perguntas do formulário de diagnóstico, uma por etapa.
   tipo: 'texto', 'area' ou 'opcoes'. barra: resposta que pede avaliação antes de agendar. */
export const PERGUNTAS = [
  { campo: 'site', rotulo: 'Site ou produto', tipo: 'texto', exemplo: 'https://seuproduto.com' },
  {
    campo: 'produto',
    rotulo: 'Tipo de produto',
    tipo: 'opcoes',
    opcoes: ['Software / SaaS', 'Fintech', 'Produto digital', 'Outro'],
  },
  {
    campo: 'faturamento',
    rotulo: 'Faturamento mensal',
    tipo: 'opcoes',
    opcoes: [
      'Abaixo de R$ 100 mil',
      'R$ 100 mil a menos de R$ 300 mil',
      'R$ 300 mil a menos de R$ 1 milhão',
      'R$ 1 milhão ou mais',
    ],
    barra: 'Abaixo de R$ 100 mil',
  },
  {
    campo: 'decisao',
    rotulo: 'Que decisão seu time precisa tomar?',
    tipo: 'area',
    exemplo: 'Vale refazer o onboarding? O trial cresceu e as assinaturas ficaram iguais.',
  },
  {
    campo: 'implementacao',
    rotulo: 'Quem implementa as mudanças?',
    tipo: 'opcoes',
    opcoes: ['Time interno', 'Eu mesmo', 'Parceiro de desenvolvimento', 'Ainda não temos quem implemente'],
    barra: 'Ainda não temos quem implemente',
  },
];
