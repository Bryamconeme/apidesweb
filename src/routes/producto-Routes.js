// src/routes/producto-Routes.js
const express = require('express');
const router = express.Router();
const productoController = require('../controllers/productoController');
// Rutas CRUD para productos
router.get('/', productoController.obtenerTodos);
router.get('/:id', productoController.obtenerPorId);
router.post('/', productoController.crear);
router.put('/:id', productoController.actualizar);
router.delete('/:id', productoController.eliminar);
module.exports = router;
