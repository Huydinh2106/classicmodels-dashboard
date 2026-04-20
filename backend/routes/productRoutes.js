const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.get('/', productController.getAll);
router.get('/lines', productController.getProductLines);
router.get('/:code', productController.getByCode);

module.exports = router;
