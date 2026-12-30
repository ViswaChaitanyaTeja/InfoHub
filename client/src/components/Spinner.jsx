export default function Spinner({ label = "Loading…" }) {
  return (
    <div className="spinner-wrap" role="status" aria-live="polite">
      <progress aria-label={label} className="loading-spinner" />
      <span>{label}</span>
    </div>
  );
}
