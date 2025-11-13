
// IMPORTS
import Paciente from '../models/Paciente.js';

// ========================
// AGREGAR PACIENTE - POST
// ========================
const agregarPaciente = async (req, res) => {
	//console.log(req.body);
	
	const paciente = new Paciente(req.body)
	//console.log(paciente);
	paciente.veterinario = req.veterinario._id;
	
	try {
		//console.log(req.veterinario)	;
		
		const pacienteAlmacenado = await paciente.save()
		res.json(pacienteAlmacenado);
		
	} catch (error) {
		console.log(error)
	}
};


// ========================
// OBTENER PACIENTES - GET
// ========================
const obtenerPacientes = async (req, res) => {
	const pacientes = await Paciente.find().where('veterinario').equals(req.veterinario);
	
	res.json(pacientes);
};


// ==========================
// OBTENER UN PACIENTE - GET
// ==========================
const obtenerPaciente = async (req, res) => {
	//console.log(req.params.id)
	const {id} = req.params;
	const paciente = await Paciente.findById(id);
	
	//console.log(paciente);
	
	//console.log(paciente.veterinario._id)
	//console.log(req.veterinario._id)  //! ambos son object id, y van a ser evaluados de manera distinta -> necesitamos toString
	
	// => Comprobar si hay paciente
	if (!paciente) {
		return res.status(404).json({ msg: 'No Encontrado' });
	}
	
	// => Comprobación para que solo el Veterinario asignado pueda ver este paciente
	if( paciente.veterinario._id.toString() !== req.veterinario._id.toString() ) {
		return res.json({ msg: 'Acción no válida' });
	}
	
	// => Si hay el paciente y si pasamos comprobación
	res.json(paciente);
};


// ======================================
// ACTUALIZAR UN PACIENTE - PUT / PATCH
// ======================================
const actualizarPaciente = async (req, res) => {
	// En caso que la persona quien creo sea la que edite
	const {id} = req.params;
	const paciente = await Paciente.findById(id);
	
	// En caso de que no haya paciente
	if (!paciente) {
		return res.status(404).json({ msg: 'No Encontrado' });
	}
	
	// Después comprobamos los datos
	if (paciente.veterinario._id.toString() !== req.veterinario._id.toString()) {
		return res.json({ msg: 'Acción no válida' });
	}
	
	// En caso de encontrar el paciente, lo vamos a editar - ACTUALIZAR
	// el OR || es en caso de que sno actualice todos los campos, que mantenga los mismos
	paciente.nombre = req.body.nombre || paciente.nombre;
	paciente.propietario = req.body.propietario || paciente.propietario;
	paciente.email = req.body.email || paciente.email;
	paciente.fecha = req.body.fecha || paciente.fecha;
	paciente.sintomas = req.body.sintomas || paciente.sintomas;
	
	try {
		const pacienteActualizado = await paciente.save();
		res.json(pacienteActualizado);
	} catch (error) {
		console.log(error);
	}
};


// ===============================
// ELIMINAR UN PACIENTE - DELETE
// ===============================
const eliminarPaciente = async (req, res) => {
	const { id } = req.params;
	const paciente = await Paciente.findById(id);
	
	if(!paciente) {
		return res.status(404).json({ msg: 'No encontrado' });
	}
	
	if (paciente.veterinario._id.toString() !== req.veterinario._id.toString()) {
		return res.json({ msg: 'Acción no válida' });
	}
	
	// después de toda la comprobación hasta tener al paciente
	try {
		await paciente.deleteOne();
		res.json({ msg: 'Paciente Eliminado' });
	} catch (error) {
		console.log(error)
	}
};


// ============================================
// EXPORT PARA SER USADO EN pacienteRoutes.js
// ============================================
export { 
	agregarPaciente,
	obtenerPacientes,
	obtenerPaciente,
	actualizarPaciente,
	eliminarPaciente,
}