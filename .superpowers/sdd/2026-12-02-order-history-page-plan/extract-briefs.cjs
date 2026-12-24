const fs = require("fs");
const path = require("path");

const planPath = "docs/superpowers/plans/2026-12-02-order-history-page-plan.md";
const outDir = ".superpowers/sdd/2026-12-02-order-history-page-plan";
const text = fs.readFileSync(planPath, "utf8");
const re = /^### Task (\d+):[\s\S]*?(?=^### Task \d+:|\n---\n\n## Self-review)/gm;
let match;
while ((match = re.exec(text)) !== null) {
  const n = match[1];
  const file = path.join(outDir, `task-${n}-brief.md`);
  fs.writeFileSync(file, match[0].trim() + "\n");
  console.log(`wrote ${file}`);
}
