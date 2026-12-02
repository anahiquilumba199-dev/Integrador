-- ============================================================================
-- SCRIPT DE LA BASE DE DATOS - GESTIÓN RAEE (CORREGIDA)
-- ============================================================================

CREATE DATABASE RAEE;
GO

USE RAEE;
GO

-- 1. ORGANIZACION
CREATE TABLE ORGANIZACION (
    Id_Organizacion INT IDENTITY(1,1) PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Tipo_Organizacion VARCHAR(50),
    Direccion TEXT NOT NULL,
    Fecha_Registro DATETIME2 NOT NULL DEFAULT GETDATE()
);

-- 2. ROL
CREATE TABLE ROL (
    Id_Rol INT IDENTITY(1,1) PRIMARY KEY,
    Nombre_Rol VARCHAR(50) NOT NULL UNIQUE,
    Descripcion TEXT
);

-- 3. USUARIO
CREATE TABLE USUARIO (
    Id_Usuario INT IDENTITY(1,1) PRIMARY KEY,
    Id_Organizacion INT NOT NULL,
    Id_Rol INT NOT NULL,
    Nombre VARCHAR(100) NOT NULL,
    Email VARCHAR(100) NOT NULL UNIQUE,
    Hash_Password VARCHAR(255) NOT NULL,
    Estado VARCHAR(20) CHECK (Estado IN ('ACTIVO', 'INACTIVO')) DEFAULT 'ACTIVO',
    CONSTRAINT FK_Usuario_Organizacion FOREIGN KEY (Id_Organizacion) REFERENCES ORGANIZACION(Id_Organizacion),
    CONSTRAINT FK_Usuario_Rol FOREIGN KEY (Id_Rol) REFERENCES ROL(Id_Rol)
);

-- 4. AUDITORIA
CREATE TABLE AUDITORIA (
    Id_Auditoria INT IDENTITY(1,1) PRIMARY KEY,
    Id_Usuario INT NOT NULL,
    Tabla_Afectada VARCHAR(100) NOT NULL,
    Accion VARCHAR(100) NOT NULL,
    Fecha_Hora DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Auditoria_Usuario FOREIGN KEY (Id_Usuario) REFERENCES USUARIO(Id_Usuario)
);

-- 5. CENTRO_ACOPIO
CREATE TABLE CENTRO_ACOPIO (
    Id_Centro INT IDENTITY(1,1) PRIMARY KEY,
    Id_Organizacion INT NOT NULL,
    Nombre VARCHAR(100) NOT NULL,
    Tipo_Centro VARCHAR(50) NOT NULL,
    Direccion TEXT NOT NULL,
    Capacidad_Max_Kg DECIMAL(10,2) NOT NULL CHECK (Capacidad_Max_Kg > 0),
    Estado VARCHAR(20) DEFAULT 'OPERATIVO',
    CONSTRAINT FK_Centro_Organizacion FOREIGN KEY (Id_Organizacion) REFERENCES ORGANIZACION(Id_Organizacion)
);

-- 6. CATEGORIA_RAEE
CREATE TABLE CATEGORIA_RAEE (
    Id_Categoria INT IDENTITY(1,1) PRIMARY KEY,
    Codigo VARCHAR(20) NOT NULL UNIQUE,
    Nombre_Categoria VARCHAR(100) NOT NULL,
    Descripcion TEXT
);

-- 7. BENEFICIARIO
CREATE TABLE BENEFICIARIO (
    Id_Beneficiario INT IDENTITY(1,1) PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Tipo VARCHAR(50) NOT NULL
);

-- 8. SOLICITUD_RECOLECCION
CREATE TABLE SOLICITUD_RECOLECCION (
    Id_Solicitud INT IDENTITY(1,1) PRIMARY KEY,
    Id_Generador INT NOT NULL,
    Id_Centro_Destino INT NOT NULL,
    Fecha_Solicitud DATETIME2 NOT NULL DEFAULT GETDATE(),
    Estado VARCHAR(30) CHECK (Estado IN ('PENDIENTE', 'EN_PROCESO', 'COMPLETADA', 'CANCELADA')) DEFAULT 'PENDIENTE',
    CONSTRAINT FK_Solicitud_Generador FOREIGN KEY (Id_Generador) REFERENCES USUARIO(Id_Usuario),
    CONSTRAINT FK_Solicitud_CentroDestino FOREIGN KEY (Id_Centro_Destino) REFERENCES CENTRO_ACOPIO(Id_Centro)
);

