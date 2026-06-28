const REQUIRED_SYNTHESIS_FIELDS = [
  "recommendation",
  "dissent",
  "rejectedAlternatives",
  "implementationPlan",
  "risks",
  "ownerPushbackPrompts"
];

function typeOf(value) {
  if (Array.isArray(value)) return "array";
  if (value === null) return "null";
  return typeof value;
}

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function expectObject(errors, path, value) {
  if (!isObject(value)) {
    errors.push(`${path} must be an object, got ${typeOf(value)}`);
    return false;
  }

  return true;
}

function expectString(errors, path, value) {
  if (typeof value !== "string" || value.trim() === "") {
    errors.push(`${path} must be a non-empty string`);
    return false;
  }

  return true;
}

function expectStringArray(errors, path, value) {
  if (!Array.isArray(value) || value.length === 0) {
    errors.push(`${path} must be a non-empty array of strings`);
    return false;
  }

  value.forEach((item, index) => {
    expectString(errors, `${path}[${index}]`, item);
  });

  return true;
}

function expectArray(errors, path, value) {
  if (!Array.isArray(value) || value.length === 0) {
    errors.push(`${path} must be a non-empty array`);
    return false;
  }

  return true;
}

function validateRoles(errors, session) {
  if (!expectArray(errors, "roles", session.roles)) return new Set();

  const roleIds = new Set();

  session.roles.forEach((role, index) => {
    const path = `roles[${index}]`;
    if (!expectObject(errors, path, role)) return;

    if (expectString(errors, `${path}.id`, role.id)) {
      if (roleIds.has(role.id)) {
        errors.push(`${path}.id must be unique`);
      }
      roleIds.add(role.id);
    }

    expectString(errors, `${path}.title`, role.title);
    expectString(errors, `${path}.stance`, role.stance);
    expectString(errors, `${path}.seniority`, role.seniority);
    expectString(errors, `${path}.mission`, role.mission);
    expectStringArray(errors, `${path}.primaryConcerns`, role.primaryConcerns);
    expectStringArray(errors, `${path}.engineeringFocus`, role.engineeringFocus);
    expectStringArray(errors, `${path}.reviewChecklist`, role.reviewChecklist);
    expectStringArray(errors, `${path}.outputResponsibilities`, role.outputResponsibilities);
    expectString(errors, `${path}.failureMode`, role.failureMode);
  });

  return roleIds;
}

function validateFraming(errors, framing) {
  if (!expectObject(errors, "framing", framing)) return;

  expectStringArray(errors, "framing.goals", framing.goals);
  expectStringArray(errors, "framing.constraints", framing.constraints);
  expectStringArray(errors, "framing.decisionAxes", framing.decisionAxes);
}

function validateProposals(errors, proposals, roleIds) {
  if (!expectArray(errors, "proposals", proposals)) return;

  proposals.forEach((proposal, index) => {
    const path = `proposals[${index}]`;
    if (!expectObject(errors, path, proposal)) return;

    if (expectString(errors, `${path}.roleId`, proposal.roleId) && !roleIds.has(proposal.roleId)) {
      errors.push(`${path}.roleId must match a role id`);
    }

    expectString(errors, `${path}.summary`, proposal.summary);
    expectStringArray(errors, `${path}.mustHave`, proposal.mustHave);
    expectString(errors, `${path}.concern`, proposal.concern);
  });
}

function validateCritiques(errors, critiques, roleIds) {
  if (!expectArray(errors, "critiques", critiques)) return;

  critiques.forEach((critique, index) => {
    const path = `critiques[${index}]`;
    if (!expectObject(errors, path, critique)) return;

    if (
      expectString(errors, `${path}.fromRoleId`, critique.fromRoleId) &&
      !roleIds.has(critique.fromRoleId)
    ) {
      errors.push(`${path}.fromRoleId must match a role id`);
    }

    if (expectString(errors, `${path}.target`, critique.target) && !roleIds.has(critique.target)) {
      errors.push(`${path}.target must match a role id`);
    }

    expectString(errors, `${path}.point`, critique.point);
  });
}

function validateSynthesis(errors, synthesis) {
  if (!expectObject(errors, "synthesis", synthesis)) return;

  REQUIRED_SYNTHESIS_FIELDS.forEach((field) => {
    if (!(field in synthesis)) {
      errors.push(`synthesis.${field} is required`);
    }
  });

  expectString(errors, "synthesis.recommendation", synthesis.recommendation);
  expectStringArray(errors, "synthesis.dissent", synthesis.dissent);
  expectStringArray(errors, "synthesis.implementationPlan", synthesis.implementationPlan);
  expectStringArray(errors, "synthesis.ownerPushbackPrompts", synthesis.ownerPushbackPrompts);

  if (expectArray(errors, "synthesis.rejectedAlternatives", synthesis.rejectedAlternatives)) {
    synthesis.rejectedAlternatives.forEach((alternative, index) => {
      const path = `synthesis.rejectedAlternatives[${index}]`;
      if (!expectObject(errors, path, alternative)) return;

      expectString(errors, `${path}.option`, alternative.option);
      expectString(errors, `${path}.reason`, alternative.reason);
    });
  }

  if (expectArray(errors, "synthesis.risks", synthesis.risks)) {
    synthesis.risks.forEach((risk, index) => {
      const path = `synthesis.risks[${index}]`;
      if (!expectObject(errors, path, risk)) return;

      expectString(errors, `${path}.risk`, risk.risk);
      expectString(errors, `${path}.mitigation`, risk.mitigation);
    });
  }
}

export function validateSession(session) {
  const errors = [];

  if (!expectObject(errors, "session", session)) {
    return { valid: false, errors };
  }

  expectString(errors, "id", session.id);
  expectString(errors, "createdAt", session.createdAt);
  expectString(errors, "problem", session.problem);

  const roleIds = validateRoles(errors, session);
  validateFraming(errors, session.framing);
  validateProposals(errors, session.proposals, roleIds);
  validateCritiques(errors, session.critiques, roleIds);
  validateSynthesis(errors, session.synthesis);

  return {
    valid: errors.length === 0,
    errors
  };
}

export function assertValidSession(session) {
  const result = validateSession(session);

  if (!result.valid) {
    throw new Error(`Invalid council session:\n${result.errors.map((error) => `- ${error}`).join("\n")}`);
  }

  return session;
}
