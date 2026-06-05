import { useState } from "react";
import { Navigate } from "react-router-dom";

import { useAuth } from "../state/auth";

export default function LoginPage() {
  const { token, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (token) {
    return <Navigate to="/control" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
    } catch {
      setError("Unable to sign in with those credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="panel grid w-full max-w-6xl overflow-hidden lg:grid-cols-[1.05fr,0.95fr]">
        <div className="bg-[linear-gradient(145deg,#f7f1de,#f4efe2,#e6d7b3)] p-10 text-stone-900">
          <div className="font-display text-6xl text-stone-950">Nexus</div>
          <div className="mt-4 inline-flex rounded-full border border-amber-300 bg-white/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.26em] text-amber-800">
            Operator-ready access
          </div>
          <p className="mt-6 max-w-md text-base leading-7 text-stone-600">
            Enter a premium operations surface built for read-only observability, realtime trust, and future-safe access separation across operator and control workflows.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-stone-300/70 bg-white/75 px-4 py-4">
              <div className="text-xs uppercase tracking-[0.22em] text-stone-500">Realtime health</div>
              <div className="mt-2 text-sm leading-6 text-stone-600">Sockets, reconnects, settlement lag, and route telemetry.</div>
            </div>
            <div className="rounded-2xl border border-stone-300/70 bg-white/75 px-4 py-4">
              <div className="text-xs uppercase tracking-[0.22em] text-stone-500">Read-only safety</div>
              <div className="mt-2 text-sm leading-6 text-stone-600">Monitoring-first UX without exposing unsafe gameplay mutations.</div>
            </div>
          </div>
        </div>
        <form className="p-8 lg:p-10" onSubmit={handleSubmit}>
          <h1 className="font-display text-4xl text-white">Admin Login</h1>
          <p className="mt-2 text-sm text-white/55">Secure access for operators and control-room staff.</p>
          <div className="mt-8 space-y-4">
            <input className="gold-input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <input
              className="gold-input"
              value={password}
              type="password"
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
            />
          </div>
          {error ? <div className="mt-4 text-sm text-red-400">{error}</div> : null}
          <button className="gold-button mt-6 w-full" type="submit" disabled={loading || !email || !password}>
            {loading ? "Signing in..." : "Enter dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
