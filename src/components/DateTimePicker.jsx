import React, { useState, useRef, useEffect, useMemo } from "react";
import { Icon } from "./icons/Icons";
import "../css/DateTimePicker.css";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const pad = (n) => String(n).padStart(2, "0");

const formatDisplay = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (isNaN(d)) return null;
  const dateStr = d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeStr = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${dateStr} · ${timeStr}`;
};

export default function DateTimePicker({
  id,
  value,
  onChange,
  disabled = false,
  placeholder = "Pick a date & time",
}) {
  const [open, setOpen] = useState(false);

  // Draft state — only committed when the user presses Confirm
  const [draftDate, setDraftDate] = useState(() =>
    value ? new Date(value) : null,
  );
  const [draftHour, setDraftHour] = useState(() =>
    value ? new Date(value).getHours() : 18,
  );
  const [draftMinute, setDraftMinute] = useState(() =>
    value ? new Date(value).getMinutes() : 0,
  );

  // Calendar view month/year
  const [viewDate, setViewDate] = useState(() =>
    value ? new Date(value) : new Date(),
  );

  const rootRef = useRef(null);

  // Sync draft when opening the popover
  const openPicker = () => {
    if (disabled) return;
    const base = value ? new Date(value) : new Date();
    setDraftDate(value ? base : null);
    setDraftHour(value ? base.getHours() : 18);
    setDraftMinute(value ? base.getMinutes() : 0);
    setViewDate(base);
    setOpen(true);
  };

  // Cancel on outside click
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setOpen(false); // cancel — do not commit draft
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  // Cancel on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const cells = useMemo(() => {
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const total = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    return Array.from({ length: total }, (_, i) => {
      const dayNum = i - startOffset + 1;
      const date = new Date(year, month, dayNum, 12);
      return {
        date,
        inMonth: date.getMonth() === month,
        dayNum: date.getDate(),
      };
    });
  }, [year, month]);

  const todayKey = `${new Date().getFullYear()}-${pad(
    new Date().getMonth() + 1,
  )}-${pad(new Date().getDate())}`;

  const keyFor = (d) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  const selectedDate = value ? new Date(value) : null;

  const handleDayClick = (dateObj) => {
    // Only set draft day; stay open so user can pick time
    setDraftDate(dateObj);
    setViewDate(dateObj);
  };

  const shiftMonth = (dir) => {
    setViewDate(new Date(year, month + dir, 1, 12));
  };

  const clearDraft = () => {
    setDraftDate(null);
    setDraftHour(18);
    setDraftMinute(0);
  };

  const confirm = () => {
    const base = draftDate || new Date();
    const out = new Date(
      base.getFullYear(),
      base.getMonth(),
      base.getDate(),
      draftHour,
      draftMinute,
      0,
      0,
    );
    onChange(
      `${out.getFullYear()}-${pad(out.getMonth() + 1)}-${pad(
        out.getDate(),
      )}T${pad(out.getHours())}:${pad(out.getMinutes())}`,
    );
    setOpen(false);
  };

  const display = formatDisplay(value);

  return (
    <div className="dtp" ref={rootRef}>
      <button
        type="button"
        id={id}
        className={`dtp-trigger ${open ? "is-open" : ""}`}
        onClick={() => (open ? setOpen(false) : openPicker())}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <Icon name="calendar" className="dtp-trigger-icon" />
        <span
          className={`dtp-trigger-text ${!display ? "is-placeholder" : ""}`}
        >
          {display || placeholder}
        </span>
        <Icon name="down" className="dtp-trigger-caret" />
      </button>

      {open && (
        <div
          className="dtp-popover"
          role="dialog"
          aria-label="Choose date and time"
        >
          <div className="dtp-head">
            <button
              type="button"
              className="dtp-nav"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
            >
              <Icon name="left" className="icon" />
            </button>
            <span className="dtp-month-label">
              {MONTHS[month]} {year}
            </span>
            <button
              type="button"
              className="dtp-nav"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
            >
              <Icon name="right" className="icon" />
            </button>
          </div>

          <div className="dtp-weekdays" aria-hidden="true">
            {WEEKDAYS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="dtp-grid" role="grid">
            {cells.map(({ date, inMonth, dayNum }) => {
              const k = keyFor(date);
              const isSelected =
                (draftDate && k === keyFor(draftDate)) ||
                (selectedDate && k === keyFor(selectedDate));
              const isToday = k === todayKey;
              return (
                <button
                  key={k + inMonth}
                  type="button"
                  className={[
                    "dtp-day",
                    !inMonth && "is-outside",
                    isToday && "is-today",
                    isSelected && "is-selected",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => handleDayClick(date)}
                >
                  {dayNum}
                </button>
              );
            })}
          </div>

          <div className="dtp-time">
            <label className="dtp-time-label" htmlFor={`${id}-hour`}>
              Time
            </label>
            <div className="dtp-time-controls">
              <select
                id={`${id}-hour`}
                className="dtp-select"
                value={draftHour}
                onChange={(e) => setDraftHour(Number(e.target.value))}
              >
                {Array.from({ length: 24 }, (_, i) => (
                  <option key={i} value={i}>
                    {pad(i)}
                  </option>
                ))}
              </select>
              <span className="dtp-colon">:</span>
              <select
                className="dtp-select"
                value={draftMinute}
                onChange={(e) => setDraftMinute(Number(e.target.value))}
                aria-label="Minute"
              >
                {Array.from({ length: 60 }, (_, i) => (
                  <option key={i} value={i}>
                    {pad(i)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="dtp-foot">
            <button type="button" className="dtp-foot-btn" onClick={clearDraft}>
              Clear
            </button>
            <button
              type="button"
              className="dtp-foot-btn dtp-foot-confirm"
              onClick={confirm}
            >
              Confirm
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
