# Operating Through Orca

Script and personal file paths are relative to the skill root. Read the data at the opening and write only after approval. Follow the current agreement for anything that depends on a choice.

## Where to Look

| Provider | `--agent` | Models | Quota in `orca account list --json`, under `result.rateLimits` |
| --- | --- | --- | --- |
| Claude Code | `claude` | `orca agent models --agent claude` | `claude` has `session` (5 hours) and `weekly` (week). `fableWeekly`, when present, is a separate quota |
| Codex | `codex` | `orca agent models --agent codex` | `codex` has `session` and `weekly`. Some plans do not have a 5-hour window |
| Antigravity | `antigravity` | `orca agent models --agent antigravity` | `antigravity.buckets` has two quotas, one for Gemini and one for Claude and GPT. `session` and `weekly` show only the Gemini quota |
| Gemini CLI | `gemini` | Orca does not select the model and rejects `--model`. The Gemini CLI configuration applies, and it may change on its own. Write `configurado` (configured) in the catalog without guessing the model | `gemini` |
| OpenCode | whichever of `opencode` or `opencode2` is enabled | `orca agent models --agent <same id>`. If it fails, use `opencode models` | `opencodeGo`, only for the OpenCode Go plan. With an API key, usage is billed as incurred and there is no quota window |
| Other | the listed `id` | `orca agent models --agent <id>` | the key with the same name |

- **Who is enabled.** Use `orca agent installed --json`. A provider installed on the computer and absent from the list is disabled in Orca. Say in one line that it is available and can be enabled in Settings → Agents, and continue with the enabled providers.
- **The panel ended with `ERRO` (error).** Follow the message and run it again in one minute. If it happens again, quota readings are unavailable. Tell the user and follow their choice for that case.
- **A missing reading is not zero.** A `status` other than `ok` means no reading. A null window with `status: ok` means the plan does not report that window. `SEM LEITURA NOVA` (no new reading) means the window reset and Orca has not read it again. Rerun the panel in one minute. If there is still no reading, tell the user and follow their choice for that case.
- **Accounts.** The quota belongs to the active account. Switching accounts is the user's decision. Do not record account email addresses in the catalog, specs, or reports.

## Catalog

The skill provides only the blank template, `catalogo.modelo.md`, with no models. After approval, create `catalogo.md` from it only if the catalog does not already exist. Update the authorized fields with the models Orca shows on this computer and what your research says about them. Include only providers enabled in Orca, even if there is only one. The catalog is personal and stays out of Git. Do not edit the blank template, copy someone else's catalog, or suggest a provider the user does not use.

The panel compares the catalog with Orca using this format: the provider without backticks, matching `--agent`, and the model in backticks. If the same model is available from two providers, give it a row for each.

### Research

Do this yourself, without a worker, before talking to the user. Orca tells you which models are available on this account. The provider's official page tells you what each is for. Do not classify models from memory or by name. Your training predates the models.

