
import { useEffect, useState } from "react";

function App() {
  // store the creators from mongodb
  const [creators, setCreators] = useState([]);

  // store the search text
  const [search, setSearch] = useState("");

  // store the selected creator
  const [selectedCreator, setSelectedCreator] = useState(null);

  // check if the creators are loading
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // get creators from the backend
  useEffect(() => {
    async function loadCreators() {
      try {
        const response = await fetch(
          "http://localhost:5000/api/creators"
        );

        if (!response.ok) {
          throw new Error("could not load creators");
        }

        const data = await response.json();
        setCreators(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadCreators();
  }, []);

  // search through creator profiles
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

  // show the first 12 matching creators
  const visibleCreators = filteredCreators.slice(0, 12);

  return (
    <div className="app">
      {/* main navigation */}
      <nav className="navbar">
        <h2>LiveMatch</h2>
        <span>Creator Collaboration Platform</span>
      </nav>

      {/* dashboard heading */}
      <header className="hero">
        <h1>Find Your Next Collaboration</h1>
        <p>
          Discover gaming and IRL livestream creators
          with similar interests and preferences.
        </p>
      </header>

      <main className="container">
        {/* dataset information */}
        <section className="stats">
          <div className="stat">
            <h2>{creators.length}</h2>
            <p>Creator Profiles</p>
          </div>

          <div className="stat">
            <h2>Gaming & IRL</h2>
            <p>Content Categories</p>
          </div>

          <div className="stat">
            <h2>MongoDB</h2>
            <p>Database Connected</p>
          </div>
        </section>

        {/* creator search */}
        <section className="discover">
          <h2>Discover Creators</h2>
          <p>Search by name, content type, game or language.</p>

          <input
            type="text"
            placeholder="Search creators..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </section>

        {/* loading and error messages */}
        {loading && <p>Loading creators...</p>}
        {error && <p className="error">{error}</p>}

        {/* creator cards */}
        <section className="creator-grid">
          {visibleCreators.map((creator) => (
            <div className="creator-card" key={creator.creatorId}>
              <div className="avatar">
                {creator.displayName?.charAt(0) || "C"}
              </div>

              <h3>{creator.displayName}</h3>
              <span className="tag">{creator.contentType}</span>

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

              <button onClick={() => setSelectedCreator(creator)}>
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

        {/* selected creator profile */}
        {selectedCreator && (
          <section className="profile-details">
            <h2>{selectedCreator.displayName}</h2>

            <p>{selectedCreator.bio || "No biography added."}</p>

            <p>
              <strong>Content Type:</strong>{" "}
              {selectedCreator.contentType}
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

            <button onClick={() => setSelectedCreator(null)}>
              Close Profile
            </button>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
