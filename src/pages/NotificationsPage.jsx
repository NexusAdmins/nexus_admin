import { useEffect, useState } from "react";

import api from "../api/client";
import PageHeader from "../components/PageHeader";

export default function NotificationsPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [audience, setAudience] = useState("all");
  const [sent, setSent] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/notifications");
      setNotifications(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Broadcast in-app notices to demo users and keep operations aligned."
      />
      <div className="grid gap-6 xl:grid-cols-[0.9fr,1.1fr]">
        <div className="panel p-5">
          <div className="space-y-4">
            <input className="gold-input" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea className="gold-input min-h-40" placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)} />
            <select className="gold-input" value={audience} onChange={(e) => setAudience(e.target.value)}>
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="vip">VIP</option>
            </select>
            <button
              className="gold-button"
              onClick={async () => {
                if (!title.trim() || !message.trim()) {
                  return;
                }
                setSaving(true);
                try {
                  await api.post("/admin/notifications", { title, message, audience });
                  setSent(true);
                  setTitle("");
                  setMessage("");
                  await loadNotifications();
                } finally {
                  setSaving(false);
                }
              }}
              disabled={saving || !title.trim() || !message.trim()}
            >
              {saving ? "Sending..." : "Send notification"}
            </button>
            {sent ? <div className="text-sm text-nexus-soft">Notification queued successfully.</div> : null}
          </div>
        </div>
        <div className="space-y-4">
          {loading ? (
            <div className="panel p-5 text-sm text-white/55">Loading notifications...</div>
          ) : notifications.length === 0 ? (
            <div className="panel p-5 text-sm text-white/60">No broadcasts sent yet.</div>
          ) : (
            notifications.map((item) => (
              <div key={item._id} className="panel p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-lg text-white">{item.title}</div>
                    <div className="mt-2 text-sm text-white/65">{item.message}</div>
                    <div className="mt-3 text-xs uppercase tracking-[0.2em] text-white/35">
                      {item.audience} | {new Date(item.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <button
                    className="rounded-xl border border-white/10 px-3 py-2 text-sm text-white/70 hover:bg-white/5"
                    onClick={async () => {
                      await api.delete(`/admin/notifications/${item._id}`);
                      await loadNotifications();
                    }}
                  >
                    Remove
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
