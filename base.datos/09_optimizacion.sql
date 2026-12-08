USE RAEE;
GO

-- ============================================================================
-- 09_optimizacion.sql - CARGA VOLUMÉTRICA, ÍNDICES Y MEDICIÓN DE RENDIMIENTO
-- ============================================================================

SET NOCOUNT ON; --se usa este comando con la finalidad de evitar mostrar  
GO		-- mensajes innecesarios como 1 row affected 

-- ----------------------------------------------------------------------------
-- a) Garantizar datos base mínimos y cargar al menos 5,000 dispositivos
--    con su respectivo INVENTARIO e HISTORIAL_ESTADO
-- ----------------------------------------------------------------------------
DECLARE @IdOrg INT = (SELECT TOP 1 Id_Organizacion FROM ORGANIZACION ORDER BY Id_Organizacion);
IF @IdOrg IS NULL
BEGIN
    INSERT INTO ORGANIZACION (Nombre, Tipo_Organizacion, Direccion)
    VALUES ('Organizacion Base RAEE', 'GESTOR', 'Av. Principal S/N');
    SET @IdOrg = SCOPE_IDENTITY();
END;

DECLARE @IdRol INT = (SELECT TOP 1 Id_Rol FROM ROL ORDER BY Id_Rol);
IF @IdRol IS NULL
BEGIN
    INSERT INTO ROL (Nombre_Rol, Descripcion)
    VALUES ('OPERADOR_OPT', 'Rol operativo para pruebas de optimizacion');
    SET @IdRol = SCOPE_IDENTITY();
END;

DECLARE @IdUsuario INT = (SELECT TOP 1 Id_Usuario FROM USUARIO ORDER BY Id_Usuario);
IF @IdUsuario IS NULL
BEGIN
    INSERT INTO USUARIO (Id_Organizacion, Id_Rol, Nombre, Email, Hash_Password, Estado)
    VALUES (@IdOrg, @IdRol, 'Operador Pruebas', 'opt.raee@ejemplo.local', 'HASH_DEMO_123', 'ACTIVO');
    SET @IdUsuario = SCOPE_IDENTITY();
END;

DECLARE @IdCentro1 INT = (SELECT TOP 1 Id_Centro FROM CENTRO_ACOPIO ORDER BY Id_Centro);
IF @IdCentro1 IS NULL
BEGIN
    INSERT INTO CENTRO_ACOPIO (Id_Organizacion, Nombre, Tipo_Centro, Direccion, Capacidad_Max_Kg, Estado)
    VALUES (@IdOrg, 'Centro Norte', 'ACOPIO', 'Sector Norte 101', 50000.00, 'OPERATIVO');
    SET @IdCentro1 = SCOPE_IDENTITY();
END;

DECLARE @IdCentro2 INT = (
    SELECT TOP 1 Id_Centro FROM CENTRO_ACOPIO WHERE Id_Centro <> @IdCentro1 ORDER BY Id_Centro
);
IF @IdCentro2 IS NULL
BEGIN
    INSERT INTO CENTRO_ACOPIO (Id_Organizacion, Nombre, Tipo_Centro, Direccion, Capacidad_Max_Kg, Estado)
    VALUES (@IdOrg, 'Centro Sur', 'TRATAMIENTO', 'Sector Sur 202', 75000.00, 'OPERATIVO');
    SET @IdCentro2 = SCOPE_IDENTITY();
END;

DECLARE @IdSolicitud INT = (SELECT TOP 1 Id_Solicitud FROM SOLICITUD_RECOLECCION ORDER BY Id_Solicitud);
IF @IdSolicitud IS NULL
BEGIN
    INSERT INTO SOLICITUD_RECOLECCION (Id_Generador, Id_Centro_Destino, Estado)
    VALUES (@IdUsuario, @IdCentro1, 'EN_PROCESO');
    SET @IdSolicitud = SCOPE_IDENTITY();
END;

