import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const styles = readFileSync(resolve(here, "report-styles.css"), "utf8");

const proposalPalette = ["var(--accent)", "var(--accent-2)", "var(--accent-3)"];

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

function renderProposals(session) {
  return session.proposals
    .map((proposal, index) => {
      const color = proposalPalette[index % proposalPalette.length];
      return `
        <article class="proposal">
          <div class="role-line">
            <span class="role-mark" style="background:${color}"></span>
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
        </article>`;
    })
    .join("");
}

function renderFramingBlocks(session) {
  const blocks = [
    ["Goals", session.framing.goals],
    ["Constraints", session.framing.constraints],
    ["Decision Axes", session.framing.decisionAxes],
    ["Dissent Preserved", session.synthesis.dissent]
  ];
  return blocks
    .map(
      ([title, items]) => `
        <article class="panel">
          <h3>${escapeHtml(title)}</h3>
          ${list(items)}
        </article>`
    )
    .join("");
}

function renderCritiqueRows(session) {
  return session.critiques
    .map(
      (critique) => `
        <tr>
          <td>${escapeHtml(roleTitle(session, critique.fromRoleId))}</td>
          <td>${escapeHtml(roleTitle(session, critique.target))}</td>
          <td>${escapeHtml(critique.point)}</td>
        </tr>`
    )
    .join("");
}

function renderRejectedAlternatives(session) {
  return session.synthesis.rejectedAlternatives
    .map(
      (alternative) => `
        <article class="panel">
          <h3>${escapeHtml(alternative.option)}</h3>
          <p>${escapeHtml(alternative.reason)}</p>
        </article>`
    )
    .join("");
}

function renderRiskRows(session) {
  return session.synthesis.risks
    .map(
      (risk) => `
        <tr>
          <td>${escapeHtml(risk.risk)}</td>
          <td>${escapeHtml(risk.mitigation)}</td>
        </tr>`
    )
    .join("");
}

function renderPushbackChips(session) {
  return session.synthesis.ownerPushbackPrompts
    .map((prompt) => `<span class="chip">${escapeHtml(prompt)}</span>`)
    .join("");
}

export function renderHtmlReport(session) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Engineering Council Report</title>
    <style>${styles}</style>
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
            <div class="grid">${renderFramingBlocks(session)}</div>
          </section>

          <section id="proposals" class="section">
            <div class="section-head">
              <h2>Independent Proposals</h2>
              <p class="section-note">First-pass positions from each engineer before convergence.</p>
            </div>
            <div class="grid">${renderProposals(session)}</div>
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
                <tbody>${renderCritiqueRows(session)}</tbody>
              </table>
            </div>
          </section>

          <section id="alternatives" class="section">
            <div class="section-head">
              <h2>Rejected Alternatives</h2>
              <p class="section-note">Options kept visible so the recommendation remains auditable.</p>
            </div>
            <div class="grid">${renderRejectedAlternatives(session)}</div>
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
                <tbody>${renderRiskRows(session)}</tbody>
              </table>
            </div>
          </section>

          <section id="pushback" class="section">
            <div class="section-head">
              <h2>Owner Pushback Prompts</h2>
              <p class="section-note">Useful ways to challenge or rerun the decision.</p>
            </div>
            <div class="pushback">${renderPushbackChips(session)}</div>
          </section>
        </div>
      </div>
    </main>
  </body>
</html>`;
}
