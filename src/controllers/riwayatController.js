import pool from '../config/database.js';

export const ambilRiwayatSiswa = async (req, res) => {
  const idSiswa = Number(req.params.id);

  if (!Number.isInteger(idSiswa) || idSiswa <= 0) {
    return res.status(400).json({
      sukses: false,
      pesan: 'ID siswa tidak valid.',
    });
  }

  try {
    const [rowsSiswa] = await pool.query(
      'SELECT id, nisn, nama_siswa, kelas, total_poin, status_sp FROM siswa WHERE id = ? LIMIT 1',
      [idSiswa]
    );

    const siswa = rowsSiswa[0];
    if (!siswa) {
      return res.status(404).json({
        sukses: false,
        pesan: 'Data siswa tidak ditemukan.',
      });
    }

    const [riwayat] = await pool.query(
      `SELECT cp.id, cp.jenis_pelanggaran, cp.bobot_poin, cp.tanggal_kejadian, cp.keterangan,
              g.id AS guru_id, g.nama_guru, g.role
       FROM catatan_pelanggaran cp
       INNER JOIN guru g ON g.id = cp.guru_id
       WHERE cp.siswa_id = ?
       ORDER BY cp.tanggal_kejadian DESC, cp.id DESC`,
      [idSiswa]
    );

    return res.status(200).json({
      sukses: true,
      pesan: 'Riwayat pelanggaran siswa berhasil diambil.',
      data: {
        ...siswa,
        riwayat_pelanggaran: riwayat,
      },
    });
  } catch (error) {
    console.error('[ambilRiwayatSiswa]', error);
    return res.status(500).json({
      sukses: false,
      pesan: 'Gagal mengambil riwayat pelanggaran siswa.',
    });
  }
};