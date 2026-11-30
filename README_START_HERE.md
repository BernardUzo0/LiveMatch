# LiveMatch — Level 8 Implementation + Thesis Starter

**Purpose:** An immediate evidence pack for supervisor review and a reproducible starting point for implementation. These files are not a completed thesis and do not show that matching accuracy has been scientifically validated.

## Contents

- `data/livematch_synthetic_200_creators.json` — **200 fictional** gaming, IRL and mixed creator profiles; seed 20261110.
- `data/data_dictionary.md` — exact field descriptions, provenance and limitations.
- `data/participant_relevance_template.csv` — **empty** human relevance-rating template; no ratings are fabricated.
- `scripts/generate_dataset.py` — deterministic generator, standard Python only.
- `scripts/recommend.mjs` — Jaccard baseline and multi-factor weighted ranking (Node.js).
- `scripts/schedules.mjs` — date-specific, IANA time-zone-aware weekly availability comparison (Node.js + built-in `Intl`).
- `scripts/test_recommender.mjs` — automated tests, including DST and time zones.
- `scripts/ml_experiment.py` — **optional ML experiment**: fit TF-IDF and K-Means clustering on synthetic profile descriptions. Clustering is NOT automatically a better recommender.


## Run the matching code (Windows PowerShell or Terminal)

```sh
node scripts/test_recommender.mjs
node scripts/recommend.mjs
```

To regenerate the same fictional dataset:

```sh
python scripts/generate_dataset.py
```

For the optional K-Means machine-learning experiment (Python 3 with scikit-learn):

```sh
python -m pip install -r scripts/requirements_ml.txt
python scripts/ml_experiment.py
```

A script printing cluster sizes or silhouette score does not provide evidence of recommendation usefulness. Real match-relevance evaluation requires authentic, independently collected labels and any necessary university ethics approval.

## LaTeX / Overleaf

This package contains the DATA and ALGORITHM starter only. It does not modify your LiveMatch proposal or its references.

## Real Twitch data: sources to inspect and map

| Candidate | URL | Useful observed fields | Fields that should NOT be assumed |
|---|---|---|---|
| Luana Assis TwitchDataset (2024) | https://github.com/luanaassis/TwitchDataset | Categories and tags reported by the repository | Stated weekly availability, willingness to collaborate, mutual relevance labels; inspect exact file columns and permissions |
| SNAP Twitch Social Networks (2018) | https://snap.stanford.edu/data/twitch-social-networks.html | Social graph and features derived from games, locations, streaming habits | All IRL categories, present-day identity/consent, verified collab matches |
| UCSD Twitch interactions | https://cseweb.ucsd.edu/~jmcauley/datasets.html | Viewing interactions and sampled time intervals | Creator preference schedules, language preferences, mutual collaboration consent |

You cannot join different researchers' anonymized or historical records into one genuine creator identity without a documented valid common key. Keep observed fields separate from generated or user-provided information. Check dataset licences, Twitch developer terms and university ethics before ingesting real identifiable creator data.

## Study questions and Level 8 technical evidence

1. Baseline: Jaccard content similarity.
2. Enhanced: weighted similarity + date-specific scheduling + category/language/preference features.
3. Additional **possible ML experiment**: K-Means clusters of TF-IDF creator descriptions; decide with your supervisor whether this is academically justified. Another option is a pretrained text-embedding model. Do not claim that rule-based weighted scoring itself is trained ML.
4. Tests: reproduce edge cases, missing fields, different user preferences, nighttime intervals, DST, data sizes (200 / 1,000 / 5,000) and latency.
5. Evaluation: manually rated real relevance judgements and Precision@5 when permitted; no fabricated results.
6. Reproducibility: fixed seed, dataset dictionary, provenance, GitHub commits and architecture/use-case diagrams.

## Suggested implementation week: 23–27 November 2026

| Day | Output you can show your supervisor |
|---|---|
| Mon 23 Nov | Load 200 synthetic profiles, inspect real Twitch dataset fields, commit dataset dictionary |
| Tue 24 Nov | React profiles + Express/MongoDB read endpoints; verify input validation |
| Wed 25 Nov | Jaccard baseline + weighted ranking, return explainable scores, unit tests |
| Thu 26 Nov | Weekly time-zone overlap tests; integrate scores into Discover page |
| Fri 27 Nov | Compare rankings and runtime; written pitch form + database integration if core recommendation flow is stable |

**Prioritise documented, working features.** December 1 remains the initial prototype milestone; do not postpone your recommendation engine in favour of video pitches or advanced Twitch integration.
