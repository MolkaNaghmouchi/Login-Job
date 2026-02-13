import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { signToken } from '../common/utils/jwt.js';
import type { RegisterInput, LoginInput } from './auth.validation.js';

const prisma = new PrismaClient();

export class AuthService {
    async register(data: RegisterInput) {
        console.log('Registering user:', data.email);
        try {
            const existingUser = await prisma.user.findUnique({
                where: { email: data.email },
            });

            if (existingUser) {
                console.warn('User already exists:', data.email);
                throw new Error('User already exists');
            }

            const hashedPassword = await bcrypt.hash(data.password, 10);

            const user = await prisma.user.create({
                data: {
                    name: data.name,
                    email: data.email,
                    password: hashedPassword,
                    role: data.role || 'CANDIDATE',
                },
            });

            const token = signToken({ id: user.id, role: user.role });

            return { user, token };
        } catch (error) {
            console.error('Registration error details:', error);
            throw error;
        }
    }

    async login(data: LoginInput) {
        console.log('Logging in user:', data.email);
        try {
            const user = await prisma.user.findUnique({
                where: { email: data.email },
            });

            if (!user) {
                console.warn('User not found:', data.email);
                throw new Error('Invalid credentials');
            }

            const isPasswordValid = await bcrypt.compare(data.password, user.password);

            if (!isPasswordValid) {
                console.warn('Invalid password for user:', data.email);
                throw new Error('Invalid credentials');
            }

            const token = signToken({ id: user.id, role: user.role });

            return { user, token };
        } catch (error) {
            console.error('Login error details:', error);
            throw error;
        }
    }

    async getMe(userId: string) {
        return prisma.user.findUnique({
            where: { id: userId },
        });
    }
}
