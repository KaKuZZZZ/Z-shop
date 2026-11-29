'use strict';
const pug = require('pug');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ log: ['query'] });
const util = require('./handler-util');
const products = [
  { id: 1, name: 'ヘッドセット', price: 15000 },
  { id: 2, name: 'キーボード', price: 8000 },
  { id: 3, name: 'マウス', price: 5000 },
  { id: 4, name: 'ドライブ', price: 9000 },
  { id: 5, name: 'スピーカー', price: 20000 },
  { id: 6, name: 'モニター', price: 38000 }
];

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      resolve(body);
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

function getSelectedProducts(body) {
  const params = new URLSearchParams(body);
  const selectedProducts = [];

  for (const product of products) {
    const value = params.get(`quantity[${product.id}]`);

    if (value === null) {
      continue;
    }

    if (!/^\d+$/.test(value)) {
      return null;
    }

    const quantity = Number(value);

    if (!Number.isSafeInteger(quantity)) {
      return null;
    }

    if (quantity > 0) {
      selectedProducts.push({
        ...product,
        quantity
      });
    }
  }

  return selectedProducts.length > 0
    ? selectedProducts
    : null;
}

function calculateTotal(selectedProducts) {
  return selectedProducts.reduce((sum, product) => {
    return sum + product.price * product.quantity;
  }, 0);
}

async function handle(req, res) {
  switch (req.method) {
    case 'POST':
      try {
        const body = await readBody(req);
        const selectedProducts = getSelectedProducts(body) || [];
        const total = calculateTotal(selectedProducts);

        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8'
        });

        res.end(
          pug.renderFile('./views/purchase.pug', {
            products: selectedProducts,
            total: total
          })
        );

      } catch (err) {
        console.error('購入確認エラー:', err);

        res.writeHead(500, {
          'Content-Type': 'text/plain; charset=utf-8'
        });

        res.end('購入確認に失敗しました。');
      }
      break;

    default:
      util.handleBadRequest(req, res);
      break;
  }
}

async function handleComplete(req, res) {
  switch (req.method) {
    case 'POST':
      try {
        const body = await readBody(req);
        const selectedProducts = getSelectedProducts(body);

        if (!selectedProducts) {
          util.handleBadRequest(req, res);
          return;
        }

        const total = calculateTotal(selectedProducts);

        const purchase = await prisma.purchase.create({
          data: {
            purchasedBy: req.user,
            total,
            items: {
              create: selectedProducts.map((product) => ({
                productId: product.id,
                name: product.name,
                price: product.price,
                quantity: product.quantity
              }))
            }
          }
        });

        console.info(
          `Z-shopで購入されました: user: ${req.user}, ` +
          `purchaseId: ${purchase.id}, total: ${total}`
        );

        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8'
        });

        res.end(
          pug.renderFile('./views/purchase-complete.pug', {
            purchaseId: purchase.id,
            total
          })
        );

      } catch (err) {
        console.error('購入処理エラー:', err);

        res.writeHead(500, {
          'Content-Type': 'text/plain; charset=utf-8'
        });

        res.end('購入処理に失敗しました。');
      }
      break;

    default:
      util.handleBadRequest(req, res);
      break;
  }
}

module.exports = {
  handle,
  handleComplete
};