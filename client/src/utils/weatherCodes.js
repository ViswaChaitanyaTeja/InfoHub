// WMO Weather interpretation codes used by Open-Meteo
// https://open-meteo.com/en/docs
const WMO_MAP = {
  0: { label: "Clear sky", icon: "sun" },
  1: { label: "Mainly clear", icon: "sun-cloud" },
  2: { label: "Partly cloudy", icon: "sun-cloud" },
  3: { label: "Overcast", icon: "cloud" },
  45: { label: "Foggy", icon: "fog" },
  48: { label: "Rime fog", icon: "fog" },
  51: { label: "Light drizzle", icon: "rain" },
  53: { label: "Moderate drizzle", icon: "rain" },
  55: { label: "Dense drizzle", icon: "rain" },
  56: { label: "Freezing drizzle", icon: "snow" },
  57: { label: "Heavy freezing drizzle", icon: "snow" },
  61: { label: "Light rain", icon: "rain" },
  63: { label: "Moderate rain", icon: "rain" },
  65: { label: "Heavy rain", icon: "rain" },
  66: { label: "Freezing rain", icon: "snow" },
  67: { label: "Heavy freezing rain", icon: "snow" },
  71: { label: "Light snow", icon: "snow" },
  73: { label: "Moderate snow", icon: "snow" },
  75: { label: "Heavy snow", icon: "snow" },
  77: { label: "Snow grains", icon: "snow" },
  80: { label: "Rain showers", icon: "rain" },
  81: { label: "Moderate showers", icon: "rain" },
  82: { label: "Violent showers", icon: "storm" },
  85: { label: "Snow showers", icon: "snow" },
  86: { label: "Heavy snow showers", icon: "snow" },
  95: { label: "Thunderstorm", icon: "storm" },
  96: { label: "Thunderstorm with hail", icon: "storm" },
  99: { label: "Severe thunderstorm", icon: "storm" },
};

export function describeWeatherCode(code, isDay = 1) {
  const entry = WMO_MAP[code] || { label: "Clear", icon: "sun-cloud" };
  let icon = entry.icon;
  if (!isDay && icon === "sun") icon = "moon";
  if (!isDay && icon === "sun-cloud") icon = "moon-cloud";
  return { label: entry.label, icon };
}

export function formatTemp(celsius, unit = "C") {
  if (typeof celsius !== "number" || Number.isNaN(celsius)) return "--";
  const value = unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
  return Math.round(value);
}

export function formatShortDay(isoDate, index) {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";
  try {
    const [y, m, d] = isoDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return new Intl.DateTimeFormat(undefined, { weekday: "short", timeZone: "UTC" }).format(dt);
  } catch {
    return isoDate;
  }
}

export function formatTimeFromIso(isoDateTime) {
  if (!isoDateTime || !isoDateTime.includes("T")) return "--:--";
  const timePart = isoDateTime.split("T")[1].slice(0, 5);
  const [hStr, mStr] = timePart.split(":");
  const h = Number(hStr);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${mStr} ${suffix}`;
}
