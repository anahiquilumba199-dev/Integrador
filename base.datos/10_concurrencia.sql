USE RAEE;
GO

-- ============================================================================
-- 10_concurrencia.sql - BLOQUEOS Y NIVELES DE AISLAMIENTO
-- ============================================================================

-- ----------------------------------------------------------------------------
-- a) Transferencia sin confirmar (BEGIN TRAN sin COMMIT), inspección de
--    bloqueos con sys.dm_tran_locks y cierre con ROLLBACK
-- ----------------------------------------------------------------------------
PRINT '=== a) Bloqueo por transferencia sin confirmar (BEGIN TRAN + ROLLBACK) ===';

BEGIN TRANSACTION;
    UPDATE INVENTARIO
    SET Id_Centro = 2
    WHERE Id_Dispositivo = 1;

    SELECT
        tl.request_session_id AS Session_ID,
        tl.resource_type AS Tipo_Recurso,
        tl.request_mode AS Modo_Bloqueo,
        tl.request_status AS Estado_Solicitud,
        COALESCE(
            CASE WHEN tl.resource_type = 'OBJECT' THEN OBJECT_NAME(tl.resource_associated_entity_id, DB_ID('RAEE')) END,
            OBJECT_NAME(p.object_id, DB_ID('RAEE')),
            OBJECT_NAME(au_p.object_id, DB_ID('RAEE')),
            '(BD / Sin objeto)'
        ) AS Tabla_Objeto
    FROM sys.dm_tran_locks AS tl
    LEFT JOIN sys.partitions AS p
        ON tl.resource_type IN ('HOBT', 'KEY', 'PAGE', 'RID')
       AND p.hobt_id = tl.resource_associated_entity_id
    LEFT JOIN sys.allocation_units AS au
        ON tl.resource_type = 'ALLOCATION_UNIT'
       AND au.allocation_unit_id = tl.resource_associated_entity_id
    LEFT JOIN sys.partitions AS au_p
        ON au.container_id = au_p.hobt_id
    WHERE tl.resource_database_id = DB_ID('RAEE')
      AND tl.request_session_id = @@SPID
    ORDER BY tl.resource_type, tl.request_mode;

ROLLBACK TRANSACTION;
PRINT 'Transacción revertida con ROLLBACK; bloqueos liberados.';
GO

-- ----------------------------------------------------------------------------
-- b) Lectura del inventario en dos niveles de aislamiento:
--    READ COMMITTED vs. REPEATABLE READ
-- ----------------------------------------------------------------------------
PRINT '=== b1) Lectura de INVENTARIO bajo READ COMMITTED ===';

SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
BEGIN TRANSACTION;
    SELECT TOP 10 Id_Inventario, Id_Dispositivo, Id_Centro, Estado_Actual
    FROM INVENTARIO
    WHERE Id_Centro = 1;

    SELECT
        resource_type AS Tipo_Recurso,
        request_mode AS Modo_Bloqueo,
        request_status AS Estado_Solicitud,
        COUNT(*) AS Cantidad_Bloqueos
    FROM sys.dm_tran_locks
    WHERE resource_database_id = DB_ID('RAEE')
      AND request_session_id = @@SPID
      AND resource_type IN ('KEY', 'PAGE', 'RID', 'OBJECT')
    GROUP BY resource_type, request_mode, request_status;
COMMIT TRANSACTION;
GO

PRINT '=== b2) Lectura de INVENTARIO bajo REPEATABLE READ ===';

SET TRANSACTION ISOLATION LEVEL REPEATABLE READ;
BEGIN TRANSACTION;
    SELECT TOP 10 Id_Inventario, Id_Dispositivo, Id_Centro, Estado_Actual
    FROM INVENTARIO
    WHERE Id_Centro = 1;

    SELECT
        resource_type AS Tipo_Recurso,
        request_mode AS Modo_Bloqueo,
        request_status AS Estado_Solicitud,
        COUNT(*) AS Cantidad_Bloqueos
    FROM sys.dm_tran_locks
    WHERE resource_database_id = DB_ID('RAEE')
      AND request_session_id = @@SPID
      AND resource_type IN ('KEY', 'PAGE', 'RID', 'OBJECT')
    GROUP BY resource_type, request_mode, request_status;
COMMIT TRANSACTION;
GO

SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
GO

-- ----------------------------------------------------------------------------
-- c) Comentario sobre nivel de aislamiento para transferencias y anomalías
-- ----------------------------------------------------------------------------
/*
¿Qué nivel de aislamiento usar en transferencias y qué problema evita cada uno?

1. Para transferencias entre centros de acopio (donde se valida y actualiza
   INVENTARIO), conviene usar transacciones explícitas con READ COMMITTED como
   base o REPEATABLE READ / SERIALIZABLE cuando exista alta contención sobre
   los mismos registros de inventario.

2. Problemas de concurrencia:
   - Lectura sucia (Dirty Read): leer datos modificados por otra transacción
     aún no confirmada (que puede hacer ROLLBACK). READ COMMITTED y superiores
     la evitan.
   - Lectura no repetible (Non-Repeatable Read): leer dos veces la misma fila
     en una transacción y ver valores cambiados por otra transacción.
     REPEATABLE READ la evita reteniendo bloqueos compartidos (S) hasta el fin
     de la transacción.
   - Lectura fantasma (Phantom Read): que aparezcan filas nuevas al repetir un
     mismo filtro dentro de una transacción. REPEATABLE READ no la impide por
     sí solo; requiere bloqueos de rango / SERIALIZABLE.
*/