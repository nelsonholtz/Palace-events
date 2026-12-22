import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/firebase";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  deleteDoc,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useAuth } from "../contexts/authContext";
import SimpleModal from "../components/SimpleModal";
import ProfileEventCard from "../components/ProfileEventCard";
import { Icon, Flower } from "../components/icons/Icons";
import SeedPanel from "../components/SeedPanel";
import "../css/ProfilePage.css";

export default function ProfilePage() {
  const { logout } = useAuth();
  const [user, setUser] = useState(null);
  const [userEvents, setUserEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedEvent, setExpandedEvent] = useState(null);
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: "",
    message: "",
    buttons: [],
    onButtonClick: null,
  });
  const navigate = useNavigate();

  const showModal = (title, message, buttons = [], onButtonClick = null) => {
    setModalConfig({ isOpen: true, title, message, buttons, onButtonClick });
  };

  const closeModal = () =>
    setModalConfig((prev) => ({ ...prev, isOpen: false }));

  const handleModalButtonClick = (action) => {
    if (modalConfig.onButtonClick) modalConfig.onButtonClick(action);
    closeModal();
  };

  const fetchUserEvents = useCallback(async (userId) => {
    try {
      setLoading(true);
      const eventsSnap = await getDocs(collection(db, "events"));
      const attending = [];
      for (const eventDoc of eventsSnap.docs) {
        const attendeeRef = doc(db, "events", eventDoc.id, "attendees", userId);
        const attendeeSnap = await getDoc(attendeeRef);
        if (attendeeSnap.exists()) {
          const data = eventDoc.data();
          attending.push({
            id: eventDoc.id,
            ...data,
            start: data.start?.toDate
              ? data.start.toDate()
              : new Date(data.start),
            end: data.end?.toDate
              ? data.end.toDate()
              : data.end
                ? new Date(data.end)
                : null,
            genre: data.genre || "other",
          });
        }
      }
      attending.sort((a, b) => (a.start || 0) - (b.start || 0));
      setUserEvents(attending);
    } catch (error) {
      console.error("Error fetching user events:", error);
      showModal(
        "Error Loading Events",
        "There was a problem loading your events. Please try again.",
        [{ label: "OK", type: "primary", action: "ok" }],
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        fetchUserEvents(currentUser.uid);
      } else {
        setUser(null);
        setUserEvents([]);
        setLoading(false);
        navigate("/login");
      }
    });
    return () => unsubscribe();
  }, [navigate, fetchUserEvents]);

  const handleRemoveRSVP = (eventId, eventTitle) => {
    if (!user) return;
    showModal(
      "Remove RSVP",
      `Are you sure you want to remove yourself from "${eventTitle}"?`,
      [
        { label: "Remove", type: "danger", action: "remove" },
        { label: "Cancel", type: "secondary", action: "cancel" },
      ],
      async (action) => {
        if (action !== "remove") return;
        try {
          const attendeeRef = doc(db, "events", eventId, "attendees", user.uid);
          await deleteDoc(attendeeRef);
          setUserEvents((prev) => prev.filter((e) => e.id !== eventId));
          showModal("RSVP Removed", "You have been removed from the event.", [
            { label: "OK", type: "primary", action: "ok" },
          ]);
        } catch (error) {
          console.error("Error removing RSVP:", error);
          showModal(
            "Remove Failed",
            "Failed to remove RSVP. Please try again.",
            [{ label: "OK", type: "primary", action: "ok" }],
          );
        }
      },
    );
  };

  const toggleEventDetails = (eventId) => {
    setExpandedEvent((current) => (current === eventId ? null : eventId));
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (loading) {
    return (
      <main className="page-shell">
        <div className="page-gradient-bg" aria-hidden="true" />
        <div className="page-shell-inner profile-page">
          <div className="profile-state" role="status" aria-live="polite">
            <Flower className="profile-state-flower" />
            <p>Loading your profile…</p>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="page-shell">
        <div className="page-gradient-bg" aria-hidden="true" />
        <div className="page-shell-inner profile-page">
          <div className="profile-state" role="alert">
            <p>Please log in to view your profile.</p>
            <button className="btn-primary" onClick={() => navigate("/login")}>
              <Icon name="user" className="icon" /> Sign in
            </button>
          </div>
        </div>
      </main>
    );
  }

  const displayName = user.displayName || "Neighbor";
  const initial =
    displayName.charAt(0).toUpperCase() ||
    user.email?.charAt(0).toUpperCase() ||
    "?";
  const upcoming = userEvents.filter((e) => e.start && e.start >= new Date());
  const past = userEvents.filter((e) => e.start && e.start < new Date());

  return (
    <main className="page-shell">
      <div className="page-gradient-bg" aria-hidden="true" />
      <div className="page-shell-inner profile-page">
        <SimpleModal
          isOpen={modalConfig.isOpen}
          onClose={closeModal}
          title={modalConfig.title}
          message={modalConfig.message}
          buttons={modalConfig.buttons}
          onButtonClick={handleModalButtonClick}
        />

        <header className="profile-head">
          <div>
            <span className="profile-kicker">
              <Icon name="spark" className="icon" /> Your account
            </span>
            <h1>My profile</h1>
            <p className="muted">
              Everything you’re attending, all in one place.
            </p>
          </div>
        </header>

        {/* One combined card: identity + upcoming + past */}
        <section className="profile-card" aria-label="Profile and events">
          <div className="auth-brand" aria-hidden="true">
            <Flower className="auth-brand-flower" />
          </div>

          {/* Identity row */}
          <div className="profile-card-identity">
            <div className="identity-avatar" aria-hidden="true">
              {user.photoURL ? (
                <img src={user.photoURL} alt="" />
              ) : (
                <span>{initial}</span>
              )}
            </div>
            <div className="identity-text">
              <div className="identity-name-row">
                <h2>{displayName}</h2>
                <button
                  type="button"
                  className="identity-logout"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </div>
              <p className="identity-email">{user.email}</p>
            </div>
            <div className="identity-stats">
              <div className="stat">
                <span className="stat-value">{upcoming.length}</span>
                <span className="stat-label">Upcoming</span>
              </div>
              <div className="stat">
                <span className="stat-value">{past.length}</span>
                <span className="stat-label">Past</span>
              </div>
            </div>
          </div>

          {/* Divider between identity and events */}
          <div className="profile-card-divider" aria-hidden="true" />

          {/* Upcoming */}
          <div className="profile-card-section">
            <div className="profile-card-section-head">
              <h3>Upcoming</h3>
              <span className="profile-card-count">
                {upcoming.length === 0
                  ? "Nothing saved yet"
                  : `${upcoming.length} event${
                      upcoming.length === 1 ? "" : "s"
                    }`}
              </span>
            </div>

            {upcoming.length === 0 ? (
              <div className="profile-inline-empty">
                <span className="profile-inline-empty-icon" aria-hidden="true">
                  <Icon name="bookmark" />
                </span>
                <div>
                  <p className="profile-inline-empty-title">
                    No upcoming RSVPs
                  </p>
                  <p className="profile-inline-empty-text">
                    Browse the calendar and RSVP to anything that looks good —
                    it’ll show up here.
                  </p>
                </div>
                <button
                  className="btn-secondary profile-inline-empty-btn"
                  onClick={() => navigate("/")}
                >
                  <Icon name="calendar" className="icon" /> Browse events
                </button>
              </div>
            ) : (
              <div className="events-list">
                {upcoming.map((event) => (
                  <ProfileEventCard
                    key={event.id}
                    event={event}
                    onRemoveRSVP={handleRemoveRSVP}
                    isExpanded={expandedEvent === event.id}
                    onToggleDetails={toggleEventDetails}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Past */}
          {past.length > 0 && (
            <>
              <div className="profile-card-divider" aria-hidden="true" />
              <div className="profile-card-section">
                <div className="profile-card-section-head">
                  <h3>Past</h3>
                  <span className="profile-card-count">
                    {past.length} event{past.length === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="events-list">
                  {past.map((event) => (
                    <ProfileEventCard
                      key={event.id}
                      event={event}
                      onRemoveRSVP={handleRemoveRSVP}
                      isExpanded={expandedEvent === event.id}
                      onToggleDetails={toggleEventDetails}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </section>

        <SeedPanel />
      </div>
    </main>
  );
}
