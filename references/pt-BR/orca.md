# Operação pelo Orca

Caminhos de scripts e arquivos pessoais partem da raiz da skill. Consulte os dados na abertura e grave só depois do ok. O que depende de uma escolha segue o combinado vigente. O painel aceita o nome dos arquivos pessoais nos três idiomas. Se achar mais de um catálogo ou mais de um arquivo de limites com nomes diferentes, ele para com erro. Pergunte ao usuário qual manter. Nunca escolha em silêncio.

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

A skill traz só a casca, `catalogo.modelo.md`, sem nenhum modelo. Depois do ok, crie `catalogo.md` a partir dela apenas se ele ainda não existir. Atualize os campos autorizados com os modelos que o Orca mostrar neste computador e com o que a pesquisa disser deles. Só entram provedores ligados no Orca; um já basta. É pessoal e não vai para o Git. Não edite a casca, não copie o catálogo de outra pessoa e não sugira provedor que o usuário não usa.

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

- **Antes de cada disparo:** `node <pasta desta skill>/scripts/panel.mjs --cotas`. `LIMITE` em qualquer das janelas: aplique a escolha antes de disparar. Só prossiga nesse provedor se o usuário autorizou continuar nesse caso. No Antigravity, olhe a cota do grupo do modelo. Quem já está rodando termina, a menos que ele peça para parar.
- **Sem limite combinado:** sem `limites.json`, o painel mostra `COTAS (sem limites.json: combine os limites com o usuário)`. Com o arquivo presente, ele mostra `SEM LIMITE COMBINADO` para as janelas sem teto. Se ele escolheu ficar sem limite, siga e não abra a vigia. Se ainda não escolheu, pergunte.
- **Com worker rodando e limite combinado:** `node <pasta desta skill>/scripts/panel.mjs --vigiar <min> --por <min>` em segundo plano relê a cota no intervalo pedido e termina com `LIMITE ATINGIDO` (saída 3) ou `PERDEU A LEITURA` (saída 4). Se o prazo acabar e a última leitura tiver falhado, a vigia também sai com código 4 e imprime `Fim da vigia, mas a última leitura falhou: confira as cotas agora.` Se o tempo acabar com worker ainda rodando, abra outra; quando todos terminarem, encerre. Só serve se a sua ferramenta avisa quando um comando em segundo plano termina. Se não avisa, rode `--cotas` a cada mensagem que chegar dos workers, prefira tarefas curtas, para não ficar muito tempo sem olhar, e conte isso ao usuário.
- **Perdeu a leitura, ou a vigia saiu com `ERRO`:** não dispare de novo naquele provedor antes de fazer o que o usuário escolheu para esse caso.
- **`RÁPIDO DEMAIS`:** só aparece se o usuário pediu o aviso de ritmo. Conte a ele e sugira o que mudar.
- **Meça o gasto:** compare a cota semanal antes e depois da rodada e anote no catálogo o trabalho, a diferença e os modelos que rodaram. A diferença só vale para um modelo quando ele rodou sozinho. Se a semana renovou no meio, ou a conta mudou, descarte. Se um modelo pesar muito, conte ao usuário; tirar ou não é com ele.
- **`AVISO` sobre o `limites.json`:** se for nome escrito errado, confirme antes de corrigir o arquivo pessoal; se for um provedor que o usuário desligou, siga sem ele.

## Seleção automática opcional

Use apenas com autorização e entre alternativas equivalentes para o papel. Respeite restrições de custo, modelo, esforço, provedor e independência. Se alguém fixou um modelo, não o substitua. Confira `--cotas` como de costume. Sem Node, leia os comandos do Orca diretamente e siga a escolha manual. Não use a automação se a máquina, a conta ativa ou a correspondência de modelo e grupo forem incertas.

