
import {
  LayoutDashboard,
  Monitor,
  Building2,
  Package,
  ClipboardCheck,
  ClipboardList,
  Users,
  PackageCheck,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
  Paperclip,
  History,
  Truck,
  FlaskConical,
  FileBarChart,
  ShieldCheck
} from "lucide-react";

export const ROLE_LABELS = {
  ADMINISTRADOR: "Administrador",
  TECNICO: "Técnico",
  OPERADOR: "Operador"
};

export const ROLE_HOME = {
  ADMINISTRADOR: "/dashboard",
  TECNICO: "/dashboard",
  OPERADOR: "/dashboard"
};

export const MENU_BY_ROLE = {
  ADMINISTRADOR: [
    { name: "Panel principal", path: "/dashboard", icon: LayoutDashboard },
    { name: "Dispositivos", path: "/dispositivos", icon: Monitor },
    { name: "Centros de acopio", path: "/centros", icon: Building2 },
    { name: "Recolecciones", path: "/recolecciones", icon: Truck },
    { name: "Inventario", path: "/inventario", icon: Package },
    { name: "Evaluaciones", path: "/evaluaciones", icon: ClipboardCheck },
    { name: "Tratamientos", path: "/tratamientos", icon: FlaskConical },
    { name: "Transferencias", path: "/transferencias", icon: ArrowLeftRight },
    { name: "Reportes", path: "/reportes", icon: FileBarChart },
    { name: "Auditoría", path: "/auditoria", icon: ShieldCheck },
    { name: "Usuarios", path: "/usuarios", icon: Users }
  ],

  TECNICO: [
    { name: "Panel principal", path: "/dashboard", icon: LayoutDashboard },
    { name: "Mi bandeja de trabajo", path: "/bandeja-trabajo", icon: ClipboardCheck },
    { name: "Dispositivos", path: "/dispositivos", icon: Monitor },
    { name: "Recolecciones", path: "/recolecciones", icon: Truck },
    { name: "Inventario", path: "/inventario", icon: Package },
    { name: "Tratamientos", path: "/tratamientos", icon: FlaskConical },
    { name: "Mi historial", path: "/mi-historial", icon: History }
  ],

  OPERADOR: [
    { name: "Panel principal", path: "/dashboard", icon: LayoutDashboard },
    { name: "Solicitudes por revisar", path: "/solicitudes-recibidas", icon: ClipboardList },
    { name: "Recepciones", path: "/recepciones", icon: PackageCheck },
    { name: "Dispositivos", path: "/dispositivos", icon: Monitor },
    { name: "Centros de acopio", path: "/centros", icon: Building2 },
    { name: "Inventario", path: "/inventario", icon: Package },
    { name: "Evaluaciones técnicas", path: "/evaluaciones", icon: ClipboardCheck },
    { name: "Ingresos", path: "/ingresos", icon: ArrowDownToLine },
    { name: "Salidas", path: "/salidas", icon: ArrowUpFromLine },
    { name: "Transferencias", path: "/transferencias", icon: ArrowLeftRight },
    { name: "Evidencias", path: "/evidencias", icon: Paperclip },
    { name: "Historial de movimientos", path: "/historial-movimientos", icon: History }
  ]
};

export const ROUTE_PERMISSIONS = {
  "/dashboard": ["ADMINISTRADOR", "TECNICO", "OPERADOR"],
  "/dispositivos": ["ADMINISTRADOR", "TECNICO", "OPERADOR"],
  "/centros": ["ADMINISTRADOR", "OPERADOR"],
  "/inventario": ["ADMINISTRADOR", "TECNICO", "OPERADOR"],
  "/recolecciones": ["ADMINISTRADOR", "TECNICO"],
  "/evaluaciones": ["ADMINISTRADOR", "OPERADOR"],
  "/bandeja-trabajo": ["TECNICO"],
  "/solicitudes-recibidas": ["ADMINISTRADOR", "OPERADOR"],
  "/tratamientos": ["ADMINISTRADOR", "TECNICO"],
  "/recepciones": ["ADMINISTRADOR", "OPERADOR"],
  "/ingresos": ["ADMINISTRADOR", "OPERADOR"],
  "/salidas": ["ADMINISTRADOR", "OPERADOR"],
  "/transferencias": ["ADMINISTRADOR", "OPERADOR"],
  "/evidencias": ["ADMINISTRADOR", "OPERADOR"],
  "/historial-movimientos": ["ADMINISTRADOR", "TECNICO", "OPERADOR"],
  "/reportes": ["ADMINISTRADOR"],
  "/auditoria": ["ADMINISTRADOR"],
  "/usuarios": ["ADMINISTRADOR"],
  "/mi-historial": ["TECNICO"]
};
