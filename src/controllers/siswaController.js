import pool from '../config/database.js';

export const ambilDaftarSiswa = async (req, res) => {
  const { kelas, status_sp } = req.query;

  if (status_sp && !['aman', 'sp1', 'sp2'].includes(status_sp)) {
    return res.status(400).json({
      sukses: false,
      pesan: 'Parameter status_sp harus bernilai aman, sp1, atau sp2.',
    });
  }

  try {
    let sql = 'SELECT id, nisn, nama_siswa, kelas, total_poin, status_sp FROM siswa WHERE 1=1';
    const params = [];

    if (kelas) {
      sql += ' AND kelas = ?';
      params.push(String(kelas).trim());
    }

    if (status_sp) {
      sql += ' AND status_sp = ?';
      params.push(String(status_sp).trim());
    }

    sql += ' ORDER BY nama_siswa ASC';

    const [daftarSiswa] = await pool.query(sql, params);

    return res.status(200).json({
      sukses: true,
      pesan: 'Data siswa berhasil diambil.',
      data: daftarSiswa,
    });
  } catch (error) {
    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal mengambil data siswa.',
    });
  }
};
