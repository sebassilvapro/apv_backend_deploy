import express from 'express';
const router = express.Router();

import {
	agregarPaciente,
	obtenerPacientes,
	obtenerPaciente,
	actualizarPaciente,
	eliminarPaciente,
} from '../controllers/pacienteController.js'

import checkAuth from '../middleware/authMiddleware.js';

router
	.route('/')
	.post(checkAuth, agregarPaciente)
	.get(checkAuth, obtenerPacientes); // para poder agregar un paciente se necesita tener una cuenta
	
router
	.route('/:id')
	.get(checkAuth, obtenerPaciente)
	.put(checkAuth, actualizarPaciente) // put => crea elemento nuevo o reemplaza elemento de destino con datos de la petición //! el que más se usa
	//.patch(checkAuth, actualizarPaciente) // patch => aplica modificaciones parciales a un recurso
	.delete(checkAuth, eliminarPaciente);

export default router;