
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  Search,
  Plus,
  X,
  Package,
  CheckCircle2,
  Clock,
  ClipboardList,
  Eye,
  Tag
} from "lucide-react";

import "../../styles/pages/Ingresos.css";

const SOLICITUDES_KEY = "ecoraee_solicitudes_operador";
const RECEPCIONES_KEY = "ecoraee_recepciones_operador";
const INGRESOS_KEY = "ecoraee_ingresos_dispositivos";
const USUARIOS_KEY = "ecoraee_usuarios";

function leerStorage(clave, inicial) {
  try {
    const guardado = localStorage.getItem(clave);
    return guardado ? JSON.parse(guardado) : inicial;
  } catch {
    return inicial;
  }
}

function obtenerTecnicosActivos() {
  const usuarios = leerStorage(USUARIOS_KEY, []);

  if (!Array.isArray(usuarios)) return [];

  return usuarios.filter(
    (usuario) =>
      usuario.role === "TECNICO" &&
      usuario.active === true &&
      usuario.id != null &&
      usuario.name &&
      usuario.email
  );
}

function Ingresos() {
  const [solicitudes] = useState(() => {
    const datos = leerStorage(SOLICITUDES_KEY, []);
    return Array.isArray(datos) ? datos : [];
  });

  const [recepciones] = useState(() => {
    const datos = leerStorage(RECEPCIONES_KEY, {});
    return datos && typeof datos === "object" && !Array.isArray(datos)
      ? datos
      : {};
  });

  const [dispositivos, setDispositivos] = useState(() => {
    const datos = leerStorage(INGRESOS_KEY, []);
    return Array.isArray(datos) ? datos : [];
  });

  const [tecnicos, setTecnicos] = useState(obtenerTecnicosActivos);

  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("Todos");

  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);
  const [dispositivoSeleccionado, setDispositivoSeleccionado] = useState(null);

  const [formulario, setFormulario] = useState({
    nombre: "",
    categoria: "",
    marca: "",
    modelo: "",
    condicion: "Pendiente de evaluación",
    observaciones: "",
    tecnicoAsignadoId: ""
  });

  // Guardar dispositivos registrados y avisar a los demás módulos.
  useEffect(() => {
    try {
      localStorage.setItem(
        INGRESOS_KEY,
        JSON.stringify(dispositivos)
      );

      window.dispatchEvent(
        new Event("ecoraee-ingresos-actualizados")
      );
    } catch (error) {
      console.error("Error al guardar los dispositivos:", error);
    }
  }, [dispositivos]);

  // Actualizar técnicos cuando se modifiquen los usuarios.
  useEffect(() => {
    const actualizarTecnicos = () => {
      setTecnicos(obtenerTecnicosActivos());
    };

    actualizarTecnicos();

    window.addEventListener("storage", actualizarTecnicos);
    window.addEventListener("focus", actualizarTecnicos);

    window.addEventListener(
      "ecoraee-usuarios-actualizados",
      actualizarTecnicos
    );

    return () => {
      window.removeEventListener("storage", actualizarTecnicos);
      window.removeEventListener("focus", actualizarTecnicos);

      window.removeEventListener(
        "ecoraee-usuarios-actualizados",
        actualizarTecnicos
      );
    };
  }, []);

  // Recepciones que ya fueron guardadas por el operador.
  const recepcionesDisponibles = useMemo(() => {
    return solicitudes
      .filter((solicitud) => recepciones[solicitud.id])
      .map((solicitud) => ({
        ...solicitud,
        recepcion: recepciones[solicitud.id]
      }));
  }, [solicitudes, recepciones]);

  const obtenerDispositivosSolicitud = (solicitudId) =>
    dispositivos.filter(
      (item) => item.solicitudId === solicitudId
    );

  const totalRecibidos = recepcionesDisponibles.reduce(
    (total, solicitud) =>
      total + Number(solicitud.recepcion.cantidad || 0),
    0
  );

  const totalRegistrados = dispositivos.length;

  const totalPendientes = Math.max(
    0,
    totalRecibidos - totalRegistrados
  );

  const solicitudesPendientes = recepcionesDisponibles.filter(
    (solicitud) =>
      obtenerDispositivosSolicitud(solicitud.id).length <
      Number(solicitud.recepcion.cantidad || 0)
  );

  // Búsqueda de dispositivos registrados.
  const dispositivosFiltrados = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    return dispositivos.filter((item) => {
      const coincideTexto = [
        item.codigo,
        item.nombre,
        item.categoria,
        item.marca,
        item.modelo,
        item.solicitudId,
        item.tecnicoAsignadoNombre,
        item.tecnicoAsignadoCorreo
      ]
        .join(" ")
        .toLowerCase()
        .includes(texto);

      const coincideFiltro =
        filtro === "Todos" || item.condicion === filtro;

      return coincideTexto && coincideFiltro;
    });
  }, [dispositivos, busqueda, filtro]);

  const actualizarCampo = (e) => {
    const { name, value } = e.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value
    }));
  };

  // Abrir formulario para registrar un equipo.
  const abrirFormulario = (solicitud) => {
    setTecnicos(obtenerTecnicosActivos());

    setSolicitudSeleccionada(solicitud);

    setFormulario({
      nombre: "",
      categoria: solicitud.categoria || "",
      marca: "",
      modelo: "",
      condicion: "Pendiente de evaluación",
      observaciones: "",
      tecnicoAsignadoId: ""
    });
  };

  const cerrarFormulario = () => {
    setSolicitudSeleccionada(null);
  };

  // Registrar individualmente un dispositivo y asignar técnico.
  const guardarDispositivo = (e) => {
    e.preventDefault();

    if (!solicitudSeleccionada) return;

    const registrados = obtenerDispositivosSolicitud(
      solicitudSeleccionada.id
    ).length;

    const cantidadRecibida = Number(
      solicitudSeleccionada.recepcion.cantidad || 0
    );

    if (registrados >= cantidadRecibida) {
      window.alert(
        "Ya se registraron todos los equipos de esta recepción."
      );
      return;
    }

    if (
      !formulario.nombre.trim() ||
      !formulario.categoria.trim()
    ) {
      window.alert(
        "Completa el nombre y la categoría del dispositivo."
      );
      return;
    }

    // Comprobar nuevamente los técnicos activos.
    const tecnicosActualizados = obtenerTecnicosActivos();

    setTecnicos(tecnicosActualizados);

    const tecnicoAsignado = tecnicosActualizados.find(
      (tecnico) =>
        String(tecnico.id) ===
        String(formulario.tecnicoAsignadoId)
    );

    if (!tecnicoAsignado) {
      window.alert(
        "Selecciona un técnico activo para asignar el dispositivo."
      );
      return;
    }

    const codigo = `RAEE-${new Date().getFullYear()}-${Date.now()
      .toString()
      .slice(-6)}`;

    const nuevoDispositivo = {
      id:
        globalThis.crypto?.randomUUID?.() ||
        String(Date.now()),

      codigo,
      solicitudId: solicitudSeleccionada.id,

      // Información del técnico responsable.
      tecnicoAsignadoId: tecnicoAsignado.id,
      tecnicoAsignadoNombre: tecnicoAsignado.name,
      tecnicoAsignadoCorreo: tecnicoAsignado.email,

      solicitante: solicitudSeleccionada.solicitante,

      fechaIngreso: new Date().toISOString().slice(0, 10),

      // Ubicación inicial del dispositivo.
      centro:
        solicitudSeleccionada.recepcion.centro ||
        "Centro no especificado",

      ubicacionActual:
        solicitudSeleccionada.recepcion.centro ||
        "Centro no especificado",

      nombre: formulario.nombre.trim(),
      categoria: formulario.categoria.trim(),
      marca: formulario.marca.trim(),
      modelo: formulario.modelo.trim(),
      condicion: formulario.condicion,
      observaciones: formulario.observaciones.trim()
    };

    setDispositivos((actuales) => [
      ...actuales,
      nuevoDispositivo
    ]);

    cerrarFormulario();
  };

  return (
    <main className="dashboard income-page">
      <header className="income-heading">
        <div>
          <span className="income-eyebrow">
            CONTROL DE INVENTARIO
          </span>

          <h1>Ingreso de dispositivos</h1>

          <p>
            Registra individualmente los equipos que ya fueron recibidos
            en el centro de acopio.
          </p>
        </div>

        <div className="income-heading-icon">
          <ArrowDownToLine size={30} />
        </div>
      </header>

      <div className="income-notice">
        <ClipboardList size={19} />

        <p>
          Solo puedes registrar dispositivos correspondientes a recepciones
          previamente guardadas. Cada equipo tendrá un código único.
        </p>
      </div>

      <section className="income-stats">
        <article className="income-stat-card">
          <div className="income-stat-icon blue">
            <Package size={22} />
          </div>

          <div>
            <span>Equipos recibidos</span>
            <strong>{totalRecibidos}</strong>
          </div>
        </article>

        <article className="income-stat-card">
          <div className="income-stat-icon green">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <span>Equipos registrados</span>
            <strong>{totalRegistrados}</strong>
          </div>
        </article>

        <article className="income-stat-card">
          <div className="income-stat-icon orange">
            <Clock size={22} />
          </div>

          <div>
            <span>Pendientes de registro</span>
            <strong>{totalPendientes}</strong>
          </div>
        </article>
      </section>

      <section className="content-card income-receptions">
        <div className="income-section-heading">
          <div>
            <h3>Recepciones disponibles</h3>

            <p>
              Selecciona una recepción para comenzar a identificar sus equipos.
            </p>
          </div>

          <span className="income-count">
            {solicitudesPendientes.length} pendientes
          </span>
        </div>

        {solicitudesPendientes.length > 0 ? (
          <div className="income-reception-grid">
            {solicitudesPendientes.map((solicitud) => {
              const registrados = obtenerDispositivosSolicitud(
                solicitud.id
              ).length;

              const recibidos = Number(
                solicitud.recepcion.cantidad || 0
              );

              const restantes = recibidos - registrados;

              const progreso =
                recibidos > 0
                  ? (registrados / recibidos) * 100
                  : 0;

              return (
                <article
                  className="income-reception-card"
                  key={solicitud.id}
                >
                  <div className="income-reception-top">
                    <span className="income-request-code">
                      {solicitud.id}
                    </span>

                    <span className="income-pending-badge">
                      {restantes} por registrar
                    </span>
                  </div>

                  <h4>{solicitud.solicitante}</h4>

                  <p>{solicitud.ubicacion}</p>

                  <div className="income-reception-data">
                    <span>
                      <Package size={16} />
                      {recibidos} equipos recibidos
                    </span>

                    <span>
                      <CheckCircle2 size={16} />
                      {registrados} identificados
                    </span>
                  </div>

                  <div className="income-progress">
                    <div>
                      <span>Progreso de registro</span>
                      <strong>{Math.round(progreso)}%</strong>
                    </div>

                    <div className="income-progress-track">
                      <span
                        style={{ width: `${progreso}%` }}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    className="income-register-button"
                    onClick={() => abrirFormulario(solicitud)}
                  >
                    <Plus size={17} />
                    Registrar dispositivo
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="income-empty">
            <CheckCircle2 size={30} />

            <strong>
              No hay equipos pendientes de registro
            </strong>

            <p>
              Registra primero una recepción o termina de identificar los
              dispositivos de las recepciones existentes.
            </p>
          </div>
        )}
      </section>

      <section className="content-card income-device-list">
        <div className="income-section-heading income-list-heading">
          <div>
            <h3>Dispositivos registrados</h3>

            <p>
              Listado individual de equipos con identificación asignada.
            </p>
          </div>

          <div className="income-filters">
            <label className="income-search">
              <Search size={17} />

              <input
                type="search"
                placeholder="Buscar código, dispositivo o técnico..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </label>

            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            >
              <option value="Todos">Todos los estados</option>

              <option value="Pendiente de evaluación">
                Pendiente de evaluación
              </option>

              <option value="Almacenado">
                Almacenado
              </option>

              <option value="Dañado">
                Dañado
              </option>
            </select>
          </div>
        </div>

        <div className="income-table-wrapper">
          <table className="income-table">
            <thead>
              <tr>
                <th>Código de identificación</th>
                <th>Dispositivo</th>
                <th>Categoría</th>
                <th>Marca / modelo</th>
                <th>Solicitud</th>
                <th>Técnico asignado</th>
                <th>Condición</th>
                <th>Detalle</th>
              </tr>
            </thead>

            <tbody>
              {dispositivosFiltrados.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong className="income-device-code">
                      <Tag size={14} />
                      {item.codigo}
                    </strong>
                  </td>

                  <td>{item.nombre}</td>
                  <td>{item.categoria}</td>

                  <td>
                    {item.marca || "Sin marca"}
                    {item.modelo ? ` / ${item.modelo}` : ""}
                  </td>

                  <td>{item.solicitudId}</td>

                  <td>
                    {item.tecnicoAsignadoNombre || "Sin asignar"}
                  </td>

                  <td>
                    <span className="income-condition">
                      {item.condicion}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="income-detail-button"
                      onClick={() => setDispositivoSeleccionado(item)}
                      aria-label={`Ver ${item.codigo}`}
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {dispositivosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="8" className="income-empty-row">
                    No hay dispositivos registrados que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* MODAL DE REGISTRO */}

      {solicitudSeleccionada && (
        <div
          className="income-modal-overlay"
          onClick={cerrarFormulario}
        >
          <section
            className="income-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="income-modal-header">
              <div>
                <span>REGISTRO INDIVIDUAL</span>
                <h2>{solicitudSeleccionada.id}</h2>
              </div>

              <button
                type="button"
                onClick={cerrarFormulario}
                aria-label="Cerrar"
              >
                <X size={21} />
              </button>
            </header>

            <form onSubmit={guardarDispositivo}>
              <div className="income-modal-body">
                <div className="income-source-info">
                  <strong>
                    {solicitudSeleccionada.solicitante}
                  </strong>

                  <span>
                    Recibidos: {solicitudSeleccionada.recepcion.cantidad}
                  </span>

                  <span>
                    Ya registrados:{" "}
                    {obtenerDispositivosSolicitud(
                      solicitudSeleccionada.id
                    ).length}
                  </span>
                </div>

                <p className="income-form-help">
                  Completa los datos de un solo dispositivo. Repite este
                  proceso para cada equipo recibido.
                </p>

                <div className="income-form-grid">
                  <label>
                    Nombre del dispositivo *
                    <input
                      name="nombre"
                      value={formulario.nombre}
                      onChange={actualizarCampo}
                      placeholder="Ej. Monitor LED"
                      required
                    />
                  </label>

                  <label>
                    Categoría *
                    <input
                      name="categoria"
                      value={formulario.categoria}
                      onChange={actualizarCampo}
                      placeholder="Ej. Pantallas"
                      required
                    />
                  </label>

                  <label>
                    Marca
                    <input
                      name="marca"
                      value={formulario.marca}
                      onChange={actualizarCampo}
                      placeholder="Ej. Samsung"
                    />
                  </label>

                  <label>
                    Modelo
                    <input
                      name="modelo"
                      value={formulario.modelo}
                      onChange={actualizarCampo}
                      placeholder="Modelo del equipo"
                    />
                  </label>

                  <label className="income-full-field">
                    Técnico responsable *

                    <select
                      name="tecnicoAsignadoId"
                      value={formulario.tecnicoAsignadoId}
                      onChange={actualizarCampo}
                      required
                      disabled={tecnicos.length === 0}
                    >
                      <option value="">
                        {tecnicos.length === 0
                          ? "No hay técnicos activos registrados"
                          : "Selecciona un técnico"}
                      </option>

                      {tecnicos.map((tecnico) => (
                        <option
                          key={tecnico.id}
                          value={String(tecnico.id)}
                        >
                          {tecnico.name} — {tecnico.email}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="income-full-field">
                    Condición física

                    <select
                      name="condicion"
                      value={formulario.condicion}
                      onChange={actualizarCampo}
                    >
                      <option value="Pendiente de evaluación">
                        Pendiente de evaluación
                      </option>

                      <option value="Almacenado">
                        Almacenado
                      </option>

                      <option value="Dañado">
                        Dañado
                      </option>
                    </select>
                  </label>

                  <label className="income-full-field">
                    Observaciones

                    <textarea
                      name="observaciones"
                      value={formulario.observaciones}
                      onChange={actualizarCampo}
                      rows="3"
                      placeholder="Describe características o novedades del equipo..."
                    />
                  </label>
                </div>

                <div className="income-code-notice">
                  <Tag size={17} />

                  El sistema generará automáticamente un código único al guardar.
                </div>
              </div>

              <footer className="income-modal-footer">
                <button
                  type="button"
                  className="income-cancel-button"
                  onClick={cerrarFormulario}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="income-save-button"
                  disabled={tecnicos.length === 0}
                >
                  <CheckCircle2 size={17} />
                  Guardar dispositivo
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {/* MODAL DE DETALLE */}

      {dispositivoSeleccionado && (
        <div
          className="income-modal-overlay"
          onClick={() => setDispositivoSeleccionado(null)}
        >
          <section
            className="income-modal income-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="income-modal-header">
              <div>
                <span>FICHA DEL DISPOSITIVO</span>
                <h2>{dispositivoSeleccionado.codigo}</h2>
              </div>

              <button
                type="button"
                onClick={() => setDispositivoSeleccionado(null)}
                aria-label="Cerrar"
              >
                <X size={21} />
              </button>
            </header>

            <div className="income-modal-body">
              <div className="income-device-detail">
                <p>
                  <strong>Dispositivo:</strong>{" "}
                  {dispositivoSeleccionado.nombre}
                </p>

                <p>
                  <strong>Categoría:</strong>{" "}
                  {dispositivoSeleccionado.categoria}
                </p>

                <p>
                  <strong>Marca:</strong>{" "}
                  {dispositivoSeleccionado.marca || "No registrada"}
                </p>

                <p>
                  <strong>Modelo:</strong>{" "}
                  {dispositivoSeleccionado.modelo || "No registrado"}
                </p>

                <p>
                  <strong>Solicitud:</strong>{" "}
                  {dispositivoSeleccionado.solicitudId}
                </p>

                <p>
                  <strong>Centro de acopio:</strong>{" "}
                  {dispositivoSeleccionado.ubicacionActual ||
                    dispositivoSeleccionado.centro ||
                    "No especificado"}
                </p>

                <p>
                  <strong>Técnico asignado:</strong>{" "}
                  {dispositivoSeleccionado.tecnicoAsignadoNombre ||
                    "Sin asignar"}
                </p>

                <p>
                  <strong>Correo del técnico:</strong>{" "}
                  {dispositivoSeleccionado.tecnicoAsignadoCorreo ||
                    "No registrado"}
                </p>

                <p>
                  <strong>Solicitante:</strong>{" "}
                  {dispositivoSeleccionado.solicitante}
                </p>

                <p>
                  <strong>Fecha de ingreso:</strong>{" "}
                  {dispositivoSeleccionado.fechaIngreso}
                </p>

                <p>
                  <strong>Condición:</strong>{" "}
                  {dispositivoSeleccionado.condicion}
                </p>

                <p>
                  <strong>Observaciones:</strong>{" "}
                  {dispositivoSeleccionado.observaciones ||
                    "Sin observaciones"}
                </p>
              </div>
            </div>

            <footer className="income-modal-footer">
              <button
                type="button"
                className="income-save-button"
                onClick={() => setDispositivoSeleccionado(null)}
              >
                Cerrar ficha
              </button>
            </footer>
          </section>
        </div>
      )}
    </main>
  );
}

export default Ingresos;
