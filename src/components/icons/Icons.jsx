import React from "react";

const paths = {
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  bookmark: <path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  user: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2" />
    </>
  ),
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  pin: (
    <>
      <path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z" />
      <circle cx="12" cy="10" r="2.2" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  check: <path d="m5 12 4 4L19 6" />,
  spark: (
    <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z" />
  ),
};

export function Icon({ name, className = "icon" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

export function Flower({ className = "icon" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 32 32"
      fill="currentColor"
    >
      <path d="M16 2c3.8 0 5.5 4.2 5 8.8 3.5-3 8.2-3.5 9.7 0 1.5 3.4-1.5 7-6.1 8 4 2.3 6 6.3 3.1 8.9-2.8 2.5-7 .6-9.6-3.3-.5 4.6-3.3 8.3-6.9 7.1-3.6-1.2-3.9-5.8-1.9-10-4.3 1.7-8.8.7-9.2-3.1-.5-3.8 3.4-6.1 8.1-5.8C5.6 9 5.8 4.6 9.2 3.1c2.7-1.2 5 .2 6.8 3.3z" />
      <circle cx="15.5" cy="16" r="3.3" fill="#fff9ee" />
    </svg>
  );
}

export function ProfileAvatar({ className = "icon" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 120 120"
      fill="none"
    >
      <defs>
        <clipPath id="profile-avatar-clip">
          <circle cx="60" cy="60" r="53" />
        </clipPath>
      </defs>

      {/* Background */}
      <circle cx="60" cy="60" r="58" fill="#fdfbf7" />
      <circle cx="60" cy="60" r="53" fill="#f3dfc6" />

      <g clipPath="url(#profile-avatar-clip)">
        {/* Body */}
        <path
          d="M10 120C12 99 30 92 46 92H74C90 92 108 99 110 120Z"
          fill="#7c519e"
        />

        {/* Neck */}
        <path d="M49 78H71V99H49Z" fill="#a96b49" />

        {/* Ears */}
        <ellipse cx="34" cy="59" rx="6" ry="8" fill="#a96b49" />
        <ellipse cx="86" cy="59" rx="6" ry="8" fill="#a96b49" />

        {/* Round face */}
        <path
          d="M36 56
          C36 35 45 26 60 26
          C75 26 84 35 84 56
          C84 76 74 88 60 88
          C46 88 36 76 36 56Z"
          fill="#a96b49"
        />

        {/* Short rounded hair — nudged slightly higher */}
        <path
          d="M35 58
          C33 40 42 22 60 22
          C78 22 87 40 85 58
          C82 51 79 45 73 41
          C66 36 54 36 47 41
          C41 45 38 51 35 58Z"
          fill="#30232a"
        />

        {/* Eyebrows */}
        <path
          d="M44 54C46.5 53 50 53 52.5 54"
          stroke="#30232a"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M67.5 54C70 53 73.5 53 76 54"
          stroke="#30232a"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Eyes */}
        <ellipse cx="49" cy="61" rx="2.5" ry="3" fill="#30232a" />
        <ellipse cx="71" cy="61" rx="2.5" ry="3" fill="#30232a" />

        {/* Nose */}
        <path
          d="M60 63V70"
          stroke="#784831"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Mouth */}
        <path
          d="M53 77C57 80 63 80 67 77"
          stroke="#784831"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
