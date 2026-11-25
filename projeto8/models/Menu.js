const { DataTypes } = require("sequelize");
const sequelize = require("../database");

const Menu = sequelize.define(
  "menus",
  {
    idMenu: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    label: {
      type: DataTypes.STRING(16),
      allowNull: false,
    },

    url: {
      type: DataTypes.STRING(256),
      allowNull: false
    },

    posicao: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  },
  {
    tableName: "menus",
    timestamps: false,
  },
);

module.exports = Menu;
