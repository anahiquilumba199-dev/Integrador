
import {
  ClipboardList,
  Monitor,
  ClipboardCheck,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileCheck,
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Recycle,
  Wrench,
  FileText
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/useAuth";

const indicadores = [
  {
    titulo: "Tareas asignadas",
    valor: "12",
    detalle: "Dispositivos bajo tu responsabilidad",
    icono: ClipboardList,
    color: "wine",
    ruta: "/bandeja-trabajo"
  },
  {
    titulo: "Pendientes de revisión",
    valor: "05",
    detalle: "Solicitudes por atender",
    icono: Clock,
    color: "gold",
    ruta: "/solicitudes-recibidas"
  },
  {
    titulo: "Evaluaciones pendientes",
    valor: "04",
    detalle: "Diagnósticos por completar",
    icono: ClipboardCheck,
    color: "blue",
    ruta: "/evaluaciones"
  },
  {
    titulo: "Trabajos completados",
    valor: "18",
    detalle: "Evaluaciones finalizadas",
    icono: CheckCircle2,
    color: "green",
    ruta: "/historial-movimientos"
  }
];

const tareas = [
  {
    codigo: "DIS-001",
    equipo: "Computadora de escritorio",
    centro: "Centro de acopio principal",
    fecha: "12/12/2026",
    estado: "Pendiente",
    tipo: "pendiente"
  },
  {
    codigo: "DIS-002",
    equipo: "Monitor LED",
    centro: "Centro de acopio norte",
    fecha: "12/12/2026",
    estado: "En evaluación",
    tipo: "proceso"
  },
  {
    codigo: "DIS-003",
    equipo: "Impresora",
    centro: "Centro de acopio principal",
    fecha: "11/12/2026",
    estado: "Pendiente",
    tipo: "pendiente"
  },
  {
    codigo: "DIS-004",
    equipo: "Computadora portátil",
    centro: "Centro de acopio sur",
    fecha: "10/12/2026",
    estado: "Completado",
    tipo: "completado"
  }
];

const actividades = [
  {
    icono: ClipboardCheck,
    titulo: "Evaluación técnica",
    descripcion: "Se registró una evaluación de dispositivo.",
    tiempo: "Actividad demostrativa",
    color: "wine"
  },
  {
    icono: FileCheck,
    titulo: "Ficha técnica",
    descripcion: "Se completó una ficha de diagnóstico.",
    tiempo: "Actividad demostrativa",
    color: "green"
  },
  {
    icono: Monitor,
    titulo: "Dispositivo asignado",
    descripcion: "Se recibió una nueva asignación.",
    tiempo: "Actividad demostrativa",
    color: "blue"
  }
];

function DashboardTecnico() {
  const { usuario } = useAuth();

  const nombre = usuario?.nombre || "Técnico";

  return (
    <div className="tech-dashboard">

      {/* BIENVENIDA */}
      <section className="tech-welcome">
        <div className="tech-welcome-content">
          <span className="tech-eyebrow">
            PANEL DE TRABAJO TÉCNICO
          </span>

          <h1>¡Bienvenido, {nombre}!</h1>

          <p>
            Administra tus asignaciones, realiza diagnósticos
            y registra los resultados técnicos de los dispositivos.
          </p>

          <div className="tech-welcome-tags">
            <span>
              <Wrench size={14} />
              Área técnica
            </span>

            <span>
              <Activity size={14} />
              Gestión de dispositivos
            </span>
          </div>
        </div>

        <div className="tech-welcome-decoration">
          <div className="tech-decoration-circle">
            <Monitor size={43} />
            <Recycle size={21} />
          </div>
          <span>DIAGNÓSTICO Y RECUPERACIÓN</span>
        </div>
      </section>

      {/* INDICADORES */}
      <section className="tech-section">
        <div className="tech-section-heading">
          <div>
            <span className="tech-section-label">RESUMEN DE ACTIVIDAD</span>
            <h2>Indicadores de trabajo</h2>
            <p>Estado general de tus actividades técnicas.</p>
          </div>

          <span className="tech-demo-label">Datos demostrativos</span>
        </div>

        <div className="tech-stats-grid">
          {indicadores.map((item) => {
            const Icon = item.icono;

            return (
              <Link
                to={item.ruta}
                className="tech-stat-card"
                key={item.titulo}
              >
                <div className="tech-stat-top">
                  <div className={`tech-stat-icon ${item.color}`}>
                    <Icon size={21} />
                  </div>

                  <ArrowUpRight size={17} className="tech-stat-arrow" />
                </div>

                <span className="tech-stat-title">{item.titulo}</span>
                <strong className="tech-stat-value">{item.valor}</strong>
                <span className="tech-stat-detail">{item.detalle}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ACCESOS RÁPIDOS */}
      <section className="tech-section">
        <div className="tech-section-heading">
          <div>
            <span className="tech-section-label">HERRAMIENTAS</span>
            <h2>Gestión técnica</h2>
            <p>Accede directamente a las funciones de tu área.</p>
          </div>
        </div>

        <div className="tech-actions-grid">
          <Link to="/bandeja-trabajo" className="tech-action-card">
            <div className="tech-action-icon wine">
              <ClipboardList size={21} />
            </div>
            <div>
              <strong>Mi bandeja de trabajo</strong>
              <span>Consulta tus dispositivos asignados.</span>
            </div>
            <ArrowRight size={18} />
          </Link>

          <Link to="/solicitudes-recibidas" className="tech-action-card">
            <div className="tech-action-icon gold">
              <FileText size={21} />
            </div>
            <div>
              <strong>Solicitudes recibidas</strong>
              <span>Revisa las solicitudes derivadas.</span>
            </div>
            <ArrowRight size={18} />
          </Link>

          <Link to="/evaluaciones" className="tech-action-card">
            <div className="tech-action-icon blue">
              <ClipboardCheck size={21} />
            </div>
            <div>
              <strong>Evaluaciones técnicas</strong>
              <span>Registra diagnósticos y resultados.</span>
            </div>
            <ArrowRight size={18} />
          </Link>

          <Link to="/dispositivos" className="tech-action-card">
            <div className="tech-action-icon green">
              <Monitor size={21} />
            </div>
            <div>
              <strong>Dispositivos</strong>
              <span>Consulta el registro de equipos.</span>
            </div>
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* TABLA Y ACTIVIDAD */}
      <section className="tech-bottom-grid">

        <div className="tech-panel tech-tasks-panel">
          <div className="tech-panel-heading">
            <div>
              <span className="tech-section-label">SEGUIMIENTO</span>
              <h2>Mis tareas recientes</h2>
              <p>Resumen de dispositivos asignados.</p>
            </div>

            <Link to="/bandeja-trabajo" className="tech-view-all">
              Ver todas <ArrowRight size={15} />
            </Link>
          </div>

          <div className="tech-task-list">
            {tareas.map((tarea) => (
              <div className="tech-task-item" key={tarea.codigo}>
                <div className="tech-task-device">
                  <div className="tech-task-device-icon">
                    <Monitor size={19} />
                  </div>

                  <div>
                    <strong>{tarea.equipo}</strong>
                    <span>{tarea.codigo} · {tarea.centro}</span>
                  </div>
                </div>

                <div className="tech-task-date">
                  <CalendarDays size={14} />
                  {tarea.fecha}
                </div>

                <span className={`tech-task-status ${tarea.tipo}`}>
                  {tarea.estado}
                </span>
              </div>
            ))}
          </div>

          <Link to="/bandeja-trabajo" className="tech-panel-footer-link">
            Consultar bandeja de trabajo <ArrowRight size={15} />
          </Link>
        </div>

        <div className="tech-panel tech-activity-panel">
          <div className="tech-panel-heading">
            <div>
              <span className="tech-section-label">REGISTRO</span>
              <h2>Actividad reciente</h2>
              <p>Movimientos de ejemplo del área técnica.</p>
            </div>

            <Activity size={19} className="tech-heading-icon" />
          </div>

          <div className="tech-activity-list">
            {actividades.map((actividad, index) => {
              const Icon = actividad.icono;

              return (
                <div className="tech-activity-item" key={index}>
                  <div className={`tech-activity-icon ${actividad.color}`}>
                    <Icon size={17} />
                  </div>

                  <div className="tech-activity-content">
                    <strong>{actividad.titulo}</strong>
                    <span>{actividad.descripcion}</span>
                    <small>{actividad.tiempo}</small>
                  </div>
                </div>
              );
            })}
          </div>

          <Link to="/historial-movimientos" className="tech-panel-footer-link">
            Consultar historial <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* RECORDATORIO */}
      <section className="tech-reminder">
        <div className="tech-reminder-icon">
          <AlertCircle size={20} />
        </div>

        <div>
          <strong>Recuerda completar las fichas técnicas</strong>
          <p>
            Una vez finalizado el diagnóstico, registra los resultados
            para que el operador pueda tomar la decisión correspondiente.
          </p>
        </div>

        <Link to="/evaluaciones">
          Ir a evaluaciones <ArrowRight size={16} />
        </Link>
      </section>

      <footer className="tech-dashboard-footer">
        <span>Área técnica</span>
        <span>Gestión responsable de residuos electrónicos</span>
      </footer>

    </div>
  );
}

export default DashboardTecnico;
