import { signOut } from "firebase/auth";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  LuLayoutDashboard,
  LuLogOut,
  LuMenu,
  LuMoon,
  LuPackage,
  LuSearch,
  LuShoppingBag,
  LuShoppingCart,
  LuSun,
  LuUser,
  LuX,
} from "react-icons/lu";
import { useSelector } from "react-redux";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { auth } from "../Firebase";
import { useDismiss, useTheme } from "../hooks";
import { cn } from "../lib/utils";
import { cartReducerInitialState } from "../types/reducerTypes";
import { User } from "../types/types";
import { Button, ButtonLink } from "./ui/Button";

export const Logo = () => (
  <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
    <span className="grid size-8 place-items-center rounded-lg bg-brand-600 text-white">
      <LuShoppingBag className="size-4.5" />
    </span>
    ShoppingKart
  </Link>
);

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    "rounded-md px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "text-brand-700 dark:text-brand-400"
      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
  );

const SearchForm = ({ className, onDone }: { className?: string; onDone?: () => void }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : "/search");
    onDone?.();
  };

  return (
    <form onSubmit={submit} role="search" className={cn("relative", className)}>
      <LuSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search products…"
        aria-label="Search products"
        className="h-10 w-full rounded-full border border-zinc-200 bg-zinc-50 pr-4 pl-9 text-sm placeholder:text-zinc-400 focus:border-brand-600 focus:bg-white focus:ring-2 focus:ring-brand-600/20 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:focus:bg-zinc-900"
      />
    </form>
  );
};

const UserMenu = ({ user }: { user: User }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const logout = async () => {
    try {
      await signOut(auth);
      toast.success("Signed out");
    } catch {
      toast.error("Sign out failed");
    }
    close();
  };

  const itemClass =
    "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="grid size-9 place-items-center overflow-hidden rounded-full bg-brand-100 text-sm font-semibold text-brand-800 ring-2 ring-transparent transition hover:ring-brand-200 dark:bg-brand-900 dark:text-brand-100"
      >
        {user.photo ? (
          <img src={user.photo} alt="" referrerPolicy="no-referrer" className="size-full object-cover" />
        ) : (
          user.name?.[0]?.toUpperCase()
        )}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 animate-fade-in rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="truncate text-xs text-zinc-500">{user.email}</p>
          </div>
          <div className="my-1 h-px bg-zinc-200 dark:bg-zinc-800" />
          {user.role === "admin" && (
            <Link role="menuitem" to="/admin/dashboard" onClick={close} className={itemClass}>
              <LuLayoutDashboard className="size-4" /> Admin dashboard
            </Link>
          )}
          <Link role="menuitem" to="/profile" onClick={close} className={itemClass}>
            <LuUser className="size-4" /> Profile
          </Link>
          <Link role="menuitem" to="/orders" onClick={close} className={itemClass}>
            <LuPackage className="size-4" /> My orders
          </Link>
          <button role="menuitem" onClick={logout} className={cn(itemClass, "text-red-600 dark:text-red-400")}>
            <LuLogOut className="size-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
};

const Header = ({ user }: { user: User | null }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  const cartCount = useSelector(
    (state: { cartReducer: cartReducerInitialState }) =>
      state.cartReducer.cartItems.reduce((n, i) => n + i.quantity, 0)
  );

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/80 backdrop-blur-lg dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 md:flex" aria-label="Main">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/search" className={navLinkClass}>
            Shop
          </NavLink>
        </nav>

        <SearchForm className="mx-auto hidden w-full max-w-md md:block" />

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggle}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <LuSun className="size-5" /> : <LuMoon className="size-5" />}
          </Button>

          <Link
            to="/cart"
            aria-label={`Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`}
            className="relative grid size-10 place-items-center rounded-lg text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <LuShoppingCart className="size-5" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 grid min-w-4.5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] leading-4.5 font-semibold text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {user?._id ? (
            <div className="ml-1">
              <UserMenu user={user} />
            </div>
          ) : (
            <ButtonLink to="/login" size="sm" className="ml-1 hidden sm:inline-flex">
              Sign in
            </ButtonLink>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <LuX className="size-5" /> : <LuMenu className="size-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="animate-fade-in border-t border-zinc-200 md:hidden dark:border-zinc-800">
          <div className="container-page space-y-3 py-4">
            <SearchForm onDone={() => setMobileOpen(false)} />
            <nav className="flex flex-col" aria-label="Mobile">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/search" className={navLinkClass}>
                Shop
              </NavLink>
              {!user?._id && (
                <NavLink to="/login" className={navLinkClass}>
                  Sign in
                </NavLink>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
