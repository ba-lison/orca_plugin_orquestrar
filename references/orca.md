# Operating Through Orca

Script and personal file paths are relative to the skill root. At the start, read the data and wait for approval before writing. Follow the current agreement for decisions the user has already made. The panel accepts personal filenames in all three languages. If more than one catalog or limits file exists under different supported names, the panel stops with an error. Ask the user which one to keep. Never choose silently.

## Where to Look

| Provider | `--agent` | Models | Quota in `orca account list --json`, under `result.rateLimits` |
| --- | --- | --- | --- |
| Claude Code | `claude` | `orca agent models --agent claude` | `claude` has `session` (5 hours) and `weekly` (week). `fableWeekly`, when present, is a separate quota |
| Codex | `codex` | `orca agent models --agent codex` | `codex` has `session` and `weekly`. Some plans do not have a 5-hour window |
| Antigravity | `antigravity` | `orca agent models --agent antigravity` | `antigravity.buckets` has two quotas, one for Gemini and one for Claude and GPT. `session` and `weekly` show only the Gemini quota |
| Gemini CLI | `gemini` | Orca does not select the model and rejects `--model`. The Gemini CLI configuration applies, and it may change on its own. Write `configured` in the catalog without guessing the model | `gemini` |
| OpenCode | whichever of `opencode` or `opencode2` is enabled | `orca agent models --agent <same id>`. If it fails, use `opencode models` | `opencodeGo`, only for the OpenCode Go plan. With an API key, usage is billed as incurred and there is no quota window |
| Other | the listed `id` | `orca agent models --agent <id>` | the key with the same name |

- **Enabled providers.** Use `orca agent installed --json`. A provider installed on the computer and absent from the list is disabled in Orca. Say in one line that it is available and can be enabled in Settings → Agents, and continue with the enabled providers.
- **The panel ended with `ERROR`.** Follow the message and run it again in one minute. If it happens again, quota readings are unavailable. Tell the user and follow their choice for that case.
- **A missing reading is not zero.** A `status` other than `ok` means no reading. A null window with `status: ok` means the plan does not report that window. `NO NEW READING` means the window reset and Orca has not read it again. Rerun the panel in one minute. If there is still no reading, tell the user and follow their choice for that case.
- **Accounts.** The quota belongs to the active account. Switching accounts is the user's decision. Do not record account email addresses in the catalog, specs, or reports.

## Catalog

The skill provides only the blank template, `catalog.template.md`, with no models. After approval, create `catalog.md` from it only if the catalog does not already exist. Update the authorized fields with the models Orca shows on this computer and what your research says about them. Include only providers enabled in Orca, even if there is only one. The catalog is personal and stays out of Git. Do not edit the blank template, copy someone else's catalog, or suggest a provider the user does not use.

The panel compares the catalog with Orca using this format: the provider without backticks, matching `--agent`, and the model in backticks. If the same model is available from two providers, give it a row for each.

### Research

Do this yourself, without a worker, before presenting recommendations to the user. Orca tells you which models are available on this account. The model maker's official page tells you what each is for. Do not classify models from memory or by name. Your training data predates the models.

