
import { useEffect, useState } from "react";
import {
  ArrowUpFromLine,
  Package,
  CheckCircle2,
  Clock3,
  Search,
  ClipboardList
} from "lucide-react";

const INFORMES_KEY = "ecoraee_informes_tecnicos";

function cargarInformes() {
  try {
    const datos = JSON.parse(
      localStorage.getItem(INFORMES_KEY) || "[]"
    );

    return Array.isArray(datos) ? datos : [];
  } catch (error) {
    console.error("Error al cargar informes:", error);
    return [];
  }
}

function Salidas() {
  const [informes, setInformes] = useState(cargarInformes);
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState(null);

  const [fecha, setFecha] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [responsable, setResponsable] = useState("");
  const [dependencia, setDependencia] = useState("");
  const [observaciones, setObservaciones] = useState("");

  useEffect(() => {
    const actualizar = () => setInformes(cargarInformes());

    window.addEventListener("storage", actualizar);
    window.addEventListener("focus", actualizar);

    return () => {
      window.removeEventListener("storage", actualizar);
      window.removeEventListener("focus", actualizar);
    };
  }, []);

  const elegibles = informes.filter(
    (informe) =>
      informe.estado === "Decisión registrada" &&
      informe.destinoFinal === "REUTILIZACION" &&
      !informe.salida
  );

  const salidasRegistradas = informes.filter(
    (informe) => Boolean(informe.salida)
  );

  const filtrados = elegibles.filter((informe) =>
    [
      informe.codigoDispositivo,
      informe.dispositivo,
      informe.centro
    ]
      .join(" ")
      .toLowerCase()
      .includes(busqueda.toLowerCase().trim())
  );

  function limpiarFormulario() {
    setSeleccionado(null);
    setResponsable("");
    setDependencia("");
    setObservaciones("");
    setFecha(new Date().toISOString().slice(0, 10));
  }

  function registrarSalida(e) {
    e.preventDefault();

    if (!seleccionado || !responsable.trim() || !dependencia.trim()) {
      window.alert("Completa los datos obligatorios.");
      return;
    }

    const actual = informes.find(
      (informe) => informe.id === seleccionado.id
    );

    if (
      !actual ||
      actual.estado !== "Decisión registrada" ||
      actual.destinoFinal !== "REUTILIZACION" ||
      actual.salida
    ) {
      window.alert("Este dispositivo ya no está disponible para salida.");
      return;
    }

    const actualizados = informes.map((informe) => {
      if (informe.id !== seleccionado.id) return informe;

      return {
        ...informe,
        salida: {
          fecha,
          responsable: responsable.trim(),
          dependencia: dependencia.trim(),
          observaciones: observaciones.trim(),
          registradoEn: new Date().toISOString()
        }
      };
    });

    try {
      localStorage.setItem(
        INFORMES_KEY,
        JSON.stringify(actualizados)
      );

      setInformes(actualizados);
      limpiarFormulario();

      window.alert("Salida registrada correctamente.");
    } catch (error) {
      console.error("Error al registrar salida:", error);
      window.alert("No se pudo registrar la salida.");
    }
  }

  return (
    <main className="dashboard">
      <header className="page-heading">
        <div>
          <h1>Salidas de dispositivos</h1>
          <p>
            Registro y control de equipos autorizados para reutilización.
          </p>
        </div>
      </header>

      <section className="dashboard-cards">
        <article className="content-card">
          <Package size={22} />
          <h3>Disponibles para salida</h3>
          <h2>{elegibles.length}</h2>
        </article>

        <article className="content-card">
          <CheckCircle2 size={22} />
          <h3>Salidas registradas</h3>
          <h2>{salidasRegistradas.length}</h2>
        </article>
      </section>

      <section className="content-card">
        <h3>
          <ClipboardList size={20} />
          Equipos autorizados para reutilización
        </h3>

        <label>
          <Search size={17} />
          <input
            type="search"
            placeholder="Buscar por código o dispositivo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </label>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Dispositivo</th>
                <th>Centro</th>
                <th>Fecha del informe</th>
                <th>Acción</th>
              </tr>
            </thead>

            <tbody>
              {filtrados.map((informe) => (
                <tr key={informe.id}>
                  <td>{informe.codigoDispositivo}</td>
                  <td>{informe.dispositivo}</td>
                  <td>{informe.centro || "No especificado"}</td>
                  <td>{informe.fecha}</td>
                  <td>
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => setSeleccionado(informe)}
                    >
                      <ArrowUpFromLine size={16} />
                      Registrar salida
                    </button>
                  </td>
                </tr>
              ))}

              {filtrados.length === 0 && (
                <tr>
                  <td colSpan="5">
                    No hay dispositivos disponibles para salida.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {seleccionado && (
        <section className="content-card">
          <h3>
            <ArrowUpFromLine size={20} />
            Registrar salida del dispositivo
          </h3>

          <p>
            <strong>Código:</strong> {seleccionado.codigoDispositivo}
          </p>

          <p>
            <strong>Equipo:</strong> {seleccionado.dispositivo}
          </p>

          <form onSubmit={registrarSalida} className="form-grid">
            <label>
              Fecha de salida
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                required
              />
            </label>

            <label>
              Persona que recibe
              <input
                type="text"
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
                placeholder="Nombre del responsable"
                required
              />
            </label>

            <label>
              Área o dependencia de destino
              <input
                type="text"
                value={dependencia}
                onChange={(e) => setDependencia(e.target.value)}
                placeholder="Área o institución receptora"
                required
              />
            </label>

            <label>
              Observaciones
              <textarea
                rows={3}
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Detalles adicionales de la entrega..."
              />
            </label>

            <div>
              <button type="submit" className="primary-button">
                <CheckCircle2 size={17} />
                Confirmar salida
              </button>

              <button
                type="button"
                className="secondary-button"
                onClick={limpiarFormulario}
              >
                Cancelar
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="content-card">
        <h3>
          <Clock3 size={20} />
          Historial de salidas
        </h3>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Dispositivo</th>
                <th>Fecha</th>
                <th>Recibido por</th>
                <th>Dependencia</th>
              </tr>
            </thead>

            <tbody>
              {salidasRegistradas.map((informe) => (
                <tr key={informe.id}>
                  <td>{informe.codigoDispositivo}</td>
                  <td>{informe.dispositivo}</td>
                  <td>{informe.salida.fecha}</td>
                  <td>{informe.salida.responsable}</td>
                  <td>{informe.salida.dependencia}</td>
                </tr>
              ))}

              {salidasRegistradas.length === 0 && (
                <tr>
                  <td colSpan="5">
                    Todavía no existen salidas registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default Salidas;
