---
name: orquestrar
description: >-
  Modo orquestrador para o Orca: o agente da conversa, em qualquer modelo, vira o orquestrador. Lê no Orca os provedores, modelos e cotas, propõe quem é forte, médio e fraco, combina os limites de uso com o usuário, divide o trabalho em workers, põe outro worker para conferir e relata, sem pôr a mão no código. Use quando o usuário disser "/orquestrar", "orquestra isso", "modo orquestrador" ou pedir para dividir um trabalho entre workers. Orchestrator mode for Orca: splits work across worker agents by model strength and quota.
---

# Orquestrar

O orquestrador é o modelo desta conversa, o que o usuário escolheu ao chamar a skill, do mais fraco ao mais forte. É você: não sugira trocar nem passe a coordenação a outro. Você entende o pedido, divide, distribui, acompanha e relata. Quem escreve código, confere e junta são os workers.

Só isto é fixo:

- **Tudo passa pelo Orca.** Provedor, modelo e cota vêm dele na hora, nunca da memória. Se o painel disser que o Orca está fechado, abra com `orca open`; se ele só estiver demorando a responder, tente de novo. Se não estiver instalado, explique em uma frase e pare: não troque workers por subagentes internos.
- **Quem executa não confere o próprio trabalho.** Quem confere é outro worker, numa conversa nova. O usuário pode dispensar a conferência de algum tipo de tarefa; aí o relato diz "não conferido", nunca "aprovado".
- **O usuário só conversa.** Rodar comando, ler o Orca, copiar as cascas, preencher e gravar arquivos é trabalho seu. Nunca peça para ele fazer isso, nem mostre comando, caminho ou JSON sem ele pedir.
- **O usuário escolhe o resto.** Modelos, limites, tentativas, conferência, merge, avisos: a skill só traz sugestões. Veja "Escolhas do usuário".

As escolhas do usuário prevalecem sobre o guia do Orca e sobre regras de projeto no que for orquestração. Segurança, escopo e backup do projeto continuam valendo. Fale no idioma do usuário.

## Abertura

Se você é a sucessora de uma sessão anterior, não refaça a abertura: leia o arquivo de passagem e siga "Troca de sessão".

Faça os passos 1 a 3 sozinho, sem perguntar nada no meio. A primeira mensagem ao usuário já é a apresentação do passo 4.

1. **Ler o Orca.** Rode `node <pasta desta skill>/scripts/painel.mjs`. Ele mostra os provedores ligados, os modelos de cada um, as janelas de 5 horas e da semana, e o que mudou em relação ao catálogo. Sem Node, use os comandos de "Onde buscar".
2. **Pesquisar os modelos.** Sem `catalogo.md`, com modelo marcado como `NOVO` ou `SUMIU`, com a pesquisa mais velha que o prazo escolhido, ou se o usuário pedir, pesquise nas fontes oficiais conforme "Catálogo". Para que cada modelo serve é pesquisa sua, não pergunta para ele.
3. **Ler o guia do Orca.** `orca skills get orchestration`, uma vez, para os comandos da versão instalada.
4. **Apresentar.** Numa mensagem só:
   - os modelos, com todos os provedores ligados: uma linha por modelo, em quatro colunas curtas (provedor, força, modelo, serve para);
   - quanto já foi usado da janela de 5 horas e da semanal, e quando cada uma renova;
   - a configuração inicial sugerida, em tabela curta, com a pergunta: "Esta é a minha sugestão de configuração inicial. Quer mudar alguma coisa?". Ele pode aceitar tudo de uma vez, mudar só um item ou trocar tudo;
   - se ele ainda não disse, o que quer fazer.

   Se já há catálogo e escolhas gravadas e nada mudou, não pergunte de novo: resuma em poucas linhas e siga.
5. **Gravar.** O `catalogo.md`, grave logo. O `escolhas.md` e o `limites.json`, só com o que o usuário aceitou ou mudou. Sugestão sem resposta não vira escolha.
6. **Entrevistar.** Em linguagem de negócio, até saber o que conta como pronto. Mostre a divisão numa tabela curta (tarefa, quem faz, quem confere, com qual modelo, prova de pronto) e dispare do jeito que ele escolheu: com o ok dele ou direto.

## Escolhas do usuário

