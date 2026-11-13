# Foco · Lista de tarefas

Aplicação de lista de tarefas em TypeScript + Vite, com tema escuro quente
(marrom café e laranja claro), layout responsivo e navegação SPA.

## Comandos

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Estrutura

```
src/
├── app.config.ts        # Nome e textos globais da marca
├── main.ts              # Bootstrap da aplicação
├── router/              # Roteador declarativo + tabela de rotas
├── layouts/             # Estruturas reutilizáveis (app e autenticação)
├── pages/               # Páginas: login, cadastro, tarefas e 404
├── features/tasks/      # Domínio e componentes específicos de tarefas
├── components/          # Componentes genéricos (botão, campo, card, toast…)
├── styles/              # Tokens de design e estilos globais
└── utils/               # Helpers de HTML, datas e identificadores
```

## Roteamento

As rotas ficam em `src/router/routes.ts` e combinam:

- `path`: caminho exato ou padrão com parâmetros (`/tarefas/:id`);
- `layout`: estrutura compartilhada que envolve a página;
- `title`: título do documento;
- `render`: fábrica que devolve uma página;
- `redirect`: alternativa para redirecionamentos (`/` → `/login`).

O roteador (`src/router/router.ts`) intercepta links com `data-link`, trata
`popstate`, executa os `cleanups` das páginas antes de cada render e move o foco
para o título da nova página para melhorar a navegação por leitores de tela.

## Cores e responsividade

Os tokens de cor, tipografia, espaçamento e raios estão em
`src/styles/tokens.css`. Componentes devem consumir apenas essas variáveis
semânticas (`--color-surface`, `--color-text-muted`, `--color-success` etc.),
evitando valores de cor soltos.

O layout é mobile-first, sem largura mínima fixa, com grids fluidos
(`auto-fit`/`minmax`) e breakpoints para cabeçalho, formulários e lista.
