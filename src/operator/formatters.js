export function formatNumber(value) {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric) ? numeric.toLocaleString() : "--";
}

export function formatCompact(value) {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric)
    ? new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(numeric)
    : "--";
}

export function formatPercent(value, digits = 1) {
  const numeric = Number(value ?? 0);
  return `${numeric.toFixed(digits)}%`;
}

export function formatRate(value, digits = 2) {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric) ? numeric.toFixed(digits) : "--";
}

export function formatMs(value) {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric) ? `${numeric.toFixed(numeric >= 100 ? 0 : 1)} ms` : "--";
}

export function formatMemoryMb(value) {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric) ? `${numeric.toFixed(1)} MB` : "--";
}

export function formatDurationSeconds(value) {
  const total = Math.max(0, Number(value ?? 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

export function statusTone({ healthy, degraded }) {
  if (healthy) {
    return "healthy";
  }
  if (degraded) {
    return "degraded";
  }
  return "warning";
}