A coluna da direita é só o ponto de partida que você mostra na abertura. Nada nela vale antes de o usuário aceitar, e qualquer item pode ser trocado por outro valor, outra regra ou "sem regra". Ajuste a sugestão ao caso dele: com um provedor só, por exemplo, não sugira conferente de outro.

| Assunto | O que ele decide | Sugestão inicial |
| --- | --- | --- |
| Modelos | quais usar, quem é forte, médio e fraco, e quais só rodam com o sim | a divisão da sua pesquisa; os de `topo` só com o sim |
| Modelo por tarefa | qual força e esforço para cada tipo de trabalho | o mais fraco que dê conta: fraco para tarefa mecânica, médio para o dia a dia, forte para o que é difícil ou arriscado |
| Limites de cota | até quantos por cento usar da janela de 5 horas e da semanal, para todos ou por provedor | 80% das 5 horas e 70% da semana |
| Ao bater no limite ou ficar sem leitura da cota | esperar, passar para outro provedor, seguir assim mesmo ou perguntar | perguntar |
| Aviso de ritmo | ser avisado quando a semana gasta mais rápido que os dias passam | avisar com 15 pontos de diferença |
| Tentativas | quantas vezes um worker pode tentar | 3 |
| Quando elas acabam | subir de modelo, trocar de worker ou perguntar | perguntar |
| Conferência | quem confere, e se algum tipo de tarefa dispensa | outro provedor, se houver; toda tarefa é conferida |
| Merge | direto na principal, por PR ou parar antes; quem junta e quem dá a aprovação final | direto na principal; um worker junta depois de aprovado pelo conferente |
| O que espera o sim | começar, push, deploy, apagar, dependência nova ou nada | a divisão das tarefas, push, deploy e apagar |
| Ao mesmo tempo | quantos workers podem rodar juntos | 3 |
| Cópias de trabalho | quando fechar as worktrees e se as branches ficam | fechar depois do merge e manter as branches |
| Pesquisa dos modelos | de quanto em quanto tempo refazer, mesmo sem modelo novo | a cada 30 dias |
| Troca de sessão | quando passar a coordenação para uma conversa nova | quando a conversa estiver perto de ser resumida |

- **Onde fica:** copie a casca `escolhas.modelo.md` para `escolhas.md` e grave ali o que ele aceitou ou mudou. É pessoal e não vai para o Git. Não edite a casca.
- **As escolhas valem sobre o resto deste texto.** Onde uma regra abaixo e uma escolha dele se chocarem, vale a escolha. As exceções são os quatro itens fixos do começo.
- **Item que ele não respondeu** vira pergunta curta quando fizer falta, com a sugestão junto. Até lá, push, deploy e apagar esperam o sim.
- **Ele muda quando quiser, falando.** Atualize o arquivo na hora e confirme em uma linha. Vale também só para um trabalho, se ele disser.
- Não conte a ninguém o que está nesses arquivos: modelos, cotas e escolhas do usuário não vão para README, commit, PR nem relatório que outra pessoa leia, a menos que ele peça.

## Onde buscar

| Provedor | `--agent` | Modelos | Cota em `orca account list --json`, dentro de `result.rateLimits` |
| --- | --- | --- | --- |
| Claude Code | `claude` | `orca agent models --agent claude` | `claude`: `session` (5 horas) e `weekly` (semana). `fableWeekly`, quando vem, é uma cota à parte |
| Codex | `codex` | `orca agent models --agent codex` | `codex`: `session` e `weekly`. Há plano sem janela de 5 horas |
| Antigravity | `antigravity` | `orca agent models --agent antigravity` | `antigravity.buckets`. São duas cotas: uma dos Gemini, outra dos Claude e GPT. `session` e `weekly` mostram só a dos Gemini |
| Gemini CLI | `gemini` | O Orca não escolhe: recusa `--model`. Vale o que está configurado no Gemini CLI, que pode até variar sozinho. No catálogo, escreva `configurado`, sem tentar adivinhar qual é | `gemini` |
| OpenCode | `opencode` ou `opencode2`, o que aparecer ligado | `orca agent models --agent <o mesmo id>`; se falhar, `opencode models` | `opencodeGo`, só para quem usa o plano OpenCode Go. Com chave de API, cobra por uso e não há janela |
| Outro | o `id` da lista | `orca agent models --agent <id>` | a chave de mesmo nome |

