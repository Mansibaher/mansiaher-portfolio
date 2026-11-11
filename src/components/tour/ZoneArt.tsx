// Static line drawings used in calm mode and without JavaScript. Decorative:
// the step list next to each drawing carries the same information as text.

const common = { viewBox: "0 0 320 150", className: "tour-art", "aria-hidden": true } as const;

export function ZoneArt({ scenario }: { scenario: string }) {
  switch (scenario) {
    case "devpilot-ai":
      return (
        <svg {...common}>
          {[0, 1, 2].map((i) => (
            <rect key={i} x={14 + i * 8} y={22 + i * 22} width="64" height="44" rx="3" className="tour-art__box" />
          ))}
          <path d="M104 74h44" className="tour-art__flow" />
          <rect x="150" y="50" width="48" height="48" rx="4" className="tour-art__box" />
          <path d="M198 74h34" className="tour-art__flow" />
          <ellipse cx="262" cy="38" rx="30" ry="9" className="tour-art__box" />
          <path d="M232 38v72c0 5 13 9 30 9s30-4 30-9V38" className="tour-art__box" />
          <path d="M238 74h48M238 92h34" className="tour-art__hot" />
        </svg>
      );
    case "water-leak":
      return (
        <svg {...common}>
          <path d="M22 34h86v82h96V34h94M108 75h96M204 75h94" className="tour-art__flow" />
          {[[22, 34], [108, 34], [204, 34], [298, 34], [108, 116], [204, 116], [298, 75], [108, 75]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="6" className="tour-art__box" />
          ))}
          <circle cx="204" cy="75" r="9" className="tour-art__hot" />
          <circle cx="204" cy="75" r="17" className="tour-art__hot" opacity="0.45" />
        </svg>
      );
    case "knowledge-copilot":
      return (
        <svg {...common}>
          <rect x="14" y="30" width="48" height="66" rx="3" className="tour-art__box" />
          <rect x="24" y="42" width="48" height="66" rx="3" className="tour-art__box" />
          <path d="M80 74h24" className="tour-art__flow" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={110 + (i % 2) * 26} y={32 + Math.floor(i / 2) * 30} width="20" height="20" rx="2" className="tour-art__box" />
          ))}
          <path d="M164 74h18" className="tour-art__flow" />
          {[[196, 46], [214, 92], [232, 60], [212, 66], [240, 96]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4" className="tour-art__hot" />
          ))}
          <rect x="258" y="42" width="52" height="66" rx="3" className="tour-art__box" />
          <path d="M266 60h36M266 72h30M266 92h14" className="tour-art__hot" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <defs>
            <radialGradient id="tour-art-heat">
              <stop offset="0" stopColor="#fbbf24" stopOpacity="0.9" />
              <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="62" cy="75" rx="40" ry="50" className="tour-art__box" />
          <path d="M62 27v96" className="tour-art__box" />
          <path d="M110 75h22" className="tour-art__flow" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={140 + i * 20} y={36 + i * 10} width="10" height={78 - i * 20} className="tour-art__box" />
          ))}
          <path d="M202 75h22" className="tour-art__flow" />
          <ellipse cx="264" cy="75" rx="40" ry="50" className="tour-art__box" />
          <circle cx="280" cy="58" r="24" fill="url(#tour-art-heat)" />
        </svg>
      );
  }
}
