import { execFileSync } from "node:child_process";

const run = (args) =>
  execFileSync("git", args, { stdio: ["ignore", "pipe", "pipe"] });

let base = process.env.VERCEL_GIT_PREVIOUS_SHA || "";

if (base) {
  try {
    run(["cat-file", "-e", `${base}^{commit}`]);
  } catch {
    process.exit(1);
  }
} else {
  try {
    base = run(["rev-parse", "--verify", "HEAD^"]).toString().trim();
  } catch {
    process.exit(1);
  }
}

let head;
try {
  head = run(["rev-parse", "--verify", "HEAD"]).toString().trim();
} catch {
  process.exit(1);
}

if (base === head) process.exit(1);

try {
  run([
    "diff",
    "--quiet",
    base,
    head,
    "--",
    ".",
    ":(exclude)*.md",
    ":(exclude)docs/**",
    ":(exclude)screenshots/**",
    ":(exclude)LICENSE",
    ":(exclude).github/**",
  ]);
  process.exit(0);
} catch {
  process.exit(1);
}