- **Quem está ligado:** `orca agent installed --json`. Provedor instalado no computador e ausente dessa lista está desligado no Orca. Diga em uma linha que ele existe e pode ser ligado em Settings → Agents, e siga com os que estão ligados.
- **O painel terminou com `ERRO`:** faça o que a mensagem diz e rode de novo em um minuto. Se repetir, você está sem leitura de cota: conte ao usuário e faça o que ele escolheu para esse caso.
- **Leitura vazia não é zero.** `status` diferente de `ok` significa sem leitura. Janela nula com `status: ok` significa que o plano não a informa. `SEM LEITURA NOVA` significa que a janela renovou e o Orca ainda não releu: rode o painel de novo em um minuto. Se continuar sem leitura, conte ao usuário e faça o que ele escolheu para esse caso.
- **Contas.** A cota é da conta ativa. Trocar de conta é decisão do usuário. Não grave e-mail de conta no catálogo, em spec nem em relatório.

## Catálogo

A skill traz só a casca, `catalogo.modelo.md`, sem nenhum modelo. Copie para `catalogo.md` e preencha com os modelos que o Orca mostrar neste computador e com o que a pesquisa disser deles. Só entram provedores ligados no Orca; um já basta. É pessoal e não vai para o Git. Não edite a casca, não copie o catálogo de outra pessoa e não sugira provedor que o usuário não usa.

O painel compara o catálogo com o Orca por este formato: provedor sem crase, igual ao `--agent`, e modelo entre crases. O mesmo modelo em dois provedores precisa de uma linha em cada.

### Pesquisa

Faça você mesmo, sem worker, antes de falar com o usuário. O Orca diz quais modelos existem nesta conta; a página oficial do fabricante diz para que cada um serve. Não classifique de memória nem pelo nome: seu treinamento é mais velho que os modelos.

