import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database.js';

const JWT_SECRET = process.env.JWT_SECRET || 'kunci_rahasia_scola_backend_2026_super_aman';
const JWT_TTL = 3600; // detik (1 jam), sama seperti FINISHED_VER/main.php

export const loginGuru = async (req, res) => {
  const input = req.body || {};
  const nip = String(input.nip ?? '').trim();
  const password = String(input.password ?? '');

  if (nip === '' || password === '') {
    return res.status(400).json({
      status: false,
      pesan: 'Validasi gagal: kolom nip dan password wajib diisi.',
    });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id, nama_guru, nip, password, role FROM guru WHERE nip = ? LIMIT 1',
      [nip]
    );

    const guru = rows[0];
    // Hash seed database memakai format $2y$ (PHP); bcryptjs menerimanya.
    if (!guru || !(await bcrypt.compare(password, guru.password))) {
      return res.status(401).json({
        status: false,
        pesan: 'Autentikasi gagal: NIP atau kata sandi yang dimasukkan salah.',
      });
    }

    const waktuSekarang = Math.floor(Date.now() / 1000);
    const waktuKedaluwarsa = waktuSekarang + JWT_TTL;

    const token = jwt.sign(
      {
        sub: Number(guru.id),
        nama_guru: guru.nama_guru,
        nip: guru.nip,
        role: guru.role,
        iat: waktuSekarang,
        exp: waktuKedaluwarsa,
      },
      JWT_SECRET,
      { algorithm: 'HS256' }
    );

    return res.status(200).json({
      status: true,
      pesan: 'Login berhasil.',
      data: {
        token,
        tipe_token: 'Bearer',
        masa_berlaku_detik: JWT_TTL,
        kedaluwarsa_pada: new Date(waktuKedaluwarsa * 1000)
          .toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }),
        guru: {
          id: Number(guru.id),
          nama_guru: guru.nama_guru,
          nip: guru.nip,
          role: guru.role,
        },
      },
    });
  } catch (error) {
    console.error('Login gagal:', error.message);
    return res.status(500).json({
      status: false,
      pesan: 'Terjadi kesalahan pada server saat proses autentikasi.',
    });
  }
};
