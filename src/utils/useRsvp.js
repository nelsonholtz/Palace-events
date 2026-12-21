import { useEffect, useState, useCallback } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase/firebase";

/**
 * Reads/writes RSVPs as a subcollection:
 *   events/{eventId}/attendees/{uid}
 * This matches ProfilePage's fetchUserEvents and handleRemoveRSVP.
 */
export function useRsvp(user) {
  const [saved, setSaved] = useState(() => new Set());
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    if (!user?.uid) {
      setSaved(new Set());
      return;
    }
    (async () => {
      try {
        const eventsSnap = await getDocs(collection(db, "events"));
        const mine = new Set();
        for (const eventDoc of eventsSnap.docs) {
          const attendeeRef = doc(
            db,
            "events",
            eventDoc.id,
            "attendees",
            user.uid,
          );
          const attendeeSnap = await getDoc(attendeeRef);
          if (attendeeSnap.exists()) mine.add(eventDoc.id);
        }
        if (!cancelled) setSaved(mine);
      } catch (e) {
        console.error("Failed to load RSVPs", e);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const toggle = useCallback(
    async (eventId) => {
      if (!user?.uid) return { error: "Sign in to RSVP." };
      setPending(true);
      setError("");
      const isSaved = saved.has(eventId);
      try {
        const attendeeRef = doc(db, "events", eventId, "attendees", user.uid);
        if (isSaved) {
          await deleteDoc(attendeeRef);
        } else {
          await setDoc(attendeeRef, {
            uid: user.uid,
            email: user.email || "",
            displayName: user.displayName || "",
            createdAt: new Date().toISOString(),
          });
        }
        setSaved((prev) => {
          const next = new Set(prev);
          if (isSaved) next.delete(eventId);
          else next.add(eventId);
          return next;
        });
        return { saved: !isSaved };
      } catch (e) {
        console.error("RSVP failed", e);
        setError(e.message || "Could not update RSVP.");
        return { error: e.message || "Could not update RSVP." };
      } finally {
        setPending(false);
      }
    },
    [user, saved],
  );

  return { saved, pending, error, toggle };
}
