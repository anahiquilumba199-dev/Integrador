import "../../styles/pages/Evaluaciones.css";
import { useEffect, useState } from "react";
import {
  ClipboardCheck,
  Eye,
  FileText,
  CheckCircle2,
  Clock3,
  Wrench
} from "lucide-react";

const INFORMES_KEY = "ecoraee_informes_tecnicos";

function cargarInformes() {
  try {
    const guardados = JSON.parse(
      localStorage.getItem(INFORMES_KEY) || "[]"
    );

    return Array.isArray(guardados) ? guardados : [];
  } catch (error) {
    console.error("Error al cargar informes técnicos:", error);
    return [];
  }
}

function Evaluaciones() {
  const [informes, setInformes] = useState(cargarInformes);
  const [informeSeleccionadoId, setInformeSeleccionadoId] =
    useState(null);

  useEffect(() => {
    const actualizarInformes = () => {
      setInformes(cargarInformes());
    };

    window.addEventListener("storage", actualizarInformes);
    window.addEventListener("focus", actualizarInformes);

    return () => {
      window.removeEventListener("storage", actualizarInformes);
      window.removeEventListener("focus", actualizarInformes);
    };
  }, []);

  const informeSeleccionado =
    informes.find(
      (informe) => informe.id === informeSeleccionadoId
    ) || null;

  const informesPendientes = informes.filter(
    (informe) => informe.estado === "Pendiente de decisión"
  ).length;

  const informesDecididos = informes.length - informesPendientes;

  function seleccionarInforme(informe) {
    setInformeSeleccionadoId(informe.id);
  }

  return (
    <section className="dashboard">

      {/* ENCABEZADO */}
      <div className="page-heading evaluation-heading">
        <div>
          <h1>Evaluaciones técnicas</h1>
          <p>
            Revisión de informes técnicos y registro del destino final
            de los dispositivos RAEE.
          </p>
        </div>
      </div>

      {/* TARJETAS RESUMEN */}
      <div className="dashboard-cards evaluation-summary">

        <div className="content-card evaluation-summary-card pending">
          <div className="evaluation-summary-icon">
            <Clock3 size={22} />
          </div>

          <div className="evaluation-summary-content">
            <span>Informes pendientes</span>
            <h2>{informesPendientes}</h2>
            <p>Por revisar</p>
          </div>
        </div>

        <div className="content-card evaluation-summary-card decided">
          <div className="evaluation-summary-icon">
            <CheckCircle2 size={22} />
          </div>

          <div className="evaluation-summary-content">
            <span>Decisiones registradas</span>
            <h2>{informesDecididos}</h2>
            <p>Procesadas</p>
          </div>
        </div>

        <div className="content-card evaluation-summary-card total">
          <div className="evaluation-summary-icon">
            <FileText size={22} />
          </div>

          <div className="evaluation-summary-content">
            <span>Total de informes</span>
            <h2>{informes.length}</h2>
            <p>Informes recibidos</p>
          </div>
        </div>

      </div>

      {/* INFORMES RECIBIDOS */}
      <div className="content-card">
        <h3>
          <ClipboardCheck size={20} />
          Informes técnicos recibidos
        </h3>

        {informes.length === 0 ? (
          <div className="empty-state">
            <FileText size={38} />
            <h3>No hay informes técnicos</h3>
            <p>
              Cuando el técnico finalice un diagnóstico,
              su informe aparecerá aquí para la revisión del operador.
            </p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Dispositivo</th>
                  <th>Centro</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>

              <tbody>
                {informes.map((informe) => (
                  <tr key={informe.id}>
                    <td>{informe.codigoDispositivo || "Sin código"}</td>
                    <td>{informe.dispositivo || "Sin dispositivo"}</td>
                    <td>{informe.centro || "No especificado"}</td>
                    <td>{informe.fecha || "Sin fecha"}</td>
                    <td>
                      {informe.estado === "Pendiente de decisión"
                        ? "Pendiente"
                        : "Decidido"}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() => seleccionarInforme(informe)}
                      >
                        <Eye size={16} />
                        Revisar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DETALLE DEL INFORME */}
      {informeSeleccionado && (
        <div className="content-card">
          <h3>
            <FileText size={20} />
            Detalle del informe técnico
          </h3>

          
          <div className="evaluation-device-details">

            <div className="evaluation-detail-item">
              <span>CÓDIGO DEL DISPOSITIVO</span>
              <p className="evaluation-device-code">
                {informeSeleccionado.codigoDispositivo || "Sin código"}
              </p>
            </div>

            <div className="evaluation-detail-item">
              <span>DISPOSITIVO</span>
              <p>
                {informeSeleccionado.dispositivo || "Sin dispositivo"}
              </p>
            </div>

            <div className="evaluation-detail-item">
              <span>CENTRO DE ACOPIO</span>
              <p>
                {informeSeleccionado.centro || "No especificado"}
              </p>
            </div>

            <div className="evaluation-detail-item">
              <span>FECHA DEL INFORME</span>
              <p>
                {informeSeleccionado.fecha || "Sin fecha"}
              </p>
            </div>

          </div>


          <div className="evaluation-report">

            {/* INSPECCIÓN */}
            <section className="evaluation-section">
              <header className="evaluation-section-header">
                <ClipboardCheck size={21} />
                <h4>Inspección técnica</h4>
              </header>

              <div className="evaluation-info-grid">
                <div className="evaluation-info-item">
                  <span>Condición general</span>
                  <strong className="evaluation-status">
                    {informeSeleccionado.inspeccion?.condicion || "Sin registrar"}
                  </strong>
                </div>

                <div className="evaluation-info-item full">
                  <span>Descripción de la inspección</span>
                  <p>
                    {informeSeleccionado.inspeccion?.descripcion || "Sin información registrada"}
                  </p>
                </div>
              </div>
            </section>

            {/* COMPONENTES */}
            <section className="evaluation-section">
              <header className="evaluation-section-header">
                <Wrench size={21} />
                <h4>Componentes revisados</h4>
              </header>

              {Array.isArray(informeSeleccionado.componentes) &&
              informeSeleccionado.componentes.length > 0 ? (
                <div className="evaluation-component-list">
                  {informeSeleccionado.componentes.map((componente, index) => (
                    <article
                      className="evaluation-component"
                      key={componente.id || index}
                    >
                      <h5>{componente.nombre || `Componente ${index + 1}`}</h5>

                      <div className="evaluation-info-item">
                        <span>Estado</span>
                        <strong>
                          {componente.estado || "No especificado"}
                        </strong>
                      </div>

                      <div className="evaluation-info-item">
                        <span>Daño u observación</span>
                        <p>{componente.dano || "Sin observaciones"}</p>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="evaluation-empty">
                  No se registraron componentes.
                </p>
              )}
            </section>

            {/* DIAGNÓSTICO */}
            <section className="evaluation-section">
              <header className="evaluation-section-header">
                <FileText size={21} />
                <h4>Diagnóstico técnico</h4>
              </header>

              <div className="evaluation-info-grid">
                <div className="evaluation-info-item full">
                  <span>Observaciones técnicas</span>
                  <p>
                    {informeSeleccionado.diagnostico?.observaciones || "Sin información"}
                  </p>
                </div>

                <div className="evaluation-info-item full">
                  <span>Resultado del diagnóstico</span>
                  <p>
                    {informeSeleccionado.diagnostico?.resultado || "Sin información"}
                  </p>
                </div>

                <div className="evaluation-info-item">
                  <span>Recomendación técnica</span>
                  <p>
                    {informeSeleccionado.diagnostico?.recomendacion || "Sin registrar"}
                  </p>
                </div>

                <div className="evaluation-info-item full">
                  <span>Justificación</span>
                  <p>
                    {informeSeleccionado.diagnostico?.justificacion || "Sin información"}
                  </p>
                </div>

                <div className="evaluation-info-item full">
                  <span>Referencia de evidencias</span>
                  <p>
                    {informeSeleccionado.diagnostico?.evidencias || "No se adjuntaron evidencias."}
                  </p>
                </div>
              </div>
            </section>

          </div>

          {/* DECISIÓN FINAL */}

          <div className="evaluation-final-decision">
            <div className="evaluation-final-header">
              <div className="evaluation-final-icon">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <h3>Decisión final del operador</h3>
                <p>Registro del destino asignado al dispositivo</p>
              </div>
            </div>

            <div className="evaluation-final-grid">
              <div className="evaluation-final-item">
                <span>DESTINO REGISTRADO</span>
                <p className="evaluation-destination">
                  {informeSeleccionado.destinoFinal || "Sin destino"}
                </p>
              </div>

              <div className="evaluation-final-item">
                <span>ESTADO</span>
                <p className="evaluation-decision-status">
                  <CheckCircle2 size={15} />
                  {informeSeleccionado.estado || "Sin estado"}
                </p>
              </div>

              <div className="evaluation-final-item evaluation-observations">
                <span>OBSERVACIONES DEL OPERADOR</span>
                <p>
                  {informeSeleccionado.observacionDecision || "Sin observaciones"}
                </p>
              </div>
            </div>
          </div>

          
        </div>
      )}
    </section>
  );
}

export default Evaluaciones;
