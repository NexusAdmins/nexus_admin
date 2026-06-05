import { useEffect, useState } from "react";

import api from "../api/client";
import PageHeader from "../components/PageHeader";

const statuses = ["open", "in_progress", "resolved"];

export default function SupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/support");
      setTickets(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  return (
    <div>
      <PageHeader
        title="Support"
        subtitle="Review incoming player tickets and move them through the response queue."
        action={
          <button className="gold-button" onClick={loadTickets}>
            Refresh
          </button>
        }
      />
      <div className="space-y-4">
        {loading ? <div className="text-sm text-white/55">Loading support queue...</div> : null}
        {!loading && tickets.length === 0 ? (
          <div className="panel p-5 text-sm text-white/60">No support tickets yet.</div>
        ) : null}
        {tickets.map((ticket) => (
          <div key={ticket._id} className="panel p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="text-lg text-white">{ticket.subject}</div>
                <div className="mt-2 text-sm text-white/55">
                  {ticket.user?.name || "Unknown player"} | {ticket.email}
                </div>
                <div className="mt-4 rounded-2xl border border-white/5 bg-black/20 p-4 text-sm text-white/75">
                  {ticket.message}
                </div>
              </div>
              <div className="flex min-w-56 flex-col gap-3">
                <select
                  className="gold-input"
                  value={ticket.status}
                  onChange={async (event) => {
                    const { data } = await api.patch(`/admin/support/${ticket._id}`, {
                      status: event.target.value,
                    });
                    setTickets((current) =>
                      current.map((item) => (item._id === ticket._id ? data : item)),
                    );
                  }}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
                <div className="text-xs uppercase tracking-[0.2em] text-white/35">
                  {new Date(ticket.createdAt).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
