// Genre palette — aligned to the Figma design tokens (plum/paper/ink family),
// but keeping your arts-community genres. Each genre gets:
//   background + text + border  → used by GenreCard (existing API)
//   chip                        → pill background + text for calendar title chips
//   dot                         → small solid dot for mobile day cells
export const genreColours = {
  music: {
    background: "#f8e7f1",
    text: "#7b2f5e",
    border: "#ecc9df",
    chipBg: "#f8e7f1",
    chipText: "#7b2f5e",
    dot: "#b65e8e",
  },
  performance: {
    background: "#f1e7fb",
    text: "#4b2a72",
    border: "#dccbee",
    chipBg: "#f1e7fb",
    chipText: "#4b2a72",
    dot: "#8a5fc2",
  },
  talk: {
    background: "#e5eefb",
    text: "#2f4a80",
    border: "#c9dbf3",
    chipBg: "#e5eefb",
    chipText: "#2f4a80",
    dot: "#5b7bbf",
  },
  exhibition: {
    background: "#fbeedd",
    text: "#7a4a1e",
    border: "#f0d6b3",
    chipBg: "#fbeedd",
    chipText: "#7a4a1e",
    dot: "#c98a3e",
  },
  workshop: {
    background: "#e1f0ea",
    text: "#245b4a",
    border: "#c3e1d6",
    chipBg: "#e1f0ea",
    chipText: "#245b4a",
    dot: "#4f927d",
  },
  social: {
    background: "#fde6e6",
    text: "#8a2f3b",
    border: "#f5c9cc",
    chipBg: "#fde6e6",
    chipText: "#8a2f3b",
    dot: "#c85a66",
  },
  other: {
    background: "#f3f0f4",
    text: "#4b4254",
    border: "#e2dce6",
    chipBg: "#f3f0f4",
    chipText: "#4b4254",
    dot: "#8d8296",
  },
};

export const getGenreColour = (genre) =>
  genreColours[genre] || genreColours.other;

export const getGenreColourClass = (genre) => `genre-${genre}`;

export const GENRE_LABELS = {
  music: "Music",
  performance: "Performance",
  talk: "Talk",
  exhibition: "Exhibition",
  workshop: "Workshop",
  social: "Social",
  other: "Other",
};

export const genreLabel = (genre) =>
  GENRE_LABELS[genre] ||
  (genre ? genre.charAt(0).toUpperCase() + genre.slice(1) : "Other");

// Ordered list for the filter pills on the calendar.
export const GENRE_ORDER = [
  "music",
  "performance",
  "talk",
  "exhibition",
  "workshop",
  "social",
  "other",
];
