import "../../styles/pages/SolicitudesRecibidas.css";
import { useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  Search,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  CalendarDays,
  User,
  Phone,
  FileText,
  X,
  AlertCircle
} from "lucide-react";

const STORAGE_KEY = "ecoraee_solicitudes_operador";

function SolicitudesRecibidas() {
  const [solicitudes, setSolicitudes] = useState(() => {
  try {
    const guardadas = localStorage.getItem(STORAGE_KEY);
    const resultado = guardadas ? JSON.parse(guardadas) : [];

    return Array.isArray(resultado) ? resultado : [];
  } catch {
    return [];
  }
});

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [seleccionada, setSeleccionada] = useState(null);
  const [observacion, setObservacion] = useState("");

  useEffect(() => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(solicitudes));

  window.dispatchEvent(
    new Event("ecoraee-solicitudes-actualizadas")
  );
}, [solicitudes]);

  const estadisticas = {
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
  };

  const solicitudesFiltradas = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    return solicitudes.filter((solicitud) => {
      const coincideBusqueda =
        solicitud.id.toLowerCase().includes(texto) ||
        solicitud.solicitante.toLowerCase().includes(texto) ||
        solicitud.ubicacion.toLowerCase().includes(texto) ||
        solicitud.correo.toLowerCase().includes(texto);

      const coincideEstado =
        filtroEstado === "Todos" ||
        solicitud.estado === filtroEstado;

      return coincideBusqueda && coincideEstado;
    });
  }, [solicitudes, busqueda, filtroEstado]);

  const abrirSolicitud = (solicitud) => {
    setSeleccionada(solicitud);
    setObservacion(solicitud.observacion || "");
  };

  const cerrarSolicitud = () => {
    setSeleccionada(null);
    setObservacion("");
  };

  const iniciarRevision = () => {
    if (!seleccionada) return;

    const actualizada = solicitudes.map((solicitud) =>
      solicitud.id === seleccionada.id
        ? { ...solicitud, estado: "En revisión" }
        : solicitud
    );

    setSolicitudes(actualizada);

    setSeleccionada({
      ...seleccionada,
      estado: "En revisión"
    });
  };

  const actualizarEstado = (nuevoEstado) => {
    if (!seleccionada) return;

    if (
      nuevoEstado === "Rechazada" &&
      !observacion.trim()
    ) {
      window.alert(
        "Debes escribir la justificación del rechazo."
      );
      return;
    }

    const actualizada = solicitudes.map((solicitud) =>
      solicitud.id === seleccionada.id
        ? {
            ...solicitud,
            estado: nuevoEstado,
            observacion: observacion.trim()
          }
        : solicitud
    );

    setSolicitudes(actualizada);
    cerrarSolicitud();
  };

  const obtenerClaseEstado = (estado) => {
    return estado
      .toLowerCase()
      .replace(" ", "-");
  };

  return (
    <section className="dashboard requests-page">
      <div className="requests-heading">
        <div>
          <h1>Solicitudes recibidas</h1>
          <p>
            Revisa y valida las solicitudes públicas antes de
            autorizar el ingreso de los equipos al proceso EcoRAEE.
          </p>
        </div>

        <div className="requests-heading-icon">
          <ClipboardList size={30} />
        </div>
      </div>

      <div className="requests-stats">
        <div className="request-stat-card">
          <div className="request-stat-icon blue">
            <ClipboardList size={22} />
          </div>
          <div>
            <span>Total de solicitudes</span>
            <strong>{estadisticas.total}</strong>
          </div>
        </div>

        <div className="request-stat-card">
          <div className="request-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Pendientes</span>
            <strong>{estadisticas.pendientes}</strong>
          </div>
        </div>

        <div className="request-stat-card">
          <div className="request-stat-icon purple">
            <AlertCircle size={22} />
          </div>
          <div>
            <span>En revisión</span>
            <strong>{estadisticas.revision}</strong>
          </div>
        </div>

        <div className="request-stat-card">
          <div className="request-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Aprobadas</span>
            <strong>{estadisticas.aprobadas}</strong>
          </div>
        </div>
      </div>

      <div className="content-card requests-content">
        <div className="requests-toolbar">
          <div>
            <h3>Listado de solicitudes</h3>
            <p>
              Solicitudes pendientes de validación por el operador.
            </p>
          </div>

          <div className="requests-filters">
            <div className="requests-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Buscar por código, solicitante..."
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

        <div className="requests-table-container">
          <table className="requests-table">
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
                    <strong>{solicitud.id}</strong>
                  </td>

                  <td>{solicitud.solicitante}</td>

                  <td>{solicitud.ubicacion}</td>

                  <td>{solicitud.fecha}</td>

                  <td>{solicitud.cantidad} equipos</td>

                  <td>
                    <span
                      className={`request-status ${obtenerClaseEstado(
                        solicitud.estado
                      )}`}
                    >
                      {solicitud.estado}
                    </span>
                  </td>

                  <td>
                    <button
                      className="request-view-button"
                      onClick={() => abrirSolicitud(solicitud)}
                      title="Ver solicitud"
                    >
                      <Eye size={17} />
                      Revisar
                    </button>
                  </td>
                </tr>
              ))}

              {solicitudesFiltradas.length === 0 && (
                <tr>
                  <td colSpan="7" className="requests-empty">
                    No se encontraron solicitudes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {seleccionada && (
        <div
          className="request-modal-overlay"
          onClick={cerrarSolicitud}
        >
          <div
            className="request-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="request-modal-header">
              <div>
                <span>Detalle de solicitud pública</span>
                <h2>{seleccionada.id}</h2>
              </div>

              <button
                className="request-close-button"
                onClick={cerrarSolicitud}
                aria-label="Cerrar"
              >
                <X size={22} />
              </button>
            </div>

            <div className="request-modal-body">
              <div className="request-detail-status">
                <span>Estado actual</span>

                <span
                  className={`request-status ${obtenerClaseEstado(
                    seleccionada.estado
                  )}`}
                >
                  {seleccionada.estado}
                </span>
              </div>

              <div className="request-detail-grid">
                <div className="request-detail-item">
                  <User size={19} />
                  <div>
                    <span>Solicitante</span>
                    <strong>{seleccionada.solicitante}</strong>
                  </div>
                </div>

                <div className="request-detail-item">
                  <Phone size={19} />
                  <div>
                    <span>Contacto</span>
                    <strong>{seleccionada.contacto}</strong>
                  </div>
                </div>

                <div className="request-detail-item">
                  <FileText size={19} />
                  <div>
                    <span>Correo electrónico</span>
                    <strong>{seleccionada.correo}</strong>
                  </div>
                </div>

                <div className="request-detail-item">
                  <MapPin size={19} />
                  <div>
                    <span>Ubicación</span>
                    <strong>{seleccionada.ubicacion}</strong>
                  </div>
                </div>

                <div className="request-detail-item">
                  <CalendarDays size={19} />
                  <div>
                    <span>Fecha de solicitud</span>
                    <strong>{seleccionada.fecha}</strong>
                  </div>
                </div>
              </div>

              <div className="request-detail-section">
                <h4>Información del equipo</h4>

                <p>
                  <strong>Categoría:</strong>{" "}
                  {seleccionada.categoria}
                </p>

                <p>
                  <strong>Cantidad aproximada:</strong>{" "}
                  {seleccionada.cantidad} equipos
                </p>
              </div>

              <div className="request-detail-section">
                <h4>
                  <FileText size={17} /> Descripción
                </h4>
                <p>{seleccionada.descripcion}</p>
              </div>

              <div className="request-detail-section">
                <h4>Problema reportado</h4>
                <p>{seleccionada.problema}</p>
              </div>

              <div className="request-detail-section">
                <h4>Fotografías del dispositivo</h4>

                {seleccionada.evidencias?.length > 0 ? (
                  <div className="request-evidence-grid">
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
                          className="request-evidence-item"
                        >
                          <img
                            src={url}
                            alt={`Fotografía del dispositivo ${index + 1}`}
                          />
                          <span>Fotografía {index + 1}</span>
                        </a>
                      ) : null;
                    })}
                  </div>
                ) : (
                  <p>No se adjuntaron fotografías a esta solicitud.</p>
                )}
              </div>

              <div className="request-observation">
                <label htmlFor="request-observation">
                  Observaciones del operador
                </label>

                <textarea
                  id="request-observation"
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                  placeholder="Escribe una observación o la justificación del rechazo..."
                  rows={3}
                  disabled={
                    seleccionada.estado === "Aprobada" ||
                    seleccionada.estado === "Rechazada"
                  }
                />
              </div>

              {seleccionada.observacion &&
                (seleccionada.estado === "Aprobada" ||
                  seleccionada.estado === "Rechazada") && (
                  <p className="request-previous-observation">
                    Observación registrada:{" "}
                    {seleccionada.observacion}
                  </p>
                )}
            </div>

            <div className="request-modal-footer">
              {(seleccionada.estado === "Pendiente" ||
                seleccionada.estado === "En revisión") && (
                <>
                  {seleccionada.estado === "Pendiente" && (
                    <button
                      className="request-review-button"
                      onClick={iniciarRevision}
                    >
                      <Clock size={17} />
                      Iniciar revisión
                    </button>
                  )}

                  <button
                    className="request-reject-button"
                    onClick={() => actualizarEstado("Rechazada")}
                  >
                    <XCircle size={17} />
                    Rechazar
                  </button>

                  <button
                    className="request-approve-button"
                    onClick={() => actualizarEstado("Aprobada")}
                  >
                    <CheckCircle size={17} />
                    Aceptar solicitud
                  </button>
                </>
              )}

              {(seleccionada.estado === "Aprobada" ||
                seleccionada.estado === "Rechazada") && (
                <button
                  className="request-review-button"
                  onClick={cerrarSolicitud}
                >
                  Cerrar
                </button>
              )}
            </div>
          </div> 
        </div>
      )}
    </section>
  );
}

export default SolicitudesRecibidas;
