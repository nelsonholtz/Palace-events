import React, { useState } from "react";
import { Icon } from "./icons/Icons";
import { getGenreColour, genreLabel } from "../utils/eventColours";
import "../css/ProfileEventCard.css";

const fmtLong = (date) =>
  date
    ? date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";
const fmtTime = (date) =>
  date
    ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";

export default function ProfileEventCard({
  event,
  onRemoveRSVP,
  isExpanded,
  onToggleDetails,
}) {
  const [isRemoving, setIsRemoving] = useState(false);
  const colour = getGenreColour(event.genre);

  const handleRemoveClick = async () => {
    setIsRemoving(true);
    try {
      await onRemoveRSVP(event.id, event.title);
    } finally {
      setIsRemoving(false);
    }
  };

  const themeStyle = {
    "--genre-bg": colour.background,
    "--genre-text": colour.text,
    "--genre-border": colour.border,
    "--genre-dot": colour.dot,
  };

  return (
    <article className="profile-event-card" style={themeStyle}>
      {/* Coloured header band */}
      <div className="profile-event-band" aria-hidden="true" />

      {/* Summary row: date badge + title (+ meta when collapsed) + toggle */}
      <div className="profile-event-summary">
        <span
          className="profile-event-date"
          style={{ background: colour.chipBg, color: colour.chipText }}
        >
          <span className="profile-event-month">
            {event.start
              ? event.start.toLocaleDateString("en-US", { month: "short" })
              : "—"}
          </span>
          <span className="profile-event-day">
            {event.start ? event.start.getDate() : "?"}
          </span>
        </span>

        <div className="profile-event-text">
          <h3 className="profile-event-title">{event.title}</h3>
          {!isExpanded && (
            <p className="profile-event-meta">
              <span className="profile-event-meta-item">
                <Icon name="clock" className="icon" />
                {fmtTime(event.start)}
              </span>
              <span className="profile-event-meta-item">
                <Icon name="pin" className="icon" />
                {event.location || "Location TBD"}
              </span>
            </p>
          )}
        </div>

        <button
          onClick={() => onToggleDetails(event.id)}
          className="profile-event-toggle"
          aria-expanded={isExpanded}
        >
          {isExpanded ? "Less details" : "More details"}
          <Icon name={isExpanded ? "left" : "arrow"} className="icon" />
        </button>
      </div>

      {/* Expanded body */}
      {isExpanded && (
        <div className="profile-event-expanded">
          <div className="profile-event-facts">
            <span className="profile-event-fact">
              <Icon name="calendar" className="icon" />
              <span>{fmtLong(event.start)}</span>
            </span>
            <span className="profile-event-fact">
              <Icon name="clock" className="icon" />
              <span>
                {fmtTime(event.start)}
                {event.end ? ` – ${fmtTime(event.end)}` : ""}
              </span>
            </span>
            <span className="profile-event-fact">
              <Icon name="pin" className="icon" />
              <span>{event.location || "Location TBD"}</span>
            </span>
            {event.description && (
              <span className="profile-event-fact profile-event-fact--desc">
                <Icon name="note" className="icon" />
                <span>{event.description}</span>
              </span>
            )}
          </div>

          {!event.description && (
            <p className="profile-event-empty">
              No additional information was provided for this event.
            </p>
          )}

          <div className="profile-event-footer">
            <span className="profile-event-chip">
              <span className="profile-event-chip-dot" aria-hidden="true" />
              {genreLabel(event.genre)}
            </span>
            <button
              onClick={handleRemoveClick}
              disabled={isRemoving}
              className="profile-event-remove"
              title="Remove RSVP"
              aria-label={`Remove RSVP for ${event.title}`}
            >
              {isRemoving ? "Removing…" : "Remove"}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
