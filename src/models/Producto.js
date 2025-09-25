// src/models/Productos.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Definir el modelo Producto (representa la tabla 'productos')
const Producto = sequelize.define('Producto', {
    // Columna id_productos (clave primaria)
    id_productos: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    // Columna nombre
    nombre: {
        type: DataTypes.STRING(100), // VARCHAR(100)
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'El nombre del producto es obligatorio'
            },
            len: {
                args: [2, 100],
                msg: 'El nombre debe tener entre 2 y 100 caracteres'
            }
        }
    },
    // Columna precio
    precio: {
        type: DataTypes.DECIMAL(10, 2), // DECIMAL(10, 2) para valores con decimales
        allowNull: false,
        validate: {
            isDecimal: { // Debe ser un número decimal
                msg: 'El precio debe ser un número decimal'
            },
            min: { // El precio mínimo es 0.01
                args: [0.01],
                msg: 'El precio debe ser mayor que 0'
            }
        }
    },
    // Columna f_vencimiento
    f_vencimiento: {
        type: DataTypes.DATEONLY, // Solo fecha
        allowNull: true // Puede ser nulo, ya que no todos los productos vencen
    }
}, {
    // Configuraciones del modelo
    tableName: 'productos', // Nombre de la tabla en MySQL
    timestamps: false, // No agregar createdAt/updatedAt
    charset: 'utf8mb4',
    collate: 'utf8mb4_0900_ai_ci'
});

module.exports = Producto;