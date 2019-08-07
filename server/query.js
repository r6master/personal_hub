const Pool = require('pg').Pool;
const keys = require('../config/keys');
const pool = new Pool({
  user: keys.db_username,
  host: keys.db_host,
  database: keys.database,
  password: keys.db_password,
  port: keys.db_port
});

const query = {
  get_users: () => pool.query('SELECT * FROM users'),
  get_user_by_value: (key, value) => pool.query(`SELECT * FROM users WHERE ${key} = $1`, [value]),
  create_users_table: () => pool.query(`CREATE TABLE IF NOT EXISTS users (id serial PRIMARY KEY, email VARCHAR (255) NOT NULL, password VARCHAR (255) NOT NULL, first_name VARCHAR (255) NOT NULL, last_name VARCHAR (255) NOT NULL, role VARCHAR (255) DEFAULT 'user')`),
  create_user: (email, password, first_name, last_name) => pool.query('INSERT INTO users (email, password, first_name, last_name) VALUES ($1, $2, $3, $4) RETURNING *', [email, password, first_name, last_name]),
  get_guide_data: () => pool.query('SELECT GD.name, GD.creator_id, RS.id AS resource_id, RS.type_name AS resource_type, RS.name AS resource_name FROM guide AS GD INNER JOIN guide_resource AS GR ON GD.id = GR.guide_id INNER JOIN resource AS RS ON GR.resource_id = RS.id')
};

module.exports = query;