const { Op, fn, col, literal } = require('sequelize');
const sequelize = require('../config/database');
const { Customer, Order, OrderDetail, Product, ProductLine, Payment, Employee } = require('../models');

// GET /api/statistics/overview - Tổng quan
exports.getOverview = async (req, res) => {
  try {
    const [totalCustomers, totalOrders, totalProducts, revenueResult] = await Promise.all([
      Customer.count(),
      Order.count(),
      Product.count(),
      sequelize.query('SELECT SUM(quantityOrdered * priceEach) AS total FROM orderdetails', { type: sequelize.constructor.QueryTypes.SELECT })
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    const recentOrders = await Order.findAll({
      include: [{ model: Customer, attributes: ['customerName'] }],
      order: [['orderDate', 'DESC']],
      limit: 5
    });

    res.json({
      totalCustomers,
      totalOrders,
      totalProducts,
      totalRevenue: totalRevenue || 0,
      recentOrders
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/statistics/revenue-by-customer - Doanh thu theo khách hàng
exports.getRevenueByCustomer = async (req, res) => {
  try {
    const { limit = 20 } = req.query;
    const results = await sequelize.query(`
      SELECT 
        c.customerNumber,
        c.customerName,
        c.country,
        SUM(od.quantityOrdered * od.priceEach) AS totalRevenue,
        COUNT(DISTINCT o.orderNumber) AS totalOrders
      FROM customers c
      JOIN orders o ON c.customerNumber = o.customerNumber
      JOIN orderdetails od ON o.orderNumber = od.orderNumber
      GROUP BY c.customerNumber, c.customerName, c.country
      ORDER BY totalRevenue DESC
      LIMIT :limit
    `, {
      replacements: { limit: parseInt(limit) },
      type: sequelize.constructor.QueryTypes.SELECT
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/statistics/revenue-by-time - Doanh thu theo thời gian
exports.getRevenueByTime = async (req, res) => {
  try {
    const { groupBy = 'month' } = req.query; // month, quarter, year
    let dateFormat, groupExpr;

    switch (groupBy) {
      case 'year':
        dateFormat = "YEAR(o.orderDate)";
        groupExpr = "YEAR(o.orderDate)";
        break;
      case 'quarter':
        dateFormat = "CONCAT(YEAR(o.orderDate), '-Q', QUARTER(o.orderDate))";
        groupExpr = "YEAR(o.orderDate), QUARTER(o.orderDate)";
        break;
      default: // month
        dateFormat = "DATE_FORMAT(o.orderDate, '%Y-%m')";
        groupExpr = "DATE_FORMAT(o.orderDate, '%Y-%m')";
    }

    const results = await sequelize.query(`
      SELECT 
        ${dateFormat} AS period,
        SUM(od.quantityOrdered * od.priceEach) AS totalRevenue,
        COUNT(DISTINCT o.orderNumber) AS totalOrders,
        SUM(od.quantityOrdered) AS totalQuantity
      FROM orders o
      JOIN orderdetails od ON o.orderNumber = od.orderNumber
      GROUP BY ${groupExpr}
      ORDER BY MIN(o.orderDate) ASC
    `, {
      type: sequelize.constructor.QueryTypes.SELECT
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/statistics/revenue-by-product - Doanh thu theo mặt hàng
exports.getRevenueByProduct = async (req, res) => {
  try {
    const { groupBy = 'productLine', limit = 20 } = req.query;

    let query;
    if (groupBy === 'product') {
      query = `
        SELECT 
          p.productCode,
          p.productName,
          p.productLine,
          SUM(od.quantityOrdered * od.priceEach) AS totalRevenue,
          SUM(od.quantityOrdered) AS totalQuantity
        FROM products p
        JOIN orderdetails od ON p.productCode = od.productCode
        GROUP BY p.productCode, p.productName, p.productLine
        ORDER BY totalRevenue DESC
        LIMIT :limit
      `;
    } else {
      query = `
        SELECT 
          p.productLine,
          SUM(od.quantityOrdered * od.priceEach) AS totalRevenue,
          SUM(od.quantityOrdered) AS totalQuantity,
          COUNT(DISTINCT p.productCode) AS productCount
        FROM products p
        JOIN orderdetails od ON p.productCode = od.productCode
        GROUP BY p.productLine
        ORDER BY totalRevenue DESC
      `;
    }

    const results = await sequelize.query(query, {
      replacements: { limit: parseInt(limit) },
      type: sequelize.constructor.QueryTypes.SELECT
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/statistics/pivot - Dữ liệu Pivot
exports.getPivotData = async (req, res) => {
  try {
    const { rows = 'customer', cols = 'time', values = 'revenue' } = req.query;

    const results = await sequelize.query(`
      SELECT 
        c.customerName,
        c.country,
        p.productName,
        p.productLine,
        DATE_FORMAT(o.orderDate, '%Y-%m') AS orderMonth,
        CONCAT(YEAR(o.orderDate), '-Q', QUARTER(o.orderDate)) AS orderQuarter,
        YEAR(o.orderDate) AS orderYear,
        o.status AS orderStatus,
        SUM(od.quantityOrdered * od.priceEach) AS revenue,
        SUM(od.quantityOrdered) AS quantity
      FROM customers c
      JOIN orders o ON c.customerNumber = o.customerNumber
      JOIN orderdetails od ON o.orderNumber = od.orderNumber
      JOIN products p ON od.productCode = p.productCode
      GROUP BY 
        c.customerName, c.country,
        p.productName, p.productLine,
        orderMonth, orderQuarter, orderYear,
        o.status
      ORDER BY revenue DESC
    `, {
      type: sequelize.constructor.QueryTypes.SELECT
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/statistics/top-customers - Top khách hàng
exports.getTopCustomers = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const results = await sequelize.query(`
      SELECT 
        c.customerNumber,
        c.customerName,
        c.country,
        c.creditLimit,
        SUM(od.quantityOrdered * od.priceEach) AS totalRevenue,
        COUNT(DISTINCT o.orderNumber) AS orderCount,
        SUM(od.quantityOrdered) AS totalItems
      FROM customers c
      JOIN orders o ON c.customerNumber = o.customerNumber
      JOIN orderdetails od ON o.orderNumber = od.orderNumber
      GROUP BY c.customerNumber, c.customerName, c.country, c.creditLimit
      ORDER BY totalRevenue DESC
      LIMIT :limit
    `, {
      replacements: { limit: parseInt(limit) },
      type: sequelize.constructor.QueryTypes.SELECT
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/statistics/top-products - Top sản phẩm
exports.getTopProducts = async (req, res) => {
  try {
    const { limit = 10, sortBy = 'revenue' } = req.query;
    const orderClause = sortBy === 'quantity' ? 'totalQuantity' : 'totalRevenue';

    const results = await sequelize.query(`
      SELECT 
        p.productCode,
        p.productName,
        p.productLine,
        p.buyPrice,
        p.MSRP,
        SUM(od.quantityOrdered * od.priceEach) AS totalRevenue,
        SUM(od.quantityOrdered) AS totalQuantity,
        COUNT(DISTINCT od.orderNumber) AS orderCount
      FROM products p
      JOIN orderdetails od ON p.productCode = od.productCode
      GROUP BY p.productCode, p.productName, p.productLine, p.buyPrice, p.MSRP
      ORDER BY ${orderClause} DESC
      LIMIT :limit
    `, {
      replacements: { limit: parseInt(limit) },
      type: sequelize.constructor.QueryTypes.SELECT
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/statistics/order-status - Thống kê trạng thái
exports.getOrderStatus = async (req, res) => {
  try {
    const results = await sequelize.query(`
      SELECT 
        status,
        COUNT(*) AS count,
        SUM(total) AS totalRevenue
      FROM (
        SELECT o.status, SUM(od.quantityOrdered * od.priceEach) AS total
        FROM orders o
        JOIN orderdetails od ON o.orderNumber = od.orderNumber
        GROUP BY o.orderNumber, o.status
      ) sub
      GROUP BY status
      ORDER BY count DESC
    `, {
      type: sequelize.constructor.QueryTypes.SELECT
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/statistics/revenue-by-country - Doanh thu theo quốc gia
exports.getRevenueByCountry = async (req, res) => {
  try {
    const results = await sequelize.query(`
      SELECT 
        c.country,
        SUM(od.quantityOrdered * od.priceEach) AS totalRevenue,
        COUNT(DISTINCT c.customerNumber) AS customerCount,
        COUNT(DISTINCT o.orderNumber) AS orderCount
      FROM customers c
      JOIN orders o ON c.customerNumber = o.customerNumber
      JOIN orderdetails od ON o.orderNumber = od.orderNumber
      GROUP BY c.country
      ORDER BY totalRevenue DESC
    `, {
      type: sequelize.constructor.QueryTypes.SELECT
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
