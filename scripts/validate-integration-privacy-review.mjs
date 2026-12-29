import { readFileSync } from "node:fs";

const path = "docs/INTEGRATION-PRIVACY-REVIEW.md";
const content = readFileSync(path, "utf8");
const required = [
  "# Integration Privacy Review Gate",
  "## 1. Purpose and ownership",
  "## 2. Data inventory and minimization",
  "## 3. Trust boundaries and security",
  "## 4. Failure and abuse cases",
  "## 5. Provider approval and user transparency",
  "## 6. Verification evidence",
  "## 7. Rollback and incident response",
  "## 8. Decision",
];
const missing = required.filter((heading) => !content.includes(heading));
const checklistItems = (content.match(/^- \[ \] /gm) || []).length;
const tables = (content.match(/^\| /gm) || []).length;

if (missing.length || checklistItems < 20 || tables < 10) {
  for (const heading of missing) console.error("Missing required section: " + heading);
  console.error("Checklist items: " + checklistItems + " (minimum 20)");
  console.error("Table rows: " + tables + " (minimum 10)");
  process.exit(1);
}

console.log("Integration privacy review gate validation passed.");
console.log("Required sections: " + required.length);
console.log("Checklist items: " + checklistItems);
console.log("Evidence/data table rows: " + tables);