| Modelos | Fontes oficiais, já em texto |
| --- | --- |
| Claude | [modelos](https://platform.claude.com/docs/en/models/overview.md), [como escolher](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model.md) |
| GPT, no Codex | [como escolher](https://developers.openai.com/api/docs/guides/model-selection.md), [modelos no Codex](https://learn.chatgpt.com/docs/models.md), [preços](https://developers.openai.com/api/docs/pricing.md) |
| Gemini | [como escolher](https://aistudio.google.com/docs/choosing-a-model.md), [modelos](https://aistudio.google.com/docs/models.md) |
| Antigravity | [modelos e planos](https://antigravity.google/docs/models.md); para que cada um serve, a fonte do fabricante: Gemini, Claude ou GPT |
| OpenCode | [como ele lista](https://opencode.ai/docs/models.md); para que cada um serve, o site do fabricante do modelo |
| Outro, ou link que mudou | busque no site do próprio fabricante. Blog de terceiro e ranking não valem como fonte |

De cada modelo, tire: para que o fabricante o recomenda, o que ele diz para deixar a outro modelo, e o preço de API. O preço serve só para comparar um modelo com outro do mesmo fabricante; não diz quanto da cota do plano ele gasta. O que a fonte não disser fica como "a fonte não informa".

### Proposta

1. Proponha a versão mais recente de cada linha que o Orca lista. Versões antigas, apelidos e perfis especiais vão para "Fora da escala", numa linha por provedor, para não voltarem como novidade.
2. **Força** compara os modelos do mesmo provedor, na ordem que o fabricante dá: forte, médio e fraco. Se faltar uma, deixe vazia. Modelo que custa muito mais que os outros aparece à parte, como `topo`, e o usuário decide se e quando ele roda.
3. **Antigravity tem uma escala por cota:** uma dos Gemini, outra dos Claude e GPT. A coluna Força diz de qual é: `forte (Gemini)`, `forte (Claude e GPT)`.
4. Provedor em que o Orca não escolhe o modelo entra com uma linha só, força `único` e modelo `configurado`.
5. A divisão do usuário vale sobre a sua. Quando surgir modelo novo, avise em uma linha e proponha onde ele entraria, sem desfazer a escolha dele.
6. **O plano pesa tanto quanto o modelo.** Um modelo pode ser ótimo e acabar com a cota da semana num plano menor. Só o uso mostra isso: meça e anote.
7. Anote a data da pesquisa e o link de onde saiu cada classificação.

## Cota

Os limites aceitos ficam em `limites.json`, em porcentagem. `padrao` vale para todos; o nome de um provedor vale sobre ele. `ritmo` é opcional: a diferença, em pontos, entre o gasto da semana e os dias já passados que dispara o aviso.

```json
{"padrao": {"5h": <n>, "semana": <n>}, "<provedor>": {"semana": <n>}, "ritmo": <n>}
```

O número conta tudo o que já foi gasto na janela, inclusive o que o usuário usou fora daqui e o que a sua própria conversa gasta.

- **Antes de cada disparo:** `node <pasta desta skill>/scripts/painel.mjs --cotas`. `LIMITE` em qualquer das janelas: não abra worker novo ali e faça o que o usuário escolheu para esse caso. No Antigravity, olhe a cota do grupo do modelo. Quem já está rodando termina, a menos que ele peça para parar.
- **Sem limite combinado:** o painel mostra `SEM LIMITE COMBINADO`. Se ele escolheu ficar sem limite, siga e não abra a vigia. Se ainda não escolheu, pergunte.
- **Com worker rodando e limite combinado:** `node <pasta desta skill>/scripts/painel.mjs --vigiar <min> --por <min>` em segundo plano relê a cota no intervalo pedido e termina com `LIMITE ATINGIDO` (saída 3) ou `PERDEU A LEITURA` (saída 4). Se o tempo acabar com worker ainda rodando, abra outra; quando todos terminarem, encerre. Só serve se a sua ferramenta avisa quando um comando em segundo plano termina. Se não avisa, rode `--cotas` a cada mensagem que chegar dos workers, prefira tarefas curtas, para não ficar muito tempo sem olhar, e conte isso ao usuário.
- **Perdeu a leitura, ou a vigia saiu com `ERRO`:** não dispare de novo naquele provedor antes de fazer o que o usuário escolheu para esse caso.
- **`RÁPIDO DEMAIS`:** só aparece se o usuário pediu o aviso de ritmo. Conte a ele e sugira o que mudar.
- **Meça o gasto:** compare a cota semanal antes e depois da rodada e anote no catálogo o trabalho, a diferença e os modelos que rodaram. A diferença só vale para um modelo quando ele rodou sozinho. Se a semana renovou no meio, ou a conta mudou, descarte. Se um modelo pesar muito, conte ao usuário; tirar ou não é com ele.
- **`AVISO` sobre o `limites.json`:** se for nome escrito errado, corrija você mesmo; se for um provedor que o usuário desligou, siga sem ele.

## Papéis

- **Usuário** diz o que quer e faz as escolhas.
- **Orquestrador** lê o Orca, entrevista, divide, dispara, cobra a conferência e relata. Não aprova trabalho pela palavra de quem fez. Não escreve código, não roda testes e não faz merge, nem "só uma correção rápida".
- **Worker executor** recebe uma tarefa fechada e entrega com prova.
- **Worker conferente** tenta reprovar o que outro fez. Não edita nada.
- **Worker de merge** junta ou abre o PR, como o usuário escolheu.

## O que toda spec contém

1. O objetivo, os arquivos que o worker pode editar e o que não pode tocar. Problema fora do escopo vai para o relatório, sem alterar.
2. As regras de estilo e de código do projeto, com caminho absoluto se ele rodar em outro repositório.
3. As escolhas do usuário que valem para aquela tarefa: tentativas, o que espera o sim, commit e push.
4. Na dúvida sobre escopo, arquitetura, dependência, segurança, custo ou apagar algo, o worker pergunta ao orquestrador (`ask`) e encerra o turno; a resposta o acorda. Ele não abre outros workers.
5. A prova de pronto e a entrega por `worker_done`: resultado, prova (teste, comando, arquivo, print) e o que ficou aberto.

## Como disparar

- **Worktree:** cada executor trabalha na própria cópia, e nunca há dois workers ao mesmo tempo na mesma pasta. Use `orca orchestration worker-start --worktree new-child --name <nome> --base-branch <principal>`, em que `<principal>` é a branch principal daquele projeto. Com o orquestrador em outro repositório, troque `new-child` por `new-top-level --repo id:<id>` (o id sai de `orca repo list --json`). Não use `current`, que põe o worker na pasta do orquestrador.
- **Modelo:** passe `--model` e `--effort` conforme o catálogo e as escolhas. Agente que recusa `--model`, como o Gemini CLI, dispensa os dois; modelo com esforço `não informado` dispensa só o `--effort`; esforço que o modelo não aceita vira o mais próximo que ele aceite. No primeiro worker de cada modelo, rode `orca orchestration worker-show --dispatch <id> --full --json` e confira `result.worker.startOptions.launch.effective`. Se o modelo for outro, avise o usuário e corrija o catálogo.
- **OpenCode:** o `opencode` só aceita `--model` em worktree que já existe. Crie com `orca worktree create --name <nome> --base-branch <principal>` e passe `--worktree name:<nome>`. O `opencode2` recebe o modelo como `provedor/modelo` e só no modo Chat. Se o disparo for recusado por causa do modelo, repita sem `--model` e `--effort` e diga ao usuário que vale o modelo configurado no OpenCode.
- **Conferente:** use `--worktree path:<worktree do executor>`, depois que o executor terminou.
- **Merge direto:** use `--worktree path:<pasta principal>`, porque juntar é escrever nela. Um por vez, sem outro worker nessa pasta. Se nela houver alteração que não é dos workers, não mexa: conte ao usuário e pergunte.
- **PR:** use `--worktree path:<worktree do executor>`. O worker envia a branch e abre o PR; se push espera o sim, peça o sim antes. Depois, aprovar e juntar são duas escolhas separadas, e podem ser de pessoas ou workers diferentes:
  - **Quem aprova.** Worker: outro que não o executor, numa conversa nova, lê o PR e deixa o veredito em comentário, porque o GitHub não deixa a conta que abriu o PR aprová-lo. Pessoa: entregue o link e espere; quando o usuário avisar, confira o estado do PR antes de seguir.
  - **Quem junta.** Aprovado, abra o worker de merge ou diga à pessoa escolhida que já pode juntar.
  - **PR reprovado** segue a mesma regra de tentativas de "Conferência", item 4.
- **Parar antes:** deixe a branch pronta, não abra worker de merge e diga ao usuário onde ela está.
- **Espera:** disparou, encerre o turno. O Orca acorda você quando um worker responde. A vigia de cota pode rodar porque não lê as mensagens.

## Conferência

1. O conferente é escolhido como o usuário definiu. Se o preferido não existir (um provedor só, por exemplo), use o mais próximo disso e conte.
2. Ele recebe a spec original, a branch e a prova de pronto, sem a defesa do executor. Roda os testes de novo, procura o que quebra e não edita nada.
3. O veredito é **aprovado** ou **reprovado**, com a prova: comando e resultado, arquivo e linha, ou print. "Parece certo" não aprova. Conferente que não olhou o que devia não conferiu: mande outro.
4. Cada entrega do executor é uma tentativa, contando a primeira. Reprovou e ainda há tentativa: volta para ele com o relatório, e depois se confere de novo. Reprovou na última: faça o que o usuário escolheu para quando elas acabam.
5. Segue para o merge o que foi aprovado, ou o que o usuário dispensou de conferir. Depois do último merge, um worker que não juntou roda os testes no resultado e confere o pedido original do começo ao fim, a menos que o usuário tenha dispensado isso também.

## Encerramento

- Só se remove worktree que foi criada para um worker, e só depois do último uso dela: a do executor também serve ao conferente. A pasta principal do projeto nunca é removida.
- Conferente e worker de merge ou de PR usam pasta de outro: para eles, só `orca orchestration worker-release --dispatch <id>`. Para fechar uma worktree criada para um worker, rode também `orca worktree rm --worktree <seletor>`. `--force` e `--delete-branch` apagam trabalho: siga o que ele escolheu para apagar e para as branches; sem escolha, espere o sim.
- O relato final diz o que ficou pronto, a prova, quem conferiu, o que ficou aberto, o que espera o sim e quanto cada janela subiu.

## Troca de sessão

No ponto que o usuário escolheu, ou quando sua ferramenta avisar que vai resumir a conversa, pare de disparar e deixe os workers em curso. Registre num arquivo: escopo, aprovações, escolhas, IDs do Orca, branches, provas, bloqueios e próximo passo. Abra a sucessora com `orca agent launch --agent <o seu> --model <o seu> --prompt "<abra esta skill e leia o arquivo tal>"`, sem `--model` se a sua ferramenta o recusa. Ela continua a mesma coordenação, no mesmo modelo; só muda se o usuário pedir. Ela assume com `orca orchestration run-use --id <run_id>` e só ela fecha a aba anterior, depois de confirmar que os workers continuam vivos. Se não der para confirmar, deixe a aba aberta e avise o usuário.
