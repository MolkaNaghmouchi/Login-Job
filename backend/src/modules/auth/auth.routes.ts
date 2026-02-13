import { Router } from 'express';
import { AuthController } from './auth.controller.js';
import { authGuard } from '../common/middlewares/auth.guard.js';

const router = Router();
const authController = new AuthController();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authGuard, authController.me);

export default router;
