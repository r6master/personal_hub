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
  get_user_by_value: (key, value) => pool.query(`SELECT * FROM users WHERE ${key} = $1`, [value]),
  create_user: (email, password, first_name, last_name) => pool.query('INSERT INTO users (email, password, first_name, last_name) VALUES ($1, $2, $3, $4) RETURNING *', [email, password, first_name, last_name]),
  get_company_by_value: (key, value) => pool.query(`SELECT * FROM company WHERE ${key} = $1`, [value]),
  get_company_list: () => pool.query('SELECT * FROM company'),
  get_all_scenario_list: () => pool.query('SELECT name as scenario_name, id, description, creator_id, company_id, privacy_level, time_created FROM scenario'),
  get_accessible_scenario_per_user: user_id => pool.query(`
    SELECT SC.id scenario_id, SC.type scenario_type, SC.name AS scenario_name, SC.company_id AS company_id, SC.privacy_level AS privacy_level, SC.creator_id AS creator_id, SC.time_created AS time_created, SC.description AS description
      FROM scenario AS SC
      LEFT OUTER JOIN scenario_auth AS SA
        ON SC.id = SA.scenario_id
      LEFT OUTER JOIN custom_scenario_auth AS CA
        ON SC.id = CA.scenario_id
      WHERE
        SC.privacy_level = 'PUBLIC'
        OR
        (
          (SC.privacy_level = 'COMPANY' OR SC.privacy_level = 'GROUP') 
          AND SC.company_id IN (SELECT company_id FROM users WHERE id = $1)
        )
        OR
        (
          (SC.privacy_level = 'GROUP' 
            AND SC.company_id IN (SELECT company_id FROM users WHERE id = $1) 
            AND SA.l1_id IN (SELECT group_l1 FROM user_group_role WHERE user_id = $1) 
            AND SA.l2_id IN (SELECT group_l2 FROM user_group_role WHERE user_id = $1) 
            AND SA.l3_id IN (SELECT group_l3 FROM user_group_role WHERE user_id = $1))
        )
        OR
        (
          CA.user_id = $1
        )
      ORDER BY SC.id
  `, [user_id]),
  get_all_resource_list: () => pool.query('SELECT * FROM resource'),
  save_scenario_data: (id, type, class_name, name, description, creator_id, company_id, time_created, privacy_level) => pool.query('INSERT INTO scenario (id, type, class, name, description, creator_id, company_id, time_created, privacy_level) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT (id) DO UPDATE SET id = $1. type = $2. class_name = $3, name = $4, description = $5, creator_id = $6, company_id = $7, time_created = $8, privacy_level = $9', [id, type, class_name, name, description, creator_id, company_id, time_created, privacy_level]),
  save_company_group: (company_id, level, name) => pool.query('INSERT INTO company_group (company_id, level, name) VALUES ($1, $2, $3)', [company_id, level, name]),
  get_all_users: () => pool.query('SELECT * FROM users'),
  get_company_group: company_id => pool.query('SELECT * FROM company_group WHERE company_id = $1', [company_id]),
  get_group_level_1: company_id => pool.query('SELECT * FROM group_l1 WHERE company_id = $1', [company_id]),
  get_group_level_2: l1_id => pool.query('SELECT * FROM group_l2 WHERE l1_id = $1', [l1_id]),
  get_group_level_3: l2_id => pool.query('SELECT * FROM group_l3 WHERE l2_id = $1', [l2_id]),
  get_group_level_4: l3_id => pool.query('SELECT * FROM group_l4 WHERE l3_id = $1', [l3_id]),
  update_group_level: (name, id, level) => pool.query(`UPDATE group_l${level} SET name = $1 WHERE id = $2`, [name, id]),
  get_company_group_level_detail: company_id => pool.query(`
  SELECT COM.id AS company_id, COM.name AS company_name, G1.name AS group_l1, G2.name AS group_l2, G3.name AS group_l3, G4.name AS group_l4
    FROM company AS COM
    LEFT OUTER JOIN group_l1 AS G1
    ON COM.id = G1.company_id
    LEFT OUTER JOIN group_l2 AS G2
    ON G1.id = G2.l1_id
    LEFT OUTER JOIN group_l3 AS G3
    ON G2.id = G3.l2_id
    LEFT OUTER JOIN group_l4 AS G4
    ON G3.id = G4.l3_id
    WHERE company_id = $1
    ORDER BY COM.id, G1.id, G2.id, G3.id, G4.id
  `, [company_id])
};

