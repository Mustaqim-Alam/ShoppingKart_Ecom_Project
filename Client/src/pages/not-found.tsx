import { LuArrowLeft, LuSearch } from "react-icons/lu";
import { ButtonLink } from "../components/ui/Button";
import { usePageTitle } from "../hooks";

const NotFound = () => {
  usePageTitle("Page not found");
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="text-sm font-semibold text-brand-600">404</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Page not found</h1>
      <p className="mt-4 max-w-md text-zinc-500">
        Sorry, we couldn't find the page you're looking for. It may have been moved or deleted.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink to="/">
          <LuArrowLeft className="size-4" /> Back to home
        </ButtonLink>
        <ButtonLink to="/search" variant="outline">
          <LuSearch className="size-4" /> Browse products
        </ButtonLink>
      </div>
    </div>
  );
};

export default NotFound;
