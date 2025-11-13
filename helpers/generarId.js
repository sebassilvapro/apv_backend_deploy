
// Una manera de generar un Token => por parte del instructor

const generarId = () => {
	return Date.now().toString(32) + Math.random().toString(32).substring(2);
}

export default generarId;