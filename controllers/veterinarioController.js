
// ========
// IMPORTS
// ========
import Veterinario from '../models/Veterinario.js'; // Importando el MODELO
import generarJWT from '../helpers/generarJWT.js';
import generarId from '../helpers/generarId.js';
import emailRegistro from '../helpers/emailRegistro.js';
import emailOlvidePassword from '../helpers/emailOlvidePassword.js';


// ==========
// REGISTRAR
// ==========
const registrar = async (req, res) => {
	// ==== TEST Y APUNTES ====
	//res.send("Desde API/VETERINARIOS"); // renderizar texto
	//console.log(req.body); // cuando enviamos info desde una API, se almacena aquí
	//const { email, password } = req.body;
	
	// Destructuring del req.body
	const { email, nombre } = req.body;
	
	// Prevenir Usuarios Duplicados
	const existeUsuario = await Veterinario.findOne({ email }); // await porque puede tardar un poco en retornar esa respuesta de la base de datos - findOne: buscar por atributos
	
	if(existeUsuario) {
		//console.log(existeUsuario);
		const error = new Error('Usuario ya registrado');
		return res.status(400).json({ msg: error.message }); // para detener la ejecución del código // 400, 403, 404 => errores comunes
	}
	
	try {
		// Guardar un nuevo Veterinario
		const veterinario = new Veterinario(req.body);        // crear instancia de Veterinario - del modelo
		const veterinarioGuardado = await veterinario.save(); // para guardar o modificar objeto en la base de datos
		
		// => ENVIAR EL EMAIL / EN ESTE PUNTO YA SE AGREGÓ EL REGISTRO EN LA BASE DE DATOS
		emailRegistro({
			email,
			nombre,
			token: veterinarioGuardado.token,
		});
		
		//res.json( { msg : "Registrando Usuario"} );         // renderizar como JSON - respuesta luego de petición
		res.json(veterinarioGuardado);
		
	} catch (error) {
		console.log(error);
	}
};


// ==========
// PERFIL
// ==========
const perfil = (req, res) => {
	//res.json( { url : "Desde API/VETERINARIOS/perfil"} );
	//console.log(req.veterinario);
	//res.json( { msg : "Mostrando Perfil"} );
	
	const { veterinario } = req;
	
	//res.json({ perfil: veterinario });
	res.json( veterinario );
};


// ==========
// CONFIRMAR
// ==========
const confirmar = async (req, res) => {
	//console.log(req.params.token) // leer datos de la url con req.params - token: parámetro dinámico
	const { token } = req.params;
	const usuarioConfirmar = await Veterinario.findOne({ token });
	//console.log( usuarioConfirmar );
	
	if (!usuarioConfirmar) {
		const error = new Error('Token no válido');
		return res.status(404).json({msg: error.message});
	}
	
	try {
		usuarioConfirmar.token = null;
		usuarioConfirmar.confirmado = true;
		await usuarioConfirmar.save(); // token es eliminado y ahora guardamos
		
		res.json({ msg: 'Usuario Confirmado Correctamente' })
	} catch (error) {
		console.log(error);
	}
	
};


// ==========
// AUTENTICAR
// ==========
const autenticar = async (req, res) => {
	//console.log(req.body);
	const { email, password } = req.body;
	
	// Comprobar si el usuario existe
	const usuario = await Veterinario.findOne({ email });
	
	//? ---------------------------
	//? Código de Error - Opción 1
	//? ---------------------------
	/*
	if(usuario) {
		console.log('Si existe!')
		res.json({ msg: 'Autenticando' })
	} else {
		res.status(403).json({msg: 'El Usuario no existe'}) // Estados de Respuesta: https://developer.mozilla.org/es/docs/Web/HTTP/Reference/Status
	}
	*/
	
	//? ---------------------------
	//? Código de Error - Opción 2
	//? ---------------------------
	
	// Email incorrecto - no existe el usuario
	if(!usuario) {
		const error = new Error('El Usuario no existe');
		return res.status(404).json({ msg: error.message });
	}
	
	// Usuario no confirmado & Contraseña incorrecta (//! AÑADIDO POR MÍ)
	if(!usuario.confirmado && !(await(usuario.comprobarPassword( password ))) ) {
		const error = new Error('Cuenta no confirmada y password incorrecto');
		return res.status(403).json({ msg: error.message });
	}
	
	// Comprobar si el usuario está confirmado o no
	if(!usuario.confirmado) {
		const error = new Error('Tu Cuenta no ha sido confirmada')
		return res.status(403).json({ msg: error.message });
	}
	
	// Revisar si el password corresponde a la cuente
	if( await usuario.comprobarPassword( password ) ) {
		//console.log('Password Correcto');
		//console.log(usuario)
		
		// --------------------------------
		// SI TODO SALE BIEN => Autenticar
		// --------------------------------
		//usuario.token = generarJWT(usuario.id)
		
		//res.json({ token: generarJWT(usuario.id) }); //! ESTO VA COMO BEARER TOKEN EN POSTMAN -> EL JSON TOKEN -> para Postman
		//res.json({ usuario }); //! SI LO HAGO ASÍ RETORNO TODA LA INFO: PASSWORD, CONFIRMADO, ETC.. -> ESTO NO QUIERO
		res.json({
			_id: usuario._id,
			nombre: usuario.nombre,
			email: usuario.email,
			token: generarJWT(usuario.id),
		})
	} else {
		//console.log('Password Incorrecto');
		const error = new Error('El Password es Incorrecto')
		return res.status(403).json({ msg: error.message })
	}
	
};


