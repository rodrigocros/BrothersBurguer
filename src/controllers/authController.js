const jwt = require('jsonwebtoken');

// Demo credentials – in production, validate against a database
const DEMO_USER = { username: 'admin', password: 'admin123', role: 'admin' };

class AuthController {
    // POST /auth/login
    static login(req, res) {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: 'username e password são obrigatórios.' });
        }

        if (username !== DEMO_USER.username || password !== DEMO_USER.password) {
            return res.status(401).json({ error: 'Credenciais inválidas.' });
        }

        const payload = { username: DEMO_USER.username, role: DEMO_USER.role };
        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || '1h',
        });

        return res.status(200).json({ token });
    }
}

module.exports = AuthController;
