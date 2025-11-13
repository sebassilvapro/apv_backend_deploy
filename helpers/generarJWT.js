import jwt from 'jsonwebtoken'

// no poner información sensible aquí
const generarJWT = (id) => {
	return jwt.sign({ id }, process.env.JWT_SECRET, {
		expiresIn: '30d',
	});
};

export default generarJWT;