import { Link, Navigate, Outlet, useLocation } from "react-router-dom";

import { controlRoutes } from "../config/consoleRoutes";
import { useAuth } from "../state/auth";

export default function AdminLayout() {
  const { token, admin, logout, access } = useAuth();
  const location = useLocation();

  if (!token || !access?.canViewControl) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-nexus-bg text-white">
      <div className="mx-auto grid min-h-screen max-w-[1600px] gap-6 p-4 lg:grid-cols-[260px,1fr] lg:p-6">
        <aside className="panel flex flex-col p-5">
          <div>
            <div className="font-display text-3xl text-nexus-soft">Nexus</div>
            <div className="mt-1 text-xs uppercase tracking-[0.3em] text-white/40">Control surfaces</div>
          </div>
          <Link
            to="/operator"
            className="mt-6 rounded-2xl border border-nexus-line/60 bg-white/5 px-4 py-4 text-sm text-white/72 transition hover:bg-white/10"
          >
            <div className="font-semibold text-white">Open operator console</div>
            <div className="mt-1 text-xs leading-5 text-white/50">
              Read-only monitoring, analytics, and realtime health.
            </div>
          </Link>
          <nav className="mt-8 space-y-2">
            {controlRoutes.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`block rounded-xl px-4 py-3 text-sm transition ${
                    active ? "bg-nexus-gold text-black" : "bg-white/5 text-white/70 hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto rounded-2xl border border-nexus-line/60 bg-black/25 p-4">
            <div className="text-sm text-white/55">{admin?.email}</div>
            <button className="gold-button mt-4 w-full" onClick={logout}>
              Secure logout
            </button>
          </div>
        </aside>
        <main className="panel p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
