const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Customer = sequelize.define('customers', {
  customerNumber: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    field: 'customerNumber'
  },
  customerName: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  contactLastName: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  contactFirstName: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  addressLine1: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  addressLine2: {
    type: DataTypes.STRING(50)
  },
  city: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  state: {
    type: DataTypes.STRING(50)
  },
  postalCode: {
    type: DataTypes.STRING(15)
  },
  country: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  salesRepEmployeeNumber: {
    type: DataTypes.INTEGER
  },
  creditLimit: {
    type: DataTypes.DECIMAL(10, 2)
  }
});

module.exports = Customer;
