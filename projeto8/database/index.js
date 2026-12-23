const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: process.env.DB_DIALECT,
    timezone: "-03:00",
    logging: false, // desativa logs SQL no console
    define: {
      timestamps: false, // se sua tabela não usa createdAt/updatedAt
      freezeTableName: true // não pluraliza nomes
    }
  }
);

module.exports = sequelize;