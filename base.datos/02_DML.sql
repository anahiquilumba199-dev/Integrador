USE RAEE;
GO

-- ============================================================================
-- 1. ROLES DEL SISTEMA
-- ============================================================================
INSERT INTO ROL (Nombre_Rol, Descripcion) VALUES 
('ADMIN', 'Administrador del sistema'),
('OPERADOR', 'Operador de centro de acopio y recepcion'),
('TECNICO', 'Tecnico evaluador de equipos'),
('GENERADOR', 'Ciudadano o empresa que entrega RAEE');

-- ============================================================================
-- 2. ORGANIZACIÓN
-- ============================================================================
INSERT INTO ORGANIZACION (Nombre, Tipo_Organizacion, Direccion) VALUES 
('Recicladora Quito S.A.', 'Empresa Privada', 'Av. Amazonas y Naciones Unidas');

-- ============================================================================
-- 3. USUARIOS
-- ============================================================================
INSERT INTO USUARIO (Id_Organizacion, Id_Rol, Nombre, Email, Hash_Password, Estado) VALUES 
(1, 1, 'Admin Principal', 'admin@ecoraee.com', 'hash_seguro_123', 'ACTIVO'),
(1, 2, 'Carlos Operador', 'operador@ecoraee.com', 'hash_seguro_123', 'ACTIVO'),
(1, 3, 'Mateo Tecnico', 'tecnico@ecoraee.com', 'hash_seguro_123', 'ACTIVO'),
(1, 4, 'Maria Generador', 'generador@ecoraee.com', 'hash_seguro_123', 'ACTIVO');

-- ============================================================================
-- 4. AUDITORIA (Llena la tabla que antes estaba vacía)
-- ============================================================================
INSERT INTO AUDITORIA (Id_Usuario, Tabla_Afectada, Accion) VALUES 
(1, 'USUARIO', 'INSERT - Creacion de usuario administrador del sistema'),
(2, 'RECEPCION', 'INSERT - Registro inicial de lotes en centro de acopio');

-- ============================================================================
-- 5. CENTROS DE ACOPIO
-- ============================================================================
INSERT INTO CENTRO_ACOPIO (Id_Organizacion, Nombre, Tipo_Centro, Direccion, Capacidad_Max_Kg, Estado) VALUES 
(1, 'Centro de Acopio Norte', 'Acopio Principal', 'Parque Industrial Carapungo', 5000.00, 'OPERATIVO'),
(1, 'Centro de Reciclaje Sur', 'Planta de Reciclaje', 'Parque Industrial Sur', 4000.00, 'OPERATIVO');

-- ============================================================================
-- 6. CATEGORÍAS RAEE
-- ============================================================================
INSERT INTO CATEGORIA_RAEE (Codigo, Nombre_Categoria, Descripcion) VALUES 
('CAT-01', 'Línea Blanca', 'Refrigeradores, lavadoras, cocinas'),
('CAT-02', 'Informática y Comunicaciones', 'Computadoras, laptops, impresoras, teléfonos'),
('CAT-03', 'Pequeños Electrodomésticos', 'Licuadoras, microondas, planchas');

-- ============================================================================
-- 7. BENEFICIARIOS
-- ============================================================================
INSERT INTO BENEFICIARIO (Nombre, Tipo) VALUES 
('Escuela Fiscal Ecuador', 'Institución Educativa'),
('Fundación Ambiental Vida', 'ONG');

-- ============================================================================
-- 8. SOLICITUDES DE RECOLECCIÓN Y LOTES
-- ============================================================================
INSERT INTO SOLICITUD_RECOLECCION (Id_Generador, Id_Centro_Destino, Estado) VALUES 
(4, 1, 'COMPLETADA'),
(4, 1, 'COMPLETADA');

INSERT INTO LOTE (Id_Solicitud, Codigo_Lote) VALUES 
(1, 'LOTE-2026-01'),
(2, 'LOTE-2026-02');

-- ============================================================================
-- 9. RECEPCIÓN (Usa clave compuesta: Id_Lote, Nro_Recepcion) - Tabla antes vacía
-- ============================================================================
INSERT INTO RECEPCION (Id_Lote, Nro_Recepcion, Id_Operador, Observaciones) VALUES 
(1, 1, 2, 'Lote 1 recibido completo y verificado en puerta.'),
(2, 1, 2, 'Lote 2 recibido con empaques secundarios y control de peso.');

