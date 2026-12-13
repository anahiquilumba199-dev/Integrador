
import { useEffect, useMemo, useState } from "react";
import {
  FlaskConical,
  Search,
  Plus,
  Eye,
  CalendarDays,
  CheckCircle,
  Clock,
  XCircle,
  X,
  FileText,
  Save
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import "../../styles/pages/Tratamientos.css";

const STORAGE_KEY = "ecoraee_tratamientos_tecnico";
const INGRESOS_KEY = "ecoraee_ingresos_dispositivos";
const INFORMES_KEY = "ecoraee_informes_tecnicos";

const formularioInicial = {
  dispositivo: "",
  nombreDispositivo: "",
  categoria: "",
  centro: "",
  destinoAutorizado: "",
  tipo: "Reparación",
  responsable: "",
  fechaInicio: new Date().toLocaleDateString("en-CA"),
  fechaFin: "",
  descripcion: "",
  resultado: ""
};

function leerStorage(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function obtenerFecha() {
  return new Date().toLocaleDateString("en-CA");
}

function normalizarDestino(destino) {
  return String(destino || "")
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function Tratamientos() {
  const { usuario } = useAuth();
  const [tratamientos, setTratamientos] = useState(() =>
    leerStorage(STORAGE_KEY)
  );


  const [dispositivos, setDispositivos] = useState(() =>
    leerStorage(INGRESOS_KEY)
  );

  const [informes, setInformes] = useState(() =>
    leerStorage(INFORMES_KEY)
  );

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [seleccionado, setSeleccionado] = useState(null);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [modoEdicion, setModoEdicion] = useState(false);

  useEffect(() => {
    const actualizarDatos = () => {
      setTratamientos(leerStorage(STORAGE_KEY));
      setDispositivos(leerStorage(INGRESOS_KEY));
      setInformes(leerStorage(INFORMES_KEY));
    };

    actualizarDatos();

    window.addEventListener("storage", actualizarDatos);
    window.addEventListener("focus", actualizarDatos);
    window.addEventListener("ecoraee-informes-actualizados", actualizarDatos);
    window.addEventListener("ecoraee-ingresos-actualizados", actualizarDatos);
    window.addEventListener("ecoraee-tratamientos-actualizados", actualizarDatos);

    return () => {
      window.removeEventListener("storage", actualizarDatos);
      window.removeEventListener("focus", actualizarDatos);
      window.removeEventListener("ecoraee-informes-actualizados", actualizarDatos);
      window.removeEventListener("ecoraee-ingresos-actualizados", actualizarDatos);
      window.removeEventListener("ecoraee-tratamientos-actualizados", actualizarDatos);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tratamientos));
    window.dispatchEvent(new Event("ecoraee-tratamientos-actualizados"));
  }, [tratamientos]);

  const dispositivosElegibles = useMemo(() => {
    return dispositivos
      .map((dispositivo) => {
        const informe = informes.find(
          (item) =>
            item.codigoDispositivo === dispositivo.codigo &&
            item.estado === "Decisión registrada"
        );

        if (!informe) return null;

        const destino = normalizarDestino(informe.destinoFinal);

        if (!["REUTILIZACION", "RECICLAJE"].includes(destino)) {
          return null;
        }

        return {
          ...dispositivo,
          informe,
          destinoAutorizado: destino
        };
      })
      .filter(Boolean);
  }, [dispositivos, informes]);

  const dispositivosDisponibles = useMemo(() => {
    return dispositivosElegibles.filter((dispositivo) => {
      const tieneActivo = tratamientos.some(
        (tratamiento) =>
          tratamiento.dispositivo === dispositivo.codigo &&
          ["Programado", "En proceso"].includes(tratamiento.estado)
      );

      return !tieneActivo;
    });
  }, [dispositivosElegibles, tratamientos]);

  const tratamientosFiltrados = useMemo(() => {
    const texto = busqueda.toLowerCase();

    return tratamientos.filter((tratamiento) => {
      const coincideTexto = [
        tratamiento.id,
        tratamiento.dispositivo,
        tratamiento.nombreDispositivo,
        tratamiento.tipo,
        tratamiento.responsable
      ].some((valor) =>
        String(valor || "").toLowerCase().includes(texto)
      );

      const coincideEstado =
        filtroEstado === "Todos" ||
        tratamiento.estado === filtroEstado;

      return coincideTexto && coincideEstado;
    });
  }, [tratamientos, busqueda, filtroEstado]);

  const estadisticas = {
    total: tratamientos.length,
    programados: tratamientos.filter(
      (t) => t.estado === "Programado"
    ).length,
    proceso: tratamientos.filter(
      (t) => t.estado === "En proceso"
    ).length,
    completados: tratamientos.filter(
      (t) => t.estado === "Completado"
    ).length
  };

  const abrirNuevo = () => {
    setFormulario({
      ...formularioInicial,
      responsable: usuario?.nombre || "",
      fechaInicio: obtenerFecha()
    });

    setSeleccionado(null);
    setModoEdicion(false);
    setModalAbierto(true);
  };

  const seleccionarDispositivo = (codigo) => {
    const dispositivo = dispositivosDisponibles.find(
      (item) => item.codigo === codigo
    );

    if (!dispositivo) {
      setFormulario((actual) => ({
        ...actual,
        dispositivo: codigo,
        nombreDispositivo: "",
        categoria: "",
        centro: "",
        destinoAutorizado: ""
      }));
      return;
    }

    const destino = dispositivo.destinoAutorizado;

    setFormulario((actual) => ({
      ...actual,
      dispositivo: dispositivo.codigo,
      nombreDispositivo: dispositivo.nombre || "",
      categoria: dispositivo.categoria || "",
      centro:
        dispositivo.ubicacionActual ||
        dispositivo.centro ||
        dispositivo.informe.centro ||
        "No especificado",
      destinoAutorizado: destino,
      tipo: destino === "RECICLAJE"
        ? "Recuperación de componentes"
        : "Reparación"
    }));
  };

  const abrirDetalle = (tratamiento) => {
    setSeleccionado(tratamiento);
    setFormulario({ ...tratamiento });
    setModoEdicion(false);
    setModalAbierto(true);
  };

  const actualizarFormulario = (campo, valor) => {
    setFormulario((actual) => ({
      ...actual,
      [campo]: valor
    }));
  };

  const guardarTratamiento = (e) => {
    e.preventDefault();

    if (
      !formulario.dispositivo ||
      !formulario.responsable.trim() ||
      !formulario.descripcion.trim()
    ) {
      window.alert("Completa los campos obligatorios.");
      return;
    }

    if (!seleccionado) {
      const dispositivoAutorizado = dispositivosDisponibles.find(
        (item) => item.codigo === formulario.dispositivo
      );

      if (!dispositivoAutorizado) {
        window.alert(
          "El dispositivo ya no está disponible o no tiene autorización para tratamiento."
        );
        return;
      }

      const nuevoTratamiento = {
        ...formulario,
        id: `TRA-${Date.now()}`,
        estado: "Programado",
        fechaRegistro: new Date().toISOString(),
        correoTecnico: usuario?.email || "",
        informeId: dispositivoAutorizado.informe.id
      };

      setTratamientos((actuales) => [
        nuevoTratamiento,
        ...actuales
      ]);
    } else {
      setTratamientos((actuales) =>
        actuales.map((tratamiento) =>
          tratamiento.id === seleccionado.id
            ? {
                ...tratamiento,
                responsable: formulario.responsable,
                descripcion: formulario.descripcion,
                resultado: formulario.resultado,
                fechaInicio: formulario.fechaInicio,
                fechaFin: formulario.fechaFin,
                tipo: formulario.tipo
              }
            : tratamiento
        )
      );
    }

    setModalAbierto(false);
    setSeleccionado(null);
    setModoEdicion(false);
  };

  const actualizarEstado = (nuevoEstado) => {
    if (!seleccionado) return;

    if (
      nuevoEstado === "Completado" &&
      !formulario.resultado.trim()
    ) {
      window.alert(
        "Registra el resultado antes de completar el tratamiento."
      );
      setModoEdicion(true);
      return;
    }

    const actualizado = {
      ...seleccionado,
      ...formulario,
      estado: nuevoEstado,
      fechaFin:
        nuevoEstado === "Completado"
          ? obtenerFecha()
          : nuevoEstado === "Cancelado"
            ? obtenerFecha()
            : ""
    };

    setTratamientos((actuales) =>
      actuales.map((tratamiento) =>
        tratamiento.id === seleccionado.id
          ? actualizado
          : tratamiento
      )
    );

    setFormulario(actualizado);
    setSeleccionado(actualizado);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setSeleccionado(null);
    setModoEdicion(false);
  };

  return (
    <section className="dashboard treatments-page">
      <div className="treatments-heading">
        <div>
          <h1>Tratamientos</h1>
          <p>
            Gestiona los procedimientos autorizados después de la evaluación técnica.
          </p>
        </div>

        <button
          className="treatment-add-button"
          onClick={abrirNuevo}
          disabled={dispositivosDisponibles.length === 0}
        >
          <Plus size={18} />
          Nuevo tratamiento
        </button>
      </div>

      <div className="treatments-stats">
        <div className="treatment-stat-card">
          <div className="treatment-stat-icon blue">
            <FlaskConical size={22} />
          </div>
          <div>
            <span>Total registrados</span>
            <strong>{estadisticas.total}</strong>
          </div>
        </div>

        <div className="treatment-stat-card">
          <div className="treatment-stat-icon orange">
            <CalendarDays size={22} />
          </div>
          <div>
            <span>Programados</span>
            <strong>{estadisticas.programados}</strong>
          </div>
        </div>

        <div className="treatment-stat-card">
          <div className="treatment-stat-icon purple">
            <Clock size={22} />
          </div>
          <div>
            <span>En proceso</span>
            <strong>{estadisticas.proceso}</strong>
          </div>
        </div>

        <div className="treatment-stat-card">
          <div className="treatment-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Completados</span>
            <strong>{estadisticas.completados}</strong>
          </div>
        </div>
      </div>

      <div className="content-card treatments-content">
        <div className="treatments-toolbar">
          <div>
            <h3>Tratamientos registrados</h3>
            <p>Consulta y administra los procedimientos técnicos.</p>
          </div>

          <div className="treatments-filters">
            <div className="treatment-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Buscar tratamiento..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>

            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
            >
              <option value="Todos">Todos los estados</option>
              <option value="Programado">Programados</option>
              <option value="En proceso">En proceso</option>
              <option value="Completado">Completados</option>
              <option value="Cancelado">Cancelados</option>
            </select>
          </div>
        </div>

        <div className="treatments-table-container">
          <table className="treatments-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Dispositivo</th>
                <th>Tipo de tratamiento</th>
                <th>Fecha de inicio</th>
                <th>Responsable</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {tratamientosFiltrados.map((tratamiento) => (
                <tr key={tratamiento.id}>
                  <td><strong>{tratamiento.id}</strong></td>
                  <td>
                    <div className="treatment-device-cell">
                      <strong>{tratamiento.nombreDispositivo}</strong>
                      <span>{tratamiento.dispositivo}</span>
                    </div>
                  </td>
                  <td>{tratamiento.tipo}</td>
                  <td>{tratamiento.fechaInicio}</td>
                  <td>{tratamiento.responsable}</td>
                  <td>
                    <span
                      className={`treatment-status ${tratamiento.estado
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {tratamiento.estado}
                    </span>
                  </td>
                  <td>
                    <button
                      className="treatment-view-button"
                      onClick={() => abrirDetalle(tratamiento)}
                    >
                      <Eye size={17} />
                      Ver
                    </button>
                  </td>
                </tr>
              ))}

              {tratamientosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="7" className="treatments-empty">
                    No se encontraron tratamientos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalAbierto && (
        <div
          className="treatment-modal-overlay"
          onClick={cerrarModal}
        >
          <div
            className="treatment-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="treatment-modal-header">
              <div>
                <span>
                  {seleccionado
                    ? "Información del tratamiento"
                    : "Registro de tratamiento"}
                </span>
                <h2>
                  {seleccionado
                    ? seleccionado.id
                    : "Nuevo tratamiento"}
                </h2>
              </div>

              <button
                className="treatment-close-button"
                onClick={cerrarModal}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={guardarTratamiento}>
              <div className="treatment-modal-body">
                {!seleccionado && (
                  <div className="treatment-form-field">
                    <label>Dispositivo autorizado *</label>
                    <select
                      value={formulario.dispositivo}
                      onChange={(e) =>
                        seleccionarDispositivo(e.target.value)
                      }
                      required
                    >
                      <option value="">Selecciona un dispositivo</option>
                      {dispositivosDisponibles.map((dispositivo) => (
                        <option
                          key={dispositivo.id}
                          value={dispositivo.codigo}
                        >
                          {dispositivo.codigo} — {dispositivo.nombre}
                        </option>
                      ))}
                    </select>
                    {dispositivosDisponibles.length === 0 && (
                      <small>
                        No hay dispositivos disponibles con autorización de reutilización o reciclaje.
                      </small>
                    )}
                  </div>
                )}

                <div className="treatment-form-grid">
                  <div className="treatment-form-field">
                    <label>Código del dispositivo</label>
                    <input
                      value={formulario.dispositivo}
                      readOnly
                    />
                  </div>

                  <div className="treatment-form-field">
                    <label>Nombre del dispositivo</label>
                    <input
                      value={formulario.nombreDispositivo}
                      readOnly
                    />
                  </div>

                  <div className="treatment-form-field">
                    <label>Categoría</label>
                    <input
                      value={formulario.categoria}
                      readOnly
                    />
                  </div>

                  <div className="treatment-form-field">
                    <label>Centro de acopio</label>
                    <input
                      value={formulario.centro}
                      readOnly
                    />
                  </div>

                  <div className="treatment-form-field">
                    <label>Destino autorizado</label>
                    <input
                      value={formulario.destinoAutorizado}
                      readOnly
                    />
                  </div>

                  <div className="treatment-form-field">
                    <label>Tipo de tratamiento *</label>
                    <select
                      value={formulario.tipo}
                      onChange={(e) =>
                        actualizarFormulario("tipo", e.target.value)
                      }
                      disabled={Boolean(seleccionado && !modoEdicion)}
                    >
                      {formulario.destinoAutorizado === "RECICLAJE" ? (
                        <>
                          <option>Recuperación de componentes</option>
                          <option>Reciclaje</option>
                        </>
                      ) : (
                        <>
                          <option>Reparación</option>
                          <option>Reacondicionamiento</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="treatment-form-field">
                    <label>Responsable *</label>
                    <input
                      value={formulario.responsable}
                      onChange={(e) =>
                        actualizarFormulario("responsable", e.target.value)
                      }
                      placeholder="Nombre del responsable"
                      disabled={Boolean(seleccionado && !modoEdicion)}
                      required
                    />
                  </div>

                  <div className="treatment-form-field">
                    <label>Fecha de inicio *</label>
                    <input
                      type="date"
                      value={formulario.fechaInicio}
                      onChange={(e) =>
                        actualizarFormulario("fechaInicio", e.target.value)
                      }
                      disabled={Boolean(seleccionado && !modoEdicion)}
                      required
                    />
                  </div>

                  <div className="treatment-form-field">
                    <label>Fecha de finalización</label>
                    <input
                      type="date"
                      value={formulario.fechaFin}
                      readOnly
                    />
                  </div>
                </div>

                <div className="treatment-form-field treatment-full-field">
                  <label>Descripción del procedimiento *</label>
                  <textarea
                    rows={3}
                    value={formulario.descripcion}
                    onChange={(e) =>
                      actualizarFormulario("descripcion", e.target.value)
                    }
                    placeholder="Describe el procedimiento realizado o planificado..."
                    disabled={Boolean(seleccionado && !modoEdicion)}
                    required
                  />
                </div>

                <div className="treatment-form-field treatment-full-field">
                  <label>Resultado del tratamiento</label>
                  <textarea
                    rows={3}
                    value={formulario.resultado}
                    onChange={(e) =>
                      actualizarFormulario("resultado", e.target.value)
                    }
                    placeholder="Registra el resultado obtenido..."
                    disabled={Boolean(seleccionado && !modoEdicion)}
                  />
                </div>

                {seleccionado && (
                  <div className="treatment-current-status">
                    <span>Estado actual:</span>
                    <strong>{formulario.estado}</strong>
                  </div>
                )}
              </div>

              <div className="treatment-modal-footer">
                {!seleccionado && (
                  <>
                    <button
                      type="button"
                      className="treatment-cancel-button"
                      onClick={cerrarModal}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="treatment-save-button"
                    >
                      <Save size={17} />
                      Registrar tratamiento
                    </button>
                  </>
                )}

                {seleccionado && !modoEdicion && (
                  <button
                    type="button"
                    className="treatment-cancel-button"
                    onClick={cerrarModal}
                  >
                    Cerrar
                  </button>
                )}

                {seleccionado && modoEdicion && (
                  <>
                    <button
                      type="button"
                      className="treatment-cancel-button"
                      onClick={() => {
                        setFormulario({ ...seleccionado });
                        setModoEdicion(false);
                      }}
                    >
                      Cancelar edición
                    </button>

                    <button
                      type="submit"
                      className="treatment-save-button"
                    >
                      <Save size={17} />
                      Guardar cambios
                    </button>
                  </>
                )}
              </div>
            </form>

            {seleccionado && !modoEdicion && (
              <div className="treatment-status-actions">
                <span>Actualizar estado del procedimiento</span>

                <div>
                  {seleccionado.estado === "Programado" && (
                    <button
                      onClick={() => actualizarEstado("En proceso")}
                    >
                      <Clock size={16} />
                      Iniciar
                    </button>
                  )}

                  {seleccionado.estado === "En proceso" && (
                    <button
                      onClick={() => setModoEdicion(true)}
                    >
                      <FileText size={16} />
                      Registrar resultado
                    </button>
                  )}

                  {(seleccionado.estado === "Programado" ||
                    seleccionado.estado === "En proceso") && (
                    <button
                      className="treatment-cancel-action"
                      onClick={() => actualizarEstado("Cancelado")}
                    >
                      <XCircle size={16} />
                      Cancelar procedimiento
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default Tratamientos;
