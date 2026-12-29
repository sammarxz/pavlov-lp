/* Os dois caminhos do simulador de ativação: chegar à cobrança depois do cadastro inteiro ou direto. */
const COBRANCA = {
  titulo: 'Monte sua cobrança',
  campos: [
    ['Descrição', 'Projeto de marca'],
    ['Valor', 'R$ 850'],
  ],
};

export const CAMINHOS = {
  cadastro: [
    {
      titulo: 'Onde fica sua empresa?',
      campos: [
        ['CEP', '01310-000'],
        ['Número', '120'],
      ],
    },
    {
      titulo: 'Dados da empresa',
      campos: [
        ['Razão social', 'Aurora Estúdio'],
        ['Setor', 'Design'],
      ],
    },
    {
      titulo: 'Personalize sua conta',
      campos: [
        ['Nome na fatura', 'Aurora'],
        ['Cor', 'Verde'],
      ],
    },
    {
      titulo: 'Seu time',
      campos: [
        ['Pessoas na equipe', '3'],
        ['Permissão', 'Admin'],
      ],
    },
    {
      titulo: 'Seu negócio',
      campos: [
        ['Perfil de cliente', 'Empresas'],
        ['Vendas', 'Online'],
      ],
    },
    {
      titulo: 'Preferências',
      campos: [
        ['Avisar por', 'E-mail'],
        ['Resumo', 'Semanal'],
      ],
    },
    COBRANCA,
  ],
  cobranca: [COBRANCA],
};
