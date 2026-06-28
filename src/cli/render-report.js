import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { renderHtmlReport } from "../report/render-html.js";
import { assertValidSession } from "../session/validate-session.js";

const [, , sessionPath, outputPath] = process.argv;

if (!sessionPath || !outputPath) {
  console.error("Usage: node src/cli/render-report.js <path-to-session.json> <path-to-report.html>");
  process.exitCode = 1;
} else {
  const resolvedSessionPath = resolve(process.cwd(), sessionPath);
  const resolvedOutputPath = resolve(process.cwd(), outputPath);
  const rawSession = await readFile(resolvedSessionPath, "utf8");
  const session = assertValidSession(JSON.parse(rawSession));

  await mkdir(dirname(resolvedOutputPath), { recursive: true });
  await writeFile(resolvedOutputPath, renderHtmlReport(session), "utf8");

  console.log(`Wrote ${resolvedOutputPath}`);
}
