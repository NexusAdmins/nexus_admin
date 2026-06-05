import { useEffect, useMemo, useState } from "react";

import api from "../api/client";
import PageHeader from "../components/PageHeader";
import StatusPill from "../components/StatusPill";

const statusOptions = ["", "Pending", "Approved", "Rejected", "Failed"];

function formatAmount(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

function formatDate(value) {
  if (!value) {
    return "--";
  }
  return new Date(value).toLocaleString();
}

function statusTone(status) {
  const normalized = String(status || "").toLowerCase();
  if (normalized === "approved" || normalized === "success") {
    return "healthy";
  }
  if (normalized === "rejected" || normalized === "failed") {
    return "danger";
  }
  return "degraded";
}

export default function WalletOpsPage() {
  const [search, setSearch] = useState("");
  const [depositStatus, setDepositStatus] = useState("Pending");
  const [withdrawalStatus, setWithdrawalStatus] = useState("Pending");
  const [payload, setPayload] = useState({
    summary: { pendingDeposits: 0, pendingWithdrawals: 0 },
    deposits: [],
    withdrawals: [],
  });
  const [loading, setLoading] = useState(true);
  const [actioningKey, setActioningKey] = useState("");
  const [notes, setNotes] = useState({});

  const loadQueue = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/wallet/queue", {
        params: {
          search,
          depositStatus,
          withdrawalStatus,
          limit: 50,
        },
      });
      setPayload(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const pendingTotals = useMemo(
    () => [
      {
        label: "Pending deposits",
        value: payload.summary?.pendingDeposits ?? 0,
        hint: "Awaiting approval into player wallet",
      },
      {
        label: "Pending withdrawals",
        value: payload.summary?.pendingWithdrawals ?? 0,
        hint: "Awaiting payout review",
      },
    ],
    [payload.summary],
  );

  const submitReview = async ({ kind, id, action }) => {
    const requestKey = `${kind}:${id}:${action}`;
    setActioningKey(requestKey);
    try {
      await api.post(`/admin/wallet/${kind}/${id}/review`, {
        action,
        note: notes[id] || "",
      });
      await loadQueue();
    } finally {
      setActioningKey("");
    }
  };

  return (
    <div>
      <PageHeader
        title="Wallet Ops"
        subtitle="Approve deposits, review withdrawal requests, and keep the player wallet flow synced with the app."
        action={
          <div className="flex flex-wrap gap-2">
            <input
              className="gold-input w-64"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search player, UPI, or transaction ID"
            />
            <button className="gold-button" onClick={loadQueue}>
              Refresh Queue
            </button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        {pendingTotals.map((item) => (
          <div key={item.label} className="panel p-5">
            <div className="text-sm uppercase tracking-[0.24em] text-white/45">{item.label}</div>
            <div className="mt-3 text-4xl text-white">{item.value}</div>
            <div className="mt-2 text-sm text-white/55">{item.hint}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <WalletRequestSection
          title="Deposits"
          subtitle="Approve only after matching the UPI payment and screenshot."
          kind="deposits"
          rows={payload.deposits}
          status={depositStatus}
          onStatusChange={setDepositStatus}
          onRefresh={loadQueue}
          loading={loading}
          notes={notes}
          setNotes={setNotes}
          actioningKey={actioningKey}
          onReview={submitReview}
          emptyMessage="No deposit requests match the current filters."
          primaryDetail={(item) => `Txn ID: ${item.transaction_id}`}
          secondaryDetail={(item) => `UPI: ${item.upi_id || "rishverma001@ibl"}`}
        />
        <WalletRequestSection
          title="Withdrawals"
          subtitle="Approve only after payout is actually processed to the player UPI."
          kind="withdrawals"
          rows={payload.withdrawals}
          status={withdrawalStatus}
          onStatusChange={setWithdrawalStatus}
          onRefresh={loadQueue}
          loading={loading}
          notes={notes}
          setNotes={setNotes}
          actioningKey={actioningKey}
          onReview={submitReview}
          emptyMessage="No withdrawal requests match the current filters."
          primaryDetail={(item) => `UPI: ${item.upi_id}`}
          secondaryDetail={(item) => `Wallet: ${formatAmount(item.wallet?.balance)}`}
        />
      </div>
    </div>
  );
}

function WalletRequestSection({
  title,
  subtitle,
  kind,
  rows,
  status,
  onStatusChange,
  onRefresh,
  loading,
  notes,
  setNotes,
  actioningKey,
  onReview,
  emptyMessage,
  primaryDetail,
  secondaryDetail,
}) {
  return (
    <div className="panel p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="text-2xl text-white">{title}</div>
          <div className="mt-2 text-sm text-white/55">{subtitle}</div>
        </div>
        <div className="flex gap-2">
          <select
            className="gold-input"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
          >
            {statusOptions.map((item) => (
              <option key={item || "all"} value={item}>
                {item || "All statuses"}
              </option>
            ))}
          </select>
          <button className="rounded-xl border border-white/10 px-3 py-2" onClick={onRefresh}>
            Apply
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {loading ? <div className="text-sm text-white/55">Loading {title.toLowerCase()}...</div> : null}
        {!loading && rows.length === 0 ? (
          <div className="rounded-2xl border border-white/5 bg-black/20 p-4 text-sm text-white/60">
            {emptyMessage}
          </div>
        ) : null}
        {rows.map((item) => {
          const requestId = item.id || item.userId;
          const canReview = String(item.status || "") === "Pending";
          const approveKey = `${kind}:${requestId}:approve`;
          const rejectKey = `${kind}:${requestId}:reject`;
          return (
            <div key={requestId} className="rounded-2xl border border-white/6 bg-black/20 p-4">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="space-y-3">
                  <div>
                    <div className="text-lg text-white">{item.player?.name || "Player"}</div>
                    <div className="mt-1 text-sm text-white/50">
                      {item.player?.email || item.player?.phone || item.userId}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <StatusPill label={item.status} tone={statusTone(item.status)} />
                    <StatusPill label={formatAmount(item.amount)} tone="default" />
                    <StatusPill label={`Bal ${formatAmount(item.wallet?.balance)}`} tone="default" />
                  </div>
                  <div className="text-sm text-white/70">{primaryDetail(item)}</div>
                  <div className="text-sm text-white/55">{secondaryDetail(item)}</div>
                  <div className="text-xs uppercase tracking-[0.2em] text-white/35">
                    Requested {formatDate(item.created_at)}
                  </div>
                  {item.paymentScreenshotUrl ? (
                    <a
                      className="group block w-44 overflow-hidden rounded-lg border border-white/10 bg-black/30"
                      href={item.paymentScreenshotUrl}
                      target="_blank"
                      rel="noreferrer"
                      title="Open payment screenshot"
                    >
                      <img
                        className="h-28 w-full object-cover opacity-90 transition group-hover:opacity-100"
                        src={item.paymentScreenshotUrl}
                        alt="Payment screenshot"
                      />
                      <div className="px-3 py-2 text-xs text-nexus-soft">Open screenshot</div>
                    </a>
                  ) : item.payment_screenshot ? (
                    <div className="text-xs text-white/45">
                      Screenshot path: {item.payment_screenshot}
                    </div>
                  ) : null}
                </div>
                <div className="flex w-full max-w-md flex-col gap-3">
                  <textarea
                    className="gold-input min-h-24"
                    value={notes[requestId] || item.admin_note || ""}
                    onChange={(event) =>
                      setNotes((current) => ({ ...current, [requestId]: event.target.value }))
                    }
                    placeholder="Admin note"
                  />
                  <div className="flex gap-2">
                    <button
                      className="gold-button flex-1 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={!canReview || actioningKey === rejectKey || actioningKey === approveKey}
                      onClick={() => onReview({ kind, id: requestId, action: "approve" })}
                    >
                      {actioningKey === approveKey ? "Approving..." : "Approve"}
                    </button>
                    <button
                      className="flex-1 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={!canReview || actioningKey === rejectKey || actioningKey === approveKey}
                      onClick={() => onReview({ kind, id: requestId, action: "reject" })}
                    >
                      {actioningKey === rejectKey ? "Rejecting..." : "Reject"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
