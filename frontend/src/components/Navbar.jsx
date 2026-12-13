
import { useLocation } from "react-router-dom";
import {
  LogOut,
  UserCircle,
  Menu
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import { ROLE_LABELS } from "../config/permissions";

const PAGE_TITLES = {
  "/dashboard": "Panel principal",
  "/dispositivos": "Dispositivos",
  "/centros": "Centros de acopio",
  "/recolecciones": "Recolecciones",
  "/inventario": "Inventario",
  "/evaluaciones": "Evaluaciones",
  "/tratamientos": "Tratamientos",
  "/bandeja-trabajo": "Mi bandeja de trabajo",
  "/solicitudes-recibidas": "Solicitudes recibidas",
  "/recepciones": "Recepciones",
  "/ingresos": "Ingresos",
  "/salidas": "Salidas",
  "/transferencias": "Transferencias",
  "/evidencias": "Evidencias",
  "/historial-movimientos": "Historial de movimientos",
  "/reportes": "Reportes",
  "/auditoria": "Auditoría",
  "/usuarios": "Usuarios"
};

function Navbar({ onMenuClick }) {
  const { usuario, logout } = useAuth();
  const location = useLocation();

  const nombre =
    usuario?.nombre ||
    usuario?.email ||
    "Usuario";

  const rol = ROLE_LABELS[usuario?.rol] || "Usuario";

  const titulo =
    PAGE_TITLES[location.pathname] || "EcoRAEE Cloud";

  return (
    <header className="navbar">
      <div className="navbar-heading">
        <button
          type="button"
          className="menu-toggle"
          onClick={onMenuClick}
          aria-label="Abrir menú"
        >
          <Menu size={23} />
        </button>

        <div className="navbar-page-title">
          <h1>{titulo}</h1>
        </div>
      </div>

      <div className="navbar-user">
        <div className="navbar-avatar">
          <UserCircle size={25} />
        </div>

        <div className="navbar-user-info">
          <strong>{nombre}</strong>
          <span>{rol}</span>
        </div>

        <button
          type="button"
          className="logout-button"
          onClick={logout}
        >
          <LogOut size={17} />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
