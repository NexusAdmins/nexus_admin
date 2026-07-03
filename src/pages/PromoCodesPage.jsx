import { useEffect, useMemo, useState } from "react";

import api from "../api/client";
import PageHeader from "../components/PageHeader";

const emptyForm = {
  code: "",
  title: "",
  description: "",
  rewardAmount: 100,
  rewardType: "demo_coins",
  active: true,
  maxUses: 0,
  usedCount: 0,
  expiresAt: "",
};

export default function PromoCodesPage() {
  const [promos, setPromos] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(false);

  const loadPromos = async () => {
    setLoading(true);
    try {
      const response = await api.get("/admin/promo-codes");
      setPromos(response.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPromos();
  }, []);

  const statusLabel = useMemo(() => (item) => {
    if (!item.active) {
      return "Inactive";
    }
    if (item.expiresAt && new Date(item.expiresAt).getTime() < Date.now()) {
      return "Expired";
    }
    if (item.maxUses > 0 && item.usedCount >= item.maxUses) {
      return "Used up";
    }
    return "Active";
  }, []);

  return (
    <div>
      <PageHeader title="Promo codes" subtitle="Create, edit, and deactivate promo codes for the game and referral flow." />
      <div className="grid gap-6 xl:grid-cols-[0.95fr,1.05fr]">
        <div className="panel p-5">
          <div className="mb-4 text-lg">{editingId ? "Edit promo code" : "Create promo code"}</div>
          <div className="space-y-3">
            <input className="gold-input" placeholder="Code (e.g. WELCOME10)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
            <input className="gold-input" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <input className="gold-input" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <input className="gold-input" type="number" placeholder="Reward amount" value={form.rewardAmount} onChange={(e) => setForm({ ...form, rewardAmount: Number(e.target.value || 0) })} />
            <input className="gold-input" placeholder="Reward type" value={form.rewardType} onChange={(e) => setForm({ ...form, rewardType: e.target.value })} />
            <input className="gold-input" type="number" placeholder="Max uses (0 = unlimited)" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: Number(e.target.value || 0) })} />
            <input className="gold-input" type="datetime-local" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
            <label className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
              Active for players
            </label>
            <div className="flex flex-col gap-3">
              <button
                className="gold-button w-full"
                onClick={async () => {
                  if (!form.code.trim()) {
                    return;
                  }
                  const payload = {
                    ...form,
                    rewardAmount: Number(form.rewardAmount || 0),
                    maxUses: Number(form.maxUses || 0),
                    usedCount: Number(form.usedCount || 0),
                  };
                  if (editingId) {
                    await api.put(`/admin/promo-codes/${editingId}`, payload);
                  } else {
                    await api.post("/admin/promo-codes", payload);
                  }
                  setForm(emptyForm);
                  setEditingId("");
                  loadPromos();
                }}
                disabled={!form.code.trim()}
              >
                {editingId ? "Update promo code" : "Save promo code"}
              </button>
              {editingId ? (
                <button type="button" className="rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70 hover:bg-white/5" onClick={() => {
                  setEditingId("");
                  setForm(emptyForm);
                }}>
                  Cancel edit
                </button>
              ) : null}
            </div>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {loading ? (
            <div className="panel p-5 text-sm text-white/55">Loading promo codes...</div>
          ) : promos.length === 0 ? (
            <div className="panel p-5 text-sm text-white/60">No promo codes configured yet.</div>
          ) : (
            promos.map((promo) => (
              <div key={promo._id} className="panel p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-display text-2xl text-nexus-soft">{promo.code}</div>
                    <div className="mt-1 text-sm text-white/60">{promo.title}</div>
                  </div>
                  <div className={`rounded-full px-3 py-1 text-xs ${promo.active ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/55"}`}>
                    {statusLabel(promo)}
                  </div>
                </div>
                <div className="mt-3 text-sm text-white/60">{promo.description}</div>
                <div className="mt-4 text-xs uppercase tracking-[0.2em] text-white/40">{promo.rewardAmount} {promo.rewardType}</div>
                <div className="mt-4 text-sm text-white/55">Uses: {promo.usedCount}/{promo.maxUses || "∞"}</div>
                <div className="mt-4 flex gap-2">
                  <button className="rounded-xl border border-white/10 px-3 py-2 text-sm" onClick={() => {
                    setEditingId(promo._id);
                    setForm({
                      code: promo.code || "",
                      title: promo.title || "",
                      description: promo.description || "",
                      rewardAmount: Number(promo.rewardAmount || 0),
                      rewardType: promo.rewardType || "demo_coins",
                      active: promo.active !== false,
                      maxUses: Number(promo.maxUses || 0),
                      usedCount: Number(promo.usedCount || 0),
                      expiresAt: promo.expiresAt ? new Date(promo.expiresAt).toISOString().slice(0, 16) : "",
                    });
                  }}>
                    Edit
                  </button>
                  <button className="gold-button" onClick={async () => {
                    await api.delete(`/admin/promo-codes/${promo._id}`);
                    await loadPromos();
                  }}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
