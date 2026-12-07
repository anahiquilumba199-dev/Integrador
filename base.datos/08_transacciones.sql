USE RAEE;
GO

-- ============================================================================
-- 08_transacciones.sql - DEMOSTRACIÓN DE TRANSACCIONES Y PROPIEDADES ACID
-- ============================================================================

-- ESCENARIO A: Transferencia correcta que termina en COMMIT
-- Propiedad ACID demostrada: ATOMICIDAD y DURABILIDAD
-- ============================================================================
PRINT '--- ESCENARIO A: Transferencia Exitosa (COMMIT) ---';

PRINT 'Estado ANTES de la transferencia (Dispositivo 13):';
SELECT d.Id_Dispositivo, d.Codigo_Unico, i.Id_Centro AS Centro_Actual, i.Estado_Actual
FROM DISPOSITIVO d 
JOIN INVENTARIO i ON d.Id_Dispositivo = i.Id_Dispositivo 
WHERE d.Id_Dispositivo = 3;

EXEC sp_TransferirDispositivo 
    @Id_Transferencia = 1, 
    @Id_Dispositivo = 3, 
    @Id_Centro_Nuevo = 2, 
    @Id_Usuario = 1;

PRINT 'Estado DESPUÉS de la transferencia exitosa:';
SELECT d.Id_Dispositivo, d.Codigo_Unico, i.Id_Centro AS Centro_Actual, i.Estado_Actual
FROM DISPOSITIVO d 
JOIN INVENTARIO i ON d.Id_Dispositivo = i.Id_Dispositivo 
WHERE d.Id_Dispositivo = 3;
GO


-- ============================================================================
-- ESCENARIO B: Transferencia con error forzado que termina en ROLLBACK
-- Propiedad ACID demostrada: ATOMICIDAD y CONSISTENCIA
-- ============================================================================
PRINT '------------------------------------------------------------';
PRINT '--- ESCENARIO B: Transferencia con Error Forzado (ROLLBACK) ---';

PRINT 'Estado ANTES del intento fallido (Dispositivo 14):';
SELECT d.Id_Dispositivo, d.Codigo_Unico, i.Id_Centro AS Centro_Actual, i.Estado_Actual
FROM DISPOSITIVO d 
JOIN INVENTARIO i ON d.Id_Dispositivo = i.Id_Centro 
WHERE d.Id_Dispositivo = 1;

BEGIN TRY
    BEGIN TRANSACTION;
        -- Operación 1 (Válida usando el dispositivo 14)
        UPDATE INVENTARIO SET Id_Centro = 1 WHERE Id_Dispositivo = 1;
        
        -- Operación 2 (Falla forzada por clave foránea al insertar un dispositivo inexistente)
        INSERT INTO DETALLE_TRANSFERENCIA (Id_Transferencia, Id_Dispositivo) 
        VALUES (1, 9999); 

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;
    
    PRINT '¡ÉXITO DEL ROLLBACK! Se detectó el error y se revirtieron los cambios a medias.';
    PRINT ERROR_MESSAGE();
END CATCH;

PRINT 'Estado DESPUÉS del ROLLBACK (El inventario se mantiene intacto):';
SELECT d.Id_Dispositivo, d.Codigo_Unico, i.Id_Centro AS Centro_Actual, i.Estado_Actual
FROM DISPOSITIVO d 
JOIN INVENTARIO i ON d.Id_Dispositivo = i.Id_Dispositivo 
WHERE d.Id_Dispositivo = 1;
GO


-- ============================================================================
-- ESCENARIO C: El mismo error SIN transacción (Datos a medias)
-- ============================================================================
PRINT '------------------------------------------------------------';
PRINT '--- ESCENARIO C: El mismo error SIN transacción (Datos a medias) ---';

PRINT 'Estado ANTES de la operación sin transacción (Dispositivo 15):';
SELECT d.Id_Dispositivo, d.Codigo_Unico, i.Id_Centro AS Centro_Actual, i.Estado_Actual
FROM DISPOSITIVO d 
JOIN INVENTARIO i ON d.Id_Dispositivo = i.Id_Dispositivo 
WHERE d.Id_Dispositivo = 2;

BEGIN TRY
    -- Sin transacción explícita: esta sentencia se confirma sola (autocommit)
    UPDATE INVENTARIO SET Id_Centro = 2 WHERE Id_Dispositivo = 2;
    PRINT 'Paso 1 ejecutado: El inventario se actualizó parcialmente.';

    -- Esta sentencia falla por llave foránea
    INSERT INTO DETALLE_TRANSFERENCIA (Id_Transferencia, Id_Dispositivo) 
    VALUES (1, 9999);
END TRY
BEGIN CATCH
    PRINT 'Ocurrió el error esperado en el paso 2:';
    PRINT ERROR_MESSAGE();
END CATCH;

PRINT 'ESTADO FINAL CORRUPTO (Datos a medias): El inventario cambió de centro, pero no se registró el detalle.';
SELECT d.Id_Dispositivo, d.Codigo_Unico, i.Id_Centro AS Centro_Actual, i.Estado_Actual
FROM DISPOSITIVO d 
JOIN INVENTARIO i ON d.Id_Dispositivo = i.Id_Dispositivo 
WHERE d.Id_Dispositivo = 2;
GO