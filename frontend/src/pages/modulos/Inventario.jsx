
import { useMemo, useState, useEffect } from "react";
import {
  Package,
  Search,
  Monitor,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Tag
} from "lucide-react";

const INGRESOS_KEY = "ecoraee_ingresos_dispositivos";

function Inventario() {
  const [dispositivos, setDispositivos] = useState(() => {
    try {
      const guardados = localStorage.getItem(INGRESOS_KEY);
      return guardados ? JSON.parse(guardados) : [];
    } catch {
      return [];
    }
  });

  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("Todos");


  useEffect(() => {
    const actualizarInventario = () => {
      try {
        const guardados = localStorage.getItem(INGRESOS_KEY);
        const datos = guardados ? JSON.parse(guardados) : [];

        setDispositivos(Array.isArray(datos) ? datos : []);
      } catch (error) {
        console.error("Error al cargar inventario:", error);
        setDispositivos([]);
      }
    };

    actualizarInventario();

    window.addEventListener("storage", actualizarInventario);
    window.addEventListener("focus", actualizarInventario);

    return () => {
      window.removeEventListener("storage", actualizarInventario);
      window.removeEventListener("focus", actualizarInventario);
    };
  }, []);

  
  const filtrados = useMemo(() => {
    const texto = busqueda.toLowerCase().trim();

    return dispositivos.filter((item) => {
      const coincideTexto = [
        item.codigo,
        item.nombre,
        item.categoria,
        item.marca,
        item.modelo,
        item.solicitudId
      ]
        .join(" ")
        .toLowerCase()
        .includes(texto);

      const coincideEstado =
        filtro === "Todos" || item.condicion === filtro;

      return coincideTexto && coincideEstado;
    });
  }, [dispositivos, busqueda, filtro]);

  const pendientes = dispositivos.filter(
    (item) => item.condicion === "Pendiente de evaluación"
  ).length;

  const almacenados = dispositivos.filter(
    (item) => item.condicion === "Almacenado"
  ).length;

  const danados = dispositivos.filter(
    (item) => item.condicion === "Dañado"
  ).length;

  return (
    <main className="dashboard inventory-page">
      <header className="page-heading">
        <div>
          <span className="inventory-eyebrow">CONTROL DE EXISTENCIAS</span>
          <h1>Inventario de dispositivos</h1>
          <p>
            Consulta los equipos registrados individualmente en EcoRAEE Cloud.
          </p>
        </div>
      </header>

      <section className="inventory-stats">
        <article className="inventory-stat">
          <div className="inventory-stat-icon blue">
            <Package size={22} />
          </div>
          <div>
            <span>Total de dispositivos</span>
            <strong>{dispositivos.length}</strong>
          </div>
        </article>

        <article className="inventory-stat">
          <div className="inventory-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Pendientes de evaluación</span>
            <strong>{pendientes}</strong>
          </div>
        </article>

        <article className="inventory-stat">
          <div className="inventory-stat-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span>Almacenados</span>
            <strong>{almacenados}</strong>
          </div>
        </article>

        <article className="inventory-stat">
          <div className="inventory-stat-icon red">
            <AlertTriangle size={22} />
          </div>
          <div>
            <span>Con daños registrados</span>
            <strong>{danados}</strong>
          </div>
        </article>
      </section>

      <section className="content-card inventory-content">
        <header className="inventory-toolbar">
          <div>
            <h3>
              <Monitor size={19} />
              Dispositivos registrados
            </h3>
            <p>Un registro por cada equipo recibido.</p>
          </div>

          <div className="inventory-filters">
            <label className="inventory-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Buscar dispositivo o código..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </label>

            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
            >
              <option value="Todos">Todas las condiciones</option>
              <option value="Pendiente de evaluación">
                Pendiente de evaluación
              </option>
              <option value="Almacenado">Almacenado</option>
              <option value="Dañado">Dañado</option>
            </select>
          </div>
        </header>

        <div className="inventory-table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Código RAEE</th>
                <th>Dispositivo</th>
                <th>Categoría</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Solicitud</th>
                <th>Fecha de ingreso</th>
                <th>Condición</th>
              </tr>
            </thead>

            <tbody>
              {filtrados.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong className="inventory-code">
                      <Tag size={14} />
                      {item.codigo}
                    </strong>
                  </td>
                  <td>{item.nombre}</td>
                  <td>{item.categoria}</td>
                  <td>{item.marca || "No registrada"}</td>
                  <td>{item.modelo || "No registrado"}</td>
                  <td>{item.solicitudId}</td>
                  <td>{item.fechaIngreso}</td>
                  <td>
                    <span className={`inventory-condition ${
                      item.condicion === "Almacenado"
                        ? "stored"
                        : item.condicion === "Dañado"
                          ? "damaged"
                          : "pending"
                    }`}>
                      {item.condicion}
                    </span>
                  </td>
                </tr>
              ))}

              {filtrados.length === 0 && (
                <tr>
                  <td colSpan="8" className="inventory-empty">
                    {dispositivos.length === 0
                      ? "Todavía no existen dispositivos registrados. Registra equipos desde el módulo Ingresos."
                      : "No se encontraron dispositivos con esos criterios."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="inventory-footer">
          <span>
            Mostrando {filtrados.length} de {dispositivos.length} dispositivos
          </span>
          <span>Fuente: registros de Ingresos</span>
        </footer>
      </section>
    </main>
  );
}

export default Inventario;
