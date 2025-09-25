// src/controllers/pedidoController.js
const { Pedido, Cliente, DetallePedido, Producto } = require('../models');

const pedidoController = {
    // GET /api/pedidos - Obtener todos los pedidos con información del cliente
    obtenerTodos: async (req, res) => {
        try {
            console.log('Buscando todos los pedidos...');
            const pedidos = await Pedido.findAll({
                include: [
                    {
                        model: Cliente,
                        as: 'cliente',
                        attributes: ['id_cliente', 'nombre', 'email'] // Solo campos necesarios
                    }
                ],
                order: [['fecha', 'DESC']] // Más recientes primero
            });
            console.log(`Se encontraron ${pedidos.length} pedidos`);
            res.status(200).json({
                mensaje: 'Pedidos obtenidos exitosamente',
                cantidad: pedidos.length,
                datos: pedidos
            });
        } catch (error) {
            console.error('Error al obtener pedidos:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // GET /api/pedidos/:id - Obtener un pedido con su detalle completo
    obtenerPorId: async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`Buscando pedido con ID: ${id}`);
            const pedido = await Pedido.findByPk(id, {
                include: [
                    {
                        model: Cliente,
                        as: 'cliente',
                        attributes: ['id_cliente', 'nombre', 'email', 'telefono']
                    },
                    {
                        model: DetallePedido,
                        as: 'detalles',
                        include: [
                            {
                                model: Producto,
                                as: 'producto',
                                attributes: ['id_productos', 'nombre', 'precio'] // Corregido: id_productos y precio
                            }
                        ]
                    }
                ]
            });

            if (!pedido) {
                console.log(`Pedido con ID ${id} no encontrado`);
                return res.status(404).json({
                    mensaje: `Pedido con ID ${id} no encontrado`
                });
            }
            console.log(`Pedido encontrado: ${pedido.id_pedido}`);
            res.status(200).json({
                mensaje: 'Pedido encontrado exitosamente',
                datos: pedido
            });
        } catch (error) {
            console.error('Error al obtener pedido:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // GET /api/pedidos/cliente/:idCliente - Obtener pedidos de un cliente
    obtenerPorCliente: async (req, res) => {
        try {
            const { idCliente } = req.params;
            console.log(`Buscando pedidos del cliente ID: ${idCliente}`);
            // Verificar que el cliente existe
            const cliente = await Cliente.findByPk(idCliente);
            if (!cliente) {
                return res.status(404).json({
                    mensaje: `Cliente con ID ${idCliente} no encontrado`
                });
            }
            const pedidos = await Pedido.findAll({
                where: { id_cliente: idCliente },
                include: [
                    {
                        model: Cliente,
                        as: 'cliente',
                        attributes: ['nombre', 'email']
                    }
                ],
                order: [['fecha', 'DESC']]
            });
            console.log(`Se encontraron ${pedidos.length} pedidos para el cliente ${cliente.nombre}`);
            res.status(200).json({
                mensaje: `Pedidos del cliente "${cliente.nombre}" obtenidos exitosamente`,
                cliente: cliente.nombre,
                cantidad: pedidos.length,
                datos: pedidos
            });
        } catch (error) {
            console.error('Error al obtener pedidos por cliente:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // POST /api/pedidos - Crear un nuevo pedido
    crear: async (req, res) => {
        try {
            const { id_cliente, fecha, total, estado } = req.body;
            console.log('Creando nuevo pedido para cliente:', id_cliente);
            // Verificar que el cliente existe
            const cliente = await Cliente.findByPk(id_cliente);
            if (!cliente) {
                return res.status(400).json({
                    mensaje: `Cliente con ID ${id_cliente} no encontrado`
                });
            }
            const nuevoPedido = await Pedido.create({
                id_cliente,
                fecha: fecha || new Date(),
                total: total || 0,
                estado: estado || 'NUEVO'
            });
            console.log(`Pedido creado con ID: ${nuevoPedido.id_pedido}`);
            // Obtener el pedido con información del cliente
            const pedidoCompleto = await Pedido.findByPk(nuevoPedido.id_pedido, {
                include: [
                    {
                        model: Cliente,
                        as: 'cliente',
                        attributes: ['nombre', 'email']
                    }
                ]
            });
            res.status(201).json({
                mensaje: 'Pedido creado exitosamente',
                datos: pedidoCompleto
            });
        } catch (error) {
            console.error('Error al crear pedido:', error.message);
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({
                    mensaje: 'Datos inválidos',
                    errores: error.errors.map(e => e.message)
                });
            }
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // PUT /api/pedidos/:id - Actualizar un pedido
    actualizar: async (req, res) => {
        try {
            const { id } = req.params;
            const { id_cliente, fecha, total, estado } = req.body;
            console.log(`Actualizando pedido ID: ${id}`);
            const pedido = await Pedido.findByPk(id);
            if (!pedido) {
                console.log(`Pedido con ID ${id} no encontrado`);
                return res.status(404).json({
                    mensaje: `Pedido con ID ${id} no encontrado`
                });
            }
            // Si se cambia el cliente, verificar que existe
            if (id_cliente && id_cliente !== pedido.id_cliente) {
                const cliente = await Cliente.findByPk(id_cliente);
                if (!cliente) {
                    return res.status(400).json({
                        mensaje: `Cliente con ID ${id_cliente} no encontrado`
                    });
                }
            }
            await pedido.update({
                id_cliente: id_cliente || pedido.id_cliente,
                fecha: fecha || pedido.fecha,
                total: total !== undefined ? total : pedido.total,
                estado: estado || pedido.estado
            });
            console.log(`Pedido actualizado: ${pedido.id_pedido}`);
            // Obtener el pedido actualizado con información del cliente
            const pedidoActualizado = await Pedido.findByPk(id, {
                include: [
                    {
                        model: Cliente,
                        as: 'cliente',
                        attributes: ['nombre', 'email']
                    }
                ]
            });
            res.status(200).json({
                mensaje: 'Pedido actualizado exitosamente',
                datos: pedidoActualizado
            });
        } catch (error) {
            console.error('Error al actualizar pedido:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // DELETE /api/pedidos/:id - Eliminar un pedido
    eliminar: async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`Eliminando pedido ID: ${id}`);
            const pedido = await Pedido.findByPk(id);
            if (!pedido) {
                console.log(`Pedido con ID ${id} no encontrado`);
                return res.status(404).json({
                    mensaje: `Pedido con ID ${id} no encontrado`
                });
            }
            // Antes de eliminar el pedido, eliminar sus detalles
            await DetallePedido.destroy({
                where: { id_pedido: id }
            });

            await pedido.destroy();
            console.log(`Pedido y sus detalles eliminados: ${id}`);
            res.status(200).json({
                mensaje: `Pedido ${id} y sus detalles eliminados exitosamente`
            });
        } catch (error) {
            console.error('Error al eliminar pedido:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    }
};

module.exports = pedidoController;