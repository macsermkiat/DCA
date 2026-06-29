import type { Cohort } from "./types";

/**
 * Area under the ROC curve, computed as the Mann-Whitney U statistic with
 * average ranks for ties:
 *
 *   AUC = P(risk of a random event > risk of a random non-event)
 *
 * This is the "accuracy" number the whole site is in tension with: a high AUC
 * does not imply clinical usefulness. Fails loud if either class is empty.
 */
export function auc(cohort: Cohort): number {
  const n = cohort.length;
  if (n === 0) throw new Error("auc: cohort is empty");

  // Rank all patients by risk ascending, assigning average ranks to ties.
  const order = [...cohort].sort((a, b) => a.risk - b.risk);
  const ranks = new Array<number>(n);
  let i = 0;
  while (i < n) {
    let j = i;
    while (j + 1 < n && order[j + 1].risk === order[i].risk) j++;
    const avgRank = (i + j) / 2 + 1; // 1-based average rank for the tie group
    for (let k = i; k <= j; k++) ranks[k] = avgRank;
    i = j + 1;
  }

  let sumRanksEvents = 0;
  let nEvents = 0;
  for (let k = 0; k < n; k++) {
    if (order[k].outcome === 1) {
      sumRanksEvents += ranks[k];
      nEvents++;
    }
  }
  const nNonEvents = n - nEvents;
  if (nEvents === 0 || nNonEvents === 0) {
    throw new Error("auc: need at least one event and one non-event");
  }
  return (sumRanksEvents - (nEvents * (nEvents + 1)) / 2) / (nEvents * nNonEvents);
}