// const query = {
//   get_all_users: () => user_pool.query('SELECT * FROM users'),
//   get_user_by_value: (key, value) => user_pool.query(`SELECT * FROM users WHERE ${key} = $1`, [value]),
//   get_user_without_company_by_value: (key, value) => user_pool.query(`SELECT * FROM users WHERE ${key} = $1 AND company_id IS NULL`, [value]),
//   create_user: (email, password, first_name, last_name, role, company_id) => user_pool.query('INSERT INTO users (email, password, first_name, last_name, role, company_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *', [email, password, first_name, last_name, role, company_id]),
//   get_company_list: () => content_pool.query('SELECT * FROM company'),
//   get_company_by_value: (key, value) => content_pool.query(`SELECT * FROM company WHERE ${key} = $1`, [value]),
//   get_all_scenario_list: () => content_pool.query('SELECT * FROM scenario'),
//   get_all_resource_list: () => content_pool.query('SELECT * FROM resource'),
//   get_accessible_scenario_per_user: (company_id, user_id) => content_pool.query('SELECT SC.id, SC.company_id, SC.name, SC.time_created, SC.description, SC.creator_id FROM scenario AS SC LEFT OUTER JOIN scenario_access AS SA ON SC.id = SA.scenario_id WHERE SC.is_public = TRUE OR (SC.company_id = $1 OR SA.user_id = $2)', [company_id, user_id]),
//   get_scenarios_main_parts: id => content_pool.query('SELECT PS.scenario_id AS scenario_id, PT.id AS part_id, PT.name AS part_name, PT.description AS description FROM part AS PT INNER JOIN part_scenario AS PS ON PT.id = PS.part_id WHERE PS.scenario_id = $1', [id]),
//   save_scenario_data: (id, type_name, class_name, name, creator_id, time_created, description, is_public, company_id) => content_pool.query('INSERT INTO scenario (id, type_name, class_name, name, creator_id, time_created, description, is_public, company_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) ON CONFLICT (id) DO UPDATE SET id = $1, type_name = $2, class_name = $3, name = $4, creator_id = $5, time_created = $6, description = $7, is_public = $8, company_id = $9', [id, type_name, class_name, name, creator_id, time_created, description, is_public, company_id]),
//   save_resource_data: (id, type_id, type_name, class_name, name) => content_pool.query('INSERT INTO resource (id, type_id, type_name, class_name, name) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO UPDATE SET id = $1, type_id = $2, type_name = $3, class_name = $4, name = $5', [id, type_id, type_name, class_name, name]),
//   save_company_data: (id, name, description, domain) => content_pool.query('INSERT INTO company (id, name, description, domain) VALUES ($1, $2, $3, $4) RETURNING *', [id, name, description, domain]),
//   save_scenario_resource_data: (scenario_id, resource_id) => content_pool.query('INSERT INTO scenario_resource (scenario_id, resource_id) VALUES ($1, $2) RETURNING *', [scenario_id, resource_id]),
//   update_scenario_company_id: (company_id, id) => content_pool.query('UPDATE scenario SET company_id = $1 WHERE id = $2', [company_id, id]),
//   update_user_company_id: (company_id, id) => user_pool.query('UPDATE users SET company_id = $1 WHERE id = $2', [company_id, id]),
//   update_user_role: (role, id) => user_pool.query('UPDATE users SET role = $1 WHERE id = $2', [role, id]),
//   update_user_invitation: (id, data) => user_pool.query('UPDATE users SET invitation = array_append(invitation, $2) WHERE id = $1', [id, data]),
//   delete_scenario_data: id => content_pool.query('DELETE FROM scenario WHERE id = $1', [id]),
//   delete_resource_data: id => content_pool.query(`DELETE FROM resource WHERE id = $1`, [id]),
//   delete_scenario_resource_data: id => content_pool.query('DELETE FROM scenario_resource WHERE scenario_id = $1', [id]),
//   delete_company_data: id => content_pool.query('DELETE FROM company WHERE id = $1', [id]),
//   delete_user_invitation: (id, data) => user_pool.query('UPDATE users SET invitation = array_remove(invitation, $2) WHERE id = $1', [id, data])
// };

module.exports = query;