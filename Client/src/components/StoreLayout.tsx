import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { User } from "../types/types";
import Footer from "./Footer";
import Header from "./Header";
import Loader from "./Loader";

/** Header + page + footer for every shopper-facing route. */
const StoreLayout = ({ user }: { user: User | null }) => {
  const { pathname } = useLocation();
  // Block body: newer browsers return a Promise from scrollTo, which React would treat as a cleanup.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-brand-600 px-4 py-2 text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header user={user} />
      <main id="main" className="flex-1">
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

export default StoreLayout;
