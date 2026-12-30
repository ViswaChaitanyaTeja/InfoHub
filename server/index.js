import cors from "cors";
import express from "express";

const PORT = Number(process.env.PORT || 5000);
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";

const app = express();
app.use(cors({ origin: ALLOWED_ORIGIN === "*" ? true : ALLOWED_ORIGIN.split(",").map((s) => s.trim()) }));
app.use(express.json());

// Simple in-memory TTL cache to reduce redundant upstream API requests
const cache = new Map();
function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}
function setCached(key, value, ttlMs) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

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
  61: { label: "Light rain", icon: "rain" },
  63: { label: "Moderate rain", icon: "rain" },
  65: { label: "Heavy rain", icon: "rain" },
  71: { label: "Light snow", icon: "snow" },
  73: { label: "Moderate snow", icon: "snow" },
  75: { label: "Heavy snow", icon: "snow" },
  80: { label: "Rain showers", icon: "rain" },
  81: { label: "Moderate showers", icon: "rain" },
  82: { label: "Violent showers", icon: "storm" },
  95: { label: "Thunderstorm", icon: "storm" },
};

function describeCode(code, isDay = 1) {
  const base = WMO_MAP[code] || { label: "Clear", icon: "sun-cloud" };
  let icon = base.icon;
  if (!isDay && icon === "sun") icon = "moon";
  if (!isDay && icon === "sun-cloud") icon = "moon-cloud";
  return { label: base.label, icon };
}

const FALLBACK_QUOTES = [
  { quote: "Small, consistent steps outperform occasional bursts of intensity.", author: "James Clear", category: "Focus" },
  { quote: "Simplicity is about subtracting the obvious and adding the meaningful.", author: "John Maeda", category: "Creativity" },
  { quote: "Good design is as little design as possible.", author: "Dieter Rams", category: "Creativity" },
  { quote: "Well begun is half done.", author: "Aristotle", category: "Wisdom" },
  { quote: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius", category: "Resilience" },
];

async function fetchJsonWithTimeout(url, timeoutMs = 8000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) {
    throw new Error(`Upstream request failed (${res.status})`);
  }
  return res.json();
}

async function loadForecast(latitude, longitude, name, region) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,pressure_msl",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max",
    forecast_days: "4",
    timezone: "auto",
  });

  const forecast = await fetchJsonWithTimeout(`https://api.open-meteo.com/v1/forecast?${params}`);
  const c = forecast.current;
  const d = forecast.daily;
  const meta = describeCode(c.weather_code, c.is_day);

  const daily = (d.time || []).slice(0, 4).map((date, idx) => {
    const dayMeta = describeCode(d.weather_code[idx], 1);
    return {
      date,
      condition: dayMeta.label,
      icon: dayMeta.icon,
      tempMax: d.temperature_2m_max[idx],
      tempMin: d.temperature_2m_min[idx],
      precipChance: d.precipitation_probability_max?.[idx] ?? 0,
    };
  });

  return {
    city: name,
    region: region || "",
    temperature: c.temperature_2m,
    feelsLike: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    windSpeed: c.wind_speed_10m,
    pressure: c.pressure_msl,
    precipitation: c.precipitation,
    condition: meta.label,
    icon: meta.icon,
    isDay: Boolean(c.is_day),
    sunrise: d.sunrise?.[0] || "",
    sunset: d.sunset?.[0] || "",
    timezone: forecast.timezone || "",
    daily,
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", uptime: Math.round(process.uptime()) });
});