-- ============================================================================
-- 10. INSERCIÓN DE LOS 30 DISPOSITIVOS 
-- ============================================================================
-- LOTE 1 (Dispositivos 1 al 15)
INSERT INTO DISPOSITIVO (Id_Lote, Codigo_Unico, Marca, Modelo, Peso_Kg, Condicion_Inicial) VALUES 
(1, 'SN-LEQ-9001', 'Mabe', 'Aquaverde 15kg', 45.50, 'Completo'),
(1, 'SN-INF-9002', 'HP', 'ProBook 440', 2.10, 'Dañado leve'),
(1, 'SN-PEQ-9003', 'Oster', 'Master 1600', 3.50, 'Incompleto'),
(1, 'SN-OTH-9004', 'Dell', 'OptiPlex 7040', 6.20, 'Completo'),
(1, 'SN-LB-001', 'Whirlpool', 'WWI16', 40.00, 'Completo'),
(1, 'SN-LB-002', 'LG', 'Smart Inverter', 38.00, 'Completo'),
(1, 'SN-INF-001', 'Lenovo', 'ThinkPad T480', 1.80, 'Dañado leve'),
(1, 'SN-INF-002', 'Asus', 'VivoBook 15', 1.70, 'Completo'),
(1, 'SN-PE-001', 'Black+Decker', 'FXP20', 1.20, 'Incompleto'),
(1, 'SN-PE-002', 'Hamilton Beach', 'Wave Crusher', 2.50, 'Completo'),
(1, 'SN-LB-003', 'Electrolux', 'ESF5200', 35.00, 'Completo'),
(1, 'SN-INF-003', 'Acer', 'Aspire 3', 2.00, 'Dañado leve'),
(1, 'SN-INF-004', 'Apple', 'MacBook Air 13', 1.30, 'Completo'),
(1, 'SN-PE-003', 'Mestic', 'Rocker 300', 1.10, 'Incompleto'),
(1, 'SN-LB-004', 'Samsung', 'RT38', 55.00, 'Completo');

-- LOTE 2 (Dispositivos 16 al 30)
INSERT INTO DISPOSITIVO (Id_Lote, Codigo_Unico, Marca, Modelo, Peso_Kg, Condicion_Inicial) VALUES 
(2, 'SN-INF-005', 'Toshiba', 'Satellite S55', 2.30, 'Completo'),
(2, 'SN-INF-006', 'MSI', 'GF63 Thin', 2.10, 'Dañado leve'),
(2, 'SN-PE-004', 'Philips', 'HR2129', 2.00, 'Completo'),
(2, 'SN-PE-005', 'Moulinex', 'Easy Chef', 1.90, 'Completo'),
(2, 'SN-LB-005', 'Indurama', 'Milán 4 Quemadores', 30.00, 'Dañado'),
(2, 'SN-LB-006', 'Frigidaire', 'FFTR18', 60.00, 'Completo'),
(2, 'SN-INF-007', 'Epson', 'EcoTank L3110', 4.00, 'Completo'),
(2, 'SN-INF-008', 'Canon', 'Pixma G2110', 5.20, 'Completo'),
(2, 'SN-PE-006', 'Imaco', 'IFP-200', 1.00, 'Completo'),
(2, 'SN-PE-007', 'Oster', 'Bioceramic 4811', 2.20, 'Completo'),
(2, 'SN-LB-007', 'Bosch', 'Serie 4', 42.00, 'Completo'),
(2, 'SN-INF-009', 'Xiaomi', 'Redmi Note 12', 0.20, 'Completo'),
(2, 'SN-INF-010', 'Samsung', 'Galaxy A54', 0.21, 'Completo'),
(2, 'SN-PE-008', 'T-fal', 'Ultimate 1800W', 1.50, 'Completo'),
(2, 'SN-PE-009', 'Record', 'Clásica Pro', 1.40, 'Completo');

-- ============================================================================
-- 11. EVALUACIONES TÉCNICAS (Usando estrictamente los 4 términos exigidos)
-- ============================================================================
INSERT INTO EVALUACION_TECNICA (Id_Dispositivo, Id_Tecnico, Id_Categoria, Clasificacion_Tecnica, Diagnostico, Observaciones) VALUES 
(1, 3, 1, 'REUTILIZABLE', 'Equipo en buen estado general.', 'Se reacondicionó tarjeta madre.'),
(2, 3, 2, 'RECICLABLE', 'Componentes obsoletos.', 'Enviado a recuperación de metales.'),
(3, 3, 3, 'NO_RECUPERABLE', 'Daño crítico en componentes internos.', 'Requiere disposición controlada.'),
(4, 3, 2, 'REPARABLE', 'Falla menor reparable.', 'Apto para reutilización institucional.');

