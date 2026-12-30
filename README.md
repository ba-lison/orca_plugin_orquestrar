<picture>
  <source media="(max-width: 599px) and (prefers-color-scheme: dark)" srcset="assets/readme/capa-celular-escuro.png">
  <source media="(max-width: 599px)" srcset="assets/readme/capa-celular-claro.png">
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/capa-escuro.png">
  <img src="assets/readme/capa-claro.png" alt="Orquestrar · A team of agents in Orca. Two tasks leave one laptop and come together on the reviewer’s screen." width="1280">
</picture>

<h1 align="center">Orquestrar</h1>

<p align="center">Talk to one agent. It coordinates the team in Orca and shows you what worked.</p>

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

Orquestrar is a skill for people who use [Orca](https://orca.dev) to share work across AI agents. The agent you’re already talking to coordinates the team. You describe what you need and see the result in the same chat.

First, the agent reads the project and asks only about decisions that are still open. Each question comes with a suggested answer. For a small change, you confirm a short summary. For larger projects, you approve a plain-language description of what you’ll be able to do (PRD). Another agent reviews the technical plan (SDD).

Once you confirm, the coordinator suggests who should do what. If you enable automatic selection, it compares the models you’ve approved for that task, then explains its choice. You can prioritize the most quota headroom or the soonest quota reset.

Agents can work on different files in parallel. If one task depends on another, the coordinator checks the first result before starting the next task. After an interruption, it checks what already happened before repeating an action.

In the optional [**controlled workflow**](references/workflow.md), the main task stays open during fixes. The tool runs the tests and requires another agent to approve the tested version before the work can move forward. You can ask for the history of each attempt. This mode runs one agent at a time. It requires Node.js 22 or later and a clean local Git worktree registered in Orca.

## Demo and features

### Two tasks, one delivery

Suppose you ask for this.

> I want people who forget their password to be able to sign back in without asking for help.

One agent handles emailing a reset link. Another builds the form for setting a new password. Those are two **tasks**. Together they make up a **sprint**, a short round of work that delivers something you can use.

The team works on a separate *branch*. Once tests pass, the suggested workflow calls for **one pull request (PR) per sprint**. The PR is the GitHub page that shows the changes and the review verdict.

<p align="center">
  <picture>
    <source media="(max-width: 799px) and (prefers-color-scheme: dark)" srcset="assets/readme/sprint-celular-escuro.png">
    <source media="(max-width: 799px)" srcset="assets/readme/sprint-celular-claro.png">
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/sprint-escuro.png">
    <img src="assets/readme/sprint-claro.png" alt="Sprint diagram. Sending the link and resetting the password share one PR. Another agent tests signing in with the new password." width="900">
  </picture>
</p>

### An independent agent reviews the work

An agent that didn’t build the feature tries the full password reset process. It checks whether the changes match your request and whether the tests would catch a mistake. Here’s an illustrative review.

> **Rejected.** The link arrived and I reset my password, but I could use the same link twice. The tests only covered the first use.

The fix and the new test go into the same PR. Another agent checks the updated version. You get the results, outstanding issues, and any decisions that still need your input.

### Who decides when a change goes in

A *merge* brings the change into the main branch.

- **Working solo?** The suggestion is a PR with no required approvals, where repository rules allow it. The account that opened the PR can’t approve it. Another agent posts the review as a comment, so you don’t need to click anything on GitHub.
- **Working with a team?** The merge also waits for your designated reviewer’s approval.
- **Working without GitHub?** A local branch takes the place of the PR. The review stays on your computer.

You decide separately whether to confirm each merge in chat or let it happen automatically once checks pass. Project rules still apply. If the project allows you to skip a review and you do, the report says “not reviewed.”

### Pick up where you left off or undo a change

The `.memory/` folder keeps track of decisions, tasks, and where you stopped. If your project already uses [Start](https://github.com/ba-lison/Start), Orquestrar reuses that memory and follows the project’s delivery rules. It also works on its own.

To roll back, say “undo the last delivery.” The agent explains what will change and what can’t be undone, such as an email that’s already been sent. On GitHub, a new PR reverses the change without erasing history.

## Getting started

1. Open [Orca](https://orca.dev) and connect at least one agent.
2. Send your agent this installation request.

   > Install the Orquestrar skill from https://github.com/ba-lison/orca_plugin_orquestrar

3. Open a chat in your project folder and start with a small request.

   > /orquestrar Change the button label from “Send” to “Send order” and check that the button still works.

4. Check the summary and suggested settings. Tell the agent what to change, or confirm to get started.

To install manually, [download the ZIP](https://github.com/ba-lison/orca_plugin_orquestrar/archive/refs/heads/main.zip), extract it and place the folder containing `SKILL.md` in your agent’s skills directory under the name `orquestrar`.

## Documentation and help

[Skill instructions](SKILL.md) · [Interview and memory](references/project.md) · [Review and delivery](references/delivery.md) · [Using Orca](references/orca.md) · [Sprint coordination](references/coordination.md) · [Controlled workflow](references/workflow.md)

The skill, commands, and messages are in English by default, with [Spanish](SKILL.es.md) and [Portuguese](SKILL.pt-BR.md) versions available. To switch languages, copy `SKILL.es.md` or `SKILL.pt-BR.md` over the installed `SKILL.md`. The scripts read `metadata.language` from the installed skill. `ORQUESTRAR_LANG` overrides that setting. A missing or unrecognized language defaults to English. The agent replies in your language.

Found a bug or have a suggestion? [Open an issue](https://github.com/ba-lison/orca_plugin_orquestrar/issues). Support for OpenCode and Gemini CLI is still experimental.

### Credits and third-party materials

Orca is a separate open source project ([stablyai/orca](https://github.com/stablyai/orca)). Orquestrar is independent and has no affiliation with or endorsement from Orca.

Interview inspired by Matt Pocock’s [Grilling](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling). Project workflow based on [Start](https://github.com/ba-lison/Start).

## Author and license

Built by [Alison Cruz](https://github.com/ba-lison) · **BALISON**.

Distributed under the [MIT license](LICENSE).

---

<p align="center">
  <a href="https://github.com/ba-lison">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/assinatura-escuro.svg">
      <img src="assets/readme/assinatura-claro.svg" alt="Alison · BALISON" width="110">
    </picture>
  </a>
  <br>
  <sub>Technology with a human touch.</sub>
</p>
