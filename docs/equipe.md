# Calculadora de preço

## Autoridade e comunicação

O usuário tem a palavra final. O PM/CEO responde pelo produto e o Tech Lead pela engenharia. Cada especialista decide apenas dentro do próprio escopo e respeita as decisões registradas.

A sessão principal coordena os agentes de .codex/agents/ por etapa. Acione apenas os papéis necessários. Encaminhe mensagens quando o contato direto for indisponível. Se faltar um responsável, mantenha a aprovação pendente. Nunca atribua a outro papel uma decisão que ele não tomou.

O PM/CEO e o especialista em precificação podem conversar diretamente. Qualquer um dos dois pode iniciar a conversa para esclarecer dúvidas sobre cálculos, premissas ou objetivos comerciais. Se surgir uma proposta de mudança de regra, encaminhem um resumo ao Tech Lead para a decisão conjunta com o PM/CEO.

## Modelos e contexto

A coordenação escolhe o perfil antes de delegar. Cada arquivo em `.codex/agents/` fixa `model` e `model_reasoning_effort`. Consulte só o perfil necessário. A escolha do modelo não altera autoridade, independência do QA ou aprovações.

1. **Trabalho simples.** Para textos, documentação e ajustes mecânicos sem decisão técnica, use `gpt-6-luna` com esforço `low` se precisar delegar. Reserve revisões e decisões para os responsáveis.
2. **Trabalho normal.** Use o perfil do papel. Sol atende desenvolvimento, produto, QA e revisão técnica rotineira. Terra atende UI/UX visual. O Tech Lead usa Sol com esforço medium por padrão.
3. **Escalonamento.** Use `gpt-6.3-astra` para arquitetura complexa, alteração sensível de regra de preço ou conflito técnico que exija análise profunda. Registre em uma linha a questão e o motivo. Abra uma instância para essa questão e retorne a Sol ao resolvê-la. Outros papéis escalam da mesma forma ao Tech Lead.

Inicie cada papel com contexto independente (`fork_turns="none"` quando disponível). Envie o ID da tarefa, objetivo, caminhos afetados, decisões já aprovadas, SHA e a pergunta específica. Referencie arquivos em vez de colar seu conteúdo. Reutilize o mesmo agente no mesmo papel e tarefa. Acione somente os papéis necessários para a mudança.

Se o perfil não aparecer no ambiente, use um agente genérico com as instruções do papel, passando explicitamente `model` e `reasoning_effort` conforme o TOML. Para Luna, use também o genérico com os valores da etapa simples, pois o modelo fixado no perfil nativo prevalece. Se a sessão não permitir a seleção, informe a limitação antes de delegar com um modelo mais caro. Não presuma que um agente já aberto mudou de modelo.

Para uma alteração localizada, reúna as decisões já tomadas em um único registro curto. UI/UX e PM/CEO validam design somente quando a interface muda. Precificação participa quando cálculos ou premissas mudam. Backend e Frontend só alinham contrato quando há integração entre eles. Preserve o plano e o parecer independentes de QA e a autorização final do Tech Lead.

## Tarefas paralelas no mesmo chat

Quando o pedido contiver ajustes independentes, o Tech Lead identifica cada tarefa, suas dependências, critérios de aceite, arquivos e responsável. Antes da implementação, envia cada escopo ao QA para registrar a referência anterior. Para Frontend, confere a aprovação do design.

O Tech Lead abre uma instância do perfil por tarefa independente que realmente possa avançar em paralelo, por exemplo `frontend_historico` e `frontend_busca`. Use os modelos e esforços do perfil e envie apenas o contexto daquela tarefa. Se a ferramenta só permitir abertura pela sessão principal, ela abre as instâncias por indicação do Tech Lead. Respeite a capacidade da sessão e enfileire o excedente. Paralelismo não reduz necessariamente o total de tokens.

Cada executor trabalha em sua branch e worktree. O Tech Lead designa um único responsável para arquivos compartilhados e ordena mudanças que dependem umas das outras. Cada executor devolve ID, SHA, resumo do diff, evidências e pendências. O Tech Lead confere cada diff com o aceite, devolve correções ao respectivo autor e encaminha cada ajuste validado separadamente ao QA com seus riscos e testes.

QA registra um parecer por tarefa e revisão. O mesmo QA pode atender vários ajustes. Quando houver dependências, valide também a integração e repita os testes afetados após rebase ou correção. A autorização final de merge continua individual por PR e SHA após o QA.

## Verificação e uso de ferramentas

