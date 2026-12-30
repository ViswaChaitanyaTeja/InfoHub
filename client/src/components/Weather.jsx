import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_CITY, POPULAR_CITIES } from "../config";
import { getWeatherByCity, getWeatherByCoords } from "../services/api";
import { formatShortDay, formatTemp, formatTimeFromIso } from "../utils/weatherCodes";
import { AlertIcon, LocateIcon, SunriseIcon, SunsetIcon, WeatherGlyph } from "./Icons";
import Spinner from "./Spinner";

function AnimatedTemp({ celsius, unit }) {
  const target = formatTemp(celsius, unit);
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (typeof target !== "number") return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplay(target);
      return;
    }

    let current = display;
    if (typeof current !== "number" || current === target) {
      setDisplay(target);
      return;
    }

    const diff = target - current;
    const steps = 16;
    let stepIndex = 0;

    const timer = setInterval(() => {
      stepIndex += 1;
      if (stepIndex >= steps) {
        setDisplay(target);
        clearInterval(timer);
      } else {
        setDisplay(Math.round(current + (diff * stepIndex) / steps));
      }
    }, 18);

    return () => clearInterval(timer);
    // Intentionally animate only when target changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);

  return (
    <span className="weather-temp">
      {display}°{unit}
    </span>
  );
}

