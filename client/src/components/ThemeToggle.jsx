import { useEffect } from "react";
import { MoonIcon, SunIcon } from "./Icons";

function getSystemScheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredScheme() {
  try {
    const val = localStorage.getItem("color-scheme");
    return val === "light" || val === "dark" ? val : null;
  } catch {
    return null;
  }
}

function applySchemeMeta(value) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.content = value ?? "light dark";
  }
}

export default function ThemeToggle() {
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === "color-scheme") {
        applySchemeMeta(event.newValue === "light" || event.newValue === "dark" ? event.newValue : null);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleToggle = () => {
    const system = getSystemScheme();
    const current = readStoredScheme() ?? system;
    const target = current === "dark" ? "light" : "dark";

    try {
      if (target === system) {
        localStorage.removeItem("color-scheme");
        applySchemeMeta(null);
      } else {
        localStorage.setItem("color-scheme", target);
        applySchemeMeta(target);
      }
    } catch {
      applySchemeMeta(target === system ? null : target);
    }
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={handleToggle}
      title="Toggle color theme"
    >
      <SunIcon className="icon-sun" size={18} />
      <span className="visually-hidden icon-sun">Switch to light theme</span>
      <MoonIcon className="icon-moon" size={18} />
      <span className="visually-hidden icon-moon">Switch to dark theme</span>
    </button>
  );
}
