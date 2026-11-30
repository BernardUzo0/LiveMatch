"""Small additional REAL unsupervised-ML experiment (not a trained recommender).

Runs TF-IDF text encoding and K-Means clustering of synthetic creator bios.
It helps test whether clustering creates meaningful creator groups. Clusters
are not ground truth compatibility labels and do not guarantee better matches.
"""
import json
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

path = Path(__file__).resolve().parent.parent/'data'/'livematch_synthetic_200_creators.json'
rows = json.loads(path.read_text(encoding='utf-8'))
texts = [p['bio'] for p in rows]
vectorizer = TfidfVectorizer(ngram_range=(1,2), min_df=2, stop_words='english')
X = vectorizer.fit_transform(texts)
for k in [3,5,8]:
    model=KMeans(n_clusters=k, random_state=20261110, n_init=10)
    labels=model.fit_predict(X)
    print('k=',k,'cluster_sizes=', [sum(labels==x) for x in range(k)],
          'silhouette=', round(silhouette_score(X,labels),3))
print('Caution: silhouette measures cluster separation, NOT recommendation relevance.')
