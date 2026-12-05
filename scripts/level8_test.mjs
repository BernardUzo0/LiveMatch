import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { jaccard, recommend, scorePair } from "./recommend.mjs";
import { localToUtc, scheduleScore } from "./schedules.mjs";

// load the fictional creator profiles
const creators = JSON.parse(
  readFileSync(new URL("../data/livematch_synthetic_200_creators.json", import.meta.url), "utf8")
);

// check the dataset size and creator types
assert.equal(creators.length, 200);
assert.equal(creators.filter((c) => c.contentType === "gaming").length, 70);
assert.equal(creators.filter((c) => c.contentType === "irl").length, 70);
assert.equal(creators.filter((c) => c.contentType === "mixed").length, 60);
assert.equal(new Set(creators.map((c) => c.creatorId)).size, 200);

// test jaccard with shared, missing and repeated interests
assert.equal(jaccard(["Fortnite", "Valorant"], ["Fortnite", "Minecraft"]), 1 / 3);
assert.equal(jaccard(["Fortnite"], ["Minecraft"]), 0);
assert.equal(jaccard([], []), 0);
assert.equal(jaccard(["FORTNITE", "Fortnite"], ["fortnite"]), 1);

// check that different time zones can represent the same time
const dublin = {
  timeZone: "Europe/Dublin",
  weeklyAvailability: [{ dayOfWeek: 0, startLocal: "19:00", endLocal: "22:00" }]
};
const newYork = {
  timeZone: "America/New_York",
  weeklyAvailability: [{ dayOfWeek: 0, startLocal: "14:00", endLocal: "17:00" }]
};
assert.equal(scheduleScore(dublin, newYork, "2026-11-16"), 1);
assert.equal(scheduleScore(dublin, { ...newYork, weeklyAvailability: [] }, "2026-11-16"), 0);

// check an overnight schedule that crosses midnight
const lateDublin = {
  timeZone: "Europe/Dublin",
  weeklyAvailability: [{ dayOfWeek: 0, startLocal: "22:00", endLocal: "02:00" }]
};
const lateNewYork = {
  timeZone: "America/New_York",
  weeklyAvailability: [{ dayOfWeek: 0, startLocal: "17:00", endLocal: "21:00" }]
};
assert.equal(scheduleScore(lateDublin, lateNewYork, "2026-11-16"), 1);

// check the daylight-saving transition
assert.throws(
  () => localToUtc("2026-03-29", "01:30", "Europe/Dublin"),
  /Nonexistent local time/
);

// check that the weighted total uses the expected factors
const weights = {
  content: 0.30,
  schedule: 0.25,
  audience: 0.20,
  language: 0.15,
  collab: 0.10
};
const result = scorePair(creators[0], creators[1], weights);
const expected = Object.entries(weights).reduce(
  (total, [factor, weight]) => total + weight * result.components[factor],
  0
);
assert.ok(Math.abs(result.score - expected) < 0.0001);
assert.ok(result.score >= 0 && result.score <= 1);

// check rankings, self-matching and discovery consent
const matches = recommend(creators[0], creators, "weighted", 5);
assert.equal(matches.length, 5);
assert.ok(matches.every((m) => m.creatorId !== creators[0].creatorId));
assert.ok(matches.every((m) => m.score >= 0 && m.score <= 1));
for (let i = 1; i < matches.length; i++) {
  assert.ok(matches[i - 1].score >= matches[i].score);
}
const hidden = { ...creators[1], discoveryOptIn: false };
const visible = { ...creators[2], discoveryOptIn: true };
const consentMatches = recommend(creators[0], [creators[0], hidden, visible], "jaccard", 5);
assert.deepEqual(consentMatches.map((m) => m.creatorId), [visible.creatorId]);

console.log("PASS: dataset, similarity, weighted scores, rankings, consent, time zones and dst");
