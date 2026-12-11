import express from 'express';
import fs from 'fs';
import swaggerUi from 'swagger-ui-express';
import apiRoutes from './routes/apiRoutes.js';

const app = express();
app.use(express.json());

const dokumenOpenApi = JSON.parse(fs.readFileSync(new URL('../openapi.json', import.meta.url), 'utf8'));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(dokumenOpenApi));
app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).json({
    status: false,
    pesan: 'Endpoint tidak ditemukan.',
  });
});

app.use((err, req, res, next) => {
  if (err?.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return res.status(400).json({
      status: false,
      pesan: 'Format JSON pada body permintaan tidak valid.',
    });
  }

  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      status: false,
      pesan: 'Ukuran body permintaan terlalu besar.',
    });
  }

  console.error('Kesalahan server:', err);
  return res.status(500).json({
    status: false,
    pesan: 'Terjadi kesalahan pada server.',
  });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
  console.log(`Swagger UI tersedia di http://localhost:${port}/api-docs`);
});
