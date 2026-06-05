export default function OperatorPanel({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={`operator-card p-5 lg:p-6 ${className}`.trim()}>
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-stone-950">{title}</h2>
          {subtitle ? <p className="mt-2 text-sm leading-6 text-stone-500">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
