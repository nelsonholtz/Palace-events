import { db, auth } from "../firebase/firebase";
import {
  addDoc,
  collection,
  Timestamp,
  serverTimestamp,
  getDocs,
  deleteDoc,
  doc,
  query,
  where,
} from "firebase/firestore";
import { isUserStaff } from "./userRoles";

// Start from midnight today so offsets are clean regardless of when you run it.
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

// dayOffset can be negative (past) or positive (future).
// hour is a local clock hour (e.g. 19 for 7pm).
const at = (dayOffset, hour, minute = 0) => {
  const d = startOfToday();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d;
};

// Each recipe: [dayOffset, startHour, durationHours, genre, title, location, description, link?]
// dayOffset relative to today. Negative = past, positive = future.
const RECIPES = [
  // ---- last month --------------------------------------------------------
  [
    -32,
    19,
    2,
    "music",
    "Open Mic at the Palace",
    "Palace Arts Centre, Main Hall",
    "An open mic for local musicians, poets and anyone with a song. Sign up on the door from 6:30.",
  ],
  [
    -28,
    14,
    3,
    "exhibition",
    "Winter Light: Group Show",
    "Corridor Gallery",
    "Paintings and prints from twelve local artists exploring the light between seasons.",
  ],
  [
    -25,
    10,
    2,
    "workshop",
    "Intro to Screen Printing",
    "Print Room",
    "Learn the basics of pulling a two-colour screen print. All materials provided.",
    "https://example.org/workshops/screen-printing",
  ],
  [
    -21,
    19,
    2,
    "performance",
    "Poetry Night",
    "The Snug",
    "Readings from three featured poets followed by an open mic. Bring something you're working on.",
  ],
  [
    -18,
    18,
    3,
    "social",
    "Community Potluck",
    "Courtyard Room",
    "Bring a dish, share a table. Vegetarian and vegan options welcome.",
  ],
  [
    -14,
    15,
    2,
    "talk",
    "The Future of the High Street",
    "Meeting Room 2",
    "A panel discussion on independent shops, empty units, and what a good high street looks like in 2030.",
  ],
  [
    -11,
    11,
    2,
    "workshop",
    "Creative Writing for Beginners",
    "Studio 3",
    "A gentle two-hour session on finding your voice on the page. No experience needed.",
  ],
  [
    -7,
    20,
    2,
    "music",
    "Jazz Trio Live",
    "The Snug",
    "A relaxed set of standards and originals from three of the city's busiest players.",
  ],
  [
    -4,
    14,
    2,
    "exhibition",
    "Local Photography: Open Call",
    "Corridor Gallery",
    "A selection from this season's open call. Prints are available to buy.",
  ],
  [
    -2,
    19,
    2,
    "social",
    "Board Game Evening",
    "Courtyard Room",
    "Bring a game or play one of ours. Snacks and soft drinks provided.",
  ],

  // ---- this month --------------------------------------------------------
  [
    0,
    19,
    2,
    "music",
    "Acoustic Sessions",
    "Palace Arts Centre, Main Hall",
    "Three local songwriters play short sets. Doors at 6:30.",
  ],
  [
    1,
    14,
    2,
    "exhibition",
    "Spring Show: Opening",
    "Corridor Gallery",
    "The spring show opens with a short talk from the curators at 2pm.",
  ],
  [
    2,
    10,
    3,
    "workshop",
    "Weaving Workshop",
    "Studio 3",
    "Learn the basics of frame weaving. Looms and yarn provided.",
  ],
  [
    3,
    19,
    2,
    "talk",
    "Writing Place: A Talk",
    "Meeting Room 2",
    "How do you write about a town you've just moved to? A conversation on local writing.",
  ],
  [
    5,
    20,
    2,
    "performance",
    "Stand-up Night",
    "The Snug",
    "Five comics, five minutes each, plus a headline set from a visiting act.",
  ],
  [
    6,
    15,
    3,
    "social",
    "Afternoon Tea",
    "Courtyard Room",
    "Cake, tea and conversation. All ages welcome.",
  ],
  [
    7,
    19,
    2,
    "music",
    "Community Choir Rehearsal",
    "Main Hall",
    "New members always welcome. No audition, no sheet-reading needed.",
  ],
  [
    8,
    11,
    2,
    "workshop",
    "Zine Making",
    "Print Room",
    "Make a small zine from start to finish in two hours. Bring your own images if you like.",
  ],
  [
    10,
    14,
    2,
    "exhibition",
    "Artist Talk: Spring Show",
    "Corridor Gallery",
    "Two of the artists in the spring show discuss their work.",
  ],
  [
    12,
    19,
    2,
    "talk",
    "Local History: The River",
    "Meeting Room 2",
    "The history of the river and how it shaped the town.",
  ],
  [
    13,
    10,
    2,
    "workshop",
    "Photography Walk",
    "Meet at the Main Entrance",
    "A gentle walk with a photographer. Bring any camera — phones count.",
  ],
  [
    14,
    19,
    3,
    "performance",
    "Theatre Night: One-Act Plays",
    "Main Hall",
    "Three short plays from the local theatre group.",
  ],
  [
    15,
    18,
    3,
    "social",
    "Friday Social",
    "Courtyard Room",
    "A relaxed end-of-week get-together with music and drinks.",
  ],
  [
    16,
    11,
    2,
    "workshop",
    "Drawing for Beginners",
    "Studio 3",
    "Learn to draw what you see. Pencils and paper provided.",
  ],
  [
    17,
    15,
    2,
    "exhibition",
    "Spring Show: Family Day",
    "Corridor Gallery",
    "Drop-in activities for children and a family tour of the exhibition.",
  ],
  [
    18,
    19,
    2,
    "music",
    "Folk Night",
    "The Snug",
    "Traditional and new folk songs from the local session group.",
  ],
  [
    19,
    10,
    2,
    "talk",
    "Gardening on a Windowsill",
    "Meeting Room 2",
    "What to grow, what not to grow, and how to keep it alive.",
  ],
  [
    20,
    19,
    2,
    "social",
    "Book Club",
    "Courtyard Room",
    "This month's book is chosen by the group. Newcomers welcome.",
  ],
  [
    21,
    14,
    2,
    "workshop",
    "Clay Taster",
    "Studio 3",
    "Try the wheel and hand-building in this short taster.",
  ],
  [
    22,
    19,
    2,
    "performance",
    "Improv Night",
    "The Snug",
    "A fully improvised show. No two nights are the same.",
  ],
  [
    23,
    10,
    3,
    "workshop",
    "Repair Café",
    "Courtyard Room",
    "Bring broken things and we'll try to fix them together.",
  ],
  [
    24,
    15,
    2,
    "exhibition",
    "Spring Show: Closing",
    "Corridor Gallery",
    "The last day of the spring show. Closing drinks at 4pm.",
  ],
  [
    25,
    19,
    2,
    "music",
    "Jazz Trio Live",
    "The Snug",
    "Another evening with the jazz trio.",
  ],
  [
    26,
    11,
    2,
    "workshop",
    "Knitting Group",
    "Courtyard Room",
    "Bring a project or learn the basics.",
  ],
  [
    27,
    19,
    2,
    "talk",
    "The Art of the Essay",
    "Meeting Room 2",
    "A short talk on reading and writing essays.",
  ],
  [
    28,
    14,
    2,
    "social",
    "Volunteering Meetup",
    "Meeting Room 2",
    "Find out how to get involved with the community programme.",
  ],
  [
    29,
    19,
    2,
    "performance",
    "Storytelling Night",
    "The Snug",
    "True stories told live.",
  ],

  // ---- next month --------------------------------------------------------
  [
    32,
    19,
    2,
    "music",
    "Open Mic at the Palace",
    "Palace Arts Centre, Main Hall",
    "Monthly open mic. Sign up on the door.",
  ],
  [
    34,
    10,
    2,
    "workshop",
    "Intro to Screen Printing",
    "Print Room",
    "Learn the basics of pulling a two-colour screen print.",
  ],
  [
    36,
    14,
    2,
    "exhibition",
    "New Prints: Group Show",
    "Corridor Gallery",
    "Prints from this season's printmaking course.",
  ],
  [
    38,
    19,
    2,
    "talk",
    "Writing for Radio",
    "Meeting Room 2",
    "A talk on writing for radio and audio.",
  ],
  [
    40,
    19,
    2,
    "performance",
    "Poetry Night",
    "The Snug",
    "Readings and open mic.",
  ],
  [
    42,
    18,
    3,
    "social",
    "Community Potluck",
    "Courtyard Room",
    "Bring a dish, share a table.",
  ],
  [
    44,
    15,
    2,
    "workshop",
    "Creative Writing for Beginners",
    "Studio 3",
    "A gentle session on finding your voice.",
  ],
  [
    46,
    20,
    2,
    "music",
    "Jazz Trio Live",
    "The Snug",
    "Standards and originals.",
  ],
  [
    48,
    11,
    2,
    "workshop",
    "Zine Making",
    "Print Room",
    "Make a small zine in two hours.",
  ],
  [
    50,
    19,
    2,
    "social",
    "Board Game Evening",
    "Courtyard Room",
    "Bring a game or play one of ours.",
  ],

  // ---- two months out ----------------------------------------------------
  [
    62,
    19,
    2,
    "music",
    "Acoustic Sessions",
    "Palace Arts Centre, Main Hall",
    "Three local songwriters.",
  ],
  [
    64,
    14,
    2,
    "exhibition",
    "Open Call: Results Show",
    "Corridor Gallery",
    "Work from this year's open call.",
  ],
  [
    66,
    10,
    3,
    "workshop",
    "Weaving Workshop",
    "Studio 3",
    "Looms and yarn provided.",
  ],
  [
    68,
    19,
    2,
    "talk",
    "Local History: The Station",
    "Meeting Room 2",
    "The history of the station and the line.",
  ],
  [
    70,
    20,
    2,
    "performance",
    "Stand-up Night",
    "The Snug",
    "Five comics and a headliner.",
  ],
  [
    72,
    15,
    3,
    "social",
    "Afternoon Tea",
    "Courtyard Room",
    "Cake, tea and conversation.",
  ],
  [
    74,
    19,
    2,
    "music",
    "Community Choir Rehearsal",
    "Main Hall",
    "New members welcome.",
  ],
  [
    76,
    11,
    2,
    "workshop",
    "Photography Walk",
    "Meet at the Main Entrance",
    "Bring any camera.",
  ],
  [
    78,
    19,
    3,
    "performance",
    "Theatre Night: One-Act Plays",
    "Main Hall",
    "Three short plays.",
  ],
  [
    80,
    18,
    3,
    "social",
    "Friday Social",
    "Courtyard Room",
    "End-of-week get-together.",
  ],

  // ---- three months out --------------------------------------------------
  [
    92,
    19,
    2,
    "music",
    "Folk Night",
    "The Snug",
    "Traditional and new folk songs.",
  ],
  [
    94,
    10,
    2,
    "workshop",
    "Drawing for Beginners",
    "Studio 3",
    "Learn to draw what you see.",
  ],
  [
    96,
    19,
    2,
    "talk",
    "Gardening on a Windowsill",
    "Meeting Room 2",
    "What to grow and how.",
  ],
  [
    98,
    19,
    2,
    "social",
    "Book Club",
    "Courtyard Room",
    "This month's book chosen by the group.",
  ],
  [100, 14, 2, "workshop", "Clay Taster", "Studio 3", "Try the wheel."],
  [102, 19, 2, "performance", "Improv Night", "The Snug", "Fully improvised."],
  [
    104,
    10,
    3,
    "workshop",
    "Repair Café",
    "Courtyard Room",
    "Bring broken things.",
  ],
  [
    106,
    19,
    2,
    "music",
    "Jazz Trio Live",
    "The Snug",
    "Standards and originals.",
  ],
  [
    108,
    11,
    2,
    "workshop",
    "Knitting Group",
    "Courtyard Room",
    "Bring a project.",
  ],
  [
    110,
    19,
    2,
    "talk",
    "The Art of the Essay",
    "Meeting Room 2",
    "Reading and writing essays.",
  ],

  // ---- four months out ---------------------------------------------------
  [
    122,
    19,
    2,
    "music",
    "Open Mic at the Palace",
    "Palace Arts Centre, Main Hall",
    "Monthly open mic.",
  ],
  [
    124,
    10,
    2,
    "workshop",
    "Intro to Screen Printing",
    "Print Room",
    "Two-colour screen printing.",
  ],
  [
    126,
    14,
    2,
    "exhibition",
    "Autumn Show: Opening",
    "Corridor Gallery",
    "The autumn show opens.",
  ],
  [
    128,
    19,
    2,
    "talk",
    "Writing Place: A Talk",
    "Meeting Room 2",
    "Writing about the town.",
  ],
  [
    130,
    19,
    2,
    "performance",
    "Poetry Night",
    "The Snug",
    "Readings and open mic.",
  ],
  [
    132,
    18,
    3,
    "social",
    "Community Potluck",
    "Courtyard Room",
    "Bring a dish.",
  ],
  [
    134,
    15,
    2,
    "workshop",
    "Creative Writing for Beginners",
    "Studio 3",
    "Finding your voice.",
  ],
  [
    136,
    20,
    2,
    "music",
    "Jazz Trio Live",
    "The Snug",
    "Standards and originals.",
  ],
  [138, 11, 2, "workshop", "Zine Making", "Print Room", "Make a small zine."],
  [
    140,
    19,
    2,
    "social",
    "Board Game Evening",
    "Courtyard Room",
    "Bring a game.",
  ],
];

