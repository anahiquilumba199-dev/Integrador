import "../../styles/pages/MiHistorial.css";
import { useEffect, useMemo, useState } from "react";
import {
  History,
  ClipboardCheck,
  FlaskConical,
  Search,
  CalendarDays,
  Monitor,
  Eye,
  X,
  User
} from "lucide-react";
import { useAuth } from "../../context/useAuth";

const INFORMES_KEY = "ecoraee_informes_tecnicos";
const TRATAMIENTOS_KEY = "ecoraee_tratamientos_tecnico";

function leerStorage(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function MiHistorial() {
  const { usuario } = useAuth();
  const [informes, setInformes] = useState(() => leerStorage(INFORMES_KEY));
  const [tratamientos, setTratamientos] = useState(() => leerStorage(TRATAMIENTOS_KEY));
  const [busqueda, setBusqueda] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("Todos");
  const [seleccionado, setSeleccionado] = useState(null);

  useEffect(() => {
    const actualizar = () => {
      setInformes(leerStorage(INFORMES_KEY));
      setTratamientos(leerStorage(TRATAMIENTOS_KEY));
    };

    window.addEventListener("storage", actualizar);
    window.addEventListener("ecoraee-informes-actualizados", actualizar);
    window.addEventListener("ecoraee-tratamientos-actualizados", actualizar);
    window.addEventListener("focus", actualizar);

    return () => {
      window.removeEventListener("storage", actualizar);
      window.removeEventListener("ecoraee-informes-actualizados", actualizar);
      window.removeEventListener("ecoraee-tratamientos-actualizados", actualizar);
      window.removeEventListener("focus", actualizar);
    };
  }, []);

  const movimientos = useMemo(() => {
    const correo = (usuario?.email || "").toLowerCase();
    const nombre = (usuario?.nombre || "").toLowerCase();

    const misInformes = informes
      .filter((item) => {
        if (!item.correoTecnico && !item.responsableTecnico) return false;

        return (
          (item.correoTecnico || "").toLowerCase() === correo ||
          (item.responsableTecnico || "").toLowerCase() === nombre
        );
      })
      .map((item) => ({
        id: item.id,
        tipo: "Diagnóstico técnico",
        dispositivo: item.dispositivo || "Dispositivo",
        codigo: item.codigoDispositivo || "Sin código",
        fecha: item.fechaFinalizacion || item.fecha || "",
        estado: item.estado || "Registrado",
        detalle: item.diagnostico?.observaciones ||
          item.diagnostico?.resultado ||
          "Diagnóstico técnico registrado",
        responsable: item.responsableTecnico || usuario?.nombre
      }));

    const misTratamientos = tratamientos
      .filter((item) => {
        if (item.correoTecnico) {
          return item.correoTecnico.toLowerCase() === correo;
        }

        return Boolean(item.responsable) &&
          item.responsable.toLowerCase() === nombre;
      })
      .map((item) => ({
        id: item.id,
        tipo: "Tratamiento",
        dispositivo: item.nombreDispositivo || item.dispositivo || "Dispositivo",
        codigo: item.dispositivo || "Sin código",
        fecha: item.fechaRegistro || item.fechaInicio || "",
        estado: item.estado || "Registrado",
        detalle: item.descripcion || item.resultado || "Tratamiento registrado",
        responsable: item.responsable || usuario?.nombre
      }));

    return [...misInformes, ...misTratamientos].sort(
      (a, b) => new Date(b.fecha || 0) - new Date(a.fecha || 0)
    );
  }, [informes, tratamientos, usuario]);

  const movimientosFiltrados = movimientos.filter((item) => {
    const texto = [
      item.codigo,
      item.dispositivo,
      item.tipo,
      item.estado
    ].join(" ").toLowerCase();

    const coincideBusqueda = texto.includes(busqueda.toLowerCase());
    const coincideTipo =
      tipoFiltro === "Todos" || item.tipo === tipoFiltro;

    return coincideBusqueda && coincideTipo;
  });

  const fechaLegible = (fecha) => {
    if (!fecha) return "Sin fecha";
    const valor = new Date(fecha);
    return Number.isNaN(valor.getTime())
      ? fecha
      : valor.toLocaleString("es-EC");
  };

  return (
    <main className="dashboard my-history-page">
      <div className="page-heading">
        <div>
          <h1>Mi historial</h1>
          <p>Consulta los diagnósticos y tratamientos que has realizado.</p>
        </div>
        <History size={30} />
      </div>

      <div className="content-card">
        <div className="history-toolbar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="search"
              placeholder="Buscar por código, dispositivo o estado..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <select
            value={tipoFiltro}
            onChange={(e) => setTipoFiltro(e.target.value)}
          >
            <option value="Todos">Todos los registros</option>
            <option value="Diagnóstico técnico">Diagnósticos</option>
            <option value="Tratamiento">Tratamientos</option>
          </select>
        </div>

        <div className="history-summary">
          <div>
            <History size={20} />
            <span>Mis registros</span>
            <strong>{movimientos.length}</strong>
          </div>
          <div>
            <ClipboardCheck size={20} />
            <span>Diagnósticos</span>
            <strong>{movimientos.filter((m) => m.tipo === "Diagnóstico técnico").length}</strong>
          </div>
          <div>
            <FlaskConical size={20} />
            <span>Tratamientos</span>
            <strong>{movimientos.filter((m) => m.tipo === "Tratamiento").length}</strong>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Dispositivo</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {movimientosFiltrados.map((item) => (
                <tr key={`${item.tipo}-${item.id}`}>
                  <td>
                    <span className="history-type">
                      {item.tipo === "Tratamiento"
                        ? <FlaskConical size={16} />
                        : <ClipboardCheck size={16} />}
                      {item.tipo}
                    </span>
                  </td>
                  <td>
                    <strong>{item.dispositivo}</strong>
                    <small>{item.codigo}</small>
                  </td>
                  <td>{fechaLegible(item.fecha)}</td>
                  <td>{item.estado}</td>
                  <td>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setSeleccionado(item)}
                    >
                      <Eye size={16} /> Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {movimientosFiltrados.length === 0 && (
            <div className="empty-state">
              <History size={35} />
              <h3>No hay registros para mostrar</h3>
              <p>Cuando completes diagnósticos o tratamientos, aparecerán aquí.</p>
            </div>
          )}
        </div>
      </div>

      {seleccionado && (
        <div className="modal-overlay" onClick={() => setSeleccionado(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Detalle del registro</h2>
                <p>{seleccionado.tipo}</p>
              </div>
              <button
                type="button"
                className="btn-icon"
                onClick={() => setSeleccionado(null)}
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
            </div>

            <div className="history-detail">
              <p><Monitor size={17} /> <strong>Dispositivo:</strong> {seleccionado.dispositivo}</p>
              <p><strong>Código:</strong> {seleccionado.codigo}</p>
              <p><CalendarDays size={17} /> <strong>Fecha:</strong> {fechaLegible(seleccionado.fecha)}</p>
              <p><User size={17} /> <strong>Responsable:</strong> {seleccionado.responsable}</p>
              <p><strong>Estado:</strong> {seleccionado.estado}</p>
              <div>
                <strong>Detalle:</strong>
                <p>{seleccionado.detalle}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default MiHistorial;
