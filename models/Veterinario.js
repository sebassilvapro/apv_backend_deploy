
// ========
// IMPORTS
// ========
import mongoose from 'mongoose';
import bcrypt from "bcrypt";
import generarId from '../helpers/generarId.js';

// Definir el Schema del modelo de Veterinario -> estructura de datos del modelo Veterinario
const veterinarioSchema = mongoose.Schema({
	nombre: {
		type: String,   // tipo de dato (https://mongoosejs.com/docs/schematypes.html)
		required: true, // para tener validación en el servidor
		trim: true,     // cortar espacios en blanco
	},
	password: {
		type: String,
		required: true
	},
	email: {
		type: String,
		required: true,
		unique: true,   // tiene que ser único (no se puede repetir)
		trim: true,
	},
	telefono: {
		type: String,
		default: null,  // no es obligatorio
		trim: true,
	},
	web: {
		type: String,
		default: null,
	},
	
	token: {
		type: String,
		//default: Date.now(), //! no recomendado para generar un Id
		default: generarId(),  // una manera recomendada, creada en el helper
	},
	confirmado: { // va a cambiar una vez que un usuario crea una cuenta
		type: Boolean,
		default: false,
	}
});


veterinarioSchema.pre('save', async function(next) { 
	
	// para que un password que ya está hasheado no lo vuelva a hashear
	if (!this.isModified('password')) {
		next(); // next va al siguiente middleware en index.js
	}
	
	//console.log(this); // objeto actual de lo que se va a almacenar, this funciona con function no con arrow
	const salt = await bcrypt.genSalt(10);
	this.password = await bcrypt.hash(this.password, salt);
});


// Registrar funciones solo para el Schema de veterinarioSchema
veterinarioSchema.methods.comprobarPassword = async function( passwordFormulario ) {
	return await bcrypt.compare( passwordFormulario, this.password );
};


// Registrar el Schema en Mongoose -> algo que tiene que interactuar con la base de datos
// con esta línea se registra el modelo & decimos la forma que tienen los datos
const Veterinario = mongoose.model('Veterinario', veterinarioSchema);

export default Veterinario;

