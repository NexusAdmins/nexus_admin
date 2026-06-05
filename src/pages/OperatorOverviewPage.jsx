import HealthBanner from "../components/HealthBanner";
import OperatorHeader from "../components/OperatorHeader";
import OperatorPanel from "../components/OperatorPanel";
import OperatorStatCard from "../components/OperatorStatCard";
import StatusPill from "../components/StatusPill";
import TrendChartCard from "../components/TrendChartCard";
import {
  formatCompact,
  formatMemoryMb,
  formatMs,
  formatNumber,
  formatRate
} from "../operator/formatters";
import useOperatorReadiness from "../operator/useOperatorReadiness";

function routeRows(routes) {
  return routes.slice(0, 6);
}

export default function OperatorOverviewPage() {
  const { snapshot, history, loading, error, lastUpdatedAt } = useOperatorReadiness();
  const operator = snapshot.operator.colorx;
  const payments = snapshot.operator.payments;
  const colorx = snapshot.games.colorx;
  const degraded =
    operator.reconnectRate > 0.3 ||
    operator.settlementQueue.avgLagMs > 1500 ||
    operator.settlementQueue.staleRounds > 0 ||
    payments.duplicateTransactionAttempts > 0;

  return (
    <div>
      <OperatorHeader
        eyebrow="Operator Overview"
        title="Platform health with operational trust built in"
        subtitle="A read-only monitoring surface for active sockets, latency, settlements, memory, and live ColorX readiness. The shell is structured for future protected roles without enabling unsafe actions."
        action={
          <div className="rounded-full border border-stone-200 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-stone-500">
            {lastUpdatedAt ? `Updated ${new Date(lastUpdatedAt).toLocaleTimeString()}` : "Awaiting telemetry"}
          </div>
        }
      />

      <HealthBanner
        title={degraded ? "Platform is degraded but observable" : "Platform telemetry is healthy and readable"}
        body={
          error ||
          "Operator panels are running in lightweight polling mode with read-only metrics, route latency summaries, settlement timing, and websocket health indicators."
        }
        tone={error ? "danger" : degraded ? "degraded" : "healthy"}
        pills={[
          { label: operator.serverHealthy ? "Server healthy" : "Server warning", tone: operator.serverHealthy ? "healthy" : "danger" },
          { label: `${formatRate(operator.reconnectRate)} reconnect rate`, tone: operator.reconnectRate > 0.3 ? "degraded" : "healthy" },
          {
            label: `${formatMs(operator.settlementQueue.avgLagMs)} avg settlement lag`,
            tone: operator.settlementQueue.avgLagMs > 1500 ? "degraded" : "healthy"
          }
        ]}
      />

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <OperatorStatCard
          label="Active users"
          value={formatNumber(operator.activeUsers)}
          hint="Users currently represented by pending ColorX activity."
        />
        <OperatorStatCard
          label="Active sockets"
          value={formatNumber(operator.realtimeHealth.activeSockets)}
          hint={`Peak ${formatNumber(operator.realtimeHealth.peakActiveSockets)} across the current process lifetime.`}
          tone={operator.realtimeHealth.activeSockets > 0 ? "success" : "default"}
        />
        <OperatorStatCard
          label="Settlement throughput"
          value={formatRate(operator.settlementQueue.throughput)}
          hint="Average settled bets per completed settlement cycle."
        />
        <OperatorStatCard
          label="Memory pressure"
          value={formatMemoryMb(operator.serverHealth.heapUsedMb)}
          hint={`RSS ${formatMemoryMb(operator.serverHealth.rssMb)} | Heap total ${formatMemoryMb(operator.serverHealth.heapTotalMb)}`}
          tone={operator.serverHealth.heapUsedMb > 512 ? "warning" : "default"}
        />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <OperatorStatCard
          label="Pending withdrawals"
          value={formatNumber(payments.pendingWithdrawals)}
          hint="Prepared payout queue visibility without enabling live money movement."
        />
        <OperatorStatCard
          label="Payment throughput"
          value={formatNumber(payments.transactionThroughput.total)}
          hint="Recent payment transaction volume across deposits and withdrawals."
        />
        <OperatorStatCard
          label="Reconciliation lag"
          value={formatMs(payments.reconciliation.avgLagMs)}
          hint={`Max ${formatMs(payments.reconciliation.maxLagMs)} across settled payment transactions.`}
        />
        <OperatorStatCard
          label="Duplicate attempts"
          value={formatNumber(payments.duplicateTransactionAttempts)}
          hint="Webhook and idempotency duplication signals observed so far."
          tone={payments.duplicateTransactionAttempts > 0 ? "warning" : "default"}
        />
      </div>

      <div className="mt-6 grid gap-6 2xl:grid-cols-[1.4fr,1fr]">
        <TrendChartCard
          title="API latency trend"
          subtitle="Live route latency summaries from the runtime metrics layer."
          data={history.latency}
          type="area"
          lines={[
            { key: "p95", label: "P95 latency", color: "#b78337" },
            { key: "avg", label: "Average latency", color: "#2563eb" }
          ]}
        />

        <OperatorPanel
          title="Operational trust summary"
          subtitle="Fast checks for uptime, socket health, and safe monitoring posture."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] border border-stone-200 bg-stone-50/90 p-4">
              <div className="text-xs uppercase tracking-[0.22em] text-stone-500">Uptime</div>
              <div className="mt-3 font-display text-3xl text-stone-950">
                {formatCompact(operator.serverHealth.uptimeSeconds / 60)}m
              </div>
              <div className="mt-2 text-sm text-stone-500">Continuous process lifetime.</div>
            </div>
            <div className="rounded-[24px] border border-stone-200 bg-stone-50/90 p-4">
              <div className="text-xs uppercase tracking-[0.22em] text-stone-500">Heartbeat ack rate</div>
              <div className="mt-3 font-display text-3xl text-stone-950">
                {formatRate((operator.realtimeHealth.heartbeatAckRate || 0) * 100)}%
              </div>
              <div className="mt-2 text-sm text-stone-500">Socket heartbeat confirmation quality.</div>
            </div>
            <div className="rounded-[24px] border border-stone-200 bg-stone-50/90 p-4">
              <div className="text-xs uppercase tracking-[0.22em] text-stone-500">Realtime events</div>
              <div className="mt-3 font-display text-3xl text-stone-950">
                {formatRate(operator.realtimeHealth.throughputPerMinute.outbound)}
              </div>
              <div className="mt-2 text-sm text-stone-500">Outbound events per minute at the server layer.</div>
            </div>
            <div className="rounded-[24px] border border-stone-200 bg-stone-50/90 p-4">
              <div className="text-xs uppercase tracking-[0.22em] text-stone-500">Payout exposure</div>
              <div className="mt-3 font-display text-3xl text-stone-950">
                {formatCompact(operator.payoutExposure)}
              </div>
              <div className="mt-2 text-sm text-stone-500">Current pending ColorX exposure estimate.</div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <StatusPill label="Read-only console" tone="healthy" />
            <StatusPill label="Auth-ready route guard" tone="default" />
            <StatusPill
              label={snapshot.platform.featureFlags.operatorDashboardEnabled ? "Operator dashboard enabled" : "Operator dashboard disabled"}
              tone={snapshot.platform.featureFlags.operatorDashboardEnabled ? "healthy" : "warning"}
            />
          </div>
        </OperatorPanel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
        <TrendChartCard
          title="Reconnect and event throughput"
          subtitle="Reconnect trend and inbound/outbound event rates for websocket resilience monitoring."
          data={history.throughput.map((entry, index) => ({
            ...entry,
            reconnectRate: history.reconnects[index]?.reconnectRate || 0
          }))}
          lines={[
            { key: "inbound", label: "Inbound/min", color: "#0f766e" },
            { key: "outbound", label: "Outbound/min", color: "#b78337" },
            { key: "reconnectRate", label: "Reconnect rate", color: "#dc2626" }
          ]}
        />

        <OperatorPanel
          title="Route health"
          subtitle="Highest-traffic API routes with built-in latency percentile visibility."
        >
          <div className="overflow-hidden rounded-[24px] border border-stone-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-stone-50 text-stone-500">
                <tr>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Calls</th>
                  <th className="px-4 py-3">P95</th>
                  <th className="px-4 py-3">P99</th>
                  <th className="px-4 py-3">Errors</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="px-4 py-4 text-stone-500" colSpan="5">
                      Loading route health...
                    </td>
                  </tr>
                ) : routeRows(operator.routeHealth).map((route) => (
                  <tr key={route.route} className="border-t border-stone-200 bg-white/75">
                    <td className="px-4 py-4 font-medium text-stone-900">{route.route}</td>
                    <td className="px-4 py-4 text-stone-600">{formatNumber(route.count)}</td>
                    <td className="px-4 py-4 text-stone-600">{formatMs(route.p95LatencyMs)}</td>
                    <td className="px-4 py-4 text-stone-600">{formatMs(route.p99LatencyMs)}</td>
                    <td className="px-4 py-4 text-stone-600">{formatNumber(route.errorCount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </OperatorPanel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[0.95fr,1.05fr]">
        <OperatorPanel
          title="Alert conditions"
          subtitle="Read-only warning surfaces prepared for future alert routing and escalation."
        >
          <div className="grid gap-3">
            {[
              {
                label: "Reconnect spike",
                value: formatRate(operator.reconnectRate),
                tone: operator.reconnectRate > 0.3 ? "degraded" : "healthy"
              },
              {
                label: "Duplicate request signals",
                value: formatNumber(colorx.health.duplicateRequests),
                tone: colorx.health.duplicateRequests > 0 ? "degraded" : "healthy"
              },
              {
                label: "Settlement lag ceiling",
                value: formatMs(operator.settlementQueue.maxLagMs),
                tone: operator.settlementQueue.maxLagMs > 2500 ? "warning" : "healthy"
              },
              {
                label: "Stale rounds",
                value: formatNumber(colorx.health.staleRounds),
                tone: colorx.health.staleRounds > 0 ? "danger" : "healthy"
              },
              {
                label: "Duplicate transaction attempts",
                value: formatNumber(payments.duplicateTransactionAttempts),
                tone: payments.duplicateTransactionAttempts > 0 ? "warning" : "healthy"
              }
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-[22px] border border-stone-200 bg-stone-50/90 px-4 py-3">
                <div className="text-sm font-medium text-stone-700">{item.label}</div>
                <div className="flex items-center gap-3">
                  <div className="text-sm text-stone-500">{item.value}</div>
                  <StatusPill label={item.tone} tone={item.tone} />
                </div>
              </div>
            ))}
          </div>
        </OperatorPanel>

        <TrendChartCard
          title="Settlement and memory trend"
          subtitle="Queue completion cadence, settlement lag, and memory pressure in one operational view."
          data={history.settlements.map((entry, index) => ({
            ...entry,
            rss: history.memory[index]?.rss || 0
          }))}
          lines={[
            { key: "throughput", label: "Settlement throughput", color: "#2563eb" },
            { key: "lag", label: "Average lag", color: "#b78337" },
            { key: "rss", label: "RSS memory", color: "#0f766e" }
          ]}
        />
      </div>
    </div>
  );
}
