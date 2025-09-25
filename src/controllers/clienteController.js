// src/controllers/clienteController.js
const { Cliente } = require('../models');
// Controlador para manejar todas las operaciones de clientes
const clienteController = {
// GET /api/clientes - Obtener todos los clientes
obtenerTodos: async (req, res) => {
try {
console.log('Buscando todos los clientes...');
// Buscar todos los clientes en la base de datos
const clientes = await Cliente.findAll({order: [['nombre', 'ASC']] // Ordenar por nombre alfabéticamente
});
console.log(`Se encontraron ${clientes.length} clientes`);
// Enviar respuesta exitosa
res.status(200).json({
mensaje: 'Clientes obtenidos exitosamente',
cantidad: clientes.length,
datos: clientes
});
} catch (error) {
console.error('Error al obtener clientes:', error.message);
// Enviar respuesta de error
res.status(500).json({
mensaje: 'Error interno del servidor',
error: error.message
});
}
},
// GET /api/clientes/:id - Obtener un cliente específico
obtenerPorId: async (req, res) => {
try {
const { id } = req.params; // Extraer el ID de la URL
console.log(`Buscando cliente con ID: ${id}`);
// Buscar el cliente por su ID
const cliente = await Cliente.findByPk(id);
// Verificar si el cliente existe
if (!cliente) {
console.log(`Cliente con ID ${id} no encontrado`);
return res.status(404).json({
mensaje: `Cliente con ID ${id} no encontrado`
});
}
console.log(`Cliente encontrado: ${cliente.nombre}`);
// Enviar el cliente encontrado
res.status(200).json({
mensaje: 'Cliente encontrado exitosamente',
datos: cliente
});
} catch (error) {
console.error('Error al obtener cliente:', error.message);
res.status(500).json({
mensaje: 'Error interno del servidor',
error: error.message
});
}
},
// POST /api/clientes - Crear un nuevo cliente
crear: async (req, res) => {
try {
const { nombre, email, telefono, fecha_registro, estado } = req.body;
console.log('Creando nuevo cliente:', { nombre, email });
// Crear el nuevo cliente
const nuevoCliente = await Cliente.create({
nombre,
email,
telefono,
fecha_registro: fecha_registro || new Date(), // Si no viene fecha, usar actual
estado: estado || 'ACTIVO' // Si no viene estado, usar ACTIVO
});
console.log(`Cliente creado con ID: ${nuevoCliente.id_cliente}`);
// Enviar respuesta con el cliente creado
res.status(201).json({
mensaje: 'Cliente creado exitosamente',
datos: nuevoCliente
});
} catch (error) {
console.error('Error al crear cliente:', error.message);
// Manejar errores específicos
if (error.name === 'SequelizeUniqueConstraintError') {
return res.status(400).json({
mensaje: 'El email ya está registrado',
error: 'Email duplicado'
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
// PUT /api/clientes/:id - Actualizar un cliente completo
actualizar: async (req, res) => {
try {
const { id } = req.params;
const { nombre, email, telefono, fecha_registro, estado } = req.body;
console.log(`Actualizando cliente ID: ${id}`);
// Buscar el cliente primero
const cliente = await Cliente.findByPk(id);
if (!cliente) {
console.log(`Cliente con ID ${id} no encontrado`);
return res.status(404).json({
mensaje: `Cliente con ID ${id} no encontrado`
});
}
// Actualizar el cliente
await cliente.update({
nombre,
email,
telefono,
fecha_registro,
estado
});
console.log(`Cliente actualizado: ${cliente.nombre}`);
// Enviar el cliente actualizado
res.status(200).json({
mensaje: 'Cliente actualizado exitosamente',
datos: cliente
});
} catch (error) {
console.error('Error al actualizar cliente:', error.message);
if (error.name === 'SequelizeUniqueConstraintError') {
return res.status(400).json({
mensaje: 'El email ya está registrado por otro cliente',
error: 'Email duplicado'
});
}
res.status(500).json({
mensaje: 'Error interno del servidor',
error: error.message
});
}
},
// DELETE /api/clientes/:id - Eliminar un cliente
eliminar: async (req, res) => {
try {
const { id } = req.params;
console.log(`Eliminando cliente ID: ${id}`);
// Buscar el cliente primero
const cliente = await Cliente.findByPk(id);
if (!cliente) {
console.log(`Cliente con ID ${id} no encontrado`);
return res.status(404).json({
mensaje: `Cliente con ID ${id} no encontrado`
});
}
// Guardar el nombre antes de eliminar
const nombreCliente = cliente.nombre;
// Eliminar el cliente
await cliente.destroy();
console.log(`Cliente eliminado: ${nombreCliente}`);
res.status(200).json({
mensaje: `Cliente "${nombreCliente}" eliminado exitosamente`
});
} catch (error) {
console.error('Error al eliminar cliente:', error.message);
// Manejar error de clave foránea (si tiene pedidos)
if (error.name === 'SequelizeForeignKeyConstraintError') {
return res.status(400).json({
mensaje: 'No se puede eliminar el cliente porque tiene pedidos asociados',
solucion: 'Elimina primero los pedidos del cliente'
});
}
res.status(500).json({
mensaje: 'Error interno del servidor',
error: error.message
});
}
}
};
module.exports = clienteController;