-- 9. LOTE
CREATE TABLE LOTE (
    Id_Lote INT IDENTITY(1,1) PRIMARY KEY,
    Id_Solicitud INT NOT NULL,
    Codigo_Lote VARCHAR(50) NOT NULL UNIQUE,
    Fecha_Creacion DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Lote_Solicitud FOREIGN KEY (Id_Solicitud) REFERENCES SOLICITUD_RECOLECCION(Id_Solicitud)
);

-- 10. RECEPCION 
CREATE TABLE RECEPCION (
    Id_Lote INT NOT NULL,
    Nro_Recepcion INT NOT NULL,
    Id_Operador INT NOT NULL,
    Fecha_Recepcion DATETIME2 NOT NULL DEFAULT GETDATE(),
    Observaciones TEXT,
    CONSTRAINT PK_Recepcion PRIMARY KEY (Id_Lote, Nro_Recepcion),
    CONSTRAINT FK_Recepcion_Lote FOREIGN KEY (Id_Lote) REFERENCES LOTE(Id_Lote),
    CONSTRAINT FK_Recepcion_Operador FOREIGN KEY (Id_Operador) REFERENCES USUARIO(Id_Usuario)
);

-- 11. DISPOSITIVO
CREATE TABLE DISPOSITIVO (
    Id_Dispositivo INT IDENTITY(1,1) PRIMARY KEY,
    Id_Lote INT NOT NULL,
    Codigo_Unico VARCHAR(100) NOT NULL UNIQUE,
    Marca VARCHAR(50) NOT NULL,
    Modelo VARCHAR(50) NOT NULL,
    Peso_Kg DECIMAL(8,2) NOT NULL CHECK (Peso_Kg > 0),
    Condicion_Inicial VARCHAR(50) NOT NULL,
    CONSTRAINT FK_Dispositivo_Lote FOREIGN KEY (Id_Lote) REFERENCES LOTE(Id_Lote)
);

-- 12. EVALUACION_TECNICA
CREATE TABLE EVALUACION_TECNICA (
    Id_Evaluacion INT IDENTITY(1,1) PRIMARY KEY,
    Id_Dispositivo INT NOT NULL,
    Id_Tecnico INT NOT NULL,
    Id_Categoria INT NOT NULL,
    Clasificacion_Tecnica VARCHAR(30) NOT NULL CHECK (Clasificacion_Tecnica IN ('REUTILIZABLE', 'REPARABLE', 'RECICLABLE', 'NO_RECUPERABLE')),
    Diagnostico VARCHAR(255) NOT NULL,
    Observaciones VARCHAR(500),
    Fecha_Evaluacion DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Evaluacion_Dispositivo FOREIGN KEY (Id_Dispositivo) REFERENCES DISPOSITIVO(Id_Dispositivo),
    CONSTRAINT FK_Evaluacion_Tecnico FOREIGN KEY (Id_Tecnico) REFERENCES USUARIO(Id_Usuario),
    CONSTRAINT FK_Evaluacion_Categoria FOREIGN KEY (Id_Categoria) REFERENCES CATEGORIA_RAEE(Id_Categoria)
);

-- 13. TRATAMIENTO
CREATE TABLE TRATAMIENTO (
    Id_Tratamiento INT IDENTITY(1,1) PRIMARY KEY,
    Id_Dispositivo INT NOT NULL,
    Id_Responsable INT NOT NULL,
    Tipo_Tratamiento VARCHAR(40) NOT NULL CHECK (Tipo_Tratamiento IN ('REACONDICIONAMIENTO', 'RECICLAJE', 'DISPOSICION_CONTROLADA')),
    Fecha_Inicio DATETIME2 NOT NULL DEFAULT GETDATE(),
    Fecha_Fin DATETIME2 NULL,
    Resultado VARCHAR(255),
    CONSTRAINT FK_Tratamiento_Dispositivo FOREIGN KEY (Id_Dispositivo) REFERENCES DISPOSITIVO(Id_Dispositivo),
    CONSTRAINT FK_Tratamiento_Responsable FOREIGN KEY (Id_Responsable) REFERENCES USUARIO(Id_Usuario),
    CONSTRAINT CK_Tratamiento_Fechas CHECK (Fecha_Fin IS NULL OR Fecha_Fin >= Fecha_Inicio)
);

-- 14. DESTINO_FINAL
CREATE TABLE DESTINO_FINAL (
    Id_Destino INT IDENTITY(1,1) PRIMARY KEY,
    Id_Dispositivo INT NOT NULL UNIQUE,
    Id_Beneficiario INT NULL,
    Tipo_Destino VARCHAR(40) NOT NULL CHECK (Tipo_Destino IN ('REACONDICIONAMIENTO', 'RECICLAJE', 'DISPOSICION_CONTROLADA', 'ASIGNADO')),
    Fecha_Cierre DATETIME2 NOT NULL DEFAULT GETDATE(),
    Certificado VARCHAR(100),
    CONSTRAINT FK_Destino_Dispositivo FOREIGN KEY (Id_Dispositivo) REFERENCES DISPOSITIVO(Id_Dispositivo),
    CONSTRAINT FK_Destino_Beneficiario FOREIGN KEY (Id_Beneficiario) REFERENCES BENEFICIARIO(Id_Beneficiario)
);

