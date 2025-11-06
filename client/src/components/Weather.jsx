import { useState } from "react";
import axios from "axios";

export default function Weather() {
  const [city, setCity] = useState("Hyderabad");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const fetchWeather = async () => {
    if (!city.trim()) return;
    setLoading(true); setErr(""); setData(null);
    try {
      const res = await axios.get(`http://localhost:5000/api/weather`, { params: { city } });
      setData(res.data.data);
    } catch (e) {
      setErr(e?.response?.data?.error || "Failed to load weather");
    } finally {
      setLoading(false);
    }
  };

  // helper to animate temp count-up
  const Temp = ({ value }) => {
    const [t, setT] = useState(0);
    // simple count-up effect
    React.useEffect(() => {
      let start = 0;
      const end = Math.round(value);
      if (isNaN(end)) return;
      const step = Math.max(1, Math.floor(end / 20));
      const id = setInterval(() => {
        start += step;
        if (start >= end) { setT(end); clearInterval(id); }
        else setT(start);
      }, 18);
      return () => clearInterval(id);
    }, [value]);
    return <span className="temp-big">{t}°C</span>;
  };

  const iconUrl = data?.icon ? `https://openweathermap.org/img/wn/${data.icon}@2x.png` : "";

  return (
    <div className="fade-in">
      <h3>Weather</h3>
      <input
        className="input"
        value={city}
        onChange={e => setCity(e.target.value)}
        placeholder="Enter city e.g. Hyderabad"
      />
      <button onClick={fetchWeather}>Check</button>

      {loading && <div className="spinner" />}

      {err && <p className="result" style={{background:"#ffe8e8", color:"#7a0b0b"}}>{err}</p>}

      {data && !loading && !err && (
        <div className="weather-card fade-in">
          <div className="weather-left">
            <div className="weather-city">{data.city}</div>
            <div className="weather-cond">{data.condition}</div>
          </div>
          <div className="temp-row">
            <Temp value={data.temperature} />
            {iconUrl && <img className="pulse" src={iconUrl} alt="icon" width="72" height="72" />}
          </div>
        </div>
      )}
    </div>
  );
}
