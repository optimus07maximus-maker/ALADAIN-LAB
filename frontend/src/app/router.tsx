import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { HomePage } from "../features/dashboard/pages/HomePage";
import { DashboardSectionPage } from "../features/dashboard/pages/DashboardSectionPage";
import { DashboardLayout } from "../features/dashboard/components/DashboardLayout";
import { AuthPage } from "../features/auth/pages/AuthPage";
import { ProtectedRoute } from "../features/auth/components/ProtectedRoute";
import { ForgotPasswordPage } from "../features/auth/pages/ForgotPasswordPage";
import { ResetPasswordPage } from "../features/auth/pages/ResetPasswordPage";

const NotesPage = lazy(() =>
  import("../features/dashboard/pages/NotesPage").then((module) => ({ default: module.NotesPage })),
);
const CollectionsPage = lazy(() =>
  import("../features/dashboard/pages/CollectionsPage").then((module) => ({ default: module.CollectionsPage })),
);
const TagsPage = lazy(() =>
  import("../features/dashboard/pages/TagsPage").then((module) => ({ default: module.TagsPage })),
);
const CategoriesPage = lazy(() =>
  import("../features/dashboard/pages/CategoriesPage").then((module) => ({ default: module.CategoriesPage })),
);
const AdminPage = lazy(() =>
  import("../features/dashboard/pages/AdminPage").then((module) => ({ default: module.AdminPage })),
);

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/dashboard" element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<HomePage />} />
            <Route
              path="notes"
              element={
                <Suspense fallback={<p className="text-sm text-slate-600">Chargement du module Notes…</p>}>
                  <NotesPage />
                </Suspense>
              }
            />
            <Route
              path="collections"
              element={
                <Suspense fallback={<p className="text-sm text-slate-600">Chargement du module Collections…</p>}>
                  <CollectionsPage />
                </Suspense>
              }
            />
            <Route path="documents" element={<DashboardSectionPage title="Mes documents" />} />
            <Route path="products" element={<DashboardSectionPage title="Catalogue produits" />} />
            <Route
              path="categories"
              element={
                <Suspense fallback={<p className="text-sm text-slate-600">Chargement des catégories…</p>}>
                  <CategoriesPage />
                </Suspense>
              }
            />
            <Route
              path="admin"
              element={
                <Suspense fallback={<p className="text-sm text-slate-600">Chargement de l’administration…</p>}>
                  <AdminPage />
                </Suspense>
              }
            />
            <Route
              path="tags"
              element={
                <Suspense fallback={<p className="text-sm text-slate-600">Chargement du module Tags…</p>}>
                  <TagsPage />
                </Suspense>
              }
            />
            <Route path="comments" element={<DashboardSectionPage title="Commentaires" />} />
            <Route path="activity" element={<DashboardSectionPage title="Activité" />} />
            <Route path="settings" element={<DashboardSectionPage title="Paramètres" />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