// =================
// OLVIDÉ PASSWORD
// =================
const olvidePassword = async (req, res) => {
	const { email } = req.body;
	//console.log(email)
	const existeVeterinario = await Veterinario.findOne({ email });
	if(!existeVeterinario) {
		const error = new Error('El Usuario no existe');
		return res.status(400).json({ msg: error.message });
	}
	
	try {
		existeVeterinario.token = generarId();
		await existeVeterinario.save();
		
		// Enviar Email con instrucciones
		emailOlvidePassword({
			email,
			nombre: existeVeterinario.nombre,
			token: existeVeterinario.token,
		})
		
		res.json({ msg: 'Hemos enviado un Email con las instrucciones' });
	} catch (error) {
		console.log(error)
		
	}
};


// =================
// COMPROBAR TOKEN
// =================
const comprobarToken = async (req, res) => {
	const { token } = req.params;
	//console.log(token);
	const tokenValido = await Veterinario.findOne({ token });
	
	if( tokenValido ) {
		// El token es válido el usuario existe
		res.json({ msg: 'Token válido y el usuario existe' });
	} else {
		const error = new Error('Token no válido');
		return res.status(400).json({ msg: error.message });
	}
	
};


// =================
// NUEVO PASSWORD
// =================
const nuevoPassword = async (req, res) => {
	const { token }    = req.params;    //! params = de la URL
	const { password } = req.body;      //! body = lo que el usuario escriba en inputs o formularios
	
	const veterinario = await Veterinario.findOne({ token });
	
	if(!veterinario) {
		const error = new Error ('Hubo un error');
		return res.status(400).json({ msg: error.message });
	}
	
	// en caso que exista el token y sea válido
	try {
		//console.log(veterinario)
		veterinario.token = null;
		veterinario.password = password;
		
		await veterinario.save();
		res.json({ msg: 'Password modificado correctamente' });
		
	} catch (error) {
		console.log(error);
	}
}

// ==================================
// ACTUALIZAR PERFIL DE VETERINARIO
// ==================================
const actualizarPerfil = async (req, res) => {
	//console.log(req.params.id)   // params = registro a editar
	//console.log(req.body)        // body = info a editar el registro
	
	const veterinario = await Veterinario.findById(req.params.id);
	
	if(!veterinario) {
		const error = new Error('Hubo un error');
		return res.status(400).json({ msg: error.message });
	}
	
	// Verificar email único en base de datos después de la modificación
	// (no pueden existir 2 usuarios con el mismo email)
	const { email } = req.body;
	if( veterinario.email !== req.body.email ) { //! significa que el usuario stá modificando el Email ==> sin esta comprobación cuando se edita todo menos Email marca error
		const existeEmail = await Veterinario.findOne({ email })
		
		if(existeEmail) {
			const error = new Error('Ese Email ya está en uso');
			return res.status(400).json({ msg: error.message });
		}
	}
	
	try {
		// nuevo dato || el que ya estaba ahí
		// no lo ponemos así paa permitir al usuario eliminar certa información
		//? veterinario.nombre = req.body.nombre || veterinario.nombre;
		
		veterinario.nombre = req.body.nombre;
		veterinario.email = req.body.email || veterinario.email;
		veterinario.web = req.body.web;
		veterinario.telefono = req.body.telefono;
		
		const veterinarioActualizado = await veterinario.save();
		
		res.json(veterinarioActualizado);
		
	} catch (error) {
		console.log(error);
	}
}


// =====================================
// ACTUALIZAR PASSWORD DE VETERINARIO
// =====================================
const actualizarPassword = async (req, res) => { // ? Recordar: como interactua con la base de datos es async
	//console.log(req.veterinario);
	//console.log(req.body);
	
	// ---------------------------------------------------------------------------
	// ASPECTOS DE SEGURIDAD IMPORTANTES CUANDO SE CAMBIA EL PASSWORD DEL USUARIO
	// ---------------------------------------------------------------------------
	
	// ==> Leer los datos
	const { id } = req.veterinario;
	const { pwd_actual, pwd_nuevo } = req.body;
	
	// ==> Comprobar que el veterinario existe
	const veterinario = await Veterinario.findById( id );
	if(!veterinario) {
		const error = new Error('Hubo un Error');
		return res.status(400).json({ msg: error.message });
	}
	
	// ==> Comprobar su Password / método para autenticar el usuario / pero usado aquí
	if( await veterinario.comprobarPassword(pwd_actual) ) {
		//console.log('Correcto');
		
		// ==> Almacenar el nuevo Password
		
		veterinario.password = pwd_nuevo;
		await veterinario.save();
		res.json({ msg: 'Password Almacenado Correctamente!' });
		
	} else {
		//console.log('Incorrecto');
		const error = new Error('El Password Actual es Incorrecto!')
		return res.status(400).json({ msg: error.message });
	}
	
	
}


// =====================
// EXPORT DE FUNCIONES
// =====================
export {
	registrar,
	perfil,
	confirmar,
	autenticar,
	olvidePassword,
	comprobarToken,
	nuevoPassword,
	actualizarPerfil,
	actualizarPassword
};