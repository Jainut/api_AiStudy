import { AuthService } from '../services/authService.js';
const authService = new AuthService();
export class AuthController {
    async register(req, res) {
        const data = await authService.register(req.body);
        res.status(201).json(data);
    }
    async login(req, res) {
        const data = await authService.login(req.body.email, req.body.password);
        res.json(data);
    }
    async me(req, res) {
        res.json({ user: req.user });
    }
}
