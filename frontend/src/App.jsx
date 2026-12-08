import { useEffect, useState } from "react";
import Pitches from "./components/Pitches";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

// change a score into a percentage
function percentage(value) {
  return `${Math.round(Number(value || 0) * 100)}%`;
}

function App() {
  // store all creator profiles
  const [creators, setCreators] = useState([]);

  // store the creator search
  const [search, setSearch] = useState("");

  // store the opened profile
  const [selectedCreator, setSelectedCreator] = useState(null);

  // store the creator being matched
  const [selectedCreatorId, setSelectedCreatorId] = useState("");

  // choose the matching algorithm
  const [method, setMethod] = useState("weighted");

  // store the recommended creators
  const [matches, setMatches] = useState([]);

  // store loading and error messages
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchesError, setMatchesError] = useState("");

  // load creator profiles from mongodb
  useEffect(() => {
    async function loadCreators() {
      try {
        const response = await fetch(`${API_URL}/api/creators`);

        if (!response.ok) {
          throw new Error("could not load creators");
        }

        const data = await response.json();

        setCreators(data);

        // select the first creator
        if (data.length > 0) {
          setSelectedCreatorId(data[0].creatorId);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadCreators();
  }, []);

  // load new matches when the creator or method changes
  useEffect(() => {
    if (!selectedCreatorId) {
      return;
    }

    const controller = new AbortController();

    async function loadMatches() {
      setMatchesLoading(true);
      setMatchesError("");
      setMatches([]);

      try {
        const url =
          `${API_URL}/api/recommendations/` +
          `${encodeURIComponent(selectedCreatorId)}` +
          `?method=${method}`;

        const response = await fetch(url, {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error("could not load recommendations");
        }

        const data = await response.json();

        setMatches(data.matches || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setMatchesError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setMatchesLoading(false);
        }
      }
    }

    loadMatches();

    // cancel the old request when selection changes
    return () => controller.abort();
  }, [selectedCreatorId, method]);

  // find the selected creator
  const currentCreator = creators.find(
    (creator) => creator.creatorId === selectedCreatorId
  );

  // filter the creator directory
  const filteredCreators = creators.filter((creator) => {
    const details = [
      creator.displayName,
      creator.contentType,
      ...(creator.games || []),
      ...(creator.irlTopics || []),
      ...(creator.languages || [])
    ];

    return details
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  // display the first 12 search results
  const visibleCreators = filteredCreators.slice(0, 12);

  // open the creator profile at the top
  const openCreatorProfile = (creator) => {
    if (!creator) return;

    setSelectedCreator(creator);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app">
      {/* main navigation */}
      <nav className="navbar">
        <h2>LiveMatch</h2>
        <span>Creator Collaboration Platform</span>
      </nav>

{/* show the selected creator at the top */}
{selectedCreator && (
  <section className="top-profile container">
    <div className="top-profile-header">
      <div>
        <div className="avatar">
          {selectedCreator.displayName?.charAt(0) || "C"}
        </div>

        <h2>{selectedCreator.displayName}</h2>

        <span className="tag">
          {selectedCreator.contentType}
        </span>
      </div>

      {/* close the creator profile */}
      <button onClick={() => setSelectedCreator(null)}>
        Close Profile
      </button>
    </div>

    <p>{selectedCreator.bio || "No biography added."}</p>

    {/* show creator information */}
    <div className="top-profile-details">
      <p>
        <strong>Games:</strong>{" "}
        {selectedCreator.games?.join(", ") || "None"}
      </p>

      <p>
        <strong>IRL Interests:</strong>{" "}
        {selectedCreator.irlTopics?.join(", ") || "None"}
      </p>

      <p>
        <strong>Languages:</strong>{" "}
        {selectedCreator.languages?.join(", ") || "Not set"}
      </p>

      <p>
        <strong>Time Zone:</strong>{" "}
        {selectedCreator.timeZone}
      </p>

      <p>
        <strong>Collaboration Preferences:</strong>{" "}
        {selectedCreator.collaborationPreferences?.join(", ") ||
          "Not set"}
      </p>

      <p>
        <strong>Availability Slots:</strong>{" "}
        {selectedCreator.weeklyAvailability?.length || 0}
      </p>
    </div>
  </section>
)}

      {/* homepage heading */}
      <header className="hero">
        <h1>Find Your Next Collaboration</h1>
        <p>
          Discover gaming and IRL livestream creators
          using compatibility-based recommendations.
        </p>
      </header>

      <main className="container">
        {/* dashboard statistics */}
        <section className="stats">
          <div className="stat">
            <h2>{creators.length}</h2>
            <p>Creator Profiles</p>
          </div>

          <div className="stat">
            <h2>2</h2>
            <p>Ranking Methods</p>
          </div>

          <div className="stat">
            <h2>5</h2>
            <p>Top Recommendations</p>
          </div>
        </section>

        {/* recommendation system */}
        <section className="recommendations">
          <h2>Ranked Creator Recommendations</h2>

          <p>
            Choose a creator and compare the recommended matches
            using different algorithms.
          </p>

          {/* matching controls */}
          <div className="recommendation-controls">
            <div className="control-group">
              <label htmlFor="creator-select">
                Select Your Creator Profile
              </label>

              <select
                id="creator-select"
                value={selectedCreatorId}
                onChange={(e) =>
                  setSelectedCreatorId(e.target.value)
                }
              >
                {creators.map((creator) => (
                  <option
                    key={creator.creatorId}
                    value={creator.creatorId}
                  >
                    {creator.displayName} - {creator.contentType}
                  </option>
                ))}
              </select>
            </div>

            <div className="control-group">
              <label>Recommendation Method</label>

              <div className="method-buttons">
                <button
                  className={
                    method === "jaccard" ? "active" : ""
                  }
                  aria-pressed={method === "jaccard"}
                  onClick={() => setMethod("jaccard")}
                >
                  Jaccard
                </button>

                <button
                  className={
                    method === "weighted" ? "active" : ""
                  }
                  aria-pressed={method === "weighted"}
                  onClick={() => setMethod("weighted")}
                >
                  Weighted
                </button>
              </div>
            </div>
          </div>

          {/* selected creator information */}
          {currentCreator && (
            <div className="current-creator">
              <h3>
                Matching for {currentCreator.displayName}
              </h3>

              <p>
                <strong>Content:</strong>{" "}
                {currentCreator.contentCategories?.join(", ")}
              </p>

              <p>
                <strong>Languages:</strong>{" "}
                {currentCreator.languages?.join(", ")}
              </p>

              <p>
                <strong>Time Zone:</strong>{" "}
                {currentCreator.timeZone}
              </p>
            </div>
          )}

          {/* recommendation results */}
          <h3>Top 5 Compatible Creators</h3>

          {matchesLoading && (
            <p>Calculating recommendations...</p>
          )}

          {matchesError && (
            <p className="error">{matchesError}</p>
          )}

          <div className="matches-grid">
            {!matchesLoading &&
              matches.map((match, index) => {
                // find the full matched profile
                const profile = creators.find(
                  (creator) =>
                    creator.creatorId === match.creatorId
                );

                // store the individual matching scores
                const factors = [
                  {
                    label: "Content Interests",
                    value: match.components?.content
                  },
                  {
                    label: "Schedule Overlap",
                    value: match.components?.schedule
                  },
                  {
                    label: "Audience Size",
                    value: match.components?.audience
                  },
                  {
                    label: "Language",
                    value: match.components?.language
                  },
                  {
                    label: "Collaboration Preferences",
                    value: match.components?.collab
                  }
                ];

                return (
                  <article
                    className="match-card"
                    key={match.creatorId}
                  >
                    <div className="match-heading">
                      <div>
                        <span className="rank">
                          Rank #{index + 1}
                        </span>

                        <h3>
                          {match.displayName ||
                            profile?.displayName ||
                            match.creatorId}
                        </h3>

                        <span className="tag">
                          {profile?.contentType || "Creator"}
                        </span>
                      </div>

                      <div className="score-box">
                        <strong>
                          {percentage(match.score)}
                        </strong>
                        <span>Match Score</span>
                      </div>
                    </div>

                    <p>
                      <strong>Interests:</strong>{" "}
                      {profile?.contentCategories?.join(", ") ||
                        "Not set"}
                    </p>

                    <p>
                      <strong>Languages:</strong>{" "}
                      {profile?.languages?.join(", ") ||
                        "Not set"}
                    </p>

                    {/* show the weighted score breakdown */}
                    {method === "weighted" &&
                      match.components && (
                        <div className="score-breakdown">
                          <h4>Compatibility Breakdown</h4>

                          {factors.map((factor) => (
                            <div
                              className="score-factor"
                              key={factor.label}
                            >
                              <span>{factor.label}</span>
                              <strong>
                                {percentage(factor.value)}
                              </strong>
                            </div>
                          ))}
                        </div>
                      )}

                    {/* explain the jaccard baseline */}
                    {method === "jaccard" && (
                      <p className="method-note">
                        This score compares shared content
                        interests only.
                      </p>
                    )}

                    <button
                      onClick={() => openCreatorProfile(profile)}
                      disabled={!profile}
                    >
                      View Profile
                    </button>
                  </article>
                );
              })}
          </div>

          <p className="method-note">
            These are algorithm scores based on synthetic
            profiles, not validated collaboration success rates.
          </p>
        </section>
        
        {/* show written pitches for the selected creator */}
        <Pitches
          creators={creators}
          currentCreatorId={selectedCreatorId}
        />

        {/* original creator search */}
        <section className="discover">
          <h2>Browse All Creators</h2>

          <p>
            Search creator profiles by name, interest or language.
          </p>

          <input
            type="text"
            placeholder="Search creators..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </section>

        {loading && <p>Loading creators...</p>}
        {error && <p className="error">{error}</p>}

        {/* creator directory */}
        <section className="creator-grid">
          {visibleCreators.map((creator) => (
            <div
              className="creator-card"
              key={creator.creatorId}
            >
              <div className="avatar">
                {creator.displayName?.charAt(0) || "C"}
              </div>

              <h3>{creator.displayName}</h3>

              <span className="tag">
                {creator.contentType}
              </span>

              <p>
                <strong>Games:</strong>{" "}
                {creator.games?.join(", ") || "None"}
              </p>

              <p>
                <strong>IRL Interests:</strong>{" "}
                {creator.irlTopics?.join(", ") || "None"}
              </p>

              <p>
                <strong>Languages:</strong>{" "}
                {creator.languages?.join(", ") || "Not set"}
              </p>

              <button
                onClick={() => openCreatorProfile(creator)}
              >
                View Profile
              </button>
            </div>
          ))}
        </section>

        {!loading && !error && filteredCreators.length === 0 && (
          <p>No creators found.</p>
        )}

        {!loading && !error && filteredCreators.length > 12 && (
          <p className="results">
            Showing 12 of {filteredCreators.length} creators
          </p>
        )}
      </main>
    </div>
  );
}

export default App;
