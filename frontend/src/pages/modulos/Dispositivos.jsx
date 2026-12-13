
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  X,
  Monitor,
  ClipboardList,
  Tag,
  Image as ImageIcon,
  FileText,
  CheckCircle2,
  Clock,
  Filter
} from "lucide-react";
import "../../styles/pages/Dispositivos.css";

const INGRESOS_KEY = "ecoraee_ingresos_dispositivos";
const INFORMES_KEY = "ecoraee_informes_tecnicos";

function leerStorage(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch (error) {
    console.error(`Error al leer ${clave}:`, error);
    return [];
  }
}

function obtenerEstado(dispositivo, informe) {
  if (informe?.salida) return "REUTILIZADO";
  if (informe?.transferencia) return "REASIGNADO";

  if (informe?.estado === "Decisión registrada") {
    return informe.destinoFinal === "RECICLAJE"
      ? "RECICLAJE"
      : informe.destinoFinal === "DISPOSICION_CONTROLADA"
        ? "DISPOSICIÓN CONTROLADA"
        : informe.destinoFinal === "REUTILIZACION"
          ? "PENDIENTE DE SALIDA"
          : informe.destinoFinal === "REASIGNACION"
            ? "PENDIENTE DE TRANSFERENCIA"
            : "EVALUADO";
  }

  if (informe) return "PENDIENTE DE DECISIÓN";

  if (dispositivo.condicion === "Pendiente de evaluación") {
    return "PENDIENTE DE EVALUACIÓN";
  }

  return dispositivo.condicion?.toUpperCase() || "REGISTRADO";
}

