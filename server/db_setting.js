const Sequelize = require('sequelize');
const keys = require('../config/keys');
const { database, db_username, db_password } = keys;

// connect to postgresql database
const sequelize = new Sequelize(database, db_username, db_password, {
  host: 'localhost',
  dialect: 'postgres',
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;