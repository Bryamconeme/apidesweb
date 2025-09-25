// src/controllers/productoController.js
const { Producto, Almacenamiento, DetallePedido } = require('../models');
const { Op } = require('sequelize');

const productoController = {
    // GET /api/productos - Obtener todos los productos
    obtenerTodos: async (req, res) => {
        try {
            console.log('Buscando todos los productos...');
            const productos = await Producto.findAll({
                include: [{
                    model: Almacenamiento,
                    as: 'almacenamiento', // Utiliza el alias definido en la relación
                    attributes: ['stock'] // Incluye la columna de stock
                }],
                order: [['nombre', 'ASC']] // Ordenar por nombre
            });
            console.log(`Se encontraron ${productos.length} productos`);
            res.status(200).json({
                mensaje: 'Productos obtenidos exitosamente',
                cantidad: productos.length,
                datos: productos
            });
        } catch (error) {
            console.error('Error al obtener productos:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // GET /api/productos/:id - Obtener un producto específico
    obtenerPorId: async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`Buscando producto con ID: ${id}`);
            const producto = await Producto.findByPk(id, {
                include: [{
                    model: Almacenamiento,
                    as: 'almacenamiento',
                    attributes: ['stock']
                }]
            });
            if (!producto) {
                console.log(`Producto con ID ${id} no encontrado`);
                return res.status(404).json({
                    mensaje: `Producto con ID ${id} no encontrado`
                });
            }
            console.log(`Producto encontrado: ${producto.nombre}`);
            res.status(200).json({
                mensaje: 'Producto encontrado exitosamente',
                datos: producto
            });
        } catch (error) {
            console.error('Error al obtener producto:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // POST /api/productos - Crear un nuevo producto
    crear: async (req, res) => {
        try {
            const { nombre, precio, f_vencimiento, stock } = req.body;
            console.log('Creando nuevo producto:', { nombre, precio });
            
            // Iniciar una transacción para asegurar que ambos se crean correctamente
            const result = await sequelize.transaction(async (t) => {
                // Crear el nuevo producto
                const nuevoProducto = await Producto.create({
                    nombre,
                    precio,
                    f_vencimiento
                }, { transaction: t });
                
                // Crear su registro de stock en la tabla de almacenamiento
                await Almacenamiento.create({
                    id_productos: nuevoProducto.id_productos,
                    stock: stock || 0
                }, { transaction: t });

                return nuevoProducto;
            });
            
            console.log(`Producto creado con ID: ${result.id_productos}`);
            res.status(201).json({
                mensaje: 'Producto y stock creados exitosamente',
                datos: result
            });

        } catch (error) {
            console.error('Error al crear producto:', error.message);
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

    // PUT /api/productos/:id - Actualizar un producto
    actualizar: async (req, res) => {
        try {
            const { id } = req.params;
            const { nombre, precio, f_vencimiento, stock } = req.body;
            console.log(`Actualizando producto ID: ${id}`);
            
            const producto = await Producto.findByPk(id);
            if (!producto) {
                console.log(`Producto con ID ${id} no encontrado`);
                return res.status(404).json({
                    mensaje: `Producto con ID ${id} no encontrado`
                });
            }

            // Iniciar una transacción para actualizar ambos modelos
            await sequelize.transaction(async (t) => {
                // Actualizar la información del producto
                await producto.update({
                    nombre,
                    precio,
                    f_vencimiento
                }, { transaction: t });

                // Si se envía el stock, actualizar la tabla de almacenamiento
                if (stock !== undefined) {
                    const almacenamiento = await Almacenamiento.findOne({ 
                        where: { id_productos: id } 
                    });
                    if (almacenamiento) {
                        await almacenamiento.update({ stock: stock }, { transaction: t });
                    }
                }
            });

            console.log(`Producto actualizado: ${producto.nombre}`);
            const productoActualizado = await Producto.findByPk(id, {
                include: [{
                    model: Almacenamiento,
                    as: 'almacenamiento',
                    attributes: ['stock']
                }]
            });
            res.status(200).json({
                mensaje: 'Producto actualizado exitosamente',
                datos: productoActualizado
            });
        } catch (error) {
            console.error('Error al actualizar producto:', error.message);
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    },

    // DELETE /api/productos/:id - Eliminar un producto
    eliminar: async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`Eliminando producto ID: ${id}`);
            const producto = await Producto.findByPk(id);
            if (!producto) {
                console.log(`Producto con ID ${id} no encontrado`);
                return res.status(404).json({
                    mensaje: `Producto con ID ${id} no encontrado`
                });
            }
            const nombreProducto = producto.nombre;

            // Iniciar una transacción para eliminar ambos registros
            await sequelize.transaction(async (t) => {
                // Eliminar los detalles de pedidos asociados primero
                await DetallePedido.destroy({
                    where: { id_productos: id },
                    transaction: t
                });
                
                // Luego eliminar el registro de almacenamiento
                await Almacenamiento.destroy({
                    where: { id_productos: id },
                    transaction: t
                });
                
                // Finalmente eliminar el producto
                await producto.destroy({ transaction: t });
            });

            console.log(`Producto "${nombreProducto}" y su stock eliminado`);
            res.status(200).json({
                mensaje: `Producto "${nombreProducto}" eliminado exitosamente`
            });
        } catch (error) {
            console.error('Error al eliminar producto:', error.message);
            if (error.name === 'SequelizeForeignKeyConstraintError') {
                return res.status(400).json({
                    mensaje: 'No se puede eliminar el producto porque está en pedidos',
                    solucion: 'Marca el producto como inactivo en su lugar o elimina los pedidos'
                });
            }
            res.status(500).json({
                mensaje: 'Error interno del servidor',
                error: error.message
            });
        }
    }
};

module.exports = productoController;