const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');

router.get('/', customerController.getAll);
router.get('/countries', customerController.getCountries);
router.get('/:id', customerController.getById);
router.get('/:id/orders', customerController.getOrders);

module.exports = router;
