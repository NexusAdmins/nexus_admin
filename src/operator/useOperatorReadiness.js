import { useEffect, useMemo, useState } from "react";

import api from "../api/client";
import { normalizeReadinessPayload, pushTrendPoint } from "./transforms";

const EMPTY_HISTORY = {
  latency: [],
  reconnects: [],
  throughput: [],
  settlements: [],
  memory: []
};

export default function useOperatorReadiness({ intervalMs = 10000 } = {}) {
  const [snapshot, setSnapshot] = useState(() => normalizeReadinessPayload({}));
  const [history, setHistory] = useState(EMPTY_HISTORY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdatedAt, setLastUpdatedAt] = useState("");

  useEffect(() => {
    let mounted = true;
    let timeoutId = null;
    let inFlight = false;

    const poll = async () => {
      if (inFlight) {
        return;
      }
      inFlight = true;
      try {
        const response = await api.get("/admin/platform/readiness");
        if (!mounted) {
          return;
        }
        const normalized = normalizeReadinessPayload(response.data);
        const operator = normalized.operator.colorx;
        const routeLead = operator.routeHealth[0] || {};
        const tickLabel = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });

        setSnapshot(normalized);
        setLastUpdatedAt(operator.generatedAt || new Date().toISOString());
        setHistory((current) => ({
          latency: pushTrendPoint(current.latency, {
            time: tickLabel,
            p95: routeLead.p95LatencyMs || 0,
            avg: routeLead.avgLatencyMs || 0
          }),
          reconnects: pushTrendPoint(current.reconnects, {
            time: tickLabel,
            reconnectRate: operator.reconnectRate || 0,
            signals: operator.realtimeHealth.reconnectSignals || 0
          }),
          throughput: pushTrendPoint(current.throughput, {
            time: tickLabel,
            inbound: operator.realtimeHealth.throughputPerMinute?.inbound || 0,
            outbound: operator.realtimeHealth.throughputPerMinute?.outbound || 0
          }),
          settlements: pushTrendPoint(current.settlements, {
            time: tickLabel,
            throughput: operator.settlementQueue.throughput || 0,
            lag: operator.settlementQueue.avgLagMs || 0
          }),
          memory: pushTrendPoint(current.memory, {
            time: tickLabel,
            rss: operator.serverHealth.rssMb || 0,
            heap: operator.serverHealth.heapUsedMb || 0
          })
        }));
        setError("");
      } catch (nextError) {
        if (mounted) {
          setError("Operator telemetry is temporarily unavailable.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
          timeoutId = window.setTimeout(poll, intervalMs);
        }
        inFlight = false;
      }
    };

    poll();

    return () => {
      mounted = false;
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [intervalMs]);

  return useMemo(
    () => ({
      snapshot,
      history,
      loading,
      error,
      lastUpdatedAt
    }),
    [snapshot, history, loading, error, lastUpdatedAt]
  );
}
