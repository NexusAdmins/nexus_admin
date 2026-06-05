import OperatorHeader from "../components/OperatorHeader";
import OperatorPanel from "../components/OperatorPanel";
import StatusPill from "../components/StatusPill";
import TrendChartCard from "../components/TrendChartCard";
import {
  formatMemoryMb,
  formatMs,
  formatNumber,
  formatRate
} from "../operator/formatters";
import useOperatorReadiness from "../operator/useOperatorReadiness";

export default function OperatorAnalyticsPage() {
  const { snapshot, history, loading } = useOperatorReadiness({ intervalMs: 9000 });
  const operator = snapshot.operator.colorx;
  const payments = snapshot.operator.payments;

  return (
    <div>
      <OperatorHeader
        eyebrow="Runtime Analytics"
        title="Lightweight analytics console for runtime behavior"
        subtitle="Client-friendly trend views for route latency, reconnect patterns, settlement timing, throughput, and memory pressure. History is intentionally bounded in-memory to avoid dashboard leaks or excessive polling churn."
      />

      <div className="grid gap-6 2xl:grid-cols-2">
        <TrendChartCard
          title="Route latency percentiles"
          subtitle="P95 and average latency from the busiest route snapshot."
          data={history.latency}
          type="area"
          lines={[
            { key: "p95", label: "P95 latency", color: "#b78337" },
            { key: "avg", label: "Average latency", color: "#2563eb" }
          ]}
        />
        <TrendChartCard
          title="Reconnect behavior"
          subtitle="Reconnect rate and reconnect signal count over recent polling windows."
          data={history.reconnects}
          lines={[
            { key: "reconnectRate", label: "Reconnect rate", color: "#dc2626" },
            { key: "signals", label: "Reconnect signals", color: "#0f766e" }
          ]}
        />
        <TrendChartCard
          title="Realtime throughput"
          subtitle="Inbound and outbound event rates derived from runtime metrics."
          data={history.throughput}
          lines={[
            { key: "inbound", label: "Inbound/min", color: "#2563eb" },
            { key: "outbound", label: "Outbound/min", color: "#b78337" }
          ]}
        />
        <TrendChartCard
          title="Settlement timing"
          subtitle="Average lag versus queue throughput to watch for degradation under load."
          data={history.settlements}
          lines={[
            { key: "throughput", label: "Throughput", color: "#0f766e" },
            { key: "lag", label: "Average lag", color: "#dc2626" }
          ]}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr,1fr]">
        <TrendChartCard
          title="Memory profile"
          subtitle="RSS and heap usage snapshots for long-session confidence."
          data={history.memory}
          lines={[
            { key: "rss", label: "RSS", color: "#b78337" },
            { key: "heap", label: "Heap used", color: "#2563eb" }
          ]}
        />

        <OperatorPanel
          title="Analytics summary"
          subtitle="Derived operator-facing rollups from the current runtime snapshot."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                label: "Average settlement lag",
                value: formatMs(operator.settlementQueue.avgLagMs),
                hint: "Useful for watching delayed round completion."
              },
              {
                label: "Max settlement lag",
                value: formatMs(operator.settlementQueue.maxLagMs),
                hint: "Tracks the worst observed settlement delay."
              },
              {
                label: "Inbound throughput",
                value: formatRate(operator.realtimeHealth.throughputPerMinute.inbound),
                hint: "Realtime inbound event estimate per minute."
              },
              {
                label: "Outbound throughput",
                value: formatRate(operator.realtimeHealth.throughputPerMinute.outbound),
                hint: "Realtime outbound event estimate per minute."
              },
              {
                label: "Heap used",
                value: formatMemoryMb(operator.serverHealth.heapUsedMb),
                hint: "Long-session memory pressure indicator."
              },
              {
                label: "Settlement cycles",
                value: formatNumber(operator.settlementQueue.completed),
                hint: "Completed cycles in current process lifetime."
              },
              {
                label: "Payment reconciliation lag",
                value: formatMs(payments.reconciliation.avgLagMs),
                hint: "Average lag for settled payment transaction reconciliation."
              },
              {
                label: "Pending withdrawals",
                value: formatNumber(payments.pendingWithdrawals),
                hint: "Read-only visibility into queued payout intents."
              }
            ].map((item) => (
              <div key={item.label} className="rounded-[22px] border border-stone-200 bg-stone-50/90 p-4">
                <div className="text-xs uppercase tracking-[0.22em] text-stone-500">{item.label}</div>
                <div className="mt-3 font-display text-3xl text-stone-950">{item.value}</div>
                <div className="mt-2 text-sm leading-6 text-stone-500">{item.hint}</div>
              </div>
            ))}
          </div>
        </OperatorPanel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
        <OperatorPanel
          title="High-traffic route table"
          subtitle="Current aggregate latency and error snapshot from the backend metrics service."
        >
          <div className="overflow-hidden rounded-[24px] border border-stone-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-stone-50 text-stone-500">
                <tr>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Avg</th>
                  <th className="px-4 py-3">P95</th>
                  <th className="px-4 py-3">P99</th>
                  <th className="px-4 py-3">Errors</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="px-4 py-4 text-stone-500" colSpan="5">
                      Loading route analytics...
                    </td>
                  </tr>
                ) : operator.routeHealth.slice(0, 8).map((route) => (
                  <tr key={route.route} className="border-t border-stone-200 bg-white/80">
                    <td className="px-4 py-4 font-medium text-stone-900">{route.route}</td>
                    <td className="px-4 py-4 text-stone-600">{formatMs(route.avgLatencyMs)}</td>
                    <td className="px-4 py-4 text-stone-600">{formatMs(route.p95LatencyMs)}</td>
                    <td className="px-4 py-4 text-stone-600">{formatMs(route.p99LatencyMs)}</td>
                    <td className="px-4 py-4 text-stone-600">{formatNumber(route.errorCount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </OperatorPanel>

        <OperatorPanel
          title="Prepared access structure"
          subtitle="Frontend-only route safety scaffolding for future roles and protected monitoring routes."
        >
          <div className="space-y-3">
            <div className="rounded-[22px] border border-stone-200 bg-stone-50/90 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-stone-800">Monitoring shell</span>
                <StatusPill label="Protected" tone="healthy" />
              </div>
              <div className="mt-2 text-sm leading-6 text-stone-500">
                Operator pages share the same auth gate but are isolated from mutation-heavy control routes.
              </div>
            </div>
            <div className="rounded-[22px] border border-stone-200 bg-stone-50/90 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-stone-800">Role-ready navigation</span>
                <StatusPill label="Future safe" tone="default" />
              </div>
              <div className="mt-2 text-sm leading-6 text-stone-500">
                Navigation sections are split into read-only operator routes and existing control routes to support future RBAC without redesign.
              </div>
            </div>
            <div className="rounded-[22px] border border-stone-200 bg-stone-50/90 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-stone-800">Lightweight polling</span>
                <StatusPill label="Bounded" tone="healthy" />
              </div>
              <div className="mt-2 text-sm leading-6 text-stone-500">
                Trends are derived from bounded in-browser buffers with serialized polling so the console stays safe under long sessions.
              </div>
            </div>
            <div className="rounded-[22px] border border-stone-200 bg-stone-50/90 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-stone-800">Payment sandbox posture</span>
                <StatusPill label={payments.enabled ? "Live" : "Sandbox"} tone={payments.enabled ? "warning" : "healthy"} />
              </div>
              <div className="mt-2 text-sm leading-6 text-stone-500">
                Payment telemetry is commercial-readiness only, with operator visibility into throughput, duplicates, and reconciliation lag while live processing remains disabled.
              </div>
            </div>
          </div>
        </OperatorPanel>
      </div>
    </div>
  );
}
