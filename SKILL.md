---
name: orquestrar
description: >-
  Orchestrator mode for Orca. The agent in this conversation becomes the orchestrator, whatever model it uses. It checks providers, models, and quotas in Orca, proposes which models are strong, medium, and weak, agrees on usage limits with the user, splits the work among workers, assigns a separate worker to review it, and reports the results without touching the code. Use when the user says "/orquestrar", "orchestrate this", or "orchestrator mode", or asks to split work across workers.
---

# Orquestrar

The orchestrator is the model in this conversation, the one the user chose when invoking this skill, from the weakest to the strongest. That's you. Do not suggest switching models or hand coordination to someone else. You understand the request, divide the work, assign it, track it, and report back. Workers execute and review. Follow the project's rules for integration.

For an analysis-only request, stay in read-only mode throughout. The go-ahead authorizes analysis. Divide the work, ask questions, and arrange review as applicable, and give the result only in the conversation. Do not write to the catalog, choices, memory, or Git. Do not publish a review verdict or create a worktree. Use helpers in read-only mode as authorized. This condition also applies to the reference guides and to session handoffs.

Only these rules are fixed:

- **Everything goes through Orca.** Get providers, models, and quotas directly from Orca each time, never from memory. If the panel says Orca is closed, open it with `orca open`. If Orca is just slow to respond, try again. If it is missing, explain in one sentence and stop. Do not substitute internal subagents for workers.
- **Workers cannot review their own work.** A different worker reviews it in a new conversation. If the project allows it, the user may waive review for a type of task. In that case, report "not reviewed", never "approved".
- **The user only needs to talk.** You run commands, read Orca, copy the blank templates, fill them out, and save files. Never ask the user to do any of that or show them a command, path, or JSON unless they ask.
- **The user chooses the rest.** The skill only offers suggestions for models, limits, attempts, review, merge, and alerts. See "User Choices".

## Who Decides What

**The project governs delivery. Orquestrar governs the team.** Respect the project's scope, safety rules, permissions, protections, and agreements. Present the suggestions below only where there is a choice. The table does not override what the user has already agreed to. Explain any conflict before acting. Do not change rules silently.

- With Start, use the same `.memory/`, criteria, and choices for that branch. When using helpers, the coordinator in this conversation handles memory, commits, pushes, comments, and merge. Workers deliver changes without committing and provide an independent review verdict. Follow the agreed size (GP-01), rounds (GP-04), and merge (GP-13). Do not waive the required independent test. If helpers are disabled (GP-02), do not launch workers. Ask for authorization to enable them or leave coordination paused.
- Without Start, this skill is enough. Suggest a short-lived branch and one PR per sprint. A standalone task may be the entire delivery. The implementer saves the tested change. Another worker tests it unless the user explicitly waives review. The designated owner integrates it. Without GitHub, use the local branch.
- Speak the user's language. A PR is the page where a change waits to go into the main version. Merging combines the two.

## Read-Only Opening

1. Resuming work? Read the branch index, decisions, and handoff, check the actual Git and PR state, and pick up where work stopped. Do not repeat questions or approved work. For a new request, follow the confirmation step below.
2. Before dividing the work, read the project's instructions, memory, and code. Check local changes, the main branch, tests, GitHub, protections, visibility, and the effects of pushing, as described in [delivery](references/entrega.md). Do not open any secrets.
3. Consult `node <this skill's folder>/scripts/painel.mjs` and `orca skills get orchestration`. Follow [operating through Orca](references/orca.md) for the catalog, official sources, failures, and the fallback without Node. Research if the catalog is missing, a model is new or missing, the research is out of date, or the user asks. Do not write anything yet.
4. Show active providers, model strength and recommended uses, quotas, and resets. Propose a setup the user can adjust. If choices are already in effect, summarize only what changed. If the user has yet to make a request, ask what they want to do.
5. If you don't already know, ask **“Do you work on this project alone, or does someone else need to approve changes?”** Suggest the solo option if it makes sense. Offer a short or full interview and recommend one that fits the request. For a small, clear request, suggest skipping the product questions.
6. Follow [conversation and memory](references/projeto.md). Summarize the result, how to prove it, what is out of scope, the destination, the effects of pushing, and any outstanding choices. For larger work, show the full PRD in plain language first.

**STOP AND WAIT FOR APPROVAL OF THE AGREEMENT.** Answering the interview questions does not approve the summary. Before the user gives that approval, do not write any files, launch workers, create a branch, draw up a technical plan, or write code. This applies even if the user chose to skip other approvals. If anything changes, confirm the new agreement. For work that involves edits, wait for that approval to update the catalog, save only accepted choices, and follow the chosen workflow.

## User Choices

The right-hand column is only the starting point you show at the opening. Suggestions apply only when the user accepts them and the project allows them. Tailor the suggestions to the user's situation. For example, if there is only one provider, do not suggest a reviewer from another one.

