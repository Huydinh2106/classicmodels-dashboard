const sequelize = require('../config/database');

// Keyword patterns for Vietnamese chatbot
const patterns = [
  {
    keywords: ['khách hàng', 'customer', 'mua nhiều nhất', 'top khách'],
    query: `SELECT c.customerName, c.country, SUM(od.quantityOrdered * od.priceEach) AS totalRevenue 
            FROM customers c JOIN orders o ON c.customerNumber = o.customerNumber 
            JOIN orderdetails od ON o.orderNumber = od.orderNumber 
            GROUP BY c.customerNumber, c.customerName, c.country ORDER BY totalRevenue DESC LIMIT 10`,
    description: 'Top 10 khách hàng mua nhiều nhất'
  },
  {
    keywords: ['sản phẩm bán chạy', 'top sản phẩm', 'bán nhiều nhất', 'popular product'],
    query: `SELECT p.productName, p.productLine, SUM(od.quantityOrdered) AS totalSold, 
            SUM(od.quantityOrdered * od.priceEach) AS totalRevenue 
            FROM products p JOIN orderdetails od ON p.productCode = od.productCode 
            GROUP BY p.productCode, p.productName, p.productLine ORDER BY totalSold DESC LIMIT 10`,
    description: 'Top 10 sản phẩm bán chạy nhất'
  },
  {
    keywords: ['doanh thu', 'revenue', 'tổng doanh thu'],
    query: `SELECT SUM(od.quantityOrdered * od.priceEach) AS totalRevenue, 
            COUNT(DISTINCT o.orderNumber) AS totalOrders 
            FROM orders o JOIN orderdetails od ON o.orderNumber = od.orderNumber`,
    description: 'Tổng doanh thu và số đơn hàng'
  },
  {
    keywords: ['đơn hàng', 'order', 'bao nhiêu đơn'],
    query: `SELECT status, COUNT(*) AS count FROM orders GROUP BY status ORDER BY count DESC`,
    description: 'Thống kê đơn hàng theo trạng thái'
  },
  {
    keywords: ['quốc gia', 'country', 'nước nào'],
    query: `SELECT c.country, COUNT(DISTINCT c.customerNumber) AS customers, 
            SUM(od.quantityOrdered * od.priceEach) AS revenue 
            FROM customers c JOIN orders o ON c.customerNumber = o.customerNumber 
            JOIN orderdetails od ON o.orderNumber = od.orderNumber 
            GROUP BY c.country ORDER BY revenue DESC LIMIT 10`,
    description: 'Top 10 quốc gia theo doanh thu'
  },
  {
    keywords: ['nhân viên', 'employee', 'sales rep'],
    query: `SELECT CONCAT(e.firstName, ' ', e.lastName) AS employeeName, e.jobTitle, 
            COUNT(DISTINCT c.customerNumber) AS customers 
            FROM employees e LEFT JOIN customers c ON e.employeeNumber = c.salesRepEmployeeNumber 
            GROUP BY e.employeeNumber, employeeName, e.jobTitle ORDER BY customers DESC LIMIT 10`,
    description: 'Top nhân viên bán hàng'
  },
  {
    keywords: ['dòng sản phẩm', 'product line', 'loại sản phẩm', 'danh mục'],
    query: `SELECT p.productLine, COUNT(*) AS productCount, 
            SUM(od.quantityOrdered * od.priceEach) AS totalRevenue 
            FROM products p JOIN orderdetails od ON p.productCode = od.productCode 
            GROUP BY p.productLine ORDER BY totalRevenue DESC`,
    description: 'Doanh thu theo dòng sản phẩm'
  },
  {
    keywords: ['thanh toán', 'payment', 'đã thanh toán'],
    query: `SELECT YEAR(paymentDate) AS year, COUNT(*) AS payments, SUM(amount) AS totalAmount 
            FROM payments GROUP BY YEAR(paymentDate) ORDER BY year`,
    description: 'Thống kê thanh toán theo năm'
  },
  {
    keywords: ['tồn kho', 'stock', 'inventory', 'kho'],
    query: `SELECT productName, productLine, quantityInStock, buyPrice 
            FROM products ORDER BY quantityInStock DESC LIMIT 10`,
    description: 'Top 10 sản phẩm tồn kho nhiều nhất'
  },
  {
    keywords: ['shipped', 'giao hàng', 'đã giao'],
    query: `SELECT COUNT(*) AS shipped FROM orders WHERE status = 'Shipped'`,
    description: 'Số đơn hàng đã giao'
  }
];

