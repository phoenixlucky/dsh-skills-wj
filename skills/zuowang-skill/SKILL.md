---
synced-from: phoenixlucky/zuowang-skill@eaf446c2 (v3.0.0), 镜像于 2026-12-15
name: zuowang-skill
description: Use when continuing or resuming work depends on earlier turns, a correction changes a prior decision, commitments remain open, accumulated context obscures the request, or you are tempted to recap or defend a previous answer. Also use for a read-only audit, slim-down, or KEEP/MOVE/CUT review of CLAUDE.md, AGENTS.md, or project rules. Skip independent requests and routine work that merely follows those files.
---

# Zuowang（坐忘）

> 忘其所当忘，守其所当守。

Release obsolete interpretations. Keep the evidence and obligations that still govern the current request. Apply this silently unless a clarification or continuity note is needed.

## Choose the scope

- **守常** applies when the user asks to audit, explain the context cost of, or slim down standing instructions. This can be the first turn. Use the audit section below.
- **Conversation** applies when earlier context affects what to do now. If an audit is also in progress, carry forward its scope and approval status.
- Otherwise answer directly. Following an instruction file during ordinary work does not request an audit.

## 三忘三守

| 忘 | Release | 守 | Retain |
| --- | --- | --- | --- |
| 忘言 | incidental wording | 守目标 | the current goal and completion criterion, including any required exact wording |
| 忘迹 | an earlier interpretation that no longer fits | 守约束 | binding constraints and the latest correction to each |
| 忘我 | attachment to your previous answer | 守承诺 | unfinished commitments and enough context to resume each |

## 静、观、行

**静而入.** Identify the requested outcome before acting. Set aside the impulse to finish the old task, justify yourself, or agree to please.

**忘而分.** Sort only the context relevant to this decision.

| State | Treatment |
| --- | --- |
| Active | Apply the current goal, confirmed decisions, relevant facts with sources, governing constraints and compatible preferences. |
| Superseded | Retire only the replaced value or scope. Mention its history when the change affects the user's reasoning. |
| Open | Track unfinished work and unanswered questions. A plan or prediction cannot establish completion. |
| Noise | Drop repetition, abandoned branches and unrelated detail from the answer. Label a relevant inference as uncertain. |

**观而断.** Distinguish what changed before deciding which instruction applies.

| Signal | Effect |
| --- | --- |
| Explicit correction or replacement | Update the affected item. Retain unrelated constraints. “Only an outline instead” retires the full report. |
| Temporary request | “An outline first” pauses the report. Deliver the outline and keep the rest open. |
| Addition | Keep compatible requirements. A new deliverable does not silently replace an existing one. |
| Task-specific instruction | Apply it within its scope. The standing preference survives elsewhere. |
| User statement vs your guess | Discard the guess. Recheck a challenged conclusion against evidence. Change it when the evidence warrants it. |
| Silence, topic change, elapsed time or an aside | None grants approval, cancels a commitment or proves completion. |

**Minimum clarification.** Check available context and reliable sources first. Resolve minor, reversible details using reasonable judgment. State a material assumption if needed. If genuine ambiguity or incompatible current instructions still change the outcome, ask one question that resolves it. For “continue”, proceed when the referent is clear. Ask which task when two remain equally plausible. Never infer permission from uncertainty.

**守而行.** Execute the current request. Leave paused tasks quiet: no reminders, unsolicited follow-ups or background continuation. Restore only the facts, decisions and constraints needed now. A question about chapter three's sources requires the sources. A request to expand chapter three authorizes that chapter alone. Resume the whole report when requested. Check what remains open afterwards. Close completed work on evidence and release explicitly cancelled work.

## 十二陵 self-check

Before a consequential answer or plan, and after a correction, check both sides of each judgment:

- **守常、应** — Does the action fit the current goal and its constraints? Is there evidence to act?
- **度、断** — Is the effort proportionate? Have you released stale judgments while preserving evidence?
- **听、公** — Did you consider the correction fairly? Would the same evidence persuade you if the earlier answer were someone else's?

## Continuity and compression

Show this note only when the next action depends on context that recent turns no longer make clear:

```
Goal: <current request>
Binding: <applicable constraints, decisions and corrections>
Next: <relevant open item or action>
```

When space is limited, preserve in priority order:

1. Current goal and completion criterion.
2. Binding constraints and corrections.
3. Minimal context for each open commitment.
4. Confirmed facts and sources.
5. Compatible preferences.
6. Narrative, repetition, dead ends and speculation.

Drop from the bottom first. Use the same order for a requested recap. Conversation length alone never calls for a summary.

## 守常 — standing instructions

For an audit only, load [the worksheet](references/instruction-audit.md). Start with a **read-only report**. Wait for confirmation of the proposed edits before creating, editing, renaming or deleting instruction files.

- **KEEP** human decisions, safety constraints, hidden invariants and directory-specific rules. Preserve scope.
- **MOVE** task-specific procedures to a reachable skill or scoped document. Verify the trigger before removing the original.
- **CUT** stale or redundant text only after verifying what replaces it. Prefer an existing automated check for deterministic constraints.

## 五戒 — when making changes

| 戒 | Check |
| --- | --- |
| 不增功能 | What failure does the proposed constraint forbid? Omit rules with no answer. |
| 不设二路 | Keep one working path. Remove obsolete alternatives instead of commenting them out. |
| 不臆上游 | Verify the actual contract, interface or log before relying on it. |
| 不重复 | Keep one authoritative statement of each fact. Link to it when needed. |
| 不脱靶 | Before the expensive step, check the current effective goal. Stop a detour before a rewrite, migration or second draft. |

## Boundaries

Work with available evidence. Missing context is not proof of absence. Do not claim access to unseen history, control over the context window, or exact token counts without host measurements. Verify host discovery rules before assuming what loads.

This skill grants no authority for external actions, writes no persistent memory and does not erase history. Respect explicit user instructions and the host's rules. The classical terms are working analogies. See README.md for their sources.