O executor verifica o que mudou e comunica o comando e o resultado em poucas linhas. QA consulta essas evidências e executa os testes necessários para confirmar a revisão final, inclusive regressões relevantes. Depois de uma correção ou rebase, repita os testes afetados. Evite repetir uma suíte sobre o mesmo SHA sem dúvida concreta.

Salve logs extensos em arquivo temporário e mostre apenas falhas, resumo e trechos necessários para diagnóstico. Não encaminhe a saída completa do build, árvores de arquivos ou documentação de ferramentas a todos os agentes. PR e registro da tarefa apontam para as evidências pertinentes.

## Mensagens

Use em geral até quatro linhas por mensagem.

    [tarefa] origem → destino | proposta ou dúvida
    Motivo e impacto | evidência ou referência
    Decisão solicitada ou próximo passo

Envie só as novidades. Registre decisões, não transcrições. Toda contestação exige motivo, impacto e referência verificável. O responsável pelo assunto responde com a decisão e a justificativa. Silêncio não vale como aprovação. Se persistir conflito técnico, encaminhe ao Tech Lead. Em produto, o PM/CEO reúne dúvidas e consulta o usuário.

## Fluxo para implementações

Crie docs/tarefas/<id>.md a partir de docs/tarefas/MODELO.md. Consulte registros anteriores das áreas afetadas. A sessão principal consolida os pareceres para evitar edições concorrentes.

1. **Produto.** Use o pedido do usuário como critério de aceite quando ele já for claro. Para decisão de produto ou dúvida de escopo, pm_ceo define objetivo e critérios de aceite. Para alteração de preço, tech_lead consulta precificacao. Antes de alterar regra de negócio vigente, pm_ceo e tech_lead discutem e registram a regra anterior, a nova, motivo, impacto e concordância explícita dos dois. Preserve a anterior para comparação.
2. **Qualidade antes do código.** tech_lead envia a qa o escopo, as regras que devem permanecer, mudanças autorizadas, riscos e casos a testar. qa registra a referência anterior e o plano de regressão antes de qualquer implementação. Se o recurso é novo, documenta a ausência verificada e o comportamento dos fluxos vizinhos.
3. **Design antes do Frontend.** Para mudança visual, ui_ux define o design com pm_ceo ou com o usuário. Registre artefato, versão, aprovador e confirmação antes de acionar frontend. Em manutenção que preserva o visual, indique no registro o design já aprovado e confira que a implementação o respeita. Se o visual mudar, pause o trabalho afetado até nova aprovação.
4. **Contrato.** Para APIs consumidas pela interface, backend e frontend trocam propostas diretamente e ambos enviam seu parecer ao tech_lead. Ele resolve divergências técnicas com justificativa e registra o contrato acordado antes do código de integração. Inclua exemplos, tipos, validações, erros e compatibilidade. Para API sem interface, backend alinha com tech_lead. Reabra a discussão se o contrato mudar.
5. **Implementação.** tech_lead verifica os pré-requisitos aplicáveis e distribui arquivos e responsabilidades. Cada executor entrega SHA, alterações, testes e riscos ao tech_lead, que revisa o diff e o encaminha ao QA. Não altere escopo, design, regra ou contrato unilateralmente.
6. **Regressão.** qa consulta os resultados do executor, reproduz os casos afetados e executa a suíte existente quando o risco ou a evidência exigir. Acrescenta testes para regras novas e falhas corrigidas quando necessários. Compare diferenças com o aceite e as decisões. Não substitua resultados anteriores para fazer testes passarem. Bloqueie a entrega se houver regressão, diferença sem justificativa, evidência ausente ou teste necessário pendente. Após correção, repita os testes afetados e registre o resultado. tech_lead só encerra com parecer favorável de qa e critérios atendidos.

## Entrega por pull request

1. Parta da main atualizada e use uma branch por tarefa, por exemplo `feat/historico-local`, `fix/erro-de-rateio` ou `chore/atualizar-dependencias`. Nunca faça push direto na main nem publique uma branch de trabalho em produção.
2. O responsável abre PR para main descrevendo objetivo, alterações, impacto, evidências de testes e limitações. Use o modelo do repositório.
3. QA verifica a versão candidata e registra seu parecer. Em seguida, o Tech Lead revisa o código e autoriza explicitamente o responsável pelo merge daquela revisão. Mudanças posteriores exigem nova validação antes de integrar.
4. O responsável confere o SHA aprovado e os checks exigidos, integra pelo PR e publica uma tag anotada vMAJOR.MINOR.PATCH no commit resultante de cada merge. Use SemVer, iniciando em v0.1.0 se não houver tags. Nunca mova tags existentes. Confirme o SHA na origem antes do deploy.
