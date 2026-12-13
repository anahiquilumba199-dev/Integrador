
import { useEffect, useState } from "react";

import {
  Monitor,
  Users,
  ClipboardList,
  Recycle,
  Truck,
  Package,
  ClipboardCheck,
  ArrowRight,
  ArrowUpRight,
  Building2,
  FileBarChart,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

// ==========================================
// CLAVES DE ALMACENAMIENTO
// ==========================================

const SOLICITUDES_KEY = "ecoraee_solicitudes_operador";
const INGRESOS_KEY = "ecoraee_ingresos_dispositivos";

// ==========================================
// LECTURA SEGURA DE DATOS
// ==========================================

function leerLista(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

// ==========================================
// CONTAR USUARIOS ACTIVOS
// ==========================================

function contarUsuariosActivos() {
  try {
    const claves = Object.keys(localStorage).filter(
      (clave) => clave.toLowerCase().includes("usuario")
    );

    const usuarios = claves.flatMap((clave) => {
      try {
        const datos = JSON.parse(localStorage.getItem(clave) || "null");

        return Array.isArray(datos) ? datos : [];
      } catch {
        return [];
      }
    });

    const usuariosUnicos = [
      ...new Map(
        usuarios
          .filter((usuario) => usuario && usuario.email)
          .map((usuario) => [
            usuario.email.toLowerCase(),
            usuario
          ])
      ).values()
    ];

    return usuariosUnicos.filter(
      (usuario) =>
        usuario.activo === true ||
        usuario.estado?.toLowerCase() === "activo"
    ).length;

  } catch {
    return 0;
  }
}

// ==========================================
// PROCESOS PRINCIPALES
// ==========================================

const procesos = [
  {
    titulo: "Solicitudes recibidas",
    descripcion: "Revisar las solicitudes enviadas por los ciudadanos.",
    icono: ClipboardList,
    ruta: "/recepciones",
    color: "wine"
  },
  {
    titulo: "Gestión de dispositivos",
    descripcion: "Consultar y supervisar los equipos registrados.",
    icono: Monitor,
    ruta: "/dispositivos",
    color: "blue"
  },
  {
    titulo: "Centros de acopio",
    descripcion: "Administrar los centros y sus operaciones.",
    icono: Building2,
    ruta: "/centros",
    color: "green"
  },
  {
    titulo: "Evaluaciones técnicas",
    descripcion: "Supervisar los diagnósticos de los técnicos.",
    icono: ClipboardCheck,
    ruta: "/evaluaciones",
    color: "gold"
  },
  {
    titulo: "Reportes del sistema",
    descripcion: "Consultar información y resultados generales.",
    icono: FileBarChart,
    ruta: "/reportes",
    color: "blue"
  },
  {
    titulo: "Auditoría",
    descripcion: "Consultar el registro de las actividades realizadas.",
    icono: ShieldCheck,
    ruta: "/auditoria",
    color: "wine"
  }
];

// ==========================================
// ACTIVIDAD RECIENTE
// ==========================================

const actividades = [
  {
    titulo: "Nuevo dispositivo registrado",
    descripcion: "Se incorporó un equipo al sistema.",
    fecha: "Actividad demostrativa",
    icono: Monitor,
    estado: "Registrado",
    color: "green"
  },
  {
    titulo: "Solicitud pendiente de revisión",
    descripcion: "Existe una solicitud que requiere atención.",
    fecha: "Actividad demostrativa",
    icono: ClipboardList,
    estado: "Pendiente",
    color: "gold"
  },
  {
    titulo: "Evaluación técnica",
    descripcion: "Un técnico tiene una evaluación por completar.",
    fecha: "Actividad demostrativa",
    icono: ClipboardCheck,
    estado: "En proceso",
    color: "blue"
  }
];

// ==========================================
// DASHBOARD ADMINISTRADOR
// ==========================================

function DashboardAdministrador() {
  const { usuario } = useAuth();

  const nombre = usuario?.nombre || "Administrador";

  // Datos del sistema
  const [ingresos, setIngresos] = useState(() =>
    leerLista(INGRESOS_KEY)
  );

  const [solicitudes, setSolicitudes] = useState(() =>
    leerLista(SOLICITUDES_KEY)
  );

  const [usuariosActivos, setUsuariosActivos] = useState(
    contarUsuariosActivos
  );

  // ==========================================
  // ACTUALIZAR INDICADORES
  // ==========================================

  useEffect(() => {
    const actualizarIndicadores = () => {
      setIngresos(leerLista(INGRESOS_KEY));
      setSolicitudes(leerLista(SOLICITUDES_KEY));
      setUsuariosActivos(contarUsuariosActivos());
    };

    window.addEventListener("storage", actualizarIndicadores);
    window.addEventListener("focus", actualizarIndicadores);

    window.addEventListener(
      "ecoraee-ingresos-actualizados",
      actualizarIndicadores
    );

    window.addEventListener(
      "ecoraee-solicitudes-actualizadas",
      actualizarIndicadores
    );

    return () => {
      window.removeEventListener("storage", actualizarIndicadores);
      window.removeEventListener("focus", actualizarIndicadores);

      window.removeEventListener(
        "ecoraee-ingresos-actualizados",
        actualizarIndicadores
      );

      window.removeEventListener(
        "ecoraee-solicitudes-actualizadas",
        actualizarIndicadores
      );
    };
  }, []);

  // ==========================================
  // CALCULAR SOLICITUDES PENDIENTES
  // ==========================================

  const solicitudesPendientes = solicitudes.filter((solicitud) => {
    const estado = (solicitud.estado || "")
      .toLowerCase()
      .trim();

    return [
      "pendiente",
      "pendiente de revisión",
      "en revisión",
      "en_revision"
    ].includes(estado);
  }).length;

  // ==========================================
  // INDICADORES DINÁMICOS
  // ==========================================

  const indicadores = [
    {
      titulo: "Dispositivos registrados",
      valor: ingresos.length,
      detalle: "Total de equipos registrados",
      icono: Monitor,
      color: "wine",
      ruta: "/dispositivos"
    },
    {
      titulo: "Solicitudes pendientes",
      valor: solicitudesPendientes,
      detalle: "Requieren revisión",
      icono: ClipboardList,
      color: "gold",
      ruta: "/solicitudes-recibidas"
    },
    {
      titulo: "Usuarios activos",
      valor: usuariosActivos,
      detalle: "Personal del sistema",
      icono: Users,
      color: "blue",
      ruta: "/usuarios"
    },
    {
      titulo: "Equipos en inventario",
      valor: ingresos.length,
      detalle: "Equipos registrados en el sistema",
      icono: Package,
      color: "green",
      ruta: "/inventario"
    }
  ];

  // ==========================================
  // RENDERIZADO
  // ==========================================

  return (
    <section className="dashboard admin-dashboard">

      {/* BIENVENIDA */}

      <div className="admin-welcome">

        <div className="admin-welcome-content">

          <span className="admin-eyebrow">
            CENTRO DE SUPERVISIÓN
          </span>

          <h1>
            ¡Bienvenido, {nombre}!
          </h1>

          <p>
            Desde este espacio puedes supervisar y administrar
            los procesos de EcoRAEE Cloud.
          </p>

          <div className="admin-welcome-tags">

            <span>
              <ShieldCheck size={15} />
              Administrador
            </span>


          </div>

        </div>

        <div className="admin-welcome-decoration">

          <div className="admin-decoration-circle">
            <Recycle size={76} />
          </div>

        </div>

      </div>

      {/* INDICADORES */}

      <div className="admin-section-heading">

        <div>
          <span className="admin-section-label">
            RESUMEN GENERAL
          </span>

          <h2>Indicadores del sistema</h2>

          <p>
            Consulta las cantidades registradas en EcoRAEE Cloud.
          </p>
        </div>

      </div>

      <div className="admin-stats-grid">

        {indicadores.map((item) => {
          const Icon = item.icono;

          return (
            <article
              className="admin-stat-card"
              key={item.titulo}
            >

              <div className="admin-stat-top">

                <div className={`admin-stat-icon ${item.color}`}>
                  <Icon size={23} />
                </div>

                <Link
                  to={item.ruta}
                  className="admin-stat-link"
                  aria-label={`Ver ${item.titulo}`}
                >
                  <ArrowUpRight size={18} />
                </Link>

              </div>

              <p>{item.titulo}</p>

              <h3>{item.valor}</h3>

              <span>{item.detalle}</span>

            </article>
          );
        })}

      </div>

      {/* PROCESOS PRINCIPALES */}

      <div className="admin-section-heading">

        <div>
          <span className="admin-section-label">
            ADMINISTRACIÓN
          </span>

          <h2>Gestión de la plataforma</h2>

          <p>
            Accede directamente a los principales módulos.
          </p>
        </div>

      </div>

      <div className="admin-process-grid">

        {procesos.map((item) => {
          const Icon = item.icono;

          return (
            <Link
              to={item.ruta}
              className="admin-process-card"
              key={item.titulo}
            >

              <div className={`admin-process-icon ${item.color}`}>
                <Icon size={23} />
              </div>

              <div className="admin-process-info">

                <h3>{item.titulo}</h3>

                <p>{item.descripcion}</p>

              </div>

              <div className="admin-process-arrow">
                <ArrowRight size={19} />
              </div>

            </Link>
          );
        })}

      </div>

      {/* ACTIVIDAD Y ESTADO */}

      <div className="admin-bottom-grid">

        <article className="admin-panel">

          <div className="admin-panel-heading">

            <div>
              <span className="admin-section-label">
                SEGUIMIENTO
              </span>

              <h2>Actividad reciente</h2>
            </div>

            <Clock size={21} />

          </div>

          <div className="admin-activity-list">

            {actividades.map((actividad, index) => {
              const Icon = actividad.icono;

              return (
                <div
                  className="admin-activity-item"
                  key={index}
                >

                  <div className={`admin-activity-icon ${actividad.color}`}>
                    <Icon size={19} />
                  </div>

                  <div className="admin-activity-content">

                    <strong>{actividad.titulo}</strong>

                    <p>{actividad.descripcion}</p>

                    <span>{actividad.fecha}</span>

                  </div>

                  <span className={`admin-activity-status ${actividad.color}`}>
                    {actividad.estado}
                  </span>

                </div>
              );
            })}

          </div>

          <Link
            to="/historial-movimientos"
            className="admin-view-all"
          >
            Consultar historial
            <ArrowRight size={16} />
          </Link>

        </article>

        <article className="admin-panel admin-control-panel">

          <div className="admin-panel-heading">

            <div>
              <span className="admin-section-label">
                CONTROL
              </span>

              <h2>Supervisión general</h2>
            </div>

            <ShieldCheck size={22} />

          </div>

          <div className="admin-control-item">

            <div className="admin-control-icon green">
              <CheckCircle2 size={20} />
            </div>

            <div>
              <strong>Gestión de usuarios</strong>
              <p>Administración de cuentas y roles.</p>
            </div>

            <Link
              to="/usuarios"
              aria-label="Gestionar usuarios"
            >
              <ArrowUpRight size={18} />
            </Link>

          </div>

          <div className="admin-control-item">

            <div className="admin-control-icon gold">
              <AlertCircle size={20} />
            </div>

            <div>
              <strong>Procesos pendientes</strong>
              <p>Solicitudes que requieren seguimiento.</p>
            </div>

            <Link
              to="/recepciones"
              aria-label="Revisar solicitudes"
            >
              <ArrowUpRight size={18} />
            </Link>

          </div>

          <div className="admin-control-item">

            <div className="admin-control-icon blue">
              <Truck size={20} />
            </div>

            <div>
              <strong>Control de recolecciones</strong>
              <p>Seguimiento de equipos recolectados.</p>
            </div>

            <Link
              to="/recolecciones"
              aria-label="Ver recolecciones"
            >
              <ArrowUpRight size={18} />
            </Link>

          </div>

          <div className="admin-control-note">

            <Recycle size={19} />

            <p>
              La supervisión y trazabilidad permiten mejorar
              la gestión responsable de los residuos electrónicos.
            </p>

          </div>

        </article>

      </div>

      {/* PIE DEL DASHBOARD */}

      <footer className="admin-dashboard-footer">
        <span>
          Ciencia y control para el renacer tecnológico.
        </span>
      </footer>

    </section>
  );
}

export default DashboardAdministrador;
