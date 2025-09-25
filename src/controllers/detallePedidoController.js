// src/controllers/detallePedidoController.js
const { DetallePedido, Pedido, Producto } = require('../models');

const detallePedidoController = {
    // GET /api/detalle-pedidos - Obtener todos los detalles
    obtenerTodos: async (req, res) => {
        try {
            console.log('Buscando todos los detalles de pedidos...');
            const detalles = await DetallePedido.findAll({
                include: [
                    {
                        model: Pedido,
                        as: 'pedido',
                        attributes: ['id_pedido', 'fecha', 'estado']
                    },
                    {
                        model: Producto,
                        as: 'producto',
                        attributes: ['id_productos', 'nombre', 'precio'] // Corregido: id_productos y precio
                    }
                ],
                order: [['id_pedido', 'ASC'], ['id_productos', 'ASC']] // Corregido: id_productos
            });
            console.log(`Se encontraron ${detalles.length} detalles`);
            res.status(200).json({
                mensaje: 'Detalles de pedidos obtenidos exitosamente',
                cantidad: detalles.length,
                datos: detalles
            });
        } catch (error) {
            console.error('Error al obtener detalles:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // GET /api/detalle-pedidos/pedido/:idPedido - Obtener detalles de un pedido específico
    obtenerPorPedido: async (req, res) => {
        try {
            const { idPedido } = req.params;
            console.log(`Buscando detalles del pedido ID: ${idPedido}`);
            // Verificar que el pedido existe
            const pedido = await Pedido.findByPk(idPedido);
            if (!pedido) {
                return res.status(404).json({
                    mensaje: `Pedido con ID ${idPedido} no encontrado`
                });
            }
            const detalles = await DetallePedido.findAll({
                where: { id_pedido: idPedido },
                include: [
                    {
                        model: Producto,
                        as: 'producto',
                        attributes: ['id_productos', 'nombre', 'precio'] // Corregido: id_productos y precio
                    }
                ],
                order: [['id_productos', 'ASC']] // Corregido: id_productos
            });
            console.log(`Se encontraron ${detalles.length} detalles para el pedido ${idPedido}`);
            res.status(200).json({
                mensaje: `Detalles del pedido ${idPedido} obtenidos exitosamente`,
                pedido_id: idPedido,
                cantidad: detalles.length,
                datos: detalles
            });
        } catch (error) {
            console.error('Error al obtener detalles por pedido:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // POST /api/detalle-pedidos - Crear un nuevo detalle de pedido
    crear: async (req, res) => {
        try {
            const { id_pedido, id_productos, cantidad, precio_unitario } = req.body; // Corregido: id_productos y precio_unitario
            console.log('Creando nuevo detalle:', { id_pedido, id_productos, cantidad });

            // Verificar que el pedido existe
            const pedido = await Pedido.findByPk(id_pedido);
            if (!pedido) {
                return res.status(400).json({
                    mensaje: `Pedido con ID ${id_pedido} no encontrado`
                });
            }

            // Verificar que el producto existe
            const producto = await Producto.findByPk(id_productos); // Corregido: id_productos
            if (!producto) {
                return res.status(400).json({
                    mensaje: `Producto con ID ${id_productos} no encontrado`
                });
            }
            // Verificar que hay suficiente stock (aquí falta la lógica del modelo Almacenamiento)
            const stockProducto = await producto.getAlmacenamiento();
            if (!stockProducto || stockProducto.stock < cantidad) {
                return res.status(400).json({
                    mensaje: `Stock insuficiente. Disponible: ${stockProducto ? stockProducto.stock : 0}, Solicitado: ${cantidad}`
                });
            }

            // Crear el detalle
            const nuevoDetalle = await DetallePedido.create({
                id_pedido,
                id_productos, // Corregido: id_productos
                cantidad,
                precio_unitario: precio_unitario || producto.precio // Corregido: precio_unitario
            });

            // Actualizar stock
            await stockProducto.decrement('stock', { by: cantidad });

            console.log(`Detalle creado para pedido ${id_pedido}, producto ${id_productos}`);
            // Obtener el detalle completo con información del producto
            const detalleCompleto = await DetallePedido.findOne({
                where: { id_pedido, id_productos }, // Corregido: id_productos
                include: [{
                    model: Producto,
                    as: 'producto',
                    attributes: ['nombre', 'precio']
                }]
            });
            res.status(201).json({
                mensaje: 'Detalle de pedido creado exitosamente',
                datos: detalleCompleto
            });
        } catch (error) {
            console.error('Error al crear detalle:', error.message);
            if (error.name === 'SequelizeUniqueConstraintError') {
                return res.status(400).json({
                    mensaje: 'Ya existe este producto en el pedido',
                    solucion: 'Actualiza la cantidad del producto existente'
                });
            }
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

    // PUT /api/detalle-pedidos/:idPedido/:idProducto - Actualizar un detalle
    actualizar: async (req, res) => {
        try {
            const { idPedido, idProducto } = req.params;
            const { cantidad, precio_unitario } = req.body; // Corregido: precio_unitario
            console.log(`Actualizando detalle pedido ${idPedido}, producto ${idProducto}`);

            const detalle = await DetallePedido.findOne({
                where: { id_pedido: idPedido, id_productos: idProducto } // Corregido: id_productos
            });
            if (!detalle) {
                console.log(`Detalle no encontrado`);
                return res.status(404).json({
                    mensaje: `Detalle no encontrado para pedido ${idPedido} y producto ${idProducto}`
                });
            }

            // Guardar la cantidad antigua antes de actualizar
            const cantidadAnterior = detalle.cantidad;

            // Si se actualiza la cantidad, verificar stock y actualizar
            if (cantidad) {
                const producto = await Producto.findByPk(idProducto);
                const stockProducto = await producto.getAlmacenamiento();
                if (!stockProducto || (stockProducto.stock + cantidadAnterior) < cantidad) {
                    return res.status(400).json({
                        mensaje: `Stock insuficiente. Disponible: ${stockProducto ? stockProducto.stock : 0}, Solicitado: ${cantidad}`
                    });
                }
                // Ajustar stock
                const diferencia = cantidadAnterior - cantidad;
                await stockProducto.increment('stock', { by: diferencia });
            }

            await detalle.update({
                cantidad: cantidad || detalle.cantidad,
                precio_unitario: precio_unitario !== undefined ? precio_unitario : detalle.precio_unitario // Corregido: precio_unitario
            });

            console.log(`Detalle actualizado`);
            // Obtener el detalle actualizado con información del producto
            const detalleActualizado = await DetallePedido.findOne({
                where: { id_pedido: idPedido, id_productos: idProducto }, // Corregido: id_productos
                include: [{
                    model: Producto,
                    as: 'producto',
                    attributes: ['nombre', 'precio']
                }]
            });
            res.status(200).json({
                mensaje: 'Detalle actualizado exitosamente',
                datos: detalleActualizado
            });
        } catch (error) {
            console.error('Error al actualizar detalle:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // DELETE /api/detalle-pedidos/:idPedido/:idProducto - Eliminar un detalle
    eliminar: async (req, res) => {
        try {
            const { idPedido, idProducto } = req.params;
            console.log(`Eliminando detalle pedido ${idPedido}, producto ${idProducto}`);

            const detalle = await DetallePedido.findOne({
                where: { id_pedido: idPedido, id_productos: idProducto } // Corregido: id_productos
            });
            if (!detalle) {
                console.log(`Detalle no encontrado`);
                return res.status(404).json({
                    mensaje: `Detalle no encontrado para pedido ${idPedido} y producto ${idProducto}`
                });
            }
            // Devolver stock al eliminar el detalle
            const producto = await Producto.findByPk(idProducto);
            const stockProducto = await producto.getAlmacenamiento();
            if (stockProducto) {
                await stockProducto.increment('stock', { by: detalle.cantidad });
            }

            await detalle.destroy();
            console.log(`Detalle eliminado`);
            res.status(200).json({
                mensaje: `Detalle eliminado exitosamente`
            });
        } catch (error) {
            console.error('Error al eliminar detalle:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    }
};

module.exports = detallePedidoController;