function formatearFecha(fecha) {
  if (!fecha) return "Sin fecha";

  const partes = fecha.slice(0, 10).split("-");

  if (partes.length !== 3) return fecha;

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function mostrarContenido(valor) {
  if (valor === null || valor === undefined || valor === "") {
    return "Sin información registrada";
  }

  if (typeof valor === "object") {
    return JSON.stringify(valor, null, 2);
  }

  return String(valor);
}

function Dispositivos() {
  const [dispositivos, setDispositivos] = useState(() =>
    leerStorage(INGRESOS_KEY)
  );

  const [informes, setInformes] = useState(() =>
    leerStorage(INFORMES_KEY)
  );

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroCategoria, setFiltroCategoria] = useState("Todas");
  const [seleccionado, setSeleccionado] = useState(null);

  useEffect(() => {
    const actualizarDatos = () => {
      setDispositivos(leerStorage(INGRESOS_KEY));
      setInformes(leerStorage(INFORMES_KEY));
    };

    actualizarDatos();

    window.addEventListener("storage", actualizarDatos);
    window.addEventListener("focus", actualizarDatos);
    window.addEventListener(
      "ecoraee-ingresos-actualizados",
      actualizarDatos
    );

    return () => {
      window.removeEventListener("storage", actualizarDatos);
      window.removeEventListener("focus", actualizarDatos);
      window.removeEventListener(
        "ecoraee-ingresos-actualizados",
        actualizarDatos
      );
    };
  }, []);

  const dispositivosCompletos = useMemo(() => {
    return dispositivos.map((dispositivo) => {
      const informe = informes.find(
        (item) =>
          item.codigoDispositivo === dispositivo.codigo
      );

      return {
        ...dispositivo,
        informe,
        estadoActual: obtenerEstado(dispositivo, informe)
      };
    });
  }, [dispositivos, informes]);

  const categorias = useMemo(
    () => [
      ...new Set(
        dispositivos
          .map((item) => item.categoria)
          .filter(Boolean)
      )
    ],
    [dispositivos]
  );

  const estados = useMemo(
    () => [
      ...new Set(
        dispositivosCompletos
          .map((item) => item.estadoActual)
          .filter(Boolean)
      )
    ],
    [dispositivosCompletos]
  );

  const dispositivosFiltrados = dispositivosCompletos.filter(
    (item) => {
      const texto = busqueda.toLowerCase().trim();

      const coincideTexto = [
        item.codigo,
        item.nombre,
        item.categoria,
        item.marca,
        item.modelo
      ]
        .join(" ")
        .toLowerCase()
        .includes(texto);

      const coincideEstado =
        filtroEstado === "Todos" ||
        item.estadoActual === filtroEstado;

      const coincideCategoria =
        filtroCategoria === "Todas" ||
        item.categoria === filtroCategoria;

      return coincideTexto && coincideEstado && coincideCategoria;
    }
  );

  const evidencias = [
    ...(Array.isArray(seleccionado?.evidencias)
      ? seleccionado.evidencias
      : []),
    ...(Array.isArray(seleccionado?.informe?.evidencias)
      ? seleccionado.informe.evidencias
      : [])
  ];

  function etiquetaDestino(destino) {
    const destinos = {
      REUTILIZACION: "Reutilización",
      REASIGNACION: "Reasignación",
      RECICLAJE: "Reciclaje",
      DISPOSICION_CONTROLADA: "Disposición controlada"
    };

    return destinos[destino] || "Sin decisión registrada";
  }

  return (
    <main className="dashboard">
      <header className="page-heading">
        <div>
          <h1>Dispositivos RAEE</h1>
          <p>
            Consulta y seguimiento de los aparatos electrónicos
            registrados en el centro de acopio.
          </p>
        </div>
      </header>

      <section className="content-card">
        <div className="table-toolbar">
          <div>
            <h3>Listado completo de dispositivos</h3>
            <p>
              {dispositivosFiltrados.length} dispositivos encontrados
            </p>
          </div>
        </div>

        <div className="device-filters">
          <label className="search-field">
            <Search size={17} />
            <input
              type="search"
              placeholder="Buscar código, dispositivo o marca..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </label>

          <label className="device-filter">
            <Filter size={16} />
            <select
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
            >
              <option value="Todas">Todas las categorías</option>
              {categorias.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>
          </label>

          <select
            className="device-filter-select"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option value="Todos">Todos los estados</option>
            {estados.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Código RAEE</th>
                <th>Dispositivo</th>
                <th>Categoría</th>
                <th>Fecha de ingreso</th>
                <th>Estado actual</th>
                <th>Detalle</th>
              </tr>
            </thead>

            <tbody>
              {dispositivosFiltrados.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong className="device-code">
                      <Tag size={14} />
                      {item.codigo}
                    </strong>
                  </td>

                  <td>
                    <div className="device-name-cell">
                      <span className="device-table-icon">
                        <Monitor size={19} />
                      </span>
                      <div>
                        <strong>{item.nombre}</strong>
                        <small>
                          {item.marca || "Sin marca"}
                          {item.modelo ? ` · ${item.modelo}` : ""}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>{item.categoria}</td>
                  <td>{formatearFecha(item.fechaIngreso)}</td>

                  <td>
                    <span className="device-status">
                      {item.estadoActual}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className="device-view-button"
                      onClick={() => setSeleccionado(item)}
                    >
                      <Eye size={16} />
                      Ver detalle
                    </button>
                  </td>
                </tr>
              ))}

              {dispositivosFiltrados.length === 0 && (
                <tr>
                  <td colSpan="6" className="device-empty">
                    <Monitor size={30} />
                    <strong>No se encontraron dispositivos</strong>
                    <span>
                      Registra equipos desde Ingresos o modifica los filtros.
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {seleccionado && (
        <div
          className="device-modal-overlay"
          onClick={() => setSeleccionado(null)}
        >
          <section
            className="device-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="device-modal-header">
              <div>
                <span>FICHA DE SEGUIMIENTO</span>
                <h2>{seleccionado.codigo}</h2>
              </div>

              <button
                type="button"
                onClick={() => setSeleccionado(null)}
                aria-label="Cerrar"
              >
                <X size={21} />
              </button>
            </header>

            <div className="device-modal-body">
              <section className="device-detail-section">
                <h3>
                  <Monitor size={19} />
                  Información del dispositivo
                </h3>

                <div className="device-detail-grid">
                  <div>
                    <span>Nombre</span>
                    <strong>{seleccionado.nombre}</strong>
                  </div>

                  <div>
                    <span>Categoría</span>
                    <strong>{seleccionado.categoria}</strong>
                  </div>

                  <div>
                    <span>Marca</span>
                    <strong>{seleccionado.marca || "No registrada"}</strong>
                  </div>

                  <div>
                    <span>Modelo</span>
                    <strong>{seleccionado.modelo || "No registrado"}</strong>
                  </div>

                  <div>
                    <span>Fecha de ingreso</span>
                    <strong>{formatearFecha(seleccionado.fechaIngreso)}</strong>
                  </div>

                  <div>
                    <span>Solicitud de origen</span>
                    <strong>{seleccionado.solicitudId || "No registrada"}</strong>
                  </div>

                  <div>
                    <span>Solicitante</span>
                    <strong>{seleccionado.solicitante || "No registrado"}</strong>
                  </div>

                  <div>
                    <span>Estado actual</span>
                    <strong>{seleccionado.estadoActual}</strong>
                  </div>
                </div>

                <div className="device-observations">
                  <strong>Observaciones de ingreso</strong>
                  <p>
                    {seleccionado.observaciones || "Sin observaciones"}
                  </p>
                </div>
              </section>

              <section className="device-detail-section">
                <h3>
                  <ImageIcon size={19} />
                  Fotografías de evidencia
                </h3>

                {evidencias.length > 0 ? (
                  <div className="device-evidence-grid">
                    {evidencias.map((evidencia, index) => {
                      const imagen =
                        typeof evidencia === "string"
                          ? evidencia
                          : evidencia.preview ||
                            evidencia.url ||
                            evidencia.data;

                      return imagen ? (
                        <a
                          href={imagen}
                          target="_blank"
                          rel="noreferrer"
                          key={evidencia.id || index}
                        >
                          <img
                            src={imagen}
                            alt={`Evidencia ${index + 1}`}
                          />
                        </a>
                      ) : null;
                    })}
                  </div>
                ) : (
                  <p className="device-no-data">
                    No hay fotografías de evidencia disponibles.
                  </p>
                )}
              </section>

              <section className="device-detail-section">
                <h3>
                  <ClipboardList size={19} />
                  Evaluación técnica
                </h3>

                {seleccionado.informe ? (
                  <>
                    <div className="device-report-block">
                      <strong>Inspección técnica</strong>
                      <pre>
                        {mostrarContenido(seleccionado.informe.inspeccion)}
                      </pre>
                    </div>

                    <div className="device-report-block">
                      <strong>Componentes revisados</strong>
                      <pre>
                        {mostrarContenido(seleccionado.informe.componentes)}
                      </pre>
                    </div>

                    <div className="device-report-block">
                      <strong>Diagnóstico</strong>
                      <pre>
                        {mostrarContenido(seleccionado.informe.diagnostico)}
                      </pre>
                    </div>
                  </>
                ) : (
                  <p className="device-no-data">
                    <Clock size={17} />
                    Este dispositivo todavía no tiene un informe técnico.
                  </p>
                )}
              </section>

              <section className="device-detail-section">
                <h3>
                  <FileText size={19} />
                  Destino final
                </h3>

                {seleccionado.informe?.estado === "Decisión registrada" ? (
                  <div className="device-destination">
                    <CheckCircle2 size={20} />
                    <div>
                      <strong>
                        {etiquetaDestino(seleccionado.informe.destinoFinal)}
                      </strong>
                      <p>
                        {seleccionado.informe.observacionDecision ||
                          "Sin observaciones de la decisión."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="device-no-data">
                    El destino final todavía no ha sido registrado.
                  </p>
                )}
              </section>
            </div>

            <footer className="device-modal-footer">
              <button
                type="button"
                onClick={() => setSeleccionado(null)}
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

export default Dispositivos;
