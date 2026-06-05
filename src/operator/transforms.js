function normalizeArray(value) {
  return Array.isArray(value) ? value : [];
}

function normalizeObject(value) {
  return value && typeof value === "object" ? value : {};
}

export function buildEmptyReadiness() {
  return {
    platform: { featureFlags: {}, observabilityHooks: [], transactionStates: [], commercialWallet: {} },
    games: {
      colorx: {
        health: {
          activeUsers: 0,
          pendingBetCount: 0,
          pendingExposure: 0,
          duplicateRequests: 0,
          staleRounds: 0
        },
        suspiciousSignals: { rapidUsers: [], duplicateRequests: 0 },
        liveRounds: []
      }
    },
    operator: {
      colorx: {
        generatedAt: "",
        activeUsers: 0,
        activeRounds: 0,
        payoutExposure: 0,
        reconnectRate: 0,
        suspiciousSignals: 0,
        rapidUsers: 0,
        serverHealthy: true,
        serverHealth: {
          uptimeSeconds: 0,
          rssMb: 0,
          heapUsedMb: 0,
          heapTotalMb: 0,
          eventBroadcastReady: true,
          sharedTimerReady: true
        },
        routeHealth: [],
        realtimeHealth: {
          activeSockets: 0,
          peakActiveSockets: 0,
          reconnectSignals: 0,
          reconnectRate: 0,
          heartbeatAckRate: 0,
          heartbeatTimeouts: 0,
          duplicateEventsIgnored: 0,
          staleEventsRejected: 0,
          throughputPerMinute: { inbound: 0, outbound: 0 }
        },
        observability: {
          memory: {
            rssMb: 0,
            heapUsedMb: 0,
            heapTotalMb: 0
          },
          websocketChurn: 0,
          eventThroughputPerMinute: { inbound: 0, outbound: 0 }
        },
        settlementQueue: {
          pendingBets: 0,
          staleRounds: 0,
          completed: 0,
          skipped: 0,
          throughput: 0,
          avgLagMs: 0,
          maxLagMs: 0
        }
      },
      payments: {
        generatedAt: "",
        enabled: false,
        mode: "sandbox_preparation",
        pendingWithdrawals: 0,
        duplicateTransactionAttempts: 0,
        transactionThroughput: {
          total: 0,
          deposit: 0,
          withdrawal: 0,
          reversal: 0
        },
        reconciliation: {
          avgLagMs: 0,
          maxLagMs: 0
        },
        recentTransactions: [],
        observability: {
          routeCount: 0,
          memory: {
            rssMb: 0,
            heapUsedMb: 0,
            heapTotalMb: 0
          },
          websocketHealth: {
            activeSockets: 0,
            reconnectSignals: 0,
            reconnectRate: 0
          }
        }
      }
    }
  };
}

export function normalizeReadinessPayload(payload) {
  const source = normalizeObject(payload);
  const base = buildEmptyReadiness();
  const platform = normalizeObject(source.platform);
  const games = normalizeObject(source.games);
  const operator = normalizeObject(source.operator);
  const colorxGame = normalizeObject(games.colorx);
  const colorxOperator = normalizeObject(operator.colorx);
  const paymentsOperator = normalizeObject(operator.payments);

  return {
    platform: {
      ...base.platform,
      ...platform,
      featureFlags: normalizeObject(platform.featureFlags),
      observabilityHooks: normalizeArray(platform.observabilityHooks),
      transactionStates: normalizeArray(platform.transactionStates),
      commercialWallet: normalizeObject(platform.commercialWallet)
    },
    games: {
      colorx: {
        ...base.games.colorx,
        ...colorxGame,
        health: {
          ...base.games.colorx.health,
          ...normalizeObject(colorxGame.health)
        },
        suspiciousSignals: {
          ...base.games.colorx.suspiciousSignals,
          ...normalizeObject(colorxGame.suspiciousSignals),
          rapidUsers: normalizeArray(colorxGame.suspiciousSignals?.rapidUsers)
        },
        liveRounds: normalizeArray(colorxGame.liveRounds)
      }
    },
    operator: {
      colorx: {
        ...base.operator.colorx,
        ...colorxOperator,
        serverHealth: {
          ...base.operator.colorx.serverHealth,
          ...normalizeObject(colorxOperator.serverHealth)
        },
        realtimeHealth: {
          ...base.operator.colorx.realtimeHealth,
          ...normalizeObject(colorxOperator.realtimeHealth),
          throughputPerMinute: {
            ...base.operator.colorx.realtimeHealth.throughputPerMinute,
            ...normalizeObject(colorxOperator.realtimeHealth?.throughputPerMinute)
          }
        },
        observability: {
          ...base.operator.colorx.observability,
          ...normalizeObject(colorxOperator.observability),
          memory: {
            ...base.operator.colorx.observability.memory,
            ...normalizeObject(colorxOperator.observability?.memory)
          },
          eventThroughputPerMinute: {
            ...base.operator.colorx.observability.eventThroughputPerMinute,
            ...normalizeObject(colorxOperator.observability?.eventThroughputPerMinute)
          }
        },
        settlementQueue: {
          ...base.operator.colorx.settlementQueue,
          ...normalizeObject(colorxOperator.settlementQueue)
        },
        routeHealth: normalizeArray(colorxOperator.routeHealth)
      },
      payments: {
        ...base.operator.payments,
        ...paymentsOperator,
        transactionThroughput: {
          ...base.operator.payments.transactionThroughput,
          ...normalizeObject(paymentsOperator.transactionThroughput)
        },
        reconciliation: {
          ...base.operator.payments.reconciliation,
          ...normalizeObject(paymentsOperator.reconciliation)
        },
        recentTransactions: normalizeArray(paymentsOperator.recentTransactions),
        observability: {
          ...base.operator.payments.observability,
          ...normalizeObject(paymentsOperator.observability),
          memory: {
            ...base.operator.payments.observability.memory,
            ...normalizeObject(paymentsOperator.observability?.memory)
          },
          websocketHealth: {
            ...base.operator.payments.observability.websocketHealth,
            ...normalizeObject(paymentsOperator.observability?.websocketHealth)
          }
        }
      }
    }
  };
}

export function pushTrendPoint(history, nextPoint, limit = 36) {
  const points = [...history, nextPoint];
  return points.length > limit ? points.slice(points.length - limit) : points;
}
