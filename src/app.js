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

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
  console.log(`Swagger UI tersedia di http://localhost:${port}/api-docs`);
});
