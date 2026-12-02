USE RAEE;
GO

-- ============================================================================
-- 05_vistas.sql - CREACIÓN DE VISTAS DE NEGOCIO
-- ============================================================================

-- 1. Vista a) Estado actual de cada dispositivo, con su centro y si su trazabilidad está cerrada
IF OBJECT_ID('vw_Dispositivo_Estado_Actual', 'V') IS NOT NULL
    DROP VIEW vw_Dispositivo_Estado_Actual;
GO

CREATE VIEW vw_Dispositivo_Estado_Actual AS
SELECT 
    d.Id_Dispositivo,
    d.Codigo_Unico,
    d.Marca,
    d.Modelo,
    ISNULL(i.Estado_Actual, 'SIN INVENTARIO') AS Estado_Actual_Inventario,
    ISNULL(ca.Nombre, 'Sin Centro Asignado') AS Centro_Acopio,
    -- Valida si la trazabilidad está cerrada basándose en si existe el estado 'CERRADO' en su historial
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM HISTORIAL_ESTADO he 
            WHERE he.Id_Dispositivo = d.Id_Dispositivo AND he.Estado = 'CERRADO'
        ) THEN 'CERRADO'
        ELSE 'EN PROCESO'
    END AS Estado_Trazabilidad_Cerrado
FROM DISPOSITIVO d
LEFT JOIN INVENTARIO i ON d.Id_Dispositivo = i.Id_Dispositivo
LEFT JOIN CENTRO_ACOPIO ca ON i.Id_Centro = ca.Id_Centro;
GO

-- Ejemplo de uso para la vista a):
PRINT '--- PRUEBA VISTA A: Estado actual de dispositivos ---';
SELECT * FROM vw_Dispositivo_Estado_Actual;
GO


-- ============================================================================
-- 2. Vista b) Inventario por centro y estado
-- ============================================================================
IF OBJECT_ID('vw_Inventario_Por_Centro', 'V') IS NOT NULL
    DROP VIEW vw_Inventario_Por_Centro;
GO

CREATE VIEW vw_Inventario_Por_Centro AS
SELECT 
    ca.Id_Centro,
    ca.Nombre AS Centro_Acopio,
    ca.Tipo_Centro,
    i.Estado_Actual AS Estado_Stock,
    COUNT(i.Id_Dispositivo) AS Total_Dispositivos
FROM INVENTARIO i
INNER JOIN CENTRO_ACOPIO ca ON i.Id_Centro = ca.Id_Centro
GROUP BY ca.Id_Centro, ca.Nombre, ca.Tipo_Centro, i.Estado_Actual;
GO

-- Ejemplo de uso para la vista b):
PRINT '--- PRUEBA VISTA B: Inventario por centro y estado ---';
SELECT * FROM vw_Inventario_Por_Centro;
GO


-- ============================================================================
-- 3. Vista c) Dispositivos recibidos que aún esperan evaluación técnica
-- ============================================================================
IF OBJECT_ID('vw_Dispositivos_Pendientes_Evaluacion', 'V') IS NOT NULL
    DROP VIEW vw_Dispositivos_Pendientes_Evaluacion;
GO

CREATE VIEW vw_Dispositivos_Pendientes_Evaluacion AS
SELECT 
    d.Id_Dispositivo,
    d.Codigo_Unico,
    d.Marca,
    d.Modelo,
    d.Condicion_Inicial,
    l.Codigo_Lote,
    MAX(r.Fecha_Recepcion) AS Fecha_Recepcion
FROM DISPOSITIVO d
INNER JOIN LOTE l ON d.Id_Lote = l.Id_Lote
INNER JOIN RECEPCION r ON l.Id_Lote = r.Id_Lote
WHERE NOT EXISTS (
    SELECT 1 
    FROM EVALUACION_TECNICA et 
    WHERE et.Id_Dispositivo = d.Id_Dispositivo
)
GROUP BY 
    d.Id_Dispositivo,
    d.Codigo_Unico,
    d.Marca,
    d.Modelo,
    d.Condicion_Inicial,
    l.Codigo_Lote;
GO

-- Ejemplo de uso para la vista c):
PRINT '--- PRUEBA VISTA C: Dispositivos pendientes de evaluación ---';
SELECT * FROM vw_Dispositivos_Pendientes_Evaluacion;
GO