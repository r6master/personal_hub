const Pool = require('pg').Pool;
const keys = require('../config/keys');
const pool = new Pool({
  user: keys.db_username,
  host: keys.db_host,
  database: keys.database,
  password: keys.db_password,
  port: keys.db_port
});

const getUsers = (req, res) => {
  pool.query('SELECT * FROM users', (err, data) => {
    if (err) {
      return res.status(400).send(err);
    };
    return res.status(200).send(data.rows);
  });
};

const getUserById = (req, res) => {
  const { id } = req.params;

  pool.query(`SELECT * FROM users WHERE id = $1`, [id], (err, data) => {
    if (err) {
      return res.status(400).send(err);
    }
    return res.status(200).send(data.rows);
  });
};

module.exports = {
  getUsers,
  getUserById
};