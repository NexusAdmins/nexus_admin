import { useEffect, useState } from "react";

import api from "../api/client";
import PageHeader from "../components/PageHeader";

export default function UsersPage() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [walletEdit, setWalletEdit] = useState({});
  const [loading, setLoading] = useState(false);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/users", { params: { search: query } });
      setUsers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Search accounts, review status, toggle bans, and adjust demo wallets."
        action={
          <div className="flex gap-2">
            <input
              className="gold-input w-64"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search user"
            />
            <button className="gold-button" onClick={loadUsers}>
              Search
            </button>
          </div>
        }
      />
      <div className="overflow-hidden rounded-2xl border border-nexus-line/80">
        {loading ? (
          <div className="p-5 text-sm text-white/55">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="p-5 text-sm text-white/60">No users match that search yet.</div>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-black/35 text-white/55">
              <tr>
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Balance</th>
                <th className="px-4 py-3">Stats</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
              <tr key={user._id} className="border-t border-white/5">
                <td className="px-4 py-4">
                  <div className="font-medium text-white">{user.name}</div>
                  <div className="text-xs text-white/50">{user.email || user.phone}</div>
                </td>
                <td className="px-4 py-4 text-nexus-soft">{user.demoBalance}</td>
                <td className="px-4 py-4">{user.wins} wins / {user.totalGames} games</td>
                <td className="px-4 py-4">{user.isBanned ? "Banned" : "Active"}</td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="rounded-xl border border-white/10 px-3 py-2"
                      onClick={async () => {
                        await api.patch(`/admin/users/${user._id}/ban`);
                        loadUsers();
                      }}
                    >
                      {user.isBanned ? "Unban" : "Ban"}
                    </button>
                    <input
                      className="gold-input w-24"
                      value={walletEdit[user._id] || "100"}
                      onChange={(e) => setWalletEdit((current) => ({ ...current, [user._id]: e.target.value }))}
                    />
                    <button
                      className="gold-button"
                      onClick={async () => {
                        await api.post(`/admin/users/${user._id}/wallet`, {
                          type: "credit",
                          amount: Number(walletEdit[user._id] || 100),
                        });
                        loadUsers();
                      }}
                    >
                      Credit
                    </button>
                    <button
                      className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-rose-100"
                      onClick={async () => {
                        await api.post(`/admin/users/${user._id}/wallet`, {
                          type: "debit",
                          amount: Number(walletEdit[user._id] || 100),
                        });
                        loadUsers();
                      }}
                    >
                      Debit
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      </div>
    </div>
  );
}
