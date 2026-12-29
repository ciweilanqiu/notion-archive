import { readFileSync } from "node:fs";

const path = new URL("../CHANGELOG.md", import.meta.url);
const changelog = readFileSync(path, "utf8");
const errors = [];

if (!/^# Changelog\s/m.test(changelog)) {
  errors.push("Missing top-level '# Changelog' heading.");
}

const unreleased = changelog.match(/^## \[Unreleased\]\s*\n([\s\S]*?)(?=^## |\s*$)/m);
if (!unreleased) {
  errors.push("Missing '## [Unreleased]' section.");
} else {
  const entries = unreleased[1]
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^[-*] /.test(line));
  if (entries.length === 0) {
    errors.push("The [Unreleased] section must contain at least one bullet entry.");
  }
}

const datedHeadings = [...changelog.matchAll(/^## \[(v?\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2})$/gm)];
for (const [, version, date] of datedHeadings) {
  if (!version || Number.isNaN(Date.parse(date))) {
    errors.push(`Invalid dated release heading: ${version} / ${date}`);
  }
}

if (errors.length) {
  console.error("Changelog validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("Changelog validation passed.");
}
