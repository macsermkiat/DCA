import raw from "./svi-cohort.json";
import type { Cohort, Patient } from "../engine/types";

// The app reads the FROZEN cohort. It never calls the generator at runtime.
interface CohortArtefact {
  seed: number;
  n: number;
  events: number;
  source: string;
  patients: { risk: number; outcome: number }[];
}

const artefact = raw as CohortArtefact;

export const SVI_COHORT: Cohort = artefact.patients.map(
  (p): Patient => ({ risk: p.risk, outcome: p.outcome === 1 ? 1 : 0 }),
);

export const SVI_META = {
  seed: artefact.seed,
  n: artefact.n,
  events: artefact.events,
  source: artefact.source,
} as const;