-- ============================================================================
-- 12. TRATAMIENTO Y DESTINO FINAL
-- ============================================================================
INSERT INTO TRATAMIENTO (Id_Dispositivo, Id_Responsable, Tipo_Tratamiento, Resultado) VALUES 
(1, 3, 'REACONDICIONAMIENTO', 'Exitoso - Reacondicionado'),
(2, 3, 'RECICLAJE', 'Material separado'),
(3, 3, 'DISPOSICION_CONTROLADA', 'Eliminación segura');

INSERT INTO DESTINO_FINAL (Id_Dispositivo, Id_Beneficiario, Tipo_Destino, Certificado) VALUES 
(1, 1, 'REACONDICIONAMIENTO', 'CERT-2026-001'),
(2, NULL, 'RECICLAJE', 'CERT-2026-002'),
(3, NULL, 'DISPOSICION_CONTROLADA', 'CERT-2026-003'),
(4, 1, 'ASIGNADO', 'CERT-2026-004');

-- ============================================================================
-- 13. INVENTARIO
-- ============================================================================
INSERT INTO INVENTARIO (Id_Dispositivo, Id_Centro, Ubicacion_Fisica, Estado_Actual) VALUES 
(1, 1, 'Estante A1', 'DISPONIBLE'),
(2, 1, 'Estante A2', 'DISPONIBLE'),
(3, 1, 'Estante B1', 'DISPONIBLE'),
(4, 1, 'Estante B2', 'DISPONIBLE'),
(5, 1, 'Estante C1', 'DISPONIBLE'),
(6, 1, 'Estante C2', 'DISPONIBLE');

-- ============================================================================
-- 14. HISTORIAL DE ESTADOS (Con pausa corta para evitar colisión de timestamp)
-- ============================================================================
INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Observacion) VALUES 
(1, 2, 'REGISTRADO', 'Dispositivo ingresado al sistema');
WAITFOR DELAY '00:00:00.005';

INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Observacion) VALUES 
(1, 2, 'RECOLECTADO', 'Recogido en origen');
WAITFOR DELAY '00:00:00.005';

INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Observacion) VALUES 
(1, 2, 'RECIBIDO', 'Recibido en centro de acopio');
WAITFOR DELAY '00:00:00.005';

INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Observacion) VALUES 
(1, 3, 'EVALUADO', 'Evaluación técnica completada');
WAITFOR DELAY '00:00:00.005';

INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Observacion) VALUES 
(1, 3, 'REACONDICIONAMIENTO', 'Proceso activo');
WAITFOR DELAY '00:00:00.005';

INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Observacion) VALUES 
(1, 1, 'CERRADO', 'Ciclo finalizado');

-- ============================================================================
-- 15. TRANSFERENCIAS Y EVIDENCIAS (Tablas antes vacías)
-- ============================================================================
INSERT INTO TRANSFERENCIA (Id_Centro_Origen, Id_Centro_Destino, Id_Usuario_Autoriza, Estado) VALUES 
(1, 2, 1, 'RECIBIDO');

INSERT INTO DETALLE_TRANSFERENCIA (Id_Transferencia, Id_Dispositivo) VALUES 
(1, 5),
(1, 6);

-- Usando clave compuesta en EVIDENCIA: (Id_Transferencia, Nro_Evidencia)
INSERT INTO EVIDENCIA (Id_Transferencia, Nro_Evidencia, Url_Archivo, Tipo_Evidencia) VALUES 
(1, 1, 's3://bucket-raee/evidencias/transf1_acta.pdf', 'Acta de entrega');

-- ============================================================================
-- 16. RED DE TRANSPORTE (Nodos y Aristas - Tablas antes vacías)
-- ============================================================================
INSERT INTO NODO_RED (Id_Centro, Nombre_Nodo, Tipo_Nodo) VALUES 
(1, 'Nodo Acopio Norte', 'ORIGEN'),
(2, 'Nodo Reciclaje Sur', 'SUMIDERO');

INSERT INTO ARISTA_RED (Id_Nodo_Origen, Id_Nodo_Destino, Capacidad_Kg, Distancia_Km) VALUES 
(1, 2, 5000.00, 15.5);
GO