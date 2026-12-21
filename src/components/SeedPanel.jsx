import React, { useState } from "react";
import { Icon } from "./icons/Icons";
import { seedEvents, clearSeededEvents } from "../utils/seedEvents";

/**
 * TEMPORARY dev tool — remove this component and its usage on ProfilePage
 * once the calendar has enough data to look good.
 */
export default function SeedPanel() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const run = async (fn, verb) => {
    setBusy(true);
    setStatus("");
    setError("");
    try {
      const result = await fn();
      if (verb === "seed") {
        setStatus(`Seeded ${result.count} events across ~4 months.`);
      } else {
        setStatus(`Removed ${result.removed} seeded events.`);
      }
    } catch (e) {
      console.error(e);
      setError(e.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="seed-panel" aria-label="Demo data tools">
      <div className="seed-panel-head">
        <span className="seed-panel-kicker">
          <Icon name="spark" className="icon" /> Dev tool
        </span>
        <h2>Demo events</h2>
      </div>
      <p className="seed-panel-desc">
        Writes ~70 sample arts-community events from one month back to four
        months forward into Firestore. Staff-only. Run “Seed” to replace
        existing seeded events, or “Clear” to remove them. RSVP to any of them
        from the calendar like a normal event.
      </p>

      <div className="seed-panel-actions">
        <button
          type="button"
          className="btn-primary"
          disabled={busy}
          onClick={() => run(seedEvents, "seed")}
        >
          {busy ? "Working…" : "Seed demo events"}
        </button>
        <button
          type="button"
          className="btn-secondary"
          disabled={busy}
          onClick={() => run(clearSeededEvents, "clear")}
        >
          Clear seeded events
        </button>
      </div>

      {status && (
        <p className="seed-panel-status" role="status">
          {status}
        </p>
      )}
      {error && (
        <p className="seed-panel-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
