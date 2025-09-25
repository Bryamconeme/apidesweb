// src/models/Pedido.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Pedido = sequelize.define('Pedido', {
id_pedido: {
type: DataTypes.INTEGER,
primaryKey: true,
autoIncrement: true,
allowNull: false
},
id_cliente: {
type: DataTypes.INTEGER,
allowNull: false,
references: { // Clave foránea
model: 'clientes', // Tabla referenciada
key: 'id_cliente' // Columna referenciada
}
},
fecha: {
type: DataTypes.DATE, // DATETIME en MySQL
allowNull: false,
defaultValue: DataTypes.NOW // Fecha y hora actual
},
total: {
type: DataTypes.DECIMAL(10, 2),allowNull: false,
defaultValue: 0,
validate: {
min: {
args: [0],
msg: 'El total no puede ser negativo'
}
}
},
estado: {
type: DataTypes.ENUM('NUEVO', 'PAGADO', 'ENVIADO', 'CANCELADO'),
allowNull: false,
defaultValue: 'NUEVO'
}
}, {
tableName: 'pedidos',
timestamps: false,
charset: 'utf8mb4',
collate: 'utf8mb4_0900_ai_ci'
});
module.exports = Pedido;