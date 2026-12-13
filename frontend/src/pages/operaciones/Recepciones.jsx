
import { useEffect, useMemo, useState } from "react";
import {
  PackageCheck,
  Search,
  Eye,
  ClipboardCheck,
  CalendarDays,
  MapPin,
  User,
  Phone,
  Mail,
  X,
  CheckCircle2,
  Clock,
  AlertCircle
} from "lucide-react";

import "../../styles/pages/Recepciones.css";

const SOLICITUDES_KEY = "ecoraee_solicitudes_operador";
const RECEPCIONES_KEY = "ecoraee_recepciones_operador";

const CENTROS_KEY = "ecoraee_centros_acopio";

const CENTROS_INICIALES = [
  { id: 1, name: "Centro de Acopio Principal" },
  { id: 2, name: "Centro de Acopio Secundario" }
];

function cargarCentros() {
  try {
    const guardados = JSON.parse(localStorage.getItem(CENTROS_KEY));

    return Array.isArray(guardados) && guardados.length > 0
      ? guardados
      : CENTROS_INICIALES;
  } catch {
    return CENTROS_INICIALES;
  }
}

function leerAlmacenamiento(clave, valorInicial) {
  try {
    const guardado = localStorage.getItem(clave);
    return guardado ? JSON.parse(guardado) : valorInicial;
  } catch {
    return valorInicial;
  }
}

