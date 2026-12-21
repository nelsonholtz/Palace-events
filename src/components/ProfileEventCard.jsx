import React, { useState } from "react";
import { Icon } from "./icons/Icons";
import { getGenreColour, genreLabel } from "../utils/eventColours";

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

  const dateLine = event.start
    ? event.start.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Date TBD";

  const timeLine = event.start
    ? event.start.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }) +
      (event.end && event.end.toDateString() === event.start.toDateString()
        ? ` – ${event.end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
        : "")
    : "";

  return (
    <article className="profile-event-card">
      <div className="profile-event-top">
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

        <div className="profile-event-body">
          <h3>{event.title}</h3>
          <p className="profile-event-meta">
            <Icon name="calendar" className="icon" /> {dateLine}
            {timeLine ? (
              <>
                <span aria-hidden="true"> · </span>
                <Icon name="clock" className="icon" /> {timeLine}
              </>
            ) : null}
          </p>
          {event.location && (
            <p className="profile-event-meta">
              <Icon name="pin" className="icon" /> {event.location}
            </p>
          )}
          <span
            className="profile-event-genre"
            style={{ background: colour.chipBg, color: colour.chipText }}
          >
            {genreLabel(event.genre)}
          </span>
        </div>

        <button
          onClick={handleRemoveClick}
          disabled={isRemoving}
          className="profile-event-remove"
          title="Remove RSVP"
          aria-label={`Remove RSVP for ${event.title}`}
        >
          <Icon name="close" className="icon" />
        </button>
      </div>

      <div className="profile-event-actions">
        <button
          onClick={() => onToggleDetails(event.id)}
          className="profile-event-toggle"
          aria-expanded={isExpanded}
        >
          {isExpanded ? "Less details" : "More details"}
          <Icon name={isExpanded ? "left" : "arrow"} className="icon" />
        </button>
      </div>

      {isExpanded && (
        <div className="profile-event-expanded">
          {event.description && (
            <div className="profile-event-block">
              <strong>About this event</strong>
              <p>{event.description}</p>
            </div>
          )}

          {event.link && (
            <div className="profile-event-block">
              <strong>More information</strong>
              <a
                href={event.link}
                target="_blank"
                rel="noopener noreferrer"
                className="profile-event-link"
              >
                Visit event page ↗
              </a>
            </div>
          )}

          {!event.description && !event.link && (
            <p className="profile-event-empty">
              No additional information was provided for this event.
            </p>
          )}
        </div>
      )}
    </article>
  );
}
