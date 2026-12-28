import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use('/images', express.static(path.join(__dirname, 'images'), { dotfiles: 'ignore' }));
app.use('/fonts', express.static(path.join(__dirname, 'fonts'), { dotfiles: 'ignore', maxAge: '30d' }));
app.use('/assets', express.static(path.join(__dirname, 'assets'), { dotfiles: 'ignore', maxAge: '30d' }));

// Public PWA assets
const pwaFiles = [
  'manifest.json',
  'sw.js',
  'icon.svg',
  'pwa-192x192.png',
  'pwa-512x512.png',
  'pwa-maskable-512x512.png',
  'apple-touch-icon.png'
];
for (const file of pwaFiles) {
  app.get(`/${file}`, (_req, res) => {
    res.sendFile(path.join(__dirname, file));
  });
}

// Public Firebase client configuration (required by browser CDN SDK)
app.get('/firebase-applet-config.json', (_req, res) => {
  res.sendFile(path.join(__dirname, 'firebase-applet-config.json'));
});

// Mobile web app shell (root app.html works on both Express and static hosts like GitHub Pages)
app.get(['/app', '/app/', '/app.html'], (req, res) => {
  if (req.path === '/app/') {
    return res.redirect(301, '/app.html');
  }
  res.sendFile(path.join(__dirname, 'app.html'));
});
app.get('/public/app.html', (_req, res) => {
  res.redirect(301, '/app.html');
});

// Landing page
app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('*', (req, res) => {
  if (req.path.includes('.')) {
    return res.status(404).end();
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Ghar Ka Khana server running at http://${HOST}:${PORT}`);
});
