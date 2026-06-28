function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function list(items) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function numberedList(items) {
  return `<ol>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>`;
}

function roleTitle(session, roleId) {
  return session.roles.find((role) => role.id === roleId)?.title ?? roleId;
}

export function renderHtmlReport(session) {
  const proposalCards = session.proposals
    .map(
      (proposal) => `
        <article class="proposal">
          <div class="role-line">
            <span class="role-mark"></span>
            <div>
              <div class="eyebrow">${escapeHtml(roleTitle(session, proposal.roleId))}</div>
              <h3>${escapeHtml(proposal.summary)}</h3>
            </div>
          </div>
          <div class="split-detail">
            <div>
              <h4>Must Have</h4>
              ${list(proposal.mustHave)}
            </div>
            <div>
              <h4>Concern</h4>
              <p>${escapeHtml(proposal.concern)}</p>
            </div>
          </div>
        </article>`
    )
    .join("");

  const framingBlocks = [
    ["Goals", session.framing.goals],
    ["Constraints", session.framing.constraints],
    ["Decision Axes", session.framing.decisionAxes],
    ["Dissent Preserved", session.synthesis.dissent]
  ]
    .map(
      ([title, items]) => `
        <article class="panel">
          <h3>${escapeHtml(title)}</h3>
          ${list(items)}
        </article>`
    )
    .join("");

  const critiqueRows = session.critiques
    .map(
      (critique) => `
        <tr>
          <td>${escapeHtml(roleTitle(session, critique.fromRoleId))}</td>
          <td>${escapeHtml(roleTitle(session, critique.target))}</td>
          <td>${escapeHtml(critique.point)}</td>
        </tr>`
    )
    .join("");

  const rejectedAlternatives = session.synthesis.rejectedAlternatives
    .map(
      (alternative) => `
        <article class="panel">
          <h3>${escapeHtml(alternative.option)}</h3>
          <p>${escapeHtml(alternative.reason)}</p>
        </article>`
    )
    .join("");

  const risks = session.synthesis.risks
    .map(
      (risk) => `
        <tr>
          <td>${escapeHtml(risk.risk)}</td>
          <td>${escapeHtml(risk.mitigation)}</td>
        </tr>`
    )
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Engineering Council Report</title>
    <style>
      :root {
        color-scheme: light;
        --ink: #181a1f;
        --muted: #626a73;
        --line: #d8dde3;
        --paper: #f3f4f1;
        --panel: #ffffff;
        --panel-soft: #f9faf8;
        --accent: #17695f;
        --accent-2: #9b4028;
        --accent-3: #345f9f;
        --warn: #9a6a12;
        --shadow: 0 14px 34px rgba(24, 26, 31, 0.08);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: var(--ink);
        background: var(--paper);
      }

      header {
        padding: 32px 32px 30px;
        border-bottom: 1px solid var(--line);
        background: #fbfbf8;
      }

      .header-inner, main {
        width: min(1220px, calc(100% - 32px));
        margin: 0 auto;
      }

      main {
        padding: 28px 0 56px;
      }

      h1, h2, h3, h4 {
        margin: 0;
        line-height: 1.15;
      }

      h1 {
        max-width: 920px;
        font-size: 34px;
        font-weight: 780;
      }

      h2 {
        margin: 0 0 14px;
        font-size: 20px;
      }

      h3 {
        font-size: 16px;
      }

      h4 {
        margin-bottom: 8px;
        font-size: 13px;
        color: var(--muted);
      }

      p {
        margin: 10px 0 0;
        line-height: 1.55;
      }

      .meta {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 18px;
        color: var(--muted);
      }

      .pill {
        border: 1px solid var(--line);
        border-radius: 999px;
        padding: 7px 10px;
        background: var(--panel);
        font-size: 13px;
      }

      .layout {
        display: grid;
        grid-template-columns: 220px minmax(0, 1fr);
        gap: 24px;
        align-items: start;
      }

      aside {
        position: sticky;
        top: 18px;
        border: 1px solid var(--line);
        border-radius: 8px;
        background: var(--panel);
        box-shadow: var(--shadow);
        overflow: hidden;
      }

      aside a {
        display: block;
        padding: 11px 14px;
        border-bottom: 1px solid var(--line);
        color: var(--ink);
        font-size: 14px;
        text-decoration: none;
      }

      aside a:last-child {
        border-bottom: 0;
      }

      aside a:hover {
        background: var(--panel-soft);
      }

      .content {
        min-width: 0;
      }

      .decision-brief {
        display: grid;
        grid-template-columns: minmax(0, 1.35fr) minmax(280px, 0.65fr);
        gap: 16px;
        margin-bottom: 28px;
      }

      .callout, .panel, .proposal, .table-wrap {
        border: 1px solid var(--line);
        border-radius: 8px;
        background: var(--panel);
        box-shadow: var(--shadow);
      }

      .callout {
        padding: 24px;
      }

      .recommendation {
        border-top: 5px solid var(--accent);
      }

      .problem {
        border-top: 5px solid var(--accent-3);
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
      }

      .panel {
        padding: 18px;
      }

      .proposal {
        padding: 20px;
      }

      .role-line {
        display: grid;
        grid-template-columns: 10px minmax(0, 1fr);
        gap: 12px;
        align-items: start;
      }

      .role-mark {
        display: block;
        width: 10px;
        height: 100%;
        min-height: 46px;
        border-radius: 999px;
        background: var(--accent);
      }

      .proposal:nth-child(2n) .role-mark {
        background: var(--accent-2);
      }

      .proposal:nth-child(3n) .role-mark {
        background: var(--accent-3);
      }

      .split-detail {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(220px, 0.75fr);
        gap: 18px;
        margin-top: 18px;
        padding-top: 16px;
        border-top: 1px solid var(--line);
      }

      .section {
        margin-top: 30px;
        scroll-margin-top: 18px;
      }

      .section-head {
        display: flex;
        justify-content: space-between;
        gap: 14px;
        align-items: end;
        margin-bottom: 14px;
      }

      .section-note {
        max-width: 520px;
        margin: 0;
        color: var(--muted);
        font-size: 14px;
      }

      .eyebrow {
        color: var(--accent-2);
        font-size: 12px;
        font-weight: 800;
        letter-spacing: 0;
        text-transform: uppercase;
      }

      ul {
        margin: 10px 0 0;
        padding-left: 20px;
      }

      ol {
        margin: 0;
        padding-left: 22px;
      }

      li {
        margin: 6px 0;
        line-height: 1.45;
      }

      .table-wrap {
        overflow: hidden;
      }

      table {
        width: 100%;
        border-collapse: collapse;
      }

      th, td {
        padding: 14px 16px;
        border-bottom: 1px solid var(--line);
        text-align: left;
        vertical-align: top;
      }

      th {
        color: var(--muted);
        background: var(--panel-soft);
        font-size: 13px;
      }

      td:first-child, td:nth-child(2) {
        width: 180px;
        font-weight: 650;
      }

      tr:last-child td {
        border-bottom: 0;
      }

      .pushback {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .chip {
        border: 1px solid var(--line);
        border-left: 4px solid var(--warn);
        border-radius: 8px;
        padding: 10px 12px;
        background: var(--panel);
        font-size: 14px;
      }

      @media (max-width: 980px) {
        .layout {
          grid-template-columns: 1fr;
        }

        aside {
          position: static;
          display: flex;
          flex-wrap: wrap;
          box-shadow: none;
        }

        aside a {
          border-right: 1px solid var(--line);
        }

        .decision-brief {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 760px) {
        header {
          padding: 28px 18px 22px;
        }

        .header-inner, main {
          width: min(100% - 24px, 1220px);
        }

        h1 {
          font-size: 28px;
        }

        .grid, .split-detail {
          grid-template-columns: 1fr;
        }

        .section-head {
          display: block;
        }

        .table-wrap {
          display: block;
          overflow-x: auto;
        }
      }
    </style>
  </head>
  <body>
    <header>
      <div class="header-inner">
        <div class="eyebrow">Architecture Decision Review</div>
        <h1>Engineering Council Report</h1>
        <div class="meta">
          <span class="pill">Session ${escapeHtml(session.id)}</span>
          <span class="pill">${escapeHtml(session.createdAt)}</span>
          <span class="pill">${session.roles.length} council roles</span>
        </div>
      </div>
    </header>
    <main>
      <div class="layout">
        <aside aria-label="Report sections">
          <a href="#decision">Decision</a>
          <a href="#framing">Framing</a>
          <a href="#proposals">Proposals</a>
          <a href="#critique">Critique</a>
          <a href="#alternatives">Alternatives</a>
          <a href="#plan">Plan</a>
          <a href="#risks">Risks</a>
          <a href="#pushback">Pushback</a>
        </aside>

        <div class="content">
          <section id="decision" class="decision-brief">
            <div class="callout recommendation">
              <div class="eyebrow">Recommendation</div>
              <p>${escapeHtml(session.synthesis.recommendation)}</p>
            </div>
            <div class="callout problem">
              <div class="eyebrow">Problem</div>
              <p>${escapeHtml(session.problem)}</p>
            </div>
          </section>

          <section id="framing" class="section">
            <div class="section-head">
              <h2>Framing</h2>
              <p class="section-note">The decision context the council used before proposing designs.</p>
            </div>
            <div class="grid">${framingBlocks}</div>
          </section>

          <section id="proposals" class="section">
            <div class="section-head">
              <h2>Independent Proposals</h2>
              <p class="section-note">First-pass positions from each engineer before convergence.</p>
            </div>
            <div class="grid">${proposalCards}</div>
          </section>

          <section id="critique" class="section">
            <div class="section-head">
              <h2>Cross-Critique</h2>
              <p class="section-note">Pressure testing across roles.</p>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>From</th><th>Target</th><th>Critique</th></tr>
                </thead>
                <tbody>${critiqueRows}</tbody>
              </table>
            </div>
          </section>

          <section id="alternatives" class="section">
            <div class="section-head">
              <h2>Rejected Alternatives</h2>
              <p class="section-note">Options kept visible so the recommendation remains auditable.</p>
            </div>
            <div class="grid">${rejectedAlternatives}</div>
          </section>

          <section id="plan" class="section">
            <div class="section-head">
              <h2>Implementation Plan</h2>
              <p class="section-note">A sequenced path from decision to build.</p>
            </div>
            <div class="panel">${numberedList(session.synthesis.implementationPlan)}</div>
          </section>

          <section id="risks" class="section">
            <div class="section-head">
              <h2>Risks</h2>
              <p class="section-note">Known failure modes and mitigations.</p>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>Risk</th><th>Mitigation</th></tr>
                </thead>
                <tbody>${risks}</tbody>
              </table>
            </div>
          </section>

          <section id="pushback" class="section">
            <div class="section-head">
              <h2>Owner Pushback Prompts</h2>
              <p class="section-note">Useful ways to challenge or rerun the decision.</p>
            </div>
            <div class="pushback">
              ${session.synthesis.ownerPushbackPrompts
                .map((prompt) => `<span class="chip">${escapeHtml(prompt)}</span>`)
                .join("")}
            </div>
          </section>
        </div>
      </div>
    </main>
  </body>
</html>`;
}
