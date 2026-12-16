const { DataTypes } = require("sequelize");
const sequelize = require("../database");

const Newsletter = sequelize.define("newsletter", {
  idNewsletter: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  email: {
    type: DataTypes.STRING(254),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },

  dtRegistro: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
});

module.exports = Newsletter;