export default function Weather() {
  const [city, setCity] = useState(DEFAULT_CITY);
  const [unit, setUnit] = useState(() => {
    try {
      return localStorage.getItem("weather-unit") === "F" ? "F" : "C";
    } catch {
      return "C";
    }
  });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [inputError, setInputError] = useState("");
  const [lastQuery, setLastQuery] = useState({ type: "city", value: DEFAULT_CITY });
  const abortRef = useRef(null);
  const inputRef = useRef(null);

  const loadCity = useCallback(async (cityName) => {
    const trimmed = cityName.trim();
    if (!trimmed) {
      setInputError("Enter a city name to check the weather.");
      inputRef.current?.focus();
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setInputError("");
    setError("");
    setLoading(true);
    setLastQuery({ type: "city", value: trimmed });

    try {
      const result = await getWeatherByCity(trimmed, { signal: controller.signal });
      setData(result);
    } catch (err) {
      if (err.name === "AbortError") return;
      setError(err.message || "Unable to load weather right now.");
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLocating(true);
    setLoading(true);
    setError("");
    setInputError("");

    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        setLastQuery({
          type: "coords",
          lat: coords.latitude,
          lon: coords.longitude,
        });
        try {
          const result = await getWeatherByCoords(coords.latitude, coords.longitude, {
            signal: controller.signal,
          });
          setData(result);
          setCity(result.city);
        } catch (err) {
          if (err.name !== "AbortError") {
            setError(err.message || "Could not load weather for your location.");
          }
        } finally {
          setLocating(false);
          if (abortRef.current === controller) setLoading(false);
        }
      },
      (geoErr) => {
        setLocating(false);
        setLoading(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError("Location permission was denied. Search for a city instead.");
        } else {
          setError("Could not determine your location. Try searching by city name.");
        }
      },
      { timeout: 8000 }
    );
  };

  useEffect(() => {
    loadCity(DEFAULT_CITY);
    return () => abortRef.current?.abort();
  }, [loadCity]);

  const handleUnitChange = (nextUnit) => {
    setUnit(nextUnit);
    try {
      localStorage.setItem("weather-unit", nextUnit);
    } catch {
      // Ignore storage failures
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    loadCity(city);
  };

  const handleRetry = () => {
    if (lastQuery.type === "coords") {
      handleUseLocation();
    } else {
      loadCity(lastQuery.value);
    }
  };

  return (
    <div className="panel-enter">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Local weather</h2>
          <p className="panel-subtitle">Current conditions and 4-day outlook</p>
        </div>

        <div className="segmented" role="group" aria-label="Temperature unit">
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={unit === "C"}
            onClick={() => handleUnitChange("C")}
          >
            °C
          </button>
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={unit === "F"}
            onClick={() => handleUnitChange("F")}
          >
            °F
          </button>
        </div>
      </div>

      <search>
        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="weather-city-input" className="field-label">
              City
            </label>
            <div className="input-row">
              <input
                ref={inputRef}
                id="weather-city-input"
                name="city"
                type="search"
                className="input"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  if (inputError) setInputError("");
                }}
                placeholder="Search city (e.g. Hyderabad, Tokyo)"
                autoComplete="address-level2"
                enterKeyHint="search"
                aria-invalid={Boolean(inputError)}
                aria-describedby={inputError ? "weather-city-error" : undefined}
              />
              <button
                type="button"
                className="btn btn-secondary btn-icon"
                onClick={handleUseLocation}
                disabled={locating}
                aria-label="Use my current location"
                title="Use my current location"
              >
                <LocateIcon />
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading && !locating}>
                Check
              </button>
            </div>
            {inputError && (
              <span id="weather-city-error" className="inline-status" style={{ color: "var(--danger)" }}>
                {inputError}
              </span>
            )}
          </div>
        </form>
      </search>

      <div className="chip-row" aria-label="Quick city shortcuts">
        {POPULAR_CITIES.map((name) => {
          const isCurrent = data?.city?.toLowerCase() === name.toLowerCase();
          return (
            <button
              key={name}
              type="button"
              className="chip"
              aria-pressed={isCurrent}
              onClick={() => {
                setCity(name);
                loadCity(name);
              }}
            >
              {name}
            </button>
          );
        })}
      </div>

      {loading && <Spinner label={locating ? "Finding your location…" : "Loading forecast…"} />}

      {error && !loading && (
        <div className="alert alert-error" role="alert">
          <div className="alert-content">
            <AlertIcon />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-ghost" onClick={handleRetry}>
            Retry
          </button>
        </div>
      )}

      {data && !loading && !error && (
        <div className="weather-results" aria-live="polite">
          <div className="weather-hero">
            <div className="weather-location">
              <div className="weather-city">{data.city}</div>
              {data.region && <div className="weather-region">{data.region}</div>}
              <div className="weather-condition">{data.condition}</div>
            </div>
            <div className="weather-temp-group">
              <div className="weather-icon-wrap">
                <WeatherGlyph icon={data.icon} size={46} />
              </div>
              <AnimatedTemp celsius={data.temperature} unit={unit} />
            </div>
          </div>

          <div className="weather-metrics">
            <div className="metric-item">
              <span className="metric-label">Feels like</span>
              <span className="metric-value">
                {formatTemp(data.feelsLike, unit)}°{unit}
              </span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Humidity</span>
              <span className="metric-value">{Math.round(data.humidity)}%</span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Wind</span>
              <span className="metric-value">
                {unit === "F"
                  ? `${Math.round(data.windSpeed * 0.621371)} mph`
                  : `${Math.round(data.windSpeed)} km/h`}
              </span>
            </div>
            <div className="metric-item">
              <span className="metric-label">Pressure</span>
              <span className="metric-value">{Math.round(data.pressure)} hPa</span>
            </div>
          </div>

          {(data.sunrise || data.sunset) && (
            <div className="sun-times">
              {data.sunrise && (
                <span className="sun-time">
                  <SunriseIcon /> Sunrise {formatTimeFromIso(data.sunrise)}
                </span>
              )}
              {data.sunset && (
                <span className="sun-time">
                  <SunsetIcon /> Sunset {formatTimeFromIso(data.sunset)}
                </span>
              )}
            </div>
          )}

          {Array.isArray(data.daily) && data.daily.length > 0 && (
            <div className="forecast-strip" aria-label="4-day forecast">
              {data.daily.map((day, idx) => (
                <div key={day.date} className="forecast-day">
                  <span className="forecast-name">{formatShortDay(day.date, idx)}</span>
                  <WeatherGlyph icon={day.icon} size={24} />
                  <div className="forecast-temps">
                    <span className="forecast-high">{formatTemp(day.tempMax, unit)}°</span>
                    <span className="forecast-low">{formatTemp(day.tempMin, unit)}°</span>
                  </div>
                  <span className="forecast-rain">
                    {day.precipChance > 0 ? `${day.precipChance}% rain` : "Dry"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
