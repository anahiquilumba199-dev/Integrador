
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./context/useAuth";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Salidas from "./pages/operaciones/Salidas";
import Transferencias from "./pages/operaciones/Transferencias";

// Paginas publicas
import Login from "./pages/acceso/Login";
import Inicio from "./pages/acceso/Inicio";
import SolicitudRevision from "./pages/solicitudes/SolicitudRevision";
import Recepciones from "./pages/operaciones/Recepciones";
import MiHistorial from "./pages/tecnico/MiHistorial";

// Paneles
import DashboardAdministrador from "./pages/dashboards/DashboardAdministrador";
import DashboardTecnico from "./pages/dashboards/DashboardTecnico";
import DashboardOperador from "./pages/dashboards/DashboardOperador";

// Modulos generales
import Dispositivos from "./pages/modulos/Dispositivos";
import CentrosAcopio from "./pages/modulos/CentrosAcopio";
import Inventario from "./pages/modulos/Inventario";
import Recolecciones from "./pages/modulos/Recolecciones";
import Evaluaciones from "./pages/modulos/Evaluaciones";
import Tratamientos from "./pages/modulos/Tratamientos";

// Operaciones
import BandejaTrabajo from "./pages/operaciones/BandejaTrabajo";
import OperacionesOperador from "./pages/operaciones/OperacionesOperador";
import Ingresos from "./pages/operaciones/Ingresos";

// Solicitudes
import SolicitudesRecibidas from "./pages/solicitudes/SolicitudesRecibidas";

// Administracion
import Auditoria from "./pages/administracion/Auditoria";
import Reportes from "./pages/administracion/Reportes";
import Usuarios from "./pages/administracion/Usuarios";
import HistorialMovimientos from "./pages/administracion/HistorialMovimientos";

import { ROLE_HOME } from "./config/permissions";


// Inicio segun el rol
function InicioPorRol() {
  const { usuario, autenticado } = useAuth();

  if (!autenticado) {
    return <Inicio />;
  }

  return (
    <Navigate
      to={ROLE_HOME[usuario?.rol] || "/login"}
      replace
    />
  );
}

// Panel segun el rol
function PanelPorRol() {
  const { usuario } = useAuth();

  switch (usuario?.rol) {
    case "ADMINISTRADOR":
      return <DashboardAdministrador />;

    case "TECNICO":
      return <DashboardTecnico />;

    case "OPERADOR":
      return <DashboardOperador />;

    default:
      return <Navigate to="/login" replace />;
  }
}

// Rutas de la aplicacion
function RutasAplicacion() {
  return (
    <Routes>

      {/* Rutas publicas */}
      <Route path="/" element={<InicioPorRol />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/solicitar-revision"
        element={<SolicitudRevision />}
      />

      {/* Todas las rutas privadas consultan ROUTE_PERMISSIONS */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* Paneles */}
        <Route path="/dashboard" element={<PanelPorRol />} />

        {/* Modulos generales */}
        <Route path="/dispositivos" element={<Dispositivos />} />
        <Route path="/inventario" element={<Inventario />} />
        <Route
          path="/historial-movimientos"
          element={<HistorialMovimientos />}
        />

        {/* Centros y operaciones */}
        <Route path="/centros" element={<CentrosAcopio />} />
        <Route path="/recepciones" element={<Recepciones />} />
        <Route path="/ingresos" element={<Ingresos />} />
        <Route path="/salidas" element={<Salidas />} />
        <Route path="/transferencias" element={<Transferencias />} />
        <Route path="/evidencias" element={<OperacionesOperador />} />

        {/* Procesos tecnicos */}
        <Route path="/recolecciones" element={<Recolecciones />} />
        <Route path="/evaluaciones" element={<Evaluaciones />} />
        <Route path="/tratamientos" element={<Tratamientos />} />

        {/* Bandeja del tecnico */}
        <Route path="/bandeja-trabajo" element={<BandejaTrabajo />} />
        <Route
          path="/solicitudes-recibidas"
          element={<SolicitudesRecibidas />}
        />
        <Route path="/mi-historial" element={<MiHistorial />} />

        {/* Administracion */}
        <Route path="/reportes" element={<Reportes />} />
        <Route path="/auditoria" element={<Auditoria />} />
        <Route path="/usuarios" element={<Usuarios />} />
      </Route>

      {/* Rutas inexistentes */}
      <Route path="*" element={<InicioPorRol />} />

    </Routes>
  );
}

// Componente principal
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RutasAplicacion />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;

