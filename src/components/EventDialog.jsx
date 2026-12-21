import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "./icons/Icons";
import EventRows from "./EventRows";
import { getGenreColour, genreLabel } from "../utils/eventColours";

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

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="event-dialog-title"
      className="event-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="event-dialog-inner">
        <div className="event-dialog-top">
          {event ? (
            <span
              className="event-dialog-chip"
              style={{ background: colour.chipBg, color: colour.chipText }}
            >
              {genreLabel(event.genre)}
            </span>
          ) : (
            <span className="event-dialog-kicker">On the calendar</span>
          )}
          <button
            type="button"
            autoFocus
            aria-label="Close details"
            className="icon-btn"
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>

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

        {event ? (
          <>
            <div className="event-dialog-facts">
              <span>
                <Icon name="calendar" /> {fmtLong(event.start)}
              </span>
              <span>
                <Icon name="clock" /> {fmtTime(event.start)}
                {event.end ? ` – ${fmtTime(event.end)}` : ""}
              </span>
              <span>
                <Icon name="pin" /> {event.location || "Location TBD"}
              </span>
            </div>
            {event.description && (
              <p className="event-dialog-desc">{event.description}</p>
            )}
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
                    : "RSVP to this event"}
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
          </>
        ) : dayEvents?.length ? (
          <>
            <EventRows
              events={dayEvents}
              onOpen={onEvent}
              savedIds={rsvp.saved}
            />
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
          </>
        ) : (
          <p className="event-dialog-desc">No events on this day.</p>
        )}
      </div>
    </dialog>
  );
}
