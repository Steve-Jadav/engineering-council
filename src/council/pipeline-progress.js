export const fullCouncilProgressSteps = [
  {
    id: "receive",
    label: "Receive problem",
    detail: "Create a local session and save the user message."
  },
  {
    id: "framing",
    label: "Frame decision",
    detail: "LLM call: extract goals, constraints, assumptions, unknowns, and decision axes.",
    llmCalls: 1
  },
  {
    id: "staff-product-engineer",
    label: "Staff Product Engineer proposal",
    detail: "LLM call: independent product and workflow design.",
    llmCalls: 1
  },
  {
    id: "principal-systems-engineer",
    label: "Principal Systems Engineer proposal",
    detail: "LLM call: independent system architecture and reliability design.",
    llmCalls: 1
  },
  {
    id: "pragmatic-backend-engineer",
    label: "Pragmatic Backend Engineer proposal",
    detail: "LLM call: independent implementation, validation, testing, and operations plan.",
    llmCalls: 1
  },
  {
    id: "skeptical-reviewer",
    label: "Skeptical Reviewer proposal",
    detail: "LLM call: independent challenge pass for risk, security, cost, and weak assumptions.",
    llmCalls: 1
  },
  {
    id: "cross-critique",
    label: "Cross-critique",
    detail: "LLM calls: each role reviews the other proposals after independence is preserved.",
    llmCalls: 4
  },
  {
    id: "chair-synthesis",
    label: "Chair synthesis",
    detail: "LLM call: synthesize recommendation, dissent, alternatives, risks, plan, and pushback prompts.",
    llmCalls: 1
  },
  {
    id: "artifact",
    label: "Write artifacts",
    detail: "Validate session.json, render report.html, and save everything locally."
  }
];

export function estimateFullCouncilCalls() {
  return fullCouncilProgressSteps.reduce((total, step) => total + (step.llmCalls ?? 0), 0);
}
