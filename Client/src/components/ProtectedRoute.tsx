import { ReactElement } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

interface Props {
  children?: ReactElement;
  isAuthenticated: boolean;
  adminOnly?: boolean;
  admin?: boolean;
  redirect?: string;
}

/**
 * Client-side guard: decides what the browser shows. The server enforces the
 * same rules on every API call, so this is about UX, not security.
 * The page being left is passed on as `state.from`, so Login can send the user back.
 */
const ProtectedRoute = ({ children, isAuthenticated, adminOnly, admin, redirect = "/" }: Props) => {
  const location = useLocation();

  if (!isAuthenticated || (adminOnly && !admin))
    return <Navigate to={redirect} replace state={{ from: location.pathname + location.search }} />;

  return children ?? <Outlet />;
};

export default ProtectedRoute;
