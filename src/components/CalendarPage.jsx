import React, { useEffect, useState, useMemo } from "react";
import { auth, db } from "../firebase/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { Icon, Flower } from "./icons/Icons";
import EventRows from "./EventRows";
import EventDialog from "./EventDialog";
import { getGenreColour, genreLabel, GENRE_ORDER } from "../utils/eventColours";
import { useRsvp } from "../utils/useRsvp";
import "../css/CalendarPage.css";

const dayKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dateFromKey = (key) => new Date(`${key}T12:00:00`);

export default function CalendarPage() {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [mode, setMode] = useState("month"); // 'month' | 'list'
  const [genreFilter, setGenreFilter] = useState("all");
  const [selection, setSelection] = useState({}); // { event } | { dayKey } | {}
  const navigate = useNavigate();
  const rsvp = useRsvp(user);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  useEffect(() => {
    return onSnapshot(collection(db, "events"), (snapshot) => {
      const loaded = snapshot.docs.map((doc) => {
        const data = doc.data();
        const toDate = (val) => {
          if (!val) return null;
          if (val.toDate) return val.toDate();
          if (val.seconds) return new Date(val.seconds * 1000);
          return new Date(val);
        };
        return {
          id: doc.id,
          title: data.title,
          start: toDate(data.start),
          end: toDate(data.end),
          genre: data.genre || "other",
          location: data.location,
          description: data.description,
          link: data.link,
          userId: data.userId,
        };
      });
      setEvents(loaded);
    });
  }, []);

  const todayKey = useMemo(() => dayKey(new Date()), []);

  const filteredEvents = useMemo(() => {
    return events.filter(
      (e) => genreFilter === "all" || e.genre === genreFilter,
    );
  }, [events, genreFilter]);

  const eventsByDay = useMemo(() => {
    const map = {};
    filteredEvents.forEach((event) => {
      if (!event.start || isNaN(event.start)) return;
      const start = new Date(event.start);
      const end = event.end && !isNaN(event.end) ? new Date(event.end) : start;
      const cur = new Date(start);
      cur.setHours(0, 0, 0, 0);
      const endD = new Date(end);
      endD.setHours(0, 0, 0, 0);
      while (cur <= endD) {
        const k = dayKey(cur);
        (map[k] ??= []).push(event);
        cur.setDate(cur.getDate() + 1);
      }
    });
    return map;
  }, [filteredEvents]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startWeekday = firstDay.getDay(); // 0=Sun
  const daysInMonth = lastDay.getDate();
  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

  const cells = useMemo(() => {
    return Array.from({ length: totalCells }, (_, i) => {
      const d = new Date(year, month, 1 - startWeekday + i, 12);
      return d;
    });
  }, [year, month, startWeekday, totalCells]);

  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const monthEvents = useMemo(
    () =>
      filteredEvents
        .filter((e) => e.start && dayKey(e.start).startsWith(monthPrefix))
        .sort((a, b) => a.start - b.start),
    [filteredEvents, monthPrefix],
  );

  const upcoming = useMemo(() => {
    const t = new Date(todayKey + "T00:00:00");
    return filteredEvents
      .filter((e) => e.start && e.start >= t)
      .sort((a, b) => a.start - b.start)
      .slice(0, 3);
  }, [filteredEvents, todayKey]);

  const changeMonth = (dir) =>
    setCurrentDate(new Date(year, month + dir, 1, 12));

  const openDay = (key) => {
    const items = eventsByDay[key] || [];
    if (items.length === 1) setSelection({ event: items[0] });
    else setSelection({ dayKey: key });
  };

  const openEvent = (event) => setSelection({ event });

  const selectedEvent = selection.event;
  const selectedDayKey = selection.dayKey;
  const dayEvents = selectedDayKey
    ? eventsByDay[selectedDayKey] || []
    : undefined;

  return (
    <main className="wrap calendar-page">
      {/* HERO */}
      <section className="hero" aria-labelledby="welcome-title">
        <Flower className="hero-flower" />
        <div className="hero-content">
          <span className="hero-kicker">
            <Icon name="spark" className="icon" /> The neighborhood calendar
          </span>
          <h1 id="welcome-title">
            Good things
            <br /> happen together<span className="hero-dot">.</span>
          </h1>
          <p>
            Find out what’s happening nearby, make a plan, and get to know your
            neighbors.
          </p>
        </div>
      </section>

      <div className="calendar-layout">
        {/* MAIN */}
        <section className="calendar-main" aria-labelledby="calendar-title">
          <div className="calendar-main-head">
            <div>
              <h2 id="calendar-title">Community calendar</h2>
              <p className="muted">Find a reason to get together.</p>
            </div>
            <div
              role="group"
              aria-label="Calendar view"
              className="view-toggle"
            >
              <button
                type="button"
                aria-pressed={mode === "month"}
                onClick={() => setMode("month")}
                className={mode === "month" ? "active" : ""}
              >
                <Icon name="grid" className="icon" /> Month
              </button>
              <button
                type="button"
                aria-pressed={mode === "list"}
                onClick={() => setMode("list")}
                className={mode === "list" ? "active" : ""}
              >
                <Icon name="list" className="icon" /> List
              </button>
            </div>
          </div>

          {/* FILTER PILLS */}
          <div
            className="filter-pills"
            role="group"
            aria-label="Filter by genre"
          >
            <button
              type="button"
              aria-pressed={genreFilter === "all"}
              onClick={() => setGenreFilter("all")}
              className={genreFilter === "all" ? "active" : ""}
            >
              All events
            </button>
            {GENRE_ORDER.map((g) => {
              const c = getGenreColour(g);
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={genreFilter === g}
                  onClick={() => setGenreFilter(g)}
                  className={genreFilter === g ? "active" : ""}
                >
                  <span className="filter-dot" style={{ background: c.dot }} />
                  {genreLabel(g)}
                </button>
              );
            })}
          </div>

          <div className="calendar-shell">
            <div className="calendar-shell-head">
              <h3 aria-live="polite">
                {currentDate.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </h3>
              <div className="calendar-nav">
                <button
                  type="button"
                  aria-label="Previous month"
                  className="icon-btn"
                  onClick={() => changeMonth(-1)}
                >
                  <Icon name="left" />
                </button>
                <button
                  type="button"
                  className="btn-secondary today-btn"
                  onClick={() => setCurrentDate(new Date())}
                >
                  Today
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  className="icon-btn"
                  onClick={() => changeMonth(1)}
                >
                  <Icon name="right" />
                </button>
              </div>
            </div>

            {mode === "month" ? (
              <>
                <div className="weekday-row" aria-hidden="true">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                    (d) => (
                      <div key={d}>{d}</div>
                    ),
                  )}
                </div>
                <div
                  className="days-grid"
                  role="grid"
                  aria-label="Days of the month"
                >
                  {cells.map((date) => {
                    const key = dayKey(date);
                    const inMonth = date.getMonth() === month;
                    const isToday = key === todayKey;
                    const items = eventsByDay[key] || [];
                    return (
                      <button
                        key={key}
                        type="button"
                        role="gridcell"
                        aria-current={isToday ? "date" : undefined}
                        aria-label={`${date.toLocaleDateString("en-US", {
                          weekday: "long",
                          month: "long",
                          day: "numeric",
                        })}, ${items.length} ${items.length === 1 ? "event" : "events"}`}
                        onClick={() => openDay(key)}
                        className={[
                          "day-cell",
                          !inMonth && "is-outside",
                          isToday && "is-today",
                          items.length > 0 && "has-events",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        <span className="day-number">{date.getDate()}</span>

                        {/* Desktop: title chips */}
                        <span className="day-chips">
                          {items.slice(0, 2).map((e) => {
                            const c = getGenreColour(e.genre);
                            return (
                              <span
                                key={e.id}
                                className="day-chip"
                                style={{
                                  background: c.chipBg,
                                  color: c.chipText,
                                }}
                              >
                                {e.title}
                              </span>
                            );
                          })}
                          {items.length > 2 && (
                            <span className="day-more">
                              +{items.length - 2} more
                            </span>
                          )}
                        </span>

                        {/* Mobile: dots */}
                        {items.length > 0 && (
                          <span className="day-dots" aria-hidden="true">
                            {items.slice(0, 3).map((e) => (
                              <span
                                key={e.id}
                                className="day-dot"
                                style={{
                                  background: getGenreColour(e.genre).dot,
                                }}
                              />
                            ))}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="list-view">
                {monthEvents.length ? (
                  <EventRows
                    events={monthEvents}
                    onOpen={openEvent}
                    savedIds={rsvp.saved}
                  />
                ) : (
                  <p className="empty">
                    No matching events this month. Try another genre or month.
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* ASIDE */}
        <aside
          className="calendar-aside"
          aria-label="More from the neighborhood"
        >
          <section className="aside-card">
            <div className="aside-card-head">
              <span className="aside-icon">
                <Icon name="calendar" />
              </span>
              <h2>Coming up</h2>
            </div>
            <p className="muted">A few good things around the corner.</p>
            {upcoming.length ? (
              <EventRows
                events={upcoming}
                onOpen={openEvent}
                savedIds={rsvp.saved}
              />
            ) : (
              <p className="muted">No upcoming events match this filter.</p>
            )}
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                setMode("list");
                const first = upcoming[0]?.start;
                if (first)
                  setCurrentDate(
                    new Date(first.getFullYear(), first.getMonth(), 1, 12),
                  );
                document
                  .getElementById("calendar-title")
                  ?.scrollIntoView({ block: "start" });
              }}
            >
              Browse the list <Icon name="arrow" className="icon" />
            </button>
          </section>

          <section className="aside-cta">
            <Flower className="aside-cta-flower" />
            <div className="aside-cta-head">
              <Icon name="spark" className="icon" />
              <h2>Bring people together.</h2>
            </div>
            <p>
              Planning something? Put it on the calendar and invite the
              neighborhood.
            </p>
            <button
              type="button"
              className="link-btn"
              onClick={() => navigate("/create-event")}
            >
              Post an event <Icon name="arrow" className="icon" />
            </button>
          </section>
        </aside>
      </div>

      {(selectedEvent || selectedDayKey) && (
        <EventDialog
          key={selectedEvent?.id ?? selectedDayKey}
          event={selectedEvent}
          day={selectedDayKey ? dateFromKey(selectedDayKey) : undefined}
          dayKey={selectedDayKey}
          dayEvents={dayEvents}
          user={user}
          rsvp={rsvp}
          onEvent={openEvent}
          onClose={() => setSelection({})}
        />
      )}
    </main>
  );
}