function Recepciones() {
  const [solicitudes, setSolicitudes] = useState(() => {
  const guardadas = leerAlmacenamiento(SOLICITUDES_KEY, []);

  return Array.isArray(guardadas) ? guardadas : [];
});

  const [recepciones, setRecepciones] = useState(() =>
    leerAlmacenamiento(RECEPCIONES_KEY, {})
  );

  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("Todas");
  const [seleccionada, setSeleccionada] = useState(null);
  const [cantidadRecibida, setCantidadRecibida] = useState("");
  const [fechaRecepcion, setFechaRecepcion] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [observaciones, setObservaciones] = useState("");
  const [centros, setCentros] = useState(cargarCentros);

const [centroSeleccionado, setCentroSeleccionado] = useState("");

  useEffect(() => {
    localStorage.setItem(RECEPCIONES_KEY, JSON.stringify(recepciones));
  }, [recepciones]);

  useEffect(() => {
    const actualizarSolicitudes = () => {
      const guardadas = leerAlmacenamiento(SOLICITUDES_KEY, []);
      setSolicitudes(Array.isArray(guardadas) ? guardadas : []);
    };

    window.addEventListener("ecoraee-solicitudes-actualizadas", actualizarSolicitudes);
    window.addEventListener("storage", actualizarSolicitudes);
    window.addEventListener("focus", actualizarSolicitudes);

    return () => {
      window.removeEventListener("ecoraee-solicitudes-actualizadas", actualizarSolicitudes);
      window.removeEventListener("storage", actualizarSolicitudes);
      window.removeEventListener("focus", actualizarSolicitudes);
    };
  }, []);
  useEffect(() => {
  const actualizarCentros = () => {
    setCentros(cargarCentros());
  };

  window.addEventListener("ecoraee-centros-actualizados", actualizarCentros);
  window.addEventListener("storage", actualizarCentros);
  window.addEventListener("focus", actualizarCentros);

  return () => {
    window.removeEventListener("ecoraee-centros-actualizados", actualizarCentros);
    window.removeEventListener("storage", actualizarCentros);
    window.removeEventListener("focus", actualizarCentros);
  };
}, []);

  const solicitudesAprobadas = useMemo(
    () => solicitudes.filter((solicitud) => solicitud.estado === "Aprobada"),
    [solicitudes]
  );

  const solicitudesConRecepcion = useMemo(
    () =>
      solicitudesAprobadas.map((solicitud) => ({
        ...solicitud,
        recepcion: recepciones[solicitud.id] || null
      })),
    [solicitudesAprobadas, recepciones]
  );

  const filtradas = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    return solicitudesConRecepcion.filter((solicitud) => {
      const coincideTexto =
        solicitud.id.toLowerCase().includes(texto) ||
        solicitud.solicitante.toLowerCase().includes(texto) ||
        solicitud.ubicacion.toLowerCase().includes(texto);

      const estadoRecepcion = solicitud.recepcion ? "Recibido" : "Pendiente";

      const coincideEstado =
        filtro === "Todas" || filtro === estadoRecepcion;

      return coincideTexto && coincideEstado;
    });
  }, [solicitudesConRecepcion, busqueda, filtro]);

  const totalAprobadas = solicitudesAprobadas.length;
  const totalRecibidas = solicitudesConRecepcion.filter(
    (solicitud) => solicitud.recepcion
  ).length;
  const totalPendientes = totalAprobadas - totalRecibidas;

  const abrirDetalle = (solicitud) => {
    setSeleccionada(solicitud);
    setCantidadRecibida(
      solicitud.recepcion
        ? String(solicitud.recepcion.cantidad)
        : String(solicitud.cantidad || 1)
    );
    setFechaRecepcion(
      solicitud.recepcion?.fecha ||
      new Date().toISOString().slice(0, 10)
    );
    setObservaciones(solicitud.recepcion?.observaciones || "");
    setCentroSeleccionado(solicitud.recepcion?.centro || "");
  };

  const cerrarDetalle = () => {
    setSeleccionada(null);
    setCantidadRecibida("");
    setObservaciones("");
    setCentroSeleccionado("");
  };

  const guardarRecepcion = (e) => {
    e.preventDefault();

    if (!seleccionada) return;

    const cantidad = Number(cantidadRecibida);

    if (!Number.isInteger(cantidad) || cantidad < 1) {
      window.alert("Ingresa una cantidad recibida válida.");
      return;
    }

    if (cantidad > Number(seleccionada.cantidad)) {
      window.alert(
        "La cantidad recibida no puede superar la cantidad solicitada."
      );
      return;
    }

    if (!fechaRecepcion) {
      window.alert("Selecciona la fecha de recepción.");
      return;
    }
    if (!centroSeleccionado) {
      window.alert("Selecciona el centro de acopio donde se guardarán los equipos.");
      return;
    }

    setRecepciones((actuales) => ({
      ...actuales,
      [seleccionada.id]: {
        cantidad,
        fecha: fechaRecepcion,
        centro: centroSeleccionado,
        observaciones: observaciones.trim(),
        estado: "Recibido"
      }
    }));

    cerrarDetalle();
  };

  return (
    <section className="dashboard reception-page">
      <header className="reception-heading">
        <div>
          <span className="reception-eyebrow">GESTIÓN OPERATIVA</span>
          <h1>Recepciones de dispositivos</h1>
          <p>
            Registra la llegada física de los equipos correspondientes a
            solicitudes aprobadas.
          </p>
        </div>

        <div className="reception-heading-icon">
          <PackageCheck size={30} />
        </div>
      </header>

      <div className="reception-notice">
        <AlertCircle size={19} />
        <p>
          Aquí aparecen únicamente las solicitudes aprobadas por el operador.
          La aprobación no significa que los equipos ya hayan sido recibidos.
        </p>
      </div>

      <div className="reception-stats">
        <article className="reception-stat-card">
          <div className="reception-stat-icon blue">
            <ClipboardCheck size={22} />
          </div>
          <div>
            <span>Solicitudes aprobadas</span>
            <strong>{totalAprobadas}</strong>
          </div>
        </article>

        <article className="reception-stat-card">
          <div className="reception-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Pendientes de recepción</span>
            <strong>{totalPendientes}</strong>
          </div>
        </article>

        <article className="reception-stat-card">
          <div className="reception-stat-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span>Recepciones registradas</span>
            <strong>{totalRecibidas}</strong>
          </div>
        </article>
      </div>

      <div className="content-card reception-content">
        <div className="reception-toolbar">
          <div>
            <h3>Solicitudes autorizadas</h3>
            <p>Equipos pendientes de entrega o con recepción registrada.</p>
          </div>

          <div className="reception-filters">
            <div className="reception-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Buscar código, solicitante o ubicación..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            >
              <option value="Todas">Todos los estados</option>
              <option value="Pendiente">Pendientes</option>
              <option value="Recibido">Recibidos</option>
            </select>
          </div>
        </div>

        <div className="reception-table-container">
          <table className="reception-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Solicitante</th>
                <th>Ubicación</th>
                <th>Cantidad solicitada</th>
                <th>Estado de recepción</th>
                <th>Acción</th>
              </tr>
            </thead>

            <tbody>
              {filtradas.map((solicitud) => (
                <tr key={solicitud.id}>
                  <td>
                    <strong>{solicitud.id}</strong>
                  </td>
                  <td>{solicitud.solicitante}</td>
                  <td>{solicitud.ubicacion}</td>
                  <td>{solicitud.cantidad} equipos</td>
                  <td>
                    <span
                      className={`reception-status ${
                        solicitud.recepcion ? "received" : "pending"
                      }`}
                    >
                      {solicitud.recepcion ? "Recibido" : "Pendiente"}
                    </span>
                  </td>
                  <td>
                    <button
                      className="reception-view-button"
                      onClick={() => abrirDetalle(solicitud)}
                    >
                      <Eye size={16} />
                      {solicitud.recepcion ? "Ver registro" : "Registrar"}
                    </button>
                  </td>
                </tr>
              ))}

              {filtradas.length === 0 && (
                <tr>
                  <td colSpan="6" className="reception-empty">
                    No hay solicitudes aprobadas que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {seleccionada && (
        <div className="reception-modal-overlay" onClick={cerrarDetalle}>
          <div
            className="reception-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="reception-modal-header">
              <div>
                <span>REGISTRO DE RECEPCIÓN</span>
                <h2>{seleccionada.id}</h2>
              </div>

              <button
                type="button"
                className="reception-close-button"
                onClick={cerrarDetalle}
                aria-label="Cerrar"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={guardarRecepcion}>
              <div className="reception-modal-body">
                <div className="reception-approved-label">
                  <CheckCircle2 size={17} />
                  Solicitud aprobada
                </div>

                <div className="reception-detail-grid">
                  <div>
                    <User size={18} />
                    <span>
                      Solicitante
                      <strong>{seleccionada.solicitante}</strong>
                    </span>
                  </div>

                  <div>
                    <Phone size={18} />
                    <span>
                      Contacto
                      <strong>{seleccionada.contacto || "No registrado"}</strong>
                    </span>
                  </div>

                  <div>
                    <Mail size={18} />
                    <span>
                      Correo electrónico
                      <strong>{seleccionada.correo}</strong>
                    </span>
                  </div>

                  <div>
                    <MapPin size={18} />
                    <span>
                      Ubicación
                      <strong>{seleccionada.ubicacion}</strong>
                    </span>
                  </div>
                </div>

                <div className="reception-equipment-info">
                  <h4>Información de los equipos</h4>
                  <p><strong>Categoría:</strong> {seleccionada.categoria}</p>
                  <p><strong>Cantidad solicitada:</strong> {seleccionada.cantidad}</p>
                  <p><strong>Descripción:</strong> {seleccionada.descripcion}</p>
                </div>

                <div className="reception-form-grid">
                  <label>
                    Cantidad recibida
                    <input
                      type="number"
                      min="1"
                      max={seleccionada.cantidad}
                      value={cantidadRecibida}
                      onChange={(e) => setCantidadRecibida(e.target.value)}
                      required
                      disabled={Boolean(seleccionada.recepcion)}
                    />
                  </label>

                  <label>
                    <span><CalendarDays size={15} /> Fecha de recepción</span>
                    <input
                      type="date"
                      value={fechaRecepcion}
                      onChange={(e) => setFechaRecepcion(e.target.value)}
                      required
                      disabled={Boolean(seleccionada.recepcion)}
                    />
                  </label>
                </div>

                <label className="reception-observations">
                  Observaciones de recepción
                  <textarea
                    rows={3}
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    placeholder="Describe el estado general de los equipos recibidos..."
                    disabled={Boolean(seleccionada.recepcion)}
                  />
                </label>

                <label className="reception-center-select">
                  <span><MapPin size={15} /> Centro de acopio de destino</span>
                  <select
                    value={centroSeleccionado}
                    onChange={(e) => setCentroSeleccionado(e.target.value)}
                    required
                    disabled={Boolean(seleccionada.recepcion)}
                  >
                    <option value="">Selecciona un centro</option>
                    {centros.map((centro) => (
                      <option key={centro.id} value={centro.name}>
                        {centro.name}
                      </option>
                    ))}
                  </select>
                </label>


                {seleccionada.recepcion && (
                  <div className="reception-saved-message">
                    <CheckCircle2 size={18} />
                    <div>
                      <p>
                        Recepción registrada. Cantidad recibida:{" "}
                        {seleccionada.recepcion.cantidad}.
                      </p>
                      <p>
                        Centro de acopio:{" "}
                        {seleccionada.recepcion.centro || "No especificado"}.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="reception-modal-footer">
                <button
                  type="button"
                  className="reception-cancel-button"
                  onClick={cerrarDetalle}
                >
                  Cerrar
                </button>

                {!seleccionada.recepcion && (
                  <button type="submit" className="reception-save-button">
                    <PackageCheck size={17} />
                    Guardar recepción
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default Recepciones;
