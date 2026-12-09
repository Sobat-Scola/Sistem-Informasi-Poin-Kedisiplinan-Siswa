import { Router } from 'express';
import { loginGuru } from '../controllers/authController.js';

const router = Router();

router.post('/auth/login', loginGuru);

export default router;