| Models | Official sources in text form |
| --- | --- |
| Claude | [models](https://platform.claude.com/docs/en/models/overview.md), [how to choose](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model.md) |
| GPT in Codex | [how to choose](https://developers.openai.com/api/docs/guides/model-selection.md), [models in Codex](https://learn.chatgpt.com/docs/models.md), [pricing](https://developers.openai.com/api/docs/pricing.md) |
| Gemini | [how to choose](https://aistudio.google.com/docs/choosing-a-model.md), [models](https://aistudio.google.com/docs/models.md) |
| Antigravity | [models and plans](https://antigravity.google/docs/models.md). For what each model is for, use the model maker's source for Gemini, Claude, or GPT |
| OpenCode | [how it lists models](https://opencode.ai/docs/models.md). For what each model is for, use the model maker's site |
| Another model, or a link that moved | search the model maker's own site. Third-party blogs and rankings do not count as sources |

For each model, find what the model maker recommends it for, what the maker says to leave to another model, and the API price. Use the price only to compare models from the same maker. It does not tell you how much of the plan quota the model uses. If the source omits something, write "the source does not say".

### Proposal

1. Propose the latest version of each model line Orca lists. Put older versions, aliases, and special profiles under "Outside the Tiers", in one row per provider, so they do not show up as new again.
2. **Strength** compares models from the same provider, in the order given by the model maker: strong, medium, and weak. Leave a tier blank if there is no model for it. List a model that costs much more than the others separately as `top`, and let the user decide whether and when it runs.
3. **Antigravity has a tier scale per quota.** One is for Gemini, the other for Claude and GPT. The Strength column identifies which one, as in `strong (Gemini)` or `strong (Claude and GPT)`.
4. For a provider where Orca does not choose the model, use one row with strength `only` and model `configurado`.
5. The user's tiers override yours. When a new model appears, flag it in one line and propose where it would fit without undoing the user's choice.
6. **The plan matters as much as the model.** A model may be excellent and still use up the weekly quota on a smaller plan. Only actual use will show this, so measure and record it.
7. Record the research date and the source link for each classification.

## Quota

Accepted limits go in `limites.json` as percentages. `padrao` (default) applies to everyone. A provider's name overrides it for that provider. `ritmo` (pace) is optional. It is the gap, in percentage points, between weekly usage and how much of the week has elapsed that triggers the alert.

```json
{"padrao": {"5h": <n>, "semana": <n>}, "<provider>": {"semana": <n>}, "ritmo": <n>}
```

The JSON uses `semana` (week) and a provider name in place of `<provider>`. The number counts everything already used in the window, including the user's activity outside this workflow and what your own conversation uses.

- **Before each launch.** Run `node <this skill's folder>/scripts/painel.mjs --cotas`. If any window shows `LIMITE` (limit), apply the user's choice before launching. Continue with that provider only if the user authorized continuing in this case. For Antigravity, check the quota of the model's group. Workers already running finish unless the user asks them to stop.
- **No agreed limit.** The panel shows `SEM LIMITE COMBINADO` (no agreed limit). If the user chose to go without a limit, continue and do not start the watcher. If the user has not decided, ask.
- **With a worker running and an agreed limit.** Run `node <this skill's folder>/scripts/painel.mjs --vigiar <min> --por <min>` in the background. It reads the quota again at the requested interval and ends with `LIMITE ATINGIDO` (limit reached, exit code 3) or `PERDEU A LEITURA` (lost the reading, exit code 4). If time runs out while a worker is still running, start another watcher. Stop the watcher when all workers are done. Use the watcher only if your tool notifies you when a background command ends. If it does not, run `--cotas` whenever a worker message arrives, prefer short tasks so long periods do not pass without a reading, and tell the user.
- **A reading was lost, or the watcher exited with `ERRO`.** Do not launch again with that provider before following the user's choice for this case.
- **`RÁPIDO DEMAIS` (too fast).** Appears only if the user asked for the pace alert. Tell the user and suggest what to change.
- **Measure usage.** Compare the weekly quota reading before and after the round, and record the work, difference, and models run in the catalog. The difference applies to a single model only when it ran alone. Discard the measurement if the week reset midway or the account changed. If a model uses a lot of quota, tell the user. They decide whether to drop it.
- **`AVISO` (warning) about `limites.json`.** If a name is misspelled, confirm before correcting the personal file. If the user disabled the provider, continue without it.

## Optional Automatic Selection

Use only with authorization and among alternatives that are equivalent for the role. Respect restrictions on cost, model, effort, provider, and independence. If someone specified a fixed model, do not substitute it. Check `--cotas` as usual. Without Node, read the output of the Orca commands directly and follow the manual choice. Do not use automation if the machine, active account, or mapping between model and group is uncertain.

- On the local machine, without environment redirection, pass a JSON list in order of preference to `node <this skill's folder>/scripts/painel.mjs --escolher` through standard input. Fictional example: `[{"agente":"a","modelo":"m","esforco":"medium"},{"agente":"b","modelo":"n","grupo":"exact group"}]`. The keys are `agente` (agent), `modelo` (model), `esforco` (effort), and `grupo` (group). Use current IDs. Omit effort only when it is unrestricted or unspecified. Specify the exact group when there is a separate quota. If the confirmed plan has only a weekly window and the default also has a 5-hour limit, include `"janelas":["semana"]` in that option (`janelas` means windows). Declare specific windows only with evidence from the plan, never because a reading is missing. The panel requires an exact match and applies caps to every window supplied. If a model uses more than one group or cannot be pinned, leave it out of automation.
- The `escolha` (choice) output is the position in the list, starting at 1. For each option, the panel computes the smallest headroom between usage and cap, in percentage points. Subtract the optional `reserva` (reserve margin) from each window's headroom in points. The highest remaining headroom wins. If the user prefers to use the quota that resets first, add `--renovacao` to prioritize the earliest reset of the tightest window and then headroom. Break ties by list order. The margin does not reserve quota with the provider. If there is a managed account, `vinculo` (account binding) is the local identifier derived from the active account. To pin that account, pass this value in `conta` (account) in the authorized alternative. A missing or different identifier rules out that alternative when the account is pinned. Do not disclose the binding. Check the account on the host before using it. The panel cannot see individual balances of inactive accounts or prevent another application from switching accounts. `avaliadas` (evaluated options) reports why an option was excluded or gives the headroom, window, and reset time in milliseconds since the Unix epoch. Explain the reason to the user without disclosing personal data.
- An option is excluded if a reading is more than 15 minutes old, an agreed window is missing, the reset is unknown or past, the cap is missing or has been reached, or the model or effort is unavailable. Do not invent a cap for a plan that omits a window. If there is no option (exit code 2), or if an error or configuration warning affects selection, do not launch automatically. Follow the agreement for this blocker.
- The panel does not switch accounts, reserve quota, or start workers. Reevaluate for each launch, resumption that involves a new launch, and attempt. Check the effective configuration in the receipt. If the task is already running, do not duplicate it to switch models.

## How to Launch

- **Worktree.** To start a delivery or a parallel task, each implementer works in their own worktree. Never run two workers in the same folder at the same time. Use `orca orchestration worker-start --worktree new-child --name <name> --base-branch <base>`, where `<base>` is the updated delivery base (or the sprint branch for helpers). If the orchestrator is in a different repository, replace `new-child` with `new-top-level --repo id:<id>`. Get the ID from `orca repo list --json`. Do not use `current`, which puts the worker in the orchestrator's folder.
- **Model.** Pass `--model` and `--effort` according to the catalog and choices. For an agent that rejects `--model`, such as Gemini CLI, omit both. For a model whose effort is `não informado` (not reported), omit only `--effort`. If effort is incompatible, use an already authorized alternative. At each launch, run `orca orchestration worker-show --dispatch <id> --full --json` and check `result.worker.startOptions.launch.effective` or `result.settings.runtime`, depending on the version. If it is missing, do not assume the model. If the model differs, tell the user and continue only if authorized.
- **OpenCode.** `opencode` accepts `--model` only in an existing worktree. Create it with `orca worktree create --name <name> --base-branch <base>` and pass `--worktree name:<name>`. `opencode2` takes the model as `provider/model`, only in Chat mode. If the launch is rejected, confirm the state before trying again. Omit the model and effort only if the user authorized using the OpenCode configuration.

- To continue in a folder that is already open, use `--worktree path:<absolute path>` after the current occupant leaves. Run independent tests in a clean worktree at the exact commit. For a local merge, use a single owner in the clean destination folder. Do not use a folder with someone else's changes.
- After launching, wait for the Orca notification. Do not mistake a lack of response for a failure. When resuming, consult `worker-show` and the task before relaunching or replacing a worker.
