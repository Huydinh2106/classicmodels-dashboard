const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('orders', {
  orderNumber: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    field: 'orderNumber'
  },
  orderDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  requiredDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  shippedDate: {
    type: DataTypes.DATEONLY
  },
  status: {
    type: DataTypes.STRING(15),
    allowNull: false
  },
  comments: {
    type: DataTypes.TEXT
  },
  customerNumber: {
    type: DataTypes.INTEGER,
    allowNull: false
  }
});

module.exports = Order;
