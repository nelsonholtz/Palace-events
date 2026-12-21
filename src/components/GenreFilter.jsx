import React, { useEffect, useRef, useState } from "react";
import { Icon } from "./icons/Icons";
import { getGenreColour, genreLabel, GENRE_ORDER } from "../utils/eventColours";

const ALL = "all";

export default function GenreFilter({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const select = (next) => {
    onChange(next);
    setOpen(false);
  };

  const currentColour = value === ALL ? null : getGenreColour(value);
  const currentLabel = value === ALL ? "All events" : genreLabel(value);

  return (
    <div className="genre-filter" ref={rootRef}>
      <button
        type="button"
        className="genre-filter-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className={`genre-filter-dot ${
            value === ALL ? "genre-filter-dot-all" : ""
          }`}
          style={currentColour ? { background: currentColour.dot } : undefined}
        />
        <span className="genre-filter-label">{currentLabel}</span>
        <Icon
          name={open ? "left" : "arrow"}
          className="icon genre-filter-caret"
        />
      </button>

      {open && (
        <ul
          className="genre-filter-menu"
          role="listbox"
          aria-label="Filter by genre"
        >
          <li>
            <button
              type="button"
              role="option"
              aria-selected={value === ALL}
              className={`genre-filter-option ${value === ALL ? "active" : ""}`}
              onClick={() => select(ALL)}
            >
              <span className="genre-filter-dot genre-filter-dot-all" />
              <span>All events</span>
              {value === ALL && (
                <Icon name="check" className="icon genre-filter-check" />
              )}
            </button>
          </li>
          {GENRE_ORDER.map((g) => {
            const c = getGenreColour(g);
            const active = value === g;
            return (
              <li key={g}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`genre-filter-option ${active ? "active" : ""}`}
                  onClick={() => select(g)}
                >
                  <span
                    className="genre-filter-dot"
                    style={{ background: c.dot }}
                  />
                  <span>{genreLabel(g)}</span>
                  {active && (
                    <Icon name="check" className="icon genre-filter-check" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
