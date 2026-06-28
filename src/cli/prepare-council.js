import { prepareSession } from "../session/prepare-session.js";

const [, , problemPath] = process.argv;

if (!problemPath) {
  console.error("Usage: node src/cli/prepare-council.js <path-to-problem.md>");
  process.exitCode = 1;
} else {
  const result = await prepareSession({ problemPath });

  console.log(`Prepared council session: ${result.sessionDir}`);
  console.log("Prompt packets:");
  result.manifest.prompts.forEach((prompt) => {
    console.log(`- ${prompt.filename}`);
  });
}
