'use strict';
const pug = require('pug');
const util = require('./handler-util');

function handle(req, res) {
  switch (req.method) {
    case 'GET':
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8'
      });

      res.end(
        pug.renderFile('./views/shop.pug', {
          user: req.user
        })
      );

      console.info(
        `ショップが閲覧されました: user: ${req.user}, ` +
        `remoteAddress: ${req.socket.remoteAddress}, ` +
        `userAgent: ${req.headers['user-agent']}`
      );
      break;

    default:
      util.handleBadRequest(req, res);
      break;
  }
}

module.exports = {
  handle
};
