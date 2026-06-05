import { useEffect, useMemo, useState } from "react";

import api from "../api/client";

function normalizePayload(payload) {
  const source = payload && typeof payload === "object" ? payload : {};
  return {
    generatedAt: source.generatedAt || "",
    lockWindowSeconds: source.lockWindowSeconds || 5,
    health: source.health || {},
    suspiciousSignals: {
      duplicateRequests: source.suspiciousSignals?.duplicateRequests || 0,
      rapidUsers: Array.isArray(source.suspiciousSignals?.rapidUsers)
        ? source.suspiciousSignals.rapidUsers
        : []
    },
    liveRounds: Array.isArray(source.liveRounds) ? source.liveRounds : []
  };
}

export default function useColorXMonitor({ intervalMs = 5000 } = {}) {
  const [snapshot, setSnapshot] = useState(() => normalizePayload({}));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        const response = await api.get("/admin/games/colorx/monitor");
        if (mounted) {
          setSnapshot(normalizePayload(response.data));
          setError("");
        }
      } catch (_) {
        if (mounted) {
          setError("Live ColorX monitor is temporarily unavailable.");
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
      loading,
      error
    }),
    [snapshot, loading, error]
  );
}
