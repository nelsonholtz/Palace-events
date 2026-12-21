import React from "react";
import CalendarButton from "./CalendarButton";
import AttendButton from "./AttendButton";
import { getGenreColour, genreLabel } from "../utils/eventColours";
import "../css/GenreCard.css";

export default function GenreCard({
  genre,
  events,
  user,
  onEventDeleted,
  showModal,
}) {
  const colour = getGenreColour(genre);

  const formatTimeRange = (start, end) => {
    if (!start) return "Time not specified";
    const startTime = start.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    if (
      !end ||
      (start.toDateString() === end.toDateString() &&
        start.getTime() === end.getTime())
    ) {
      return startTime;
    }
    if (start.toDateString() === end.toDateString()) {
      const endTime = end.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      return `${startTime} – ${endTime}`;
    }
    const fmt = (d) =>
      d.toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    return `${fmt(start)} – ${fmt(end)}`;
  };

  const handleDelete = async (event) => {
    showModal(
      "Delete Event",
      `Are you sure you want to delete "${event.title}"? This action cannot be undone.`,
      [
        { label: "Delete", type: "danger", action: "delete" },
        { label: "Cancel", type: "secondary", action: "cancel" },
      ],
      async (action) => {
        if (action !== "delete") return;
        try {
          const { deleteDoc, doc } = await import("firebase/firestore");
          const { db } = await import("../firebase/firebase");
          await deleteDoc(doc(db, "events", event.id));
          if (onEventDeleted) onEventDeleted();
          showModal(
            "Event Deleted",
            "The event has been successfully deleted.",
            [{ label: "OK", type: "primary", action: "ok" }],
          );
        } catch (error) {
          showModal(
            "Delete Failed",
            `Failed to delete event: ${error.message}`,
            [{ label: "OK", type: "primary", action: "ok" }],
          );
        }
      },
    );
  };

  return (
    <section className="genre-card" style={{ borderLeftColor: colour.border }}>
      <h2 className="genre-header" style={{ color: colour.text }}>
        <span className="genre-header-dot" style={{ background: colour.dot }} />
        {genreLabel(genre)}
        <span className="genre-header-count">{events.length}</span>
      </h2>

      <ul className="genre-events">
        {events.map((event) => (
          <li key={event.id} className="event-item">
            <div className="event-content">
              <h3>{event.title}</h3>
              <p className="event-meta">
                {event.start?.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
                {event.end &&
                  event.end.toDateString() !== event.start.toDateString() &&
                  ` – ${event.end.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
              </p>
              <p className="event-meta">
                {formatTimeRange(event.start, event.end)}
              </p>
              <p className="event-meta">{event.location || "Location TBD"}</p>
              {event.description && (
                <p className="event-desc">{event.description}</p>
              )}
              {event.link && (
                <a
                  className="event-link"
                  href={event.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  More info ↗
                </a>
              )}
            </div>

            <div className="event-actions">
              <AttendButton event={event} user={user} showModal={showModal} />
              <CalendarButton event={event} />
              {user && event.userId === user.uid && (
                <button
                  onClick={() => handleDelete(event)}
                  className="delete-btn"
                >
                  Delete
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
