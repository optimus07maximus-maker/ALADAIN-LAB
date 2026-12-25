import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../../app/providers/AuthProvider";

export function ProtectedRoute() {
  const { isLoading, session, sessionError } = useAuth();
  if (isLoading) return <div className="p-6 text-slate-600">Chargement de la session...</div>;
  if (sessionError) {
    return (
      <div className="p-6" role="alert">
        <p className="font-medium text-red-800">La session n’a pas pu être vérifiée.</p>
        <p className="mt-1 text-sm text-red-700">{sessionError}</p>
        <p className="mt-2 text-sm text-slate-600">Rechargez la page pour réessayer.</p>
      </div>
    );
  }
  return session
    ? <Outlet />
    : <Navigate to="/login" replace />;
}
