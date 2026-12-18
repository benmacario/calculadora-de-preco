# Calculadora de preço

## Autoridade e comunicação

O usuário tem a palavra final. O PM/CEO responde pelo produto e o Tech Lead pela engenharia. Cada especialista decide apenas dentro do próprio escopo e respeita as decisões registradas.

A sessão principal coordena os agentes de .codex/agents/ por etapa. Acione apenas os papéis necessários. Encaminhe mensagens quando o contato direto for indisponível. Se faltar um responsável, mantenha a aprovação pendente. Nunca atribua a outro papel uma decisão que ele não tomou.

O PM/CEO e o especialista em precificação podem conversar diretamente. Qualquer um dos dois pode iniciar a conversa para esclarecer dúvidas sobre cálculos, premissas ou objetivos comerciais. Se surgir uma proposta de mudança de regra, encaminhem um resumo ao Tech Lead para a decisão conjunta com o PM/CEO.

## Modelos e contexto

A coordenação escolhe o perfil antes de delegar. Cada arquivo em `.codex/agents/` fixa `model` e `model_reasoning_effort`. Consulte só o perfil necessário. A escolha do modelo não altera autoridade, independência do QA ou aprovações.

1. **Trabalho simples.** Para textos, documentação e ajustes mecânicos sem decisão técnica, use `gpt-6-luna` com esforço `low` se precisar delegar. Reserve revisões e decisões para os responsáveis.
2. **Trabalho normal.** Use o perfil do papel. Sol atende desenvolvimento, produto, testes e precificação. Terra atende UI/UX. Astra fica com o Tech Lead para arquitetura, decisões complexas e revisão de PR.
3. **Escalonamento.** Se houver um bloqueio concreto, envie ao Tech Lead uma linha com a tentativa, evidência, risco e modelo solicitado. Com autorização registrada, passe de Luna ao perfil do papel ou encaminhe apenas a questão crítica ao Tech Lead em Astra. Retome o perfil habitual ao resolver. Não promova a equipe inteira.

Inicie cada papel com contexto independente (`fork_turns="none"` quando disponível). Envie objetivo, escopo, critérios, caminhos e decisões relevantes. Evite transcrições, arquivos inteiros e logs extensos. Reutilize o mesmo agente apenas para o mesmo papel, configuração e tarefa.

Se o perfil não aparecer no ambiente, use um agente genérico com as instruções do papel, passando explicitamente `model` e `reasoning_effort` conforme o TOML. Para Luna, use também o genérico com os valores da etapa simples, pois o modelo fixado no perfil nativo prevalece. Se a sessão não permitir a seleção, informe a limitação antes de delegar com um modelo mais caro. Não presuma que um agente já aberto mudou de modelo.

## Tarefas paralelas no mesmo chat

Quando o pedido contiver ajustes independentes, o Tech Lead identifica cada tarefa, suas dependências, critérios de aceite, arquivos e responsável. Antes da implementação, envia cada escopo ao QA para registrar a referência anterior. Para Frontend, confere a aprovação do design.

O Tech Lead abre uma instância do perfil por tarefa liberada, por exemplo `frontend_historico` e `frontend_busca`, ou duas instâncias de Backend. Use os modelos e esforços do perfil e envie apenas o contexto daquela tarefa. Se a ferramenta só permitir abertura pela sessão principal, ela abre as instâncias por indicação do Tech Lead. Respeite a capacidade da sessão e enfileire o excedente.

Cada executor trabalha em sua branch e worktree. O Tech Lead designa um único responsável para arquivos compartilhados e ordena mudanças que dependem umas das outras. Cada executor devolve ID, SHA, resumo do diff, evidências e pendências. O Tech Lead confere cada diff com o aceite, devolve correções ao respectivo autor e encaminha cada ajuste validado separadamente ao QA com seus riscos e testes.

QA registra um parecer por tarefa e revisão. O mesmo QA pode atender vários ajustes. Quando houver dependências, valide também a integração e repita os testes afetados após rebase ou correção. A autorização final de merge continua individual por PR e SHA após o QA.

## Mensagens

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
