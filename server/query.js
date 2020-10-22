const { Pool } = require('pg');
const keys = require('../config/keys');
const pool = new Pool({
  host: keys.db_host,
  port: keys.db_port,
  user: keys.db_username,
  password: keys.db_password,
  database: keys.database,
});

const query = {
  get_user_by_value: (key, value) =>
    pool.query(
      `SELECT id, first_name, last_name, email, password, company_id, title, telephone, profile_url,is_support_remote, is_email_auth, is_company_admin, is_system_admin FROM users WHERE ${key} = $1`,
      [value]
    ),
  get_company_id_by_domain: domain =>
    pool.query(
      'SELECT company_id FROM company_domain WHERE UPPER(domain) = UPPER($1) LIMIT 1',
      [domain]
    ),
  create_user: (email, password, first_name, last_name, company_id) =>
    pool.query(
      'INSERT INTO users (email, password, first_name, last_name, company_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [email, password, first_name, last_name, company_id]
    ),
  delete_user: id => pool.query('DELETE FROM users WHERE id = $1', [id]),
  update_user_info: (id, first_name, last_name, title, telephone) =>
    pool.query(
      'UPDATE users SET first_name = $2, last_name = $3, title = $4, telephone = $5 WHERE id = $1',
      [id, first_name, last_name, title, telephone]
    ),
  update_user_password: (password, id) =>
    pool.query('UPDATE users SET password = $1 WHERE id = $2', [password, id]),
  update_user_profile_url: (id, blob) =>
    pool.query('UPDATE users SET profile_url = $2 WHERE id = $1', [id, blob]),
  delete_user_profile_url: id =>
    pool.query('UPDATE users SET profile_url = NULL WHERE id = $1', [id]),
  remove_user_from_company: id =>
    pool.query('UPDATE users SET company_id = NULL WHERE id = $1', [id]),
  update_user_company_id: (company_id, id) =>
    pool.query('UPDATE users SET company_id = $1 WHERE id = $2', [
      company_id,
      id,
    ]),
  create_user_group_role: (user_id, role_id, group_id) =>
    pool.query(
      'INSERT INTO user_group_role (user_id, role_id, group_id) VALUES ($1, $2, $3) RETURNING *',
      [user_id, role_id, group_id]
    ),
  update_user_role: (user_id, role_id) =>
    pool.query('UPDATE user_group_role SET role_id = $2 WHERE user_id = $1', [
      user_id,
      role_id,
    ]),
  update_user_group_role: (role_id, user_id, group_id) =>
    pool.query(
      'UPDATE user_group_role SET role_id = $1 WHERE user_id = $2 AND group_id = $3',
      [role_id, user_id, group_id]
    ),
  remove_user_from_user_group_role: id =>
    pool.query('DELETE FROM user_group_role WHERE id = $1', [id]),
  get_company_by_value: (key, value) =>
    pool.query(`SELECT * FROM company WHERE ${key} = $1`, [value]),
  get_company_list: () =>
    pool.query(`
    SELECT CP.id, CP.name, CP.description, CP.logo_url, CP.group_level,
    CD.domain
    FROM company AS CP
    LEFT OUTER JOIN company_domain AS CD ON CD.company_id = CP.id
    ORDER BY CP.id
  `),
  get_company_info_by_id: company_id =>
    pool.query(
      `
    SELECT CP.id, CP.name, CP.description, CP.logo_url, CP.group_level,
    CD.domain
    FROM company AS CP
    LEFT OUTER JOIN company_domain AS CD ON CD.company_id = CP.id
    WHERE CP.id = $1
  `,
      [company_id]
    ),
  get_company_info_by_domain: domain =>
    pool.query(
      `
    SELECT CP.id, CP.name, CP.description, CP.logo_url, CP.group_level,
    CD.domain
    FROM company AS CP
    LEFT OUTER JOIN company_domain AS CD ON CD.company_id = CP.id
    WHERE CD.domain = $1
  `,
      [domain]
    ),
  get_custom_scenario_auth: id =>
    pool.query(
      'SELECT scenario_id, user_id, role, email, first_name, last_name, profile_pic FROM custom_scenario_auth AS CS LEFT OUTER JOIN users AS USR ON USR.id = CS.user_id WHERE scenario_id = $1',
      [id]
    ),
  create_custom_scenario_auth: (scenario_id, user_id, role) =>
    pool.query(
      'INSERT INTO custom_scenario_auth (scenario_id, user_id, role) VALUES ($1, $2, $3)',
      [scenario_id, user_id, role]
    ),
  delete_custom_scenario_auth: (scenario_id, user_id) =>
    pool.query(
      'DELETE FROM custom_scenario_auth WHERE scenario_id = $1 AND user_id = $2',
      [scenario_id, user_id]
    ),
  modify_custom_scenario_auth_role: (scenario_id, user_id, role) =>
    pool.query(
      'UPDATE custom_scenario_auth SET role = $3 WHERE scenario_id = $1 AND user_id = $2',
      [scenario_id, user_id, role]
    ),
  get_scenario_auth: id =>
    pool.query('SELECT * FROM scenario_auth WHERE scenario_id = $1', [id]),
  create_scenario_auth: (scenario_id, company_id, l1_id, l2_id, l3_id, l4_id) =>
    pool.query(
      'INSERT INTO scenario_auth (scenario_id, company_id, l1_id, l2_id, l3_id, l4_id) VALUES ($1, $2, $3, $4, $5, $6)',
      [scenario_id, company_id, l1_id, l2_id, l3_id, l4_id]
    ),
  delete_scenario_auth: (scenario_id, company_id) =>
    pool.query(
      'DELETE FROM scenario_auth WHERE scenario_id = $1 AND company_id = $2',
      [scenario_id, company_id]
    ),
  delete_scenario_auth_group: (
    scenario_id,
    company_id,
    l1_id,
    l2_id,
    l3_id,
    l4_id
  ) =>
    pool.query(
      `
    DELETE FROM scenario_auth
    WHERE scenario_id = $1
    AND company_id = $2
    AND (l1_id = $3 OR l1_id IS NULL)
    AND (l2_id = $4 OR l2_id IS NULL)
    AND (l3_id = $5 OR l3_id IS NULL)
    AND (l4_id = $6 OR l4_id IS NULL)
  `,
      [scenario_id, company_id, l1_id, l2_id, l3_id, l4_id]
    ),
  get_all_resource_list: () =>
    pool.query(`
    SELECT 
      RS.id, RS.title, RS.description, 
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
      US.last_name, US.first_name, RS.time_updated, RS.type
    FROM resource AS RS
    JOIN users AS US
      ON RS.updator_id = US.id
    ORDER BY RS.title, RS.type
  `),
  get_all_resource_list_by_type: (type, page, limit) =>
    pool.query(
      `
    SELECT 
      RS.id, RS.title, RS.description, 
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
      US.id AS creator_id, US.last_name, US.first_name, RS.time_updated, RS.type
    FROM resource AS RS
    JOIN users AS US
        ON RS.updator_id = US.id
     WHERE RS.type = $1   
    ORDER BY RS.title, RS.type
    ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ''}
  `,
      [type]
    ),
  get_resource_list_by_type: (company_id, id, type, page, limit) =>
    pool.query(
      `
    SELECT 
      RS.id, RS.title, RS.description, 
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
      US.id AS creator_id, US.last_name, US.first_name, RS.time_updated, RS.type
    FROM resource AS RS
    JOIN users AS US
        ON RS.updator_id = US.id
    WHERE (RS.privacy_level = '1f2e980f-c997-47f8-b018-435ab980e5d8'
      OR (RS.privacy_level = 'b51529fa-4f5c-4e3f-96a7-347c3bdff769' AND RS.company_id = $1)
      OR (RS.privacy_level = '224f542f-5389-4417-be6d-75c5b09e0ff5' AND 
            RS.id IN (
              SELECT
                distinct(resource_id)
              FROM resource_group
              WHERE group_id IN (
                SELECT group_id 
                FROM user_group_role
                WHERE user_id = $2
                )
              )
            )
      )
      AND RS.type = $3
    ORDER BY RS.title, RS.type
    ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ''}
  `,
      [company_id, id, type]
    ),
  get_resource_data: (company_id, user_id, resource_id) =>
    pool.query(
      `
    SELECT 
      RS.id, RS.title, RS.description, RS.privacy_level,
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
      US.id AS creator_id, US.last_name, US.first_name, RS.time_updated, RS.type
    FROM resource AS RS
    JOIN users AS US
        ON RS.updator_id = US.id
    WHERE (RS.privacy_level = '1f2e980f-c997-47f8-b018-435ab980e5d8'
      OR (RS.privacy_level = 'b51529fa-4f5c-4e3f-96a7-347c3bdff769' AND RS.company_id = $1)
      OR (RS.privacy_level = '224f542f-5389-4417-be6d-75c5b09e0ff5' AND 
            RS.id IN (
              SELECT
                distinct(resource_id)
              FROM resource_group
              WHERE group_id IN (
                SELECT group_id 
                FROM user_group_role
                WHERE user_id = $2
                )
              )
            )
      )
      AND RS.id = $3
  `,
      [company_id, user_id, resource_id]
    ),
  get_resource_data_for_admin: id =>
    pool.query(
      `
    SELECT 
      RS.id, RS.title, RS.description, RS.privacy_level,
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
      US.id AS creator_id, US.last_name, US.first_name, RS.time_updated, RS.type
    FROM resource AS RS
    JOIN users AS US
      ON RS.updator_id = US.id
    WHERE RS.id = $1
  `,
      [id]
    ),
  save_scenario_data: (
    id,
    type_name,
    scenario_type,
    name,
    description,
    creator_id,
    company_id,
    time_created,
    privacy_level
  ) =>
    pool.query(
      `
    INSERT INTO scenario (id, type, scenario_type, name, description, creator_id, company_id, time_created, privacy_level) 
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
    ON CONFLICT (id) DO UPDATE SET id = $1, type = $2, scenario_type = $3, name = $4, description = $5, creator_id = $6, company_id = $7, time_created = $8, privacy_level = $9
    `,
      [
        id,
        type_name,
        scenario_type,
        name,
        description,
        creator_id,
        company_id,
        time_created,
        privacy_level,
      ]
    ),
  save_resource_data: (id, type_name, name, type_id, description) =>
    pool.query(
      'INSERT INTO resource (id, type_name, name, type_id, description) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO UPDATE SET id = $1, type_name = $2, name = $3, type_id = $4, description = $5',
      [id, type_name, name, type_id, description]
    ),
  save_scenario_resource_data: (scenario_id, resource_id) =>
    pool.query(
      'INSERT INTO scenario_resource (scenario_id, resource_id) VALUES ($1, $2)',
      [scenario_id, resource_id]
    ),
  save_company_group: (company_id, level, name) =>
    pool.query(
      'INSERT INTO company_group (company_id, level, name) VALUES ($1, $2, $3)',
      [company_id, level, name]
    ),
  delete_scenario: id => pool.query('DELETE FROM scenario WHERE id = $1', [id]),
  delete_resource: id => pool.query('DELETE FROM resource WHERE id = $1', [id]),
  delete_scenario_resource: (type, id) =>
    pool.query(`DELETE FROM scenario_resource WHERE ${type} = $1`, [id]),
  modify_resource: ({ title, description, time_updated, privacy_level, id }) =>
    pool.query(
      'UPDATE resource SET title = $1, description = $2, time_updated = $3, privacy_level = $4 WHERE id = $5',
      [title, description, time_updated, privacy_level, id]
    ),
  delete_company_group: company_id =>
    pool.query('DELETE FROM company_group WHERE company_id = $1', [company_id]),
  get_company_group: company_id =>
    pool.query(
      'SELECT * FROM company_group WHERE company_id = $1 ORDER BY level ASC',
      [company_id]
    ),
  get_group_level_1: company_id =>
    pool.query(
      'SELECT * FROM groups WHERE company_id = $1 AND level = 1 ORDER BY id ASC',
      [company_id]
    ),
  get_group_level_2: l1_id =>
    pool.query('SELECT * FROM groups WHERE parent_id = $1 ORDER BY id ASC', [
      l1_id,
    ]),
  get_group_level_3: l2_id =>
    pool.query('SELECT * FROM groups WHERE parent_id = $1 ORDER BY id ASC', [
      l2_id,
    ]),
  get_group_level_4: l3_id =>
    pool.query('SELECT * FROM groups WHERE parent_id = $1 ORDER BY id ASC', [
      l3_id,
    ]),
  update_group_level: (id, name, description) =>
    pool.query('UPDATE groups SET name = $2, description = $3 WHERE id = $1', [
      id,
      name,
      description,
    ]),
  delete_group_level: id =>
    pool.query('DELETE FROM groups WHERE id = $1 RETURNING *', [id]),
  create_group: (name, description, parent_id, level, company_id) =>
    pool.query(
      'INSERT INTO groups (name, description, parent_id, level, company_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, description, parent_id, level, company_id]
    ),
  get_company_group_level_detail: company_id =>
    pool.query(
      `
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
    `,
      [company_id]
    ),
  get_privacy_level: () => pool.query('SELECT * FROM privacy_level'),
  delete_company: id => pool.query('DELETE FROM company WHERE id = $1', [id]),
  get_modules: () =>
    pool.query('SELECT id, name, description FROM module ORDER BY id'),
  get_company_module: company_id =>
    pool.query(
      `
    SELECT 
    CM.module_id AS id, 
    MD.name, MD.description, MD.is_default
    FROM company_module AS CM
    JOIN module AS MD
      ON CM.module_id = MD.id
    WHERE CM.company_id = $1
  `,
      [company_id]
    ),
  create_company_module: (company_id, module_id) =>
    pool.query(
      'INSERT INTO company_module (company_id, module_id) VALUES ($1, $2)',
      [company_id, module_id]
    ),
  delete_company_module: company_id =>
    pool.query('DELETE FROM company_module WHERE company_id = $1', [
      company_id,
    ]),
  create_company: (name, description, logo_url) =>
    pool.query(
      'INSERT INTO company (name, description, logo_url) VALUES ($1, $2, $3) RETURNING *',
      [name, description, logo_url]
    ),
  update_company_info: (company_id, name, description) =>
    pool.query('UPDATE company SET name = $2, description = $3 WHERE id = $1', [
      company_id,
      name,
      description,
    ]),
  update_company_logo_url: (company_id, logo_url) =>
    pool.query('UPDATE company SET logo_url = $2 WHERE id = $1', [
      company_id,
      logo_url,
    ]),
  delete_company_logo_url: company_id =>
    pool.query('UPDATE company SET logo_url = NULL WHERE id = $1', [
      company_id,
    ]),
  create_guide: ({
    type,
    title,
    description,
    creator_id,
    time_created,
    company_id,
    privacy_level,
    thumbnail_url,
  }) =>
    pool.query(
      'INSERT INTO guide (type, title, description, creator_id, time_created, company_id, privacy_level, thumbnail_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [
        type,
        title,
        description,
        creator_id,
        time_created,
        company_id,
        privacy_level,
        thumbnail_url,
      ]
    ),
  create_step: (guide_id, title, description, sequence, expected_time) =>
    pool.query(
      'INSERT INTO step (guide_id, title, description, sequence, expected_time) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [guide_id, title, description, sequence, expected_time]
    ),
  create_task: (step_id, type, title, description, sequence, is_mandatory) =>
    pool.query(
      'INSERT INTO task (step_id, type, title, description, sequence, is_mandatory) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [step_id, type, title, description, sequence, is_mandatory]
    ),
  create_task_action: (task_id, title, description, sequence) =>
    pool.query(
      'INSERT INTO task_action (task_id, title, description, sequence) VALUES ($1, $2, $3, $4) RETURNING *',
      [task_id, title, description, sequence]
    ),
  create_resource: ({
    updator_id,
    time_updated,
    type,
    title,
    description,
    company_id,
    privacy_level,
    folder,
    uuid,
    file_name,
    thumbnail_name,
  }) =>
    pool.query(
      'INSERT INTO resource (updator_id, time_updated, type, title, description, company_id, privacy_level, folder, uuid, file_name, thumbnail_name) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10,$11) RETURNING *',
      [
        updator_id,
        time_updated,
        type,
        title,
        description,
        company_id,
        privacy_level,
        folder,
        uuid,
        file_name,
        thumbnail_name,
      ]
    ),
  create_guide_attach: (guide_id, attached_resource_id, title) =>
    pool.query(
      'INSERT INTO guide_attach (guide_id, attached_resource_id, title) VALUES ($1, $2, $3)',
      [guide_id, attached_resource_id, title]
    ),
  create_step_attach: (
    step_id,
    attached_resource_id,
    title,
    attached_guide_id,
    attach_option
  ) =>
    pool.query(
      'INSERT INTO step_attach (step_id, attached_resource_id, title, attached_guide_id, attach_option) VALUES ($1, $2, $3, $4, $5)',
      [step_id, attached_resource_id, title, attached_guide_id, attach_option]
    ),
  create_task_attach: (
    task_id,
    attached_resource_id,
    title,
    attached_guide_id,
    attach_option
  ) =>
    pool.query(
      'INSERT INTO task_attach (task_id, attached_resource_id, title, attached_guide_id, attach_option) VALUES ($1, $2, $3, $4, $5)',
      [task_id, attached_resource_id, title, attached_guide_id, attach_option]
    ),
  create_warning: (guide_id, description) =>
    pool.query(
      'INSERT INTO warning (guide_id, description) VALUES ($1, $2) RETURNING *',
      [guide_id, description]
    ),
  create_warning_attach: (warning_id, attached_resource_id, title) =>
    pool.query(
      'INSERT INTO warning_attach (warning_id, attached_resource_id, title) VALUES ($1, $2, $3)',
      [warning_id, attached_resource_id, title]
    ),
  delete_guide: id => pool.query('DELETE FROM guide WHERE id = $1', [id]),
  delete_guide_attach: id =>
    pool.query('DELETE FROM guide_attach WHERE guide_id = $1', [id]),
  delete_warning_attach: id =>
    pool.query('DELETE FROM warning_attach WHERE warning_id = $1', [id]),
  delete_step: id => pool.query('DELETE FROM step WHERE guide_id = $1', [id]),
  modify_guide: ({
    type,
    title,
    description,
    creator_id,
    time_created,
    company_id,
    privacy_level,
    thumbnail_url,
    id,
  }) =>
    pool.query(
      'UPDATE guide SET type = $1, title = $2, description = $3, creator_id = $4, time_created = $5, company_id = $6, privacy_level = $7, thumbnail_url = $8 WHERE id = $9',
      [
        type,
        title,
        description,
        creator_id,
        time_created,
        company_id,
        privacy_level,
        thumbnail_url,
        id,
      ]
    ),
  modify_warning: (guide_id, description) =>
    pool.query('UPDATE warning SET description = $2 WHERE guide_id = $1', [
      guide_id,
      description,
    ]),
  get_tool_type: () =>
    pool.query(`
    SELECT 
      TT.id, TT.title, 
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url
    FROM tool_type AS TT
    LEFT OUTER JOIN resource AS RS ON RS.id = resource_id
    ORDER BY TT.id
  `),
  get_tools: () => pool.query('SELECT * FROM tool'),
  create_guide_tool: (guide_id, tool_id, title) =>
    pool.query(
      'INSERT INTO guide_tool (guide_id, tool_id, title) VALUES ($1, $2, $3)',
      [guide_id, tool_id, title]
    ),
  delete_guide_tool: guide_id =>
    pool.query('DELETE FROM guide_tool WHERE guide_id = $1', [guide_id]),
  get_user_group_and_role: id =>
    pool.query(
      `
    SELECT 
    	US.id, UG.group_id AS group_id,
    	RL.name AS role, RL.id AS role_id,
    	GR.name AS g4_name, G2.name AS g3_name, G3.name AS g2_name, G4.name AS g1_name
      FROM users AS US
      JOIN user_group_role AS UG
        ON US.id = UG.user_id
      JOIN role AS RL
        ON UG.role_id = RL.id
      JOIN groups AS GR
      	ON UG.group_id = GR.id  
      LEFT OUTER JOIN groups AS G2
      	ON GR.parent_id = G2.id
      LEFT OUTER JOIN groups AS G3
        ON G2.parent_id = G3.id
      LEFT OUTER JOIN groups AS G4
        ON G3.parent_id = G4.id  	
    WHERE US.id = $1
  `,
      [id]
    ),
  get_all_guides_list: (page, limit) =>
    pool.query(`
    SELECT 
      GD.id, GD.type, GD.title, GD.description, US.first_name, US.last_name, GD.time_created,
      GH.version, GH.time_updated, GD.thumbnail_url
    FROM guide AS GD
    JOIN users AS US
      ON GD.creator_id = US.id
    LEFT OUTER JOIN guide_history AS GH	
      ON GD.id = GH.guide_id
    LEFT OUTER JOIN guide_history AS GH2
      ON GD.id = GH2.guide_id
      AND GH.time_updated < GH2.time_updated
      AND GH2.id IS NULL
    ORDER BY GD.id
    ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ''}
  `),
  get_guides_list: (company_id, id, page, limit) =>
    pool.query(
      `
    SELECT 
      GD.id, GD.type, GD.title, GD.description, US.first_name, US.last_name, GD.time_created,
      GH.version, GH.time_updated, GD.thumbnail_url
    FROM guide AS GD
    JOIN users AS US
      ON GD.creator_id = US.id
    LEFT OUTER JOIN guide_history AS GH	
      ON GD.id = GH.guide_id
    LEFT OUTER JOIN guide_history AS GH2
      ON GD.id = GH2.guide_id
      AND GH.time_updated < GH2.time_updated
    WHERE (GD.privacy_level = '1f2e980f-c997-47f8-b018-435ab980e5d8'
      OR (GD.privacy_level = 'b51529fa-4f5c-4e3f-96a7-347c3bdff769' AND GD.company_id = $1)
      OR (GD.privacy_level = '224f542f-5389-4417-be6d-75c5b09e0ff5' AND 
        GD.id IN (
          SELECT
            distinct(guide_id)
          FROM guide_group
          WHERE group_id IN (
            SELECT group_id 
            FROM user_group_role
            WHERE user_id = $2
            )
          )
        )
      )
      AND GH2.id IS NULL
    ORDER BY GD.id
    ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ''}
  `,
      [company_id, id]
    ),
  get_ar_guide_uuid: guide_id =>
    pool.query(
      `
    SELECT 
    RS.uuid, 0 AS attach_option
    FROM guide_attach AS GA
    JOIN resource AS RS
      ON GA.attached_resource_id = RS.id
    WHERE GA.guide_id = $1
  `,
      [guide_id]
    ),
  get_my_guides_list: user_id =>
    pool.query(
      `
    SELECT 
      GD.id, GD.type, GD.title, GD.description, US.first_name, US.last_name, GD.time_created,
      GH.version, GH.time_updated,
      CASE WHEN GA.id IS NOT NULL THEN true ELSE false END AS is_assigned_me
    FROM guide AS GD
    JOIN company AS CP
      ON GD.company_id = CP.id
    JOIN users AS US
      ON GD.creator_id = US.id
    LEFT OUTER JOIN guide_assign AS GA
      ON GD.id = GA.guide_id AND GA.receiver_id = $1
    LEFT OUTER JOIN guide_history AS GH
      ON GD.id = GH.guide_id
    LEFT OUTER JOIN guide_history AS GH2
      ON GD.id = GH2.guide_id
      AND GH.time_updated < GH2.time_updated
    WHERE GD.id in (
        SELECT guide_id
        FROM guide_favorite
        WHERE user_id = $1
        UNION
        SELECT guide_id
        FROM guide_assign
        WHERE receiver_id = $1
      )
      AND GH2.id IS NULL
    ORDER BY GD.id
  `,
      [user_id]
    ),
  get_favorite_guides_list: user_id =>
    pool.query(
      `
    SELECT 
    GD.id, GD.type, GD.title, GD.description, US.first_name, US.last_name, GD.time_created,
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
    WHERE GD.id in (
        SELECT guide_id
        FROM guide_favorite
        WHERE user_id = $1
      )
      AND GH2.id IS NULL
    ORDER BY GD.id
  `,
      [user_id]
    ),
  get_assigned_guides_list: user_id =>
    pool.query(
      `
      SELECT
      GD.id AS id, max(GD.type) AS type, max(GD.title) AS title, max(GD.description) AS description, min(GA.time_assign) AS time_assign, max(US.first_name) AS first_name, max(US.last_name) AS last_name, count(RP.id)::INTEGER AS count_report
      FROM guide_assign AS GA
      JOIN users AS US
      ON GA.creator_id = US.id
      JOIN guide AS GD
      ON GA.guide_id = GD.id
      LEFT JOIN report AS RP
      ON GD.id = RP.guide_id AND RP.creator_id = $1
      WHERE GA.receiver_id = $1
      GROUP BY GD.id
    `,
      [user_id]
    ),
  get_guide_detail: (guide_id, user_id) =>
    pool.query(
      `
    SELECT
    GD.id, GD.type, GD.title, GD.description, GD.time_created, GD.privacy_level, GD.company_id,
    US.first_name, US.last_name, US.id AS creator_id,
    GH.version, GH.time_updated,
    CASE WHEN GA.id IS NOT NULL THEN true ELSE false END AS is_assigned_me,
    ST.guide_time, ST.step_count
    FROM guide AS GD
    JOIN users AS US
      ON GD.creator_id = US.id
    LEFT OUTER JOIN guide_assign AS GA
      ON GD.id = GA.guide_id AND GA.receiver_id = $2
    LEFT OUTER JOIN guide_history AS GH
      ON GD.id = GH.guide_id
    LEFT OUTER JOIN guide_history AS GH2
      ON GD.id = GH.guide_id AND GH.time_updated < GH2.time_updated
    LEFT OUTER JOIN (
      SELECT guide_id, count(id) AS step_count, sum(expected_time) AS guide_time
      FROM step
      WHERE guide_id = $1
      GROUP BY guide_id
    ) AS ST
      ON GD.id = ST.guide_id
    WHERE GD.id = $1
    AND GH2.id IS NULL
`,
      [guide_id, user_id]
    ),
  get_guide_attach: guide_id =>
    pool.query(
      `
    SELECT 
      ATT.guide_id AS guide_id,
      ATT.title, 
      RS.type, RS.id AS resource_id,
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url
    FROM guide_attach AS ATT
    LEFT OUTER JOIN resource AS RS
      ON ATT.attached_resource_id = RS.id
    WHERE ATT.guide_id = $1
  `,
      [guide_id]
    ),
  get_warning: guide_id =>
    pool.query(
      'SELECT guide_id, id, description FROM warning WHERE guide_id = $1',
      [guide_id]
    ),
  get_warning_attach: guide_id =>
    pool.query(
      `
    SELECT 
      WN.guide_id AS guide_id,
      ATT.title, 
      RS.type, RS.id AS resource_id,
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url
    FROM warning AS WN
    JOIN warning_attach AS ATT
      ON WN.id = ATT.warning_id
    LEFT OUTER JOIN resource AS RS
      ON ATT.attached_resource_id = RS.id
    WHERE WN.guide_id = $1
  `,
      [guide_id]
    ),
  get_guide_tool: guide_id =>
    pool.query(
      `
    SELECT 
      GT.guide_id AS guide_id,
      CASE WHEN GT.title IS NOT NULL THEN GT.title ELSE TL.title END AS title,
      RS.type, RS.id AS resource_id,
      TL.id AS tool_id,
	    TT.title AS tool_type,
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url
    FROM guide_tool GT
    LEFT OUTER JOIN tool AS TL
      ON GT.tool_id = TL.id
    LEFT OUTER JOIN tool_type AS TT
      ON TL.type_id = TT.id  
    LEFT OUTER JOIN resource AS RS
      ON TL.resource_id = RS.id
    WHERE GT.guide_id = $1
  `,
      [guide_id]
    ),
  get_steps_and_tasks: guide_id =>
    pool.query(
      `
    SELECT 
    GD.id AS guide_id,
    ST.id AS step_id, ST.title AS step_title, ST.description AS step_description, ST.expected_time,ST.sequence AS Step_sequence,
    TK.id AS task_id, TK.title AS task_title, TK.description AS task_description, TK.type AS task_type,TK.sequence AS task_sequence, TK.is_mandatory
    FROM guide AS GD
    JOIN step AS ST
      ON GD.id = ST.guide_id
    LEFT OUTER JOIN task AS TK
      ON ST.id = TK.step_id
    WHERE GD.id = $1
    ORDER BY ST.sequence, TK.sequence
  `,
      [guide_id]
    ),
  get_step_attach: step_id =>
    pool.query(
      `
    SELECT SA.id, SA.step_id, 
      CASE WHEN SA.title IS NULL THEN
        CASE WHEN SA.attached_resource_id IS NOT NULL THEN RS.title ELSE GD.title END
      ELSE SA.title END AS title,
      CASE WHEN SA.attached_guide_id IS NOT NULL THEN 'GUIDE' ELSE RS.type END AS type,
      SA.attached_resource_id AS resource_id, 
      SA.attached_guide_id AS guide_id, SA.attach_option AS step_index,
      CASE WHEN SA.attached_resource_id IS NOT NULL THEN
        CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) ELSE NULL END AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN
        CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name)
        WHEN GD.thumbnail_url IS NOT NULL THEN GD.thumbnail_url
      END AS thumbnail_url
    FROM step_attach AS SA
    LEFT OUTER JOIN resource AS RS
      ON SA.attached_resource_id = RS.id
    LEFT OUTER JOIN guide AS GD
      ON SA.attached_guide_id = GD.id
    WHERE SA.step_id = $1
  `,
      [step_id]
    ),
  get_task_attach: task_id =>
    pool.query(
      `
    SELECT TA.id, TA.task_id, 
      CASE WHEN TA.title IS NULL THEN
        CASE WHEN TA.attached_resource_id IS NOT NULL THEN RS.title ELSE GD.title END
      ELSE TA.title END AS title,
      CASE WHEN TA.attached_guide_id IS NOT NULL THEN 'GUIDE' ELSE RS.type END AS type,
      TA.attached_resource_id AS resource_id, 
      TA.attached_guide_id AS guide_id, TA.attach_option AS step_index,
      CASE WHEN TA.attached_resource_id IS NOT NULL THEN
        CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) ELSE NULL END AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN
        CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name)
        WHEN GD.thumbnail_url IS NOT NULL THEN GD.thumbnail_url
      END AS thumbnail_url
    FROM task_attach AS TA
    LEFT OUTER JOIN resource AS RS
      ON TA.attached_resource_id = RS.id
    LEFT OUTER JOIN guide AS GD
      ON TA.attached_guide_id = GD.id
    WHERE TA.task_id = $1
  `,
      [task_id]
    ),
  get_task_action_for_report: (task_id, report_id) =>
    pool.query(
      `
    SELECT 
      TA.id, TA.task_id, TA.title, TA.description, TA.sequence,
      RR.result, RR.report_id
    FROM task_action AS TA
    LEFT OUTER JOIN report_result AS RR
      ON RR.action_id = TA.id AND RR.report_id = $2
    WHERE TA.task_id = $1
    ORDER BY sequence
  `,
      [task_id, report_id]
    ),
  get_task_action_for_checklist: task_id =>
    pool.query(
      `
    SELECT 
      TA.id, TA.task_id, TA.title, TA.description, TA.sequence
    FROM task_action AS TA
    WHERE TA.task_id = $1
    ORDER BY sequence
  `,
      [task_id]
    ),
  get_reports_list: () => pool.query('SELECT * FROM get_report_list()'),
  get_reports_list_by_user: user_id =>
    pool.query('SELECT * FROM get_report_list_for_user($1)', [user_id]),
  get_report_detail: report_id =>
    pool.query(
      `
      SELECT 
      RP.id AS report_id, RP.guide_id, RP.time_start, RP.time_finish, 
      RP.creator_id, US.first_name, US.last_name
      FROM report AS RP
      JOIN users AS US
      ON RP.creator_id = US.id
      WHERE RP.id = $1
  `,
      [report_id]
    ),
  get_report_result: report_id =>
    pool.query(
      `
    SELECT
      RR.step_id, RR.task_id, RR.action_id, RR.time_input, RR.result
    FROM report AS RP
    LEFT OUTER JOIN report_result AS RR
      ON RP.id = RR.report_id
    WHERE RP.id = $1
    ORDER BY RR.step_id, RR.task_id, RR.action_id
  `,
      [report_id]
    ),
  create_report: (guide_id, creator_id, time_start, time_finish) =>
    pool.query(
      'INSERT INTO report (guide_id, creator_id, time_start, time_finish) VALUES ($1, $2, $3, $4) RETURNING *',
      [guide_id, creator_id, time_start, time_finish]
    ),
  create_report_result: (
    report_id,
    step_id,
    task_id,
    action_id,
    time_input,
    report_result
  ) =>
    pool.query(
      'INSERT INTO report_result (report_id, step_id, task_id, action_id, time_input, result) VALUES ($1, $2, $3, $4, $5, $6)',
      [report_id, step_id, task_id, action_id, time_input, report_result]
    ),
  create_favorite_guide: (guide_id, user_id) =>
    pool.query(
      'INSERT INTO guide_favorite (guide_id, user_id) VALUES ($1, $2)',
      [guide_id, user_id]
    ),
  delete_favorite_guide: (guide_id, user_id) =>
    pool.query(
      'DELETE FROM guide_favorite WHERE guide_id = $1 AND user_id = $2',
      [guide_id, user_id]
    ),
  get_remote_user_list: (domain, user_id) =>
    pool.query(
      `
    SELECT id, first_name, last_name, title
    FROM users
    WHERE email LIKE $1
      AND is_support_remote = true 
      AND id != $2
    ORDER BY first_name, last_name, title
  `,
      [domain, user_id]
    ),
  get_company_domain_list: () =>
    pool.query('SELECT id, company_id, domain FROM company_domain ORDER BY id'),
  get_company_domain_list_for_manager: company_id =>
    pool.query(
      'SELECT id, company_id, domain FROM company_domain WHERE company_id = $1 ORDER BY id',
      [company_id]
    ),
  create_company_domain: (company_id, domain) =>
    pool.query(
      'INSERT INTO company_domain (company_id, domain) VALUES ($1, $2) RETURNING *',
      [company_id, domain]
    ),
  delete_company_domain: id =>
    pool.query('DELETE FROM company_domain WHERE id = $1', [id]),
  get_user_group_role_by_id: id =>
    pool.query(
      `
    SELECT 
    UG.id, UG.group_id,
    US.id AS user_id, US.email,
    CONCAT(US.first_name, ' ', US.last_name) AS name,
    RL.name AS role_name, RL.description AS role_description, RL.company_id
    FROM user_group_role AS UG
    JOIN users AS US
      ON UG.user_id = US.id
    LEFT OUTER JOIN role AS RL
      ON UG.role_id= RL.id
    WHERE UG.id = $1   
  `,
      [id]
    ),
  get_user_group_roles_by_group_id: group_id =>
    pool.query(
      `
    SELECT 
    UG.id, UG.group_id,
    US.id AS user_id, US.email,
    CONCAT(US.first_name, ' ', US.last_name) AS name,
    RL.name AS role_name, RL.description AS role_description, RL.company_id
    FROM user_group_role AS UG
    JOIN users AS US
      ON UG.user_id = US.id
    LEFT OUTER JOIN role AS RL
      ON UG.role_id= RL.id
    WHERE group_id = $1   
  `,
      [group_id]
    ),
  get_company_roles_by_company_id: company_id =>
    pool.query(
      'SELECT id, name, is_default_role FROM role WHERE company_id = $1',
      [company_id]
    ),
  get_company_roles_for_managers: company_id =>
    pool.query(
      'SELECT id, company_id, name, description FROM role WHERE company_id = $1 ORDER BY id',
      [company_id]
    ),
  create_company_role: (company_id, role, is_default_role) =>
    pool.query(
      'INSERT INTO role (company_id, name, is_default_role) VALUES ($1, $2, $3) RETURNING *',
      [company_id, role, is_default_role]
    ),
  delete_company_role: id => pool.query('DELETE FROM role WHERE id = $1', [id]),
  delete_company_role_by_company_id: company_id =>
    pool.query('DELETE FROM role WHERE company_id = $1', [company_id]),
  get_company_feature_based_on_module: company_id =>
    pool.query(
      `
    SELECT FT.id, FT.name 
    FROM feature AS FT
    JOIN company_module AS CM
      ON CM.module_id = FT.module_id
    WHERE CM.company_id = $1
    ORDER BY id
  `,
      [company_id]
    ),
  get_role_permissions: () =>
    pool.query(`
    SELECT 
      RL.id AS role_id, RL.company_id, RL.name AS role_name,
      PM.id AS permission_id,
      FT.id AS feature_id, FT.name AS feature_name
    FROM role AS RL
    LEFT OUTER JOIN permission AS PM
      ON PM.role_id = RL.id
    LEFT OUTER JOIN feature AS FT
      ON PM.feature_id = FT.id  
    ORDER BY RL.id  
  `),
  get_role_permissions_for_managers: company_id =>
    pool.query(
      `
    SELECT 
      RL.id AS role_id, RL.company_id, RL.name AS role_name,
      PM.id AS permission_id,
      FT.id AS feature_id, FT.name AS feature_name
    FROM role AS RL
    LEFT OUTER JOIN permission AS PM
      ON PM.role_id = RL.id
    LEFT OUTER JOIN feature AS FT
      ON PM.feature_id = FT.id  
    WHERE RL.company_id = $1
    ORDER BY RL.id
  `,
      [company_id]
    ),
  create_role_permission: (company_id, feature_id, role_id) =>
    pool.query(
      'INSERT INTO permission (company_id, feature_id, role_id) VALUES ($1, $2, $3)',
      [company_id, feature_id, role_id]
    ),
  delete_role_permission: role_id =>
    pool.query('DELETE FROM permission WHERE role_id = $1', [role_id]),
  delete_role_permission_by_company_id: company_id =>
    pool.query('DELETE FROM permission WHERE company_id = $1', [company_id]),
  update_role_name: (id, name) =>
    pool.query('UPDATE role SET name = $2 WHERE id = $1', [id, name]),
  check_if_verified_email: email =>
    pool.query('SELECT is_email_auth FROM users WHERE email = $1', [email]),
  verify_user_email: (email, company_id) =>
    pool.query(
      'UPDATE users SET is_email_auth = TRUE, company_id = $2 WHERE email = $1',
      [email, company_id]
    ),
  get_guide_group_by_group_id: group_id =>
    pool.query(
      `
    SELECT GD.id, GD.title, GD.type, CONCAT(US.first_name, ' ', US.last_name) AS creator
    FROM guide_group AS GG
    LEFT OUTER JOIN guide AS GD
      ON GD.id = GG.guide_id
    LEFT OUTER JOIN users AS US
      ON US.id = GD.creator_id	
    WHERE GG.group_id = $1;
  `,
      [group_id]
    ),
  get_resource_group_by_group_id: group_id =>
    pool.query(
      `
    SELECT RS.id, RS.title, RS.type, CONCAT(US.first_name, ' ', US.last_name) AS creator
    FROM resource_group AS RG
    LEFT OUTER JOIN resource AS RS
      ON RS.id = RG.resource_id
    LEFT OUTER JOIN users AS US
      ON US.id = RS.updator_id	
    WHERE RG.group_id = $1;
  `,
      [group_id]
    ),
  get_user_group_by_group_id: group_id =>
    pool.query(
      `
    SELECT US.id, CONCAT(US.first_name, ' ', US.last_name) AS name, US.email, RL.name as role
    FROM user_group_role AS UG
    LEFT OUTER JOIN users AS US
      ON US.id = UG.user_id
    LEFT OUTER JOIN role AS RL
      ON RL.id = UG.role_id
    WHERE UG.group_id = $1;
  `,
      [group_id]
    ),
  get_user_list_by_company_id: company_id =>
    pool.query(
      `
    SELECT 
    US.id, US.email, CONCAT(US.first_name, ' ', US.last_name) AS name, profile_url
    FROM users AS US
    WHERE company_id = $1	
  `,
      [company_id]
    ),
  get_all_users_list: () =>
    pool.query(`
      SELECT 
      US.id, US.email, CONCAT(US.first_name, ' ', US.last_name) AS name, profile_url
      FROM users AS US
    `),
  get_permissions_by_user_id: user_id =>
    pool.query(
      'SELECT feature_id, FT.name FROM get_user_permission($1) LEFT JOIN feature AS FT ON feature_id = FT.id',
      [user_id]
    ),
  get_guide_group_by_guide_id: guide_id =>
    pool.query(
      `
    SELECT 
      GG.guide_id, GG.group_id,
      G1.name AS g1_name,
      G2.name AS g2_name,
      G3.name AS g3_name,
      G4.name AS g4_name
    FROM guide_group AS GG
    LEFT OUTER JOIN groups AS G4 ON G4.id = GG.group_id
    LEFT OUTER JOIN groups AS G3 ON G3.id = G4.parent_id
    LEFT OUTER JOIN groups AS G2 ON G2.id = G3.parent_id
    LEFT OUTER JOIN groups AS G1 ON G1.id = G2.parent_id
    WHERE GG.guide_id = $1
  `,
      [guide_id]
    ),
  create_guide_group: (guide_id, group_id) =>
    pool.query('INSERT INTO guide_group (guide_id, group_id) VALUES ($1, $2)', [
      guide_id,
      group_id,
    ]),
  delete_guide_group: guide_id =>
    pool.query('DELETE FROM guide_group WHERE guide_id = $1', [guide_id]),
  get_attachable_guide: (privacy_level, company_id, group_id) =>
    pool.query(
      'SELECT DISTINCT id, * FROM get_attachable_guide_list($1, $2, $3)',
      [privacy_level, company_id, group_id]
    ),
  get_steps_by_guide_id: guide_id =>
    pool.query(
      'SELECT id, title, description, sequence FROM step WHERE guide_id = $1',
      [guide_id]
    ),
  get_resource_group_by_resource_id: resource_id =>
    pool.query(
      `
    SELECT 
      RG.resource_id, RG.group_id,
      G1.name AS g1_name,
      G2.name AS g2_name,
      G3.name AS g3_name,
      G4.name AS g4_name
    FROM resource_group AS RG
    LEFT OUTER JOIN groups AS G4 ON G4.id = RG.group_id
    LEFT OUTER JOIN groups AS G3 ON G3.id = G4.parent_id
    LEFT OUTER JOIN groups AS G2 ON G2.id = G3.parent_id
    LEFT OUTER JOIN groups AS G1 ON G1.id = G2.parent_id
    WHERE RG.resource_id = $1
  `,
      [resource_id]
    ),
  create_resource_group: (resource_id, group_id) =>
    pool.query(
      'INSERT INTO resource_group (resource_id, group_id) VALUES ($1, $2)',
      [resource_id, group_id]
    ),
  delete_resource_group: resource_id =>
    pool.query('DELETE FROM resource_group WHERE resource_id = $1', [
      resource_id,
    ]),
  get_users_count_by_company_id: company_id =>
    pool.query(
      'SELECT US.id FROM users AS US JOIN company AS CM ON CM.id = US.company_id WHERE CM.id = $1',
      [company_id]
    ),
  get_all_groups: () =>
    pool.query(`
    SELECT
    GR1.company_id AS company_id, 
    GR1.name AS g1_name,
    GR2.name AS g2_name,
    GR3.name AS g3_name,
    GR4.name AS g4_name,
    CASE WHEN GR4.name IS NOT NULL THEN GR4.id
      WHEN GR3.name IS NOT NULL THEN GR3.id
      WHEN GR2.name IS NOT NULL THEN GR2.id
      WHEN GR1.name IS NOT NULL THEN GR1.id
      END AS group_id
    FROM groups AS GR1
    LEFT OUTER JOIN groups AS GR2 ON GR2.parent_id = GR1.id AND GR2.level = 2
    LEFT OUTER JOIN groups AS GR3 ON GR3.parent_id = GR2.id AND GR3.level = 3
    LEFT OUTER JOIN groups AS GR4 ON GR4.parent_id = GR3.id AND GR4.level = 4
    WHERE GR1.level = 1
    ORDER BY GR1.company_id
  `),
  get_all_groups_by_company_id: company_id =>
    pool.query(
      `
    SELECT
    GR1.company_id AS company_id, 
    GR1.name AS g1_name,
    GR2.name AS g2_name,
    GR3.name AS g3_name,
    GR4.name AS g4_name,
    CASE WHEN GR4.name IS NOT NULL THEN GR4.id
      WHEN GR3.name IS NOT NULL THEN GR3.id
      WHEN GR2.name IS NOT NULL THEN GR2.id
      WHEN GR1.name IS NOT NULL THEN GR1.id
      END AS group_id
    FROM groups AS GR1
    LEFT OUTER JOIN groups AS GR2 ON GR2.parent_id = GR1.id AND GR2.level = 2
    LEFT OUTER JOIN groups AS GR3 ON GR3.parent_id = GR2.id AND GR3.level = 3
    LEFT OUTER JOIN groups AS GR4 ON GR4.parent_id = GR3.id AND GR4.level = 4
    WHERE GR1.level = 1 AND GR1.company_id = $1
    ORDER BY GR1.company_id
  `,
      [company_id]
    ),
  get_total_guides_count: () =>
    pool.query('SELECT count(*) as total_count FROM guide'),
  get_guide_count: (company_id, id) =>
    pool.query(
      `
    SELECT  count(*) as total_count FROM guide AS GD
    JOIN users AS US ON GD.creator_id = US.id
    LEFT OUTER JOIN guide_history AS GH	 ON GD.id = GH.guide_id
    LEFT OUTER JOIN guide_history AS GH2 ON GD.id = GH2.guide_id AND GH.time_updated < GH2.time_updated
    WHERE (GD.privacy_level = '1f2e980f-c997-47f8-b018-435ab980e5d8'
      OR (GD.privacy_level = 'b51529fa-4f5c-4e3f-96a7-347c3bdff769' AND GD.company_id = $1)
      OR (GD.privacy_level = '224f542f-5389-4417-be6d-75c5b09e0ff5' AND 
        GD.id IN (
          SELECT
            distinct(guide_id)
          FROM guide_group
          WHERE group_id IN (
            SELECT group_id 
            FROM user_group_role
            WHERE user_id = $2
            )
          )
        )
      )
      AND GH2.id IS NULL
  `,
      [company_id, id]
    ),
  get_total_resources_count: type =>
    pool.query(
      `
    SELECT count (*) as total_count FROM resource AS RS
    JOIN users AS US ON RS.updator_id = US.id
    WHERE RS.type = $1
  `,
      [type]
    ),
  get_resource_count: (company_id, id, type) =>
    pool.query(
      `
    SELECT count (*) as total_count FROM resource AS RS
    JOIN users AS US
      ON RS.updator_id = US.id
    WHERE (RS.privacy_level = '1f2e980f-c997-47f8-b018-435ab980e5d8'
      OR (RS.privacy_level = 'b51529fa-4f5c-4e3f-96a7-347c3bdff769' AND RS.company_id = $1)
      OR (RS.privacy_level = '224f542f-5389-4417-be6d-75c5b09e0ff5' AND 
            RS.id IN (
              SELECT
                distinct(resource_id)
              FROM resource_group
              WHERE group_id IN (
                SELECT group_id 
                FROM user_group_role
                WHERE user_id = $2
                )
              )
            )
      )
      AND RS.type = $3
  `,
      [company_id, id, type]
    ),
  get_total_resources_search_count: (type, title) =>
    pool.query(
      'SELECT count(*) as total_count FROM resource AS RS WHERE RS.type = $1 AND LOWER(RS.title) LIKE $2',
      [type, title]
    ),
  search_all_resources: (type, title) =>
    pool.query(
      `
    SELECT 
      RS.id, RS.title, RS.description, 
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
      US.last_name, US.first_name, RS.time_updated, RS.type
    FROM resource AS RS
    JOIN users AS US
      ON RS.updator_id = US.id
     WHERE RS.type = $1 AND LOWER(RS.title) LIKE $2
    ORDER BY RS.title, RS.type
  `,
      [type, title]
    ),
  get_resource_search_count: (company_id, id, type, title) =>
    pool.query(
      `
    SELECT count (*) AS total_count FROM resource AS RS
    WHERE (RS.privacy_level = '1f2e980f-c997-47f8-b018-435ab980e5d8'
      OR (RS.privacy_level = 'b51529fa-4f5c-4e3f-96a7-347c3bdff769' AND RS.company_id = $1)
      OR (RS.privacy_level = '224f542f-5389-4417-be6d-75c5b09e0ff5' AND 
        RS.id IN (
          SELECT
            distinct(resource_id)
          FROM resource_group
          WHERE group_id IN (
            SELECT group_id 
            FROM user_group_role
            WHERE user_id = $2
            )
          )
        )
      )
    AND RS.type = $3 AND LOWER(RS.title) LIKE $4
  `,
      [company_id, id, type, title]
    ),
  search_resource: (company_id, id, type, title) =>
    pool.query(
      `
    SELECT 
      RS.id, RS.title, RS.description, 
      CONCAT(RS.folder, '/', RS.uuid, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.uuid, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
      US.last_name, US.first_name, RS.time_updated, RS.type
    FROM resource AS RS
    JOIN users AS US
      ON RS.updator_id = US.id
      WHERE (RS.privacy_level = '1f2e980f-c997-47f8-b018-435ab980e5d8'
      OR (RS.privacy_level = 'b51529fa-4f5c-4e3f-96a7-347c3bdff769' AND RS.company_id = $1)
      OR (RS.privacy_level = '224f542f-5389-4417-be6d-75c5b09e0ff5' AND 
        RS.id IN (
          SELECT
            distinct(resource_id)
          FROM resource_group
          WHERE group_id IN (
            SELECT group_id 
            FROM user_group_role
            WHERE user_id = $2
            )
          )
        )
      )
    AND RS.type = $3 AND LOWER(RS.title) LIKE $4
  `,
      [company_id, id, type, title]
    ),
  get_total_guides_search_count: title =>
    pool.query(
      'SELECT count(*) as total_count FROM guide AS GD WHERE LOWER(GD.title) LIKE $1',
      [title]
    ),
  search_all_guides: title =>
    pool.query(
      `
    SELECT 
      GD.id, GD.type, GD.title, GD.description, US.first_name, US.last_name, GD.time_created,
      GH.version, GH.time_updated, GD.thumbnail_url
    FROM guide AS GD
    JOIN users AS US
      ON GD.creator_id = US.id
    LEFT OUTER JOIN guide_history AS GH	
      ON GD.id = GH.guide_id
    LEFT OUTER JOIN guide_history AS GH2
      ON GD.id = GH2.guide_id
      AND GH.time_updated < GH2.time_updated
      AND GH2.id IS NULL
      WHERE LOWER(GD.title) LIKE $1
    ORDER BY GD.id                
  `,
      [title]
    ),
  get_guide_search_count: (company_id, id, title) =>
    pool.query(
      `
    SELECT count(*) AS total_count FROM guide AS GD
    WHERE (GD.privacy_level = '1f2e980f-c997-47f8-b018-435ab980e5d8'
      OR (GD.privacy_level = 'b51529fa-4f5c-4e3f-96a7-347c3bdff769' AND GD.company_id = $1)
      OR (GD.privacy_level = '224f542f-5389-4417-be6d-75c5b09e0ff5' AND 
        GD.id IN (
          SELECT
            distinct(guide_id)
          FROM guide_group
          WHERE group_id IN (
            SELECT group_id 
            FROM user_group_role
            WHERE user_id = $2
            )
          )
        )
      )
      AND LOWER(GD.title) LIKE $3
  `,
      [company_id, id, title]
    ),
  search_guide: (company_id, id, title) =>
    pool.query(
      `
    SELECT 
      GD.id, GD.type, GD.title, GD.description, US.first_name, US.last_name, GD.time_created,
      GH.version, GH.time_updated, GD.thumbnail_url
    FROM guide AS GD
    JOIN users AS US
      ON GD.creator_id = US.id
    LEFT OUTER JOIN guide_history AS GH	
      ON GD.id = GH.guide_id
    LEFT OUTER JOIN guide_history AS GH2
      ON GD.id = GH2.guide_id
      AND GH.time_updated < GH2.time_updated
      WHERE (GD.privacy_level = '1f2e980f-c997-47f8-b018-435ab980e5d8'
      OR (GD.privacy_level = 'b51529fa-4f5c-4e3f-96a7-347c3bdff769' AND GD.company_id = $1)
      OR (GD.privacy_level = '224f542f-5389-4417-be6d-75c5b09e0ff5' AND 
        GD.id IN (
          SELECT
            distinct(guide_id)
          FROM guide_group
          WHERE group_id IN (
            SELECT group_id 
            FROM user_group_role
            WHERE user_id = $2
            )
          )
        )
      )
      AND GH2.id IS NULL AND LOWER(GD.title) LIKE $3
    ORDER BY GD.id
  `,
      [company_id, id, title]
    ),
  accept_company_invitation: (company_id, email) =>
    pool.query('UPDATE users SET company_id = $1 WHERE email = $2', [
      company_id,
      email,
    ]),
  check_user_in_user_group_role: (user_id, group_id) =>
    pool.query(
      'SELECT id FROM user_group_role WHERE user_id = $1 AND group_id = $2',
      [user_id, group_id]
    ),
  get_total_assignable_guides_count: () =>
    pool.query('SELECT count(*) as total_count FROM get_checklist()'),
  get_assignable_guides_list_for_admin: (page, limit) =>
    pool.query(`
      SELECT * FROM get_checklist()
      ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ''}
    `),
  get_assignable_guides_list_for_user: (id, page, limit) =>
    pool.query(
      `
      SELECT * FROM get_checklist_for_user($1) 
      ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ''}
      `,
      [id]
    ),
  get_total_assignable_guides_count_for_user: id =>
    pool.query(
      'SELECT count(*) as total_count FROM get_checklist_for_user($1)',
      [id]
    ),
  get_assignable_guide_detail: id =>
    pool.query(
      `
      SELECT * FROM get_checklist()
      WHERE id = $1
    `,
      [id]
    ),
  search_all_assignable_guides: search =>
    pool.query(
      `
      SELECT GD.id AS guide_id, GD.title, GD.description, 
      LATEST_SET.time_assign AS last_assign, LATEST_SET.receiver_id,
      US.first_name, US.last_name
      FROM guide AS GD
      LEFT OUTER JOIN (
        SELECT GA.guide_id, GA.receiver_id, GA.time_assign
        FROM guide_assign AS GA
        JOIN (
          SELECT guide_id, max(time_assign) AS last_assigned
          FROM guide_assign
          GROUP BY guide_id
        ) AS LATEST
        ON GA.guide_id = LATEST.guide_id AND GA.time_assign = LATEST.last_assigned
      ) AS LATEST_SET
      ON GD.id = LATEST_SET.guide_id
      JOIN users AS US
      ON LATEST_SET.receiver_id = US.id
      WHERE GD.type = 'CHECKLIST' AND LOWER(GD.title) LIKE $1
  `,
      [search]
    ),
  get_total_assignable_guides_search_count: title =>
    pool.query(
      `SELECT count(*) as total_count FROM guide AS GD WHERE type = 'CHECKLIST' AND LOWER(GD.title) LIKE $1`,
      [title]
    ),
  search_assignable_guides_for_user: (id, search) =>
    pool.query(
      'SELECT * FROM get_checklist_for_user($1) WHERE LOWER(title) LIKE $2',
      [id, search]
    ),
  get_total_assignable_guides_search_count_for_user: (id, search) =>
    pool.query(
      'SELECT count(*) as total_count FROM get_checklist_for_user($1) WHERE LOWER(title) LIKE $2',
      [id, search]
    ),
  get_assigned_guide_users: guide_id =>
    pool.query(
      `
      SELECT GA.id, GA.guide_id, GA.creator_id, GA.receiver_id, US.first_name, US.last_name, GA.is_multiple_report
      FROM guide_assign AS GA
      LEFT OUTER JOIN users AS US ON GA.receiver_id = US.id
      WHERE GA.guide_id = $1 ORDER BY GA.id
    `,
      [guide_id]
    ),
  assign_user_to_guide: (
    guide_id,
    creator_id,
    receiver_id,
    is_multiple_report
  ) =>
    pool.query(
      'INSERT INTO guide_assign (guide_id, creator_id, receiver_id, is_multiple_report) VALUES ($1, $2, $3, $4) RETURNING *',
      [guide_id, creator_id, receiver_id, is_multiple_report]
    ),
  edit_is_multiple_report: (id, is_multiple_report) =>
    pool.query(
      'UPDATE guide_assign SET is_multiple_report = $2 WHERE id = $1 RETURNING *',
      [id, is_multiple_report]
    ),
  remove_guide_from_user: id =>
    pool.query('DELETE FROM guide_assign WHERE id = $1', [id]),
  get_my_job_list: (id, page, limit) =>
    pool.query(
      `
      SELECT
      GD.id AS id, max(GD.title) AS title, max(GD.description) AS description, min(GA.time_assign) AS time_assign, count(RP.id)::integer AS count_report, bool_or(GA.is_multiple_report) AS is_multiple_report, max(US.first_name) AS first_name, max(US.last_name) AS last_name
      FROM guide_assign AS GA
      JOIN users AS US
      ON GA.creator_id = US.id
      JOIN guide AS GD
      ON GA.guide_id = GD.id
      LEFT JOIN report AS RP
      ON GD.id = RP.guide_id AND RP.creator_id = $1
      WHERE GA.receiver_id = $1
      GROUP BY GD.id
      ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ''}
  `,
      [id]
    ),
  get_my_job_list_count: id =>
    pool.query(
      `
      SELECT count (*) as total_count
      FROM guide_assign AS GA
      JOIN guide AS GD
      ON GA.guide_id = GD.id
      LEFT JOIN report AS RP
      ON GD.id = RP.guide_id AND RP.creator_id = $1
      WHERE GA.receiver_id = $1
  `,
      [id]
    ),
  get_my_job_detail: (id, guide_id) =>
    pool.query(
      `
      SELECT
      GD.id AS guide_id, max(GD.title) AS title, max(GD.description) AS description, min(GA.time_assign) AS time_assign, count(RP.id) AS count_report, RP.id AS report_id, bool_or(GA.is_multiple_report)::BOOL AS is_multiple_report
      FROM guide_assign AS GA
      JOIN guide AS GD
      ON GA.guide_id = GD.id
      LEFT JOIN report AS RP
      ON GD.id = RP.guide_id AND RP.creator_id = $1
      WHERE GA.receiver_id = $1 AND GD.id = $2
      GROUP BY GD.id, RP.id
    `,
      [id, guide_id]
    ),
  search_my_job: (id, search) =>
    pool.query(
      `
      SELECT
      GD.id AS guide_id, max(GD.title) AS title, max(GD.description) AS description, min(GA.time_assign) AS time_assign, count(RP.id) AS count_report
      FROM guide_assign AS GA
      JOIN guide AS GD
      ON GA.guide_id = GD.id
      LEFT JOIN report AS RP
      ON GD.id = RP.guide_id AND RP.creator_id = $1
      WHERE GA.receiver_id = $1 AND LOWER(title) LIKE $2
      GROUP BY GD.id
    `,
      [id, search]
    ),
  get_my_job_search_count: (id, search) =>
    pool.query(
      `
      SELECT count(*) as total_count
      FROM guide_assign AS GA
      JOIN guide AS GD
      ON GA.guide_id = GD.id
      LEFT JOIN report AS RP
      ON GD.id = RP.guide_id AND RP.creator_id = $1
      WHERE GA.receiver_id = $1 AND LOWER(title) LIKE $2
      GROUP BY GD.id
    `,
      [id, search]
    ),
  get_report_time_finished: (user_id, guide_id) =>
    pool.query(
      'SELECT guide_id, id AS report_id, time_finish FROM report WHERE creator_id = $1 AND guide_id = $2 ORDER BY time_finish DESC',
      [user_id, guide_id]
    ),
  find_user_from_guide_assign: (guide_id, user_id) =>
    pool.query(
      'SELECT id FROM guide_assign WHERE guide_id = $1 AND receiver_id = $2',
      [guide_id, user_id]
    ),
  get_daily_report: (company_id, from, to) =>
    pool.query(
      `
      SELECT date_string, count(id)
      FROM
      (
        SELECT
          to_char(date_trunc('day', RP.time_finish), 'YYYY-MM-DD') AS date_string,
          RP.id
        FROM report AS RP
        JOIN guide AS GD
        ON RP.guide_id = GD.id
        WHERE GD.company_id = $1
          AND RP.time_finish >= $2
          AND RP.time_finish <= $3
      ) AS INNER_TABLE
      GROUP BY date_string
      `,
      [company_id, from, to]
    ),
  get_daily_progress: (company_id, from, to) =>
    pool.query(
      `
      SELECT date_string, sum(total_task) AS total_task, sum(answered_task) AS answered_task
      FROM
      (
        SELECT 
          to_char(date_trunc('day', RP.time_finish), 'YYYY-MM-DD') AS date_string,
          RP.total_task, RP.answered_task
        FROM get_report_progress() AS RP
        JOIN guide AS GD
          ON RP.guide_id = GD.id
          WHERE GD.company_id = $1
            AND RP.time_finish >= $2
            AND RP.time_finish <= $3
      ) AS INNER_TABLE
      GROUP BY date_string
      `,
      [company_id, from, to]
    ),
  get_abnormal_reports: company_id =>
    pool.query(
      `
    SELECT
    RP.id AS report_id, GD.id, GD.title, GD.description, RP.time_finish, US.first_name, US.last_name, AI.prediction
    FROM report_prediction AS AI
    JOIN report AS RP
    ON AI.report_id = RP.id
    JOIN users AS US
    ON RP.creator_id = US.id
    JOIN guide AS GD
    ON RP.guide_id = GD.id
    WHERE AI.prediction > 0.5
    AND GD.company_id = $1
    `,
      [company_id]
    ),
  get_ai_learn_reports: company_id =>
    pool.query(
      `
      SELECT GD.id, GD.title, GD.description, AI.count FROM guide_ai_learn AS AI
      JOIN guide AS GD ON AI.guide_id = GD.id
      WHERE GD.company_id = $1
      `,
      [company_id]
    ),
  download_ai_template: guide_id =>
    pool.query(
      `
    SELECT TK.title, TK.type, TK.is_analytics, AC.title AS action_header, null AS learn_value
    FROM task_action AS AC
    JOIN task AS TK
    ON AC.task_id = TK.id
    JOIN step AS ST
    ON TK.step_id = ST.id
    JOIN guide AS GD
    ON ST.guide_id = GD.id
    WHERE GD.id = $1
      AND TK.type IN ('RADIO', 'CHECK', 'NUMBER') AND TK.is_analytics = true
    ORDER BY ST.sequence, TK.sequence, AC.sequence
    `,
      [guide_id]
    ),
};

module.exports = query;
