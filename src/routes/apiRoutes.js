import { Router } from 'express';
import { loginGuru } from '../controllers/authController.js';
import { ambilDaftarSiswa } from '../controllers/siswaController.js';
import { ambilRiwayatSiswa } from '../controllers/riwayatController.js';
import { tambahPelanggaran, hapusPelanggaran } from '../controllers/pelanggaranController.js';
import { wajibLogin } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/auth/login', loginGuru);
router.get('/siswa', wajibLogin, ambilDaftarSiswa);
router.get('/siswa/:id/riwayat', wajibLogin, ambilRiwayatSiswa);
router.post('/pelanggaran', wajibLogin, tambahPelanggaran);
router.delete('/pelanggaran/:id', wajibLogin, hapusPelanggaran);

export default router;