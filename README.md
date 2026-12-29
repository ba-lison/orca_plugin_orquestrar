<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/capa-en-escuro.png">
  <img src="assets/capa-en-claro.png" alt="Orquestrar · Several agents on one project, without stepping on each other" width="1280">
</picture>

<h1 align="center">Orquestrar</h1>

<p align="center">Running several coding agents at once usually ends with you merging their work by hand. With this <a href="https://orca.dev">Orca</a> skill, you describe the job once: one agent splits it, each worker codes in its own copy of the project, and only work that another worker reviewed reaches <code>main</code>.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Requires-Orca-2347B0?style=flat-square" alt="Requires Orca">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-525A68?style=flat-square" alt="MIT license"></a>
</p>

<p align="center">
  <a href="#getting-started">Get started</a> &nbsp; / &nbsp;
  <a href="#demo-and-features">See features</a> &nbsp; / &nbsp;
  <a href="#documentation-and-help">Documentation</a> &nbsp; · &nbsp;
  <a href="README.pt-BR.md">Português</a> &nbsp; · &nbsp;
  <a href="README.es.md">Español</a>
</p>

---

## About the project

Running agents in parallel turns into your job:

- Two agents edit the same file and one undoes the other's work.
- A one-line lookup goes to the most expensive model and eats the week's quota.
- Worktrees stay open after the work is done and keep piling up.
- In the end, you read every terminal, merge everything by hand and run the tests.

Orquestrar is a skill for [Orca](https://orca.dev), the app that runs several coding agents in parallel, each in its own worktree. The agent you talk to becomes the orchestrator, whatever model it runs on: it asks, splits the work, picks a model for each task, demands proof and reports back. It writes no code itself. The workers do that. All you do is talk to it.

What changes:

- **Whoever does the work doesn't review it.** Another worker tries to reject each delivery. Only what passes gets merged.
- **The model fits the task.** The orchestrator sees in Orca which models you have, reads on the official pages what each one is for, and proposes which are strong, medium and light. You don't need to know any model names.
- **Quota has the limit you set.** It tracks each provider's 5-hour and weekly windows, when Orca reports them, and opens no new workers past the limit.
- **The rules are yours.** The skill suggests a starting setup and asks if you want to change anything. Nothing is locked.

## Demo and features

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/diagrama-en-escuro.png">
    <img src="assets/diagrama-en-claro.png" alt="Diagram: main at the top; three workers open copies; workers 1 and 2 merge back after another worker reviews them; worker 3 only reads and closes without merging" width="900">
  </picture>
</p>

<sub>Diagram of the flow. It is not a screenshot of a real run.</sub>

1. **You call the skill.** The orchestrator reads Orca, shows your providers, models and quotas, suggests a starting setup and asks what you want to change and what you want done.
2. **It splits the work.** A short table says who does each task, who reviews it and with which model.
3. **Each worker works in its own copy** and delivers with proof: a test, a file or a screenshot.
4. **Another worker reviews.** What passes is merged the way you chose.
5. **You get the report:** what is done, the proof, what is still open and what needs your approval.

### What you choose

In the first conversation, it shows this suggestion and asks if you want to change anything. You can accept it all, change one item or change everything, and change it again later just by saying so.

| You choose | Starting suggestion |
| --- | --- |
| Model for each task | the lightest one that can do it |
| Quota limit | 80% of the 5 hours and 70% of the week |
| Attempts per worker | 3 |
| When they run out | ask you |
| Who reviews | a worker from another provider, if you have one |
| How it merges | a worker merges after the review |
| What waits for your approval | the split, push, deploy and deleting |
| Workers at the same time | 3 |
| When to close the copies | after the merge, keeping the branches |

Your choices stay on your computer.

## Getting started

1. Install [Orca](https://orca.dev) and sign in to at least one agent tool.
2. Put this folder in your agent's skills folder. For Claude Code:

   ```bash
   git clone https://github.com/ba-lison/orca_plugin_orquestrar ~/.claude/skills/orquestrar
   ```

3. Open a conversation in your project and call the skill:

   ```text
   /orquestrar
   ```

The first time, pick something small so you can see the whole flow. You fill in nothing: the orchestrator builds the catalog from the providers you have in Orca. One is enough. OpenCode and Gemini CLI are still experimental.

## Documentation and help

| Topic | Where to look |
| --- | --- |
| Full rules for the orchestrator and the workers | [SKILL.md](SKILL.md) |
| Orca | [orca.dev](https://orca.dev) |
| Bugs and suggestions | [Issues](https://github.com/ba-lison/orca_plugin_orquestrar/issues) |

### Credits and third-party materials

Orca is a separate open source project ([stablyai/orca](https://github.com/stablyai/orca)). Orquestrar is independent and has no affiliation with or endorsement from Orca.

## Author and license

Built by [Alison Cruz](https://github.com/ba-lison) · **BALISON**.

Distributed under the [MIT license](LICENSE).

---

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/assinatura-escuro.svg">
    <img src="assets/assinatura-claro.svg" alt="Alison · BALISON" width="280">
  </picture>
  <br>
  <sub>Technology with a human touch.</sub>
</p>
