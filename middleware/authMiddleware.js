
// ========
// IMPORTS
// ========
import Veterinario from '../models/Veterinario.js';
import jwt from 'jsonwebtoken';

const checkAuth = async (req, res, next) => {
	//console.log('Desde mi Middleware');
	//console.log(req.headers.authorization)
		
	let token;
	
	if (req.headers.authorization && 
		req.headers.authorization.startsWith('Bearer')) {
		//console.log('Si tiene el token con Bearer');
		
		try {
			console.log(req.headers.authorization);
			token = req.headers.authorization.split(' ')[1];
			console.log(token);
			const decoded = jwt.verify(token, process.env.JWT_SECRET);
			console.log(decoded);
			
			req.veterinario = await Veterinario.findById(decoded.id).select("-password -token -confirmado"); // traer información excepto estas variables		
			
			return next(); // una vez que tengo almacenada esa sesión con el veterinario
			
		} catch (error) {
			// Si llegamos a esta parte significa que nunca hubo un token
			const e = new Error('Token no Válido');
			return res.status(403).json({ msg: e.message });
		}
	}
	
	// Cuando hay un token no válido o inexistente
	if(!token) {
		const error = new Error('Token no Válido o inexistente');
		return res.status(403).json({ msg: error.message });
	}
	
	next();
};

export default checkAuth;