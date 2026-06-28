function bulletList(items) {
  return items.map((item) => `- ${item}`).join("\n");
}

export function formatRoleForPrompt(role) {
  return `# ${role.title}

Seniority: ${role.seniority}

Mission:
${role.mission}

Stance:
${role.stance}

Primary concerns:
${bulletList(role.primaryConcerns)}

Engineering focus:
${bulletList(role.engineeringFocus)}

Review checklist:
${bulletList(role.reviewChecklist)}

Output responsibilities:
${bulletList(role.outputResponsibilities)}

Known failure mode:
${role.failureMode}`;
}
