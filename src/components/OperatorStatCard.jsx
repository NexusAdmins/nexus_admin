export default function OperatorStatCard({ label, value, hint, tone = "default" }) {
  const accentClass =
    tone === "danger"
      ? "from-rose-100 to-white text-rose-700"
      : tone === "warning"
        ? "from-amber-100 to-white text-amber-700"
        : tone === "success"
          ? "from-emerald-100 to-white text-emerald-700"
          : "from-sky-100 to-white text-sky-700";

  return (
    <div className="operator-card p-5">
      <div className={`inline-flex rounded-full bg-gradient-to-r px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] ${accentClass}`}>
        {label}
      </div>
      <div className="mt-5 font-display text-4xl text-stone-950">{value}</div>
      <div className="mt-2 text-sm leading-6 text-stone-500">{hint}</div>
    </div>
  );
}
