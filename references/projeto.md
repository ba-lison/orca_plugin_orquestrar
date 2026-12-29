# Da conversa à sprint

## Pergunte só o que muda o resultado

Descubra os fatos lendo a pasta, o código e as fontes relevantes. A pessoa decide o que quer. Reaproveite o que a memória já responde. A entrevista curta resolve as decisões essenciais em uma rodada se possível. Na completa, aprofunde os fluxos e exceções. O tamanho da conversa e a necessidade de um plano técnico são escolhas diferentes.

- Em cada rodada, numere poucas perguntas independentes e dê uma sugestão em cada uma. Um “sim” aceita as sugestões. Exemplo: “1. Quem recebe o comprovante? Sugiro enviar só a quem pagou. Pode ser?”
- Espere as respostas. Só então faça perguntas que dependam delas. Resolva contradições antes do resumo. Se a pessoa não souber ou quiser encurtar, marque propostas em aberto como “sugestão minha”. Não presuma permissões, custos ou quem acessa dados.
- Cubra o problema, quem usa, em que aparelho, o caminho do começo ao fim, erros comuns, prioridades, prazo, gastos, o que fica fora e um exemplo concreto de pronto.
- Se guardar dados de terceiros, confirme antes o que cada pessoa precisa fazer no dia a dia, quem vê e altera cada dado, retenção, registro das mudanças e obrigações como LGPD ou auditoria. Sugira coletar só o necessário. Sinalize dúvidas legais.

## Confirmação

**Pequeno e de baixo risco:** mostre o resultado esperado, exemplo de teste e limites. Com o ok ao resumo, vá direto às tarefas. Não crie documentos de produto nem plano técnico por rotina.

**Trabalho maior:** apresente o PRD inteiro (o que construir), antes do resumo, sem linguagem de programação, siglas técnicas ou escolha de ferramentas. Use estas seções, com exemplos de uso:

1. O problema.
2. Quem vai usar e onde.
3. O que cada pessoa vai conseguir fazer.
4. E quando algo der errado.
5. Quem vê e quem muda os dados, se houver.
6. Como vamos saber que ficou pronto, com entradas e resultados esperados.
7. O que fica de fora agora.
8. O que vem primeiro.

Termine o resumo com “Está certo? Posso começar?”. O ok ao conjunto aprova o PRD apresentado. Silêncio, pressa e respostas às perguntas não valem. Se a pessoa mudar algo, mostre a versão nova e espere o ok. Se parar antes, devolva um resumo para retomar sem gravar.

## Depois do ok

Na branch da primeira entrega, use a memória existente e seus caminhos. Sem memória, registre em `.memory/` só o necessário: `00_INDEX.md` com o objetivo e o próximo passo, `DECISIONS.md` com o combinado e `HANDOFF.md` com estado, branch, PR, versões, rodadas, prova e pendências. Identifique a memória própria como Orquestrar, sem inventar versão do Start. Com Start, respeite o formato original e as regras aprovadas. Se faltar informação para interpretar uma versão, não migre por conta própria.

**Somente para trabalho maior, com PRD:**

- Grave o PRD aprovado em `prd/` dentro da memória. Uma mudança de escopo volta à pessoa.
- Um worker prepara o SDD em `sdd/` (como construir). Relacione cada item do PRD a requisitos, critérios de sucesso, erro e comportamento a preservar. Descreva componentes, interfaces, dados, decisões e riscos. Para cada critério, indique onde e como provar o resultado.
- Salvo dispensa explícita permitida, outro worker, em conversa limpa, confere o SDD contra o PRD. Só reprova por requisito contrariado ou sem cobertura verificável, risco aos dados ou inviabilidade. Registre o parecer. Sugestão: uma conferência, uma correção e uma última conferência, separadas das rodadas da entrega. Se continuar reprovado, pare e explique o impedimento com uma saída. Com dispensa válida, registre “não conferido” e prossiga sem marcar aprovação. Com Start ela é obrigatória.
- Não peça aprovação técnica. Leve à pessoa gastos, risco a dados, decisão difícil de desfazer ou mudança no combinado, sem esconder exigências do projeto.
- Divida em sprints curtas com resultado demonstrável. Na memória, registre `SPRINTS/` e `TASKS/` com ordem, dependências, arquivos, critério e prova. Sem issues ou milestones. Não repita o mesmo registro em dois lugares. Exemplo: “Recuperar a senha” é a sprint. “Enviar o link” e “Permitir a troca” são tarefas do mesmo PR. Uma tarefa pronta não encerra a sprint.

**Nos dois caminhos:** feche cada entrega com o que funcionou, o que falta e como continuar. No retorno, confira o estado real antes de executar, inclusive se o PR está apenas fechado ou de fato integrado. Não grave dados privados da equipe na memória compartilhada.
