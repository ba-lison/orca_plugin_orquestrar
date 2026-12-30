# From Conversation to Sprint

## Ask Only What Changes the Result

Find out the facts by reading the folder, code, and relevant sources. The user decides what they want. Reuse what the memory already answers. In a short interview, settle essential decisions in one round if possible. In a full interview, dig into workflows and exceptions. The length of the conversation and the need for a technical plan are separate choices.

- In each round, number a few independent questions and make a suggestion for each one. A “yes” accepts the suggestions. Example: “1. Who should get the receipt? I suggest sending it only to the person who paid. Does that work?”
- Wait for the answers. Only then ask questions that depend on them. Resolve contradictions before summarizing. If the user does not know or wants to keep it short, mark outstanding proposals as “my suggestion.” Do not assume permissions, costs, or who can access data.
- Cover the problem, who uses it, on what device, the path from start to finish, common errors, priorities, deadlines, costs, what is out of scope, and a concrete example of what done looks like.
- If storing other people's data, first confirm what each person needs to do day to day, who can see and change each piece of data, retention, change logging, and any audit or legal obligations, including privacy laws such as GDPR or LGPD. Suggest collecting only what is necessary. Flag legal questions.

## Confirmation

**Small and low risk.** Show the expected result, a test example, and the limits. Once the user approves the summary, go straight to the tasks. Do not create product documents or a technical plan as a matter of routine.

**Larger work.** Present the full PRD (what to build) before the summary. Leave out programming jargon, technical acronyms, and tool choices. Use these sections with examples of how people will use it:

1. The problem.
2. Who will use it and where.
3. What each person will be able to do.
4. What happens if something goes wrong.
5. Who can see and change the data, if any.
6. How we'll know it's done, with inputs and expected results.
7. What is out of scope for now.
8. What comes first.

End the summary with “Does this look right? Can I start?” Approval of the whole agreement approves the PRD as presented. Silence, urgency, and answers to the questions do not count. If the user changes anything, show the revised version and wait for approval. If they stop before approving, give them a summary in the conversation so they can resume without saving anything.

## After Approval

On the first delivery branch, use the existing memory and its paths. If there is no memory, record only what is needed in `.memory/`. Use `00_INDEX.md` for the objective and next step, `DECISIONS.md` for the agreement, and `HANDOFF.md` for status, branch, PR, versions, rounds, proof, and outstanding items. Identify this skill's own memory as Orquestrar without inventing a Start version. With Start, respect the original format and approved rules. If you lack the information to interpret a version, do not migrate it on your own.

**Only for larger work with a PRD:**

- Save the approved PRD in `prd/` inside the memory. Take any scope change back to the user.
- A worker prepares the SDD in `sdd/` (how to build it). Map each PRD item to requirements, success criteria, error behavior, and behavior to preserve. Describe components, interfaces, data, decisions, and risks. For each criterion, say where and how to prove the result.
- Unless the user explicitly waives review and the project allows it, a different worker in a clean conversation reviews the SDD against the PRD. Reject it only if it contradicts a requirement, lacks verifiable coverage of one, poses a risk to data, or is infeasible. Record the review verdict. Suggestion: one review, one correction, and one final review, separate from the delivery rounds. If it still fails review, stop, explain the blocker, and offer a way forward. With a valid waiver, record “not reviewed” and proceed without marking it approved. With Start, review is mandatory.
- Do not ask for technical approval. Take costs, risks to data, decisions that are hard to undo, and changes to the agreement to the user. Do not hide project requirements.
- Divide the work into short sprints with a demonstrable result. In memory, record `SPRINTS/` and `TASKS/` with the order, dependencies, files, criterion, and proof. No issues or milestones. Do not duplicate a record in two places. Example: “Recover a password” is the sprint. “Send the link” and “Let the user reset the password” are tasks in the same PR. Completing one task does not end the sprint.

**In both cases,** close each delivery with what worked, what is left, and how to continue. When you return, check the actual state before taking action, including whether the PR was just closed or was actually merged. Do not record private team data in shared memory.
