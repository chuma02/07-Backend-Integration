import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { execSync } from "node:child_process";

const rootDir = process.cwd();
const screenshotDir = resolve(rootDir, "screenshots");

const requiredScreenshots = [
  "01-running-application-dashboard.png",
  "02-api-testing-results.png",
  "03-code-structure-architecture.png",
  "04-auth-and-security-monitoring.png",
];

const requiredDocs = [
  "README.md",
  "PLATFORM-INSIGHTS.md",
  "screenshots/api-test-results.md",
  "screenshots/CAPTURE-STEPS.md",
  "screenshots/SUBMISSION-CHECKLIST.md",
];

const missing = [];
const suspiciouslySmall = [];

for (const file of requiredScreenshots) {
  const fullPath = resolve(screenshotDir, file);
  if (!existsSync(fullPath)) {
    missing.push(`screenshots/${file}`);
    continue;
  }

  const size = statSync(fullPath).size;
  if (size < 30_000) {
    suspiciouslySmall.push(`screenshots/${file} (${size} bytes)`);
  }
}

for (const doc of requiredDocs) {
  const fullPath = resolve(rootDir, doc);
  if (!existsSync(fullPath)) {
    missing.push(doc);
  }
}

console.log("Submission verification");
console.log("=======================");
console.log(`Workspace: ${rootDir}`);

if (missing.length > 0) {
  console.log("\nMissing required files:");
  for (const item of missing) {
    console.log(`- ${item}`);
  }
}

if (suspiciouslySmall.length > 0) {
  console.log("\nPotentially invalid screenshots (very small files):");
  for (const item of suspiciouslySmall) {
    console.log(`- ${item}`);
  }
  console.log("These may still be valid, but review them before submission.");
}

try {
  const commitCountRaw = execSync("git rev-list --count HEAD", {
    stdio: ["ignore", "pipe", "ignore"],
  })
    .toString()
    .trim();

  const commitCount = Number(commitCountRaw);
  if (!Number.isNaN(commitCount)) {
    console.log(`\nGit commit count in this repository: ${commitCount}`);
    if (commitCount <= 1) {
      console.log(
        "Note: single-commit history can trigger review feedback. Use smaller, thematic commits in future projects."
      );
    }
  }
} catch {
  console.log("\nGit history check skipped (repository metadata not available).");
}

if (missing.length === 0) {
  console.log("\nResult: required submission files are present.");
  process.exit(0);
}

console.log("\nResult: submission requirements are incomplete.");
process.exit(1);