| Models | Official sources in text form |
| --- | --- |
| Claude | [models](https://platform.claude.com/docs/en/models/overview.md), [how to choose](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model.md) |
| GPT in Codex | [how to choose](https://developers.openai.com/api/docs/guides/model-selection.md), [models in Codex](https://learn.chatgpt.com/docs/models.md), [pricing](https://developers.openai.com/api/docs/pricing.md) |
| Gemini | [how to choose](https://aistudio.google.com/docs/choosing-a-model.md), [models](https://aistudio.google.com/docs/models.md) |
| Antigravity | [models and plans](https://antigravity.google/docs/models.md). For recommended uses, consult the official documentation for Gemini, Claude, or GPT |
| OpenCode | [how it lists models](https://opencode.ai/docs/models.md). For recommended uses, consult the model maker’s website |
| Another model, or a link that moved | search the model maker's own site. Third-party blogs and rankings do not count as sources |

For each model, find what the model maker recommends it for, what the maker says to leave to another model, and the API price. Use the price only to compare models from the same maker. It does not tell you how much of the plan quota the model uses. If the source omits something, write "the source does not say".

### Proposal

1. Propose the latest version of each model line Orca lists. Put older versions, aliases, and special profiles under "Outside the Tiers", in one row per provider, so they do not show up as new again.
2. **Strength** compares models from the same provider, in the order given by the model maker: strong, medium, and weak. Leave a tier blank if there is no model for it. List a model that costs much more than the others separately as `top`, and let the user decide whether and when it runs.
3. **Antigravity has a tier scale per quota.** One is for Gemini, the other for Claude and GPT. The Strength column identifies which one, as in `strong (Gemini)` or `strong (Claude and GPT)`.
4. For a provider where Orca does not choose the model, use one row with strength `single` and model `configured`.
5. The user's tiers override yours. When a new model appears, flag it in one line and propose where it would fit without undoing the user's choice.
6. **The subscription plan matters as much as the model.** A model may be excellent and still use up the weekly quota on a smaller plan. Only actual use will show this, so measure and record it.
7. Record the research date and the source link for each classification.

## Quota

Accepted limits go in `limits.json` as percentages. `default` applies to all providers. Set limits under a provider's ID to override the default for that provider. `pace` is optional. It is the gap, in percentage points, between weekly usage and how much of the week has elapsed that triggers the alert.

```json
{"default": {"5h": 80, "week": 70}, "example-provider": {"week": 65}, "pace": 15}
```

Replace `example-provider` with the actual provider ID and use the limits the user agreed to. Usage includes everything already charged against the window, including the user’s activity outside this workflow and this conversation’s usage.

- **Before each launch.** Run `node <skill-folder>/scripts/panel.mjs --quotas`. If any window shows `LIMIT`, apply the user's choice before launching. Continue with that provider only if the user authorized continuing in this case. For Antigravity, check the quota of the model's group. Workers already running finish unless the user asks them to stop.
- **No agreed limit.** If there is no `limits.json`, the `QUOTAS` heading says the file is missing. If the file exists, the panel shows `NO AGREED LIMIT` for each missing 5-hour or weekly limit for the providers shown. If the user chose to go without a limit, continue without starting the watcher. If the user has not decided, ask.
- **With a worker running and an agreed limit.** Run `node <skill-folder>/scripts/panel.mjs --watch <min> --for <min>` in the background. It checks quotas at the requested interval. It exits with code 3 and `LIMIT REACHED` when a quota newly reaches its limit, or with code 4 and `READING LOST` after two consecutive readings lack valid data for a tracked window. It also exits with code 4 if time runs out and the latest reading failed or a tracked window still lacks valid data. In that case it displays a separate message telling you to check quotas immediately. If the watch period ends while a worker is still running, start another watcher. Stop the watcher when all workers are done. Use the watcher only if your tool notifies you when a background command ends. If it does not, run `--quotas` whenever a worker message arrives, prefer short tasks so that long periods do not pass without a reading, and tell the user.
- **A reading was lost, or the watcher exited with `ERROR`.** Do not launch again with that provider before following the user's choice for this case.
- **`TOO FAST`.** Appears only if the user asked for the pace alert. Tell the user and suggest what to change.
- **Measure usage.** Compare the weekly quota reading before and after the round, and record the work, difference, and models run in the catalog. The difference applies to a single model only when it ran alone. Discard the measurement if the week reset midway or the account changed. If a model uses a lot of quota, tell the user. They decide whether to drop it.
- **`WARNING` about `limits.json`.** If a name is misspelled, confirm before correcting the personal file. If the user disabled the provider, continue without it.

## Optional Automatic Selection

Use only with authorization and among alternatives that are equivalent for the role. Respect restrictions on cost, model, effort, provider, and independence. If someone specified a fixed model, do not replace it. Check `--quotas` as usual. Without Node, read the output of the Orca commands directly and follow the manual choice. Do not use automation if the machine, active account, or mapping between model and group is uncertain.

- On the local machine, without environment redirection, pass a JSON list in order of preference to `node <skill-folder>/scripts/panel.mjs --select` through standard input. Fictional example: `[{"agent":"a","model":"m","effort":"medium"},{"agent":"b","model":"n","group":"exact group"}]`. Use current IDs. Omit effort only when any effort is acceptable or Orca shows it as `not reported`. Specify the exact group when there is a separate quota. If the confirmed plan has only a weekly window and the default also has a 5-hour limit, include `"windows":["week"]` in that option. Declare specific windows only with evidence from the plan, never because a reading is missing. The panel requires an exact match and applies caps to every window Orca reports. If a model uses more than one group or cannot be pinned, leave it out of automation.
- The `selected` field gives the selected option’s 1-based position in the input list. For each option, the panel calculates the headroom in every window and subtracts the optional `reserve` from each, in percentage points. By default, it ranks each option by the headroom in its tightest window. The option with the most headroom there wins. If the user prefers to use the quota that resets first, add `--soonest-reset` to prioritize the earliest reset of the tightest window and then headroom. Ties follow the input list order. This `reserve` value does not set quota aside with the provider. If there is a managed account, `accountBinding` is the local identifier derived from the active account. To pin that account, pass this value in `account` in the authorized alternative. A missing or different identifier rules out that alternative when the account is pinned. Do not disclose the binding. Check the account on the host before using it. The panel cannot see individual balances of inactive accounts or prevent another application from switching accounts. `evaluated` gives the `reason` for excluding an option or reports its `headroom`, `window`, and `resetsAt` timestamp in milliseconds since the Unix epoch. Explain the reason to the user without disclosing personal data.
- An option is excluded if a reading is more than 15 minutes old, an agreed window is missing, the reset is unknown or past, the cap is missing or has been reached, or the model or effort is unavailable. Do not invent a cap for a plan that omits a window. If no option qualifies (exit code 2), an error occurs, or a configuration warning affects selection, do not launch automatically. Follow the agreement for this blocker.
- The panel does not switch accounts, reserve quota, or start workers. Reevaluate for each launch, resumption that involves a new launch, and attempt. Check the effective configuration in the receipt. If the task is already running, do not duplicate it to switch models.

## How to Launch

- **Worktree.** To start a delivery or a parallel task, each implementer works in their own worktree. Never run two workers in the same folder at the same time. Use `orca orchestration worker-start --worktree new-child --name <name> --base-branch <base>`, where `<base>` is the updated delivery base (or the sprint branch for helpers). If the orchestrator is in a different repository, replace `new-child` with `new-top-level --repo id:<id>`. Get the ID from `orca repo list --json`. Do not use `current`, which puts the worker in the orchestrator's folder.
- **Model.** Pass `--model` and `--effort` according to the catalog and choices. For an agent that rejects `--model`, such as Gemini CLI, omit both. For a model whose effort is `not reported`, omit only `--effort`. If effort is incompatible, use an already authorized alternative. At each launch, run `orca orchestration worker-show --dispatch <id> --full --json` and check `result.worker.startOptions.launch.effective` or `result.settings.runtime`, depending on the version. If it is missing, do not assume the model. If the model differs, tell the user and continue only if authorized.
- **OpenCode.** `opencode` accepts `--model` only in an existing worktree. Create it with `orca worktree create --name <name> --base-branch <base>` and pass `--worktree name:<name>`. `opencode2` takes the model as `provider/model`, only in Chat mode. If the launch is rejected, confirm the state before trying again. Omit the model and effort only if the user authorized using the OpenCode configuration.

- To continue in a folder that is already open, use `--worktree path:<absolute path>` after the current occupant leaves. Run independent tests in a clean worktree at the exact commit. For a local merge, use a single owner in the clean destination folder. Do not use a folder with someone else's changes.
- After launching, wait for the Orca notification. Do not mistake a lack of response for a failure. When resuming, consult `worker-show` and the task before relaunching or replacing a worker.
