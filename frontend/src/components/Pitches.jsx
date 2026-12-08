import { useEffect, useState } from "react";
import "./Pitches.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

function Pitches({ creators, currentCreatorId }) {
  // store the recipient and message
  const [recipientId, setRecipientId] = useState("");
  const [message, setMessage] = useState("");

  // store the inbox and sent messages
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [activeTab, setActiveTab] = useState("received");

  // store loading and status messages
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // show the selected creator's name
  function creatorName(id) {
    return creators.find((creator) => creator.creatorId === id)
      ?.displayName || id;
  }

  // get the inbox and sent pitches
  useEffect(() => {
    if (!currentCreatorId) return;

    const controller = new AbortController();

    async function loadPitches() {
      setLoading(true);
      setError("");
      setSuccess("");
      setReceived([]);
      setSent([]);
      setRecipientId("");

      try {
        const response = await fetch(
          `${API_URL}/api/pitches?creatorId=${encodeURIComponent(currentCreatorId)}`,
          { signal: controller.signal }
        );

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "could not load pitches");
        }

        setReceived(data.received || []);
        setSent(data.sent || []);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadPitches();
    return () => controller.abort();
  }, [currentCreatorId]);

  // send a written pitch to another creator
  async function sendPitch(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!currentCreatorId || !recipientId) {
      setError("please select both creators");
      return;
    }

    setSending(true);

    try {
      const response = await fetch(`${API_URL}/api/pitches`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: currentCreatorId,
          recipientId,
          message
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "could not send the pitch");
      }

      setSent((previous) => [data, ...previous]);
      setMessage("");
      setSuccess("demo pitch saved successfully");
      setActiveTab("received");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  const availableRecipients = creators.filter(
    (creator) => creator.creatorId !== currentCreatorId &&
      creator.dataOrigin === "synthetic" &&
      creator.discoveryOptIn === true
  );

// show all pitch activity in the inbox
const inboxPitches = [...received, ...sent].sort(
  (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
);

// keep the sent tab separate
const visiblePitches =
  activeTab === "received" ? inboxPitches : sent;
  return (
    <section className="pitches" id="pitches">
      <h2>Written Collaboration Pitches</h2>
      <p>
        Send and view test proposals between fictional creators.
        This is a demo feature, not private messaging.
      </p>

      <div className="pitch-demo-note">
        <strong>Demo profile:</strong>{" "}
        {currentCreatorId ? creatorName(currentCreatorId) : "none selected"}
        <p>Change your profile using the creator selector above.</p>
      </div>

      {/* send a new pitch */}
      <form className="pitch-form" onSubmit={sendPitch}>
        <h3>Send a Collaboration Pitch</h3>

        <label htmlFor="pitch-recipient">Send to</label>
        <select
          id="pitch-recipient"
          value={recipientId}
          onChange={(event) => setRecipientId(event.target.value)}
          required
        >
          <option value="">Choose a creator</option>
          {availableRecipients.map((creator) => (
            <option key={creator.creatorId} value={creator.creatorId}>
              {creator.displayName}
            </option>
          ))}
        </select>

        <label htmlFor="pitch-message">Your proposal</label>
        <textarea
          id="pitch-message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Hi! Would you like to collaborate on a stream next weekend?"
          minLength={10}
          maxLength={1000}
          rows={4}
          required
        />
        <small>{message.length} / 1000 characters</small>

        <button
          type="submit"
          disabled={sending || !currentCreatorId || !recipientId || message.trim().length < 10}
        >
          {sending ? "Sending..." : "Send Pitch"}
        </button>
      </form>

      {error && <p className="pitch-error" role="alert">{error}</p>}
      {success && <p className="pitch-success" role="status">{success}</p>}

      {/* show received and sent pitches */}
      <div className="pitch-tabs">
        <button
          type="button"
          className={activeTab === "received" ? "active" : ""}
          onClick={() => setActiveTab("received")}
        >
          Inbox ({inboxPitches.length})
        </button>
        <button
          type="button"
          className={activeTab === "sent" ? "active" : ""}
          onClick={() => setActiveTab("sent")}
        >
          Sent ({sent.length})
        </button>
      </div>

      {loading && <p>Loading pitches...</p>}
      {!loading && visiblePitches.length === 0 && (
        <p>No {activeTab === "received" ? "received" : "sent"} pitches yet.</p>
      )}

      <div className="pitch-list">
        {!loading && visiblePitches.map((pitch) => (
          <article className="pitch-card" key={pitch._id}>

    {/* show who sent the pitch */}
    <h4>
        Sent from: {creatorName(pitch.senderId)}
    </h4>

    {/* show who received the pitch */}
    <p>
        Sent to: {creatorName(pitch.recipientId)}
    </p>

            <p>{pitch.message}</p>
            <small>{new Date(pitch.createdAt).toLocaleString()}</small>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Pitches;
