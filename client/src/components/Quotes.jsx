import { useCallback, useEffect, useRef, useState } from "react";
import { QUOTE_CATEGORIES } from "../config";
import { getRandomQuote } from "../services/api";
import { BookmarkIcon, CheckIcon, CopyIcon, RefreshIcon, ShareIcon, TrashIcon } from "./Icons";
import Spinner from "./Spinner";

const STORAGE_KEY = "infohub-saved-quotes";

function readSavedQuotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function Quotes() {
  const [view, setView] = useState("discover");
  const [category, setCategory] = useState("All");
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(readSavedQuotes);
  const [statusMessage, setStatusMessage] = useState("");
  const abortRef = useRef(null);
  const statusTimerRef = useRef(null);

  const announce = (msg) => {
    setStatusMessage(msg);
    clearTimeout(statusTimerRef.current);
    statusTimerRef.current = setTimeout(() => setStatusMessage(""), 2200);
  };

  const fetchNext = useCallback(
    async (selectedCategory = category, excludeText = "") => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      try {
        const next = await getRandomQuote({
          category: selectedCategory,
          excludeText,
          signal: controller.signal,
        });
        setCurrent(next);
      } catch (err) {
        if (err.name === "AbortError") return;
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
        }
      }
    },
    [category]
  );

  useEffect(() => {
    fetchNext("All", "");
    return () => {
      abortRef.current?.abort();
      clearTimeout(statusTimerRef.current);
    };
    // Run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistSaved = (nextList) => {
    setSaved(nextList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  };

  const isSaved = current ? saved.some((q) => q.quote === current.quote) : false;

  const handleToggleSave = () => {
    if (!current) return;
    if (isSaved) {
      persistSaved(saved.filter((q) => q.quote !== current.quote));
      announce("Removed from saved");
    } else {
      persistSaved([
        {
          id: current.id || `saved-${Date.now()}`,
          quote: current.quote,
          author: current.author,
          category: current.category,
        },
        ...saved,
      ]);
      announce("Saved quote");
    }
  };

  const handleCopy = async (item = current) => {
    if (!item) return;
    const text = `“${item.quote}” — ${item.author}`;
    try {
      await navigator.clipboard.writeText(text);
      announce("Copied to clipboard");
    } catch {
      announce("Copy unavailable");
    }
  };

  const handleShare = async () => {
    if (!current || !navigator.share) return;
    try {
      await navigator.share({
        title: "Daily Quote",
        text: `“${current.quote}” — ${current.author}`,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    fetchNext(nextCategory, current?.quote || "");
  };

  return (
    <div className="panel-enter">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Daily spark</h2>
          <p className="panel-subtitle">Short ideas for focus and momentum</p>
        </div>

        <div className="segmented" role="group" aria-label="Quotes view">
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={view === "discover"}
            onClick={() => setView("discover")}
          >
            Discover
          </button>
          <button
            type="button"
            className="segmented-btn"
            aria-pressed={view === "saved"}
            onClick={() => setView("saved")}
          >
            Saved ({saved.length})
          </button>
        </div>
      </div>

      {view === "discover" ? (
        <>
          <div className="chip-row" aria-label="Quote categories" style={{ marginTop: 0 }}>
            {QUOTE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className="chip"
                aria-pressed={category === cat}
                onClick={() => handleCategoryChange(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <Spinner label="Finding a quote…" />
          ) : (
            current && (
              <>
                <figure className="quote-card" aria-live="polite">
                  <blockquote className="quote-text">“{current.quote}”</blockquote>
                  <figcaption className="quote-footer">
                    <span className="quote-author">— {current.author}</span>
                    <span
                      className={`source-tag ${current.source === "live" ? "source-tag-live" : ""}`}
                    >
                      {current.source === "live" ? "Live feed" : `${current.category || "Curated"}`}
                    </span>
                  </figcaption>
                </figure>

                <div className="quote-actions">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => fetchNext(category, current.quote)}
                  >
                    <RefreshIcon /> New quote
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleToggleSave}
                    aria-pressed={isSaved}
                  >
                    <BookmarkIcon filled={isSaved} />
                    {isSaved ? "Saved" : "Save"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary btn-icon"
                    onClick={() => handleCopy(current)}
                    aria-label="Copy quote"
                    title="Copy quote"
                  >
                    {statusMessage === "Copied to clipboard" ? <CheckIcon /> : <CopyIcon />}
                  </button>

                  {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-icon"
                      onClick={handleShare}
                      aria-label="Share quote"
                      title="Share quote"
                    >
                      <ShareIcon />
                    </button>
                  )}
                </div>

                {statusMessage && (
                  <p className="inline-status" role="status" style={{ marginTop: 10 }}>
                    {statusMessage}
                  </p>
                )}
              </>
            )
          )}
        </>
      ) : saved.length === 0 ? (
        <div className="empty-state">
          No saved quotes yet. Bookmark one from Discover to keep it here.
        </div>
      ) : (
        <ul className="saved-list" aria-label="Saved quotes">
          {saved.map((item) => (
            <li key={item.id || item.quote} className="saved-item">
              <p className="saved-quote-text">“{item.quote}”</p>
              <div className="saved-item-footer">
                <span>— {item.author}</span>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => handleCopy(item)}
                    aria-label={`Copy quote by ${item.author}`}
                  >
                    <CopyIcon size={14} /> Copy
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      persistSaved(saved.filter((q) => q.quote !== item.quote));
                      announce("Removed from saved");
                    }}
                    aria-label={`Remove quote by ${item.author}`}
                  >
                    <TrashIcon /> Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
