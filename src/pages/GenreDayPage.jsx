import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/firebase";
import {
  collection,
  getDocs,
  query,
  where,
  Timestamp,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import GenreCard from "../components/GenreCard";
import SimpleModal from "../components/SimpleModal";
import { Icon } from "../components/icons/Icons";
import "../css/GenreDayPage.css";

export default function GenreDayPage() {
  const { date, genre } = useParams();
  const [events, setEvents] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    buttons: [],
    onButtonClick: null,
  });
  const navigate = useNavigate();

  const showModal = (title, message, buttons = [], onButtonClick = null) =>
    setModalConfig({ isOpen: true, title, message, buttons, onButtonClick });
  const closeModal = () =>
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
  const handleModalButtonClick = (action) => {
    if (modalConfig.onButtonClick) modalConfig.onButtonClick(action);
    closeModal();
  };

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const start = new Date(`${date}T00:00:00`);
      const end = new Date(`${date}T23:59:59`);
      const q = query(
        collection(db, "events"),
        where("start", "<=", Timestamp.fromDate(end)),
        where("end", ">=", Timestamp.fromDate(start)),
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((doc) => {
        const d = doc.data();
        const toDate = (val) => (val?.toDate ? val.toDate() : new Date(val));
        return {
          id: doc.id,
          ...d,
          start: toDate(d.start),
          end: toDate(d.end),
          genre: d.genre || "other",
        };
      });
      setEvents(data);
    } catch (err) {
      console.error("Error fetching events:", err);
      showModal(
        "Error Loading Events",
        "There was a problem loading events. Please try again.",
        [{ label: "OK", type: "primary", action: "ok" }],
      );
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents, refreshTrigger]);

  const handleEventDeleted = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const eventsByGenre = useMemo(() => {
    const groups = {};
    events.forEach((event) => {
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      const currentDay = new Date(date);
      const startsOnDay =
        eventStart.toDateString() === currentDay.toDateString();
      const endsOnDay = eventEnd.toDateString() === currentDay.toDateString();
      const spansDay = eventStart <= currentDay && eventEnd >= currentDay;
      if (startsOnDay || endsOnDay || spansDay) {
        const g = event.genre || "other";
        (groups[g] ??= []).push(event);
      }
    });
    return groups;
  }, [events, date]);

  const formattedDate = useMemo(() => {
    const d = new Date(date);
    return d.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, [date]);

  const totalEvents = useMemo(
    () =>
      Object.values(eventsByGenre).reduce((sum, arr) => sum + arr.length, 0),
    [eventsByGenre],
  );

  return (
    <main className="wrap genre-day-page">
      <SimpleModal
        isOpen={modalConfig.isOpen}
        onClose={closeModal}
        title={modalConfig.title}
        message={modalConfig.message}
        buttons={modalConfig.buttons}
        onButtonClick={handleModalButtonClick}
      />

      <header className="genre-day-head">
        <div>
          <button
            type="button"
            className="btn-secondary back-btn"
            onClick={() => navigate("/")}
          >
            <Icon name="left" className="icon" /> Back to calendar
          </button>
          <h1>{formattedDate}</h1>
          <p className="muted">
            {loading
              ? "Loading events…"
              : totalEvents === 0
                ? "Nothing scheduled for this day."
                : `${totalEvents} event${totalEvents === 1 ? "" : "s"} on this day${
                    genre ? ` · filtered to ${genre}` : ""
                  }.`}
          </p>
        </div>
      </header>

      {loading ? (
        <div className="genre-day-state" role="status" aria-live="polite">
          Loading events…
        </div>
      ) : totalEvents === 0 ? (
        <div className="genre-day-state" role="status">
          <p>No events scheduled for this day.</p>
          <button className="btn-primary" onClick={() => navigate("/")}>
            <Icon name="calendar" className="icon" /> Browse the calendar
          </button>
        </div>
      ) : genre ? (
        <div className="genre-cards-container">
          {eventsByGenre[genre] ? (
            <GenreCard
              key={genre}
              genre={genre}
              events={eventsByGenre[genre]}
              user={user}
              onEventDeleted={handleEventDeleted}
              showModal={showModal}
            />
          ) : (
            <div className="genre-day-state" role="status">
              No events for {genre} on this day.
            </div>
          )}
        </div>
      ) : (
        <div className="genre-cards-container">
          {Object.entries(eventsByGenre).map(([g, genreEvents]) => (
            <GenreCard
              key={g}
              genre={g}
              events={genreEvents}
              user={user}
              onEventDeleted={handleEventDeleted}
              showModal={showModal}
            />
          ))}
        </div>
      )}
    </main>
  );
}