-- 15. INVENTARIO
CREATE TABLE INVENTARIO (
    Id_Inventario INT IDENTITY(1,1) PRIMARY KEY,
    Id_Dispositivo INT NOT NULL UNIQUE,
    Id_Centro INT NOT NULL,
    Ubicacion_Fisica VARCHAR(100) NOT NULL,
    Estado_Actual VARCHAR(30) NOT NULL DEFAULT 'DISPONIBLE',
    Fecha_Ingreso DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Inventario_Dispositivo FOREIGN KEY (Id_Dispositivo) REFERENCES DISPOSITIVO(Id_Dispositivo),
    CONSTRAINT FK_Inventario_Centro FOREIGN KEY (Id_Centro) REFERENCES CENTRO_ACOPIO(Id_Centro)
);

-- 16. HISTORIAL_ESTADO 
CREATE TABLE HISTORIAL_ESTADO (
    Id_Historial INT IDENTITY(1,1) PRIMARY KEY,
    Id_Dispositivo INT NOT NULL,
    Id_Usuario INT NOT NULL,
    Estado VARCHAR(30) NOT NULL CHECK (Estado IN ('REGISTRADO', 'RECOLECTADO', 'RECIBIDO', 'EVALUADO', 'REACONDICIONAMIENTO', 'RECICLAJE', 'DISPOSICION_CONTROLADA', 'TRANSFERIDO', 'CERRADO')),
    Fecha_Hora DATETIME2 NOT NULL DEFAULT GETDATE(),
    Observacion VARCHAR(255),
    CONSTRAINT UQ_Historial_Dispositivo_Fecha UNIQUE (Id_Dispositivo, Fecha_Hora),
    CONSTRAINT FK_Historial_Dispositivo FOREIGN KEY (Id_Dispositivo) REFERENCES DISPOSITIVO(Id_Dispositivo),
    CONSTRAINT FK_Historial_Usuario FOREIGN KEY (Id_Usuario) REFERENCES USUARIO(Id_Usuario)
);


-- 17. TRANSFERENCIA
CREATE TABLE TRANSFERENCIA (
    Id_Transferencia INT IDENTITY(1,1) PRIMARY KEY,
    Id_Centro_Origen INT NOT NULL,
    Id_Centro_Destino INT NOT NULL,
    Id_Usuario_Autoriza INT NOT NULL,
    Fecha_Transferencia DATETIME2 NOT NULL DEFAULT GETDATE(),
    Estado VARCHAR(30) NOT NULL CHECK (Estado IN ('EN_TRANSITO', 'RECIBIDO', 'CANCELADO')) DEFAULT 'EN_TRANSITO',
    CONSTRAINT CK_Transferencia_CentroDiff CHECK (Id_Centro_Origen <> Id_Centro_Destino),
    CONSTRAINT FK_Transferencia_Origen FOREIGN KEY (Id_Centro_Origen) REFERENCES CENTRO_ACOPIO(Id_Centro),
    CONSTRAINT FK_Transferencia_Destino FOREIGN KEY (Id_Centro_Destino) REFERENCES CENTRO_ACOPIO(Id_Centro),
    CONSTRAINT FK_Transferencia_Autoriza FOREIGN KEY (Id_Usuario_Autoriza) REFERENCES USUARIO(Id_Usuario)
);

-- 18. DETALLE_TRANSFERENCIA (Tabla intermedia N:M)
CREATE TABLE DETALLE_TRANSFERENCIA (
    Id_Transferencia INT NOT NULL,
    Id_Dispositivo INT NOT NULL,
    CONSTRAINT PK_Detalle_Transferencia PRIMARY KEY (Id_Transferencia, Id_Dispositivo),
    CONSTRAINT FK_DetalleTransf_Transferencia FOREIGN KEY (Id_Transferencia) REFERENCES TRANSFERENCIA(Id_Transferencia),
    CONSTRAINT FK_DetalleTransf_Dispositivo FOREIGN KEY (Id_Dispositivo) REFERENCES DISPOSITIVO(Id_Dispositivo)
);

