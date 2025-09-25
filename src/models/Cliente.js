// src/models/Cliente.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
// Definir el modelo Cliente (representa la tabla 'clientes')
const Cliente = sequelize.define('Cliente', {
// Columna id_cliente (clave primaria)
id_cliente: {
type: DataTypes.INTEGER,
primaryKey: true, // Es la clave primaria
autoIncrement: true, // Se incrementa automáticamente
allowNull: false // No puede ser nulo
},
// Columna nombre
nombre: {type: DataTypes.STRING(100), // VARCHAR(100)
allowNull: false, // Obligatorio
validate: {
notEmpty: { // No puede estar vacío
msg: 'El nombre es obligatorio'
},
len: { // Longitud entre 2 y 100 caracteres
args: [2, 100],
msg: 'El nombre debe tener entre 2 y 100 caracteres'
}
}
},
// Columna email
email: {
type: DataTypes.STRING(150), // VARCHAR(150)
allowNull: false, // Obligatorio
unique: true, // Debe ser único
validate: {
isEmail: { // Debe ser un email válido
msg: 'Debe ser un email válido'
}
}
},
// Columna telefono (opcional)
telefono: {
type: DataTypes.STRING(30), // VARCHAR(30)
allowNull: true // Puede ser nulo
},
// Columna fecha_registro
fecha_registro: {
type: DataTypes.DATEONLY, // Solo fecha (sin hora)
allowNull: false, // Obligatorio
defaultValue: DataTypes.NOW // Valor por defecto: fecha actual
},
// Columna estado
estado: {
type: DataTypes.ENUM('ACTIVO', 'INACTIVO'), // Solo estos valores
allowNull: false, // Obligatorio
defaultValue: 'ACTIVO' // Valor por defecto
}
}, {
// Configuraciones del modelo
tableName: 'clientes', // Nombre exacto de la tabla en MySQL
timestamps: false, // No agregar createdAt/updatedAt automáticamente
charset: 'utf8mb4', // Codificación de caracteres
collate: 'utf8mb4_0900_ai_ci' // Reglas de comparación
});
module.exports = Cliente;
