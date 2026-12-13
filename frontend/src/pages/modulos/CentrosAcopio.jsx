import "../../styles/pages/CentrosAcopio.css";
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Building2,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  MapPin,
  Package
} from "lucide-react";

const CENTROS_KEY = "ecoraee_centros_acopio";
const INFORMES_KEY = "ecoraee_informes_tecnicos";

const CENTROS_INICIALES = [
  {
    id: 1,
    name: "Centro de Acopio Principal",
    location: "Edificio administrativo",
    capacity: "500"
  },
  {
    id: 2,
    name: "Centro de Acopio Secundario",
    location: "Laboratorio de sistemas",
    capacity: "250"
  }
];

function cargarCentros() {
  try {
    const guardados = localStorage.getItem(CENTROS_KEY);

    if (guardados === null) {
      return CENTROS_INICIALES;
    }

    const datos = JSON.parse(guardados);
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

function CentrosAcopio() {
  const [centers, setCenters] = useState(cargarCentros);
  const [busqueda, setBusqueda] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editando, setEditando] = useState(null);

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(CENTROS_KEY, JSON.stringify(centers));
      window.dispatchEvent(new Event("ecoraee-centros-actualizados"));
    } catch (error) {
      console.error("Error al guardar centros:", error);
      window.alert("No se pudieron guardar los centros.");
    }
  }, [centers]);

  useEffect(() => {
    const actualizar = () => {
      setCenters(cargarCentros());
    };

    window.addEventListener("storage", actualizar);
    window.addEventListener("focus", actualizar);

    return () => {
      window.removeEventListener("storage", actualizar);
      window.removeEventListener("focus", actualizar);
    };
  }, []);

  const centrosFiltrados = useMemo(() => {
    const termino = busqueda.toLowerCase().trim();

    return centers.filter((center) =>
      `${center.name} ${center.location}`
        .toLowerCase()
        .includes(termino)
    );
  }, [centers, busqueda]);

  function limpiarFormulario() {
    setName("");
    setLocation("");
    setCapacity("");
    setEditando(null);
    setShowForm(false);
  }

  function abrirNuevo() {
    limpiarFormulario();
    setShowForm(true);
  }

  function abrirEdicion(center) {
    setEditando(center.id);
    setName(center.name);
    setLocation(center.location);
    setCapacity(String(center.capacity).replace(/[^\d.]/g, ""));
    setShowForm(true);
  }

  function guardarCentro(e) {
    e.preventDefault();

    const nombre = name.trim();
    const ubicacion = location.trim();
    const capacidad = Number(capacity);

    if (!nombre || !ubicacion || !Number.isFinite(capacidad) || capacidad <= 0) {
      window.alert("Completa todos los campos con datos válidos.");
      return;
    }

    const nombreDuplicado = centers.some(
      (center) =>
        center.name.toLowerCase() === nombre.toLowerCase() &&
        center.id !== editando
    );

    if (nombreDuplicado) {
      window.alert("Ya existe un centro con ese nombre.");
      return;
    }

    if (editando !== null) {
      const anterior = centers.find((center) => center.id === editando);

      const actualizados = centers.map((center) =>
        center.id === editando
          ? {
              ...center,
              name: nombre,
              location: ubicacion,
              capacity: String(capacidad)
            }
          : center
      );

      setCenters(actualizados);

      // Mantener actualizados los nombres en los informes e historial.
      if (anterior && anterior.name !== nombre) {
        const informes = cargarInformes();

        const informesActualizados = informes.map((informe) => ({
          ...informe,
          centro:
            informe.centro === anterior.name
              ? nombre
              : informe.centro,
          transferencia: informe.transferencia
            ? {
                ...informe.transferencia,
                origen:
                  informe.transferencia.origen === anterior.name
                    ? nombre
                    : informe.transferencia.origen,
                destino:
                  informe.transferencia.destino === anterior.name
                    ? nombre
                    : informe.transferencia.destino
              }
            : informe.transferencia
        }));

        localStorage.setItem(
          INFORMES_KEY,
          JSON.stringify(informesActualizados)
        );
      }

      window.alert("Centro actualizado correctamente.");
    } else {
      setCenters((actuales) => [
        ...actuales,
        {
          id: Date.now(),
          name: nombre,
          location: ubicacion,
          capacity: String(capacidad)
        }
      ]);

      window.alert("Centro registrado correctamente.");
    }

    limpiarFormulario();
  }

  function eliminarCentro(center) {
    const informes = cargarInformes();

    const estaEnUso = informes.some(
      (informe) =>
        informe.centro === center.name ||
        informe.transferencia?.origen === center.name ||
        informe.transferencia?.destino === center.name
    );

    if (estaEnUso) {
      window.alert(
        "No se puede eliminar este centro porque está relacionado con dispositivos o transferencias registradas."
      );
      return;
    }

    const confirmar = window.confirm(
      `¿Deseas eliminar el centro "${center.name}"?`
    );

    if (!confirmar) return;

    setCenters((actuales) =>
      actuales.filter((item) => item.id !== center.id)
    );
  }

  return (
    <main className="dashboard centers-page">
      <header className="page-heading">
        <div>
          <h1>Centros de acopio</h1>
          <p>
            Administración de los lugares de recepción y almacenamiento de RAEE.
          </p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={abrirNuevo}
        >
          <Plus size={18} />
          Nuevo centro
        </button>
      </header>

      {showForm && (
        <form
          className="content-card form-grid"
          onSubmit={guardarCentro}
        >
          <div className="page-heading">
            <h3>
              {editando !== null
                ? "Editar centro de acopio"
                : "Registrar centro de acopio"}
            </h3>

            <button
              type="button"
              className="secondary-button"
              onClick={limpiarFormulario}
            >
              <X size={17} />
              Cerrar
            </button>
          </div>

          <label>
            Nombre del centro
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Centro de Acopio Norte"
              maxLength={100}
              required
            />
          </label>

          <label>
            Ubicación
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Edificio o dirección"
              maxLength={150}
              required
            />
          </label>

          <label>
            Capacidad en kg
            <input
              type="number"
              min="1"
              step="0.01"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              placeholder="Ej. 500"
              required
            />
          </label>

          <div>
            <button type="submit" className="primary-button">
              <Save size={17} />
              {editando !== null ? "Guardar cambios" : "Registrar centro"}
            </button>
          </div>
        </form>
      )}

      <section className="content-card">
        <div className="table-toolbar">
          <h3>
            <Building2 size={20} />
            Centros registrados ({centers.length})
          </h3>

          <label>
            <Search size={17} />
            <input
              type="search"
              placeholder="Buscar por nombre o ubicación..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </label>
        </div>

        <div className="cards-list">
          {centrosFiltrados.map((center) => (
            <article className="content-card center-card" key={center.id}>
              <Building2 size={28} />

              <h3>{center.name}</h3>

              <p>
                <MapPin size={16} />
                Ubicación: {center.location}
              </p>

              <p>
                <Package size={16} />
                Capacidad: {center.capacity} kg
              </p>

              <div className="center-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => abrirEdicion(center)}
                >
                  <Pencil size={16} />
                  Editar
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => eliminarCentro(center)}
                >
                  <Trash2 size={16} />
                  Eliminar
                </button>
              </div>
            </article>
          ))}

          {centrosFiltrados.length === 0 && (
            <p className="device-empty">
              No se encontraron centros de acopio.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

export default CentrosAcopio;
