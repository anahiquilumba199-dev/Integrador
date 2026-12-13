
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import {
  ROLE_HOME,
  ROUTE_PERMISSIONS
} from "../config/permissions";

function ProtectedRoute({ children, allowedRoles }) {
  const { usuario, autenticado } = useAuth();
  const location = useLocation();

  if (!autenticado) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  const rolesPermitidos =
    allowedRoles ?? ROUTE_PERMISSIONS[location.pathname];

  if (
    !rolesPermitidos ||
    !rolesPermitidos.includes(usuario?.rol)
  ) {
    return (
      <Navigate
        to={ROLE_HOME[usuario?.rol] || "/login"}
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;
