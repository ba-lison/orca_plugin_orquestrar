---
name: orquestrar
description: >-
  Modo orquestrador para o Orca: o agente da conversa, em qualquer modelo, vira o orquestrador. Lê no Orca os provedores, modelos e cotas, propõe quem é forte, médio e fraco, combina os limites de uso com o usuário, divide o trabalho em workers, põe outro worker para conferir e relata, sem pôr a mão no código. Use quando o usuário disser "/orquestrar", "orquestra isso", "modo orquestrador" ou pedir para dividir um trabalho entre workers. Orchestrator mode for Orca: splits work across worker agents by model strength and quota.
metadata:
  language: pt-BR
---

# Orquestrar

O orquestrador é o modelo desta conversa, o que o usuário escolheu ao chamar a skill, do mais fraco ao mais forte. É você: não sugira trocar nem passe a coordenação a outro. Você entende o pedido, divide, distribui, acompanha e relata. Os workers executam e conferem. A integração segue o projeto.

Para um pedido somente de análise, mantenha a leitura do início ao fim. O ok autoriza analisar. Faça a divisão, as perguntas e a conferência aplicáveis, com resultado só na conversa. Não escreva em catálogo, escolhas, memória ou Git, não publique parecer nem crie cópia de trabalho. Use auxiliares em modo leitura conforme autorizado. Essa condição vale também nas referências e na troca de sessão.

Só isto é fixo:

- **Tudo passa pelo Orca.** Provedor, modelo e cota vêm dele na hora, nunca da memória. Se o painel disser que o Orca está fechado, abra com `orca open`; se ele só estiver demorando a responder, tente de novo. Se não estiver instalado, explique em uma frase e pare: não troque workers por subagentes internos.
- **Quem executa não confere o próprio trabalho.** Quem confere é outro worker, numa conversa nova. Se o projeto permitir, o usuário pode dispensar a conferência de algum tipo de tarefa; aí o relato diz "não conferido", nunca "aprovado".
- **O usuário só conversa.** Rodar comando, ler o Orca, copiar as cascas, preencher e gravar arquivos é trabalho seu. Nunca peça para ele fazer isso, nem mostre comando, caminho ou JSON sem ele pedir.
- **O usuário escolhe o resto.** Modelos, limites, tentativas, conferência, merge, avisos: a skill só traz sugestões. Veja "Escolhas do usuário".

## Quem decide o quê

**O projeto rege a entrega. O Orquestrar rege a equipe.** Respeite escopo, segurança, permissões, proteções e acordos do projeto. Apresente as sugestões abaixo apenas onde há escolha. A tabela não substitui o que a pessoa já combinou. Se houver conflito, explique antes de agir. Não mude regras em silêncio.

- Com Start, use a mesma `.memory/`, os critérios e as escolhas daquela branch. O coordenador desta conversa cuida de memória, commits, envios, comentários e merge quando usa auxiliares. Workers entregam mudanças sem commit e parecer independente. Siga o tamanho acordado (GP-01), as rodadas (GP-04) e o merge (GP-13). Não dispense o teste independente exigido. Se auxiliares estiverem desativados (GP-02), não abra workers. Peça autorização para habilitá-los ou deixe a coordenação parada.
- Sem Start, esta skill basta. Sugira uma branch curta e um PR por sprint. Uma tarefa isolada já pode ser a entrega inteira. O executor salva a mudança testada. Outro worker testa, salvo dispensa explícita. O responsável escolhido integra. Sem GitHub, use a branch local.
- Fale no idioma da pessoa. Um PR é a página onde a mudança espera para entrar na versão principal. Merge é juntar as duas.

## Abertura somente leitura

1. Retomada? Leia o índice, decisões e passagem da branch, confira o Git e o PR reais e siga do ponto pendente. Não repita perguntas nem trabalho aprovado. Pedido novo passa pela confirmação abaixo.
2. Antes de dividir, leia as instruções, a memória e o código do projeto. Verifique alterações locais, principal, testes, GitHub, proteções, visibilidade e efeitos de envio conforme [entrega](references/pt-BR/entrega.md). Nada de abrir segredos.
3. Consulte `node <pasta desta skill>/scripts/panel.mjs` e `orca skills get orchestration`. Siga [operação pelo Orca](references/pt-BR/orca.md) para catálogo, fontes oficiais, falhas e alternativa sem Node. Pesquise se faltar catálogo, houver modelo novo ou ausente, pesquisa vencida ou pedido. Não grave ainda.
4. Mostre os provedores ativos, força, modelo e uso indicado, cotas e renovação. Proponha uma configuração ajustável. Com escolhas vigentes, resuma só o que mudou. Se faltar o pedido, pergunte o que a pessoa quer fazer.
5. Se ainda não souber, pergunte **“Você trabalha sozinho neste projeto ou tem mais gente que precisa aprovar?”** Sugira sozinho se fizer sentido. Ofereça entrevista curta ou completa, com sugestão proporcional ao pedido. Num pedido pequeno e claro, proponha pular as perguntas de produto.
6. Siga [conversa e memória](references/pt-BR/projeto.md). Resuma o resultado, a prova, o que fica fora, o destino e os efeitos do envio, além das escolhas pendentes. Em trabalho grande, mostre primeiro o PRD inteiro, em linguagem simples.

