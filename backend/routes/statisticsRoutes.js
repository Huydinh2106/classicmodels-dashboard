const express = require('express');
const router = express.Router();
const stats = require('../controllers/statisticsController');

router.get('/overview', stats.getOverview);
router.get('/revenue-by-customer', stats.getRevenueByCustomer);
router.get('/revenue-by-time', stats.getRevenueByTime);
router.get('/revenue-by-product', stats.getRevenueByProduct);
router.get('/revenue-by-country', stats.getRevenueByCountry);
router.get('/pivot', stats.getPivotData);
router.get('/top-customers', stats.getTopCustomers);
router.get('/top-products', stats.getTopProducts);
router.get('/order-status', stats.getOrderStatus);

module.exports = router;
