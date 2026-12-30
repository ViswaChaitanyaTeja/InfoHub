import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CURRENCIES, QUICK_TARGET_CODES } from "../config";
import { getExchangeRates } from "../services/api";
import { AlertIcon, CheckIcon, CopyIcon, RefreshIcon, SwapIcon } from "./Icons";
import Spinner from "./Spinner";

function formatMoney(value, code) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: code,
      maximumFractionDigits: code === "JPY" ? 0 : 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${code}`;
  }
}

function formatRate(value) {
  if (!Number.isFinite(value)) return "--";
  if (value >= 10) return value.toFixed(2);
  if (value >= 1) return value.toFixed(4);
  return value.toFixed(6);
}

export default function Convert() {
  const [amountInput, setAmountInput] = useState("1000");
  const [fromCurrency, setFromCurrency] = useState("INR");
  const [toCurrency, setToCurrency] = useState("USD");
  const [rateData, setRateData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const abortRef = useRef(null);
  const copyTimerRef = useRef(null);

  const parsedAmount = useMemo(() => {
    const cleaned = amountInput.replace(/,/g, "").trim();
    if (!cleaned) return NaN;
    const num = Number(cleaned);
    return Number.isFinite(num) && num >= 0 ? num : NaN;
  }, [amountInput]);

  const loadRates = useCallback(async (baseCode) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError("");
    try {
      const data = await getExchangeRates(baseCode, { signal: controller.signal });
      setRateData(data);
    } catch (err) {
      if (err.name === "AbortError") return;
      setError(err.message || "Could not load live exchange rates.");
    } finally {
      if (abortRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadRates(fromCurrency);
    return () => {
      abortRef.current?.abort();
      clearTimeout(copyTimerRef.current);
    };
  }, [fromCurrency, loadRates]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const targetRate = rateData?.rates?.[toCurrency];
  const convertedValue =
    Number.isFinite(parsedAmount) && Number.isFinite(targetRate)
      ? parsedAmount * targetRate
      : null;

  const inverseRate =
    Number.isFinite(targetRate) && targetRate > 0 ? 1 / targetRate : null;

  const quickTargets = useMemo(
    () => QUICK_TARGET_CODES.filter((code) => code !== fromCurrency),
    [fromCurrency]
  );

  const handleCopy = async () => {
    if (convertedValue === null) return;
    const summary = `${formatMoney(parsedAmount, fromCurrency)} = ${formatMoney(convertedValue, toCurrency)}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  };

  const isInvalidAmount = amountInput.trim() !== "" && !Number.isFinite(parsedAmount);

  return (
    <div className="panel-enter">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">Currency converter</h2>
          <p className="panel-subtitle">Live reference exchange rates via Frankfurter</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => loadRates(fromCurrency)}
          disabled={loading}
          aria-label="Refresh exchange rates"
        >
          <RefreshIcon /> Refresh
        </button>
      </div>

      <form className="converter-form" onSubmit={(e) => e.preventDefault()} noValidate>
        <div className="field">
          <label htmlFor="convert-amount" className="field-label">
            Amount
          </label>
          <input
            id="convert-amount"
            name="amount"
            type="text"
            inputMode="decimal"
            className="input tabular-nums"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            placeholder="Enter amount (e.g. 1000)"
            aria-invalid={isInvalidAmount}
            aria-describedby={isInvalidAmount ? "convert-amount-error" : undefined}
          />
          {isInvalidAmount && (
            <span id="convert-amount-error" className="inline-status" style={{ color: "var(--danger)" }}>
              Enter a valid non-negative number.
            </span>
          )}
        </div>

        <div className="currency-pair">
          <div className="field">
            <label htmlFor="convert-from" className="field-label">
              From
            </label>
            <select
              id="convert-from"
              className="select"
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-icon swap-btn"
            onClick={handleSwap}
            aria-label={`Swap ${fromCurrency} and ${toCurrency}`}
            title="Swap currencies"
          >
            <SwapIcon />
          </button>

          <div className="field">
            <label htmlFor="convert-to" className="field-label">
              To
            </label>
            <select
              id="convert-to"
              className="select"
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>

      {loading && <Spinner label={`Fetching ${fromCurrency} rates…`} />}

      {error && !loading && (
        <div className="alert alert-error" role="alert">
          <div className="alert-content">
            <AlertIcon />
            <span>{error}</span>
          </div>
          <button type="button" className="btn btn-ghost" onClick={() => loadRates(fromCurrency)}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && rateData && (
        <>
          <div className="conversion-result" aria-live="polite">
            <div className="conversion-header">
              <div>
                <div className="conversion-from">
                  {Number.isFinite(parsedAmount)
                    ? `${formatMoney(parsedAmount, fromCurrency)} equals`
                    : "Enter an amount to convert"}
                </div>
                <div className="conversion-to">
                  {convertedValue !== null ? formatMoney(convertedValue, toCurrency) : "—"}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleCopy}
                disabled={convertedValue === null}
              >
                {copied ? <CheckIcon /> : <CopyIcon />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            {Number.isFinite(targetRate) && (
              <div className="conversion-meta">
                <span>
                  1 {fromCurrency} = {formatRate(targetRate)} {toCurrency}
                </span>
                {inverseRate && (
                  <span>
                    1 {toCurrency} = {formatRate(inverseRate)} {fromCurrency}
                  </span>
                )}
                {rateData.date && <span>Updated {rateData.date}</span>}
              </div>
            )}
          </div>

          <div className="quick-grid-section">
            <div className="section-label">Quick compare ({fromCurrency})</div>
            <div className="quick-grid">
              {quickTargets.map((code) => {
                const rate = rateData.rates?.[code];
                if (!Number.isFinite(rate)) return null;
                const value = Number.isFinite(parsedAmount) ? parsedAmount * rate : null;
                return (
                  <button
                    key={code}
                    type="button"
                    className="quick-tile"
                    onClick={() => setToCurrency(code)}
                    aria-label={`Set target currency to ${code}`}
                  >
                    <span className="quick-code">{code}</span>
                    <span className="quick-value">
                      {value !== null ? formatMoney(value, code) : "—"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
