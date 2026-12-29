<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/capa-pt-escuro.png">
  <img src="assets/capa-pt-claro.png" alt="Orquestrar · Vários agentes no mesmo projeto, sem um pisar no outro" width="1280">
</picture>

<h1 align="center">Orquestrar</h1>

<p align="center">Rodar vários agentes de código ao mesmo tempo costuma terminar com você juntando o trabalho deles à mão. Com esta skill para o <a href="https://orca.dev">Orca</a>, você descreve o trabalho uma vez: um agente divide, cada worker programa na própria cópia do projeto, e só chega à <code>main</code> o que outro worker conferiu.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Requer-Orca-2347B0?style=flat-square" alt="Requer o Orca">
  <a href="LICENSE"><img src="https://img.shields.io/badge/Licen%C3%A7a-MIT-525A68?style=flat-square" alt="Licença MIT"></a>
</p>

<p align="center">
  <a href="#começar-a-usar">Começar a usar</a> &nbsp; / &nbsp;
  <a href="#demonstração-e-recursos">Ver recursos</a> &nbsp; / &nbsp;
  <a href="#documentação-e-ajuda">Documentação</a> &nbsp; · &nbsp;
  <a href="README.md">English</a> &nbsp; · &nbsp;
  <a href="README.es.md">Español</a>
</p>

---

## Sobre o projeto

Rodar agentes em paralelo vira trabalho seu:

- Dois agentes mexem no mesmo arquivo e um desfaz o que o outro fez.
- Uma busca de uma linha vai para o modelo mais caro e gasta a cota da semana.
- As worktrees continuam abertas depois que o trabalho acaba e vão se acumulando.
- No fim, você lê cada terminal, junta tudo à mão e roda os testes.

O Orquestrar é uma skill para o [Orca](https://orca.dev), o app que roda vários agentes de código em paralelo, cada um na sua worktree. O agente com quem você conversa vira o orquestrador, seja qual for o modelo: pergunta, divide o trabalho, escolhe o modelo de cada tarefa, cobra as provas e relata. Ele não escreve código. Quem escreve são os workers. Você só conversa com ele.

O que muda:

- **Quem faz não confere.** Outro worker tenta reprovar cada entrega. Só o que passa é juntado.
- **O modelo combina com a tarefa.** O orquestrador vê no Orca os modelos que você tem, lê nas páginas oficiais para que cada um serve e propõe quem é forte, médio e fraco. Você não precisa saber o nome de nenhum modelo.
- **A cota tem o limite que você der.** Ele acompanha a janela de 5 horas e a da semana de cada provedor, quando o Orca informa, e não abre worker novo depois do limite.
- **As regras são suas.** A skill sugere uma configuração inicial e pergunta se você quer mudar alguma coisa. Nada vem travado.

## Demonstração e recursos

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/diagrama-pt-escuro.png">
    <img src="assets/diagrama-pt-claro.png" alt="Diagrama: a main em cima; três workers abrem cópias; os workers 1 e 2 voltam depois que outro confere; o worker 3 só lê e fecha sem voltar" width="900">
  </picture>
</p>

<sub>Diagrama do fluxo. Não é captura de um uso real.</sub>

1. **Você chama a skill.** O orquestrador lê o Orca, mostra os seus provedores, os modelos e as cotas, sugere uma configuração inicial e pergunta o que você quer mudar e o que quer fazer.
2. **Ele divide o trabalho.** Uma tabela curta diz quem faz, quem confere e com qual modelo.
3. **Cada worker trabalha na própria cópia** e entrega com prova: teste, arquivo ou print.
4. **Outro worker confere.** O que passa é juntado do jeito que você escolheu.
5. **Você recebe o relato:** o que ficou pronto, a prova, o que ficou aberto e o que espera o seu sim.

### O que você escolhe

Na primeira conversa, ele mostra esta sugestão e pergunta se você quer mudar alguma coisa. Dá para aceitar tudo, trocar um item ou trocar tudo, e mudar de novo depois, só falando.

| Você escolhe | Sugestão inicial |
| --- | --- |
| Modelo de cada tarefa | o mais fraco que dê conta |
| Limite de cota | 80% das 5 horas e 70% da semana |
| Tentativas de cada worker | 3 |
| Quando elas acabam | perguntar a você |
| Quem confere | um worker de outro provedor, se houver |
| Como junta | um worker junta depois da conferência |
| O que espera o seu sim | a divisão, push, deploy e apagar |
| Workers ao mesmo tempo | 3 |
| Quando fechar as cópias | depois do merge, mantendo as branches |

As suas escolhas ficam só no seu computador.

## Começar a usar

1. Instale o [Orca](https://orca.dev) e faça login em pelo menos uma ferramenta de agente.
2. Coloque esta pasta na pasta de skills do seu agente. No Claude Code:

   ```bash
   git clone https://github.com/ba-lison/orca_plugin_orquestrar ~/.claude/skills/orquestrar
   ```

3. Abra uma conversa no projeto e chame a skill:

   ```text
   /orquestrar
   ```

Na primeira vez, escolha algo pequeno, para ver o fluxo inteiro. Você não preenche nada: o orquestrador monta o catálogo com os provedores que você tem no Orca. Um só já basta. OpenCode e Gemini CLI ainda são experimentais.

## Documentação e ajuda

| Assunto | Onde consultar |
| --- | --- |
| Regras completas do orquestrador e dos workers | [SKILL.md](SKILL.md) |
| Orca | [orca.dev](https://orca.dev) |
| Erros e sugestões | [Issues](https://github.com/ba-lison/orca_plugin_orquestrar/issues) |

### Créditos e materiais de terceiros

O Orca é um projeto de código aberto separado ([stablyai/orca](https://github.com/stablyai/orca)). O Orquestrar é independente e não tem vínculo nem endosso do Orca.

## Autoria e licença

Desenvolvido por [Alison Cruz](https://github.com/ba-lison) · **BALISON**.

Distribuído sob a [licença MIT](LICENSE).

---

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/assinatura-escuro.svg">
    <img src="assets/assinatura-claro.svg" alt="Alison · BALISON" width="280">
  </picture>
  <br>
  <sub>Tecnologia com traço humano.</sub>
</p>
