import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { recommend, scorePair } from "./recommend.mjs";

// load the synthetic dataset
const creators = JSON.parse(
  readFileSync(new URL("../data/livematch_synthetic_200_creators.json", import.meta.url), "utf8")
);

// these weights are starting values, not proven best values
const defaultWeights = {
  content: 0.30,
  schedule: 0.25,
  audience: 0.20,
  language: 0.15,
  collab: 0.10
};

// remove schedule and rescale the other factors to total 1
const withoutSchedule = Object.fromEntries(
  Object.entries(defaultWeights).map(([name, weight]) => [
    name,
    name === "schedule" ? 0 : weight / (1 - defaultWeights.schedule)
  ])
);

// test how changing the schedule weight changes rankings
const scheduleHeavy = {
  content: 0.15,
  schedule: 0.40,
  audience: 0.20,
  language: 0.15,
  collab: 0.10
};

// rank creators using custom weights
function rankWithWeights(query, people, weights, top = 5) {
  return people
    .filter((c) => c.creatorId !== query.creatorId && c.discoveryOptIn)
    .map((candidate) => ({
      creatorId: candidate.creatorId,
      score: scorePair(query, candidate, weights).score
    }))
    .sort((a, b) => b.score - a.score || a.creatorId.localeCompare(b.creatorId))
    .slice(0, top);
}

// count how many creators appear in both top-five lists
function sharedTopFive(a, b) {
  const ids = new Set(a.map((match) => match.creatorId));
  return b.filter((match) => ids.has(match.creatorId)).length;
}

// choose two creators from each content type
const queries = ["gaming", "irl", "mixed"].flatMap((type) =>
  creators.filter((c) => c.contentType === type).slice(0, 2)
);

const results = [];
const comparisons = [];

// compare the same creators across four scoring methods
for (const query of queries) {
  const methods = {
    jaccard: recommend(query, creators, "jaccard", 5),
    weighted_no_schedule: rankWithWeights(query, creators, withoutSchedule),
    weighted_default: recommend(query, creators, "weighted", 5),
    weighted_schedule_heavy: rankWithWeights(query, creators, scheduleHeavy)
  };

  for (const [method, matches] of Object.entries(methods)) {
    matches.forEach((match, index) => {
      results.push({
        query_creator_id: query.creatorId,
        query_type: query.contentType,
        method,
        rank: index + 1,
        recommended_creator_id: match.creatorId,
        score: match.score
      });
    });
  }

  comparisons.push({
    queryCreatorId: query.creatorId,
    contentType: query.contentType,
    jaccardVsWeightedShared: sharedTopFive(methods.jaccard, methods.weighted_default),
    noScheduleVsWeightedShared: sharedTopFive(methods.weighted_no_schedule, methods.weighted_default),
    normalVsScheduleHeavyShared: sharedTopFive(methods.weighted_default, methods.weighted_schedule_heavy)
  });
}

// measure runtime using identical queries and candidate counts
const benchmark = [];
const benchmarkQuery = creators[0];
for (const size of [50, 100, 200]) {
  const candidates = creators.slice(0, size);
  for (const method of ["jaccard", "weighted"]) {
    // run once before measuring to warm up the code
    recommend(benchmarkQuery, candidates, method, 5);
    const times = [];
    for (let run = 0; run < 3; run++) {
      const start = performance.now();
      recommend(benchmarkQuery, candidates, method, 5);
      times.push(performance.now() - start);
    }
    times.sort((a, b) => a - b);
    benchmark.push({ candidate_count: size, method, median_ms: times[1].toFixed(3) });
  }
}

// safely format plain values as csv
function csv(rows) {
  if (!rows.length) return "";
  const columns = Object.keys(rows[0]);
  const escapeValue = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [
    columns.join(","),
    ...rows.map((row) => columns.map((col) => escapeValue(row[col])).join(","))
  ].join("\n") + "\n";
}

// save the experimental results for the report
const output = new URL("../results/", import.meta.url);
mkdirSync(output, { recursive: true });
writeFileSync(new URL("rankings.csv", output), csv(results));
writeFileSync(new URL("runtime.csv", output), csv(benchmark));
writeFileSync(
  new URL("comparison_summary.json", output),
  JSON.stringify({
    dataset: "200 synthetic profiles",
    scheduleReferenceMonday: "2026-11-16",
    queryCount: queries.length,
    topK: 5,
    weights: { defaultWeights, withoutSchedule, scheduleHeavy },
    comparisons,
    note: "ranking changes and runtime do not establish human recommendation relevance"
  }, null, 2)
);

// print a short summary in the terminal
console.log("saved results/rankings.csv");
console.log("saved results/runtime.csv");
console.log("saved results/comparison_summary.json");
console.table(comparisons);
console.table(benchmark);
console.log("these are controlled synthetic tests, not proof of better real-world matches");
