import HealthBanner from "../components/HealthBanner";
import OperatorHeader from "../components/OperatorHeader";
import OperatorPanel from "../components/OperatorPanel";
import OperatorStatCard from "../components/OperatorStatCard";
import StatusPill from "../components/StatusPill";
import {
  formatCompact,
  formatMs,
  formatNumber
} from "../operator/formatters";
import useColorXMonitor from "../operator/useColorXMonitor";
import useOperatorReadiness from "../operator/useOperatorReadiness";

export default function OperatorColorXPage() {
  const { snapshot: liveSnapshot, loading, error } = useColorXMonitor();
  const { snapshot: readiness } = useOperatorReadiness({ intervalMs: 12000 });
  const operator = readiness.operator.colorx;
  const rounds = liveSnapshot.liveRounds;
  const health = liveSnapshot.health;
  const rapidUsers = liveSnapshot.suspiciousSignals.rapidUsers;

  return (
    <div>
      <OperatorHeader
        eyebrow="ColorX Live Monitor"
        title="Realtime round visibility without control-plane risk"
        subtitle="This surface tracks current ColorX rounds, timer windows, pending exposure, settlement lag, duplicate-request signals, and rapid-bet spikes. No operator mutation controls are exposed here."
      />

      <HealthBanner
        title={error ? "ColorX live visibility is degraded" : "ColorX monitor is connected to live read-only telemetry"}
        body={
          error ||
          `Live operator visibility is polling every few seconds with a lock window of ${liveSnapshot.lockWindowSeconds}s and authoritative settlement metrics from the runtime backend.`
        }
        tone={error ? "danger" : health.staleRounds > 0 ? "degraded" : "healthy"}
        pills={[
          { label: `${formatNumber(health.pendingBetCount)} pending bets`, tone: "default" },
          { label: `${formatCompact(health.pendingExposure)} exposure`, tone: "warning" },
          { label: `${formatNumber(health.duplicateRequests)} duplicate signals`, tone: health.duplicateRequests > 0 ? "degraded" : "healthy" }
        ]}
      />

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <OperatorStatCard
          label="Live rounds"
          value={formatNumber(rounds.length)}
          hint="Configured durations currently tracked by the ColorX operator monitor."
        />
        <OperatorStatCard
          label="Pending exposure"
          value={formatCompact(health.pendingExposure)}
          hint="Estimated payout exposure from currently pending bets."
          tone="warning"
        />
        <OperatorStatCard
          label="Settlement lag"
          value={formatMs(operator.settlementQueue.avgLagMs)}
          hint={`Max ${formatMs(operator.settlementQueue.maxLagMs)} observed in this process lifetime.`}
        />
        <OperatorStatCard
          label="Rapid bet spikes"
          value={formatNumber(rapidUsers.length)}
          hint="Users flagged by the current minute-rate spike detector."
          tone={rapidUsers.length > 0 ? "warning" : "success"}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
        <OperatorPanel
          title="Current round windows"
          subtitle="Duration-specific round state, remaining time, and pending bet count."
        >
          <div className="grid gap-4 md:grid-cols-2">
            {rounds.map((round) => (
              <div key={`${round.durationSeconds}-${round.period}`} className="rounded-[24px] border border-stone-200 bg-stone-50/90 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-[0.22em] text-stone-500">{round.durationSeconds}s round</div>
                    <div className="mt-2 font-display text-3xl text-stone-950">{round.remainingSeconds}s</div>
                    <div className="mt-2 text-sm text-stone-500">Period {round.period}</div>
                  </div>
                  <StatusPill
                    label={round.status}
                    tone={round.status === "betting" ? "healthy" : round.status === "locking" ? "degraded" : "default"}
                  />
                </div>
                <div className="mt-4 flex items-center justify-between text-sm text-stone-600">
                  <span>{formatNumber(round.pendingBetCount)} bets queued</span>
                  <span>{formatNumber(round.historyCount)} results in view</span>
                </div>
              </div>
            ))}
          </div>
        </OperatorPanel>

        <OperatorPanel
          title="Read-only operator warnings"
          subtitle="Prepared alert surfaces for instability, payout risk, and duplicate traffic."
        >
          <div className="space-y-3">
            {[
              {
                title: "Duplicate requests",
                value: formatNumber(health.duplicateRequests),
                tone: health.duplicateRequests > 0 ? "degraded" : "healthy"
              },
              {
                title: "Stale rounds",
                value: formatNumber(health.staleRounds),
                tone: health.staleRounds > 0 ? "danger" : "healthy"
              },
              {
                title: "Suspicious signals",
                value: formatNumber(rapidUsers.length + liveSnapshot.suspiciousSignals.duplicateRequests),
                tone: rapidUsers.length > 0 ? "degraded" : "healthy"
              },
              {
                title: "Realtime reconnect rate",
                value: formatNumber(Number((operator.reconnectRate || 0).toFixed(2))),
                tone: operator.reconnectRate > 0.3 ? "degraded" : "healthy"
              }
            ].map((item) => (
              <div key={item.title} className="flex items-center justify-between rounded-[22px] border border-stone-200 bg-white px-4 py-3">
                <div>
                  <div className="text-sm font-semibold text-stone-800">{item.title}</div>
                  <div className="mt-1 text-xs uppercase tracking-[0.22em] text-stone-400">{item.value}</div>
                </div>
                <StatusPill label={item.tone} tone={item.tone} />
              </div>
            ))}
          </div>
        </OperatorPanel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr,1fr]">
        <OperatorPanel
          title="Rapid-bet spike watch"
          subtitle="Users currently breaching the lightweight burst heuristic."
        >
          <div className="overflow-hidden rounded-[24px] border border-stone-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-stone-50 text-stone-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Bets / min</th>
                  <th className="px-4 py-3">Amount</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="px-4 py-4 text-stone-500" colSpan="3">
                      Loading live spike watch...
                    </td>
                  </tr>
                ) : rapidUsers.length ? (
                  rapidUsers.map((item) => (
                    <tr key={item.userId} className="border-t border-stone-200 bg-white/75">
                      <td className="px-4 py-4 font-medium text-stone-900">{item.userId}</td>
                      <td className="px-4 py-4 text-stone-600">{formatNumber(item.betsPerMinute)}</td>
                      <td className="px-4 py-4 text-stone-600">{formatCompact(item.amount)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-4 py-4 text-stone-500" colSpan="3">
                      No rapid-bet spikes detected right now.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </OperatorPanel>

        <OperatorPanel
          title="Operator interpretation notes"
          subtitle="Lightweight runbook framing to make the monitoring surface trustworthy for future operators."
        >
          <div className="grid gap-3">
            {[
              "Use pending exposure and settlement lag together when evaluating round health.",
              "Duplicate-request signals should rise before wallet-impact issues do, so they are a useful early warning.",
              "Rapid-bet spikes are observational only here and intentionally do not trigger mutation controls.",
              "This console is safe for production-style monitoring because it does not expose maintenance, wallet, or gameplay actions."
            ].map((note) => (
              <div key={note} className="rounded-[22px] border border-stone-200 bg-stone-50/90 px-4 py-3 text-sm leading-6 text-stone-600">
                {note}
              </div>
            ))}
          </div>
        </OperatorPanel>
      </div>
    </div>
  );
}
