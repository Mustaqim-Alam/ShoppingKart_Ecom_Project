import { Suspense, useEffect, useState } from "react";
import { IconType } from "react-icons";
import {
  LuArrowUpRight,
  LuBarChart3,
  LuLineChart,
  LuPieChart,
  LuLayoutDashboard,
  LuMenu,
  LuMoon,
  LuPackage,
  LuReceipt,
  LuSun,
  LuTicket,
  LuUsers,
  LuX,
} from "react-icons/lu";
import { useSelector } from "react-redux";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useTheme } from "../../hooks";
import { cn } from "../../lib/utils";
import { userReducerInitialState } from "../../types/reducerTypes";
import { Logo } from "../Header";
import Loader from "../Loader";
import { Button } from "../ui/Button";

type NavItem = { to: string; label: string; icon: IconType };

export const adminNav: { heading: string; items: NavItem[] }[] = [
  {
    heading: "Overview",
    items: [
      { to: "/admin/dashboard", label: "Dashboard", icon: LuLayoutDashboard },
      { to: "/admin/product", label: "Products", icon: LuPackage },
      { to: "/admin/customer", label: "Customers", icon: LuUsers },
      { to: "/admin/transaction", label: "Orders", icon: LuReceipt },
    ],
  },
  {
    heading: "Analytics",
    items: [
      { to: "/admin/chart/bar", label: "Growth", icon: LuBarChart3 },
      { to: "/admin/chart/line", label: "Trends", icon: LuLineChart },
      { to: "/admin/chart/pie", label: "Breakdown", icon: LuPieChart },
    ],
  },
  {
    heading: "Marketing",
    items: [{ to: "/admin/app/coupon", label: "Coupons", icon: LuTicket }],
  },
];

const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => (
  <div className="flex h-full flex-col">
    <div className="flex h-16 items-center gap-2 border-b border-zinc-200 px-5 dark:border-zinc-800">
      <Logo />
      <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-zinc-600 uppercase dark:bg-zinc-800 dark:text-zinc-400">
        Admin
      </span>
    </div>
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6" aria-label="Admin">
      {adminNav.map((section) => (
        <div key={section.heading}>
          <p className="px-3 text-xs font-semibold tracking-wide text-zinc-400 uppercase">
            {section.heading}
          </p>
          <ul className="mt-2 space-y-0.5">
            {section.items.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                    )
                  }
                >
                  <Icon className="size-4.5" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
    <div className="border-t border-zinc-200 p-3 dark:border-zinc-800">
      <Link
        to="/"
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
      >
        <LuArrowUpRight className="size-4.5" /> Back to store
      </Link>
    </div>
  </div>
);

/** Sidebar + top bar for every /admin page. */
const AdminLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();
  const { theme, toggle } = useTheme();
  const user = useSelector(
    (state: { userReducer: userReducerInitialState }) => state.userReducer.user
  );

  const current = adminNav
    .flatMap((s) => s.items)
    .find((i) => pathname === i.to || pathname.startsWith(i.to + "/"));

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div className="min-h-dvh bg-zinc-50 dark:bg-zinc-950">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-zinc-200 bg-white lg:block dark:border-zinc-800 dark:bg-zinc-900">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-zinc-950/50" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 animate-fade-in bg-white shadow-xl dark:bg-zinc-900">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-3 right-3"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
            >
              <LuX className="size-5" />
            </Button>
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-zinc-200 bg-white/80 px-4 backdrop-blur-lg sm:px-6 dark:border-zinc-800 dark:bg-zinc-900/80">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
          >
            <LuMenu className="size-5" />
          </Button>
          <p className="font-semibold">{current?.label ?? "Admin"}</p>
          <div className="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <LuSun className="size-5" /> : <LuMoon className="size-5" />}
            </Button>
            {user && (
              <div className="ml-2 flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-sm leading-tight font-medium">{user.name}</p>
                  <p className="text-xs text-zinc-500">Administrator</p>
                </div>
                {user.photo ? (
                  <img src={user.photo} alt="" referrerPolicy="no-referrer" className="size-9 rounded-full object-cover" />
                ) : (
                  <span className="grid size-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">
                    {user.name?.[0]}
                  </span>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<Loader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
