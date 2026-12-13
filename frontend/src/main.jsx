import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// Estilos de EcoRAEE Cloud
import "./styles/base/global.css";
import "./styles/layout/layout.css";
import "./styles/dashboards/dashboard.css";
import "./styles/components/components.css";
import "./styles/base/Identidad.css";
import "./styles/modules/modules.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);