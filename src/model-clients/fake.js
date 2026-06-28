export function createFakeModelClient() {
  return {
    provider: "fake",
    model: "dry-run",
    async complete({ metadata = {} }) {
      return {
        content: JSON.stringify({
          dryRun: true,
          round: metadata.round ?? "unknown",
          roleId: metadata.roleId ?? null,
          note: "This is a local dry-run response. No API call was made."
        }),
        usage: {
          inputTokens: 0,
          outputTokens: 0
        },
        raw: null
      };
    }
  };
}
