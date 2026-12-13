import "../../styles/pages/Transferencias.css";
import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Package,
  CheckCircle2,
  Clock3,
  Search,
  ClipboardList
} from "lucide-react";

const INFORMES_KEY = "ecoraee_informes_tecnicos";
const INGRESOS_KEY = "ecoraee_ingresos_dispositivos";

const CENTROS_KEY = "ecoraee_centros_acopio";

const CENTROS_INICIALES = [
  { id: 1, name: "Centro de Acopio Principal" },
  { id: 2, name: "Centro de Acopio Secundario" }
];

function cargarCentros() {
  try {
    const datos = JSON.parse(
      localStorage.getItem(CENTROS_KEY) || "null"
    );

    return Array.isArray(datos) ? datos : CENTROS_INICIALES;
  } catch (error) {
    console.error("Error al cargar centros:", error);
    return CENTROS_INICIALES;
  }
}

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

function Transferencias() {
  const [informes, setInformes] = useState(cargarInformes);
  const [busqueda, setBusqueda] = useState("");
  const [seleccionado, setSeleccionado] = useState(null);
  const [centros, setCentros] = useState(cargarCentros);

  const [fecha, setFecha] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [destino, setDestino] = useState("");
  const [responsable, setResponsable] = useState("");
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
  useEffect(() => {
  const actualizarCentros = () => {
    setCentros(cargarCentros());
  };

  window.addEventListener(
    "ecoraee-centros-actualizados",
    actualizarCentros
  );

  window.addEventListener("storage", actualizarCentros);
  window.addEventListener("focus", actualizarCentros);

  return () => {
    window.removeEventListener(
      "ecoraee-centros-actualizados",
      actualizarCentros
    );

    window.removeEventListener("storage", actualizarCentros);
    window.removeEventListener("focus", actualizarCentros);
  };
}, []);

  const elegibles = informes.filter(
    (informe) =>
      informe.estado === "Decisión registrada" &&
      informe.destinoFinal === "REASIGNACION" &&
      !informe.transferencia
  );

  const transferenciasRegistradas = informes.filter(
    (informe) => Boolean(informe.transferencia)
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

  const centrosDestino = centros
  .map((centro) => centro.name)
  .filter((nombre) =>
    seleccionado
      ? nombre !== seleccionado.centro
      : true
  );

  function limpiarFormulario() {
    setSeleccionado(null);
    setFecha(new Date().toISOString().slice(0, 10));
    setDestino("");
    setResponsable("");
    setObservaciones("");
  }

  function registrarTransferencia(e) {
    e.preventDefault();

    if (
      !seleccionado ||
      !destino ||
      !responsable.trim()
    ) {
      window.alert("Completa los datos obligatorios.");
      return;
    }

    const actual = informes.find(
      (informe) => informe.id === seleccionado.id
    );

    if (
      !actual ||
      actual.estado !== "Decisión registrada" ||
      actual.destinoFinal !== "REASIGNACION" ||
      actual.transferencia
    ) {
      window.alert(
        "Este dispositivo ya no está disponible para transferencia."
      );
      limpiarFormulario();
      return;
    }

    const origen = actual.centro || "Centro no especificado";

    if (origen === destino) {
      window.alert(
        "El centro de destino debe ser diferente al centro de origen."
      );
      return;
    }

    const actualizados = informes.map((informe) => {
      if (informe.id !== seleccionado.id) return informe;

      return {
        ...informe,
        transferencia: {
          origen,
          destino,
          fecha,
          responsable: responsable.trim(),
          observaciones: observaciones.trim(),
          registradoEn: new Date().toISOString()
        }
      };
    });

    
    try {
      const dispositivos = JSON.parse(
        localStorage.getItem(INGRESOS_KEY) || "[]"
      );

      const indiceDispositivo = dispositivos.findIndex(
        (dispositivo) =>
          dispositivo.codigo === actual.codigoDispositivo
      );

      if (indiceDispositivo === -1) {
        window.alert(
          "No se encontró el dispositivo en el inventario."
        );
        return;
      }

      const dispositivoActual = dispositivos[indiceDispositivo];

      const movimiento = {
        tipo: "TRANSFERENCIA",
        origen,
        destino,
        fecha,
        responsable: responsable.trim(),
        observaciones: observaciones.trim(),
        registradoEn: new Date().toISOString()
      };

      const dispositivosActualizados = [...dispositivos];

      dispositivosActualizados[indiceDispositivo] = {
        ...dispositivoActual,
        ubicacionActual: destino,
        movimientos: [
        ...(Array.isArray(dispositivoActual.movimientos)
          ? dispositivoActual.movimientos
          : []),
        movimiento
        ]
      };

      localStorage.setItem(
        INGRESOS_KEY,
        JSON.stringify(dispositivosActualizados)
      );

      localStorage.setItem(
        INFORMES_KEY,
        JSON.stringify(actualizados)
      );

      setInformes(actualizados);
      limpiarFormulario();

      window.dispatchEvent(
        new Event("ecoraee-ingresos-actualizados")
      );

      window.dispatchEvent(
        new Event("ecoraee-informes-actualizados")
      );

      window.alert(
        "Transferencia registrada y ubicación actualizada correctamente."
      );
    } catch (error) {
      console.error("Error al registrar transferencia:", error);
      window.alert("No se pudo registrar la transferencia.");
    }

  }

  return (
    <main className="dashboard transfers-page">
      <header className="page-heading">
        <div>
          <h1>Transferencias de dispositivos</h1>
          <p>
            Control de movimientos de equipos autorizados para reasignación
            entre centros de acopio.
          </p>
        </div>
      </header>

      <section className="dashboard-cards">
        <article className="content-card">
          <Package size={22} />
          <h3>Disponibles para transferencia</h3>
          <h2>{elegibles.length}</h2>
        </article>

        <article className="content-card">
          <CheckCircle2 size={22} />
          <h3>Transferencias registradas</h3>
          <h2>{transferenciasRegistradas.length}</h2>
        </article>
      </section>

      <section className="content-card">
        <h3>
          <ClipboardList size={20} />
          Equipos autorizados para reasignación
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
                <th>Centro de origen</th>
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
                      onClick={() => {
                        setSeleccionado(informe);
                        setDestino("");
                      }}
                    >
                      <ArrowLeftRight size={16} />
                      Transferir
                    </button>
                  </td>
                </tr>
              ))}

              {filtrados.length === 0 && (
                <tr>
                  <td colSpan="5">
                    No hay dispositivos disponibles para transferencia.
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
            <ArrowLeftRight size={20} />
            Registrar transferencia
          </h3>

          <p>
            <strong>Código:</strong> {seleccionado.codigoDispositivo}
          </p>

          <p>
            <strong>Equipo:</strong> {seleccionado.dispositivo}
          </p>

          <p>
            <strong>Centro de origen:</strong>{" "}
            {seleccionado.centro || "Centro no especificado"}
          </p>

          <form
            onSubmit={registrarTransferencia}
            className="form-grid"
          >
            <label>
              Fecha de transferencia
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                required
              />
            </label>

            <label>
              Centro de destino
              <select
                value={destino}
                onChange={(e) => setDestino(e.target.value)}
                required
              >
                <option value="">Selecciona un centro</option>
                {centrosDestino.map((centro) => (
                  <option key={centro} value={centro}>
                    {centro}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Responsable de la transferencia
              <input
                type="text"
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
                placeholder="Nombre del responsable"
                required
              />
            </label>

            <label>
              Observaciones
              <textarea
                rows={3}
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                placeholder="Detalles adicionales del traslado..."
              />
            </label>

            <div>
              <button type="submit" className="primary-button">
                <CheckCircle2 size={17} />
                Confirmar transferencia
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
          Historial de transferencias
        </h3>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Dispositivo</th>
                <th>Origen</th>
                <th>Destino</th>
                <th>Fecha</th>
                <th>Responsable</th>
              </tr>
            </thead>

            <tbody>
              {transferenciasRegistradas.map((informe) => (
                <tr key={informe.id}>
                  <td>{informe.codigoDispositivo}</td>
                  <td>{informe.dispositivo}</td>
                  <td>{informe.transferencia.origen}</td>
                  <td>{informe.transferencia.destino}</td>
                  <td>{informe.transferencia.fecha}</td>
                  <td>{informe.transferencia.responsable}</td>
                </tr>
              ))}

              {transferenciasRegistradas.length === 0 && (
                <tr>
                  <td colSpan="6">
                    Todavía no existen transferencias registradas.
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
export default Transferencias;