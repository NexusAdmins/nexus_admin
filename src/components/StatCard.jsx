export default function StatCard({ label, value, hint }) {
  return (
    <div className="panel p-5">
      <div className="text-sm text-white/60">{label}</div>
      <div className="mt-3 font-display text-4xl text-nexus-soft">{value}</div>
      <div className="mt-2 text-sm text-white/55">{hint}</div>
    </div>
  );
}
