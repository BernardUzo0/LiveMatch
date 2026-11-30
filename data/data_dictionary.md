# LiveMatch prototype dataset — data dictionary

**Data origin:** 200 entirely fictional, reproducibly generated creator profiles, seed `20261110`. **Not Twitch API data.** The generated profiles are designed for software tests, not for claiming recommendation relevance among real people.

| Field | Type | Description | Provenance |
|---|---|---|---|
| creatorId | string | Unique test identifier (`syn_0001` etc.) | Synthetic |
| displayName | string | Clearly fictional profile name | Synthetic |
| dataOrigin | string | Always `synthetic` | Synthetic |
| contentType | gaming / irl / mixed | Broad content class | Synthetic |
| games | string[] | Gaming interests (empty for IRL-only creators) | Synthetic |
| irlTopics | string[] | IRL interests (empty for gaming-only creators) | Synthetic |
| contentCategories | string[] | Union of games and IRL topics | Derived synthetic |
| languages | string[] | Preferred communication languages | Synthetic |
| timeZone | IANA zone | Preferred local scheduling time zone | Synthetic |
| weeklyAvailability | array | `{dayOfWeek:0..6, startLocal, endLocal}`; 0=Monday, 6=Sunday | Synthetic |
| collaborationPreferences | string[] | Preferred formats for collaboration | Synthetic |
| audienceBand | string | Fictional audience category | Synthetic |
| bio | string | Fictional free-text description | Synthetic |
| discoveryOptIn | boolean | Whether a profile is eligible for matching | Synthetic |

**Schedule semantics:** all availability is a *local weekly preference*, not observed Twitch activity; if `endLocal <= startLocal`, the window ends the following local day. In implementation, resolve every slot against future calendar dates using its IANA time zone, taking DST changes into account.

**Compatibility and validation:** profile fields should be validated; anonymise any future real evaluations; keep user-entered preferences separate from Twitch API data. Never assign invented tags or preferences to real Twitch user identities.

**Future real-world sources to inspect:** Stanford SNAP Twitch Social Networks (2018), TwitchDataset by Luana Assis (2024), and UCSD Twitch interaction data. These do not provide all the fields above; field-by-field matching and lawful reuse must be checked.