// Handle time-specific queries
function extractTimeQuery(message) {
  const monthMatch = message.match(/tháng\s*(\d{1,2})\s*(?:năm\s*)?(\d{4})?/i);
  const yearMatch = message.match(/năm\s*(\d{4})/i);
  const quarterMatch = message.match(/quý\s*(\d)\s*(?:năm\s*)?(\d{4})?/i);

  if (monthMatch) {
    const month = monthMatch[1].padStart(2, '0');
    const year = monthMatch[2] || '2004';
    return {
      query: `SELECT DATE_FORMAT(o.orderDate, '%Y-%m') AS period,
              SUM(od.quantityOrdered * od.priceEach) AS totalRevenue,
              COUNT(DISTINCT o.orderNumber) AS totalOrders
              FROM orders o JOIN orderdetails od ON o.orderNumber = od.orderNumber
              WHERE MONTH(o.orderDate) = ${month} AND YEAR(o.orderDate) = ${year}
              GROUP BY period`,
      description: `Doanh thu tháng ${month}/${year}`
    };
  }

  if (quarterMatch) {
    const quarter = quarterMatch[1];
    const year = quarterMatch[2] || '2004';
    return {
      query: `SELECT CONCAT(YEAR(o.orderDate), '-Q', QUARTER(o.orderDate)) AS period,
              SUM(od.quantityOrdered * od.priceEach) AS totalRevenue,
              COUNT(DISTINCT o.orderNumber) AS totalOrders
              FROM orders o JOIN orderdetails od ON o.orderNumber = od.orderNumber
              WHERE QUARTER(o.orderDate) = ${quarter} AND YEAR(o.orderDate) = ${year}
              GROUP BY period`,
      description: `Doanh thu quý ${quarter}/${year}`
    };
  }

  if (yearMatch) {
    const year = yearMatch[1];
    return {
      query: `SELECT YEAR(o.orderDate) AS period,
              SUM(od.quantityOrdered * od.priceEach) AS totalRevenue,
              COUNT(DISTINCT o.orderNumber) AS totalOrders
              FROM orders o JOIN orderdetails od ON o.orderNumber = od.orderNumber
              WHERE YEAR(o.orderDate) = ${year}
              GROUP BY period`,
      description: `Doanh thu năm ${year}`
    };
  }

  return null;
}

// POST /api/chatbot/query
exports.query = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });

    const lowerMessage = message.toLowerCase();

    // Check time-specific queries first
    const timeQuery = extractTimeQuery(lowerMessage);
    if (timeQuery) {
      const results = await sequelize.query(timeQuery.query, {
        type: sequelize.constructor.QueryTypes.SELECT
      });
      return res.json({
        answer: timeQuery.description,
        data: results,
        type: 'table'
      });
    }

    // Match against keyword patterns
    let bestMatch = null;
    let bestScore = 0;

    for (const pattern of patterns) {
      let score = 0;
      for (const keyword of pattern.keywords) {
        if (lowerMessage.includes(keyword)) {
          score += keyword.length; // longer keyword = more specific match
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = pattern;
      }
    }

    if (bestMatch && bestScore > 0) {
      const results = await sequelize.query(bestMatch.query, {
        type: sequelize.constructor.QueryTypes.SELECT
      });
      return res.json({
        answer: bestMatch.description,
        data: results,
        type: 'table'
      });
    }

    // Default response
    res.json({
      answer: 'Xin lỗi, tôi chưa hiểu câu hỏi. Bạn có thể hỏi về:\n• Khách hàng mua nhiều nhất\n• Sản phẩm bán chạy nhất\n• Doanh thu theo tháng/quý/năm\n• Thống kê đơn hàng\n• Doanh thu theo quốc gia\n• Thông tin nhân viên\n• Dòng sản phẩm\n• Tồn kho',
      data: null,
      type: 'text'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/chatbot/suggestions - Gợi ý câu hỏi
exports.getSuggestions = async (req, res) => {
  res.json([
    'Khách hàng nào mua nhiều nhất?',
    'Sản phẩm bán chạy nhất?',
    'Doanh thu tháng 3 năm 2004?',
    'Có bao nhiêu đơn hàng đã giao?',
    'Doanh thu theo quốc gia?',
    'Thống kê dòng sản phẩm?',
    'Top nhân viên bán hàng?',
    'Tồn kho sản phẩm?',
    'Doanh thu năm 2003?',
    'Thống kê thanh toán?'
  ]);
};
