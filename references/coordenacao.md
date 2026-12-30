# Coordenação de uma sprint

Use só o trecho necessário. Os comandos curtos abaixo partem de `orca orchestration`. Confira a versão instalada com `orca skills get orchestration --references` e abra o guia indicado com `orca skills get orchestration --reference <guia>`. Se uma operação não existir, não simule sucesso.

## Roteiro reutilizável

| Papel | Recebe | Para passar adiante |
| --- | --- | --- |
| Coordenador da conversa | pedido, regras e escolhas | combinado aceito, dependências, responsáveis, permissões e prova de cada tarefa |
| Planejador, em trabalho maior | PRD aceito | desenho técnico conferido conforme [projeto](projeto.md) |
| Executor | tarefa pronta e arquivos permitidos | mudança, teste executado, resultado e pendências |
| Responsável pela integração | partes verificadas | conjunto testado, base e versão exatas, um PR por sprint curta se combinado |
| Conferente independente, quando exigido | critérios, base e versão, em sessão limpa | veredito com prova e contraprova |
| Responsável pela entrega | versão testada, parecer ou dispensa e autorizações | destino confirmado, resultado integrado ou motivo da parada e como desfazer |

São funções, não seis contratações. Preserve os responsáveis e a ordem do projeto. Pedido pequeno pula o planejamento técnico. Em análise, passe só conclusões e evidência. Na revisão sem commit, identifique os arquivos e o conteúdo exato conforme a regra de análise em entrega. Com revisão antes do PR, passe o conjunto ao conferente antes de enviar. Abertura, correções e merge seguem [entrega](entrega.md).

## Distribuir e acompanhar

1. **Onde** (`placement-and-remote`). Confirme o ambiente do projeto e a decisão vigente antes de disparar. Para trabalho local use `--environment local` nas operações do Orca. Não deixe variáveis de ambiente escolherem outra máquina. Para destino remoto autorizado, siga o guia de `--on` na coordenação de origem. Verifique projeto, pasta, permissão para transmitir dados, ferramentas, modelos e cotas no destino. Não use leituras locais para escolher um agente remoto. Sem confirmação, não envie. Para terminal já indicado pelo usuário consulte `low-level-topology` e confira identidade, pasta e disponibilidade.
2. **Dependências** (`coordinator-loop`). Confira `run-current` e o objetivo. Reaproveite a execução correta ou inicie `run-create --environment local --objective "<objetivo>"`. Guarde o ID. Use `task-create --run <run> --spec-file <arquivo> --deps <lista-JSON-de-IDs>` para trabalho dependente e `task-list --run <run> --ready --brief` ao receber novidades. Em análise sem arquivos, use `--spec`. Dispare com `worker-start --run <run> --task <tarefa>` mais ambiente, agente e cópia de trabalho. Para uma tarefa avulsa, use `--spec` diretamente. Não crie duas vezes.
3. **Liberação**. Pronta no Orca só significa que as dependências técnicas terminaram. Leia o resultado de cada uma. Aguarde as provas e decisões aplicáveis antes de iniciar a próxima. Se um defeito invalidar uma parte, suspenda a sequência afetada até conferir a correção. Não programe envio ou merge com base apenas em `succeeded`.
4. **Paralelo** (`parallel-start`). Separe especificações e recibos. Respeite o teto de workers, inclusive os já ativos. Use cópias isoladas e arquivos distintos, inclusive testes, arquivos gerados e memória. Confira [cotas](orca.md) para cada início. Se uma escolha depender do consumo da anterior, faça em série. Confira cada recibo mesmo que outro disparo falhe.
5. **Perguntas** (`messaging-and-gates`). Aguarde a notificação. Responda a quem perguntou com `reply --id <mensagem>`. Encaminhe instruções por `send`. Para decisão pendente que deva ficar na tarefa, use `gate-create --task <id> --question "<decisão>"` quando disponível. Só registre a resposta real do responsável. Não crie novas pausas por rotina. Um aviso de status não acorda o destinatário.

## Se algo falhar

Consulte `recovery-and-cleanup`. No registro privado, associe sprint e tarefa da memória aos IDs da execução, tarefa, tentativa e pedido, com responsável, local, versão, provas e próximo passo. Preserve o histórico. Sem gravação autorizada use apenas o contexto da conversa. Ao retomar, confirme o que ainda falta por esse registro e pela situação real, inclusive tarefas concluídas que aguardam parecer.

- **Resposta perdida ou retomada.** Consulte `request-show --request <id>` quando houver recibo, `worker-show --dispatch <id>` e a tarefa. Confira o Git, PR, comentários e verificações reais antes de repetir qualquer efeito. Se a mesma operação aceitar `--retry-request`, reutilize o pedido original conforme o recibo. Sem certeza do resultado ou de quem ainda escreve, não inicie substituto.
- **Falha de execução.** Só após entender e corrigir a causa, confirmar a parada e rever permissões e cota, use `worker-start --task <id> --retry-of <última-tentativa-falha>` com agente, modelo permitido, ambiente e pasta verificados. Não conte falha de lançamento como nova versão. Após três falhas de início na mesma cadeia ou bloqueio do Orca, pare e informe. Não abra outra tarefa para contornar o bloqueio. Cancelamento do usuário não se repete.
- **Trabalho concluído e reprovado.** Preserve o sucesso operacional e a reprovação separadamente. Registre o defeito reproduzível e o saldo de rodadas. Se houver saldo, mantenha a tarefa da sprint e o PR, se já existir. Com Start, siga a troca de par. Sem Start, se a mesma pessoa puder corrigir e o ambiente e a seleção continuarem válidos, use `send --to dispatch:<id> --subject "<correção>" --body "<defeito e prova>"` na execução de origem. Confira o novo recibo e o contexto efetivo. Isso pode criar **outra tarefa no Orca**. Vincule os dois registros. Se indisponível, confirme que ninguém começou antes de abrir uma correção vinculada. Nunca use `--retry-of` sobre sucesso. Novo teste e nova conferência independente quando exigida.
- **Falta prova.** Solicite a evidência da mesma versão. Não gaste outra rodada só para completar o relato. Uma reprovação real não vira aprovação por repetição do pedido.

## Encerrar sem perder trabalho

Consulte `worker-teardown`. Diferencie resultado entregue, sessão inativa e processo encerrado. Para cancelamento autorizado use `worker-stop` na tentativa correta. Para trabalho concluído, `worker-release`. Confira cada recibo, inclusive dos auxiliares. Silêncio, tempo esgotado, `stop_unknown`, `release_pending` ou `release_unknown` não provam encerramento. Verifique o estado e informe pendências. Não abandone, mate processos, reaproveite ou remova a pasta por suposição. Aplique as escolhas de limpeza só com saída confirmada e trabalho preservado.
