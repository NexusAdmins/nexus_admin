import { Link, Navigate, Outlet, useLocation } from "react-router-dom";

import { controlRoutes, operatorRoutes } from "../config/consoleRoutes";
import { useAuth } from "../state/auth";

function NavSection({ title, items, pathname }) {
  return (
    <div>
      <div className="px-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-700/55">
        {title}
      </div>
      <div className="mt-3 space-y-2">
        {items.map((item) => {
          const active = pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`block rounded-2xl border px-4 py-3 transition ${
                active
                  ? "border-amber-300 bg-white text-stone-950 shadow-[0_12px_32px_rgba(179,137,55,0.16)]"
                  : "border-stone-200/80 bg-white/72 text-stone-700 hover:border-amber-200 hover:bg-white"
              }`}
            >
              <div className="text-sm font-semibold">{item.label}</div>
              {item.description ? (
                <div className="mt-1 text-xs leading-5 text-stone-500">{item.description}</div>
              ) : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default function OperatorLayout() {
  const { token, admin, logout, access } = useAuth();
  const location = useLocation();

  if (!token || !access?.canViewOperator) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="operator-shell min-h-screen text-stone-900">
      <div className="mx-auto grid min-h-screen max-w-[1680px] gap-6 px-4 py-4 lg:grid-cols-[310px,1fr] lg:px-6 lg:py-6">
        <aside className="operator-panel flex flex-col gap-6 p-5 lg:p-6">
          <div>
            <div className="inline-flex items-center rounded-full border border-amber-200 bg-white/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-800">
              Read-only operator
            </div>
            <div className="mt-4 font-display text-5xl leading-none text-stone-950">Nexus</div>
            <div className="mt-3 max-w-xs text-sm leading-6 text-stone-600">
              Production-style operational visibility for realtime health, settlement trust, and analytics readiness.
            </div>
          </div>

          <NavSection title="Operator Console" items={operatorRoutes} pathname={location.pathname} />
          <NavSection title="Control Surfaces" items={controlRoutes} pathname={location.pathname} />

          <div className="mt-auto rounded-[28px] border border-stone-200 bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(250,244,229,0.92))] p-4 shadow-[0_18px_45px_rgba(36,28,10,0.08)]">
            <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-stone-500">Session</div>
            <div className="mt-3 text-sm font-semibold text-stone-900">{admin?.name || "Operator"}</div>
            <div className="mt-1 text-sm text-stone-500">{admin?.email}</div>
            <div className="mt-4 rounded-2xl border border-amber-200/70 bg-amber-50/80 px-3 py-3 text-xs leading-5 text-amber-900">
              Monitoring routes are intentionally read-only. Future roles can be layered here without changing the operator UX contract.
            </div>
            <button className="operator-button mt-4 w-full" onClick={logout}>
              Secure logout
            </button>
          </div>
        </aside>

        <main className="operator-main-panel p-4 sm:p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
