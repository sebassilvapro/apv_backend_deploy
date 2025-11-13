
// APUNTES
// - Archivo para la conexión con la base de datos
// - Se tiene que instalar la dependencia => npm i mongoose

import mongoose from 'mongoose';

const conectarDB = async () => {
	try {
		const db = await mongoose.connect( process.env.MONGO_URI , 
		{
			//?  Objeto de Configuración 
			//!  este objeto cambia seguido depende de la versión
			//   => estas opciones ya están caducas, fecha: 05.01.2025
			//useNewUrlParser: true,
			//useUnifiedTopology: true,
		});
		
		const url = `${db.connection.host}:${db.connection.port}`;
		console.log(`MongoDB conectado en: ${url}`);
		
	} catch (error) {
		console.log(`error: ${error.message}`);
		process.exit(1);
	}
};

export default conectarDB;