import jwt from 'jsonwebtoken';

export const wajibLogin = (req, res, next) => {
  const JWT_SECRET = process.env.JWT_SECRET || 'kunci_rahasia_scola_backend_2026_super_aman';

  const headerAuth = req.headers.authorization || '';
  const cocok = headerAuth.match(/^Bearer\s+(\S+)$/i);

  if (!cocok) {
    return res.status(401).json({
      status: false,
      pesan: 'Akses ditolak. Token otorisasi Bearer tidak ditemukan atau format tidak sesuai.',
    });
  }

  try {
    req.penggunaLogin = jwt.verify(cocok[1], JWT_SECRET, { algorithms: ['HS256'] });
    return next();
  } catch (error) {
    return res.status(401).json({
      status: false,
      pesan: 'Token tidak valid atau masa berlaku token telah habis. Silakan login kembali.',
    });
  }
};