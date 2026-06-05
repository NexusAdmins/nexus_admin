import { useEffect, useState } from "react";

import api from "../api/client";
import PageHeader from "../components/PageHeader";

const initialForm = { title: "", subtitle: "", imageUrl: "", ctaText: "Play Now", active: true };

export default function BannersPage() {
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(false);

  const loadBanners = async () => {
    setLoading(true);
    try {
      const response = await api.get("/admin/banners");
      setBanners(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  return (
    <div>
      <PageHeader title="Banners" subtitle="Manage promo surfaces used by the player app dashboard." />
      <div className="grid gap-6 xl:grid-cols-[0.9fr,1.1fr]">
        <div className="panel p-5">
          <div className="mb-4 text-lg">{editingId ? "Edit banner" : "Create banner"}</div>
          <div className="space-y-3">
            <input className="gold-input" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <input className="gold-input" placeholder="Subtitle" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
            <input className="gold-input" placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            <input className="gold-input" placeholder="CTA text" value={form.ctaText} onChange={(e) => setForm({ ...form, ctaText: e.target.value })} />
            <label className="flex items-center gap-3 rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
              Active in player app
            </label>
            <div className="flex flex-col gap-3">
              <button
                className="gold-button w-full"
                onClick={async () => {
                  if (!form.title.trim() || !form.ctaText.trim()) {
                    return;
                  }
                  if (editingId) {
                    await api.put(`/admin/banners/${editingId}`, form);
                  } else {
                    await api.post("/admin/banners", form);
                  }
                  setForm(initialForm);
                  setEditingId("");
                  loadBanners();
                }}
                disabled={!form.title.trim() || !form.ctaText.trim()}
              >
                {editingId ? "Update banner" : "Save banner"}
              </button>
              {editingId ? (
                <button
                  type="button"
                  className="rounded-xl border border-white/10 px-4 py-3 text-sm text-white/70 hover:bg-white/5"
                  onClick={() => {
                    setEditingId("");
                    setForm(initialForm);
                  }}
                >
                  Cancel edit
                </button>
              ) : null}
            </div>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {loading ? (
            <div className="panel p-5 text-sm text-white/55">Loading banners...</div>
          ) : banners.length === 0 ? (
            <div className="panel p-5 text-sm text-white/60">No banners configured yet.</div>
          ) : (
            banners.map((banner) => (
              <div key={banner._id} className="panel p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="font-display text-2xl text-nexus-soft">{banner.title}</div>
                  <div className={`rounded-full px-3 py-1 text-xs ${banner.active ? "bg-emerald-500/15 text-emerald-300" : "bg-white/10 text-white/55"}`}>
                    {banner.active ? "Live" : "Hidden"}
                  </div>
                </div>
                <div className="mt-3 text-sm text-white/60">{banner.subtitle}</div>
                <div className="mt-4 text-xs uppercase tracking-[0.2em] text-white/40">{banner.ctaText}</div>
                {banner.imageUrl ? (
                  <div className="mt-4 overflow-hidden rounded-2xl border border-white/5 bg-black/20">
                    <img src={banner.imageUrl} alt={banner.title} className="h-32 w-full object-cover" />
                  </div>
                ) : null}
                <div className="mt-4 flex gap-2">
                  <button
                    className="rounded-xl border border-white/10 px-3 py-2 text-sm"
                    onClick={() => {
                      setEditingId(banner._id);
                      setForm({
                        title: banner.title || "",
                        subtitle: banner.subtitle || "",
                        imageUrl: banner.imageUrl || "",
                        ctaText: banner.ctaText || "Play Now",
                        active: banner.active !== false,
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="gold-button"
                    onClick={async () => {
                      await api.put(`/admin/banners/${banner._id}`, {
                        title: banner.title,
                        subtitle: banner.subtitle,
                        imageUrl: banner.imageUrl,
                        ctaText: banner.ctaText,
                        active: !banner.active,
                      });
                      await loadBanners();
                    }}
                  >
                    {banner.active ? "Hide" : "Publish"}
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