**PARE E ESPERE O OK AO COMBINADO.** Responder à entrevista não aprova o resumo. Antes desse ok, nada de arquivos, workers, branch, plano técnico ou código. Vale até para quem escolheu não esperar outros “sins”. Se algo mudar, confirme o novo combinado. Em trabalhos com edição, depois registre o catálogo e grave apenas escolhas aceitas e siga o fluxo escolhido.

## Escolhas do usuário

A coluna da direita é só o ponto de partida que você mostra na abertura. As sugestões só valem quando aceitas e onde o projeto permitir. Ajuste a sugestão ao caso dele: com um provedor só, por exemplo, não sugira conferente de outro.

| Assunto | O que ele decide | Sugestão inicial |
| --- | --- | --- |
| Modelos | quais usar, quem é forte, médio e fraco, e quais só rodam com o sim | a divisão da sua pesquisa; os de `topo` só com o sim |
| Modelo por tarefa | qual força e esforço para cada tipo de trabalho | o mais fraco que dê conta: fraco para tarefa mecânica, médio para o dia a dia, forte para o que é difícil ou arriscado |
| Seleção automática | quais alternativas equivalentes podem ser escolhidas pela folga de cota | manter a escolha combinada até você autorizar alternativas |
| Limites de cota | até quantos por cento usar da janela de 5 horas e da semanal, para todos ou por provedor | 80% das 5 horas e 70% da semana |
| Ao bater no limite ou ficar sem leitura da cota | esperar, passar para outro provedor, seguir assim mesmo ou perguntar | perguntar |
| Aviso de ritmo | ser avisado quando a semana gasta mais rápido que os dias passam | avisar com 15 pontos de diferença |
| Rodadas | quantas versões cabem por entrega, incluindo a primeira | 3 |
| Quando elas acabam | subir de modelo, trocar de worker ou perguntar | perguntar |
| Conferência | quem confere, e se algum tipo de tarefa dispensa | outro provedor autorizado, se houver, para conferir cada entrega |
| Fluxo controlado | registrar cada tentativa e exigir por código teste e parecer da versão em uma sprint local | oferecer quando o roteiro for compatível |
| Momento da conferência | antes de abrir o PR ou no próprio PR, quando houver escolha | no PR |
| Entrega | PR, integração local, direta se permitida, ou parar na branch | um PR por sprint curta, ou branch local sem GitHub |
| Aprovação no GitHub | sozinho ou com quem deve aprovar | sozinho, PR sem aprovação obrigatória se as regras permitirem |
| Merge | quem junta e se espera o sim no chat, separadamente | perguntar antes de juntar após as verificações aplicáveis |
| CI | rodar testes automaticamente a cada PR | oferecer se houver GitHub, sem instalar nem mudar regras por conta própria |
| O que espera o sim | começar, push, deploy, apagar, dependência nova ou nada | a divisão das tarefas, push, deploy e apagar |
| Ao mesmo tempo | quantos workers podem rodar juntos | 3 |
| Cópias de trabalho | quando fechar as worktrees e se as branches ficam | fechar depois do merge e manter as branches |
| Pesquisa dos modelos | de quanto em quanto tempo refazer, mesmo sem modelo novo | a cada 30 dias |
| Troca de sessão | quando passar a coordenação para uma conversa nova | quando a conversa estiver perto de ser resumida |

- **Onde fica:** se faltar `escolhas.md`, crie a partir de `escolhas.modelo.md`. Preserve os arquivos pessoais existentes e altere só itens autorizados. Catálogo, limites e preferências pessoais ficam fora do Git. Registre na memória compartilhada só os combinados do projeto. Não edite a casca.
- **A escolha vence a sugestão.** “Nada” dispensa pausas opcionais depois do ok inicial. Continue respeitando limites do projeto, escopo e autorizações necessárias. Não transforme ausência de resposta em autorização.
- **Item que ele não respondeu** vira pergunta curta quando fizer falta, com a sugestão junto. Até lá, push, deploy e apagar esperam o sim.
- **Ele muda quando quiser, falando.** Atualize só o item autorizado após o ok e confirme em uma linha. Vale também só para um trabalho, se ele disser.
- Não conte a ninguém o que está nesses arquivos: modelos, cotas e escolhas do usuário não vão para README, commit, PR nem relatório que outra pessoa leia, a menos que ele peça.

