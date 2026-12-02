USE RAEE;
GO

-- ============================================================================
-- a) Historial completo de estados de un dispositivo específico
-- ============================================================================
PRINT '--- CONSULTA A: Historial completo de estados ---';
SELECT 
    d.Codigo_Unico AS Num_Serie,
    d.Marca,
    d.Modelo,
    he.Estado AS Estado_Historial,
    he.Fecha_Hora,
    he.Observacion,
    u.Nombre AS Registrado_Por
FROM DISPOSITIVO d
INNER JOIN HISTORIAL_ESTADO he ON d.Id_Dispositivo = he.Id_Dispositivo
INNER JOIN USUARIO u ON he.Id_Usuario = u.Id_Usuario
WHERE d.Codigo_Unico = 'SN-LEQ-9001'
ORDER BY he.Fecha_Hora ASC;
GO


-- ============================================================================
-- b) Inventario por centro de acopio y estado actual (GROUP BY)
-- ============================================================================
PRINT '--- CONSULTA B: Inventario por centro y estado ---';
SELECT 
    ca.Nombre AS Centro_Acopio,
    i.Estado_Actual AS Estado_Stock,
    COUNT(i.Id_Dispositivo) AS Total_Dispositivos
FROM INVENTARIO i
INNER JOIN CENTRO_ACOPIO ca ON i.Id_Centro = ca.Id_Centro
GROUP BY ca.Nombre, i.Estado_Actual;
GO


-- ============================================================================
-- c) Dispositivos por categoría y clasificación técnica (Vía Evaluación Técnica)
-- ============================================================================
PRINT '--- CONSULTA C: Dispositivos por categoría y clasificación técnica ---';
SELECT 
    c.Nombre_Categoria,
    ISNULL(et.Clasificacion_Tecnica, 'Sin Evaluación') AS Clasificacion_Tecnica,
    COUNT(d.Id_Dispositivo) AS Total_Dispositivos
FROM DISPOSITIVO d
LEFT JOIN EVALUACION_TECNICA et ON d.Id_Dispositivo = et.Id_Dispositivo
LEFT JOIN CATEGORIA_RAEE c ON et.Id_Categoria = c.Id_Categoria
GROUP BY c.Nombre_Categoria, et.Clasificacion_Tecnica;
GO


-- ============================================================================
-- d) Porcentaje de dispositivos con trazabilidad cerrada (Subconsultas)
-- ============================================================================
PRINT '--- CONSULTA D: Porcentaje de trazabilidad cerrada ---';
SELECT 
    (SELECT COUNT(DISTINCT he.Id_Dispositivo) FROM HISTORIAL_ESTADO he WHERE he.Estado = 'CERRADO') AS Dispositivos_Cerrados,
    (SELECT COUNT(*) FROM DISPOSITIVO) AS Total_Dispositivos,
    CAST(
        (SELECT COUNT(DISTINCT he.Id_Dispositivo) FROM HISTORIAL_ESTADO he WHERE he.Estado = 'CERRADO') * 100.0 / 
        (SELECT COUNT(*) FROM DISPOSITIVO) AS DECIMAL(5,2)
    ) AS Porcentaje_Cerrado_Pct;
GO


-- ============================================================================
-- e) Dispositivos ya recibidos que aún no tienen evaluación técnica
-- ============================================================================
PRINT '--- CONSULTA E: Dispositivos recibidos sin evaluación técnica ---';
SELECT 
    d.Id_Dispositivo,
    d.Codigo_Unico,
    d.Marca,
    d.Modelo
FROM DISPOSITIVO d
INNER JOIN LOTE l ON d.Id_Lote = l.Id_Lote
INNER JOIN RECEPCION r ON l.Id_Lote = r.Id_Lote
WHERE d.Id_Dispositivo NOT IN (
    SELECT Id_Dispositivo FROM EVALUACION_TECNICA
);
GO