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
  get_resource_data: () => pool.query('SELECT SC.name, SC.creator_id, RS.id AS resource_id, RS.type_name AS resource_type, RS.name AS resource_name FROM scenario AS SC INNER JOIN scenario_resource AS SR ON SC.id = SR.scenario_id INNER JOIN resource AS RS ON SR.resource_id = RS.id'),
  get_scenario_data: () => pool.query('SELECT * FROM scenario'),
  get_scenario_per_company: () => pool.query('SELECT SC.id, SC.name, CM.name FROM scenario AS SC LEFT OUTER JOIN scenario_company AS MAP_SC ON SC.id = MAP_SC.scenario_id LEFT OUTER JOIN company AS CM ON CM.id = MAP_SC.company_id WHERE CM.id = (company_id || null)'),
  save_scenario_data: (id, type_name, class_name, name, creator_id) => pool.query('INSERT INTO scenario (id, type_name, class_name, name, creator_id) VALUES ($1, $2, $3, $4, $5) RETURNING *', [id, type_name, class_name, name, creator_id]),
  save_resource_data: (id, type_name, class_name, name) => pool.query('INSERT INTO resource (id, type_name, class_name, name) VALUES ($1, $2, $3, $4) RETURNING *', [id, type_name, class_name, name]),
  save_scenario_resource: (scenario_id, resource_id) => pool.query('INSERT INTO scenario_resource (scenario_id, resource_id) VALUES ($1, $2) RETURNING *', [scenario_id, resource_id])
};

module.exports = query;