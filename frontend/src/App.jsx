import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Demandes from "./pages/Demandes";
import Validation from "./pages/Validation";
import Audit from "./pages/Audit";
import Admin from "./pages/Admin";
import Analytics from "./pages/Analytics";

import MainLayout from "./layout/MainLayout";

/* =========================
   PROTECTION ROUTES
========================= */
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/" replace />;
};

function App() {
  return (
    <BrowserRouter>

      <Routes>

        {/* LOGIN */}
        <Route path="/" element={<Login />} />

        {/* DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <MainLayout>
                <Dashboard />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* DEMANDES */}
        <Route
          path="/demandes"
          element={
            <PrivateRoute>
              <MainLayout>
                <Demandes />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* VALIDATION */}
        <Route
          path="/validation"
          element={
            <PrivateRoute>
              <MainLayout>
                <Validation />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* AUDIT */}
        <Route
          path="/audit"
          element={
            <PrivateRoute>
              <MainLayout>
                <Audit />
              </MainLayout>
            </PrivateRoute>
          }
        />

        {/* ADMIN */}
        <Route 
          path="/admin" 
          element={
            <PrivateRoute>
              <MainLayout>
                <Admin />
              </MainLayout>
            </PrivateRoute>
          } 
        />

        {/* ANALYTICS */}
        <Route 
          path="/analytics" 
          element={
            <PrivateRoute>
              <MainLayout>
                <Analytics />
              </MainLayout>
            </PrivateRoute>
          } 
        />

        {/* DEFAULT */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />

      </Routes>

    </BrowserRouter>
  );
}

export default App;