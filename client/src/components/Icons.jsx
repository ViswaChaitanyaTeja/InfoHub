const baseProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function BrandIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} strokeWidth={2}>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M18.7 5.3 17 7M7 17l-1.7 1.7" />
    </svg>
  );
}

export function CloudSunIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <path d="M12 3v1.5M18.4 5.6l-1.1 1.1M21 12h-1.5M5.6 5.6l1.1 1.1" />
      <path d="M8.5 13a4 4 0 0 1 7.2-1.9" />
      <path d="M7.5 19h8.2a3.3 3.3 0 0 0 .5-6.6 4.5 4.5 0 0 0-8.6-1A3.4 3.4 0 0 0 7.5 19Z" />
    </svg>
  );
}

export function CoinsIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <circle cx="9.5" cy="12" r="6" />
      <path d="M14.5 6.8a6 6 0 0 1 0 10.4" />
      <path d="M9.5 9v6M7.8 10.8c0-1 .8-1.5 1.7-1.5s1.7.5 1.7 1.4-.7 1.2-1.7 1.5-1.7.6-1.7 1.5.8 1.4 1.7 1.4 1.7-.5 1.7-1.4" />
    </svg>
  );
}

export function SparkQuoteIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <path d="M6 10h4v4a4 4 0 0 1-4 4" />
      <path d="M6 10V7.5A1.5 1.5 0 0 1 7.5 6h1A1.5 1.5 0 0 1 10 7.5V10" />
      <path d="M14 10h4v4a4 4 0 0 1-4 4" />
      <path d="M14 10V7.5A1.5 1.5 0 0 1 15.5 6h1A1.5 1.5 0 0 1 18 7.5V10" />
    </svg>
  );
}

export function SunIcon({ size = 18, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...baseProps}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

export function MoonIcon({ size = 18, className }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} {...baseProps}>
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
    </svg>
  );
}

export function LocateIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
    </svg>
  );
}

export function SwapIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <path d="M7 7h11m0 0-3-3m3 3-3 3" />
      <path d="M17 17H6m0 0 3 3m-3-3 3-3" />
    </svg>
  );
}

export function CopyIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function CheckIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <path d="m5 12 5 5 9-9" />
    </svg>
  );
}

export function BookmarkIcon({ size = 16, filled = false }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      {...baseProps}
      fill={filled ? "currentColor" : "none"}
    >
      <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-3.8L6 21V4Z" />
    </svg>
  );
}

export function ShareIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="m8.2 10.7 7.6-4M8.2 13.3l7.6 4" />
    </svg>
  );
}

export function RefreshIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <path d="M20 12a8 8 0 1 1-2.3-5.6L20 8.5" />
      <path d="M20 3.5v5h-5" />
    </svg>
  );
}

export function TrashIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" />
    </svg>
  );
}

export function AlertIcon({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v4.5M12 16h.01" />
    </svg>
  );
}

export function SunriseIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <path d="M12 3v4M5.6 9.6l1.4 1.4M18.4 9.6 17 11M3 18h18M7.5 18a4.5 4.5 0 0 1 9 0" />
      <path d="m9.5 5.5 2.5-2.5 2.5 2.5" />
    </svg>
  );
}

export function SunsetIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps}>
      <path d="M12 3v4M5.6 9.6l1.4 1.4M18.4 9.6 17 11M3 18h18M7.5 18a4.5 4.5 0 0 1 9 0" />
      <path d="m9.5 4.5 2.5 2.5 2.5-2.5" />
    </svg>
  );
}

export function WeatherGlyph({ icon, size = 44 }) {
  const stroke = 1.65;
  switch (icon) {
    case "sun":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} strokeWidth={stroke} style={{ color: "var(--warning)" }}>
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
    case "moon":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} strokeWidth={stroke} style={{ color: "var(--accent)" }}>
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        </svg>
      );
    case "moon-cloud":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} strokeWidth={stroke} style={{ color: "var(--accent)" }}>
          <path d="M16.5 9.2A4.5 4.5 0 0 1 11.2 4a4.5 4.5 0 0 0 5.3 5.2Z" />
          <path d="M7.2 19h8.6a3.2 3.2 0 0 0 .4-6.4 4.3 4.3 0 0 0-8.2-.9A3.3 3.3 0 0 0 7.2 19Z" />
        </svg>
      );
    case "cloud":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} strokeWidth={stroke} style={{ color: "var(--text-secondary)" }}>
          <path d="M7 18.5h9.5a3.8 3.8 0 0 0 .5-7.6 5.2 5.2 0 0 0-9.9-1.1A4 4 0 0 0 7 18.5Z" />
        </svg>
      );
    case "fog":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} strokeWidth={stroke} style={{ color: "var(--text-secondary)" }}>
          <path d="M6.5 14h11a3 3 0 0 0 .3-6 4.4 4.4 0 0 0-8.3-1A3.2 3.2 0 0 0 6.5 14Z" />
          <path d="M5 17.5h14M7 20.5h10" />
        </svg>
      );
    case "rain":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} strokeWidth={stroke} style={{ color: "var(--accent)" }}>
          <path d="M7 14.5h9.5a3.5 3.5 0 0 0 .4-7 4.7 4.7 0 0 0-8.9-1A3.6 3.6 0 0 0 7 14.5Z" />
          <path d="M8.5 17.5l-1 2.5M12.5 17.5l-1 2.5M16.5 17.5l-1 2.5" />
        </svg>
      );
    case "snow":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} strokeWidth={stroke} style={{ color: "var(--accent)" }}>
          <path d="M7 14.5h9.5a3.5 3.5 0 0 0 .4-7 4.7 4.7 0 0 0-8.9-1A3.6 3.6 0 0 0 7 14.5Z" />
          <path d="M8.5 18h.01M12 19.5h.01M15.5 18h.01" strokeWidth={2.5} />
        </svg>
      );
    case "storm":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} strokeWidth={stroke} style={{ color: "var(--warning)" }}>
          <path d="M7 14h9.5a3.5 3.5 0 0 0 .4-7 4.7 4.7 0 0 0-8.9-1A3.6 3.6 0 0 0 7 14Z" />
          <path d="m13 14-2.5 4h3l-2 3.5" />
        </svg>
      );
    case "sun-cloud":
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" {...baseProps} strokeWidth={stroke} style={{ color: "var(--warning)" }}>
          <path d="M12.5 3.5v1.5M18 5.8l-1 1M20.5 11.2H19M7 5.8l1 1" />
          <path d="M9.5 11.8a3.3 3.3 0 0 1 6.1-1.6" />
          <path d="M7.2 18.5h8.6a3.2 3.2 0 0 0 .4-6.4 4.3 4.3 0 0 0-8.2-.9 3.3 3.3 0 0 0-.8 7.3Z" />
        </svg>
      );
  }
}
