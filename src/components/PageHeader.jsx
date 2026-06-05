export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="font-display text-4xl text-white">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm text-white/55">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
