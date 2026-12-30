export const APP_NAME = "InfoHub";
export const APP_TAGLINE = "Weather, rates & daily spark";

// Leave empty to use free, CORS-enabled public APIs directly from the browser.
// Set VITE_API_BASE_URL (e.g. "http://localhost:5000") to route through the Express server.
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

export const DEFAULT_CITY = "Hyderabad";

export const POPULAR_CITIES = [
  "Hyderabad",
  "Bengaluru",
  "Mumbai",
  "London",
  "New York",
  "Tokyo",
];

// Supported by Frankfurter v2 (api.frankfurter.dev)
export const CURRENCIES = [
  { code: "INR", name: "Indian Rupee", symbol: "₹", flag: "IN" },
  { code: "USD", name: "US Dollar", symbol: "$", flag: "US" },
  { code: "EUR", name: "Euro", symbol: "€", flag: "EU" },
  { code: "GBP", name: "British Pound", symbol: "£", flag: "GB" },
  { code: "AED", name: "UAE Dirham", symbol: "AED", flag: "AE" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", flag: "JP" },
  { code: "AUD", name: "Australian Dollar", symbol: "A$", flag: "AU" },
  { code: "CAD", name: "Canadian Dollar", symbol: "C$", flag: "CA" },
  { code: "CHF", name: "Swiss Franc", symbol: "CHF", flag: "CH" },
  { code: "SGD", name: "Singapore Dollar", symbol: "S$", flag: "SG" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", flag: "CN" },
  { code: "NZD", name: "New Zealand Dollar", symbol: "NZ$", flag: "NZ" },
  { code: "SEK", name: "Swedish Krona", symbol: "kr", flag: "SE" },
];

export const QUICK_TARGET_CODES = ["USD", "EUR", "GBP", "JPY", "INR", "SGD"];

export const QUOTE_CATEGORIES = ["All", "Focus", "Wisdom", "Resilience", "Creativity"];
