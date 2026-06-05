import { useEffect, useMemo, useState } from "react";

import api from "../api/client";
import PageHeader from "../components/PageHeader";

const gameMeta = {
  chicken: {
    title: "Chicken Road",
    subtitle: "Lane-runner sessions, wager limits, difficulty, and road target controls.",
    accent: "from-amber-400/20 to-red-500/10",
    fields: [
      { key: "difficulty", label: "Difficulty", type: "select", options: ["easy", "medium", "hard", "hardcore"] },
      { key: "targetLaneCount", label: "Target lanes", type: "number" }
    ]
  },
  colorx: {
    title: "ColorX",
    subtitle: "Prediction room availability, bet acceptance, and lock-window controls.",
    accent: "from-fuchsia-400/20 to-cyan-400/10",
    fields: [{ key: "lockWindowSeconds", label: "Lock window seconds", type: "number" }]
  },
  crashx: {
    title: "CrashX",
    subtitle: "Realtime multiplier cockpit availability and max auto-cashout control.",
    accent: "from-sky-400/20 to-violet-400/10",
    fields: [{ key: "maxAutoCashout", label: "Max auto cashout", type: "number" }]
  }
};

const defaults = {
  chicken: {
    enabled: true,
    bettingEnabled: true,
    difficulty: "medium",
    minBet: 10,
    maxBet: 5000,
    targetLaneCount: 18,
    maintenanceMessage: "Chicken Road is temporarily paused."
  },
  colorx: {
    enabled: true,
    bettingEnabled: true,
    minBet: 10,
    maxBet: 5000,
    lockWindowSeconds: 3,
    maintenanceMessage: "ColorX is temporarily paused."
  },
  crashx: {
    enabled: true,
    bettingEnabled: true,
    minBet: 10,
    maxBet: 5000,
    maxAutoCashout: 100,
    maintenanceMessage: "CrashX is temporarily paused."
  }
};

function normalizeControls(settings) {
  const source = settings?.gameControls || {};
  return Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [key, { ...value, ...(source[key] || {}) }])
  );
}

