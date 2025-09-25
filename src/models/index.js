// src/models/index.js
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Importar todos los modelos
const Cliente = require('./Cliente');
const Producto = require('./Producto'); 
const Pedido = require('./Pedido');
const DetallePedido = require('./DetallePedido');

// Definir las relaciones entre modelos
// Un cliente puede tener muchos pedidos
Cliente.hasMany(Pedido, {
    foreignKey: 'id_cliente',
    as: 'pedidos' // Alias para la relación
});

// Un pedido pertenece a un cliente
Pedido.belongsTo(Cliente, {
    foreignKey: 'id_cliente',
    as: 'cliente'
});

// Un pedido puede tener muchos detalles
Pedido.hasMany(DetallePedido, {
    foreignKey: 'id_pedido',
    as: 'detalles'
});

// Un detalle pertenece a un pedido
DetallePedido.belongsTo(Pedido, {
    foreignKey: 'id_pedido',
    as: 'pedido'
});

// Un producto puede estar en muchos detalles
Producto.hasMany(DetallePedido, {
    foreignKey: 'id_productos', // Corregido a id_productos
    as: 'detalles'
});

// Un detalle pertenece a un producto
DetallePedido.belongsTo(Producto, {
    foreignKey: 'id_productos', // Corregido a id_productos
    as: 'producto'
});

// Exportar todos los modelos
module.exports = {
    Cliente,
    Producto,
    Pedido,
    DetallePedido
};
