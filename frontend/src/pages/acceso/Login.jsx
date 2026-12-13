
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import "../../styles/pages/Login.css";

export default function Login() {
  const navigate = useNavigate();

  const { login, usuario, autenticado } = useAuth();

  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  // Si ya existe una sesión, ir al panel
  useEffect(() => {
    if (autenticado && usuario) {
      navigate("/dashboard", { replace: true });
    }
  }, [autenticado, usuario, navigate]);

  // Procesar inicio de sesión
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!correo.trim() || !password) {
      setError("Ingresa tu correo electrónico y contraseña.");
      return;
    }

    try {
      setCargando(true);

      const resultado = await login(correo.trim(), password);

      // Validar resultado del contexto
      if (!resultado?.success) {
        setError(
          resultado?.message || "Correo o contraseña incorrectos."
        );
        return;
      }

      const rol = resultado.usuario?.rol;

      if (!rol) {
        setError("No se pudo identificar el rol de tu cuenta.");
        return;
      }

      // Los tres roles ingresan por /dashboard.
      // App.jsx identifica el rol y muestra el panel correspondiente.
      navigate("/dashboard", { replace: true });

    } catch (err) {
      console.error("Error al iniciar sesión:", err);

      setError(
        err?.message ||
        "No se pudo iniciar sesión. Intenta nuevamente."
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card">

        {/* PANEL IZQUIERDO: IMAGEN Y PRESENTACIÓN */}
        <div className="login-visual">
          <div className="login-visual-overlay">

            <div className="visual-hero-mascot">
              <div className="visual-mascot-stage">
                <img
                  src="/IMG/henry-ecoraee.png"
                  alt="Mascota EcoRAEE"
                  className="visual-mascot-img"
                />
              </div>
            </div>

            <div className="visual-main">
              <h1>
                Transformamos residuos en <span>oportunidades</span>
              </h1>
            </div>

            <div className="visual-footer">
              <div className="visual-footer-line"></div>

              <p>
                Ciencia y control para el renacer tecnológico.
              </p>
            </div>

          </div>
        </div>

        {/* PANEL DERECHO: FORMULARIO */}
        <div className="login-form-panel">

          {/* BOTÓN REGRESAR */}
          <button
            type="button"
            className="login-back-button"
            onClick={() => navigate("/")}
            aria-label="Regresar a la página principal"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>

            <span>Regresar</span>
          </button>

          <div className="login-form-content">

            <div className="login-heading">
              <span className="login-eyebrow">
                BIENVENIDO A ECORAEE
              </span>

              <h1>Iniciar sesión</h1>

              <p>
                Ingresa tus credenciales para acceder a la plataforma.
              </p>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>

              {/* CORREO */}
              <div className="login-field">
                <label htmlFor="correo">
                  Correo electrónico
                </label>

                <div className="login-input-container">
                  <span className="input-icon">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    >
                      <rect
                        x="3"
                        y="5"
                        width="18"
                        height="14"
                        rx="2"
                      />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  </span>

                  <input
                    id="correo"
                    name="correo"
                    type="email"
                    placeholder="Ingresa tu correo electrónico"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    autoComplete="username"
                    required
                    disabled={cargando}
                  />
                </div>
              </div>

              {/* CONTRASEÑA */}
              <div className="login-field">
                <label htmlFor="password">
                  Contraseña
                </label>

                <div className="login-input-container password-container">
                  <span className="input-icon">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    >
                      <rect
                        x="4"
                        y="10"
                        width="16"
                        height="11"
                        rx="2"
                      />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>
                  </span>

                  <input
                    id="password"
                    name="password"
                    type={mostrarPassword ? "text" : "password"}
                    placeholder="Ingresa tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    disabled={cargando}
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setMostrarPassword(!mostrarPassword)
                    }
                    aria-label={
                      mostrarPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                  >
                    {mostrarPassword ? (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      >
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 5 9 7-.2.8-1.1 2.2-2.5 3.5" />
                        <path d="M6.2 6.2C3.8 7.8 2.3 10.5 2 12c.5 2 4 7 10 7 1.2 0 2.3-.2 3.3-.6" />
                      </svg>
                    ) : (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      >
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* MENSAJE DE ERROR */}
              {error && (
                <div className="login-error" role="alert">
                  <span>!</span>
                  {error}
                </div>
              )}

              {/* BOTÓN INGRESAR */}
              <button
                type="submit"
                className="login-button"
                disabled={cargando}
              >
                <span>
                  {cargando
                    ? "Ingresando..."
                    : "Ingresar a mi cuenta"}
                </span>

                {!cargando && (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14" />
                    <path d="m13 6 6 6-6 6" />
                  </svg>
                )}
              </button>

            </form>

            {/* INFORMACIÓN */}
            <div className="login-info">
              <div className="info-icon">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5" />
                  <path d="M12 8h.01" />
                </svg>
              </div>

              <p>
                El acceso está habilitado para usuarios registrados
                por el administrador del sistema.
              </p>
            </div>

            {/* PIE */}
            <footer className="login-footer">
              <span>LUMA EcoRAEE</span>
              <span>
                Gestión responsable · Tecnología · Futuro
              </span>
            </footer>

          </div>
        </div>

      </section>
    </main>
  );
}