DECLARE @IdLote INT = (SELECT TOP 1 Id_Lote FROM LOTE ORDER BY Id_Lote);
IF @IdLote IS NULL
BEGIN
    INSERT INTO LOTE (Id_Solicitud, Codigo_Lote)
    VALUES (@IdSolicitud, 'LOTE-OPT-0001');
    SET @IdLote = SCOPE_IDENTITY();
END;

-- Insertar dispositivos hasta llegar al menos a 5,200 en total
DECLARE @TotalActual INT = (SELECT COUNT(*) FROM DISPOSITIVO);
DECLARE @MetaDispositivos INT = 5200;
DECLARE @Faltantes INT = CASE WHEN @TotalActual < @MetaDispositivos THEN @MetaDispositivos - @TotalActual ELSE 0 END;

IF @Faltantes > 0
BEGIN
    CREATE TABLE #NuevosDispositivos (
        Id_Dispositivo INT PRIMARY KEY,
        NroSecuencia INT NOT NULL
    );

    ;WITH N1 AS (
        SELECT 1 AS n UNION ALL SELECT 2 UNION ALL SELECT 3 UNION ALL SELECT 4 UNION ALL SELECT 5
        UNION ALL SELECT 6 UNION ALL SELECT 7 UNION ALL SELECT 8 UNION ALL SELECT 9 UNION ALL SELECT 10
    ),
    Nums AS (
        SELECT TOP (@Faltantes)
            ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) AS rn
        FROM N1 a
        CROSS JOIN N1 b
        CROSS JOIN N1 c
        CROSS JOIN N1 d
        CROSS JOIN N1 e
    )
    INSERT INTO DISPOSITIVO (Id_Lote, Codigo_Unico, Marca, Modelo, Peso_Kg, Condicion_Inicial)
    OUTPUT inserted.Id_Dispositivo,
           CAST(RIGHT(inserted.Codigo_Unico, 7) AS INT) AS NroSecuencia
    INTO #NuevosDispositivos (Id_Dispositivo, NroSecuencia)
    SELECT
        @IdLote,
        'SN-OPT-' + RIGHT('0000000' + CAST((@TotalActual + rn) AS VARCHAR(7)), 7),
        CASE (rn % 4)
            WHEN 0 THEN 'Dell'
            WHEN 1 THEN 'HP'
            WHEN 2 THEN 'Lenovo'
            ELSE 'Samsung'
        END,
        CASE (rn % 3)
            WHEN 0 THEN 'Latitude-5420'
            WHEN 1 THEN 'ProBook-450'
            ELSE 'Galaxy-Tab-A8'
        END,
        CAST(0.50 + ((rn % 25) * 0.35) AS DECIMAL(8,2)),
        CASE (rn % 3)
            WHEN 0 THEN 'Operativo'
            WHEN 1 THEN 'Con falla menor'
            ELSE 'Deteriorado'
        END
    FROM Nums;

    -- Crear registro en INVENTARIO para cada nuevo dispositivo
    INSERT INTO INVENTARIO (Id_Dispositivo, Id_Centro, Ubicacion_Fisica, Estado_Actual, Fecha_Ingreso)
    SELECT
        nd.Id_Dispositivo,
        CASE WHEN nd.NroSecuencia % 2 = 0 THEN @IdCentro1 ELSE @IdCentro2 END,
        'ESTANTE-' + CAST(((nd.NroSecuencia % 20) + 1) AS VARCHAR(3)),
        CASE (nd.NroSecuencia % 4)
            WHEN 0 THEN 'DISPONIBLE'
            WHEN 1 THEN 'EVALUADO'
            WHEN 2 THEN 'RECICLAJE'
            ELSE 'REACONDICIONAMIENTO'
        END,
        DATEADD(minute, -(nd.NroSecuencia % 10000), GETDATE())
    FROM #NuevosDispositivos nd
    WHERE NOT EXISTS (
        SELECT 1 FROM INVENTARIO inv WHERE inv.Id_Dispositivo = nd.Id_Dispositivo
    );

    -- Crear historial inicial con Fecha_Hora distinta por dispositivo para cumplir UQ_Historial_Dispositivo_Fecha
    INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Fecha_Hora, Observacion)
    SELECT
        nd.Id_Dispositivo,
        @IdUsuario,
        'REGISTRADO',
        DATEADD(second, -nd.NroSecuencia, '2026-11-01 08:00:00'),
        'Carga masiva inicial para prueba de rendimiento'
    FROM #NuevosDispositivos nd
    WHERE NOT EXISTS (
        SELECT 1
        FROM HISTORIAL_ESTADO h
        WHERE h.Id_Dispositivo = nd.Id_Dispositivo
          AND h.Fecha_Hora = DATEADD(second, -nd.NroSecuencia, '2026-11-01 08:00:00')
    );

    -- Segundo evento de historial para los pares, desplazado en segundos
    INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Fecha_Hora, Observacion)
    SELECT
        nd.Id_Dispositivo,
        @IdUsuario,
        CASE (nd.NroSecuencia % 3)
            WHEN 0 THEN 'EVALUADO'
            WHEN 1 THEN 'RECICLAJE'
            ELSE 'REACONDICIONAMIENTO'
        END,
        DATEADD(second, 3600 - nd.NroSecuencia, '2026-11-01 08:00:00'),
        'Actualizacion de estado en prueba de carga'
    FROM #NuevosDispositivos nd
    WHERE nd.NroSecuencia % 2 = 0
      AND NOT EXISTS (
          SELECT 1
          FROM HISTORIAL_ESTADO h
          WHERE h.Id_Dispositivo = nd.Id_Dispositivo
            AND h.Fecha_Hora = DATEADD(second, 3600 - nd.NroSecuencia, '2026-11-01 08:00:00')
      );

    DROP TABLE #NuevosDispositivos;
