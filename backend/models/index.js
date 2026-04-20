const sequelize = require('../config/database');
const Customer = require('./Customer');
const Employee = require('./Employee');
const Office = require('./Office');
const Order = require('./Order');
const OrderDetail = require('./OrderDetail');
const Payment = require('./Payment');
const Product = require('./Product');
const ProductLine = require('./ProductLine');

// === Associations ===

// Office <-> Employee
Office.hasMany(Employee, { foreignKey: 'officeCode' });
Employee.belongsTo(Office, { foreignKey: 'officeCode' });

// Employee self-referencing (manager)
Employee.hasMany(Employee, { as: 'subordinates', foreignKey: 'reportsTo' });
Employee.belongsTo(Employee, { as: 'manager', foreignKey: 'reportsTo' });

// Employee <-> Customer (sales rep)
Employee.hasMany(Customer, { foreignKey: 'salesRepEmployeeNumber' });
Customer.belongsTo(Employee, { as: 'salesRep', foreignKey: 'salesRepEmployeeNumber' });

// Customer <-> Order
Customer.hasMany(Order, { foreignKey: 'customerNumber' });
Order.belongsTo(Customer, { foreignKey: 'customerNumber' });

// Customer <-> Payment
Customer.hasMany(Payment, { foreignKey: 'customerNumber' });
Payment.belongsTo(Customer, { foreignKey: 'customerNumber' });

// Order <-> OrderDetail
Order.hasMany(OrderDetail, { foreignKey: 'orderNumber' });
OrderDetail.belongsTo(Order, { foreignKey: 'orderNumber' });

// Product <-> OrderDetail
Product.hasMany(OrderDetail, { foreignKey: 'productCode' });
OrderDetail.belongsTo(Product, { foreignKey: 'productCode' });

// ProductLine <-> Product
ProductLine.hasMany(Product, { foreignKey: 'productLine' });
Product.belongsTo(ProductLine, { foreignKey: 'productLine' });

module.exports = {
  sequelize,
  Customer,
  Employee,
  Office,
  Order,
  OrderDetail,
  Payment,
  Product,
  ProductLine
};
