const { DataTypes } = require("sequelize");
const sequelize = require("../database");

const FaleConosco = sequelize.define("fale_conosco", {
  idFaleConosco: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  nome: {
    type: DataTypes.STRING(128),
    allowNull: false,
  },

  email: {
    type: DataTypes.STRING(254),
    allowNull: false,
    validate: {
      isEmail: true,
    },
  },

  telefone: {
    type: DataTypes.STRING(32),
    allowNull: false,
  },

  mensagem: {
    type: DataTypes.TEXT,
    allowNull: false,
  },

  dtRegistro: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
},
{
  tableName: 'fale_conosco',
  timestamps: false
});

module.exports = FaleConosco;
