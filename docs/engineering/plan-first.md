# plan-first

## What it does

`plan-first` makes the agent write a one-page plan before it writes code:
the goal, what is out of scope, the acceptance checks that will become the
tests, the files it will touch and the open questions. A subagent reviews the
plan against the repo, then a fresh context builds from it.

## When to reach for it

The agent reaches for it on its own when a task is bigger than a quick fix;
you can also type `/plan-first <what to build>`. Skip it for one-file fixes,
typos and dependency bumps.

## Why a fresh context

The session that planned carries every dead end it considered. A builder that
gets only the plan builds what was agreed, and a plan that is wrong shows up
as a one-page edit instead of a large diff to unpick.

## Common questions

**Does it wait for me to approve the plan?**

Only for a decision that is yours: money, a product choice or something that
cannot be undone. Everything else is reviewed by a subagent and the work goes
on.

**Where do plans live?**

`docs/plans/` in the repo, linked from the PR under `## Plan`.
