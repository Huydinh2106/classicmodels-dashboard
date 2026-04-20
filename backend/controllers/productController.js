const { Op } = require('sequelize');
const { Product, ProductLine, OrderDetail, Order } = require('../models');

// GET /api/products - Danh sách sản phẩm (search, filter, pagination)
exports.getAll = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, productLine, minPrice, maxPrice } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (search) {
      where[Op.or] = [
        { productName: { [Op.like]: `%${search}%` } },
        { productVendor: { [Op.like]: `%${search}%` } },
        { productDescription: { [Op.like]: `%${search}%` } }
      ];
    }
    if (productLine) where.productLine = productLine;
    if (minPrice) where.buyPrice = { ...where.buyPrice, [Op.gte]: minPrice };
    if (maxPrice) where.buyPrice = { ...where.buyPrice, [Op.lte]: maxPrice };

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [{
        model: ProductLine,
        attributes: ['productLine', 'textDescription']
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['productName', 'ASC']]
    });

    res.json({
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/products/:code - Chi tiết sản phẩm
exports.getByCode = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.code, {
      include: [
        { model: ProductLine },
        {
          model: OrderDetail,
          include: [{ model: Order, attributes: ['orderNumber', 'orderDate', 'status'] }],
          limit: 20
        }
      ]
    });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/productlines - Danh sách dòng sản phẩm
exports.getProductLines = async (req, res) => {
  try {
    const lines = await ProductLine.findAll({
      attributes: ['productLine', 'textDescription'],
      order: [['productLine', 'ASC']]
    });
    res.json(lines);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
