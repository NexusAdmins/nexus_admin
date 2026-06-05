import { useEffect, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import api from "../api/client";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/dashboard")
      .then((response) => setData(response.data))
      .finally(() => setLoading(false));
  }, []);

  const rounds = (data?.rounds || []).map((item) => ({
    round: item.roundNumber,
    result: item.resultColor ? 1 : 0,
  }));

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="A concise view of player activity, bet volume, and recent system movement."
      />
      {loading ? (
        <div className="text-sm text-white/55">Loading dashboard...</div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={data?.totalUsers ?? "--"} hint="Registered players" />
        <StatCard label="Active users" value={data?.activeUsers ?? "--"} hint="Seen in the last 24 hours" />
        <StatCard label="Total bets" value={data?.totalBets ?? "--"} hint="Color prediction bet count" />
        <StatCard label="Revenue" value={data?.revenuePlaceholder ?? "--"} hint="Placeholder analytics metric" />
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.3fr,0.7fr]">
        <div className="panel p-5">
          <div className="mb-5 text-lg text-white">Round activity</div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rounds}>
                <defs>
                  <linearGradient id="goldWave" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d4af37" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#d4af37" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#2b2412" vertical={false} />
                <XAxis dataKey="round" stroke="#9f8c55" />
                <YAxis stroke="#9f8c55" />
                <Tooltip />
                <Area type="monotone" dataKey="result" stroke="#d4af37" fill="url(#goldWave)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="panel p-5">
          <div className="mb-4 text-lg text-white">Latest transactions</div>
          <div className="space-y-3">
            {loading ? (
              <div className="text-sm text-white/55">Loading transactions...</div>
            ) : data?.transactions?.length ? (
              data.transactions.map((item) => (
                <div key={item._id} className="rounded-xl border border-white/5 bg-black/20 p-4">
                  <div className="text-sm text-white">{item.note}</div>
                  <div className="mt-2 flex items-center justify-between text-xs text-white/50">
                    <span>{item.type}</span>
                    <span>{item.amount}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-sm text-white/60">No transactions available.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
