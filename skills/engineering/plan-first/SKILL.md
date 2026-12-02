---
name: plan-first
description: Write a one-page plan before any code for work bigger than a quick fix, get an independent read of it, then build from the plan in a fresh context. Use when starting a feature, refactor, migration or anything that touches more than a few files or will take more than an hour.
argument-hint: "What you are about to build, e.g. 'add Stripe billing to the dashboard'"
---

# plan-first

A wrong plan costs one page to fix. A wrong diff costs a review, a revert and a rewrite. So the plan comes first and is reviewed while it is still cheap.

**Skip it** for a one-file fix, a typo, a dependency bump or a bug whose cause is already known. Everything else gets a plan.

## 1. Write the plan

Save `docs/plans/<yyyy-mm-dd>-<slug>.md`, one page at most:

- **Goal:** one sentence, in what the user will see or be able to do.
- **Out of scope:** what this change will not touch.
- **Acceptance checks:** each one a command to run or a thing to see on screen. These become the tests (`prove-it`), so make every one checkable by a stranger.
- **Approach:** the modules and files that change, and the seam where it is tested. Prefer existing seams; follow `GLOSSARY.md` and `docs/adr/`.
- **Open questions:** only the ones the code cannot answer.

## 2. Get it reviewed before code

- A question only the user can answer (money, a product choice, something irreversible): ask that one question, and keep working on what does not depend on it.
- Everything else: have a subagent read the plan and the repo (not your reasoning) and look for a wrong assumption, a missing acceptance check and a simpler way. Fold in what it finds. Do not wait on the user for what you can decide.

## 3. Build from the plan in a fresh context

Hand the plan's path to a fresh session or subagent as its whole brief (`handoff` skill when ending a session). The builder starts with the acceptance checks as failing tests, then makes them pass. A long planning conversation is not carried into the build.

## 4. Keep the plan true

If building shows the plan was wrong, change the plan first, then the code. Link it in the PR body under `## Plan`.
