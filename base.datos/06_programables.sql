USE RAEE;
GO

-- ==========================================================================
-- 06_programables.sql - PROCEDIMIENTOS ALMACENADOS Y FUNCIONES
-- ==========================================================================

-- 1. PROCEDIMIENTO: Registrar evaluación técnica de un dispositivo
IF OBJECT_ID('sp_RegistrarEvaluacionTecnica', 'P') IS NOT NULL
    DROP PROCEDURE sp_RegistrarEvaluacionTecnica;
GO

CREATE PROCEDURE sp_RegistrarEvaluacionTecnica
    @Id_Dispositivo INT,
    @Id_Tecnico INT,
    @Id_Categoria INT,
    @Clasificacion_Tecnica VARCHAR(50),
    @Diagnostico VARCHAR(MAX),
    @Observaciones VARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Validamos que el dispositivo exista
    IF NOT EXISTS (SELECT 1 FROM DISPOSITIVO WHERE Id_Dispositivo = @Id_Dispositivo)
    BEGIN
        RAISERROR('El dispositivo especificado no existe.', 16, 1);
        RETURN;
    END

    -- Insertamos la evaluación técnica
    INSERT INTO EVALUACION_TECNICA (Id_Dispositivo, Id_Tecnico, Id_Categoria, Clasificacion_Tecnica, Diagnostico, Observaciones)
    VALUES (@Id_Dispositivo, @Id_Tecnico, @Id_Categoria, @Clasificacion_Tecnica, @Diagnostico, @Observaciones);

    -- Registramos el cambio en el historial de estados
    INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Observacion)
    VALUES (@Id_Dispositivo, @Id_Tecnico, 'EVALUADO', 'Evaluación técnica registrada mediante procedimiento.');

    PRINT 'Evaluación técnica registrada exitosamente.';
END;
GO

-- Ejemplo de uso del Procedimiento A:
PRINT '--- PRUEBA PROCEDIMIENTO A: Registrar Evaluación ---';
EXEC sp_RegistrarEvaluacionTecnica 
    @Id_Dispositivo = 7, 
    @Id_Tecnico = 3, 
    @Id_Categoria = 2, 
    @Clasificacion_Tecnica = 'REPARABLE', 
    @Diagnostico = 'Falla menor en fuente de poder.', 
    @Observaciones = 'Apto para reparación en taller.';
GO


-- ============================================================================
-- 2. PROCEDIMIENTO: Transferir un dispositivo a otro centro (Con Transacción y TRY...CATCH)
-- ============================================================================
IF OBJECT_ID('sp_TransferirDispositivo', 'P') IS NOT NULL
    DROP PROCEDURE sp_TransferirDispositivo;
GO

CREATE PROCEDURE sp_TransferirDispositivo
    @Id_Transferencia INT,
    @Id_Dispositivo INT,
    @Id_Centro_Nuevo INT,
    @Id_Usuario INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Centro_Actual INT;

    SELECT @Centro_Actual = Id_Centro
    FROM INVENTARIO
    WHERE Id_Dispositivo = @Id_Dispositivo;

    IF @Centro_Actual IS NULL
    BEGIN
        RAISERROR('El dispositivo especificado no se encuentra registrado en INVENTARIO.', 16, 1);
        RETURN;
    END

    BEGIN TRANSACTION;
    BEGIN TRY
        -- 1. Registramos el detalle de la transferencia
        INSERT INTO DETALLE_TRANSFERENCIA (Id_Transferencia, Id_Dispositivo)
        VALUES (@Id_Transferencia, @Id_Dispositivo);

        -- 2. Actualizamos inventario y registramos en HISTORIAL_ESTADO solo si cambia de centro
        IF @Centro_Actual <> @Id_Centro_Nuevo
        BEGIN
            UPDATE INVENTARIO
            SET Id_Centro = @Id_Centro_Nuevo
            WHERE Id_Dispositivo = @Id_Dispositivo;

            INSERT INTO HISTORIAL_ESTADO (Id_Dispositivo, Id_Usuario, Estado, Observacion)
            VALUES (@Id_Dispositivo, @Id_Usuario, 'TRANSFERIDO', 'Dispositivo transferido a nuevo centro de acopio.');
        END

        -- Si todo sale bien, confirmamos la transacción
        COMMIT TRANSACTION;
        PRINT '¡ÉXITO! Transferencia realizada y confirmada (COMMIT).';
    END TRY
    BEGIN CATCH
        -- Si ocurre cualquier error, revertimos todos los cambios
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        PRINT '¡ERROR! La transferencia falló y se aplicó ROLLBACK.';
        PRINT ERROR_MESSAGE();
    END CATCH;
END;
GO

-- Ejemplo de uso del Procedimiento B (Transferencia exitosa):
PRINT '--- PRUEBA PROCEDIMIENTO B: Transferencia de dispositivo ---';
EXEC sp_TransferirDispositivo 
    @Id_Transferencia = 1, 
    @Id_Dispositivo = 4, --se puede hacer con 1-2-3-4
    @Id_Centro_Nuevo = 2, 
    @Id_Usuario = 1;
GO


-- ============================================================================
-- 3. FUNCIÓN ESCALAR: Días que lleva un dispositivo sin cerrar su trazabilidad
-- ============================================================================
IF OBJECT_ID('fn_DiasSinCerrarTrazabilidad', 'FN') IS NOT NULL
    DROP FUNCTION fn_DiasSinCerrarTrazabilidad;
GO

CREATE FUNCTION fn_DiasSinCerrarTrazabilidad (@Id_Dispositivo INT)
RETURNS INT
AS
BEGIN
    DECLARE @Dias INT;
    DECLARE @Fecha_Inicio DATETIME2;

    -- Obtenemos la fecha del primer registro en el historial del dispositivo
    SELECT TOP 1 @Fecha_Inicio = Fecha_Hora 
    FROM HISTORIAL_ESTADO 
    WHERE Id_Dispositivo = @Id_Dispositivo 
    ORDER BY Fecha_Hora ASC;

    -- Verificamos si ya tiene estado CERRADO
    IF EXISTS (SELECT 1 FROM HISTORIAL_ESTADO WHERE Id_Dispositivo = @Id_Dispositivo AND Estado = 'CERRADO')
    BEGIN
        SET @Dias = 0; -- Si ya está cerrado, retorna 0 días pendientes
    END
    ELSE IF @Fecha_Inicio IS NOT NULL
    BEGIN
        -- Calcula los días transcurridos desde el ingreso hasta el momento actual
        SET @Dias = DATEDIFF(DAY, @Fecha_Inicio, GETDATE());
    END
    ELSE
    BEGIN
        SET @Dias = NULL; -- Sin historial
    END

    RETURN @Dias;
END;
GO

-- Ejemplo de uso de la Función:
PRINT '--- PRUEBA FUNCIÓN ESCALAR: Días sin cerrar trazabilidad ---';
SELECT 
    d.Id_Dispositivo,
    d.Codigo_Unico,
    dbo.fn_DiasSinCerrarTrazabilidad(d.Id_Dispositivo) AS Dias_Abierto
FROM DISPOSITIVO d;
GO