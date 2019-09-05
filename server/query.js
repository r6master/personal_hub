const Pool = require('pg').Pool;
const keys = require('../config/keys');
const user_pool = new Pool({
  user: keys.user.db_username,
  host: keys.user.db_host,
  database: keys.user.database,
  password: keys.user.db_password,
  port: keys.user.db_port
});
const content_pool = new Pool({
  user: keys.content.db_username,
  host: keys.content.db_host,
  database: keys.content.database,
  password: keys.content.db_password,
  port: keys.content.db_port
});

const query = {
  get_all_users: () => user_pool.query('SELECT * FROM users'),
  get_user_by_value: (key, value) => user_pool.query(`SELECT * FROM users WHERE ${key} = $1`, [value]),
  get_user_by_role_company: () => user_pool.query('SELECT UA.id, US.id as user_id, US.email, US.first_name, US.last_name, UA.company_id, UA.role FROM users AS US INNER JOIN user_auth AS UA ON US.id = UA.user_id'),
  get_user_by_role_company_by_value: (key, value) => user_pool.query(`SELECT UA.id, US.id as user_id, US.email, US.first_name, US.last_name, UA.company_id, UA.role FROM users AS US INNER JOIN user_auth AS UA ON US.id = UA.user_id WHERE US.${key} = $1`, [value]),
  create_users_table: () => user_pool.query(`CREATE TABLE IF NOT EXISTS users (id serial PRIMARY KEY, email VARCHAR (255) NOT NULL, password VARCHAR (255) NOT NULL, first_name VARCHAR (255) NOT NULL, last_name VARCHAR (255) NOT NULL, role VARCHAR (255) DEFAULT 'user')`),
  create_device_sequence: () => user_pool.query('CREATE SEQUENCE IF NOT EXISTS device_seq'),
  create_device_table: () => user_pool.query(`CREATE TABLE IF NOT EXISTS device (id integer PRIMARY KEY NOT NULL DEFAULT nextval('device_seq'), user_id INT REFERENCES users(id), mac_address VARCHAR(32) NOT NULL, type VARCHAR(32) NULL, description VARCHAR(256) NULL)`),
  create_role_table: () => user_pool.query('CREATE TABLE IF NOT EXISTS role (name VARCHAR(32) PRIMARY KEY NOT NULL, read BOOLEAN NULL, write BOOLEAN NULL, modify BOOLEAN NULL, delete BOOLEAN NULL, description VARCHAR(256) NULL)'),
  create_user_auth_sequence: () => user_pool.query('CREATE SEQUENCE IF NOT EXISTS user_auth_seq'),
  create_user_auth_table: () => user_pool.query(`CREATE TABLE IF NOT EXISTS user_auth (id integer PRIMARY KEY NOT NULL DEFAULT nextval('user_auth_seq'), user_id INT REFERENCES users(id), company_id int NULL, role VARCHAR(32) REFERENCES role(name))`),
  create_user: (email, password, first_name, last_name) => user_pool.query('INSERT INTO users (email, password, first_name, last_name) VALUES ($1, $2, $3, $4) RETURNING *', [email, password, first_name, last_name]),
  create_user_auth: (user_id, company_id, role) => user_pool.query(`INSERT INTO user_auth (user_id, company_id, role) VALUES ($1, $2, $3)`, [user_id, company_id, role]),
  get_company_list: () => content_pool.query('SELECT * FROM company'),
  get_company_by_id: id => content_pool.query('SELECT * FROM company WHERE id = $1', [id]),
  get_scenario_data: () => content_pool.query('SELECT SC.name AS scenario_name, SC.user_name AS user_name, RS.id AS resource_id, RS.type_name AS resource_type, RS.name AS resource_name FROM scenario AS SC INNER JOIN scenario_resource AS SR ON SC.id = SR.scenario_id INNER JOIN resource AS RS ON SR.resource_id = RS.id ORDER BY SC.id, RS.id'),
  get_scenario_list: () => content_pool.query('SELECT * FROM scenario'),
  get_scenario_list_by_id: id => content_pool.query('SELECT * FROM scenario WHERE id = $1', [id]),
  get_available_scenario_per_company: () => content_pool.query('SELECT SC.id AS scenario_id, SC.name AS scenario_name, CM.name AS company_name FROM scenario AS SC LEFT OUTER JOIN scenario_company AS MAP_SC ON SC.id = MAP_SC.scenario_id LEFT OUTER JOIN company AS CM ON CM.id = MAP_SC.company_id WHERE CM.id = (company_id || null)'),
  get_resource_list: () => content_pool.query('SELECT * FROM resource'),
  save_scenario_data: (id, type_name, class_name, name, user_name, company, time_created, description, resource_id) => content_pool.query('INSERT INTO scenario (id, type_name, class_name, name, user_name, company, time_created, description, resource_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *', [id, type_name, class_name, name, user_name, company, time_created, description, resource_id]),
  save_resource_data: (id, type_name, class_name, name, scenario_id, time_created, description, file_size, company, type_id, user_name) => content_pool.query('INSERT INTO resource (id, type_name, class_name, name, scenario_id, time_created, description, file_size, company, type_id, user_name) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *', [id, type_name, class_name, name, scenario_id, time_created, description, file_size, company, type_id, user_name]),
  save_company_data: (id, name, description, domain) => content_pool.query('INSERT INTO company (id, name, description, domain) VALUES ($1, $2, $3, $4) RETURNING *', [id, name, description, domain]),
  save_scenario_resource_data: (scenario_id, resource_id) => content_pool.query('INSERT INTO scenario_resource (scenario_id, resource_id) VALUES ($1, $2) RETURNING *', [scenario_id, resource_id]),
  save_scenario_company_data: (scenario_id, company_id) => content_pool.query('INSERT INTO scenario_company (scenario_id, company_id) VALUES ($1, $2) RETURNING *', [scenario_id, company_id]),
  delete_scenario_data: id => content_pool.query('DELETE FROM scenario WHERE id = $1', [id]),
  delete_resource_data: id => content_pool.query(`DELETE FROM resource WHERE id = $1`, [id]),
  delete_scenario_resource_data: id => content_pool.query('DELETE FROM scenario_resource WHERE scenario_id = $1', [id]),
  delete_company_data: id => content_pool.query('DELETE FROM company WHERE id = $1', [id]),
  update_user_company_id: (company_id, user_id, id) => user_pool.query('UPDATE user_auth SET company_id = $1 WHERE user_id = $2 AND id = $3 ', [company_id, user_id, id]),
  update_user_role: (role, user_id, company_id, id) => user_pool.query('UPDATE user_auth SET role = $1 WHERE user_id = $2 AND company_id = $3 AND id = $4', [role, user_id, company_id, id])
};

module.exports = query;