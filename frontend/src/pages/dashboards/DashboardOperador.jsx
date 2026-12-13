
import { useEffect, useMemo, useState } from "react";

import {
  ClipboardList,
  PackageCheck,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
  Warehouse,
  Clock,
  ArrowRight,
  ArrowUpRight,
  FileCheck,
  Recycle,
  RefreshCw,
  AlertCircle,
  ClipboardCheck,
  FileText,
  Truck
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

// ==========================================
// CLAVES DE ALMACENAMIENTO
// ==========================================

const SOLICITUDES_KEY = "ecoraee_solicitudes_operador";
const RECEPCIONES_KEY = "ecoraee_recepciones_operador";
const INGRESOS_KEY = "ecoraee_ingresos_dispositivos";
const INFORMES_KEY = "ecoraee_informes_tecnicos";

// ==========================================
// FUNCIONES DE LECTURA
// ==========================================

function leerLista(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function leerObjeto(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "{}");
    return datos && typeof datos === "object" && !Array.isArray(datos)
      ? datos
      : {};
  } catch {
    return {};
  }
}

function normalizarEstado(estado) {
  return String(estado || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// ==========================================
// OPERACIONES
// ==========================================

const operaciones = [
  {
    titulo: "Solicitudes recibidas",
    descripcion: "Revisa y valida las solicitudes públicas.",
    icono: ClipboardList,
    color: "wine",
    ruta: "/recepciones"
  },
  {
    titulo: "Ingreso de dispositivos",
    descripcion: "Registra los equipos que llegan al centro.",
    icono: ArrowDownToLine,
    color: "green",
    ruta: "/ingresos"
  },
  {
    titulo: "Salida de dispositivos",
    descripcion: "Registra las salidas autorizadas.",
    icono: ArrowUpFromLine,
    color: "gold",
    ruta: "/salidas"
  },
  {
    titulo: "Transferencias",
    descripcion: "Gestiona movimientos entre centros.",
    icono: ArrowLeftRight,
    color: "blue",
    ruta: "/transferencias"
  },
  {
    titulo: "Control de inventario",
    descripcion: "Consulta los dispositivos registrados.",
    icono: Warehouse,
    color: "green",
    ruta: "/inventario"
  },
  {
    titulo: "Evidencias",
    descripcion: "Consulta los respaldos de las operaciones.",
    icono: FileText,
    color: "wine",
    ruta: "/evidencias"
  }
];

// ==========================================
// DESTINOS DE LOS DISPOSITIVOS
// ==========================================

const destinos = [
  {
    titulo: "Reciclaje",
    descripcion: "Equipos que deben pasar por un proceso de recuperación de materiales.",
    icono: Recycle,
    color: "green"
  },
  {
    titulo: "Reutilización",
    descripcion: "Dispositivos que pueden seguir utilizándose.",
    icono: RefreshCw,
    color: "blue"
  },
  {
    titulo: "Reasignación",
    descripcion: "Equipos que pueden destinarse a otro usuario o área.",
    icono: Truck,
    color: "wine"
  }
];

// ==========================================
// DASHBOARD OPERADOR
// ==========================================

function DashboardOperador() {
  const { usuario } = useAuth();

  const nombre = usuario?.nombre || "Operador";

  // Datos del sistema
  const [solicitudes, setSolicitudes] = useState(() =>
    leerLista(SOLICITUDES_KEY)
  );

  const [recepciones, setRecepciones] = useState(() =>
    leerObjeto(RECEPCIONES_KEY)
  );

  const [ingresos, setIngresos] = useState(() =>
    leerLista(INGRESOS_KEY)
  );

  const [informes, setInformes] = useState(() =>
    leerLista(INFORMES_KEY)
  );

  // ==========================================
  // ACTUALIZAR DATOS
  // ==========================================

  useEffect(() => {
    const actualizarDatos = () => {
      setSolicitudes(leerLista(SOLICITUDES_KEY));
      setRecepciones(leerObjeto(RECEPCIONES_KEY));
      setIngresos(leerLista(INGRESOS_KEY));
      setInformes(leerLista(INFORMES_KEY));
    };

    const eventos = [
      "storage",
      "focus",
      "ecoraee-solicitudes-actualizadas",
      "ecoraee-ingresos-actualizados",
      "ecoraee-informes-actualizados",
      "ecoraee-recepciones-actualizadas"
    ];

    eventos.forEach((evento) => {
      window.addEventListener(evento, actualizarDatos);
    });

    return () => {
      eventos.forEach((evento) => {
        window.removeEventListener(evento, actualizarDatos);
      });
    };
  }, []);

  // ==========================================
  // INDICADORES REALES
  // ==========================================

  const solicitudesPendientes = useMemo(() => {
    return solicitudes.filter((solicitud) => {
      const estado = normalizarEstado(solicitud.estado);

      return [
        "pendiente",
        "pendiente de revision",
        "por revisar",
        "en revision"
      ].includes(estado);
    }).length;
  }, [solicitudes]);

  const dispositivosRecibidos = useMemo(() => {
    return Object.values(recepciones).reduce((total, recepcion) => {
      return total + Math.max(0, Number(recepcion?.cantidad) || 0);
    }, 0);
  }, [recepciones]);

  const fichasPendientes = useMemo(() => {
    return informes.filter((informe) => {
      const estado = normalizarEstado(informe.estado);

      return [
        "pendiente de decision",
        "por decidir",
        "pendiente de revision"
      ].includes(estado);
    }).length;
  }, [informes]);

  const equiposInventario = ingresos.length;

  const indicadores = [
    {
      titulo: "Solicitudes por revisar",
      valor: solicitudesPendientes,
      detalle: "Pendientes de primera revisión",
      icono: ClipboardList,
      color: "wine",
      ruta: "/recepciones"
    },
    {
      titulo: "Dispositivos recibidos",
      valor: dispositivosRecibidos,
      detalle: "Unidades recibidas",
      icono: PackageCheck,
      color: "blue",
      ruta: "/recepciones"
    },
    {
      titulo: "Fichas técnicas",
      valor: fichasPendientes,
      detalle: "Pendientes de decisión",
      icono: FileCheck,
      color: "gold",
      ruta: "/evaluaciones"
    },
    {
      titulo: "Equipos en inventario",
      valor: equiposInventario,
      detalle: "Dispositivos registrados",
      icono: Warehouse,
      color: "green",
      ruta: "/inventario"
    }
  ];

  // ==========================================
  // ACTIVIDADES PENDIENTES REALES
  // ==========================================

  const pendientes = useMemo(() => {
    const solicitudesPorRevisar = solicitudes
      .filter((solicitud) => {
        const estado = normalizarEstado(solicitud.estado);

        return [
          "pendiente",
          "pendiente de revision",
          "por revisar",
          "en revision"
        ].includes(estado);
      })
      .map((solicitud) => ({
        codigo: solicitud.codigo || solicitud.id || "Solicitud",
        titulo: "Solicitud de revisión",
        descripcion: solicitud.solicitante ||
          solicitud.nombreSolicitante ||
          "Solicitud pendiente de validación inicial.",
        estado: "Por revisar",
        tipo: "pendiente",
        icono: ClipboardList,
        ruta: "/recepciones"
      }));

    const fichasPorDecidir = informes
      .filter((informe) => {
        const estado = normalizarEstado(informe.estado);

        return [
          "pendiente de decision",
          "por decidir",
          "pendiente de revision"
        ].includes(estado);
      })
      .map((informe) => ({
        codigo: informe.codigoDispositivo || informe.id || "Ficha técnica",
        titulo: "Ficha técnica recibida",
        descripcion: informe.dispositivo ||
          "Diagnóstico técnico pendiente de decisión.",
        estado: "Por decidir",
        tipo: "decision",
        icono: FileCheck,
        ruta: "/evaluaciones"
      }));

    return [...solicitudesPorRevisar, ...fichasPorDecidir];
  }, [solicitudes, informes]);

  // ==========================================
  // RENDERIZADO
  // ==========================================

  return (
    <div className="operator-dashboard">

      {/* BIENVENIDA */}

      <section className="operator-welcome">

        <div className="operator-welcome-content">

          <span className="operator-eyebrow">
            CENTRO DE CONTROL OPERATIVO
          </span>

          <h1>¡Bienvenido, {nombre}!</h1>

          <p>
            Gestiona las solicitudes, controla los movimientos de dispositivos
            y coordina el destino final de los equipos electrónicos.
          </p>

          <div className="operator-welcome-tags">

            <span>
              <PackageCheck size={14} />
              Gestión operativa
            </span>

            <span>
              <Recycle size={14} />
              Economía circular
            </span>

          </div>

        </div>

        <div className="operator-welcome-decoration">

          <div className="operator-decoration-circle">
            <Warehouse size={43} />
            <Recycle size={21} />
          </div>

          <span>CONTROL Y TRAZABILIDAD</span>

        </div>

      </section>

      {/* INDICADORES */}

      <section className="operator-section">

        <div className="operator-section-heading">

          <div>
            <span className="operator-section-label">
              RESUMEN OPERATIVO
            </span>

            <h2>Estado de la gestión</h2>

            <p>
              Cantidades actualizadas según los registros del sistema.
            </p>
          </div>

        </div>

        <div className="operator-stats-grid">

          {indicadores.map((item) => {
            const Icon = item.icono;

            return (
              <Link
                to={item.ruta}
                className="operator-stat-card"
                key={item.titulo}
              >

                <div className="operator-stat-top">

                  <div className={`operator-stat-icon ${item.color}`}>
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="operator-stat-arrow"
                  />

                </div>

                <span className="operator-stat-title">
                  {item.titulo}
                </span>

                <strong className="operator-stat-value">
                  {item.valor}
                </strong>

                <span className="operator-stat-detail">
                  {item.detalle}
                </span>

              </Link>
            );
          })}

        </div>

      </section>

      {/* OPERACIONES */}

      <section className="operator-section">

        <div className="operator-section-heading">

          <div>
            <span className="operator-section-label">
              MÓDULOS DEL SISTEMA
            </span>

            <h2>Gestión de operaciones</h2>

            <p>
              Accesos directos a las actividades del operador.
            </p>
          </div>

        </div>

        <div className="operator-actions-grid">

          {operaciones.map((item) => {
            const Icon = item.icono;

            return (
              <Link
                to={item.ruta}
                className="operator-action-card"
                key={item.titulo}
              >

                <div className={`operator-action-icon ${item.color}`}>
                  <Icon size={21} />
                </div>

                <div className="operator-action-info">

                  <strong>{item.titulo}</strong>

                  <span>{item.descripcion}</span>

                </div>

                <ArrowRight size={18} />

              </Link>
            );
          })}

        </div>

      </section>

      {/* PENDIENTES Y DESTINOS */}

      <section className="operator-bottom-grid">

        <div className="operator-panel">

          <div className="operator-panel-heading">

            <div>
              <span className="operator-section-label">
                ATENCIÓN OPERATIVA
              </span>

              <h2>Registros pendientes</h2>

              <p>
                Solicitudes y fichas que requieren seguimiento.
              </p>
            </div>

            <Clock size={19} className="operator-heading-icon" />

          </div>

          <div className="operator-pending-list">

            {pendientes.length > 0 ? (
              pendientes.map((item) => {
                const Icon = item.icono;

                return (
                  <div
                    className="operator-pending-item"
                    key={`${item.tipo}-${item.codigo}`}
                  >

                    <div className="operator-pending-icon">
                      <Icon size={18} />
                    </div>

                    <div className="operator-pending-info">

                      <strong>{item.titulo}</strong>

                      <span>
                        {item.codigo} · {item.descripcion}
                      </span>

                    </div>

                    <Link
                      to={item.ruta}
                      className={`operator-status ${item.tipo}`}
                    >
                      {item.estado}
                    </Link>

                  </div>
                );
              })
            ) : (
              <div className="operator-empty-pending">
                <AlertCircle size={24} />

                <strong>No hay registros pendientes</strong>

                <span>
                  No existen solicitudes ni fichas pendientes de atención.
                </span>
              </div>
            )}

          </div>

          <Link to="/recepciones" className="operator-panel-link">
            Revisar solicitudes
            <ArrowRight size={15} />
          </Link>

        </div>

        <div className="operator-panel">

          <div className="operator-panel-heading">

            <div>
              <span className="operator-section-label">
                DECISIÓN FINAL
              </span>

              <h2>Destino de los dispositivos</h2>

              <p>
                Alternativas de disposición según el diagnóstico.
              </p>
            </div>

            <ClipboardCheck
              size={19}
              className="operator-heading-icon"
            />

          </div>

          <div className="operator-destinations">

            {destinos.map((item) => {
              const Icon = item.icono;

              return (
                <div
                  className="operator-destination-item"
                  key={item.titulo}
                >

                  <div className={`operator-destination-icon ${item.color}`}>
                    <Icon size={19} />
                  </div>

                  <div>
                    <strong>{item.titulo}</strong>
                    <span>{item.descripcion}</span>
                  </div>

                </div>
              );
            })}

          </div>

          <Link to="/evaluaciones" className="operator-panel-link">
            Consultar evaluaciones
            <ArrowRight size={15} />
          </Link>

        </div>

      </section>

      {/* RECORDATORIO */}

      <section className="operator-reminder">

        <div className="operator-reminder-icon">
          <AlertCircle size={20} />
        </div>

        <div>
          <strong>
            Recuerda mantener la trazabilidad de cada dispositivo
          </strong>

          <p>
            Registra las recepciones, valida la información y documenta
            las decisiones tomadas sobre el destino de los equipos.
          </p>
        </div>

        <Link to="/historial-movimientos">
          Ver historial
          <ArrowRight size={16} />
        </Link>

      </section>

      <footer className="operator-dashboard-footer">

        <span>Área operativa</span>

        <span>
          Gestión responsable de residuos electrónicos
        </span>

      </footer>

    </div>
  );
}

export default DashboardOperador;
