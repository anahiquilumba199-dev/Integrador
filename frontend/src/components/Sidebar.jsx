
import { NavLink } from "react-router-dom";
import { X } from "lucide-react";

import { useAuth } from "../context/useAuth";
import { MENU_BY_ROLE } from "../config/permissions";

import "../styles/layout.css";

function Sidebar({ isOpen, onClose }) {
  const { usuario } = useAuth();

  const menuItems = MENU_BY_ROLE[usuario?.rol] || [];

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-brand">
        <NavLink
          to="/dashboard"
          className="sidebar-logo-button"
          onClick={onClose}
          aria-label="Ir al panel principal"
        >
          <img
            src="/IMG/LOGO%20.png"
            alt="EcoRAEE Cloud"
            className="logo-image"
          />

        </NavLink>

        <button
          type="button"
          className="sidebar-close"
          onClick={onClose}
          aria-label="Cerrar menú"
        >
          <X size={22} />
        </button>
      </div>

      <p className="menu-title">MENÚ PRINCIPAL</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/dashboard"}
              onClick={onClose}
              className={({ isActive }) =>
                isActive ? "active" : ""
              }
            >
              <Icon size={19} strokeWidth={1.9} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;
