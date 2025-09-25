// src/models/detalle_pedidos.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Definir el modelo DetallePedido (representa la tabla 'detalle_pedidos')
const DetallePedido = sequelize.define('DetallePedido', {
    // Clave primaria
    id_detalle: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    // Clave foránea de Pedido
    id_pedido: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'pedidos',
            key: 'id_pedido'
        }
    },
    // Clave foránea de Producto
    id_productos: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'productos',
            key: 'id_productos'
        }
    },
    // Cantidad del producto en el pedido
    cantidad: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            isInt: {
                msg: 'La cantidad debe ser un número entero'
            },
            min: {
                args: [1],
                msg: 'La cantidad debe ser al menos 1'
            }
        }
    },
    // Precio unitario al momento de la venta
    precio_unitario: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            isDecimal: {
                msg: 'El precio unitario debe ser un número decimal'
            },
            min: {
                args: [0.01],
                msg: 'El precio debe ser mayor que 0'
            }
        }
    }
}, {
    // Configuraciones del modelo
    tableName: 'detalle_pedidos',
    timestamps: false,
    charset: 'utf8mb4',
    collate: 'utf8mb4_0900_ai_ci'
});

module.exports = DetallePedido;
