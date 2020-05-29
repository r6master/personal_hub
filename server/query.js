const { Pool } = require('pg');
const keys = require('../config/keys');
const pool = new Pool({
  host: keys.db_host,
  port: keys.db_port,
  user: keys.db_username,
  password: keys.db_password,
  database: keys.database
});

const query = {
  get_user_by_value: (key, value) => pool.query(`SELECT * FROM users WHERE ${key} = $1`, [value]),
  create_user: (email, password, first_name, last_name, profile_pic) => pool.query('INSERT INTO users (email, password, first_name, last_name, profile_pic) VALUES ($1, $2, $3, $4, $5) RETURNING *', [email, password, first_name, last_name, profile_pic]),
  update_profile_pic: (id, profile_pic) => pool.query('UPDATE users SET profile_pic = $2 WHERE id = $1', [id, profile_pic]),
  delete_profile_pic: id => pool.query('UPDATE users SET profile_pic = NULL WHERE id = $1', [id]),
  remove_user_from_company: id => pool.query('UPDATE users SET company_id = NULL WHERE id = $1', [id]),
  update_user_company_id: (company_id, id) => pool.query('UPDATE users SET company_id = $1 WHERE id = $2', [company_id, id]),
  create_user_role: (user_id, company_id, role_id) => pool.query('INSERT INTO user_group_role (user_id, company_id, role_id) VALUES ($1, $2, $3)', [user_id, company_id, role_id]),
  update_user_role: (user_id, role_id) => pool.query('UPDATE user_group_role SET role_id = $2 WHERE user_id = $1', [user_id, role_id]),
  update_user_group_role: (user_id, role_id, group_l1, group_l2, group_l3, group_l4) => pool.query('UPDATE user_group_role SET role_id = $2, group_l1 = $3, group_l2 = $4, group_l3 = $5, group_l4 = $6 WHERE user_id = $1', [user_id, role_id, group_l1, group_l2, group_l3, group_l4]),
  create_user_group_role: (company_id, user_id, role_id, group_l1, group_l2, group_l3, group_l4) => pool.query('INSERT INTO user_group_role (company_id, user_id, role_id, group_l1, group_l2,group_l3, group_l4) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *', [company_id, user_id, role_id, group_l1, group_l2, group_l3, group_l4]),
  remove_user_from_user_group_role: user_id => pool.query('DELETE FROM user_group_role WHERE user_id = $1', [user_id]),
  get_company_by_value: (key, value) => pool.query(`SELECT * FROM company WHERE ${key} = $1`, [value]),
  get_company_list: () => pool.query('SELECT * FROM company ORDER BY id'),
  get_custom_scenario_auth: id => pool.query('SELECT scenario_id, user_id, role, email, first_name, last_name, profile_pic FROM custom_scenario_auth AS CS LEFT OUTER JOIN users AS USR ON USR.id = CS.user_id WHERE scenario_id = $1', [id]),
  create_custom_scenario_auth: (scenario_id, user_id, role) => pool.query('INSERT INTO custom_scenario_auth (scenario_id, user_id, role) VALUES ($1, $2, $3)', [scenario_id, user_id, role]),
  delete_custom_scenario_auth: (scenario_id, user_id) => pool.query('DELETE FROM custom_scenario_auth WHERE scenario_id = $1 AND user_id = $2', [scenario_id, user_id]),
  modify_custom_scenario_auth_role: (scenario_id, user_id, role) => pool.query('UPDATE custom_scenario_auth SET role = $3 WHERE scenario_id = $1 AND user_id = $2', [scenario_id, user_id, role]),
  get_scenario_auth: id => pool.query('SELECT * FROM scenario_auth WHERE scenario_id = $1', [id]),
  create_scenario_auth: (scenario_id, company_id, l1_id, l2_id, l3_id, l4_id) => pool.query('INSERT INTO scenario_auth (scenario_id, company_id, l1_id, l2_id, l3_id, l4_id) VALUES ($1, $2, $3, $4, $5, $6)', [scenario_id, company_id, l1_id, l2_id, l3_id, l4_id]),
  delete_scenario_auth: (scenario_id, company_id) => pool.query('DELETE FROM scenario_auth WHERE scenario_id = $1 AND company_id = $2', [scenario_id, company_id]),
  delete_scenario_auth_group: (scenario_id, company_id, l1_id, l2_id, l3_id, l4_id) => pool.query(`
    DELETE FROM scenario_auth
    WHERE scenario_id = $1
    AND company_id = $2
    AND (l1_id = $3 OR l1_id IS NULL)
    AND (l2_id = $4 OR l2_id IS NULL)
    AND (l3_id = $5 OR l3_id IS NULL)
    AND (l4_id = $6 OR l4_id IS NULL)
  `, [scenario_id, company_id, l1_id, l2_id, l3_id, l4_id]),
  get_all_scenario_list: () => pool.query(`
    SELECT DISTINCT ON (SC.id) SC.id, SC.name, SC.scenario_type, SC.type type_name, SC.creator_id, USR.first_name creator_name, SC.company_id, company.name AS company_name, SC.time_created, SC.privacy_level, SC.description, l1_id, l2_id, l3_id, l4_id 
    FROM scenario AS SC
    LEFT OUTER JOIN scenario_auth AS SA ON SC.id = SA.scenario_id
    LEFT OUTER JOIN custom_scenario_auth AS CA ON SC.id = CA.scenario_id
    LEFT OUTER JOIN users AS USR ON SC.creator_id::integer = USR.id
    LEFT OUTER JOIN company ON SC.company_id = company.id
    ORDER BY SC.id
  `),
  get_accessible_scenario_per_user: user_id => pool.query(`
    SELECT DISTINCT ON (SC.id) SC.id, SC.name, SC.scenario_type, SC.type type_name, SC.creator_id, USR.first_name creator_name, SC.company_id, company.name AS company_name, SC.time_created, SC.privacy_level, CA.role custom_scenario_auth_role, SC.description, SC.description, l1_id, l2_id, l3_id, l4_id
    FROM scenario AS SC
    LEFT OUTER JOIN scenario_auth AS SA ON SC.id = SA.scenario_id
    LEFT OUTER JOIN users AS USR ON SC.creator_id::integer = USR.id
    LEFT OUTER JOIN custom_scenario_auth AS CA ON SC.id = CA.scenario_id AND CA.user_id = $1
    LEFT OUTER JOIN company ON SC.company_id = company.id
    WHERE 
      SC.privacy_level = 'PUBLIC'
      OR
      (SC.privacy_level = 'COMPANY' AND 
        SC.company_id IN (SELECT company_id FROM users WHERE id = $1)
      )
      OR
      (SC.privacy_level = 'GROUP' AND 
        CONCAT(SA.l1_id, SA.l2_id, SA.l3_id, SA.l4_id) IN (
          SELECT CONCAT(UG.group_l1, UG.group_l2, UG.group_l3, UG.group_l4)
          FROM users AS USR
          LEFT OUTER JOIN user_group_role AS UG
          ON USR.id = UG.user_id
          WHERE USR.id = $1
        )
      )
      OR
      (
        CA.user_id = $1
      )
    ORDER BY SC.id
  `, [user_id]),
  get_all_resource_list: () => pool.query('SELECT * FROM resource ORDER BY id'),
  get_resource_by_type: type_id => pool.query('SELECT * FROM resource WHERE type_id = $1 ORDER BY id', [type_id]),
  save_scenario_data: (id, type_name, scenario_type, name, description, creator_id, company_id, time_created, privacy_level) => pool.query(`
    INSERT INTO scenario (id, type, scenario_type, name, description, creator_id, company_id, time_created, privacy_level) 
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
    ON CONFLICT (id) DO UPDATE SET id = $1, type = $2, scenario_type = $3, name = $4, description = $5, creator_id = $6, company_id = $7, time_created = $8, privacy_level = $9
    `, [id, type_name, scenario_type, name, description, creator_id, company_id, time_created, privacy_level]),
  save_resource_data: (id, type_name, name, type_id, description) => pool.query('INSERT INTO resource (id, type_name, name, type_id, description) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO UPDATE SET id = $1, type_name = $2, name = $3, type_id = $4, description = $5', [id, type_name, name, type_id, description]),
  save_scenario_resource_data: (scenario_id, resource_id) => pool.query('INSERT INTO scenario_resource (scenario_id, resource_id) VALUES ($1, $2)', [scenario_id, resource_id]),
  save_company_group: (company_id, level, name) => pool.query('INSERT INTO company_group (company_id, level, name) VALUES ($1, $2, $3)', [company_id, level, name]),
  delete_scenario: id => pool.query('DELETE FROM scenario WHERE id = $1', [id]),
  delete_resource: id => pool.query('DELETE FROM resource WHERE id = $1', [id]),
  delete_scenario_resource: (type, id) => pool.query(`DELETE FROM scenario_resource WHERE ${type} = $1`, [id]),
  modify_scenario: (id, name, description, privacy_level) => pool.query('UPDATE scenario SET name = $2, description = $3, privacy_level = $4 WHERE id = $1', [id, name, description, privacy_level]),
  modify_resource: (id, name, description) => pool.query('UPDATE resource SET name = $2, description = $3 WHERE id = $1', [id, name, description]),
  delete_company_group: company_id => pool.query('DELETE FROM company_group WHERE company_id = $1', [company_id]),
  get_all_users: () => pool.query(`
    SELECT USR.id, USR.email, USR.first_name, USR.last_name, COM.name AS company_name, MD.name AS module_name, profile_pic,
      CASE WHEN USR.is_admin THEN 'ADMIN' ELSE RL.name END AS role,
      G1.name AS group_l1, G2.name AS group_l2, G3.name AS group_l3, G4.name AS group_l4,
      COM.id AS company_id, G1.id AS g1_id, G2.id AS g2_id, G3.id AS g3_id, G4.id AS g4_id
      FROM users AS USR
      LEFT OUTER JOIN user_group_role AS UGR
        ON USR.id = UGR.user_id
      LEFT OUTER JOIN company AS COM
        ON USR.company_id = COM.id
      LEFT OUTER JOIN module AS MD
        ON UGR.module_id = MD.id
      LEFT OUTER JOIN role AS RL
        ON UGR.role_id = RL.id
      LEFT OUTER JOIN group_l1 AS G1
        ON UGR.group_l1 = G1.id
      LEFT OUTER JOIN group_l2 AS G2
        ON UGR.group_l2 = G2.id
      LEFT OUTER JOIN group_l3 AS G3
        ON UGR.group_l3 = G3.id
      LEFT OUTER JOIN group_l4 AS G4
        ON UGR.group_l4 = G4.id
      ORDER BY UGR.company_id, UGR.module_id, USR.id
  `),
  get_single_user: user_id => pool.query(`
    SELECT USR.id, USR.email, USR.first_name, USR.last_name, COM.name AS company_name, MD.name AS module_name, 
      CASE WHEN USR.is_admin THEN 'ADMIN' ELSE RL.name END AS role,
      G1.name AS group_l1, G2.name AS group_l2, G3.name AS group_l3, G4.name AS group_l4,
      COM.id AS company_id, G1.id AS g1_id, G2.id AS g2_id, G3.id AS g3_id, G4.id AS g4_id
      FROM users AS USR
      LEFT OUTER JOIN user_group_role AS UGR
        ON USR.id = UGR.user_id
      LEFT OUTER JOIN company AS COM
        ON USR.company_id = COM.id
      LEFT OUTER JOIN module AS MD
        ON UGR.module_id = MD.id
      LEFT OUTER JOIN role AS RL
        ON UGR.role_id = RL.id
      LEFT OUTER JOIN group_l1 AS G1
        ON UGR.group_l1 = G1.id
      LEFT OUTER JOIN group_l2 AS G2
        ON UGR.group_l2 = G2.id
      LEFT OUTER JOIN group_l3 AS G3
        ON UGR.group_l3 = G3.id
      LEFT OUTER JOIN group_l4 AS G4
        ON UGR.group_l4 = G4.id
      WHERE USR.id = $1
      ORDER BY UGR.company_id, UGR.module_id, USR.id
  `, [user_id]),
  get_company_group: company_id => pool.query('SELECT * FROM company_group WHERE company_id = $1 ORDER BY level ASC', [company_id]),
  get_group_level_1: company_id => pool.query('SELECT * FROM group_l1 WHERE company_id = $1 ORDER BY id ASC', [company_id]),
  get_group_level_2: l1_id => pool.query('SELECT * FROM group_l2 WHERE l1_id = $1 ORDER BY id ASC', [l1_id]),
  get_group_level_3: l2_id => pool.query('SELECT * FROM group_l3 WHERE l2_id = $1 ORDER BY id ASC', [l2_id]),
  get_group_level_4: l3_id => pool.query('SELECT * FROM group_l4 WHERE l3_id = $1 ORDER BY id ASC', [l3_id]),
  update_group_level: (name, id, level) => pool.query(`UPDATE group_l${level} SET name = $1 WHERE id = $2`, [name, id]),
  delete_group_level: (id, level) => pool.query(`DELETE FROM group_l${level} WHERE id = $1`, [id]),
  save_group_level: (id, name, description, level) => {
    if (level === 1) {
      return pool.query('INSERT INTO group_l1 (company_id, name, description) VALUES ($1, $2, $3)', [id, name, description]);
    } else {
      return pool.query(`INSERT INTO group_l${level} (l${level - 1}_id, name, description) VALUES ($1, $2, $3)`, [id, name, description]);
    }
  },
  get_company_group_level_detail: company_id => pool.query(`
    SELECT COM.id AS company_id, COM.name AS company_name, G1.name AS group_l1, G2.name AS group_l2, G3.name AS group_l3, G4.name AS group_l4, G1.id AS l1_id, G2.id AS l2_id, G3.id AS l3_id, G4.id AS l4_id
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
    `, [company_id]),
  get_privacy_level: () => pool.query('SELECT * FROM privacy_level'),
  delete_company: id => pool.query('DELETE FROM company WHERE id = $1', [id]),
  get_all_managers: company_id => pool.query(`
    SELECT USR.id, USR.first_name, USR.last_name, USR.email, USR.profile_pic, UGR.company_id, UGR.role_id FROM user_group_role AS UGR
    LEFT OUTER JOIN users AS USR ON USR.id = UGR.user_id
    WHERE UGR.company_id = $1 AND UGR.role_id = 2
  `, [company_id]),
  get_company_module: company_id => pool.query(`
    SELECT CM.id, company_id, MD.name, MD.id module_id, MD.description FROM company_module AS CM
    LEFT OUTER JOIN module AS MD ON CM.module_id = MD.id
    WHERE company_id = $1
    ORDER BY MD.name
  `, [company_id]),
  create_company_module: (company_id, module_id) => pool.query('INSERT INTO company_module (company_id, module_id) VALUES ($1, $2)', [company_id, module_id]),
  delete_company_module: company_id => pool.query('DELETE FROM company_module WHERE company_id = $1', [company_id]),
  create_company: (name, domain, description) => pool.query('INSERT INTO company (name, domain, description) VALUES ($1, $2, $3)', [name, domain, description]),
  modify_company: (company_id, name, domain, description) => pool.query('UPDATE company SET name = $2, domain = $3, description = $4 WHERE id = $1', [company_id, name, domain, description]),
  // get_job_list: () => pool.query('SELECT * FROM guide ORDER BY guide.id'),
  // get_step_list: () => pool.query('SELECT * FROM step'),
  // get_task_list: () => pool.query('SELECT * FROM task'),
  // get_job_detail: id => pool.query(`
  //   SELECT JB.id, JB.title, JB.creator_id, JB.time_created, JB.version, JB.type, JB.report_type, JB.privacy_level, JB.description, ST.step_count, ST.job_time, JR.is_show_attach, JR.attach_title, JR.attach_type, JR.attach_desc, JR.attach_url, JR.resource_id
  //   FROM guide AS JB
  //   LEFT OUTER JOIN warning AS WN
  //   ON JB.id = WN.job_id
  //   LEFT OUTER JOIN (
  //     SELECT max(job_id) AS job_id, count(id) AS step_count, sum(expected_time) AS job_time
  //     FROM step
  //     WHERE job_id = $1--$1
  //     GROUP BY job_id
  //   ) AS ST
  //   ON JB.id = ST.job_id
  //   LEFT OUTER JOIN (
  //     SELECT ATT.job_id, ATT.is_show AS is_show_attach, RS.title AS attach_title, RS.type AS attach_type, 
  //       RS.description AS attach_desc, RS.url AS attach_url, RS.id AS resource_id
  //     FROM guide_attach AS ATT
  //     INNER JOIN resource AS RS
  //     ON ATT.resource_id = RS.id
  //   ) AS JR
  //   ON JB.id = JR.job_id
  //   WHERE JB.id = $1
  // `, [id]),
  // get_step_detail: id => pool.query(`
  // SELECT ST.id, ST.title, ST.description, ST.expected_time, ST.sequence, SR.*
  // FROM step AS ST
  // LEFT OUTER JOIN (
  //   SELECT ATT.step_id, ATT.is_show AS is_show_attach, RS.title AS attach_title, RS.type AS attach_type,
  //     RS.description AS attach_desc, RS.url AS attach_url, RS.id AS resource_id
  //   FROM step_attach AS ATT
  //   INNER JOIN resource AS RS
  //   ON ATT.resource_id = RS.id
  // ) AS SR
  // ON ST.id = SR.step_id
  // WHERE ST.job_id = $1--$1
  // ORDER BY ST.sequence
  // `, [id]),
  // get_task_detail: () => pool.query(`
  //   SELECT TA.id, TA.step_id, TA.type, TA.title, TA.description, TA.expected_time, TA.sequence, TR.*
  //   FROM task AS TA
  //   LEFT OUTER JOIN (
  //     SELECT ATT.task_id, ATT.is_show AS is_show_attach, RS.title AS attach_title, RS.type AS attach_type,
  //       RS.description AS attach_desc, RS.url AS attach_url, RS.id AS resource_id
  //     FROM task_attach AS ATT
  //     INNER JOIN resource AS RS
  //     ON ATT.resource_id = RS.id
  //   ) AS TR
  //   ON TA.id = TR.task_id
  //   ORDER BY TA.sequence
  // `),
  // get_task_actions: () => pool.query('SELECT * FROM task_action'),
  create_guide: ({ type, title, description, creator_id, time_created, is_assignable, company_id, privacy_level }) => pool.query('INSERT INTO guide (type, title, description, creator_id, time_created, is_assignable, company_id, privacy_level) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *', [type, title, description, creator_id, time_created, is_assignable, company_id, privacy_level]),
  create_step: (guide_id, title, description, sequence, expected_time) => pool.query('INSERT INTO step (guide_id, title, description, sequence, expected_time) VALUES ($1, $2, $3, $4, $5) RETURNING *', [guide_id, title, description, sequence, expected_time]),
  create_task: (step_id, type, title, description, sequence) => pool.query('INSERT INTO task (step_id, type, title, description, sequence) VALUES ($1, $2, $3, $4, $5) RETURNING *', [step_id, type, title, description, sequence]),
  create_task_action: (task_id, title, description, sequence) => pool.query('INSERT INTO task_action (task_id, title, description, sequence) VALUES ($1, $2, $3, $4)', [task_id, title, description, sequence]),
  // delete_guide: id => pool.query('DELETE FROM guide WHERE id = $1', [id]),
  // delete_step: id => pool.query('DELETE FROM step WHERE guide_id = $1', [id]),
  create_resource: (title, type, description, url) => pool.query('INSERT INTO resource (title, type, description, url) VALUES ($1, $2, $3, $4) RETURNING *', [title, type, description, url]),
  create_guide_attach: (guide_id, resource_id, title) => pool.query('INSERT INTO guide_attach (guide_id, resource_id, title) VALUES ($1, $2, $3)', [guide_id, resource_id, title]),
  create_step_attach: (step_id, resource_id, title) => pool.query('INSERT INTO step_attach (step_id, resource_id, title) VALUES ($1, $2, $3)', [step_id, resource_id, title]),
  create_task_attach: (task_id, resource_id, title) => pool.query('INSERT INTO task_attach (task_id, resource_id, title) VALUES ($1, $2, $3)', [task_id, resource_id, title]),
  create_warning: (guide_id, description) => pool.query('INSERT INTO warning (guide_id, description) VALUES ($1, $2) RETURNING *', [guide_id, description]),
  create_warning_attach: (warning_id, resource_id, title) => pool.query('INSERT INTO warning_attach (warning_id, resource_id, title) VALUES ($1, $2, $3)', [warning_id, resource_id, title]),
  // get_warning_detail: id => pool.query(`
  //   SELECT WN.id, WN.description, WR.*
  //   FROM warning AS WN
  //   LEFT OUTER JOIN (
  //     SELECT ATT.warning_id, ATT.title AS is_show_attach, RS.title AS attach_title, RS.type AS attach_type,
  //       RS.description AS attach_desc, RS.url AS attach_url, RS.id AS resource_id
  //     FROM warning_attach AS ATT
  //     INNER JOIN resource AS RS
  //     ON ATT.resource_id = RS.id
  //   ) AS WR
  //   ON WN.id = WR.warning_id
  //   WHERE WN.guide_id = $1--$1
  // `, [id]),
  delete_guide: id => pool.query('DELETE FROM guide WHERE id = $1', [id]),
  delete_guide_attach: id => pool.query('DELETE FROM guide_attach WHERE guide_id = $1', [id]),
  delete_warning_attach: id => pool.query('DELETE FROM warning_attach WHERE warning_id = $1', [id]),
  delete_step: id => pool.query('DELETE FROM step WHERE guide_id = $1', [id]),
  modify_guide: ({ type, title, description, creator_id, time_created, is_assignable, company_id, privacy_level, id }) => pool.query('UPDATE guide SET type = $1, title = $2, description = $3, creator_id = $4, time_created = $5, is_assignable = $6, company_id = $7, privacy_level = $8 WHERE id = $9', [type, title, description, creator_id, time_created, is_assignable, company_id, privacy_level, id]),
  modify_warning: (guide_id, description) => pool.query('UPDATE warning SET description = $2 WHERE guide_id = $1', [guide_id, description]),
  get_tool_type: () => pool.query(`
    SELECT tool_type.id, tool_type.title, RS.id AS resource_id, RS.url AS resource_url FROM tool_type 
    LEFT OUTER JOIN resource AS RS ON RS.id = resource_id
    ORDER BY tool_type.id
  `),
  get_tools: () => pool.query('SELECT * FROM tool'),
  // get_job_tool: guide_id => pool.query(`
  //   SELECT JT.id AS job_tool_id, TD.id AS tool_id, TD.type AS title, 
  //     CASE WHEN JT.description IS NOT NULL THEN JT.description ELSE TD.description END AS description,
  //     TD.resource AS resource_id, RS.url AS resource_url
  //   FROM guide_tool AS JT
  //   LEFT OUTER JOIN
  //   (
  //     SELECT TL.id AS id, TT.title AS type, TT.resource_id AS resource, TL.title AS description
  //     FROM tool AS TL
  //     INNER JOIN tool_type AS TT
  //     ON TL.type_id = TT.id
  //   ) AS TD
  //   LEFT OUTER JOIN resource AS RS on RS.id = resource
  //   ON JT.tool_id = TD.id
  //   WHERE JT.guide_id = $1
  //   ORDER BY TD.id, JT.id
  // `, [guide_id]),
  create_guide_tool: (guide_id, tool_id, title) => pool.query('INSERT INTO guide_tool (guide_id, tool_id, title) VALUES ($1, $2, $3)', [guide_id, tool_id, title]),
  delete_guide_tool: guide_id => pool.query('DELETE FROM guide_tool WHERE guide_id = $1', [guide_id]),
  authorize_user: id => pool.query(`
  SELECT US.id, GR.g1_id, GR.g1_name, GR.g2_id, GR.g2_name, GR.g3_id, GR.g3_name, RL.company_id, RL.name
    FROM users US
    JOIN user_group_role AS UG
      ON US.id = UG.user_id
    JOIN role AS RL
      ON UG.role_id = RL.id
    JOIN (
      SELECT
        G1.id AS g1_id, G1.name AS g1_name,
        G2.id AS g2_id, G2.name AS g2_name,
        G3.id AS g3_id, G3.name AS g3_name
      FROM groups AS G1
      LEFT OUTER JOIN groups AS G2
        ON G1.id = G2.parent_id AND G2.level = 2
      LEFT OUTER JOIN groups AS G3
        ON G2.id = G3.parent_id AND G3.level = 3
      WHERE G1.level = 1
      ORDER BY g1.id, g2.id, g3.id
    ) AS GR	
      ON (UG.role_id = GR.g1_id
        OR UG.role_id = GR.g2_id
        OR UG.role_id = GR.g3_id
        )
    WHERE US.id = $1
  `, [id]),
  get_guides_list: (domain, id) => pool.query(`
  SELECT 
    GD.id, GD.type, GD.title, GD.description, US.first_name, US.last_name, GD.time_created, GD.privacy_level,
    GH.version, GH.time_updated
  FROM guide AS GD
  JOIN company AS CP
    ON GD.company_id = CP.id
  JOIN users AS US
    ON GD.creator_id = US.id
  LEFT OUTER JOIN guide_history AS GH
    ON GD.id = GH.guide_id
  LEFT OUTER JOIN guide_history AS GH2
    ON GD.id = GH2.guide_id
    AND GH.time_updated < GH2.time_updated
  WHERE (GD.privacy_level = 'PUBLIC'
    OR (GD.privacy_level = 'COMPANY' AND CP.domain = $1)
    OR (GD.privacy_level = 'GROUP' AND 
      GD.id IN (
        SELECT
          distinct(guide_id)
        FROM guide_group
        WHERE guide_id IN (
          SELECT user_group_role.role_id 
          FROM user_group_role
          WHERE user_id = $2
          )
        )
      )
    )
    AND GH2.id IS NULL
  ORDER BY GD.id
  `, [domain, id]),
  get_guide_detail: guide_id => pool.query(`
    SELECT
    GD.id, GD.type, GD.title, GD.description, GD.is_assignable, GD.time_created, GD.privacy_level,
    US.first_name, US.last_name,
    GH.version, GH.time_updated,
    ST.guide_time, ST.step_count
    FROM guide AS GD
    JOIN users AS US
      ON GD.creator_id = US.id
    LEFT OUTER JOIN (
      SELECT max(guide_id) AS guide_id, count(id) AS step_count, sum(expected_time) AS guide_time
      FROM step
      WHERE guide_id = $1--$1
      GROUP BY guide_id
    ) AS ST
      ON GD.id = ST.guide_id
    LEFT OUTER JOIN guide_history AS GH
      ON GD.id = GH.guide_id
    LEFT OUTER JOIN guide_history AS GH2
      ON GD.id = GH.guide_id AND GH.time_updated < GH2.time_updated
    WHERE GD.id = $1
    AND GH2.id IS NULL
`, [guide_id]),
  get_guide_attach: guide_id => pool.query(`
    SELECT GD.id AS guide_id, ATT.title, RS.type, RS.url, RS.id AS resource_id
    FROM guide AS GD
    LEFT OUTER JOIN guide_attach AS ATT
      ON GD.id = ATT.guide_id
    LEFT OUTER JOIN resource AS RS
      ON ATT.resource_id = RS.id
    WHERE GD.id = $1 AND url IS NOT NULL
  `, [guide_id]),
  get_warning: guide_id => pool.query('SELECT guide_id, id, description FROM warning WHERE guide_id = $1', [guide_id]),
  get_warning_attach: guide_id => pool.query(`
    SELECT GD.id AS guide_id, ATT.title, RS.type, RS.url, RS.id AS resource_id
    FROM guide AS GD
    LEFT OUTER JOIN warning AS WN
      ON GD.id = WN.guide_id
    LEFT OUTER JOIN warning_attach AS ATT
      ON WN.id = ATT.warning_id
    LEFT OUTER JOIN resource AS RS
      ON ATT.resource_id = RS.id
    WHERE GD.id = $1 and url IS NOT NULL
  `, [guide_id]),
  get_guide_tool: guide_id => pool.query(`
    SELECT 
    GD.id AS guide_id,
    CASE WHEN GT.title IS NOT NULL THEN GT.title ELSE TL.title END AS title,
    GT.tool_id,
    RS.url AS resource_url,
    TT.title AS tool_type
    FROM guide AS GD
    LEFT OUTER JOIN guide_tool GT
      ON GD.id = GT.guide_id
    LEFT OUTER JOIN tool AS TL
      ON GT.tool_id = TL.id
    LEFT OUTER JOIN tool_type AS TT
      ON TT.id = TL.type_id  
    LEFT OUTER JOIN resource AS RS
      ON TL.resource_id = RS.id
    WHERE GD.id = $1 AND GT.title IS NOT NULL
  `, [guide_id]),
  get_steps_and_tasks: guide_id => pool.query(`
    SELECT 
    GD.id AS guide_id,
    ST.id AS step_id, ST.title AS step_title, ST.description AS step_description, ST.expected_time,
    TK.id AS task_id, TK.title AS task_title, TK.description AS task_description, TK.type AS task_type,
    ST.sequence AS Step_sequence, TK.sequence AS task_sequence
    FROM guide AS GD
    JOIN step AS ST
      ON GD.id = ST.guide_id
    LEFT OUTER JOIN task AS TK
      ON ST.id = TK.step_id
    WHERE GD.id = $1
    ORDER BY ST.sequence, TK.sequence
  `, [guide_id]),
  // get_step_detail: step_id => pool.query(`
  //   SELECT 
  //   ST.id AS step_id, ST.title, ST.description, ST.expected_time,
  //   ATT.title AS attach_title,
  //   RS.type AS attach_type,
  //   RS.url AS attach_url
  //   FROM step AS ST
  //   LEFT OUTER JOIN step_attach AS ATT
  //     ON ST.id = ATT.step_id
  //   LEFT OUTER JOIN resource AS RS
  //     ON ATT.resource_id = RS.id
  //   WHERE ST.id = $1
  // `, [step_id]),
  // get_task_detail: step_id => pool.query(`
  //   SELECT 
  //   ST.id AS step_id,
  //   TK.id AS task_id, TK.title, TK.description, TK.type,
  //   TA.title AS action_title, TA.description AS action_description,
  //   ATT.title,
  //   RS.type, 
  //   RS.url
  //   FROM step AS ST
  //   JOIN task AS TK
  //     ON ST.id = TK.step_id
  //   LEFT OUTER JOIN task_action AS TA
  //     ON TK.id = TA.task_id
  //   LEFT OUTER JOIN step_attach AS ATT
  //     ON TK.id = ATT.step_id
  //   LEFT OUTER JOIN resource AS RS
  //     ON ATT.resource_id = RS.id
  //   WHERE ST.id = $1
  //   ORDER BY TK.sequence, TA.sequence
  // `, [step_id]),
  get_step_attach: step_id => pool.query(`
    SELECT ATT.step_id, RS.title AS attach_title, RS.type AS attach_type,
    RS.description AS attach_desc, RS.url AS attach_url, RS.id AS resource_id
    FROM step_attach AS ATT
    INNER JOIN resource AS RS
    ON ATT.resource_id = RS.id
    WHERE ATT.step_id = $1
  `, [step_id]),
  get_task_attach: task_id => pool.query(`
    SELECT ATT.task_id, RS.title AS attach_title, RS.type AS attach_type,
    RS.description AS attach_desc, RS.url AS attach_url, RS.id AS resource_id
    FROM task_attach AS ATT
    INNER JOIN resource AS RS
    ON ATT.resource_id = RS.id
    WHERE ATT.task_id = $1;
  `, [task_id]),
  get_task_action: task_id => pool.query('SELECT id, task_id, title, description, sequence FROM task_action WHERE task_id = $1', [task_id]),
};

module.exports = query;