-- 19. EVIDENCIA 
CREATE TABLE EVIDENCIA (
    Id_Transferencia INT NOT NULL,
    Nro_Evidencia INT NOT NULL,
    Url_Archivo VARCHAR(500) NOT NULL,
    Tipo_Evidencia VARCHAR(50) NOT NULL,
    Fecha_Carga DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_Evidencia PRIMARY KEY (Id_Transferencia, Nro_Evidencia),
    CONSTRAINT FK_Evidencia_Transferencia FOREIGN KEY (Id_Transferencia) REFERENCES TRANSFERENCIA(Id_Transferencia)
);

-- 20. INDICADOR
CREATE TABLE INDICADOR (
    Id_Indicador INT IDENTITY(1,1) PRIMARY KEY,
    Id_Centro INT NOT NULL,
    Nombre_Indicador VARCHAR(100) NOT NULL,
    Valor DECIMAL(12,2) NOT NULL,
    Umbral DECIMAL(12,2) NULL,
    Fecha_Calculo DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Indicador_Centro FOREIGN KEY (Id_Centro) REFERENCES CENTRO_ACOPIO(Id_Centro)
);

-- 21. ALERTA
CREATE TABLE ALERTA (
    Id_Alerta INT IDENTITY(1,1) PRIMARY KEY,
    Id_Indicador INT NOT NULL,
    Nivel VARCHAR(10) NOT NULL CHECK (Nivel IN ('BAJO', 'MEDIO', 'ALTO')),
    Mensaje VARCHAR(255) NOT NULL,
    Fecha_Generacion DATETIME2 NOT NULL DEFAULT GETDATE(),
    Estado VARCHAR(20) NOT NULL CHECK (Estado IN ('PENDIENTE', 'ATENDIDA')) DEFAULT 'PENDIENTE',
    CONSTRAINT FK_Alerta_Indicador FOREIGN KEY (Id_Indicador) REFERENCES INDICADOR(Id_Indicador)
);

-- 22. NODO_RED
CREATE TABLE NODO_RED (
    Id_Nodo INT IDENTITY(1,1) PRIMARY KEY,
    Id_Centro INT NOT NULL UNIQUE,
    Nombre_Nodo VARCHAR(100) NOT NULL,
    Tipo_Nodo VARCHAR(30) NOT NULL CHECK (Tipo_Nodo IN ('ORIGEN', 'INTERMEDIO', 'SUMIDERO')),
    CONSTRAINT FK_Nodo_Centro FOREIGN KEY (Id_Centro) REFERENCES CENTRO_ACOPIO(Id_Centro)
);

-- 23. ARISTA_RED
CREATE TABLE ARISTA_RED (
    Id_Arista INT IDENTITY(1,1) PRIMARY KEY,
    Id_Nodo_Origen INT NOT NULL,
    Id_Nodo_Destino INT NOT NULL,
    Capacidad_Kg DECIMAL(10,2) NOT NULL CHECK (Capacidad_Kg >= 0),
    Distancia_Km DECIMAL(8,2) NULL,
    CONSTRAINT CK_Arista_NodosDiff CHECK (Id_Nodo_Origen <> Id_Nodo_Destino),
    CONSTRAINT FK_Arista_Origen FOREIGN KEY (Id_Nodo_Origen) REFERENCES NODO_RED(Id_Nodo),
    CONSTRAINT FK_Arista_Destino FOREIGN KEY (Id_Nodo_Destino) REFERENCES NODO_RED(Id_Nodo)
);

-- 24. ESCENARIO_FLUJO
CREATE TABLE ESCENARIO_FLUJO (
    Id_Escenario INT IDENTITY(1,1) PRIMARY KEY,
    Nombre VARCHAR(100) NOT NULL,
    Fecha DATETIME2 NOT NULL DEFAULT GETDATE(),
    Flujo_Maximo DECIMAL(12,2) NOT NULL CHECK (Flujo_Maximo >= 0),
    Corte_Minimo DECIMAL(12,2) NOT NULL CHECK (Corte_Minimo >= 0)
);

-- 25. ARISTA_ESCENARIO (Tabla intermedia N:M)
CREATE TABLE ARISTA_ESCENARIO (
    Id_Arista INT NOT NULL,
    Id_Escenario INT NOT NULL,
    Flujo_Asignado DECIMAL(12,2) NOT NULL CHECK (Flujo_Asignado >= 0),
    En_Corte_Minimo BIT NOT NULL DEFAULT 0,
    CONSTRAINT PK_Arista_Escenario PRIMARY KEY (Id_Arista, Id_Escenario),
    CONSTRAINT FK_AristaEsc_Arista FOREIGN KEY (Id_Arista) REFERENCES ARISTA_RED(Id_Arista),
    CONSTRAINT FK_AristaEsc_Escenario FOREIGN KEY (Id_Escenario) REFERENCES ESCENARIO_FLUJO(Id_Escenario)
);
GO