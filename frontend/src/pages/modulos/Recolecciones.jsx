
import { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Search,
  Eye,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  MapPin,
  CalendarDays,
  User,
  Phone,
  Mail,
  Package,
  FileText,
  X
} from "lucide-react";

import "../../styles/pages/Recolecciones.css";

const STORAGE_KEY = "ecoraee_solicitudes_operador";

function cargarSolicitudes() {
  try {
    const guardadas = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(guardadas) ? guardadas : [];
  } catch {
    return [];
  }
}

function Recolecciones() {
  const [solicitudes, setSolicitudes] = useState(cargarSolicitudes);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [seleccionadaId, setSeleccionadaId] = useState(null);

  useEffect(() => {
    const actualizarSolicitudes = () => {
      setSolicitudes(cargarSolicitudes());
    };

    window.addEventListener(
      "ecoraee-solicitudes-actualizadas",
      actualizarSolicitudes
    );

    window.addEventListener("storage", actualizarSolicitudes);
    window.addEventListener("focus", actualizarSolicitudes);

    return () => {
      window.removeEventListener(
        "ecoraee-solicitudes-actualizadas",
        actualizarSolicitudes
      );

      window.removeEventListener("storage", actualizarSolicitudes);
      window.removeEventListener("focus", actualizarSolicitudes);
    };
  }, []);

  const seleccionada = useMemo(
    () => solicitudes.find((s) => s.id === seleccionadaId) || null,
    [solicitudes, seleccionadaId]
  );

  const estadisticas = useMemo(() => ({
    total: solicitudes.length,
    pendientes: solicitudes.filter(
      (s) => s.estado === "Pendiente"
    ).length,
    revision: solicitudes.filter(
      (s) => s.estado === "En revisión"
    ).length,
    aprobadas: solicitudes.filter(
      (s) => s.estado === "Aprobada"
    ).length,
    rechazadas: solicitudes.filter(
      (s) => s.estado === "Rechazada"
    ).length
  }), [solicitudes]);

  const solicitudesFiltradas = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    return solicitudes.filter((solicitud) => {
      const coincideBusqueda = [
        solicitud.id,
        solicitud.solicitante,
        solicitud.ubicacion,
        solicitud.correo
      ].some((dato) =>
        String(dato || "").toLowerCase().includes(texto)
      );

      const coincideEstado =
        filtroEstado === "Todos" ||
        solicitud.estado === filtroEstado;

      return coincideBusqueda && coincideEstado;
    });
  }, [solicitudes, busqueda, filtroEstado]);

  const obtenerClaseEstado = (estado = "") => {
    return estado
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  return (
    <section className="dashboard collections-page">

      <div className="page-heading collections-heading">
        <div>
          <h1>Recolecciones</h1>
          <p>
            Seguimiento y control de las solicitudes de recolección
            de residuos electrónicos.
          </p>
        </div>

        <div className="collections-heading-icon">
          <ClipboardList size={29} />
        </div>
      </div>

      <div className="collections-stats">

        <div className="collections-stat-card">
          <div className="collections-stat-icon blue">
            <ClipboardList size={22} />
          </div>
          <div>
            <span>Total de solicitudes</span>
            <strong>{estadisticas.total}</strong>
          </div>
        </div>

        <div className="collections-stat-card">
          <div className="collections-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Pendientes</span>
            <strong>{estadisticas.pendientes}</strong>
          </div>
        </div>

        <div className="collections-stat-card">
          <div className="collections-stat-icon purple">
            <AlertCircle size={22} />
          </div>
          <div>
            <span>En revisión</span>
            <strong>{estadisticas.revision}</strong>
          </div>
        </div>

        <div className="collections-stat-card">
          <div className="collections-stat-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span>Aprobadas</span>
            <strong>{estadisticas.aprobadas}</strong>
          </div>
        </div>

        <div className="collections-stat-card">
          <div className="collections-stat-icon red">
            <XCircle size={22} />
          </div>
          <div>
            <span>Rechazadas</span>
            <strong>{estadisticas.rechazadas}</strong>
          </div>
        </div>

      </div>

      <div className="content-card collections-content">

        <div className="collections-toolbar">
          <div>
            <h3>Registro de recolecciones</h3>
            <p>
              Solicitudes recibidas y gestionadas por el operador.
            </p>
          </div>

          <div className="collections-filters">

            <div className="collections-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Buscar código o solicitante..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
            >
              <option value="Todos">Todos los estados</option>
              <option value="Pendiente">Pendientes</option>
              <option value="En revisión">En revisión</option>
              <option value="Aprobada">Aprobadas</option>
              <option value="Rechazada">Rechazadas</option>
            </select>

          </div>
        </div>

        <div className="collections-table-wrapper">
          <table className="collections-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Solicitante</th>
                <th>Ubicación</th>
                <th>Fecha</th>
                <th>Cantidad</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {solicitudesFiltradas.map((solicitud) => (
                <tr key={solicitud.id}>

                  <td>
                    <strong className="collections-code">
                      {solicitud.id}
                    </strong>
                  </td>

                  <td>{solicitud.solicitante || "Sin solicitante"}</td>

                  <td>{solicitud.ubicacion || "No especificada"}</td>

                  <td>{solicitud.fecha || "Sin fecha"}</td>

                  <td>
                    {solicitud.cantidad ?? 0} equipos
                  </td>

                  <td>
                    <span
                      className={`collections-status ${obtenerClaseEstado(
                        solicitud.estado
                      )}`}
                    >
                      {solicitud.estado || "Sin estado"}
                    </span>
                  </td>

                  <td>
                    <button
                      className="collections-view-button"
                      onClick={() => setSeleccionadaId(solicitud.id)}
                    >
                      <Eye size={16} />
                      Ver detalle
                    </button>
                  </td>

                </tr>
              ))}

              {solicitudesFiltradas.length === 0 && (
                <tr>
                  <td colSpan="7">
                    <div className="collections-empty">
                      <Package size={35} />
                      <strong>No hay solicitudes para mostrar</strong>
                      <span>
                        Cuando existan solicitudes, aparecerán en este listado.
                      </span>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

      </div>

      {seleccionada && (
        <div
          className="collections-modal-overlay"
          onClick={() => setSeleccionadaId(null)}
        >
          <div
            className="collections-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="collections-modal-header">
              <div>
                <span>Detalle de recolección</span>
                <h2>{seleccionada.id}</h2>
              </div>

              <button
                onClick={() => setSeleccionadaId(null)}
                className="collections-close-button"
              >
                <X size={21} />
              </button>
            </div>

            <div className="collections-modal-body">

              <div className="collections-detail-status">
                <span>Estado de la solicitud</span>

                <span
                  className={`collections-status ${obtenerClaseEstado(
                    seleccionada.estado
                  )}`}
                >
                  {seleccionada.estado}
                </span>
              </div>

              <div className="collections-detail-grid">

                <div className="collections-detail-item">
                  <User size={19} />
                  <div>
                    <span>Solicitante</span>
                    <strong>
                      {seleccionada.solicitante || "No especificado"}
                    </strong>
                  </div>
                </div>

                <div className="collections-detail-item">
                  <Phone size={19} />
                  <div>
                    <span>Contacto</span>
                    <strong>
                      {seleccionada.contacto || "No especificado"}
                    </strong>
                  </div>
                </div>

                <div className="collections-detail-item">
                  <Mail size={19} />
                  <div>
                    <span>Correo electrónico</span>
                    <strong>
                      {seleccionada.correo || "No especificado"}
                    </strong>
                  </div>
                </div>

                <div className="collections-detail-item">
                  <MapPin size={19} />
                  <div>
                    <span>Ubicación</span>
                    <strong>
                      {seleccionada.ubicacion || "No especificada"}
                    </strong>
                  </div>
                </div>

                <div className="collections-detail-item">
                  <CalendarDays size={19} />
                  <div>
                    <span>Fecha de solicitud</span>
                    <strong>
                      {seleccionada.fecha || "Sin fecha"}
                    </strong>
                  </div>
                </div>

                <div className="collections-detail-item">
                  <Package size={19} />
                  <div>
                    <span>Cantidad</span>
                    <strong>
                      {seleccionada.cantidad ?? 0} equipos
                    </strong>
                  </div>
                </div>

              </div>

              <div className="collections-detail-section">
                <h4>Información del equipo</h4>

                <p>
                  <strong>Categoría:</strong>{" "}
                  {seleccionada.categoria || "No especificada"}
                </p>

                <p>
                  <strong>Descripción:</strong>{" "}
                  {seleccionada.descripcion || "Sin descripción"}
                </p>

                <p>
                  <strong>Problema reportado:</strong>{" "}
                  {seleccionada.problema || "Sin información"}
                </p>
              </div>

              <div className="collections-detail-section">
                <h4>
                  <FileText size={17} />
                  Observaciones del operador
                </h4>

                <p>
                  {seleccionada.observacion || "Sin observaciones registradas."}
                </p>
              </div>

              <div className="collections-detail-section">
                <h4>Fotografías del dispositivo</h4>

                {seleccionada.evidencias?.length > 0 ? (
                  <div className="collections-evidence-grid">
                    {seleccionada.evidencias.map((imagen, index) => {
                      const url =
                        typeof imagen === "string"
                          ? imagen
                          : imagen.vistaPrevia || imagen.url;

                      return url ? (
                        <a
                          key={imagen.id || index}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={url}
                            alt={`Evidencia ${index + 1}`}
                          />
                        </a>
                      ) : null;
                    })}
                  </div>
                ) : (
                  <p>No se adjuntaron fotografías.</p>
                )}
              </div>

            </div>

            <div className="collections-modal-footer">
              <button
                className="collections-close-action"
                onClick={() => setSeleccionadaId(null)}
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}

export default Recolecciones;
