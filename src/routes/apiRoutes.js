import { Router } from 'express';
import { loginGuru } from '../controllers/authController.js';
import { ambilDaftarSiswa } from '../controllers/siswaController.js';
import { ambilRiwayatSiswa } from '../controllers/riwayatController.js';
import { wajibLogin } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/auth/login', loginGuru);
router.get('/siswa', ambilDaftarSiswa);
router.get('/siswa/:id/riwayat', wajibLogin, ambilRiwayatSiswa);

export default router;
