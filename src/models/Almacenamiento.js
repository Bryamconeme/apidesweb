// src/models/Almacenamiento.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Producto = require('./Productos'); // Importa el modelo Producto

// Definir el modelo Almacenamiento (representa la tabla 'almacenamiento')
const Almacenamiento = sequelize.define('Almacenamiento', {
    // Columna id_almacenamiento (clave primaria)
    id_almacenamiento: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    // Columna id_productos (clave foránea que se relaciona con productos)
    id_productos: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { // Configuración de la clave foránea
            model: Producto, // Hace referencia al modelo Producto
            key: 'id_productos' // Utiliza la clave primaria de la tabla 'productos'
        }
    },
    // Columna stock
    stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            isInt: { // Debe ser un número entero
                msg: 'El stock debe ser un número entero'
            },
            min: { // El valor mínimo es 0
                args: [0],
                msg: 'El stock no puede ser negativo'
            }
        }
    }
}, {
    // Configuraciones del modelo
    tableName: 'almacenamiento',
    timestamps: false,
    charset: 'utf8mb4',
    collate: 'utf8mb4_0900_ai_ci'
});

// Definir la relación de 1 a 1 entre Producto y Almacenamiento
Producto.hasOne(Almacenamiento, { foreignKey: 'id_productos' });
Almacenamiento.belongsTo(Producto, { foreignKey: 'id_productos' });

module.exports = Almacenamiento;