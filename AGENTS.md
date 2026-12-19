# Precifica

Calculadora para lojistas estimarem preço de venda unitário e margem de contribuição. Única rota `/` em `src/routes/index.tsx`. Sem API. Ação de comparação sob o formulário. Área de resultados à direita no desktop e abaixo do resumo no celular. Pesquisa externa prevista para uma próxima etapa.

- React + TypeScript, TanStack Start/Router, Vite, Tailwind, Nitro. Form edita Produto, Variáveis e Fixos. Summary usa Table v9. Query inicializa a coleção DB em storage.ts só no navegador (localStorage, precifica-v1).
- pricing.ts usa funções puras e decimal.js. Rateio = fixos / faturamento previsto. Arredonde só o preço final para cima. Contribuição antecede fixos. Cenários em tests e docs/tarefas/001.md.
- Antes de delegar, siga [modelos e contexto](docs/equipe.md#modelos-e-contexto). Use o modelo e esforço de `.codex/agents/<papel>.toml`, contexto mínimo e Luna para tarefas simples.
- Para múltiplas tarefas, o Tech Lead coordena [instâncias paralelas por escopo](docs/equipe.md#tarefas-paralelas-no-mesmo-chat) e encaminha cada ajuste ao QA.
- Antes de implementar, siga [papéis e aprovações](docs/equipe.md). Design aprovado antes de Frontend, QA antes/depois, PM/CEO e Tech Lead para mudanças de regra.
- Nunca envie direto à main. Use branch tipo/descricao, PR descrito, QA, revisão e autorização do Tech Lead, merge pelo responsável e tag SemVer em cada merge. Veja docs/equipe.md.
- Node 24, pnpm 11. `pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm test`, `pnpm check` (Biome e tipos), `pnpm build`. Não edite routeTree.gen.ts.
- Vercel com preset TanStack Start, raiz do repositório, sem variáveis obrigatórias. Valide com `NITRO_PRESET=vercel pnpm build`. Projeto price-calculator. Verifique o deploy do merge e valide o rateio com lojistas.

## Origem do projeto

```sh
npx @tanstack/cli@latest create my-tanstack-app --agent --package-manager pnpm --tailwind --deployment vercel --add-ons tanstack-query
npx @tanstack/intent@latest install
npx @tanstack/intent@latest list
```

<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `pnpm exec intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm exec intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->
