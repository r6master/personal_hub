const db = require('../db_setting');
const sequelize = db.sequelize;
const Sequelize = db.Sequelize;

const User = sequelize.define('user', {
  email: {
    type: Sequelize.STRING,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  first_name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  last_name: {
    type: Sequelize.STRING,
    allowNull: false
  },
  password: {
    type: Sequelize.STRING,
    allowNull: false,
    validate: {
      min: 6
    }
  },
  role: {
    type: Sequelize.STRING,
    defaultValue: 'author'
  }
}, {
    timestamps: false
  });

module.exports = User;