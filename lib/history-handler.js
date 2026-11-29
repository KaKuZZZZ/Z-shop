'use strict';
const pug = require('pug');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const util = require('./handler-util');

async function handle(req, res) {
  switch (req.method) {
    case 'GET':
      try {
        const purchases = await prisma.purchase.findMany({
          where: {
            purchasedBy: req.user
          },
          include: {
            items: true
          },
          orderBy: {
            createdAt: 'desc'
          }
        });

        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8'
        });

        res.end(
          pug.renderFile('./views/history.pug', {
            purchases
          })
        );

      } catch (err) {
        console.error('購入履歴取得エラー:', err);

        res.writeHead(500, {
          'Content-Type': 'text/plain; charset=utf-8'
        });

        res.end('購入履歴の取得に失敗しました。');
      }
      break;

    default:
      util.handleBadRequest(req, res);
      break;
  }
}

module.exports = {
  handle
};