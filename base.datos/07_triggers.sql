USE RAEE;
GO

-- ============================================================================
-- 07_triggers.sql - CREACIÓN DE TRIGGERS Y PRUEBAS
-- ============================================================================


-- ============================================================================
-- 1. TRIGGER A: Automatizar registro en historial y auditoría ante cambios de estado
-- ============================================================================
IF OBJECT_ID('trg_AuditarCambioDispositivo', 'TR') IS NOT NULL
    DROP TRIGGER trg_AuditarCambioDispositivo;
GO
IF OBJECT_ID('trg_AuditarCambioEstadoInventario', 'TR') IS NOT NULL
    DROP TRIGGER trg_AuditarCambioEstadoInventario;
GO

CREATE TRIGGER trg_AuditarCambioEstadoInventario
ON INVENTARIO
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Solo actúa cuando realmente cambia el Estado_Actual del dispositivo
    IF NOT EXISTS (
        SELECT 1
        FROM inserted i
        INNER JOIN deleted d ON i.Id_Dispositivo = d.Id_Dispositivo
        WHERE ISNULL(i.Estado_Actual, '') <> ISNULL(d.Estado_Actual, '')
    )
        RETURN;

    -- 1. Registrar en AUDITORIA únicamente los cambios reales de estado
    INSERT INTO AUDITORIA (Id_Usuario, Tabla_Afectada, Accion)
    SELECT 
        1,
        'INVENTARIO',
        'UPDATE ESTADO - Dispositivo ' + CAST(i.Id_Dispositivo AS VARCHAR) +
        ' de ' + ISNULL(d.Estado_Actual, 'N/A') + ' a ' + ISNULL(i.Estado_Actual, 'N/A')
    FROM inserted i
    INNER JOIN deleted d ON i.Id_Dispositivo = d.Id_Dispositivo
    WHERE ISNULL(i.Estado_Actual, '') <> ISNULL(d.Estado_Actual, '');

    -- 2. Registrar en HISTORIAL_ESTADO solo si el nuevo estado pertenece a los estados permitidos
    INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Observacion)
    SELECT 
        i.Id_Dispositivo,
        1,
        i.Estado_Actual,
        'Cambio de estado detectado automáticamente desde INVENTARIO (' +
        ISNULL(d.Estado_Actual, 'N/A') + ' -> ' + i.Estado_Actual + ').'
    FROM inserted i
    INNER JOIN deleted d ON i.Id_Dispositivo = d.Id_Dispositivo
    WHERE ISNULL(i.Estado_Actual, '') <> ISNULL(d.Estado_Actual, '')
      AND i.Estado_Actual IN (
          'REGISTRADO', 'RECOLECTADO', 'RECIBIDO', 'EVALUADO',
          'REACONDICIONAMIENTO', 'RECICLAJE', 'DISPOSICION_CONTROLADA',
          'TRANSFERIDO', 'CERRADO'
      );
END;
GO

-- ============================================================================
-- PRUEBA TRIGGER A: Mostrar estado antes y después de cambiar el ESTADO del equipo
-- ============================================================================
PRINT '--- PRUEBA TRIGGER A: Cambio de Estado Antes y Después ---';
PRINT 'Estado ANTES de la actualización:';
SELECT Id_Dispositivo, Id_Centro, Estado_Actual FROM INVENTARIO WHERE Id_Dispositivo = 2;

-- Actualizamos el ESTADO del dispositivo en INVENTARIO (usando un estado válido del CHECK)
UPDATE INVENTARIO
SET Estado_Actual = 'RECICLAJE'
WHERE Id_Dispositivo = 2;

PRINT 'Estado DESPUÉS de la actualización (y registro automático):';
SELECT Id_Dispositivo, Id_Centro, Estado_Actual FROM INVENTARIO WHERE Id_Dispositivo = 2;
SELECT TOP 2 * FROM AUDITORIA ORDER BY Id_Auditoria DESC;
SELECT TOP 2 * FROM HISTORIAL_ESTADO WHERE Id_Dispositivo = 2 ORDER BY Fecha_Hora DESC;
GO


-- ============================================================================
-- 2. TRIGGER B: Regla de negocio - Impedir cerrar un dispositivo sin destino final
-- ============================================================================
IF OBJECT_ID('trg_ValidarCierreSinDestino', 'TR') IS NOT NULL
    DROP TRIGGER trg_ValidarCierreSinDestino;
GO

CREATE TRIGGER trg_ValidarCierreSinDestino
ON HISTORIAL_ESTADO
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    -- Verificamos si alguno de los registros insertados intenta colocar el estado 'CERRADO'
    IF EXISTS (
        SELECT 1 
        FROM inserted i
        WHERE i.Estado = 'CERRADO'
          AND NOT EXISTS (
              SELECT 1 FROM DESTINO_FINAL df 
              WHERE df.Id_Dispositivo = i.Id_Dispositivo
          )
    )
    BEGIN
        -- Si no tiene destino final, cancelamos la operación con un error
        RAISERROR('REGLA DE NEGOCIO: No se puede cerrar la trazabilidad de un dispositivo que no cuenta con un Destino Final registrado.', 16, 1);
        ROLLBACK TRANSACTION;
    END;
END;
GO

-- ============================================================================
-- PRUEBA TRIGGER B: Intentar cerrar un dispositivo sin destino (Debe fallar)
-- ============================================================================
PRINT '--- PRUEBA TRIGGER B: Intentar cerrar dispositivo sin destino final ---';
BEGIN TRY
    -- Intentamos insertar un estado 'CERRADO' para el dispositivo 8 (que no tiene destino final)
    INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Observacion)
    VALUES (8, 1, 'CERRADO', 'Intento de cierre inválido sin destino final.');
END TRY
BEGIN CATCH
    PRINT '¡ÉXITO DEL TRIGGER! Bloqueó el cierre de manera correcta:';
    PRINT ERROR_MESSAGE();
END CATCH;
GO