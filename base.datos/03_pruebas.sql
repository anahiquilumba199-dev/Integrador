USE RAEE;
GO

-- ============================================================================
-- PRUEBA 1: Insertar una Clave Primaria Compuesta repetida (Tabla RECEPCION)
-- El motor debe rechazarlo por violación de la restricción de PK compuesta.
-- ============================================================================
PRINT '--- PRUEBA 1: PK compuesta repetida ---';
BEGIN TRY
    -- Insertamos una recepción inicial válida
    INSERT INTO RECEPCION (Id_Lote, Nro_Recepcion, Id_Operador, Observaciones) 
    VALUES (1, 10, 2, 'Recepción de prueba válida');

    -- Intentamos insertar EXACTAMENTE el mismo par de claves compuestas (Id_Lote = 1, Nro_Recepcion = 10)
    INSERT INTO RECEPCION (Id_Lote, Nro_Recepcion, Id_Operador, Observaciones) 
    VALUES (1, 10, 2, 'Recepción duplicada a propósito');
END TRY
BEGIN CATCH
    PRINT '¡ÉXITO! SQL Server rechazó la PK compuesta repetida correctamente.';
    PRINT ERROR_MESSAGE();
END CATCH;
GO

-- ============================================================================
-- PRUEBA 2: Insertar una Foreign Key (FK) inexistente
-- El motor debe rechazarlo porque el ID de la organización padre no existe.
-- ============================================================================
PRINT '------------------------------------------------------------';
PRINT '--- PRUEBA 2: FK inexistente ---';
BEGIN TRY
    INSERT INTO CENTRO_ACOPIO (Id_Organizacion, Nombre, Tipo_Centro, Direccion, Capacidad_Max_Kg, Estado) 
    VALUES (999, 'Centro Fantasma', 'Prueba', 'Sin dirección', 1000.00, 'OPERATIVO');
END TRY
BEGIN CATCH
    PRINT '¡ÉXITO! SQL Server rechazó la FK inexistente correctamente.';
    PRINT ERROR_MESSAGE();
END CATCH;
GO

-- ============================================================================
-- PRUEBA 3: Duplicar un valor en una columna UNIQUE (Clave Secundaria / AK)
-- El motor debe rechazarlo porque el código único de dispositivo ya está registrado.
-- ============================================================================
PRINT '------------------------------------------------------------';
PRINT '--- PRUEBA 3: UNIQUE repetido ---';
BEGIN TRY
    INSERT INTO DISPOSITIVO (Id_Lote, Codigo_Unico, Marca, Modelo, Peso_Kg, Condicion_Inicial) 
    VALUES (1, 'SN-LEQ-9001', 'MarcaFalsa', 'ModeloFalso', 10.00, 'Completo');
END TRY
BEGIN CATCH
    PRINT '¡ÉXITO! SQL Server rechazó el valor UNIQUE duplicado correctamente.';
    PRINT ERROR_MESSAGE();
END CATCH;
GO

-- ============================================================================
-- PRUEBA 4: Incumplir una restricción CHECK (Peso negativo)
-- El motor debe rechazarlo porque el peso no puede ser menor o igual a 0.
-- ============================================================================
PRINT '------------------------------------------------------------';
PRINT '--- PRUEBA 4: CHECK incumplido ---';
BEGIN TRY
    INSERT INTO DISPOSITIVO (Id_Lote, Codigo_Unico, Marca, Modelo, Peso_Kg, Condicion_Inicial) 
    VALUES (1, 'SN-ERR-001', 'MarcaErr', 'ModeloErr', -5.00, 'Completo');
END TRY
BEGIN CATCH
    PRINT '¡ÉXITO! SQL Server rechazó el CHECK incumplido correctamente.';
    PRINT ERROR_MESSAGE();
END CATCH;
GO

-- ============================================================================
-- PRUEBA 5: Borrado de un registro con dependencias (Integridad Referencial)
-- El motor debe rechazar el borrado porque la categoría tiene dispositivos evaluados amarrados.
-- ============================================================================
PRINT '------------------------------------------------------------';
PRINT '--- PRUEBA 5: Borrado de registro con dependencias (FK) ---';
BEGIN TRY
    DELETE FROM CATEGORIA_RAEE WHERE Id_Categoria = 1;
END TRY
BEGIN CATCH
    PRINT '¡ÉXITO! SQL Server rechazó el borrado de un registro con hijos relacionados correctamente.';
    PRINT ERROR_MESSAGE();
END CATCH;
GO