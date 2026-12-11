import {
  RefObject,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

type Theme = "light" | "dark";

// One theme for the whole app: index.html sets the `dark` class before first paint,
// and every useTheme() reads and writes that class, so all components stay in step.
const themeListeners = new Set<() => void>();
const readTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";
const subscribeTheme = (fn: () => void) => {
  themeListeners.add(fn);
  return () => {
    themeListeners.delete(fn);
  };
};

/** Light/dark theme, shared by every component and saved in localStorage. */
export const useTheme = () => {
  const theme = useSyncExternalStore(subscribeTheme, readTheme);
  const toggle = useCallback(() => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    localStorage.setItem("theme", next);
    themeListeners.forEach((fn) => fn());
  }, []);
  return { theme, toggle };
};

/** Sets the browser tab title for a page. */
export const usePageTitle = (title?: string) => {
  useEffect(() => {
    document.title = title ? `${title} | ShoppingKart` : "ShoppingKart";
  }, [title]);
};

/** Returns `value` after it has stopped changing for `delay` ms. */
export const useDebounce = <T,>(value: T, delay = 400) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
};

/** Calls `onClose` on a click outside `ref` or on Escape, while `active`. */
export const useDismiss = (
  ref: RefObject<HTMLElement>,
  active: boolean,
  onClose: () => void
) => {
  useEffect(() => {
    if (!active) return;
    const onPointer = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, active, onClose]);
};
