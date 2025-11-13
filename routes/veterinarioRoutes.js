
// Import de Express
import express from 'express';
const router = express.Router();

// Import de Controladores y Funciones
import { 
	registrar,
	perfil,
	confirmar,
	autenticar,
	olvidePassword,
	comprobarToken,
	nuevoPassword,
	actualizarPerfil,
	actualizarPassword
} from '../controllers/veterinarioController.js';

// Import the Middlewares
import checkAuth from '../middleware/authMiddleware.js';


// Rutas

//====================================================================
// => Rutas de Área Pública - no se requiere cueta para entrar aquí
//====================================================================
router.post( '/' , registrar );
router.get('/confirmar/:token', confirmar); // con : parámetro dinámico
router.post('/login', autenticar);
router.post('/olvide-password', olvidePassword);

//router.get('/olvide-password/:token', comprobarToken);
//router.post('/olvide-password/:token', nuevoPassword);

// puedo sustituir las 2 de arriba con esta de abajo
router.route('/olvide-password/:token').get(comprobarToken).post(nuevoPassword)

// ========================================================
// => Rutas Protegidas / Área Privada - custom midleware
// ========================================================
router.get( '/perfil', checkAuth, perfil ); // una vez en perfil, se ejecuta el middleware, y después next -> perfil
router.put('/perfil/:id', checkAuth, actualizarPerfil);
router.put('/actualizar-password', checkAuth, actualizarPassword);

export default router;