import React from "react";
import { Icon } from "./icons/Icons";
import { getGenreColour, genreLabel } from "../utils/eventColours";

// CHANGED: month only (was month + day) — fixes "Dec 23 / 23"
const fmtMonth = (date) =>
  date ? date.toLocaleDateString("en-US", { month: "short" }) : "";
const fmtNum = (date) => (date ? date.getDate() : "");
const fmtTime = (date) =>
  date
    ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "";

export default function EventRows({ events, onOpen, savedIds }) {
  return (
    <ul className="event-rows">
      {events.map((event) => {
        const colour = getGenreColour(event.genre);
        const isSaved = savedIds?.has(event.id);
        return (
          <li key={event.id}>
            <button
              type="button"
              className="event-row"
              onClick={() => onOpen(event)}
            >
              <span
                className="event-row-date"
                style={{ background: colour.chipBg, color: colour.chipText }}
              >
                <span className="event-row-month">{fmtMonth(event.start)}</span>
                <span className="event-row-day">{fmtNum(event.start)}</span>
              </span>
              <span className="event-row-body">
                <span className="event-row-title">{event.title}</span>
                <span className="event-row-meta">
                  {fmtTime(event.start)}
                  {event.location ? <> · {event.location}</> : null}
                  {event.genre ? <> · {genreLabel(event.genre)}</> : null}
                </span>
              </span>
              {isSaved && (
                <Icon name="check" className="icon event-row-check" />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
