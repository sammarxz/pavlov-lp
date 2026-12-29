/* Tabuleiro da tela estreita, por seção. O caminho troca de lado a cada uma. */
export const PECAS_POR_SECAO = {
  resultados: {
    placa: { nome: 'Resultados da Whats Agenda', cor: 'rosa' },
    faixa: 'MAIS CLIENTES · MAIS FATURAMENTO · MENOS CHURN',
    evento: ['Bateu', 'a meta', 'Avance 2'],
  },
  prioridade: {
    placa: { nome: 'Prioridade de produto', numero: 1, cor: 'azul', secao: 'prioridade' },
    faixa: 'ONBOARDING · PAGAMENTOS · E UM TIME SÓ',
    evento: ['Time', 'dividido', 'Volte 1'],
  },
  metodo: {
    placa: { nome: 'Nosso método', numero: 2, cor: 'papel', secao: 'metodo' },
    faixa: 'ECONOMICS · BEHAVIOR · PSYCHOLOGY · DESIGN · EVIDENCE',
    evento: ['Decidiu', 'no achismo', 'Volte 3'],
  },
  etapas: { faixa: 'RECUSADAS · MENOS AS QUE JÁ VOLTAM' },
  zero: { faixa: 'PAGOU HOJE · IA PAGAR AMANHÃ · É O MESMO DINHEIRO' },
  whats: {
    placa: { nome: 'Whats Agenda', numero: 3, cor: 'rosa', secao: 'whats' },
    faixa: 'HOJE TEM CORTE · ESCOVA · UNHA · BARBA',
    evento: ['Agenda', 'cheia', 'Avance 3'],
  },
  ativacao: {
    placa: { nome: 'Ativação', numero: 4, cor: 'amarelo', secao: 'ativacao' },
    faixa: 'ANTES DE COBRAR CEP · RAZÃO SOCIAL',
    evento: ['Tela 3', 'de 7', 'Desista'],
  },
  anual: {
    placa: { nome: 'Plano anual', numero: 5, cor: 'azul', secao: 'anual' },
    faixa: 'JAN · FEV · MAR · ABR · MAI · JUN · JUL · AGO · SET · OUT · GRÁTIS',
    evento: ['Pagou', 'o ano', 'Avance 2'],
  },
  calculadora: {
    placa: { nome: 'Receita recorrente', numero: 6, cor: 'azul', secao: 'calculadora' },
    faixa: 'VAZANDO CANCELOU · CARTÃO RECUSADO · SUMIU',
    evento: ['Churn', 'do mês', 'Volte 3'],
  },
  mrr: {},
  looe: {
    placa: { nome: 'Pesquisa de produto', numero: 7, cor: 'amarelo', secao: 'looe' },
    faixa: 'VENDEU HOJE · SACA QUANDO? · REINVESTE QUANDO?',
    evento: ['Saque', 'hoje', 'De novo'],
  },
  oficina: {
    placa: { nome: 'De founder pra founder', numero: 8, cor: 'azul', secao: 'oficina' },
    faixa: 'CLIENTE BALCÃO · CLIENTE BALCÃO · CLIENTE BALCÃO',
    evento: ['Cliente', 'Balcão', 'Recomece'],
  },
  equipe: {
    placa: { nome: 'Time de produto', cor: 'amarelo' },
    faixa: 'VENDAS QUER · SUPORTE QUER · ENGENHARIA FAZ UM',
    evento: ['Mais uma', 'reunião', 'Perca a vez'],
  },
  dias: {
    placa: { nome: 'Os primeiros 90 dias', cor: 'lima', secao: 'dias' },
    faixa: 'CONVERSAR · ANALISAR · DESENHAR · IMPLEMENTAR · MEDIR',
    evento: ['Segunda', 'feira', 'Comece'],
  },
};
