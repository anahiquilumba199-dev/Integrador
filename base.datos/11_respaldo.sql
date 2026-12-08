-- ============================================================================
-- 11_respaldo.sql - RESPALDO, BORRADO DE PRUEBA Y RESTAURACIÓN
-- ============================================================================

-- a) Respaldo completo de la base de datos en la carpeta de respaldos por defecto
BACKUP DATABASE RAEE
TO DISK = N'RAEE_Fase4.bak'
WITH INIT, STATS = 10;
GO

-- b) Borrado intencional de algunos datos y conteo de filas antes y después
USE RAEE;
GO

SELECT 'Antes del borrado' AS Momento, COUNT(*) AS Filas_Historial
FROM HISTORIAL_ESTADO;

DELETE TOP (50) FROM HISTORIAL_ESTADO
WHERE Observacion LIKE '%prueba%';

SELECT 'Después del borrado' AS Momento, COUNT(*) AS Filas_Historial
FROM HISTORIAL_ESTADO;
GO

-- c) Restauración desde master con WITH REPLACE y verificación final
USE master;
GO

ALTER DATABASE RAEE SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
GO

RESTORE DATABASE RAEE
FROM DISK = N'RAEE_Fase4.bak'
WITH REPLACE, STATS = 10;
GO

ALTER DATABASE RAEE SET MULTI_USER;
GO

USE RAEE;
GO

SELECT 'Después de restaurar' AS Momento, COUNT(*) AS Filas_Historial
FROM HISTORIAL_ESTADO;
GO