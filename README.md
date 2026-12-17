# Precifica

Calcule o preço de venda de um produto e veja quanto sobra para pagar as despesas fixas da loja e gerar lucro. Os dados ficam neste navegador. Limpar os dados do site apaga o cenário salvo.

## Desenvolvimento

Use Node.js 24 e pnpm 11.25.0. Não é necessário criar um arquivo de ambiente, cadastrar chaves ou iniciar banco externo.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Abra http://localhost:3000. Use `pnpm test` para os cálculos, `pnpm check` para Biome e TypeScript, `pnpm format` para aplicar a formatação e `pnpm build` para produção.

## Exemplo por unidade

Em **Produto**, informe compra de R$ 10, frete de R$ 1,50, sacola de R$ 0,50 e lucro desejado de 10% da venda. Em **Variáveis**, informe impostos de 10%. Em **Fixos**, use R$ 2.000 de aluguel e faturamento previsto de R$ 10.000 no mesmo mês.

A loja precisa destinar 20% das vendas aos fixos. Com taxas e lucro, restam 60% do preço para cobrir R$ 12. A venda sugerida é R$ 20. Descontando R$ 12 de custo e R$ 2 de impostos, sobram R$ 6 de contribuição (30%). Destes, R$ 4 cobrem os fixos e R$ 2 são lucro estimado. A cobertura real depende do faturamento e dos produtos vendidos.

- Preço = custo unitário ÷ (1 − taxas − fixos/faturamento − lucro desejado), com percentuais em frações.
- Contribuição = preço × (1 − taxas) − custo unitário.
- Sem fixos, o rateio é zero. O preço sobe até o centavo seguinte quando necessário. Valores exibidos de cada parcela podem diferir em um centavo na soma.

## Hospedagem

Importe este repositório na Vercel, mantenha a raiz e o framework TanStack Start definido em vercel.json. Use Node 24 e a detecção de pnpm pelo lockfile. O plugin Nitro gera a saída da plataforma. Para verificar localmente, rode `NITRO_PRESET=vercel pnpm build`. Nenhuma variável de produção é necessária.

O [guia do projeto](AGENTS.md) contém os comandos originais do CLI e Intent. O CLI incluiu páginas de exemplo, removidas para deixar apenas a calculadora. A pesquisa externa de preços fica para uma etapa futura.

## Histórico local

Abra o botão de histórico no cabeçalho para consultar até 30 cálculos válidos distintos neste navegador. O rascunho é salvo a cada edição. O histórico registra o cálculo válido somente ao confirmar uma limpeza. Restaurar substitui o rascunho sem arquivá-lo. Para aproveitar despesas de um cálculo antigo, restaure-o e use **Limpar produto**.

**Limpar produto** mantém as abas Variáveis e Fixos, incluindo o faturamento previsto. **Limpar tudo** zera o formulário. As duas ações preservam o histórico, que é compartilhado por quem usa o mesmo perfil do navegador.