END;

SELECT
    (SELECT COUNT(*) FROM DISPOSITIVO) AS Total_Dispositivos,
    (SELECT COUNT(*) FROM INVENTARIO) AS Total_Inventario,
    (SELECT COUNT(*) FROM HISTORIAL_ESTADO) AS Total_Historial;
GO

-- Asegurar que los índices no existan antes de medir el "ANTES"
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Historial_Dispositivo_Fecha' AND object_id = OBJECT_ID('HISTORIAL_ESTADO'))
    DROP INDEX IX_Historial_Dispositivo_Fecha ON HISTORIAL_ESTADO;

IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Inventario_Centro_Estado' AND object_id = OBJECT_ID('INVENTARIO'))
    DROP INDEX IX_Inventario_Centro_Estado ON INVENTARIO;

IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Inventario_Estado_Dispositivo' AND object_id = OBJECT_ID('INVENTARIO'))
    DROP INDEX IX_Inventario_Estado_Dispositivo ON INVENTARIO;
GO

-- ----------------------------------------------------------------------------
-- b) y c) ANTES DE CREAR ÍNDICES: Lecturas lógicas y plan de ejecución
-- ----------------------------------------------------------------------------
SET STATISTICS IO ON;
SET STATISTICS TIME ON;
GO

PRINT '=== ANTES DE ÍNDICES - Consulta 1: Historial de un dispositivo ===';
SELECT Id_Historial, Id_Dispositivo, Id_Usuario, Estado, Fecha_Hora, Observacion
FROM HISTORIAL_ESTADO
WHERE Id_Dispositivo = 2500
ORDER BY Fecha_Hora DESC;

PRINT '=== ANTES DE ÍNDICES - Consulta 2: Inventario por centro y estado ===';
SELECT Id_Inventario, Id_Dispositivo, Id_Centro, Ubicacion_Fisica, Estado_Actual
FROM INVENTARIO
WHERE Id_Centro = 1
  AND Estado_Actual = 'DISPONIBLE';

