import { useState } from "react";
import Weather from "./components/Weather";
import Convert from "./components/Convert";
import Quotes from "./components/Quotes";
import "./App.css";

export default function App() {
  const [tab, setTab] = useState("weather");

  return (
    <div className="container">
      <h2>InfoHub</h2>

      <div style={{ textAlign: "center" }}>
        <button onClick={() => setTab("weather")}>Weather</button>
        <button onClick={() => setTab("currency")}>Currency</button>
        <button onClick={() => setTab("quotes")}>Quotes</button>
      </div>

      <div className="module tab-enter tab-enter-active">
  {tab === "weather" && <Weather />}
  {tab === "currency" && <Convert />}
  {tab === "quotes" && <Quotes />}
</div>

    </div>
  );
}
