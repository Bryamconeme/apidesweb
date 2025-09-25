// src/routes/clienteRoutes.js
const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/clienteController');
// Definir las rutas CRUD para clientes
// GET /api/clientes - Obtener todos los clientes
router.get('/:id', clienteController.obtenerPorId);
// POST /api/clientes - Crear un nuevo cliente
router.get('/', clienteController.obtenerTodos);
// GET /api/clientes/:id - Obtener un cliente específico
router.post('/', clienteController.crear);
// PUT /api/clientes/:id - Actualizar un cliente completo
router.put('/:id', clienteController.actualizar);
// DELETE /api/clientes/:id - Eliminar un cliente
router.delete('/:id', clienteController.eliminar);
module.exports = router