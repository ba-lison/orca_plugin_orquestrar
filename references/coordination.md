# Coordinating a Sprint

Use only the section you need. Run the short commands below with `orca orchestration`. Check the installed version with `orca skills get orchestration --references` and open the relevant guide with `orca skills get orchestration --reference <guide>`. If an operation does not exist, do not pretend it succeeded.

## Reusable Procedure

| Role | Receives | Hands off |
| --- | --- | --- |
| Conversation coordinator | request, rules, and choices | accepted agreement, dependencies, owners, permissions, and evidence for each task |
| Planner, for larger work | accepted PRD | technical design reviewed as described in [project](project.md) |
| Implementer | ready task and files they may edit | change, tests run, results, and outstanding items |
| Integration owner | verified changes | tested combined changes, exact base and version, one PR per short sprint if agreed |
| Independent reviewer, when required | criteria, base, and version, in a clean session | review verdict with evidence and a countercheck |
| Delivery owner | tested version, review verdict or waiver, and authorizations | confirmed destination, integrated result or reason for stopping, and how to undo it |

These are roles, not six separate hires. Follow the project’s assignments and sequence. Skip technical planning for small requests. For analysis, hand off only conclusions and evidence. For a review without a commit, use the delivery guide’s procedure for analysis to identify the exact files and content. When review takes place before the PR, hand off the combined changes to the reviewer before pushing. Follow [delivery](delivery.md) for opening the PR, corrections, and merge.

## Assign and Track Work

1. **Placement** (`placement-and-remote`). Confirm the project environment and current decision before launching. For local work, use `--environment local` in Orca operations. Do not let environment variables select another machine. For an authorized remote destination, follow the `--on` guide from the coordinator’s session. Verify the project, folder, permission to transmit data, tools, models, and quotas at the destination. Do not use local readings to pick a remote agent. Without confirmation, do not send anything. For a terminal the user has already specified, consult `low-level-topology` and confirm identity, folder, and availability.
2. **Dependencies** (`coordinator-loop`). Check `run-current` and the objective. Reuse the correct run or start one with `run-create --environment local --objective "<objective>"`. Keep the ID. Use `task-create --run <run> --spec-file <file> --deps <JSON-list-of-IDs>` for work with dependencies and `task-list --run <run> --ready --brief` when new information arrives. For analysis without files, use `--spec`. Launch with `worker-start --run <run> --task <task>` plus the environment, agent, and worktree. For a standalone task, use `--spec` directly. Do not create the task twice.
3. **When to proceed.** Orca marks a task ready once its technical dependencies have finished. Read each dependency’s result and wait for the required evidence and decisions before starting the next task. If a defect invalidates any part, suspend the affected sequence until the fix has been reviewed. Do not schedule a push or merge solely on the basis of `succeeded`.
4. **Parallel work** (`parallel-start`). Keep specs and receipts separate. Respect the worker cap, including workers that are already active. Use isolated worktrees and distinct files, including tests, generated files, and memory. Check [quotas](orca.md) before each launch. Run workers in series if the next choice depends on how much quota the previous one used. Check every receipt even if another launch fails.
5. **Questions** (`messaging-and-gates`). Wait for the notification. Reply to whoever asked with `reply --id <message>`. Send instructions with `send`. For a pending decision that should stay with the task, use `gate-create --task <id> --question "<decision>"` when available. Record only the owner's actual answer. Do not add pauses as a matter of routine. A status notice does not wake the recipient.

## If Something Fails

Consult `recovery-and-cleanup`. In the private record, link the sprint and task in memory to the run, task, attempt, and request IDs, along with the owner, location, version, evidence, and next step. Preserve the history. Without authorization to write, use only the conversation context. When resuming, check that record against the current state to see what still needs doing, including completed tasks waiting for a review verdict.

- **Lost response or resumed work.** Consult `request-show --request <id>` if you have a receipt, as well as `worker-show --dispatch <id>` and the task. Check the actual Git state, PR, comments, and checks before repeating any action with side effects. If the same operation accepts `--retry-request`, reuse the original request as indicated by the receipt. If you are unsure of the result or who is still writing, do not launch a replacement.
- **Execution failure.** Only after understanding and fixing the cause, confirming that work has stopped, and checking permissions and quota again, use `worker-start --task <id> --retry-of <last-failed-attempt>` with a verified agent, allowed model, environment, and folder. Do not count a failed launch as a new version. After three launch failures in the same chain, or if Orca blocks the operation, stop and report it. Do not open another task to bypass the blocker. Do not retry work the user canceled.
- **Completed work that failed review.** Record the successful run and the failed review separately. Record the reproducible defect and the number of rounds left. If rounds remain, keep the sprint task and the PR if it already exists. With Start, follow its procedure for switching pairs. Without Start, if the original implementer can fix it and the environment and selection are still valid, use `send --to dispatch:<id> --subject "<fix>" --body "<defect and evidence>"` in the original run. Check the new receipt and the context the worker actually received. This can create **another task in Orca**. Link the two records. If that option is unavailable, confirm that nobody has started before opening a linked correction task. Never use `--retry-of` on a successful attempt. Test again and get a new independent review when required.
- **Missing evidence.** Ask for evidence for the same version. Do not spend another round just to complete the report. Repeating the request does not turn a genuine rejection into approval.

## Close Without Losing Work

Consult `worker-teardown`. Distinguish between a delivered result, an idle session, and an exited process. For an authorized cancellation, use `worker-stop` on the correct attempt. For completed work, use `worker-release`. Check every receipt, including those for helpers. Silence, a timeout, `stop_unknown`, `release_pending`, and `release_unknown` do not prove the worker has shut down. Verify the state and report outstanding items. Do not assume it is safe to abandon, reuse, or remove a worktree or kill a process. Apply the cleanup choices only after confirming the worker has exited and the work is preserved.