PRINT '=== ANTES DE ÍNDICES - Consulta 3: Dispositivos pendientes de evaluación ===';
SELECT d.Id_Dispositivo, d.Codigo_Unico, d.Marca, d.Modelo, i.Id_Centro, i.Estado_Actual
FROM DISPOSITIVO d
INNER JOIN INVENTARIO i ON d.Id_Dispositivo = i.Id_Dispositivo
WHERE i.Estado_Actual = 'DISPONIBLE'
  AND NOT EXISTS (
      SELECT 1
      FROM EVALUACION_TECNICA et
      WHERE et.Id_Dispositivo = d.Id_Dispositivo
  );
GO

SET STATISTICS IO OFF;
SET STATISTICS TIME OFF;
GO

-- ----------------------------------------------------------------------------
-- d) Creación de índices y justificación de columnas + INCLUDE
-- ----------------------------------------------------------------------------
-- 1) Para Consulta 1: filtra por Id_Dispositivo y ordena por Fecha_Hora DESC.
--    Se incluye Estado y Observacion para evitar Key Lookups adicionales.
CREATE NONCLUSTERED INDEX IX_Historial_Dispositivo_Fecha
ON HISTORIAL_ESTADO (Id_Dispositivo, Fecha_Hora DESC)
INCLUDE (Id_Usuario, Estado, Observacion);

-- 2) Para Consulta 2: filtra por igualdad en Id_Centro y Estado_Actual.
--    Se incluye Id_Dispositivo y Ubicacion_Fisica para cubrir la proyección.
CREATE NONCLUSTERED INDEX IX_Inventario_Centro_Estado
ON INVENTARIO (Id_Centro, Estado_Actual)
INCLUDE (Id_Dispositivo, Ubicacion_Fisica);

-- 3) Para Consulta 3: filtra INVENTARIO por Estado_Actual y enlaza con Id_Dispositivo.
--    Incluir Id_Centro evita volver al índice clustered de INVENTARIO.
CREATE NONCLUSTERED INDEX IX_Inventario_Estado_Dispositivo
ON INVENTARIO (Estado_Actual, Id_Dispositivo)
INCLUDE (Id_Centro);
GO

-- ----------------------------------------------------------------------------
-- DESPUÉS DE CREAR ÍNDICES: Mismas 3 consultas para comparar lecturas y plan
-- ----------------------------------------------------------------------------
SET STATISTICS IO ON;
SET STATISTICS TIME ON;
GO

PRINT '=== DESPUÉS DE ÍNDICES - Consulta 1: Historial de un dispositivo ===';
SELECT Id_Historial, Id_Dispositivo, Id_Usuario, Estado, Fecha_Hora, Observacion
FROM HISTORIAL_ESTADO
WHERE Id_Dispositivo = 2500
ORDER BY Fecha_Hora DESC;

PRINT '=== DESPUÉS DE ÍNDICES - Consulta 2: Inventario por centro y estado ===';
SELECT Id_Inventario, Id_Dispositivo, Id_Centro, Ubicacion_Fisica, Estado_Actual
FROM INVENTARIO
WHERE Id_Centro = 1
  AND Estado_Actual = 'DISPONIBLE';

PRINT '=== DESPUÉS DE ÍNDICES - Consulta 3: Dispositivos pendientes de evaluación ===';
SELECT d.Id_Dispositivo, d.Codigo_Unico, d.Marca, d.Modelo, i.Id_Centro, i.Estado_Actual
FROM DISPOSITIVO d
INNER JOIN INVENTARIO i ON d.Id_Dispositivo = i.Id_Dispositivo
WHERE i.Estado_Actual = 'DISPONIBLE'
  AND NOT EXISTS (
      SELECT 1
      FROM EVALUACION_TECNICA et
      WHERE et.Id_Dispositivo = d.Id_Dispositivo
  );
GO

SET STATISTICS IO OFF;
SET STATISTICS TIME OFF;
GO