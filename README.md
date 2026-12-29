# Pavlov

Landing page da Pavlov: um tabuleiro que conta a história conforme a página rola.

HTML, CSS e JavaScript puros. Não há build para desenvolver: só a publicação embute o CSS e o JavaScript na página, com o esbuild, para o site abrir mais rápido.

## Como rodar

O JavaScript usa módulos, então a página precisa de um servidor local. Abrir o `index.html` com dois cliques não funciona.

```
npm start
```

ou, com Python:

```
python -m http.server 8000 --directory public
```

Na primeira vez, rode `npm install` antes do build ou do deploy.

| Comando | O que faz |
| --- | --- |
| `npm start` | abre um servidor local com os arquivos de `public/` |
| `npm run build` | monta `dist/`, com o CSS e o JavaScript dentro da página |
| `npm run format` | formata o código com o Prettier |
| `npm run deploy` | roda o build e publica `dist/` no Surge, no endereço de `public/CNAME` |

## Estrutura

```
public/
  index.html      conteúdo e ordem das seções
  css/
    base/         fontes, cores, reset, tipografia e utilitários
    layout/       palco, seções e posicionamento
    modulos/      peças reaproveitadas: botão, menu, trilha, peão, janela
    secoes/       um arquivo por seção
    tema.css      cores de cada tema
    estados.css   estados que valem para qualquer bloco
    main.css      ordem de carregamento
  js/
    main.js       ponto de entrada
    motor/        câmera, rolagem, medidas e registro das seções
    tabuleiro/    desenho da trilha, rota e peão
    componentes/  sprite, som, janela, formulário, dado, menu
    modelos/      contas da calculadora e do comparador, sem tela
    secoes/       a cena de cada seção
    cartas/       conteúdo das janelas
    dados/        textos, medidas do tabuleiro, folhas de quadros e sons
    utils/        funções pequenas, sem estado
  img/            ilustrações; as folhas de quadros ficam em img/sprites/
  fonts/          fontes hospedadas no projeto
  sounds/         efeitos sonoros
scripts/
  build.mjs       monta a pasta de publicação
```

## Convenções

- **CSS:** pastas no espírito do SMACSS e nomes em BEM. `l-` é layout, `u-` é utilitário e `is-` é estado.
- **Tema:** cada seção escolhe as cores com `data-tema` no HTML (`vermelho`, `escuro`, `azul`, `amarelo`, `lima` ou `creme`).
- **Posições:** no computador, as medidas vêm do Figma (1440 px de largura) em `--x`, `--y`, `--w` e `--h`, e a página inteira escala com a janela. Abaixo de 900 px, a classe `is-estreito` troca para uma coluna.
- **JavaScript:** cada módulo cuida de uma coisa. Os modelos não conhecem a tela e avisam as mudanças por eventos (`utils/eventos.js`).

### Uma seção nova

O motor não conhece as cenas: cada seção se registra e recebe o próprio progresso, de 0 a 1.

```js
registraSecao('metodo', {
  fixa: { faixa: [52, 858], foco: ['#metodo h2', '.maquina__fenda'], dura: 1200 },
  quadro(progresso, { t, dt, camera }) {
    /* desenha a cena */
  },
});
```

As opções estão explicadas em `js/motor/secoes.js`.

## Onde mexer

| O quê | Onde |
| --- | --- |
| Cores e curvas de animação | `css/base/tokens.css` |
| Quanto uma cena fica presa na rolagem | `fixa`, no arquivo da seção em `js/secoes/` |
| Seções em que o tabuleiro some | `semTrilha`, no arquivo da seção |
| Casas, textos e ícones da trilha | `js/dados/tabuleiro-largo.js` e `js/dados/tabuleiro-estreito.js` |
| Volume e trecho de cada som | `js/dados/sons.js` |
| Perguntas do diagnóstico | `js/dados/formulario.js` |
| Respostas, depoimentos e textos das janelas | `js/dados/textos.js` |
| Contas da calculadora | `js/modelos/receita.js` |

## O tabuleiro

- **Dado:** sorteia de 1 a 6 e o peão anda esse número de casas.
- **Casa longa:** as faixas com texto contam como uma casa só, e o peão passa por elas num pulo maior.
- **Atalho:** em Ativação, o peão sobe pelo arco e não pisa nas casas do meio. Só no computador.
- **Sem trilha:** na evolução do MRR e nos depoimentos, a trilha para antes e recomeça depois.
- **Chegada:** a última casa fica debaixo do arco do diagnóstico. O peão não vai ao rodapé.

## Animações

Cada arquivo de `img/sprites/` é uma grade de quadros. As medidas, a ordem em repouso e a velocidade ficam em `js/dados/folhas.js`; no HTML basta `data-sprite="nome"`.

A ordem dos quadros aceita intervalos: `3-9` toca do 3 ao 9, `9-3` volta e `3x4` segura o quadro 3 por quatro tempos.

Com a opção de reduzir movimento do sistema ligada, as cenas aparecem prontas, na posição final.

## Pendências

- **Formulário de diagnóstico:** só simula o envio. Falta ligar ao calendário ou ao CRM em `js/componentes/formulario.js`.
- **Material que falta:** vídeos dos founders, telas do Whats Agenda e foto do Richard.
- **Prazo:** a página diz "90 dias", como na copy original. Confirmar se não são 30.
- **Logo:** confirmar se a versão com o sino é a oficial. O ícone da aba e a imagem de prévia usam o mesmo sino.
- **Compartilhamento:** título e descrição são provisórios. Com um domínio próprio, trocar o endereço em `og:url` e `og:image`, no `index.html`.

## Créditos e licenças

- **Fontes:** Pavlov Display é uma adaptação condensada da Gasoek One. As outras são Anton, Switzer e Covered By Your Grace. Cada uma segue a própria licença.
- **Sons:** Epidemic Sound. O uso depende da licença da conta e os arquivos não podem ser reaproveitados fora deste site.
