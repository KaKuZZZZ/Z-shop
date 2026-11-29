'use strict';
const fs = require('node:fs');

function handleLogout(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8'
  });

  res.end(`
    <!DOCTYPE html>
    <html lang="ja">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>ログアウト | Z-shop</title>
        <link
          href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css"
          rel="stylesheet"
        >
        <link rel="stylesheet" href="/style.css">
      </head>
      <body>
        <main class="container text-center py-5">
          <h1 class="mb-3">ログアウトしました</h1>
          <p class="mb-4">ご利用ありがとうございました。</p>

          <a href="/shop" class="btn btn-success">
            再ログイン
          </a>
        </main>
      </body>
    </html>
  `);
}

function handleFavicon(req, res) {
  res.writeHead(200, {
    'Content-Type': 'image/vnd.microsoft.icon',
    'Cache-Control': 'public, max-age=604800'
  });

  const favicon = fs.readFileSync('./favicon.ico');
  res.end(favicon);
}

function handleStyleCssFile(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/css; charset=utf-8'
  });

  const file = fs.readFileSync('./public/style.css');
  res.end(file);
}

function handleNotFound(req, res) {
  res.writeHead(404, {
    'Content-Type': 'text/plain; charset=utf-8'
  });

  res.end('ページが見つかりません');
}

function handleBadRequest(req, res) {
  res.writeHead(400, {
    'Content-Type': 'text/plain; charset=utf-8'
  });

  res.end('未対応のメソッドです');
}

function handleImageFile(req, res) {
  const imageName = req.url.replace('/images/', '');

  const allowedImages = [
    'Headset.png',
    'Keyboard.png',
    'Mouse.png',
    'Drive.png',
    'Speaker.png',
    'Monitor.png'
  ];

  if (!allowedImages.includes(imageName)) {
    handleNotFound(req, res);
    return;
  }

  const image = fs.readFileSync(`./public/images/${imageName}`);

  res.writeHead(200, {
    'Content-Type': 'image/png'
  });

  res.end(image);
}

module.exports = {
  handleLogout,
  handleFavicon,
  handleStyleCssFile,
  handleNotFound,
  handleBadRequest,
  handleImageFile,
};
