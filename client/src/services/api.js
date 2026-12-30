import { API_BASE_URL } from "../config";
import { pickRandomCuratedQuote } from "../data/quotes";
import { describeWeatherCode } from "../utils/weatherCodes";

const DEFAULT_TIMEOUT_MS = 9000;

async function fetchJson(url, { signal, timeoutMs = DEFAULT_TIMEOUT_MS, ...options } = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const abortFromCaller = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException("Request aborted", "AbortError");
    }
    signal.addEventListener("abort", abortFromCaller, { once: true });
  }

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    if (!res.ok) {
      const msg = json?.error || json?.message || `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return json;
  } catch (err) {
    if (err.name === "AbortError" && signal?.aborted) {
      throw err;
    }
    if (err.name === "AbortError") {
      throw new Error("Request timed out. Please check your connection and try again.");
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}

async function fetchOpenMeteoForecast({ latitude, longitude, name, region, signal }) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,pressure_msl",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max",
    forecast_days: "4",
    timezone: "auto",
  });

  const forecast = await fetchJson(`https://api.open-meteo.com/v1/forecast?${params}`, { signal });
  const c = forecast.current;
  const d = forecast.daily;
  const meta = describeWeatherCode(c.weather_code, c.is_day);

  const daily = (d.time || []).slice(0, 4).map((date, idx) => {
    const dayMeta = describeWeatherCode(d.weather_code[idx], 1);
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

export async function getWeatherByCity(city, { signal } = {}) {
  const trimmed = city.trim();
  if (!trimmed) {
    throw new Error("Please enter a city name.");
  }

  if (API_BASE_URL) {
    const json = await fetchJson(
      `${API_BASE_URL}/api/weather?city=${encodeURIComponent(trimmed)}`,
      { signal }
    );
    return json.data;
  }

  const geoParams = new URLSearchParams({
    name: trimmed,
    count: "1",
    language: "en",
    format: "json",
  });
  const geo = await fetchJson(`https://geocoding-api.open-meteo.com/v1/search?${geoParams}`, {
    signal,
  });

  const place = geo?.results?.[0];
  if (!place) {
    throw new Error(`Could not find weather for "${trimmed}". Try a nearby major city.`);
  }

  const regionParts = [place.admin1, place.country].filter(Boolean);
  return fetchOpenMeteoForecast({
    latitude: place.latitude,
    longitude: place.longitude,
    name: place.name,
    region: regionParts.join(", "),
    signal,
  });
}

export async function getWeatherByCoords(latitude, longitude, { signal } = {}) {
  if (API_BASE_URL) {
    const json = await fetchJson(
      `${API_BASE_URL}/api/weather?lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}`,
      { signal }
    );
    return json.data;
  }

  let name = "Current location";
  let region = `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;

  try {
    const revParams = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      localityLanguage: "en",
    });
    const rev = await fetchJson(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?${revParams}`,
      { signal, timeoutMs: 4000 }
    );
    if (rev?.city || rev?.locality) {
      name = rev.city || rev.locality;
      region = [rev.principalSubdivision, rev.countryName].filter(Boolean).join(", ");
    }
  } catch {
    // Non-fatal: keep coordinate label if reverse geocoding fails
  }

  return fetchOpenMeteoForecast({ latitude, longitude, name, region, signal });
}

export async function getExchangeRates(base = "INR", { signal } = {}) {
  if (API_BASE_URL) {
    const json = await fetchJson(
      `${API_BASE_URL}/api/convert?base=${encodeURIComponent(base)}`,
      { signal }
    );
    return json.data;
  }

  const rows = await fetchJson(
    `https://api.frankfurter.dev/v2/rates?base=${encodeURIComponent(base)}`,
    { signal }
  );

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error(`No exchange rates returned for ${base}.`);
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

  return {
    base,
    date: latestDate,
    rates,
  };
}

export async function getRandomQuote({ category = "All", excludeText = "", signal } = {}) {
  // Category-specific pulls use the curated tagged collection so filters are always accurate
  if (category && category !== "All") {
    return pickRandomCuratedQuote(category, excludeText);
  }

  if (API_BASE_URL) {
    try {
      const json = await fetchJson(`${API_BASE_URL}/api/quote`, { signal, timeoutMs: 5000 });
      if (json?.data?.quote) {
        return {
          id: `live-${Date.now()}`,
          quote: json.data.quote,
          author: json.data.author || "Unknown",
          category: json.data.category || "Wisdom",
          source: json.data.source || "live",
        };
      }
    } catch (err) {
      if (err.name === "AbortError") throw err;
    }
  }

  try {
    const json = await fetchJson("https://dummyjson.com/quotes/random", {
      signal,
      timeoutMs: 5000,
    });
    if (json?.quote && json.quote !== excludeText) {
      return {
        id: `live-${json.id ?? Date.now()}`,
        quote: json.quote,
        author: json.author || "Unknown",
        category: "Inspiration",
        source: "live",
      };
    }
  } catch (err) {
    if (err.name === "AbortError") throw err;
    // Fall back transparently to the curated library
  }

  return pickRandomCuratedQuote("All", excludeText);
}
