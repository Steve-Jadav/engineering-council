import { councilRoles } from "../council/roles.js";
import { formatRoleForPrompt } from "./format-role.js";

const proposalRoles = councilRoles.filter((role) => role.id !== "chair-tech-lead");
const chairRole = councilRoles.find((role) => role.id === "chair-tech-lead");

function fencedProblem(problem) {
  return `\`\`\`md\n${problem.trim()}\n\`\`\``;
}

function jsonContract(fields) {
  return `Return only valid JSON with this shape:

\`\`\`json
${JSON.stringify(fields, null, 2)}
\`\`\``;
}

export function buildFramingPrompt(problem) {
  return `You are preparing an engineering council review.

Your job is to frame the owner's problem before any engineer proposes a design.

Problem statement:
${fencedProblem(problem)}

Extract the decision context. Be concrete, name assumptions, and do not recommend an architecture yet.

${jsonContract({
  goals: ["..."],
  constraints: ["..."],
  assumptions: ["..."],
  unknowns: ["..."],
  decisionAxes: ["..."]
})}
`;
}

export function buildProposalPrompt({ problem, role }) {
  return `You are acting as one council member in an engineering architecture review.

${formatRoleForPrompt(role)}

Problem statement:
${fencedProblem(problem)}

Work independently. Do not assume you have seen any other council member's proposal.

Produce your own design direction. Be specific about tradeoffs, failure modes, and what you would build first.

${jsonContract({
  roleId: role.id,
  summary: "...",
  proposedArchitecture: ["..."],
  mustHave: ["..."],
  risks: ["..."],
  assumptions: ["..."],
  openQuestions: ["..."],
  concern: "..."
})}
`;
}

export function buildCritiquePrompt({ problem }) {
  return `You are entering the cross-critique round of an engineering council review.

Problem statement:
${fencedProblem(problem)}

You will be given the framing artifact and all independent proposals separately by the runner.

For each proposal that is not your own, identify:
- strongest idea
- weakest assumption
- delivery risk
- reliability, scaling, idempotency, validation, migration, security, or ownership concern when relevant
- idea worth stealing

Return only valid JSON with an array of critique objects.`;
}

export function buildSynthesisPrompt({ problem }) {
  return `You are the Chair / Tech Lead synthesizing an engineering council review.

${formatRoleForPrompt(chairRole)}

Problem statement:
${fencedProblem(problem)}

You will be given the framing artifact, independent proposals, critiques, and deliberation notes by the runner.

Synthesize a practical architecture decision. Preserve meaningful dissent instead of hiding it.

${jsonContract({
  recommendation: "...",
  dissent: ["..."],
  rejectedAlternatives: [{ option: "...", reason: "..." }],
  implementationPlan: ["..."],
  risks: [{ risk: "...", mitigation: "..." }],
  ownerPushbackPrompts: ["..."]
})}
`;
}

export function buildInitialPromptSet(problem) {
  return [
    {
      filename: "00-framing.md",
      title: "Framing",
      content: buildFramingPrompt(problem)
    },
    ...proposalRoles.map((role, index) => ({
      filename: `01-proposal-${String(index + 1).padStart(2, "0")}-${role.id}.md`,
      title: `Independent Proposal: ${role.title}`,
      roleId: role.id,
      content: buildProposalPrompt({ problem, role })
    })),
    {
      filename: "02-cross-critique.md",
      title: "Cross-Critique",
      content: buildCritiquePrompt({ problem })
    },
    {
      filename: "03-chair-synthesis.md",
      title: "Chair Synthesis",
      roleId: chairRole.id,
      content: buildSynthesisPrompt({ problem })
    }
  ];
}
