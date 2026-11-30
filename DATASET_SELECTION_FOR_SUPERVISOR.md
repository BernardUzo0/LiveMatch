# LiveMatch — dataset selection and provenance

## Decision
Use a **two-part dataset strategy**: (1) a reproducible fictional dataset for building/testing the compatibility engine and (2) external Twitch data for real-world feature analysis *after validating columns, licence and usage rights*. Never represent synthetic schedules or collaboration preferences as observed Twitch facts.

## A. Main implementation dataset (included)
- File: `data/livematch_synthetic_200_creators.json`
- 200 fictional creator profiles: 70 gaming; 70 IRL; 60 mixed
- Reproducible generator: `scripts/generate_dataset.py`, fixed seed 20261110
- Features: categories, languages, IANA time zones, weekly local availability, collaboration interests, audience band
- Primary purpose: developer tests and controlled comparisons, not proof of real-world relevance

## B. External real-world data to investigate (NOT downloaded or included)
- **2024 TwitchDataset**: https://github.com/luanaassis/TwitchDataset — repository describes a spreadsheet of stream categories and tags. Inspect precise columns and rights before use. This dataset is NOT a validated collaborator-matching dataset.
- **Stanford SNAP Twitch Social Networks**: https://snap.stanford.edu/data/twitch-social-networks.html — 2018 gaming-focused graph and profile-related features. It does not supply reliable current creator availability or collaboration consent.
- **Stanford SNAP Twitch Gamers**: https://snap.stanford.edu/data/twitch_gamers.html — 168,114 historical user nodes and 6.8M relationships, primarily for graph analysis; not a plug-in creator matchmaking dataset.

## Planned algorithms
- `Jaccard Similarity`: no training, baseline interest matching
- `Weighted content-based scoring`: manually set weights for categories, shared language, schedule, etc.; not trained ML
- `Schedule-overlap`: date-specific IANA-zone comparison of weekly slots, including overnight/DST handling
- Optional `K-Means + TF-IDF` is an *exploratory* learned model, not evidence of better collaborator recommendations

## Evidence for Level 8
Show a provenance table, tests for time zones and DST, baseline-vs-weighted ranking differences, latency as data size increases and independent relevance assessments if human feedback is permitted. Changing recommendation rankings **alone** does not demonstrate better relevance. DO NOT label synthetic validation scores as user-study results.

## First commands
Run from the extracted package root:

```sh
node scripts/test_recommender.mjs
node scripts/recommend.mjs
```

Optional ML: `python -m pip install -r scripts/requirements_ml.txt` then `python scripts/ml_experiment.py`.
