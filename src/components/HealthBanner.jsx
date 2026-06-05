import StatusPill from "./StatusPill";

export default function HealthBanner({ title, body, tone = "default", pills = [] }) {
  const bannerTone =
    tone === "danger"
      ? "border-rose-200 bg-[linear-gradient(135deg,rgba(255,241,242,0.96),rgba(255,255,255,0.96))]"
      : tone === "degraded"
        ? "border-amber-200 bg-[linear-gradient(135deg,rgba(255,249,235,0.96),rgba(255,255,255,0.96))]"
        : "border-emerald-200 bg-[linear-gradient(135deg,rgba(236,253,245,0.96),rgba(255,255,255,0.96))]";

  return (
    <div className={`rounded-[28px] border p-5 shadow-[0_16px_38px_rgba(36,28,10,0.08)] ${bannerTone}`}>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="text-lg font-semibold text-stone-950">{title}</div>
          <div className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">{body}</div>
        </div>
        <div className="flex flex-wrap gap-2">
          {pills.map((pill) => (
            <StatusPill key={`${pill.label}-${pill.tone}`} label={pill.label} tone={pill.tone} />
          ))}
        </div>
      </div>
    </div>
  );
}
