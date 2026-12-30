# From Conversation to Sprint

## Ask Only What Changes the Result

Read the project files, code, and relevant sources to establish the facts. The user decides what they want. Use the answers already recorded in project memory. In a short interview, settle essential decisions in one round if possible. In a full interview, explore workflows and exceptions in more detail. The length of the conversation and the need for a technical plan are separate choices.

- In each round, number a few independent questions and make a suggestion for each one. A “yes” accepts the suggestions. Example: “1. Who should get the receipt? I suggest sending it only to the person who paid. Does that work?”
- Wait for the answers. Only then ask questions that depend on them. Resolve contradictions before summarizing. If the user does not know or wants to keep it short, mark outstanding proposals as “my suggestion.” Do not assume permissions, costs, or who can access data.
- Cover the problem, who uses the product and on what device, the end-to-end workflow, common errors, priorities, deadlines, costs, what is out of scope, and a concrete example of the expected result.
- If the product will store other people’s data, first confirm what each person needs to do day to day, who can view and edit each piece of data, how long it is kept, how changes are logged, and any obligations such as the LGPD, Brazil’s General Data Protection Law, or audit requirements. Suggest collecting only what is necessary. Flag legal questions.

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

End the summary with “Does this look right? Can I start?” Approval of the whole agreement approves the PRD as presented. Silence, urgency, and answers to the questions do not count. If the user changes anything, show the revised version and wait for approval. If they stop before approving, give them a summary in the conversation so they can resume later. Do not write any files.

## After Approval

On the first delivery branch, use the existing memory and its paths. If there is no memory, record only what is needed in `.memory/`. Use `00_INDEX.md` for the objective and next step, `DECISIONS.md` for the agreement, and `HANDOFF.md` for status, branch, PR, versions, rounds, evidence, and outstanding items. Identify this skill's own memory as Orquestrar without inventing a Start version. With Start, respect the original format and approved rules. If you lack the information to interpret a version, do not migrate it on your own.

**Only for larger work with a PRD:**

- Save the approved PRD in `prd/` inside the memory. Take any scope change back to the user.
- A worker prepares the SDD in `sdd/` (how to build it). Map each PRD item to its requirements and to criteria for success, errors, and behavior to preserve. Describe components, interfaces, data, decisions, and risks. For each criterion, say where and how to verify the result.
- Unless the user explicitly waives review and the project allows it, a different worker in a clean conversation reviews the SDD against the PRD. Reject the SDD only if it contradicts a requirement, leaves a requirement without a way to verify it, puts data at risk, or cannot be implemented. Record the review verdict. Suggest one review, one correction, and one final review outside the delivery rounds. If it still fails review, stop, explain the blocker, and offer a way forward. With a valid waiver, record “not reviewed” and proceed without marking it approved. With Start, review is mandatory.
- Do not ask for technical approval. Bring costs, risks to data, decisions that are hard to undo, and changes to the agreement to the user. Do not hide project requirements.
- Divide the work into short sprints with a demonstrable result. In memory, record `SPRINTS/` and `TASKS/` with the order, dependencies, files, criterion, and evidence. No issues or milestones. Do not duplicate a record in two places. Example: “Recover a password” is the sprint. “Send the link” and “Let the user reset the password” are tasks in the same PR. Completing one task does not end the sprint.

**In both cases,** close each delivery with what worked, what is left, and how to continue. When you return, check the actual state before taking action, including whether the PR was closed without merging or actually merged. Do not record private team data in shared memory.
