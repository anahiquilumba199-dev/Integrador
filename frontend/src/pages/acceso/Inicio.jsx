import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Compass,
  FolderCheck,
  GitBranch,
  Layers,
  Leaf,
  Menu,
  Recycle,
  Search,
  ShieldCheck,
  Target,
  Wrench,
  X
} from "lucide-react";
import "../../styles/pages/Inicio.css";

function Inicio() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <div className="pagina-inicio">
      {/* HEADER */}
      <header className="inicio-header">
        <div className="inicio-menu">
          <a href="#inicio" className="inicio-logo" onClick={cerrarMenu}>
            <img src="/IMG/LOGO%20.png" alt="Logo EcoRAEE Cloud" />
          </a>

          <button
            type="button"
            className="inicio-menu-toggle"
            onClick={() => setMenuAbierto((prev) => !prev)}
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuAbierto}
          >
            {menuAbierto ? <X size={22} /> : <Menu size={22} />}
          </button>

          <nav className={`inicio-navbar ${menuAbierto ? "abierto" : ""}`}>
            <ul>
              <li><a href="#inicio" onClick={cerrarMenu}>Inicio</a></li>
              <li><a href="#nosotros" onClick={cerrarMenu}>Quiénes somos</a></li>
              <li><a href="#problematica" onClick={cerrarMenu}>Problemática</a></li>
              <li><a href="#funciones" onClick={cerrarMenu}>Funcionalidades</a></li>
              <li><a href="#beneficios" onClick={cerrarMenu}>Beneficios</a></li>

              <li className="solicitud-item">
                <Link
                  to="/solicitar-revision"
                  className="btn-solicitud-menu"
                  onClick={cerrarMenu}
                >
                  Solicitar revisión
                </Link>
              </li>

              <li className="login-item">
                <Link
                  to="/login"
                  className="btn-login"
                  onClick={cerrarMenu}
                >
                  Iniciar sesión
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <main>
        {/* HERO PRINCIPAL */}
        <section className="inicio-hero" id="inicio">
          <div className="hero-container">
            <div className="hero-content">
              <h1>LUMA</h1>

              <h2>Ciencia y control para el renacer tecnológico</h2>

              <p>
                Reinventamos la gestión de los residuos de aparatos eléctricos y
                electrónicos mediante una plataforma centralizada que permite
                organizar, administrar y dar seguimiento a cada dispositivo
                dentro de los campus universitarios.
              </p>

              <div className="hero-actions">
                <Link to="/solicitar-revision" className="btn-hero-solicitud">
                  <Recycle size={18} />
                  <span>Solicitar revisión de mi equipo</span>
                </Link>

                <a href="#nosotros" className="btn-inicio">
                  <span>Conoce nuestro proyecto</span>
                  <ArrowRight size={17} />
                </a>
              </div>

              <div className="hero-highlights">
                <div className="hero-highlight-item">
                  <CheckCircle2 size={16} />
                  <span>Trazabilidad completa</span>
                </div>
                <div className="hero-highlight-item">
                  <ShieldCheck size={16} />
                  <span>3 roles integrados</span>
                </div>
                <div className="hero-highlight-item">
                  <Leaf size={16} />
                  <span>Solicitud pública sin registro</span>
                </div>
              </div>
            </div>

            <div className="hero-showcase">
              <div className="hero-showcase-card">
                <div className="hero-showcase-top">
                  <span className="hero-status-pill">
                    <span className="hero-status-dot" />
                    EcoRAEE Cloud activo
                  </span>
                  <span className="hero-campus-tag">Gestión sostenible</span>
                </div>

                <div className="hero-mascota-wrap">
                  <img
                    src="/IMG/planta.png"
                    className="mascota"
                    alt="Luma, mascota de EcoRAEE Cloud"
                  />
                </div>

                <div className="hero-showcase-steps">
                  <div>
                    <strong>01</strong>
                    <span>Recepción</span>
                  </div>
                  <div>
                    <strong>02</strong>
                    <span>Diagnóstico</span>
                  </div>
                  <div>
                    <strong>03</strong>
                    <span>Destino final</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SOLICITUD PÚBLICA */}
        <section className="solicitud-publica" id="solicitar">
          <div className="solicitud-publica-contenido">
            <div className="solicitud-publica-texto">
              <span className="solicitud-etiqueta">
                ¿TIENES UN APARATO TECNOLÓGICO?
              </span>

              <h2>
                Dale una nueva oportunidad a tu
                <span> dispositivo.</span>
              </h2>

              <p>
                Si tienes un equipo tecnológico que necesita revisión,
                evaluación o una posible recuperación, puedes registrar una
                solicitud desde nuestra plataforma.
              </p>

              <p>
                Nuestro equipo revisará la información y determinará los
                siguientes pasos para su evaluación técnica.
              </p>

              <Link
                to="/solicitar-revision"
                className="btn-solicitar-publico"
              >
                <span>Solicitar revisión de mi equipo</span>
                <ArrowRight size={18} className="flecha-solicitud" />
              </Link>

              <small>
                No necesitas iniciar sesión para enviar tu solicitud.
              </small>
            </div>

            <div className="solicitud-publica-visual">
              <div className="solicitud-icono-principal">
                <Recycle size={34} />
              </div>

              <div className="solicitud-mini-card">
                <span className="mini-icono">
                  <ClipboardList size={19} />
                </span>
                <div>
                  <strong>01 · Registra tu equipo</strong>
                  <p>Cuéntanos qué dispositivo deseas revisar.</p>
                </div>
              </div>

              <div className="solicitud-mini-card">
                <span className="mini-icono">
                  <Search size={19} />
                </span>
                <div>
                  <strong>02 · Evaluamos tu solicitud</strong>
                  <p>El operador revisará la información enviada.</p>
                </div>
              </div>

              <div className="solicitud-mini-card">
                <span className="mini-icono">
                  <CheckCircle2 size={19} />
                </span>
                <div>
                  <strong>03 · Iniciamos el proceso</strong>
                  <p>Si es aceptada, continuará la revisión técnica.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* QUIÉNES SOMOS */}
        <section className="inicio-section" id="nosotros">
          <div className="inicio-section-title">
            <span>CONÓCENOS</span>
            <h2>¿Qué es EcoRAEE Cloud?</h2>
          </div>

          <p className="inicio-description">
            EcoRAEE Cloud es una plataforma tecnológica desarrollada para mejorar
            la gestión de los Residuos de Aparatos Eléctricos y Electrónicos
            (RAEE) dentro de los diferentes campus universitarios. El sistema
            permite centralizar la información, registrar los dispositivos,
            realizar su seguimiento y facilitar el control de cada proceso con
            responsabilidad ambiental.
          </p>

          <div className="mision-vision">
            <article>
              <div className="mv-header">
                <span className="mv-badge">
                  <Target size={20} />
                </span>
                <span className="mv-num">01</span>
              </div>
              <h3>Nuestra misión</h3>
              <p>
                Facilitar la gestión y el control de los residuos electrónicos
                mediante herramientas digitales que optimicen los procesos y
                contribuyan al cuidado del medio ambiente.
              </p>
            </article>

            <article>
              <div className="mv-header">
                <span className="mv-badge">
                  <Compass size={20} />
                </span>
                <span className="mv-num">02</span>
              </div>
              <h3>Nuestra visión</h3>
              <p>
                Ser una solución tecnológica que impulse una gestión
                responsable, organizada y sostenible de los residuos
                electrónicos en los diferentes campus.
              </p>
            </article>
          </div>
        </section>

        {/* PROBLEMÁTICA */}
        <section
          className="inicio-section inicio-section-alterna"
          id="problematica"
        >
          <div className="inicio-section-title">
            <span>EL PROBLEMA</span>
            <h2>¿Por qué nace este proyecto?</h2>
          </div>

          <p className="inicio-description">
            El crecimiento del uso de dispositivos electrónicos genera cada vez
            más residuos que necesitan gestionarse correctamente. En los campus
            universitarios, la falta de un sistema centralizado dificulta el
            registro, la clasificación y el seguimiento oportuno.
          </p>

          <div className="inicio-cards">
            <article className="inicio-card">
              <div className="card-top-row">
                <span className="card-icon">
                  <AlertTriangle size={20} />
                </span>
                <span className="card-step">01</span>
              </div>
              <h3>Falta de control</h3>
              <p>
                Dificultad para mantener un registro organizado de los
                dispositivos y residuos electrónicos.
              </p>
            </article>

            <article className="inicio-card">
              <div className="card-top-row">
                <span className="card-icon">
                  <Layers size={20} />
                </span>
                <span className="card-step">02</span>
              </div>
              <h3>Información dispersa</h3>
              <p>
                Datos almacenados en diferentes medios que dificultan su
                consulta y administración.
              </p>
            </article>

            <article className="inicio-card">
              <div className="card-top-row">
                <span className="card-icon">
                  <Activity size={20} />
                </span>
                <span className="card-step">03</span>
              </div>
              <h3>Seguimiento limitado</h3>
              <p>
                Necesidad de mejorar la trazabilidad y el seguimiento de cada
                dispositivo en todo su ciclo.
              </p>
            </article>
          </div>
        </section>

        {/* FUNCIONALIDADES */}
        <section className="inicio-section" id="funciones">
          <div className="inicio-section-title">
            <span>NUESTRO SISTEMA</span>
            <h2>Funcionalidades principales</h2>
          </div>

          <p className="inicio-description">
            EcoRAEE Cloud integra las actividades de sus usuarios en una
            plataforma centralizada. Cada perfil cuenta con responsabilidades
            específicas que garantizan un proceso organizado y trazable.
          </p>

          <div className="inicio-cards">
            <article className="inicio-card rol-administrador">
              <div className="card-top-row">
                <span className="card-icon">
                  <ShieldCheck size={20} />
                </span>
                <span className="card-step">ROL 01</span>
              </div>
              <h3>Administrador</h3>
              <p>
                Gestiona usuarios y permisos, supervisa los módulos y consulta la
                información general, los movimientos y los reportes de toda la
                plataforma.
              </p>
            </article>

            <article className="inicio-card rol-tecnico">
              <div className="card-top-row">
                <span className="card-icon">
                  <Wrench size={20} />
                </span>
                <span className="card-step">ROL 02</span>
              </div>
              <h3>Técnico</h3>
              <p>
                Recibe los dispositivos aceptados por el operador, realiza la
                revisión técnica, registra observaciones y genera la ficha
                técnica con el diagnóstico correspondiente.
              </p>
            </article>

            <article className="inicio-card rol-operador">
              <div className="card-top-row">
                <span className="card-icon">
                  <ClipboardCheck size={20} />
                </span>
                <span className="card-step">ROL 03</span>
              </div>
              <h3>Operador</h3>
              <p>
                Revisa y acepta las solicitudes iniciales, recibe las fichas
                técnicas y decide el destino de los dispositivos: reutilización,
                reasignación o reciclaje.
              </p>
            </article>
          </div>

          <div className="gestion-centralizada">
            <div className="gestion-centralizada-icon">
              <Layers size={24} />
            </div>
            <div>
              <h3>Gestión centralizada</h3>
              <p>
                Los tres perfiles trabajan sobre una misma plataforma y una única
                fuente de información. Cada actividad queda registrada para
                facilitar el seguimiento y la supervisión del proceso.
              </p>
            </div>
          </div>
        </section>

        {/* BENEFICIOS */}
        <section
          className="inicio-section inicio-section-alterna"
          id="beneficios"
        >
          <div className="inicio-section-title">
            <span>NUESTRO IMPACTO</span>
            <h2>Beneficios de EcoRAEE Cloud</h2>
          </div>

          <p className="inicio-description">
            La implementación de EcoRAEE Cloud mejora la administración de los
            residuos electrónicos mediante procesos digitales que facilitan la
            toma de decisiones y promueven la sostenibilidad.
          </p>

          <div className="inicio-cards">
            <article className="inicio-card">
              <div className="card-top-row">
                <span className="card-icon">
                  <FolderCheck size={20} />
                </span>
                <span className="card-step">01</span>
              </div>
              <h3>Organización</h3>
              <p>
                Centralización de los registros y mejor administración de la
                información de los dispositivos.
              </p>
            </article>

            <article className="inicio-card">
              <div className="card-top-row">
                <span className="card-icon">
                  <GitBranch size={20} />
                </span>
                <span className="card-step">02</span>
              </div>
              <h3>Trazabilidad</h3>
              <p>
                Seguimiento de las solicitudes, diagnósticos, decisiones y
                movimientos de cada dispositivo.
              </p>
            </article>

            <article className="inicio-card">
              <div className="card-top-row">
                <span className="card-icon">
                  <Leaf size={20} />
                </span>
                <span className="card-step">03</span>
              </div>
              <h3>Sostenibilidad</h3>
              <p>
                Apoyo a una cultura de gestión responsable de los residuos de
                aparatos eléctricos y electrónicos.
              </p>
            </article>
          </div>

          <div className="inicio-cierre">
            <h3>
              Un futuro más sostenible comienza con una buena gestión.
            </h3>

            <p>
              Con EcoRAEE Cloud conectamos la innovación tecnológica con el
              compromiso ambiental universitario.
            </p>

            <div className="inicio-cierre-botones">
              <Link to="/solicitar-revision" className="btn-hero-solicitud">
                <Recycle size={18} />
                <span>Solicitar revisión</span>
              </Link>

              <Link to="/login" className="btn-login-cierre">
                <span>Acceso al personal</span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="inicio-footer">
        <img src="/IMG/LOGO%20.png" alt="Logo EcoRAEE Cloud" />

        <h2>LUMA | EcoRAEE Cloud</h2>

        <p>
          Ciencia, tecnología y compromiso ambiental para un futuro sostenible.
        </p>

        <div className="inicio-footer-links">
          <a href="#inicio">Inicio</a>
          <a href="#nosotros">Quiénes somos</a>
          <a href="#problematica">Problemática</a>
          <a href="#funciones">Funcionalidades</a>
          <a href="#beneficios">Beneficios</a>
        </div>

        <p className="desarrolladores">
          DESARROLLADO POR MILENA - JOSUE - MELANY
        </p>

        <p className="copyright">© 2026 LUMA | ECO RAEE</p>
      </footer>
    </div>
  );
}

export default Inicio;
