import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../../app/providers/AuthProvider";

export function ProtectedRoute() {
  const { isLoading, session } = useAuth();
  if (isLoading) return <div className="p-6 text-slate-600">Chargement de la session...</div>;
  return session ? <Outlet /> : <Navigate to="/login" replace />;
}
