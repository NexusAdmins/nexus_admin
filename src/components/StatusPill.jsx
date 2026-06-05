export default function StatusPill({ label, tone = "default" }) {
  const toneClass =
    tone === "healthy"
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : tone === "degraded"
        ? "border-amber-200 bg-amber-50 text-amber-900"
        : tone === "danger"
          ? "border-rose-200 bg-rose-50 text-rose-800"
          : "border-sky-200 bg-sky-50 text-sky-800";

  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] ${toneClass}`}>
      {label}
    </span>
  );
}
