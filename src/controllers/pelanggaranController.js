import pool from '../config/database.js';

const tentukanStatusSp = (totalPoin) => {
  if (totalPoin >= 100) return 'sp2';
  if (totalPoin >= 50) return 'sp1';
  return 'aman';
};

export const tambahPelanggaran = async (req, res) => {
  const { siswa_id, jenis_pelanggaran, bobot_poin, tanggal_kejadian, keterangan } = req.body;
  const guruId = Number(req.penggunaLogin?.sub); const siswaId = Number(siswa_id);
  const bobot = Number(bobot_poin);

  if (!siswaId || !guruId || !jenis_pelanggaran || !bobot || bobot <= 0 || !tanggal_kejadian) {
    return res.status(400).json({
      sukses: false,
      pesan: 'Kolom siswa_id, jenis_pelanggaran, bobot_poin (> 0), dan tanggal_kejadian wajib diisi.',
    });
  }

  const koneksi = await pool.getConnection();
  try {
    await koneksi.beginTransaction();

    const [rowsSiswa] = await koneksi.query(
      'SELECT id, total_poin FROM siswa WHERE id = ? FOR UPDATE',
      [siswaId]
    );
    const siswa = rowsSiswa[0];

    if (!siswa) {
      await koneksi.rollback();
      return res.status(404).json({
        sukses: false,
        pesan: 'Siswa yang dimaksud tidak ditemukan.',
      });
    }

    const [rowsGuru] = await koneksi.query('SELECT id FROM guru WHERE id = ? LIMIT 1', [guruId]);
    if (!rowsGuru[0]) {
      await koneksi.rollback();
      return res.status(404).json({
        sukses: false,
        pesan: 'Data guru pencatat tidak ditemukan.',
      });
    }

    const [hasilInsert] = await koneksi.query(
      `INSERT INTO catatan_pelanggaran
       (siswa_id, guru_id, jenis_pelanggaran, bobot_poin, tanggal_kejadian, keterangan)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [siswaId, guruId, String(jenis_pelanggaran).trim(), bobot, tanggal_kejadian, keterangan || null]
    );

    const poinBaru = Number(siswa.total_poin) + bobot;
    const statusSpBaru = tentukanStatusSp(poinBaru);

    await koneksi.query(
      'UPDATE siswa SET total_poin = ?, status_sp = ? WHERE id = ?',
      [poinBaru, statusSpBaru, siswaId]
    );

    await koneksi.commit();

    return res.status(201).json({
      sukses: true,
      pesan: 'Catatan pelanggaran berhasil disimpan dan poin siswa telah diperbarui.',
      data: {
        id_pelanggaran: hasilInsert.insertId,
        siswa_id: siswaId,
        bobot_poin: bobot,
        total_poin: poinBaru,
        status_sp: statusSpBaru,
      },
    });
  } catch (error) {
    await koneksi.rollback();
    return res.status(500).json({
      sukses: false,
      pesan: 'Terjadi kesalahan saat menyimpan catatan pelanggaran.',
    });
  } finally {
    koneksi.release();
  }
};

export const hapusPelanggaran = async (req, res) => {
  const idPelanggaran = Number(req.params.id);

  if (!Number.isInteger(idPelanggaran) || idPelanggaran <= 0) {
    return res.status(400).json({
      sukses: false,
      pesan: 'ID catatan pelanggaran tidak valid.',
    });
  }

  const koneksi = await pool.getConnection();
  try {
    await koneksi.beginTransaction();

    const [rowsCatatan] = await koneksi.query(
      'SELECT id, siswa_id, bobot_poin FROM catatan_pelanggaran WHERE id = ? FOR UPDATE',
      [idPelanggaran]
    );
    const catatan = rowsCatatan[0];

    if (!catatan) {
      await koneksi.rollback();
      return res.status(404).json({
        sukses: false,
        pesan: 'Catatan pelanggaran tidak ditemukan.',
      });
    }

    const [rowsSiswa] = await koneksi.query(
      'SELECT id, total_poin FROM siswa WHERE id = ? FOR UPDATE',
      [catatan.siswa_id]
    );
    const siswa = rowsSiswa[0];

    await koneksi.query('DELETE FROM catatan_pelanggaran WHERE id = ?', [idPelanggaran]);

    const poinTerkini = Math.max(0, Number(siswa?.total_poin || 0) - Number(catatan.bobot_poin));
    const statusSpTerkini = tentukanStatusSp(poinTerkini);

    await koneksi.query(
      'UPDATE siswa SET total_poin = ?, status_sp = ? WHERE id = ?',
      [poinTerkini, statusSpTerkini, catatan.siswa_id]
    );

    await koneksi.commit();

    return res.status(200).json({
      sukses: true,
      pesan: 'Catatan pelanggaran berhasil dihapus dan status SP siswa telah disesuaikan.',
      data: {
        siswa_id: catatan.siswa_id,
        total_poin: poinTerkini,
        status_sp: statusSpTerkini,
      },
    });
  } catch (error) {
    await koneksi.rollback();
    return res.status(500).json({
      sukses: false,
      pesan: 'Terjadi kesalahan saat menghapus catatan pelanggaran.',
    });
  } finally {
    koneksi.release();
  }
};