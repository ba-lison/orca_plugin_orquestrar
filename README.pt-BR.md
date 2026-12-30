<picture>
  <source media="(max-width: 599px) and (prefers-color-scheme: dark)" srcset="assets/readme/capa-celular-pt-escuro.png">
  <source media="(max-width: 599px)" srcset="assets/readme/capa-celular-pt-claro.png">
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/capa-pt-escuro.png">
  <img src="assets/readme/capa-pt-claro.png" alt="Orquestrar · Uma equipe de agentes no Orca. De um computador saem duas tarefas que se encontram na tela de quem faz a conferência." width="1280">
</picture>

<h1 align="center">Orquestrar</h1>

<p align="center">Você conversa com um agente. Ele coordena a equipe no Orca e mostra o que funcionou.</p>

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

O Orquestrar é uma skill para quem usa o [Orca](https://orca.dev) e quer dividir o trabalho entre agentes de IA. O agente com quem você já está conversando coordena a equipe. Você diz o que precisa e confere o resultado na mesma conversa.

Primeiro, ele lê o projeto e pergunta só o que falta decidir. Cada pergunta vem com uma sugestão. Se o pedido for pequeno, basta confirmar um resumo. Se for maior, você aprova uma descrição do que vai conseguir fazer (PRD). Outro agente confere o plano técnico (SDD).

Depois do seu ok, o orquestrador sugere quem faz cada parte. Se você autorizar a escolha automática, ele compara os modelos que você aceitou para aquela tarefa e explica a escolha. Você pode priorizar a maior folga de uso ou a cota que renova primeiro.

Agentes podem trabalhar ao mesmo tempo em arquivos diferentes. Se uma tarefa depende de outra, o orquestrador confere o resultado antes de liberar a próxima. Se a conversa cair, ele verifica o que já aconteceu antes de repetir uma ação.

No [**fluxo controlado**](references/pt-BR/fluxo.md), que é opcional, a tarefa principal fica aberta durante as correções. O programa roda os testes e só libera a entrega com a aprovação de outro agente para a versão testada. Você pode pedir o histórico de cada tentativa. Nesse modo, trabalha um agente por vez. Ele exige Node.js 22 ou mais recente e uma cópia local do Git registrada no Orca e sem mudanças pendentes.

## Demonstração e recursos

### Duas tarefas, uma entrega

Imagine que você peça o seguinte.

> Quero que quem esqueceu a senha consiga voltar a entrar sem pedir ajuda.

Um agente cuida do envio do link por e-mail. Outro cria a tela para trocar a senha. São duas **tarefas**. Juntas, elas formam uma **sprint**, uma entrega curta que você já consegue usar.

A equipe trabalha numa cópia separada, a *branch*. Quando os testes passam, a sugestão é abrir **um PR por sprint**. O PR é a página do GitHub que reúne as mudanças e o parecer de quem testou.

<p align="center">
  <picture>
    <source media="(max-width: 799px) and (prefers-color-scheme: dark)" srcset="assets/readme/sprint-celular-pt-escuro.png">
    <source media="(max-width: 799px)" srcset="assets/readme/sprint-celular-pt-claro.png">
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/sprint-pt-escuro.png">
    <img src="assets/readme/sprint-pt-claro.png" alt="Diagrama de uma sprint. Enviar o link e trocar a senha entram no mesmo PR. Outro agente testa o acesso com a nova senha." width="900">
  </picture>
</p>

### Quem fez o trabalho não confere o próprio resultado

Um agente que não participou da implementação tenta recuperar a senha do começo ao fim. Ele confere se a mudança atende ao pedido e se os testes detectariam um erro. Veja um exemplo ilustrativo de parecer.

> **Reprovado.** O link chegou e consegui trocar a senha, mas o mesmo link funcionou uma segunda vez. Os testes só cobriam o primeiro uso.

A correção e o teste novo entram no mesmo PR. Outro agente repete a conferência. Você recebe o resultado, o que ficou pendente e o que ainda precisa da sua decisão.

### Quem decide quando a mudança entra

O *merge* é o momento em que a mudança entra na versão principal.

- **Se você trabalha sozinho**, a sugestão é um PR sem aprovação obrigatória, se o repositório permitir. A mesma conta que abriu o PR não pode aprová-lo. Outro agente registra o parecer em comentário e você não precisa clicar no GitHub.
- **Em equipe**, a integração também espera a aprovação da pessoa escolhida.
- **Sem GitHub**, uma branch local faz o papel do PR. O parecer fica no computador.

Você escolhe à parte se quer dar o último “sim” na conversa ou se pode juntar automaticamente depois das verificações. As regras do projeto continuam valendo. Se o projeto permitir e você dispensar a conferência, o relato indica “não conferido”.

### Como continuar ou desfazer

A pasta `.memory/` guarda o combinado, as tarefas e onde o trabalho parou. Se o projeto já usa o [Start](https://github.com/ba-lison/Start), o Orquestrar reaproveita essa memória e segue as regras de entrega do projeto. Também funciona sozinho.

Para voltar atrás, diga “desfaz a última entrega”. O agente explica o que vai mudar e o que não dá para desfazer, como um e-mail já enviado. No GitHub, um novo PR reverte a mudança sem apagar o histórico.

## Começar a usar

1. Abra o [Orca](https://orca.dev) e conecte pelo menos um agente.
2. Peça ao agente para instalar a skill com esta mensagem.

   > Instale a skill Orquestrar a partir de https://github.com/ba-lison/orca_plugin_orquestrar em português. Use o conteúdo de SKILL.pt-BR.md como SKILL.md.

3. Na pasta do projeto, abra uma conversa e faça um primeiro pedido pequeno.

   > /orquestrar Troque o texto do botão “Enviar” por “Enviar pedido” e confira se ele continua funcionando.

4. Confira o resumo e a configuração sugerida. Diga o que quer mudar ou confirme para começar.

Se preferir instalar manualmente, [baixe o ZIP](https://github.com/ba-lison/orca_plugin_orquestrar/archive/refs/heads/main.zip), extraia e coloque a pasta que contém `SKILL.md` na pasta de skills do seu agente com o nome `orquestrar`. A skill vem em inglês. Para usar em português, troque o `SKILL.md` por uma cópia do `SKILL.pt-BR.md` com esse mesmo nome.

## Documentação e ajuda

[Instruções da skill](SKILL.pt-BR.md) · [Entrevista e memória](references/pt-BR/projeto.md) · [Revisão e entrega](references/pt-BR/entrega.md) · [Operação no Orca](references/pt-BR/orca.md) · [Coordenação da sprint](references/pt-BR/coordenacao.md) · [Fluxo controlado](references/pt-BR/fluxo.md)

Encontrou um erro ou tem uma sugestão? [Abra uma issue](https://github.com/ba-lison/orca_plugin_orquestrar/issues). O suporte ao OpenCode e ao Gemini CLI ainda é experimental.

### Créditos e materiais de terceiros

O Orca é um projeto de código aberto separado ([stablyai/orca](https://github.com/stablyai/orca)). O Orquestrar é independente e não tem vínculo nem endosso do Orca.

Entrevista inspirada em [Grilling](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling), de Matt Pocock. Fluxo de projeto baseado no [Start](https://github.com/ba-lison/Start).

## Autoria e licença

Desenvolvido por [Alison Cruz](https://github.com/ba-lison) · **BALISON**.

Distribuído sob a [licença MIT](LICENSE).

---

<p align="center">
  <a href="https://github.com/ba-lison">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/assinatura-escuro.svg">
      <img src="assets/readme/assinatura-claro.svg" alt="Alison · BALISON" width="110">
    </picture>
  </a>
  <br>
  <sub>Tecnologia com traço humano.</sub>
</p>
