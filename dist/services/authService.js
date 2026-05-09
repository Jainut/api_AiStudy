import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { signToken } from '../utils/jwt.js';
export class AuthService {
    async register(input) {
        const exists = await prisma.user.findUnique({ where: { email: input.email } });
        if (exists) {
            throw new AppError(409, 'E-mail já cadastrado');
        }
        const password = await bcrypt.hash(input.password, 12);
        const user = await prisma.user.create({
            data: { ...input, password },
            select: { id: true, name: true, email: true, plan: true, credits: true },
        });
        return { user, token: signToken({ sub: user.id, email: user.email }) };
    }
    async login(email, password) {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            throw new AppError(401, 'Credenciais inválidas');
        }
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            throw new AppError(401, 'Credenciais inválidas');
        }
        return {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                plan: user.plan,
                credits: user.credits,
            },
            token: signToken({ sub: user.id, email: user.email }),
        };
    }
}
