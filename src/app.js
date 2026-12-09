import express from 'express';
import swaggerUi from 'swagger-ui-express';

const app = express();

const dokumenOpenApi = {
  openapi: '3.0.3',
  info: {
    title: 'Sistem Informasi Poin Kedisiplinan Siswa',
    version: '1.0.0',
    description: 'Belum ada endpoint yang didokumentasikan.',
  },
  paths: {},
};

const halaman = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Swagger UI</title>
  <link rel="stylesheet" href="./swagger-ui.css">
  <link rel="icon" type="image/png" href="./favicon-32x32.png" sizes="32x32">
  <script>
    // Default terang: preset standalone menambahkan class "dark-mode" saat OS
    // memakai tema gelap. Di sini media query itu selalu dianggap tidak cocok,
    // jadi Swagger UI selalu mulai dalam mode terang. Tombol ganti tema tetap bisa dipakai.
    (function () {
      var matchMediaAsli = window.matchMedia.bind(window);
      function tidakGelap(query) {
        return typeof query === 'string' && query.indexOf('prefers-color-scheme: dark') !== -1;
      }
      window.matchMedia = function (query) {
        if (tidakGelap(query)) {
          return {
            matches: false,
            media: query,
            onchange: null,
            addListener: function () {},
            removeListener: function () {},
            addEventListener: function () {},
            removeEventListener: function () {},
            dispatchEvent: function () { return false; },
          };
        }
        return matchMediaAsli(query);
      };
      document.documentElement.classList.add('mode-terang');
    })();
  </script>
  <style>
    html, body { margin: 0; background: #fafafa; }
    html.mode-terang, html.mode-terang body { color-scheme: light; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="./swagger-ui-bundle.js"></script>
  <script src="./swagger-ui-standalone-preset.js"></script>
  <script>
    SwaggerUIBundle({
      spec: ${JSON.stringify(dokumenOpenApi)},
      dom_id: '#swagger-ui',
      deepLinking: true,
      presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
      plugins: [SwaggerUIBundle.plugins.DownloadUrl],
      layout: 'StandaloneLayout',
    });
  </script>
</body>
</html>`;

app.get(['/api-docs', '/api-docs/'], (req, res) => {
  res.type('html').send(halaman);
});

app.use('/api-docs', swaggerUi.serve);

app.use((req, res) => {
  res.redirect('/api-docs');
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Swagger UI tersedia di http://localhost:${port}/api-docs`);
});