- Na máquina local, sem redirecionamento de ambiente, envie a `node <pasta desta skill>/scripts/panel.mjs --escolher` pela entrada padrão uma lista JSON ordenada por preferência. Exemplo fictício: `[{"agente":"a","modelo":"m","esforco":"medio"},{"agente":"b","modelo":"n","grupo":"grupo exato"}]`. Use IDs atuais. Omita esforço só quando livre ou não informado. Indique o grupo exato quando houver cota separada. Se o plano confirmado tiver só uma janela semanal e o padrão também tiver limite de 5 horas, inclua `"janelas":["semana"]` nessa opção. Só declare janelas específicas com evidência do plano, nunca por uma leitura faltante. O painel exige a correspondência exata e aplica os tetos a todas as janelas recebidas. Se o modelo consumir mais de um grupo ou não puder ser fixado, retire-o da automação.
- A saída `escolha` é a posição a partir de 1. Para cada opção, o painel calcula a menor folga entre uso e teto em pontos percentuais. Desconte a margem opcional `reserva` em pontos de cada janela. Ganha a maior folga restante. Se a pessoa preferir usar a cota que vencerá antes, acrescente `--renovacao` para priorizar a renovação mais próxima da janela mais apertada e depois a folga. Empate segue a ordem da lista. A margem não é uma reserva no provedor. Se houver conta gerenciada, `vinculo` é o identificador local derivado da conta ativa. Para fixá-la passe esse valor em `conta` na alternativa autorizada. Identificador ausente ou diferente elimina essa alternativa quando a conta foi fixada. Não divulgue o vínculo. Confira a conta no host antes de usá-la. O painel não vê o saldo individual de contas inativas nem impede que outro aplicativo troque a conta. `avaliadas` traz o motivo da exclusão ou a folga, janela e renovação em milissegundos desde a época Unix. Explique ao usuário o motivo sem divulgar dados pessoais.
- Leitura com mais de 15 minutos, janela combinada ausente, renovação desconhecida ou vencida, teto ausente ou atingido e modelo ou esforço indisponível excluem a opção. Não invente teto para um plano que omite uma janela. Sem opção (saída 2), erro ou aviso de configuração que afete a escolha, não dispare automaticamente. Siga o combinado para o impedimento.
- O painel não troca contas, reserva saldo nem inicia workers. Reavalie em cada início, retomada com novo disparo e tentativa. Confira a configuração efetiva no recibo. Se a tarefa já estiver rodando, não a duplique para trocar de modelo.

## Como disparar

- **Worktree:** para iniciar uma entrega ou tarefa paralela, cada executor trabalha na própria cópia, e nunca há dois workers ao mesmo tempo na mesma pasta. Use `orca orchestration worker-start --worktree new-child --name <nome> --base-branch <base>`, em que `<base>` é a base atualizada da entrega (ou a branch da sprint para auxiliares). Com o orquestrador em outro repositório, troque `new-child` por `new-top-level --repo id:<id>` (o id sai de `orca repo list --json`). Não use `current`, que põe o worker na pasta do orquestrador.
- **Modelo:** passe `--model` e `--effort` conforme o catálogo e as escolhas. Agente que recusa `--model`, como o Gemini CLI, dispensa os dois; modelo com esforço `não informado` dispensa só o `--effort`; esforço incompatível exige alternativa já autorizada. Em cada início, rode `orca orchestration worker-show --dispatch <id> --full --json` e confira `result.worker.startOptions.launch.effective` ou `result.settings.runtime` conforme a versão. Se não constar, não presuma o modelo. Se o modelo for outro, avise e só continue se autorizado.
- **OpenCode:** o `opencode` só aceita `--model` em worktree que já existe. Crie com `orca worktree create --name <nome> --base-branch <base>` e passe `--worktree name:<nome>`. O `opencode2` recebe o modelo como `provedor/modelo` e só no modo Chat. Se o disparo for recusado, confirme o estado antes de tentar de novo. Só omita modelo e esforço se o usuário autorizou usar a configuração do OpenCode.

- Para continuar em pasta já aberta, use `--worktree path:<caminho absoluto>` depois que o ocupante sair. Teste independente em cópia limpa do commit exato. No merge local, um único responsável na pasta de destino limpa. Não use uma pasta com mudanças alheias.
- Disparou, aguarde a notificação do Orca. Não confunda ausência de resposta com falha. Ao retomar, consulte `worker-show` e a tarefa antes de repetir ou substituir um worker.
