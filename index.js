
// ========
// IMPORTS
// ========
//! (dependencias no requieren .js, archivos propios si requieren)

//const express = require("express");  //  Se hacía en el pasado
import express from "express";         //! Ahora se hace así, cambiando en package.json => "type": "module"
import dotenv from 'dotenv';
import cors from 'cors';
import conectarDB from './config/db.js';
import veterinarioRoutes from './routes/veterinarioRoutes.js';
import pacienteRoutes from './routes/pacienteRoutes.js';


// app que llama la función de express => toda la funcionalidad del servidor
const app = express();

// Body Parser => de qué manera quiero enviar los datos => enviar datos de tipo JSON
app.use(express.json())

// Acceder a .env y escanear el archivo
dotenv.config();

// Conectarse a la base de datos => función definida en db.js
conectarDB();

// ======================
// Configuración de CORS
// ======================
//! COMENTAR ESTO SI SE QUIERE PROBAR CON POSTMAN

const dominiosPermitidos = [process.env.FRONTEND_URL]; //! url del frontend
const corsOptions = {
	origin: function(origin, callback) {
		if(dominiosPermitidos.indexOf(origin) !== -1) { // diferente a -1 si está en lista de dominios permitidos
			// El Origen del Request está permitido
			callback(null, true);
		} else {
			callback(new Error('No permitido por CORS'))
		}
	}
}

app.use( cors( corsOptions ) );



// TEST de Rendering en Rutas
/*
app.use('/', (req, res) => {
	res.send('Hola Mundo, Sebas');
});
*/

// =========
// ROUTING
// =========
app.use("/api/veterinarios", veterinarioRoutes);
app.use("/api/pacientes", pacienteRoutes);


// Para ejecutar el Servidor (Puerto en Deployment || Puerto Local)
const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
	console.log(`Servidor funcionando en el puerto ${PORT}...`);
});