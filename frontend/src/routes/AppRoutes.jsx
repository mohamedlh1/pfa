import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "../components/layout/AdminLayout";
import ProtectedRoute from "./ProtectedRoute";
import LoginPage from "../pages/Login/LoginPage";
import DashboardPage from "../pages/Dashboard/DashboardPage";
import ProduitsList from "../pages/Produits/ProduitsList";
import ProduitAdd from "../pages/Produits/ProduitAdd";
import ProduitEdit from "../pages/Produits/ProduitEdit";
import ProduitDetail from "../pages/Produits/ProduitDetail";
import CategoriesList from "../pages/Categories/CategoriesList";
import FournisseursList from "../pages/Fournisseurs/FournisseursList";
import FournisseurDetail from "../pages/Fournisseurs/FournisseurDetail";
import FournisseurAdd from "../pages/Fournisseurs/FournisseurAdd";
import FournisseurEdit from "../pages/Fournisseurs/FournisseurEdit";
import ReceptionListPage from "../pages/receptions/ReceptionListPage";
import ReceptionAdd from "../pages/receptions/ReceptionAdd";
import ReceptionDetailPage from "../pages/receptions/ReceptionDetailPage";
import ReceptionEdit from "../pages/receptions/ReceptionEdit";
import VenteListPage from "../pages/ventes/VenteListPage";
import VenteAdd from "../pages/ventes/VenteAdd";
import VenteDetailPage from "../pages/ventes/VenteDetailPage";
import VenteEdit from "../pages/ventes/VenteEdit";
import ClientsList from "../pages/Clients/ClientsList";
import ClientDetail from "../pages/Clients/ClientDetail";
import ClientAdd from "../pages/Clients/ClientAdd";
import ClientEdit from "../pages/Clients/ClientEdit";
import UsersPage from "../pages/Utilisateurs/UsersPage";
import UnauthorizedPage from "../pages/Unauthorized/UnauthorizedPage";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="produits" element={<ProduitsList />} />
        <Route path="produits/ajouter" element={<ProduitAdd />} />
        <Route path="produits/:id" element={<ProduitDetail />} />
        <Route path="produits/:id/modifier" element={<ProduitEdit />} />
        <Route path="categories" element={<CategoriesList />} />
        <Route path="fournisseurs" element={<FournisseursList />} />
        <Route path="fournisseurs/ajouter" element={<FournisseurAdd />} />
        <Route path="fournisseurs/:id" element={<FournisseurDetail />} />
        <Route path="fournisseurs/:id/modifier" element={<FournisseurEdit />} />
        <Route path="receptions" element={<ReceptionListPage />} />
        <Route path="receptions/ajouter" element={<ReceptionAdd />} />
        <Route path="receptions/:id" element={<ReceptionDetailPage />} />
        <Route path="receptions/:id/modifier" element={<ReceptionEdit />} />
        <Route path="ventes" element={<VenteListPage />} />
        <Route path="ventes/ajouter" element={<VenteAdd />} />
        <Route path="ventes/:id" element={<VenteDetailPage />} />
        <Route path="ventes/:id/modifier" element={<VenteEdit />} />
        <Route path="clients" element={<ClientsList />} />
        <Route path="clients/ajouter" element={<ClientAdd />} />
        <Route path="clients/:id" element={<ClientDetail />} />
        <Route path="clients/:id/modifier" element={<ClientEdit />} />

        <Route
          path="utilisateurs"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
        <Route path="acces-refuse" element={<UnauthorizedPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
