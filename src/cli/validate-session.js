import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { validateSession } from "../session/validate-session.js";

const [, , sessionPath] = process.argv;

if (!sessionPath) {
  console.error("Usage: node src/cli/validate-session.js <path-to-session.json>");
  process.exitCode = 1;
} else {
  const resolvedPath = resolve(process.cwd(), sessionPath);
  const rawSession = await readFile(resolvedPath, "utf8");
  const session = JSON.parse(rawSession);
  const result = validateSession(session);

  if (result.valid) {
    console.log(`Valid council session: ${resolvedPath}`);
  } else {
    console.error(`Invalid council session: ${resolvedPath}`);
    result.errors.forEach((error) => console.error(`- ${error}`));
    process.exitCode = 1;
  }
}
