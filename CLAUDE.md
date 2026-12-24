# Minhas leituras

App em português (Brasil) para organizar livros: progresso por página, planner, anotações, estante com capas reais e um jogo de recompensas. É um site estático, usado no celular pela tela inicial.

No ar: https://yuritmz.github.io/leituras/ (GitHub Pages, branch `main`, raiz do repositório).

## Comandos

- `npm run build`: monta `index.html` a partir de `src/` e atualiza a versão do cache em `sw.js`
- `npm run dev`: monta e abre em http://localhost:8000
- `npm test`: usa o app em um Chrome sem janela (precisa de Python com `playwright` e `pillow`; no Windows, rode `python tests/rodar.py`)
- `python3 tests/rodar.py planner`: roda um teste só. As telas ficam em `tests/saida/`
- `npm run build:efeitos`: recompila `src/vendor/canvas-ui.js` (só depois de mexer em `src/efeitos/`; antes, `npm install`)

**Nunca edite `index.html` da raiz**: ele é gerado. Edite `src/`, monte e inclua o `index.html` e o `sw.js` no mesmo commit. Um push em `main` publica em cerca de um minuto.

## Onde fica cada coisa

- `src/index.html`: estrutura das telas e janelas. `/*@css nome*/` e `/*@js nome*/` marcam onde a montagem encaixa os arquivos
- `src/css/`: `base` a `janelas` são o estilo original; `suave.css` vem por último, por cima, e tem o visual atual, o jogo, o planner e o tema escuro (`.noite`)
- `src/js/01` a `13`: partes de **um único script**, juntadas na ordem do número. Dividem o mesmo escopo, sem import/export; um nome repetido quebra a montagem
  - `01-base` dados, datas e gravação · `02-biblioteca` sala desenhada · `03-jogo` pontos, níveis, missões, selos, prêmios · `04-livro-e-regua` livro que abre e lente · `05-telas` Lendo, Estante, Notas, Números · `06-cronometro` · `07-movimento` e `12-transicoes` animações · `08-planner` · `09-formularios` · `10-capas` busca de livros · `11-cliques` · `13-dados` cópia de segurança e início
- `src/js/00-armazenamento.js`: imita um banco sobre o localStorage; `99-instalar.js`: service worker e convite de instalação
- `src/vendor/`: GSAP e Canvas UI. Mantenha os avisos de licença

## Dados

Tudo fica no `localStorage` do aparelho; nada vai para um servidor. **Não quebre dados existentes**: a única cópia dos livros do usuário está no celular dele.

- `minhas-leituras`: `{books, sessions, notes, plans, goals}`. Sufixos `-cor`, `-tempo` (cronômetro), `-copia` (lembrete de backup), `-jogo`, `-som`, `-tema`
- Grave sempre com `save(coleção, id, valor)`. Ao criar uma coleção ou campo, atualize também: `S` em `01-base`, a lista em `00-armazenamento`, a lista e o contador `got.size` em `13-dados`, e a restauração da cópia em `13-dados` (ela descarta campo que não conhece)
- Pontos e nível não são gravados: `game()` calcula a partir das leituras, então desfazer uma leitura desfaz os pontos. O planner também recalcula as páginas a cada desenho

## Cuidados

- Capas reais, nunca ilustrações no lugar. Fontes: Apple Books (iTunes Search, `country=br`), Open Library e BrasilAPI. O Google Books sem chave recusa pedidos (429)
- Os caches começam com `leituras-` e as capas ficam em `capas-2`; o `sw.js` usa esse prefixo na limpeza
- `html-in-canvas` não existe no iPhone: os efeitos usam um canvas 2D como textura e há versão simples sem WebGL
- Toda animação passa por `move()`, que respeita "reduzir movimento". Não use `transition` de CSS em uma propriedade que o GSAP anima
- Teste por http, não abrindo o arquivo direto: em `file://` o localStorage falha às vezes
- Confira em 360 px e 390 px de largura, sem rolagem lateral, nos dois temas

## Gosto do dono

Visual sofisticado, com suavidade e cara de jogo. Evitar aparência genérica de IA, excesso de quadrados e molduras em volta dos elementos. Textos curtos em português simples, sem travessão. Fontes: Literata (títulos e números) e Archivo (interface). A cor da tela vem da capa do livro.

## Skills

Em `.claude/skills/`: `impeccable` e `ui-ux-pro-max` (design) e `gsap` (animação). Origem e licenças em `.claude/skills/ORIGEM.md`. As regras deste arquivo valem acima das sugestões delas.

A `canvas-ui-design` (efeitos Peel e Glass) não está aqui porque o autor não publicou uma licença. Para tê-la só no seu computador:

```
git clone https://github.com/cskwork/canvas-ui-skill ~/.claude/skills/canvas-ui-design
```
