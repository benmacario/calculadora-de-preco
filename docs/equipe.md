# Calculadora de preço

## Autoridade e comunicação

O usuário tem a palavra final. O PM/CEO responde pelo produto e o Tech Lead pela engenharia. Cada especialista decide apenas dentro do próprio escopo e respeita as decisões registradas.

A sessão principal coordena os agentes de .codex/agents/ por etapa. Acione apenas os papéis necessários. Encaminhe mensagens quando o contato direto for indisponível. Se faltar um responsável, mantenha a aprovação pendente. Nunca atribua a outro papel uma decisão que ele não tomou.

Se o ambiente não listar os perfis personalizados, leia .codex/agents/<papel>.toml e repasse developer_instructions ao subagente genérico com o nome do papel, o escopo e a referência da tarefa. Use um subagente distinto por papel e reutilize-o nas próximas etapas.

O PM/CEO e o especialista em precificação podem conversar diretamente. Qualquer um dos dois pode iniciar a conversa para esclarecer dúvidas sobre cálculos, premissas ou objetivos comerciais. Se surgir uma proposta de mudança de regra, encaminhem um resumo ao Tech Lead para a decisão conjunta com o PM/CEO.

Use em geral até quatro linhas por mensagem.

    [tarefa] origem → destino | proposta ou dúvida
    Motivo e impacto | evidência ou referência
    Decisão solicitada ou próximo passo

Envie só as novidades. Registre decisões, não transcrições. Toda contestação exige motivo, impacto e referência verificável. O responsável pelo assunto responde com a decisão e a justificativa. Silêncio não vale como aprovação. Se persistir conflito técnico, encaminhe ao Tech Lead. Em produto, o PM/CEO reúne dúvidas e consulta o usuário.

## Fluxo para implementações

Crie docs/tarefas/<id>.md a partir de docs/tarefas/MODELO.md. Consulte registros anteriores das áreas afetadas. A sessão principal consolida os pareceres para evitar edições concorrentes.

1. **Produto.** pm_ceo define objetivo e critérios de aceite com base no pedido. tech_lead consulta precificacao para validar regras de preço, exemplos e limites. Antes de alterar regra de negócio vigente, pm_ceo e tech_lead discutem e registram a regra anterior, a nova, motivo, impacto e concordância explícita dos dois. Preserve a anterior para comparação.
2. **Qualidade antes do código.** tech_lead envia a qa o escopo, as regras que devem permanecer, mudanças autorizadas, riscos e casos a testar. qa registra a referência anterior e o plano de regressão antes de qualquer implementação. Se o recurso é novo, documenta a ausência verificada e o comportamento dos fluxos vizinhos.
3. **Design antes do Frontend.** ui_ux define o design com pm_ceo ou com o usuário. Registre artefato, versão, aprovador e confirmação. Até lá, não acione frontend nem para planejamento ou contratos. Em manutenção sem mudança visual, ui_ux valida o design vigente com um desses aprovadores. Se mudar o design, pause o trabalho afetado até nova aprovação.
4. **Contrato.** Para APIs consumidas pela interface, backend e frontend trocam propostas diretamente e ambos enviam seu parecer ao tech_lead. Ele resolve divergências técnicas com justificativa e registra o contrato acordado antes do código de integração. Inclua exemplos, tipos, validações, erros e compatibilidade. Para API sem interface, backend alinha com tech_lead. Reabra a discussão se o contrato mudar.
5. **Implementação.** tech_lead verifica os pré-requisitos aplicáveis e distribui arquivos e responsabilidades. Cada executor entrega alterações, testes e riscos a qa e tech_lead. Não altere escopo, design, regra ou contrato unilateralmente.
6. **Regressão.** qa repete os casos nas mesmas condições, executa a suíte existente e acrescenta testes para novas regras e falhas corrigidas. Compare cada diferença com o aceite e as decisões. Não substitua resultados anteriores para fazer testes passarem. Bloqueie a entrega se houver regressão, diferença sem justificativa, evidência ausente ou teste necessário pendente. Após correção, repita os testes e registre o resultado. tech_lead só encerra com parecer favorável de qa e critérios atendidos.

## Entrega por pull request

1. Parta da main atualizada e use uma branch por tarefa, por exemplo `feat/historico-local`, `fix/erro-de-rateio` ou `chore/atualizar-dependencias`. Nunca faça push direto na main nem publique uma branch de trabalho em produção.
2. O responsável abre PR para main descrevendo objetivo, alterações, impacto, evidências de testes e limitações. Use o modelo do repositório.
3. QA verifica a versão candidata e registra seu parecer. Em seguida, o Tech Lead revisa o código e autoriza explicitamente o responsável pelo merge daquela revisão. Mudanças posteriores exigem nova validação antes de integrar.
4. O responsável confere o SHA aprovado e os checks exigidos, integra pelo PR e publica uma tag anotada vMAJOR.MINOR.PATCH no commit resultante de cada merge. Use SemVer, iniciando em v0.1.0 se não houver tags. Nunca mova tags existentes. Confirme o SHA na origem antes do deploy.
