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
      <main className="wrap profile-page">
        <div className="profile-state" role="status" aria-live="polite">
          <Flower className="profile-state-flower" />
          <p>Loading your profile…</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="wrap profile-page">
        <div className="profile-state" role="alert">
          <p>Please log in to view your profile.</p>
          <button className="btn-primary" onClick={() => navigate("/login")}>
            <Icon name="user" className="icon" /> Sign in
          </button>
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
    <main className="wrap profile-page">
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
            Events you’re attending, and the ones you’ve been to.
          </p>
        </div>
        <div className="profile-head-actions">
          <button className="btn-secondary" onClick={() => navigate("/")}>
            <Icon name="calendar" className="icon" /> Back to calendar
          </button>
          <button
            className="btn-secondary profile-logout"
            onClick={handleLogout}
          >
            Log out
          </button>
        </div>
      </header>

      <section className="identity-card" aria-label="Account details">
        <div className="identity-avatar" aria-hidden="true">
          {user.photoURL ? (
            <img src={user.photoURL} alt="" />
          ) : (
            <span>{initial}</span>
          )}
        </div>
        <div className="identity-text">
          <h2>{displayName}</h2>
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
      </section>

      <section className="events-section" aria-labelledby="my-events-title">
        <div className="events-section-head">
          <h2 id="my-events-title">My events</h2>
          <p className="muted">
            {userEvents.length === 0
              ? "Nothing saved yet."
              : `${userEvents.length} event${
                  userEvents.length === 1 ? "" : "s"
                } on your list.`}
          </p>
        </div>

        {userEvents.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-icon" aria-hidden="true">
              <Icon name="bookmark" />
            </span>
            <h3>No RSVPs yet</h3>
            <p>
              Browse the community calendar and RSVP to anything that looks
              good. Your events will show up here.
            </p>
            <button className="btn-primary" onClick={() => navigate("/")}>
              <Icon name="calendar" className="icon" /> Browse events
            </button>
          </div>
        ) : (
          <div className="events-list">
            {userEvents.map((event) => (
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
      </section>
      <SeedPanel />
    </main>
  );
}
