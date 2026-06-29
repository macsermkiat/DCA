/*
 * Build-time-only tooling. Regenerates the frozen SVI cohort and writes it to
 * src/data/svi-cohort.json. The app NEVER calls this at runtime — it reads the
 * frozen JSON. A snapshot-integrity test fails loud if this output drifts.
 *
 * Run: npm run gen:cohort
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { buildSVICohort, SVI_SEED } from "../src/engine/generateSVICohort";
import { decisionCurve, prevalence, auc } from "../src/engine";

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, "../src/data/svi-cohort.json");

const cohort = buildSVICohort();
const events = cohort.filter((p) => p.outcome === 1).length;
const risks = cohort.map((p) => p.risk);

const artefact = {
  seed: SVI_SEED,
  n: cohort.length,
  events,
  source:
    "Deterministically generated; calibrated to Vickers & Elkin (2006) Tables 1-2. See docs/provenance.md.",
  patients: cohort,
};

writeFileSync(outPath, JSON.stringify(artefact, null, 0) + "\n");

// ---- self-check report (printed, not asserted; the Vitest suite asserts) ----
const pts = Array.from({ length: 10 }, (_, i) => (i + 1) / 100);
const curve = decisionCurve(cohort, pts);
const table2Model = [
  0.087, 0.078, 0.072, 0.066, 0.062, 0.059, 0.056, 0.053, 0.048, 0.044,
];

console.log(`Wrote ${outPath}`);
console.log(
  `n=${cohort.length} events=${events} prevalence=${prevalence(cohort).toFixed(6)} (target 87/902=${(87 / 902).toFixed(6)})`,
);
console.log(
  `risk range: min=${Math.min(...risks)} max=${Math.max(...risks)} (target 0.018 .. 0.843)`,
);
console.log(`AUC=${auc(cohort).toFixed(4)} (target 0.80 +- 0.01)`);
console.log("pt%  model    paper    |diff|");
curve.forEach((p, i) => {
  const diff = Math.abs(p.model - table2Model[i]);
  const flag = diff <= 0.005 ? "ok" : "FAIL";
  console.log(
    `${String((i + 1)).padStart(2)}   ${p.model.toFixed(4)}  ${table2Model[i].toFixed(3)}   ${diff.toFixed(4)} ${flag}`,
  );
});
