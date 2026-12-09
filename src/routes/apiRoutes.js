import { Router } from 'express';
import { loginGuru } from '../controllers/authController.js';
import { ambilDaftarSiswa } from '../controllers/siswaController.js';

const router = Router();

router.post('/auth/login', loginGuru);
router.get('/siswa', ambilDaftarSiswa);

export default router;
