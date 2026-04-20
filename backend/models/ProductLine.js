const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProductLine = sequelize.define('productlines', {
  productLine: {
    type: DataTypes.STRING(50),
    primaryKey: true,
    field: 'productLine'
  },
  textDescription: {
    type: DataTypes.STRING(4000)
  },
  htmlDescription: {
    type: DataTypes.TEXT('medium')
  },
  image: {
    type: DataTypes.BLOB('medium')
  }
});

module.exports = ProductLine;