/**
 * Writes the demo events above into Firestore. Every seeded doc gets
 * `seeded: true` and `userId: currentUser.uid` so it can be filtered/deleted
 * cleanly later. Requires staff (same rule as CreateEventPage).
 *
 * @param {{ replace?: boolean }} opts - replace=true deletes existing seeded
 *        events first, so you can re-run safely without duplicating.
 */
export async function seedEvents({ replace = true } = {}) {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in first.");
  const staff = await isUserStaff(user.uid);
  if (!staff) throw new Error("Only staff can seed events.");

  if (replace) {
    const snap = await getDocs(
      query(collection(db, "events"), where("seeded", "==", true)),
    );
    await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, "events", d.id))));
  }

  const written = [];
  for (const [
    offset,
    hour,
    duration,
    genre,
    title,
    location,
    description,
    link,
  ] of RECIPES) {
    const start = at(offset, hour);
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000);
    const payload = {
      title,
      start: Timestamp.fromDate(start),
      end: Timestamp.fromDate(end),
      location,
      genre,
      description,
      link: link || "",
      userId: user.uid,
      createdAt: serverTimestamp(),
      seeded: true,
    };
    const ref = await addDoc(collection(db, "events"), payload);
    written.push(ref.id);
  }
  return { count: written.length };
}

/**
 * Deletes every seeded event (but not real ones). Use when you want to clear
 * the dummy data and go back to events only.
 */
export async function clearSeededEvents() {
  const user = auth.currentUser;
  if (!user) throw new Error("Sign in first.");
  const staff = await isUserStaff(user.uid);
  if (!staff) throw new Error("Only staff can clear seeded events.");

  const snap = await getDocs(
    query(collection(db, "events"), where("seeded", "==", true)),
  );
  await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, "events", d.id))));
  return { removed: snap.size };
}
