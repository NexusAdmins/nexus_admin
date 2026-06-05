import { useEffect, useState } from "react";

import api from "../api/client";
import PageHeader from "../components/PageHeader";
import { getAdminApiBaseUrl } from "../config/runtime";

const defaultAppControls = {
  registrationEnabled: true,
  guestModeEnabled: true,
  walletTopupsEnabled: true,
  withdrawalsEnabled: false,
  notificationsEnabled: true
};

function Toggle({ checked, label, description, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`rounded-xl border p-4 text-left transition ${
        checked ? "border-nexus-gold bg-nexus-gold/12" : "border-white/10 bg-black/25"
      }`}
    >
      <div className="flex items-center justify-between gap-4">
        <span className="font-semibold text-white">{label}</span>
        <span className={`h-5 w-10 rounded-full p-0.5 ${checked ? "bg-nexus-gold" : "bg-white/20"}`}>
          <span className={`block h-4 w-4 rounded-full bg-white transition ${checked ? "translate-x-5" : ""}`} />
        </span>
      </div>
      <div className="mt-2 text-sm leading-5 text-white/55">{description}</div>
    </button>
  );
}

export default function SettingsPage() {
  const [apiUrl] = useState(getAdminApiBaseUrl());
  const [supportEmail, setSupportEmail] = useState("29nexushelpline@gmail.com");
  const [quickTopups, setQuickTopups] = useState("10,25,50,100,250,500");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [walletMode, setWalletMode] = useState("demo_only");
  const [liveProcessingEnabled, setLiveProcessingEnabled] = useState(false);
  const [paymentStatusMessage, setPaymentStatusMessage] = useState("");
  const [appControls, setAppControls] = useState(defaultAppControls);
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .get("/admin/settings")
      .then((response) => {
        const data = response.data || {};
        setSupportEmail(data.supportEmail || "29nexushelpline@gmail.com");
        setQuickTopups((data.quickTopups || [10, 25, 50, 100, 250, 500]).join(","));
        setMaintenanceMode(data.maintenanceMode === true);
        setWalletMode(data.walletMode || "demo_only");
        setLiveProcessingEnabled(data.liveProcessingEnabled === true);
        setPaymentStatusMessage(data.paymentStatusMessage || "");
        setAppControls({ ...defaultAppControls, ...(data.appControls || {}) });
      })
      .finally(() => setLoading(false));
  }, []);

  const saveGeneral = async () => {
    setSaving("general");
    setSaved("");
    try {
      const parsedTopups = quickTopups
        .split(",")
        .map((item) => Number(item.trim()))
        .filter((item) => Number.isFinite(item) && item > 0);

      await api.post("/admin/settings/general", {
        supportEmail,
        quickTopups: parsedTopups
      });
      setSaved("Shared app settings saved.");
    } finally {
      setSaving("");
    }
  };

  const savePlatform = async () => {
    setSaving("platform");
    setSaved("");
    try {
      await api.post("/admin/settings/platform", {
        appControls,
        walletMode,
        liveProcessingEnabled,
        paymentStatusMessage
      });
      setSaved("Platform controls saved.");
    } finally {
      setSaving("");
    }
  };

  const toggleMaintenance = async () => {
    const nextValue = !maintenanceMode;
    setMaintenanceMode(nextValue);
    await api.post("/admin/settings/maintenance", { enabled: nextValue });
  };

  const patchAppControl = (key, value) => {
    setAppControls((current) => ({ ...current, [key]: value }));
  };

  return (
    <div>
      <PageHeader
        title="App Control Settings"
        subtitle="Shared controls for app availability, wallet behavior, support, and player-facing runtime modes."
        action={
          <button
            type="button"
            onClick={toggleMaintenance}
            className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
              maintenanceMode ? "bg-red-500 text-white" : "bg-nexus-gold text-black"
            }`}
          >
            {maintenanceMode ? "Maintenance on" : "Maintenance off"}
          </button>
        }
      />

      {saved ? <div className="mb-5 rounded-xl border border-nexus-gold/40 bg-nexus-gold/10 p-4 text-sm text-nexus-soft">{saved}</div> : null}

      {loading ? (
        <div className="panel p-5 text-sm text-white/55">Loading settings...</div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          <section className="panel p-5">
            <div className="mb-4 text-lg">Shared app settings</div>
            <div className="space-y-4">
              <label className="text-xs uppercase tracking-[0.18em] text-white/40">
                API endpoint
                <input className="gold-input mt-2" value={apiUrl} readOnly />
              </label>
              <label className="text-xs uppercase tracking-[0.18em] text-white/40">
                Support email
                <input
                  className="gold-input mt-2"
                  value={supportEmail}
                  onChange={(event) => setSupportEmail(event.target.value)}
                />
              </label>
              <label className="text-xs uppercase tracking-[0.18em] text-white/40">
                Quick top-ups
                <input
                  className="gold-input mt-2"
                  value={quickTopups}
                  onChange={(event) => setQuickTopups(event.target.value)}
                  placeholder="10,25,50,100"
                />
              </label>
              <button className="gold-button w-full" onClick={saveGeneral} disabled={saving === "general"}>
                {saving === "general" ? "Saving..." : "Save shared settings"}
              </button>
            </div>
          </section>

          <section className="panel p-5">
            <div className="mb-4 text-lg">Wallet and processing mode</div>
            <div className="space-y-4">
              <label className="text-xs uppercase tracking-[0.18em] text-white/40">
                Wallet mode
                <select className="gold-input mt-2" value={walletMode} onChange={(event) => setWalletMode(event.target.value)}>
                  <option value="demo_only">demo_only</option>
                  <option value="live_ready">live_ready</option>
                  <option value="live_enabled">live_enabled</option>
                </select>
              </label>
              <Toggle
                checked={liveProcessingEnabled}
                label="Live processing"
                description="Controls player-facing live settlement status and operational readiness messaging."
                onChange={setLiveProcessingEnabled}
              />
              <label className="text-xs uppercase tracking-[0.18em] text-white/40">
                Payment status message
                <textarea
                  className="gold-input mt-2 min-h-28"
                  value={paymentStatusMessage}
                  onChange={(event) => setPaymentStatusMessage(event.target.value)}
                />
              </label>
            </div>
          </section>

          <section className="panel p-5 xl:col-span-2">
            <div className="mb-4 text-lg">Platform switches</div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Toggle
                checked={appControls.registrationEnabled}
                label="Registration"
                description="Allow new users to create app accounts."
                onChange={(value) => patchAppControl("registrationEnabled", value)}
              />
              <Toggle
                checked={appControls.guestModeEnabled}
                label="Guest mode"
                description="Allow browse-only access before login."
                onChange={(value) => patchAppControl("guestModeEnabled", value)}
              />
              <Toggle
                checked={appControls.walletTopupsEnabled}
                label="Wallet top-ups"
                description="Allow users to add demo wallet coins from the app."
                onChange={(value) => patchAppControl("walletTopupsEnabled", value)}
              />
              <Toggle
                checked={appControls.withdrawalsEnabled}
                label="Withdrawals"
                description="Expose withdrawal lifecycle controls when commercial mode is ready."
                onChange={(value) => patchAppControl("withdrawalsEnabled", value)}
              />
              <Toggle
                checked={appControls.notificationsEnabled}
                label="Notifications"
                description="Allow broadcast notification delivery and reads."
                onChange={(value) => patchAppControl("notificationsEnabled", value)}
              />
            </div>
            <button className="gold-button mt-5 w-full" onClick={savePlatform} disabled={saving === "platform"}>
              {saving === "platform" ? "Saving..." : "Save platform controls"}
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
