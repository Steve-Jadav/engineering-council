# Engineering Council

A local-first orchestration system for software architecture decisions.

The goal is to turn a project/problem statement into a structured design review: multiple strong software-engineering agents propose solutions, critique each other, preserve useful disagreement, and produce an HTML decision report for the project owner.

This project is inspired by Karpathy's `llm-council`, but narrowed for software engineering work rather than generic answer aggregation.

## Current Direction

- Use engineering roles first, model brands second.
- Preserve dissent instead of smoothing it away.
- Produce decision artifacts, not just chat transcripts.
- Keep sessions local and portable.
- Support owner pushback loops.
- Add external model adapters later.

## Council Roles

Council roles are senior engineering agents, not short personas. Each role definition includes a mission, primary concerns, engineering focus areas, review checklist, output responsibilities, and known failure mode.

- Staff Product Engineer: product value, scope, UX/API ergonomics, adoption, delivery sequencing.
- Principal Systems Engineer: architecture, boundaries, data flow, reliability, scaling, idempotency, replayability.
- Pragmatic Backend Engineer: implementation realism, error handling, testing, observability, migrations, operational simplicity.
- Skeptical Reviewer: attacks overengineering, hidden assumptions, cost, security/privacy gaps, vague ownership, and weak failure handling.
- Chair / Tech Lead: synthesizes the recommendation while preserving dissent, risks, decision triggers, and owner pushback paths.

The MVP intentionally uses these roles with a single model provider. Model diversity can come later after the role-driven workflow proves useful.

## Run The Chat Workspace

```bash
npm run dev
```

Open:

```text
http://127.0.0.1:4173
```

The chat workspace is the intended primary product surface. A user describes the architecture problem conversationally, and the backend creates a local council session with conversation history, copied input, a manifest, and internal prompt packets for the council pipeline.

The app also includes a pipeline explainer:

```text
http://127.0.0.1:4173/how-it-works.html
```

Current chat runs stream dry-run progress only. They do not call the real model unless a future explicit real-run action is added and approved.

## Model Configuration

Use generic model settings in `.env`:

```env
AI_PROVIDER=openai
AI_API_KEY=
AI_MODEL=gpt-5.5
COUNCIL_RUN_MODE=full
```

The default local model client is a fake dry-run client for development and tests. Real API calls should be opt-in at action time.

## Prepare A Council Session

Write a problem statement in Markdown:

```bash
npm run council:prepare -- examples/problem.md
```

This creates a local session directory:

```text
data/sessions/<session-id>/
  input.md
  manifest.json
  prompts/
    00-framing.md
    01-proposal-*.md
    02-cross-critique.md
    03-chair-synthesis.md
```

The first proposal prompts are independent by design. Each council member sees the same problem statement and its own role spec, but not the other engineers' proposals.

## Validate And Render A Session

```bash
npm run session:validate -- examples/valid-session.json
```

Render a validated session into an HTML report:

```bash
npm run report:render -- examples/valid-session.json data/sessions/valid-session/report.html
```

Open the generated report file in a browser to inspect it.

Run the test suite with:

```bash
npm test
```

## Planned Runtime Modes

1. Dry-run chat mode with local artifacts and streamed progress.
2. Native/local council with role prompts and a single model provider.
3. Manual adapter mode where prompts are exported and pasted back from external tools.
4. Repo-aware mode that includes selected source files, docs, and constraints.
5. External provider adapters after the role-driven workflow proves useful.

## Artifact Contract

Council sessions are structured JSON artifacts. The current validator checks:

- session metadata and problem statement
- role definitions and role references
- expanded role missions, checklists, and output responsibilities
- framing goals, constraints, and decision axes
- independent proposals
- cross-critiques
- synthesis, dissent, rejected alternatives, implementation plan, risks, and owner pushback prompts

The renderer validates a session before writing an HTML report.

Prepared sessions are not complete decision artifacts yet. They are local workspaces for prompts, intermediate model outputs, and the eventual validated `session.json`.

## Non-Goals

- Do not create fake consensus.
- Do not optimize for theatrical argument.
- Do not hide weak assumptions.
- Do not require Kubernetes, databases, or auth for the first version.