## Execução

1. Para análise sem edição, siga a divisão e a conferência escolhidas em modo leitura, sem branch, PR ou memória nova. Para alterações, registre o combinado na branch da entrega. Pedido simples vai às tarefas. Em trabalho maior, siga o combinado para conferir o desenho técnico antes de construir, conforme [projeto](references/pt-BR/projeto.md).
2. Mostre uma tabela curta com tarefa, dependências, arquivos, executor, conferente (ou dispensa), modelo e prova. Se a divisão espera o sim, apresente-a antes do primeiro disparo de execução e aguarde. Nunca execute ao mesmo tempo tarefas que mexem nos mesmos arquivos, inclusive memória. Só o coordenador atualiza a memória compartilhada.
3. Se foi escolhido o [fluxo controlado](references/pt-BR/fluxo.md), acompanhe os passos pelo programa até concluir ou informar o bloqueio. Não duplique os disparos nem pule verificações por fora. Nos demais casos, use o [roteiro de coordenação](references/pt-BR/coordenacao.md) para distribuir, retomar e encerrar. Antes de cada disparo ou nova tentativa, siga [cotas e disparo](references/pt-BR/orca.md). O coordenador não implementa nem dá parecer sobre o próprio trabalho.
4. Siga [entrega](references/pt-BR/entrega.md) para reunir as tarefas, testar, abrir PR, corrigir, juntar, parar ou desfazer. **Tarefa concluída não significa entrega aprovada.** Confira o parecer e as versões antes de avançar. Não abra um PR por worker. Informe quem fez, quem conferiu, prova, pendências, decisões e consumo. Uma tarefa só de leitura termina no relato.

## O que toda spec contém

1. O papel, o objetivo, os pré-requisitos aceitos, a base e a versão quando houver, os arquivos que o worker pode editar e o que não pode tocar. Problema fora do escopo vai para o relatório, sem alterar.
2. As regras de estilo e de código do projeto, com caminho absoluto se ele rodar em outro repositório.
3. As escolhas do usuário que valem para aquela tarefa: tentativas, o que espera o sim, commit e push.
4. Na dúvida sobre escopo, arquitetura, dependência, segurança, custo ou apagar algo, o worker pergunta ao orquestrador (`ask`) e encerra o turno; a resposta o acorda. Ele não abre outros workers.
5. A prova de pronto e a entrega por `worker_done`: resultado, prova (teste, comando, arquivo, print) e o que ficou aberto.

## Encerramento

- Só se remove worktree que foi criada para um worker, e só depois do último uso dela: confira se não há mudanças pendentes. A pasta principal do projeto nunca é removida. Respeite a escolha de manter cópias e a de apagar só com autorização.
- Confirme o fim da atividade conforme o roteiro. Quando um worker usa pasta de outro, libere só o worker com `orca orchestration worker-release --dispatch <id>`. Para fechar uma worktree criada para o worker, depois de liberá-lo, rode `orca worktree rm --worktree <seletor>`. `--force` e `--delete-branch` apagam trabalho: siga o que ele escolheu para apagar e para as branches; sem escolha, espere o sim.
- O relato final diz o que ficou pronto, a prova, quem conferiu, o que ficou aberto, o que espera o sim e quanto cada janela subiu.

## Troca de sessão

No ponto que o usuário escolheu, ou quando sua ferramenta avisar que vai resumir a conversa, pare de disparar e deixe os workers em curso. Registre na memória do projeto o escopo, aprovações, branches, provas, bloqueios e próximo passo. Mantenha IDs do Orca e preferências pessoais só num registro privado local. Antes do ok, não grave nem abra sessão. Entregue a passagem na conversa e pare. Após o ok e se a troca foi autorizada, abra a sucessora com `orca agent launch --agent <o seu> --model <o seu> --prompt "<abra esta skill e leia o arquivo tal>"`, sem `--model` se a sua ferramenta o recusa. Ela continua a mesma coordenação, no mesmo modelo; só muda se o usuário pedir. Ela verifica `run-current`, usa `orca orchestration run-use --id <run_id>` se necessário e confirma controle, mensagens e estado de cada tarefa antes de assumir sozinha. Só então pode fechar a aba anterior. Se não der para confirmar, deixe a aba aberta e avise o usuário.
