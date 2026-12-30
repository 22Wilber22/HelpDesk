import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || !String(JWT_SECRET).trim()) {
    throw new Error(
        'JWT_SECRET no está definido. Configura JWT_SECRET en las variables de entorno antes de iniciar la aplicación.'
    );
}

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// Generar token JWT
export const generateToken = (userId, email, rol) => {
    return jwt.sign(
        { 
            userId, 
            email,
            rol,
            iat: Math.floor(Date.now() / 1000)
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
};

// Verificar token JWT
export const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        throw new Error('Token inválido o expirado');
    }
};

// Comparar contraseña con hash
export const comparePassword = async (password, hashedPassword) => {
    if (typeof password !== 'string' || typeof hashedPassword !== 'string' || !hashedPassword) {
        return false;
    }

    try {
        return await bcrypt.compare(password, hashedPassword);
    } catch (error) {
        console.error('Error comparando contraseña:', error.message);
        return false;
    }
};

// Middleware de autenticación
export const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Formato: Bearer TOKEN

    if (!token) {
        return res.status(401).json({ error: 'Token de acceso requerido' });
    }

    try {
        const decoded = verifyToken(token);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({ error: 'Token inválido o expirado' });
    }
};

// Middleware para verificar roles
export const requireRole = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Usuario no autenticado' });
        }

        if (!allowedRoles.includes(req.user.rol)) {
            return res.status(403).json({ error: 'No tienes permisos para esta acción' });
        }

        next();
    };
};

export default {
    generateToken,
    verifyToken,
    comparePassword,
    authenticateToken,
    requireRole
};
