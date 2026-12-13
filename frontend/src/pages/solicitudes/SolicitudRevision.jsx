
import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "../../styles/pages/SolicitudRevision.css";

const FORMULARIO_INICIAL = {
  nombre: "",
  correo: "",
  telefono: "",
  ubicacion: "",
  tipo_equipo: "",
  marca: "",
  modelo: "",
  descripcion: "",
  problema: ""
};

function SolicitudRevision() {
  const [formulario, setFormulario] = useState(FORMULARIO_INICIAL);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState(null);
  const [evidencias, setEvidencias] = useState([]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    let valor = value;

    if (name === "nombre") {
      valor = value.replace(/[^\p{L}\s]/gu, "");
    }

    if (name === "telefono") {
      valor = value.replace(/\D/g, "").slice(0, 10);
    }

    setFormulario((anterior) => ({
      ...anterior,
      [name]: valor
    }));
  };

  const manejarEvidencias = (e) => {
    const archivos = Array.from(e.target.files || []);
    const disponibles = 5 - evidencias.length;
    const seleccionadas = archivos.slice(0, disponibles);

    if (archivos.length > disponibles) {
      setError("Puedes adjuntar un máximo de 5 fotografías.");
    } else {
      setError("");
    }

    const validas = seleccionadas.filter((archivo) => {
      const esImagen = archivo.type.startsWith("image/");
      const tamanoValido = archivo.size <= 3 * 1024 * 1024;

      if (!esImagen) {
        setError("Solo puedes seleccionar archivos de imagen.");
        return false;
      }

      if (!tamanoValido) {
        setError(`La imagen "${archivo.name}" supera el límite de 3 MB.`);
        return false;
      }

      return true;
    });

    validas.forEach((archivo) => {
      const lector = new FileReader();

      lector.onload = () => {
        setEvidencias((anteriores) => {
          if (anteriores.length >= 5) return anteriores;

          return [
            ...anteriores,
            {
              id: `${archivo.name}-${archivo.lastModified}-${Math.random()}`,
              archivo,
              vistaPrevia: lector.result
            }
          ];
        });
      };

      lector.readAsDataURL(archivo);
    });

    e.target.value = "";
  };

  const eliminarEvidencia = (id) => {
    setEvidencias((anteriores) =>
      anteriores.filter((imagen) => imagen.id !== id)
    );
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();

    setError("");
    setExito(null);

    if (!formulario.nombre.trim() || !formulario.correo.trim()) {
      setError("Completa tu nombre y correo electrónico.");
      return;
    }

    if (!/^[\p{L}\s]+$/u.test(formulario.nombre.trim())) {
      setError("El nombre solo debe contener letras y espacios.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(formulario.correo.trim())) {
      setError("Ingresa un correo electrónico válido. Ejemplo: correo@gmail.com.");
      return;
    }

    if (formulario.telefono && !/^\d{10}$/.test(formulario.telefono)) {
      setError("El teléfono debe contener exactamente 10 dígitos.");
      return;
    }

    if (!formulario.tipo_equipo || !formulario.problema.trim()) {
      setError("Selecciona el tipo de equipo y describe el problema.");
      return;
    }

    const datos = {
      nombre: formulario.nombre.trim(),
      correo: formulario.correo.trim(),
      telefono: formulario.telefono.trim(),
      ubicacion: formulario.ubicacion.trim(),
      tipo_equipo: formulario.tipo_equipo,
      marca: formulario.marca.trim(),
      modelo: formulario.modelo.trim(),
      descripcion: formulario.descripcion.trim(),
      problema: formulario.problema.trim()
    };

    try {
      setCargando(true);

      const respuesta = await api.post("/solicitudes/publicas", datos);

      setExito({
        mensaje:
          respuesta?.mensaje ||
          "Tu solicitud fue recibida correctamente.",
        numero:
          respuesta?.numero_solicitud ||
          respuesta?.id ||
          null
      });

      setFormulario({ ...FORMULARIO_INICIAL });
      setEvidencias([]);
    } catch (err) {
      setError(
        err.message ||
        "No se pudo enviar la solicitud. Intenta nuevamente."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="solicitud-page">
      <header className="solicitud-header">
        <a href="#inicio" className="inicio-logo">
          <img src="/IMG/LOGO%20.png" alt="Logo EcoRAEE Cloud" />
        </a>
        <Link to="/" className="solicitud-volver">
          <i className="fa-solid fa-arrow-left"></i>
          Volver al inicio
        </Link>
      </header>

      <section className="solicitud-contenido">
        <div className="solicitud-introduccion">

          <h1>
            Dale una segunda oportunidad
            <span> a tu equipo tecnológico.</span>
          </h1>

          <p>
            Completa el siguiente formulario para solicitar la revisión
            de tu equipo. Nuestro personal evaluará la información
            y se pondrá en contacto contigo.
          </p>

          <div className="solicitud-pasos">
            <div className="solicitud-paso">
              <span>01</span>
              <div>
                <strong>Registra tu equipo</strong>
                <small>Cuéntanos qué dispositivo necesita revisión.</small>
              </div>
            </div>

            <div className="solicitud-paso">
              <span>02</span>
              <div>
                <strong>Revisión del operador</strong>
                <small>Validaremos los datos de tu solicitud.</small>
              </div>
            </div>

            <div className="solicitud-paso">
              <span>03</span>
              <div>
                <strong>Recibe una respuesta</strong>
                <small>Te notificaremos sobre el resultado.</small>
              </div>
            </div>
          </div>
        </div>

        <div className="solicitud-formulario-card">
          <div className="solicitud-formulario-titulo">
            <span>FORMULARIO DE REGISTRO</span>
            <h2>Solicitar revisión</h2>
            <p>Los campos marcados con * son obligatorios.</p>
          </div>

          {exito && (
            <div className="solicitud-mensaje exito">
              <i className="fa-solid fa-circle-check"></i>
              <div>
                <strong>¡Solicitud recibida!</strong>
                <p>{exito.mensaje}</p>

                {exito.numero && (
                  <p>
                    Número de solicitud: <strong>{exito.numero}</strong>
                  </p>
                )}

                <small>
                  Tu solicitud queda pendiente de revisión por el operador.
                </small>
              </div>
            </div>
          )}

          {error && (
            <div className="solicitud-mensaje error">
              <i className="fa-solid fa-circle-exclamation"></i>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={manejarEnvio}>
            <div className="solicitud-seccion-titulo">
              <span>01</span>
              <h3>Datos del solicitante</h3>
            </div>

            <div className="solicitud-campo">
              <label htmlFor="nombre">Nombre completo *</label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                placeholder="Ingresa tus nombres y apellidos"
                value={formulario.nombre}
                onChange={manejarCambio}
                maxLength={100}
                required
              />
            </div>

            <div className="solicitud-grid">
              <div className="solicitud-campo">
                <label htmlFor="correo">Correo electrónico *</label>
                <input
                  id="correo"
                  name="correo"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  value={formulario.correo}
                  onChange={manejarCambio}
                  maxLength={100}
                  required
                />
              </div>

              <div className="solicitud-campo">
                <label htmlFor="telefono">Teléfono</label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  placeholder="Ej. 0991234567"
                  value={formulario.telefono}
                  onChange={manejarCambio}
                  maxLength={10}
                  inputMode="numeric"
                />
              </div>
            </div>

            <div className="solicitud-campo">
              <label htmlFor="ubicacion">Ubicación del equipo</label>
              <input
                id="ubicacion"
                name="ubicacion"
                type="text"
                placeholder="Campus, edificio o dirección"
                value={formulario.ubicacion}
                onChange={manejarCambio}
              />
            </div>

            <div className="solicitud-seccion-titulo">
              <span>02</span>
              <h3>Información del equipo</h3>
            </div>

            <div className="solicitud-campo">
              <label htmlFor="tipo_equipo">Tipo de equipo *</label>
              <select
                id="tipo_equipo"
                name="tipo_equipo"
                value={formulario.tipo_equipo}
                onChange={manejarCambio}
                required
              >
                <option value="">Selecciona un equipo</option>
                <option value="Computadora de escritorio">Computadora de escritorio</option>
                <option value="Laptop">Laptop</option>
                <option value="Monitor">Monitor</option>
                <option value="Impresora">Impresora</option>
                <option value="Teclado">Teclado</option>
                <option value="Mouse">Mouse</option>
                <option value="Tablet">Tablet</option>
                <option value="Otro">Otro</option>
              </select>
            </div>

            <div className="solicitud-grid">
              <div className="solicitud-campo">
                <label htmlFor="marca">Marca</label>
                <input
                  id="marca"
                  name="marca"
                  type="text"
                  placeholder="Ej. HP, Dell, Lenovo"
                  value={formulario.marca}
                  onChange={manejarCambio}
                />
              </div>

              <div className="solicitud-campo">
                <label htmlFor="modelo">Modelo</label>
                <input
                  id="modelo"
                  name="modelo"
                  type="text"
                  placeholder="Modelo del equipo"
                  value={formulario.modelo}
                  onChange={manejarCambio}
                />
              </div>
            </div>

            <div className="solicitud-campo">
              <label htmlFor="descripcion">Descripción del equipo</label>
              <textarea
                id="descripcion"
                name="descripcion"
                placeholder="Describe brevemente el equipo..."
                value={formulario.descripcion}
                onChange={manejarCambio}
                rows={3}
              />
            </div>

            <div className="solicitud-campo">
              <label htmlFor="problema">¿Qué problema presenta? *</label>
              <textarea
                id="problema"
                name="problema"
                placeholder="Describe las fallas o el motivo por el que solicitas la revisión..."
                value={formulario.problema}
                onChange={manejarCambio}
                rows={4}
                required
              />
            </div>

            <div className="solicitud-campo solicitud-evidencias">
              <label htmlFor="evidencias">Fotografías del dispositivo</label>

              <p>
                Adjunta fotografías que permitan observar el estado actual
                del equipo. Puedes seleccionar hasta 5 imágenes.
              </p>

              <label htmlFor="evidencias" className="evidencias-selector">
                <i className="fa-solid fa-cloud-arrow-up"></i>
                <strong>Seleccionar fotografías</strong>
                <span>JPG, PNG o WEBP · Máximo 3 MB por imagen</span>
              </label>

              <input
                id="evidencias"
                type="file"
                accept="image/*"
                multiple
                onChange={manejarEvidencias}
                hidden
              />

              {evidencias.length > 0 && (
                <div className="evidencias-grid">
                  {evidencias.map((imagen) => (
                    <div className="evidencia-item" key={imagen.id}>
                      <img
                        src={imagen.vistaPrevia}
                        alt={`Evidencia: ${imagen.archivo.name}`}
                      />

                      <button
                        type="button"
                        onClick={() => eliminarEvidencia(imagen.id)}
                        aria-label={`Eliminar ${imagen.archivo.name}`}
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>

                      <span>{imagen.archivo.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="solicitud-aviso">
              <i className="fa-solid fa-circle-info"></i>
              <p>
                Tu solicitud será recibida como pendiente. El operador
                revisará la información antes de aceptar el ingreso
                del equipo al proceso EcoRAEE.
              </p>
            </div>

            <button
              type="submit"
              className="solicitud-enviar"
              disabled={cargando}
            >
              {cargando ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin"></i>
                  Enviando solicitud...
                </>
              ) : (
                <>
                  Enviar solicitud
                  <i className="fa-solid fa-arrow-right"></i>
                </>
              )}
            </button>
          </form>
        </div>
      </section>

      <footer className="solicitud-footer">
        <p>
          ECORAEE  | Ciencia y control para el renacer tecnológico.
        </p>
      </footer>
    </main>
  );
}

export default SolicitudRevision;
