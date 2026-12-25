import { useEffect, useState, type FormEvent } from "react";
import {
  Activity,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Settings,
  Shapes,
  Search,
  StickyNote,
  Tags,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../app/providers/AuthProvider";
import { getCurrentUser } from "../../../services/api/endpoints";

const navigation = [
  { label: "Vue d’ensemble", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Mes notes", to: "/dashboard/notes", icon: StickyNote },
  { label: "Collections", to: "/dashboard/collections", icon: FolderKanban },
  { label: "Mes documents", to: "/dashboard/documents", icon: FileText },
  { label: "Catalogue produits", to: "/dashboard/products", icon: Package },
  { label: "Catégories", to: "/dashboard/categories", icon: Shapes },
  { label: "Tags", to: "/dashboard/tags", icon: Tags },
  { label: "Commentaires", to: "/dashboard/comments", icon: MessageSquare },
  { label: "Activité", to: "/dashboard/activity", icon: Activity },
  { label: "Paramètres", to: "/dashboard/settings", icon: Settings },
];

export function DashboardLayout() {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchText, setSearchText] = useState(searchParams.get("q") ?? "");
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const currentUserQuery = useQuery({
    queryKey: ["users", "me"],
    queryFn: getCurrentUser,
  });
  const visibleNavigation = currentUserQuery.data?.roles.includes("admin")
    ? [...navigation, { label: "Administration", to: "/dashboard/admin", icon: Settings }]
    : navigation;
  const currentPage = visibleNavigation.find(({ to, end }) =>
    end ? location.pathname === to : location.pathname.startsWith(to),
  )?.label ?? "ALADAIN LAB";
  const initials = user?.email?.slice(0, 1).toUpperCase() ?? "U";

  useEffect(() => {
    setSearchText(searchParams.get("q") ?? "");
  }, [searchParams]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchText.trim();
    navigate(`/dashboard/notes${query ? `?q=${encodeURIComponent(query)}` : ""}`);
  }

  async function handleSignOut() {
    setLogoutError(null);
    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "La déconnexion a échoué.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="border-b border-slate-200 bg-white md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col md:border-b-0 md:border-r">
        <div className="px-5 py-5">
          <NavLink className="text-lg font-bold tracking-tight text-brand-700" to="/dashboard" end>
            ALADAIN LAB
          </NavLink>
        </div>
        <nav aria-label="Navigation principale" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-y-auto md:pb-5">
          {visibleNavigation.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              <Icon aria-hidden="true" size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1 md:pl-64">
        <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-5 py-3 backdrop-blur sm:px-8">
          <h1 className="truncate text-base font-semibold text-slate-800">{currentPage}</h1>
          <form className="order-3 w-full sm:order-none sm:w-auto sm:flex-1 sm:max-w-sm" role="search" onSubmit={handleSearch}>
            <label className="relative block">
              <span className="sr-only">Rechercher des notes</span>
              <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                aria-label="Rechercher des notes"
                className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm"
                name="q"
                placeholder="Rechercher des notes…"
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
            </label>
          </form>
          <details className="relative">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-full p-1 text-left hover:bg-slate-100">
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700"
              >
                {initials}
              </span>
              <span className="hidden max-w-48 truncate text-sm text-slate-700 sm:block">
                {user?.email ?? "Mon compte"}
              </span>
            </summary>
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              <p className="truncate px-3 py-2 text-xs text-slate-500">{user?.email}</p>
              <button
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
                type="button"
                onClick={() => void handleSignOut()}
              >
                <LogOut aria-hidden="true" size={16} />
                Se déconnecter
              </button>
            </div>
          </details>
        </header>

        <main className="mx-auto max-w-7xl p-5 sm:p-8">
          {logoutError && (
            <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {logoutError}
            </p>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
