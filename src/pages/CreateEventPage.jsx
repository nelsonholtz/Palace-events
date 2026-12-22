import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/firebase";
import {
  addDoc,
  collection,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { isUserStaff } from "../utils/userRoles";
import { Icon, Flower } from "../components/icons/Icons";
import { GENRE_ORDER, genreLabel, getGenreColour } from "../utils/eventColours";
import "../css/CreateEventPage.css";

const parseLocalDateTime = (value) => (value ? new Date(value) : null);

export default function CreateEventPage() {
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [location, setLocation] = useState("");
  const [genre, setGenre] = useState("music");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const user = auth.currentUser;
    if (!user) {
      setError("You must be signed in to create an event.");
      setLoading(false);
      return;
    }

    const staffCheck = await isUserStaff(user.uid);
    if (!staffCheck) {
      setError("Only staff members can create events.");
      setLoading(false);
      return;
    }

    const startDate = parseLocalDateTime(start);
    const endDate = parseLocalDateTime(end);

    if (!startDate || !endDate) {
      setError("Please enter valid start and end dates.");
      setLoading(false);
      return;
    }
    if (endDate <= startDate) {
      setError("The end time must be after the start time.");
      setLoading(false);
      return;
    }

    const newEvent = {
      title: title.trim(),
      start: Timestamp.fromDate(startDate),
      end: Timestamp.fromDate(endDate),
      location: location.trim(),
      genre,
      description: description.trim(),
      link: link.trim(),
      userId: user.uid,
      createdAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, "events"), newEvent);
      navigate("/");
    } catch (err) {
      console.error("Error saving event:", err);
      setError("Could not save the event. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const colour = getGenreColour(genre);

  return (
    <main className="page-shell">
      <div className="page-gradient-bg" aria-hidden="true" />
      <div className="page-shell-inner create-event-page">
        <header className="create-head">
          <div>
            <span className="create-kicker">
              <Icon name="spark" className="icon" /> New event
            </span>
            <h1>Create an event</h1>
            <p className="muted">
              Add it to the community calendar. Only staff can create events.
            </p>
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate(-1)}
          >
            <Icon name="left" className="icon" /> Back
          </button>
        </header>

        <form onSubmit={handleSubmit} className="create-form" noValidate>
          <div className="auth-brand" aria-hidden="true">
            <Flower className="auth-brand-flower" />
          </div>

          {error && (
            <div className="form-error" role="alert">
              <Icon name="close" className="icon" /> {error}
            </div>
          )}

          <div className="field">
            <label className="field-label" htmlFor="ev-title">
              Title <span className="req">*</span>
            </label>
            <input
              id="ev-title"
              type="text"
              className="field-input"
              placeholder="e.g. Saturday Art Walk"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label className="field-label" htmlFor="ev-start">
                Start <span className="req">*</span>
              </label>
              <input
                id="ev-start"
                type="datetime-local"
                className="field-input"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="ev-end">
                End <span className="req">*</span>
              </label>
              <input
                id="ev-end"
                type="datetime-local"
                className="field-input"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="ev-location">
              Location
            </label>
            <input
              id="ev-location"
              type="text"
              className="field-input"
              placeholder="Where should people go?"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="ev-genre">
              Genre
            </label>
            <div
              className="genre-picker"
              role="radiogroup"
              aria-label="Event genre"
            >
              {GENRE_ORDER.map((g) => {
                const c = getGenreColour(g);
                const active = genre === g;
                return (
                  <button
                    key={g}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    className={`genre-option ${active ? "active" : ""}`}
                    onClick={() => setGenre(g)}
                    disabled={loading}
                    style={
                      active
                        ? {
                            background: c.chipBg,
                            color: c.chipText,
                            borderColor: c.border,
                          }
                        : undefined
                    }
                  >
                    <span
                      className="genre-option-dot"
                      style={{ background: c.dot }}
                    />
                    {genreLabel(g)}
                  </button>
                );
              })}
            </div>
            <input type="hidden" id="ev-genre" value={genre} readOnly />
            <span
              className="genre-preview"
              style={{ background: colour.chipBg, color: colour.chipText }}
              aria-hidden="true"
            >
              Preview: {genreLabel(genre)}
            </span>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="ev-desc">
              Description
            </label>
            <textarea
              id="ev-desc"
              className="field-input field-textarea"
              placeholder="Tell people what to expect."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={5}
              disabled={loading}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="ev-link">
              Link <span className="optional">(optional)</span>
            </label>
            <input
              id="ev-link"
              type="url"
              className="field-input"
              placeholder="https://…"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Creating…
                </>
              ) : (
                <>
                  <Icon name="plus" className="icon" /> Create event
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
