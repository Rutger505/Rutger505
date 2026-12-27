const COLORS = {
  background: "#1a1b27",
  divider: "#3b4261",
  primary: "#70a5fd",
  accent: "#bf91f3",
  muted: "#38bdae",
};

const FLAME =
  "M1.5 .67S2.24 3.32 2.24 5.47C2.24 7.53 .89 9.2-1.17 9.2-3.23 9.2-4.79 7.53-4.79 5.47L-4.76 5.11C-6.78 7.51-8 10.62-8 13.99-8 18.41-4.42 22 0 22S8 18.41 8 13.99C8 8.6 5.41 3.79 1.5 .67ZM-.29 19C-2.07 19-3.51 17.6-3.51 15.86-3.51 14.24-2.46 13.1-.7 12.74 1.07 12.38 2.9 11.53 3.92 10.16 4.31 11.45 4.51 12.81 4.51 14.2 4.51 16.85 2.36 19-.29 19Z";

const formatNumber = (value) => value.toLocaleString("en-US");

function formatDate(date, today) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
    timeZone: "UTC",
  });
}

function formatRange(streak, today) {
  if (!streak) return "No active streak";
  const start = formatDate(streak.start, today);
  const end = formatDate(streak.end, today);
  return start === end ? start : `${start} - ${end}`;
}

const column = (x, value, label, range) => `
  <g transform="translate(${x} 0)">
    <text class="value" y="80">${value}</text>
    <text class="label" y="116">${label}</text>
    <text class="range" y="146">${range}</text>
  </g>`;

export function renderCard({ total, first, current, longest }, today) {
  const currentLength = formatNumber(current?.length ?? 0);
  const longestLength = formatNumber(longest?.length ?? 0);
  const since = first ? `${formatDate(first, today)} - Present` : "No contributions yet";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="495" height="195" viewBox="0 0 495 195" role="img" aria-labelledby="title">
  <title id="title">${formatNumber(total)} total contributions, current streak ${currentLength} days, longest streak ${longestLength} days</title>
  <style>
    text { font-family: "Segoe UI", Ubuntu, sans-serif; text-anchor: middle; }
    .value { font-size: 28px; font-weight: 700; fill: ${COLORS.primary}; }
    .label { font-size: 14px; fill: ${COLORS.primary}; }
    .range { font-size: 12px; fill: ${COLORS.muted}; }
    .current .value, .current .label { fill: ${COLORS.accent}; font-weight: 700; }
    g { animation: fade-in .6s ease-out backwards; }
    @keyframes fade-in { from { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { g { animation: none; } }
  </style>
  <rect width="495" height="195" rx="10" fill="${COLORS.background}"/>
  <path d="M165 28V170M330 28V170" stroke="${COLORS.divider}"/>${column(82.5, formatNumber(total), "Total Contributions", since)}
  <g class="current" transform="translate(247.5 0)">
    <circle cy="71" r="40" fill="none" stroke="${COLORS.primary}" stroke-width="5"/>
    <ellipse cy="32" rx="13" ry="18" fill="${COLORS.background}"/>
    <path d="${FLAME}" transform="translate(0 19.5)" fill="${COLORS.primary}"/>
    <text class="value" y="81">${currentLength}</text>
    <text class="label" y="140">Current Streak</text>
    <text class="range" y="166">${formatRange(current, today)}</text>
  </g>${column(412.5, longestLength, "Longest Streak", formatRange(longest, today))}
</svg>
`;
}
