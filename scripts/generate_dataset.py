"""Generate reproducible, fictional LiveMatch creator profiles. No real user data."""
import json
import random
from pathlib import Path

RANDOM_SEED = 20261110
rng = random.Random(RANDOM_SEED)
GAMES = ['Fortnite', 'Valorant', 'Minecraft', 'Apex Legends', 'Roblox', 'Rocket League', 'EA SPORTS FC', 'Call of Duty']
IRL = ['Just Chatting', 'Travel', 'Cooking', 'Fitness', 'Music', 'Art', 'Outdoor', 'Lifestyle', 'Events', 'Technology']
TYPES = ['gaming']*70 + ['irl']*70 + ['mixed']*60
rng.shuffle(TYPES)
LANGS = ['English', 'Spanish', 'French', 'Portuguese', 'German']
ZONES = ['Europe/Dublin','Europe/London','Europe/Berlin','America/New_York','America/Los_Angeles','America/Toronto','America/Sao_Paulo','Asia/Tokyo']
COLLAB = ['Duo Stream','Community Challenge','Co-op Gaming','IRL Event','Just Chatting','Creative Project','Travel Stream','Cooking Session']
BANDS = ['0-50', '51-250', '251-1000', '1000+']
all_rows = []
for i, kind in enumerate(TYPES, start=1):
    games = rng.sample(GAMES, rng.randint(1, 3)) if kind in ('gaming','mixed') else []
    irl = rng.sample(IRL, rng.randint(1, 3)) if kind in ('irl','mixed') else []
    interests = games + irl
    langs = rng.sample(LANGS, 1 if rng.random() < .85 else 2)
    chosen_days = sorted(rng.sample(range(7), rng.randint(2,4)))
    availability = []
    for day in chosen_days:
        start = rng.choice([9, 12, 15, 17, 18, 19, 20, 22])
        duration = rng.choice([2,3,4])
        availability.append({'dayOfWeek': day, 'startLocal': f'{start:02d}:00', 'endLocal': f'{(start+duration)%24:02d}:00'})
    band = rng.choice(BANDS)
    profile = {
        'creatorId': f'syn_{i:04d}', 'displayName': f'FictionalCreator{i:04d}', 'dataOrigin': 'synthetic',
        'contentType': kind, 'games': games, 'irlTopics': irl, 'contentCategories': interests,
        'languages': langs, 'timeZone': rng.choice(ZONES), 'weeklyAvailability': availability,
        'collaborationPreferences': rng.sample(COLLAB, rng.randint(1,3)),
        'audienceBand': band,
        'bio': 'I livestream ' + ', '.join(interests) + '. Interested in ' + ', '.join(rng.sample(COLLAB, 2)) + '.',
        'discoveryOptIn': True
    }
    all_rows.append(profile)
output = Path(__file__).resolve().parent.parent / 'data' / 'livematch_synthetic_200_creators.json'
output.write_text(json.dumps(all_rows, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
print('Saved', len(all_rows), 'profiles to', output, 'with seed', RANDOM_SEED)
print({k: TYPES.count(k) for k in ['gaming','irl','mixed']})