function Toggle({ checked, label, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition ${
        checked
          ? "border-nexus-gold bg-nexus-gold/15 text-nexus-soft"
          : "border-white/10 bg-black/25 text-white/55"
      }`}
    >
      <span>{label}</span>
      <span className={`h-5 w-10 rounded-full p-0.5 ${checked ? "bg-nexus-gold" : "bg-white/20"}`}>
        <span
          className={`block h-4 w-4 rounded-full bg-white transition ${checked ? "translate-x-5" : ""}`}
        />
      </span>
    </button>
  );
}

export default function GamesPage() {
  const [history, setHistory] = useState({ rounds: [], bets: [] });
  const [controls, setControls] = useState(defaults);
  const [maintenance, setMaintenance] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState("");
  const [notice, setNotice] = useState("");

  const gameKeys = useMemo(() => Object.keys(gameMeta), []);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [historyResponse, settingsResponse] = await Promise.all([
          api.get("/admin/games/history"),
          api.get("/admin/settings")
        ]);
        setHistory(historyResponse.data || { rounds: [], bets: [] });
        setMaintenance(settingsResponse.data?.maintenanceMode === true);
        setControls(normalizeControls(settingsResponse.data));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const patchControl = (gameKey, patch) => {
    setControls((current) => ({
      ...current,
      [gameKey]: {
        ...current[gameKey],
        ...patch
      }
    }));
  };

  const saveGame = async (gameKey) => {
    setSavingKey(gameKey);
    setNotice("");
    try {
      const { data } = await api.post(`/admin/games/${gameKey}/control`, controls[gameKey]);
      setControls(normalizeControls({ gameControls: data.gameControls }));
      setNotice(`${gameMeta[gameKey].title} controls saved.`);
    } finally {
      setSavingKey("");
    }
  };

  const toggleMaintenance = async () => {
    const nextValue = !maintenance;
    setMaintenance(nextValue);
    await api.post("/admin/settings/maintenance", { enabled: nextValue });
  };

  return (
    <div>
      <PageHeader
        title="Game Control Center"
        subtitle="Control availability, betting, limits, and runtime guardrails for every live game."
        action={
          <button
            type="button"
            onClick={toggleMaintenance}
            className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
              maintenance ? "bg-red-500 text-white" : "bg-nexus-gold text-black"
            }`}
          >
            {maintenance ? "Maintenance on" : "Maintenance off"}
          </button>
        }
      />

      {notice ? <div className="mb-5 rounded-xl border border-nexus-gold/40 bg-nexus-gold/10 p-4 text-sm text-nexus-soft">{notice}</div> : null}

      <div className="grid gap-6 xl:grid-cols-3">
        {gameKeys.map((gameKey) => {
          const meta = gameMeta[gameKey];
          const item = controls[gameKey] || defaults[gameKey];
          return (
            <section key={gameKey} className={`panel overflow-hidden bg-gradient-to-br ${meta.accent}`}>
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xl font-semibold">{meta.title}</div>
                    <div className="mt-2 text-sm leading-6 text-white/60">{meta.subtitle}</div>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.enabled ? "bg-emerald-400/15 text-emerald-200" : "bg-red-400/15 text-red-200"}`}>
                    {item.enabled ? "Live" : "Paused"}
                  </span>
                </div>

                <div className="mt-5 grid gap-3">
                  <Toggle
                    checked={item.enabled !== false}
                    label="Game enabled"
                    onChange={(enabled) => patchControl(gameKey, { enabled })}
                  />
                  <Toggle
                    checked={item.bettingEnabled !== false}
                    label="Betting enabled"
                    onChange={(bettingEnabled) => patchControl(gameKey, { bettingEnabled })}
                  />
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <label className="text-xs uppercase tracking-[0.18em] text-white/40">
                    Min bet
                    <input
                      className="gold-input mt-2"
                      type="number"
                      value={item.minBet}
                      onChange={(event) => patchControl(gameKey, { minBet: Number(event.target.value) })}
                    />
                  </label>
                  <label className="text-xs uppercase tracking-[0.18em] text-white/40">
                    Max bet
                    <input
                      className="gold-input mt-2"
                      type="number"
                      value={item.maxBet}
                      onChange={(event) => patchControl(gameKey, { maxBet: Number(event.target.value) })}
                    />
                  </label>
                </div>

                <div className="mt-3 grid gap-3">
                  {meta.fields.map((field) => (
                    <label key={field.key} className="text-xs uppercase tracking-[0.18em] text-white/40">
                      {field.label}
                      {field.type === "select" ? (
                        <select
                          className="gold-input mt-2"
                          value={item[field.key]}
                          onChange={(event) => patchControl(gameKey, { [field.key]: event.target.value })}
                        >
                          {field.options.map((option) => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          className="gold-input mt-2"
                          type="number"
                          value={item[field.key]}
                          onChange={(event) => patchControl(gameKey, { [field.key]: Number(event.target.value) })}
                        />
                      )}
                    </label>
                  ))}
                  <label className="text-xs uppercase tracking-[0.18em] text-white/40">
                    Player-facing pause message
                    <input
                      className="gold-input mt-2"
                      value={item.maintenanceMessage || ""}
                      onChange={(event) => patchControl(gameKey, { maintenanceMessage: event.target.value })}
                    />
                  </label>
                </div>

                <button
                  type="button"
                  className="gold-button mt-5 w-full disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={savingKey === gameKey}
                  onClick={() => saveGame(gameKey)}
                >
                  {savingKey === gameKey ? "Saving..." : `Save ${meta.title}`}
                </button>
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="panel p-5">
          <div className="mb-4 text-lg">Recent rounds</div>
          <div className="space-y-3">
            {loading ? (
              <div className="text-sm text-white/55">Loading rounds...</div>
            ) : history.rounds?.length ? (
              history.rounds.map((round) => (
                <div key={round._id} className="rounded-xl border border-white/5 bg-black/20 p-4">
                  <div className="flex items-center justify-between">
                    <span>Round #{round.roundNumber}</span>
                    <span className="text-nexus-soft">{round.resultColor || "Pending"}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-white/60">No recent rounds available.</div>
            )}
          </div>
        </section>
        <section className="panel p-5">
          <div className="mb-4 text-lg">Recent bets</div>
          <div className="space-y-3">
            {loading ? (
              <div className="text-sm text-white/55">Loading bets...</div>
            ) : history.bets?.length ? (
              history.bets.map((bet) => (
                <div key={bet._id} className="rounded-xl border border-white/5 bg-black/20 p-4">
                  <div className="font-medium">{bet.user?.name || "Player"}</div>
                  <div className="mt-2 flex justify-between text-sm text-white/60">
                    <span>{bet.color || bet.gameKey || "bet"} / {bet.amount}</span>
                    <span>{bet.status}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-white/60">No recent bets to display.</div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
