import { useEffect, useMemo, useRef, useState } from "react";
import { APP_NAME, APP_TAGLINE } from "./config";
import Convert from "./components/Convert";
import { BrandIcon, CloudSunIcon, CoinsIcon, SparkQuoteIcon } from "./components/Icons";
import Quotes from "./components/Quotes";
import ThemeToggle from "./components/ThemeToggle";
import Weather from "./components/Weather";
import "./App.css";

const TABS = [
  { id: "weather", label: "Weather", icon: CloudSunIcon, title: "Weather" },
  { id: "currency", label: "Currency", icon: CoinsIcon, title: "Currency" },
  { id: "quotes", label: "Quotes", icon: SparkQuoteIcon, title: "Quotes" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("weather");
  const tabRefs = useRef([]);

  const todayLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      }).format(new Date());
    } catch {
      return "";
    }
  }, []);

  useEffect(() => {
    const current = TABS.find((t) => t.id === activeTab);
    document.title = current ? `${current.title} | ${APP_NAME}` : APP_NAME;
  }, [activeTab]);

  const selectTabByIndex = (index, focus = false) => {
    const target = TABS[index];
    if (!target) return;
    setActiveTab(target.id);
    if (focus) {
      requestAnimationFrame(() => {
        tabRefs.current[index]?.focus();
      });
    }
  };

  const handleTabKeyDown = (event, index) => {
    const lastIndex = TABS.length - 1;
    let nextIndex = null;

    if (event.key === "ArrowRight") {
      nextIndex = index === lastIndex ? 0 : index + 1;
    } else if (event.key === "ArrowLeft") {
      nextIndex = index === 0 ? lastIndex : index - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = lastIndex;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      selectTabByIndex(nextIndex, true);
    }
  };

  return (
    <div className="app-shell">
      <a href="#main-workspace" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <BrandIcon size={20} />
          </div>
          <div className="brand-text">
            <h1 className="brand-title">{APP_NAME}</h1>
            <p className="brand-tagline">{APP_TAGLINE}</p>
          </div>
        </div>

        <div className="header-actions">
          {todayLabel && <span className="date-chip">{todayLabel}</span>}
          <ThemeToggle />
        </div>
      </header>

      <main id="main-workspace" className="workspace-card">
        <div className="tablist" role="tablist" aria-label="Daily tools">
          {TABS.map((tab, index) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`${tab.id}-tab`}
                className="tab-button"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => selectTabByIndex(index)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
              >
                <Icon size={17} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id="weather-panel"
          aria-labelledby="weather-tab"
          hidden={activeTab !== "weather"}
        >
          {activeTab === "weather" && (
            <div className="tab-panel-body">
              <Weather />
            </div>
          )}
        </div>

        <div
          role="tabpanel"
          id="currency-panel"
          aria-labelledby="currency-tab"
          hidden={activeTab !== "currency"}
        >
          {activeTab === "currency" && (
            <div className="tab-panel-body">
              <Convert />
            </div>
          )}
        </div>

        <div
          role="tabpanel"
          id="quotes-panel"
          aria-labelledby="quotes-tab"
          hidden={activeTab !== "quotes"}
        >
          {activeTab === "quotes" && (
            <div className="tab-panel-body">
              <Quotes />
            </div>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <span>
          Weather by{" "}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo
          </a>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          Rates by{" "}
          <a href="https://frankfurter.dev/" target="_blank" rel="noreferrer">
            Frankfurter
          </a>
        </span>
      </footer>
    </div>
  );
}