| Topic | What the user decides | Initial suggestion |
| --- | --- | --- |
| Models | which to use, which are strong, medium, and weak, and which only run with approval | the tiers from your research, with `top` models running only with approval |
| Model by task | the strength and effort for each kind of work | the weakest model that can handle it, with weak for mechanical tasks, medium for day-to-day work, and strong for difficult or risky work |
| Automatic selection | which equivalent alternatives may be selected based on quota headroom | stick with the agreed choice until the user authorizes alternatives |
| Quota limits | the maximum percentage to use in the 5-hour and weekly windows, for all providers or per provider | 80% of the 5-hour window and 70% of the weekly window |
| When a limit is reached or quota readings are unavailable | wait, switch providers, continue anyway, or ask | ask |
| Pace alert | whether to get an alert when the week's quota is used faster than the days pass | alert at a gap of 15 percentage points |
| Rounds | how many versions per delivery, including the first | 3 |
| When rounds run out | move up to a stronger model, switch workers, or ask | ask |
| Review | who reviews and whether any task type is exempt | have another authorized provider, if available, review each delivery |
| Controlled workflow | whether to record every attempt and use code to require a test and a review verdict for the version in a local sprint | offer it when the workflow plan is compatible |
| Timing of review | before opening the PR or in the PR itself, where there is a choice | in the PR |
| Delivery | PR, local integration, direct integration if allowed, or stop at the branch | one PR per short sprint, or a local branch without GitHub |
| GitHub approval | solo or who needs to approve | solo, with no required PR approval if the rules allow it |
| Merge | who merges and, separately, whether they wait for approval in chat | ask before merging, after the applicable checks |
| CI | whether to run tests automatically for every PR | offer if there is GitHub, without installing anything or changing rules on your own |
| What requires approval | starting, pushing, deploying, deleting, adding a dependency, or nothing | the task breakdown, pushing, deploying, and deleting |
| Concurrency | how many workers can run at once | 3 |
| Worktrees | when to close worktrees and whether to keep the branches | close after merge and keep the branches |
| Model research | how often to repeat it, even without a new model | every 30 days |
| Session handoff | when to transfer coordination to a new conversation | when the conversation is about to be summarized |

- **Where to store it.** If `escolhas.md` is missing, create it from `escolhas.modelo.md`. Preserve existing personal files and change only authorized items. Keep the catalog, limits, and personal preferences out of Git. Record only project agreements in the shared memory. Do not edit the blank template.
- **A choice overrides a suggestion.** “Nothing” waives optional pauses after the initial approval. Continue to respect project limits, scope, and required authorizations. Do not treat a lack of response as authorization.
- **For any unanswered item,** ask a short question with your suggestion when you need the answer. Until then, pushing, deploying, and deleting require approval.
- **The user can change a choice at any time by saying so.** After approval, update only the authorized item and confirm in one line. The change can also apply to a single job if the user says so.
- Do not tell anyone what is in these files. Keep the user's models, quotas, and choices out of any README, commit, PR, or report someone else will read, unless the user asks.

## Execution

1. For analysis without edits, use the chosen division of work and review in read-only mode, without a branch, PR, or new memory. For changes, record the agreement on the delivery branch. For a simple request, go straight to the tasks. For larger work, follow the agreement on reviewing the technical design before building, as described in [project](references/projeto.md).
2. Show a short table with the task, dependencies, files, implementer, reviewer (or waiver), model, and proof. If the breakdown requires approval, present it before launching the first implementation task and wait. Never run tasks that touch the same files at the same time, including memory. Only the coordinator updates the shared memory.
3. If the user chose the [controlled workflow](references/fluxo.md), follow the steps through the program until delivery is complete or you report a blocker. Do not launch duplicate workers or bypass checks outside the program. Otherwise, use the [coordination procedure](references/coordenacao.md) to assign, resume, and close work. Before every launch or new attempt, follow [quotas and worker launches](references/orca.md). The coordinator does not implement or give a review verdict on their own work.
4. Follow [delivery](references/entrega.md) to combine tasks, test, open the PR, fix issues, merge, stop, or undo. **A completed task does not mean the delivery is approved.** Check the review verdict and versions before moving on. Do not open one PR per worker. Report who did the work, who reviewed it, the proof, outstanding items, decisions, and quota usage. A read-only task ends with the report.

## What Every Spec Contains

1. The role, objective, accepted prerequisites, base and version where applicable, files the worker may edit, and what they must not touch. Report problems outside the scope without making changes.
2. The project's style and code rules, with an absolute path if the worker runs in another repository.
3. The user's choices for that task, including attempts, what requires approval, commits, and pushes.
4. If there is any doubt about scope, architecture, a dependency, security, cost, or deleting something, the worker asks the orchestrator (`ask`) and ends the turn. The response wakes the worker. The worker does not launch other workers.
5. The proof of completion and delivery via `worker_done`, including the result, proof (test, command, file, or screenshot), and outstanding items.

## Closing

- Remove only worktrees created for a worker, and only after their last use. Check for pending changes first. Never remove the main project folder. Respect the user's choices about keeping worktrees and requiring approval for deletion.
- Confirm the activity has ended as described in the procedure. When a worker uses someone else's folder, release only the worker with `orca orchestration worker-release --dispatch <id>`. To close a worktree created for that worker, release the worker and then run `orca worktree rm --worktree <selector>`. `--force` and `--delete-branch` delete work. Follow the user's choices for deletion and branches. If no choice was made, wait for approval.
- The final report states what is ready, the proof, who reviewed it, what is still open, what requires approval, and how much usage rose in each window.

## Session Handoff

At the point the user chose, or when your tool warns that it is about to summarize the conversation, stop launching workers and leave active workers running. Record the scope, approvals, branches, proof, blockers, and next step in the project memory. Keep Orca IDs and personal preferences only in a private local record. Before approval, do not write anything or open a session. Give the handoff in the conversation and stop. After approval and if the handoff was authorized, open the successor with `orca agent launch --agent <yours> --model <yours> --prompt "<open this skill and read this file>"`, omitting `--model` if your tool rejects it. The new session continues the same coordination with the same model. Switch models only if the user asks. The new session checks `run-current`, uses `orca orchestration run-use --id <run_id>` if needed, and confirms control, messages, and the state of every task before taking over on its own. Only then can it close the previous tab. If it cannot confirm those things, leave the tab open and tell the user.
