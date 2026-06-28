# Architecture

## Shape

```text
src/
  chat/
    run-chat-turn.js
  cli/
    prepare-council.js
    render-report.js
    validate-session.js
  council/
    pipeline-progress.js
    roles.js
  model-clients/
    fake.js
    index.js
    openai.js
  prompts/
    build-prompts.js
    format-role.js
  report/
    render-html.js
  server/
    app.js
  session/
    prepare-session.js
    validate-session.js
public/
  how-it-works.html
  index.html
  styles.css
  app.js
test/
  model-client.test.js
  prepare-session.test.js
  run-chat-turn.test.js
  validate-session.test.js
examples/
  problem.md
  valid-session.json
data/
  sessions/
docs/
```

## Session Format

A prepared session starts as a local workspace containing the owner's input, conversation history when created from chat, and prompt packets.

```text
data/sessions/<session-id>/
  input.md
  conversation.json
  manifest.json
  prompts/
    00-framing.md
    01-proposal-*.md
    02-cross-critique.md
    03-chair-synthesis.md
```

A complete session adds validated JSON artifacts and a rendered report.

```text
data/sessions/<session-id>/
  session.json
  report.html
```

## Future Components

- `src/rounds/proposal.js`
- `src/rounds/critique.js`
- `src/rounds/synthesis.js`
- `src/pushback/rerun.js`

## Validation

Session validation is intentionally dependency-free for the scaffold. It acts as the first artifact contract between council orchestration, reports, future model adapters, and future pushback rounds.

Role definitions are part of that contract. They are intentionally detailed because a single model can still behave like different senior engineers when each role supplies a distinct mission, concern set, review checklist, and output responsibility list.

Use:

```bash
npm run session:validate -- examples/valid-session.json
```

Render a session report with:

```bash
npm run report:render -- examples/valid-session.json data/sessions/valid-session/report.html
```

## Chat Workspace

The browser app is served locally by `src/server/app.js`.

```bash
npm run dev
```

The first chat message creates a local session and independent first-round council prompts. Follow-up messages are stored as owner pushback and will become targeted rerun inputs once live model execution is connected to explicit real-run actions.

The chat endpoint currently streams dry-run progress through `/api/chat/stream`. This proves the user experience without making API calls.

## Model Clients

Model clients use a generic `complete` interface. The fake client is the default for dry-run development and tests. The OpenAI-compatible adapter exists behind the same interface, but the app does not call it yet.

Local model configuration should use generic environment variable names:

```text
AI_PROVIDER
AI_API_KEY
AI_MODEL
COUNCIL_RUN_MODE
```

The checked-in `.env.example` documents those names. Real `.env` files and generated session output are local-only and ignored by Git.
