'use strict';
const shopHandler = require('./shop-handler');
const purchaseHandler = require('./purchase-handler');
const historyHandler = require('./history-handler');
const util = require('./handler-util');

function route(req, res) {
  if (req.url.startsWith('/images/')) {
    util.handleImageFile(req, res);
    return;
  }

  switch (req.url) {
    case '/':
    case '/shop':
      shopHandler.handle(req, res);
      break;

    case '/purchase':
      purchaseHandler.handle(req, res);
      break;

    case '/purchase/complete':
      purchaseHandler.handleComplete(req, res);
      break;

    case '/history':
      historyHandler.handle(req, res);
      break;

    case '/logout':
      util.handleLogout(req, res);
      break;

    case '/style.css':
      util.handleStyleCssFile(req, res);
      break;

    default:
      util.handleNotFound(req, res);
      break;
  }
}

module.exports = {
  route
};
