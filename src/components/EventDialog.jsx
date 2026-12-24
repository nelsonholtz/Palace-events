import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "./icons/Icons";
import EventRows from "./EventRows";
import { getGenreColour, genreLabel } from "../utils/eventColours";
import "../css/EventDialog.css";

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

export default function EventDialog({
  event,
  day,
  dayEvents,
  dayKey,
  user,
  rsvp,
  onEvent,
  onClose,
}) {
  const dialogRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const el = dialogRef.current;
    if (el && !el.open) el.showModal();
    return () => {
      if (el?.open) el.close();
    };
  }, []);

  const isSaved = event ? rsvp.saved.has(event.id) : false;
  const colour = event ? getGenreColour(event.genre) : null;

  const handleRsvp = async () => {
    if (!event) return;
    await rsvp.toggle(event.id);
  };

  const themeStyle = colour
    ? {
        "--genre-bg": colour.background,
        "--genre-text": colour.text,
        "--genre-border": colour.border,
        "--genre-dot": colour.dot,
      }
    : undefined;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="event-dialog-title"
      className={`event-dialog${colour ? " event-dialog--genre" : ""}`}
      style={themeStyle}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="event-dialog-inner">
        {/* Coloured header band — just the close button (and day kicker) */}
        <div className="event-dialog-band">
          {!event && (
            <span className="event-dialog-kicker">On the calendar</span>
          )}
          <button
            type="button"
            autoFocus
            aria-label="Close details"
            className="event-dialog-close"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="event-dialog-body">
          <div className="event-dialog-title-row">
            <h2 id="event-dialog-title" className="event-dialog-title">
              {event
                ? event.title
                : day
                  ? day.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })
                  : ""}
            </h2>
          </div>

          {event ? (
            <>
              <div className="event-dialog-facts">
                <span className="event-dialog-fact">
                  <Icon name="calendar" />
                  <span>{fmtLong(event.start)}</span>
                </span>
                <span className="event-dialog-fact">
                  <Icon name="clock" />
                  <span>
                    {fmtTime(event.start)}
                    {event.end ? ` – ${fmtTime(event.end)}` : ""}
                  </span>
                </span>
                <span className="event-dialog-fact">
                  <Icon name="pin" />
                  <span>{event.location || "Location TBD"}</span>
                </span>
                {event.description && (
                  <span className="event-dialog-fact event-dialog-fact--desc">
                    <Icon name="note" />
                    <span>{event.description}</span>
                  </span>
                )}
              </div>

              {event.link && (
                <a
                  className="event-dialog-link"
                  href={event.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  More info ↗
                </a>
              )}

              {user && isSaved && (
                <p className="event-dialog-status" role="status">
                  You’re going! This event is in My profile.
                </p>
              )}
              {rsvp.error && (
                <p className="event-dialog-error" role="alert">
                  {rsvp.error}
                </p>
              )}

              <div className="event-dialog-footer">
                <span className="event-dialog-chip">
                  <span className="event-dialog-chip-dot" aria-hidden="true" />
                  {genreLabel(event.genre)}
                </span>
                {user ? (
                  <button
                    type="button"
                    disabled={rsvp.pending}
                    className={isSaved ? "btn-secondary" : "btn-primary"}
                    onClick={handleRsvp}
                  >
                    <Icon name={isSaved ? "check" : "bookmark"} />
                    {rsvp.pending
                      ? "Updating…"
                      : isSaved
                        ? "Cancel RSVP"
                        : "RSVP"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => navigate("/login")}
                  >
                    <Icon name="user" /> Sign in to RSVP
                  </button>
                )}
              </div>
            </>
          ) : dayEvents?.length ? (
            <>
              <EventRows
                events={dayEvents}
                onOpen={onEvent}
                savedIds={rsvp.saved}
              />
              <div className="event-dialog-footer">
                <button
                  type="button"
                  className="event-dialog-more"
                  onClick={() => {
                    onClose();
                    navigate(`/day/${dayKey}`);
                  }}
                >
                  Open full day view <Icon name="arrow" />
                </button>
              </div>
            </>
          ) : (
            <p className="event-dialog-desc">No events on this day.</p>
          )}
        </div>
      </div>
    </dialog>
  );
}
