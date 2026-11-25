const { DataTypes } = require("sequelize");
const sequelize = require("../database");

const CallToAction = sequelize.define(
  "call_to_action",
  {
    idCall: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    titulo: {
      type: DataTypes.STRING(256),
      allowNull: false,
    },

    btnTexto: {
      type: DataTypes.STRING(128),
      allowNull: false,
    },
    
    btnUrl: {
      type: DataTypes.STRING(128),
      allowNull: false,
    },

    btnTarget: {
      type: DataTypes.STRING(128),
      allowNull: false,
    },
  },
  {
    tableName: "call_to_action",
    timestamps: false,
  },
);

module.exports = CallToAction;
