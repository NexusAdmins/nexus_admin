export default function OperatorHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
      <div>
        {eyebrow ? (
          <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-800/60">
            {eyebrow}
          </div>
        ) : null}
        <h1 className="mt-2 font-display text-4xl text-stone-950 sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-stone-600">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
