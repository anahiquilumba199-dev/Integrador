
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const cerrarMenu = () => setSidebarOpen(false);

  return (
    <div className="app-container">
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Cerrar menú"
          onClick={cerrarMenu}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={cerrarMenu}
      />

      <main className="main-content">
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default Layout;