app.get("/api/weather", async (req, res) => {
  try {
    const city = typeof req.query.city === "string" ? req.query.city.trim() : "";
    const lat = req.query.lat !== undefined ? Number(req.query.lat) : NaN;
    const lon = req.query.lon !== undefined ? Number(req.query.lon) : NaN;

    if (Number.isFinite(lat) && Number.isFinite(lon)) {
      if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        return res.status(400).json({ error: "Invalid coordinates." });
      }
      const cacheKey = `weather:coord:${lat.toFixed(2)},${lon.toFixed(2)}`;
      const cached = getCached(cacheKey);
      if (cached) return res.json({ data: cached, cached: true });

      const data = await loadForecast(lat, lon, "Current location", `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`);
      setCached(cacheKey, data, 10 * 60 * 1000);
      return res.json({ data });
    }

    if (!city) {
      return res.status(400).json({ error: "Query parameter 'city' (or 'lat' & 'lon') is required." });
    }

    const cacheKey = `weather:city:${city.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json({ data: cached, cached: true });

    const geoParams = new URLSearchParams({ name: city, count: "1", language: "en", format: "json" });
    const geo = await fetchJsonWithTimeout(`https://geocoding-api.open-meteo.com/v1/search?${geoParams}`);
    const place = geo?.results?.[0];
    if (!place) {
      return res.status(404).json({ error: `Could not find weather for "${city}".` });
    }

    const region = [place.admin1, place.country].filter(Boolean).join(", ");
    const data = await loadForecast(place.latitude, place.longitude, place.name, region);
    setCached(cacheKey, data, 10 * 60 * 1000);
    return res.json({ data });
  } catch (err) {
    console.error("Weather API error:", err.message);
    return res.status(502).json({ error: "Failed to fetch weather data." });
  }
});

async function fetchRatesFromFrankfurter(base) {
  const rows = await fetchJsonWithTimeout(
    `https://api.frankfurter.dev/v2/rates?base=${encodeURIComponent(base)}`
  );
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error(`No exchange rates returned for ${base}`);
  }
  const rates = { [base]: 1 };
  let latestDate = "";
  for (const row of rows) {
    if (row?.quote && typeof row.rate === "number") {
      rates[row.quote] = row.rate;
      if (row.date && row.date > latestDate) {
        latestDate = row.date;
      }
    }
  }
  return { base, date: latestDate, rates };
}

app.get("/api/convert", async (req, res) => {
  try {
    const base = typeof req.query.base === "string" ? req.query.base.trim().toUpperCase() : "INR";
    if (!/^[A-Z]{3}$/.test(base)) {
      return res.status(400).json({ error: "Invalid base currency code." });
    }

    const cacheKey = `fx:${base}`;
    const cached = getCached(cacheKey);
    if (cached) return res.json({ data: cached, cached: true });

    const data = await fetchRatesFromFrankfurter(base);
    setCached(cacheKey, data, 30 * 60 * 1000);
    return res.json({ data });
  } catch (err) {
    console.error("FX API error:", err.message);
    return res.status(502).json({ error: "Failed to fetch exchange rates." });
  }
});

// Backward-compatible POST /api/convert endpoint
app.post("/api/convert", async (req, res) => {
  try {
    const amount = Number(req.body?.amount);
    const from = typeof req.body?.from === "string" ? req.body.from.trim().toUpperCase() : "INR";
    if (!Number.isFinite(amount) || amount < 0) {
      return res.status(400).json({ error: "A valid non-negative 'amount' is required." });
    }
    if (!/^[A-Z]{3}$/.test(from)) {
      return res.status(400).json({ error: "Invalid source currency code." });
    }

    const cacheKey = `fx:${from}`;
    let rateData = getCached(cacheKey);
    if (!rateData) {
      rateData = await fetchRatesFromFrankfurter(from);
      setCached(cacheKey, rateData, 30 * 60 * 1000);
    }

    const converted = Object.fromEntries(
      Object.entries(rateData.rates).map(([code, rate]) => [code, Number((amount * rate).toFixed(2))])
    );
    return res.json({ data: converted, base: from, date: rateData.date });
  } catch (err) {
    console.error("FX convert error:", err.message);
    return res.status(502).json({ error: "Failed to convert currency." });
  }
});

app.get("/api/quote", async (_req, res) => {
  try {
    const json = await fetchJsonWithTimeout("https://dummyjson.com/quotes/random", 5000);
    if (json?.quote) {
      return res.json({
        data: {
          quote: json.quote,
          author: json.author || "Unknown",
          category: "Inspiration",
          source: "live",
        },
      });
    }
  } catch {
    // Fall through to curated fallback quote
  }
  const pick = FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
  return res.json({ data: { ...pick, source: "curated" } });
});

app.listen(PORT, () => {
  console.log(`InfoHub server running on http://localhost:${PORT}`);
});
