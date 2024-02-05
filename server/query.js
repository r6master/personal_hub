const { Pool } = require("pg");
const keys = require("../config/keys");
const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DATABASE,
});

const query = {
    log_user_activity: (userID, path) =>
    pool.query(
    `
    INSERT INTO user_activity(user_id, path)
    VALUES ($1, $2);`,
    [userID, path]
    ),
  get_user_by_value: (key, value) =>
    pool.query(
      `SELECT id, first_name, last_name, email, password, company_id, title, telephone, profile_url, is_support_remote, is_email_auth, is_company_admin, is_system_admin, is_banned, refresh_token, transcript_lang, department
      FROM users 
      WHERE ${key} = $1`,
            [value]
        ),
    get_company_id_by_domain: (domain) =>
        pool.query(
            "SELECT company_id FROM company_domain WHERE UPPER(domain) = UPPER($1) LIMIT 1",
            [domain]
        ),
    create_user: (email, password, first_name, last_name, company_id) => {
        return pool.query(
            `INSERT INTO users (email, password, first_name, last_name
        
        ${company_id ? ",company_id" : ""}
        
        ) VALUES ($1, $2, $3, $4 ${
            company_id ? `,'` + company_id + `'` : ""
        }) RETURNING *`,
      [email, password, first_name, last_name]
    );
  },
  update_user_info: (
    id,
    first_name,
    last_name,
    title,
    telephone,
    transcript_lang,
    department
  ) =>
    pool.query(
      'UPDATE users SET first_name = $2, last_name = $3, title = $4, telephone = $5, transcript_lang = $6, department = $7 WHERE id = $1',
      [id, first_name, last_name, title, telephone, transcript_lang, department]
    ),

    update_user_profile_image: (
        id,
        profile_url,
      ) =>
        pool.query(
          'UPDATE users SET profile_url = $2 WHERE id = $1',
          [id, profile_url]
    ),
  update_user_password: (password, id) =>
    pool.query('UPDATE users SET password = $1 WHERE id = $2', [password, id]),
  delete_user_account: (id) =>
    pool.query('delete from users WHERE id = $1', [id]),
  assign_users_to_group: (user_ids, group_id) =>
     pool.query(
      `INSERT INTO user_group (user_id, group_id) SELECT unnest($1::uuid[]),$2 RETURNING *`,
      [user_ids, group_id]
    ),
   assign_groups_to_user: (user_id, group_ids) =>
    pool.query(
     `INSERT INTO user_group (user_id, group_id) SELECT $1, unnest($2::uuid[]) RETURNING id`,
     [user_id, group_ids]
   ),
  remove_user_group_by_id: (id) =>
    pool.query('DELETE FROM user_group WHERE id = $1', [id]),

    remove_user_from_user_group_by_user_id: (user_id) =>
        pool.query("DELETE FROM user_group WHERE user_id = $1", [user_id]),

    remove_user_from_user_group_by_user_ids: (user_ids) =>
        pool.query(
            `
        DELETE FROM user_group 
        WHERE user_id = ANY($1::uuid[])
        `,
            [user_ids]
        ),

    remove_group_from_user_group_by_group_ids: (user_id, group_ids) =>
        pool.query(
        `
        DELETE FROM user_group 
        WHERE user_id = $1 AND group_id = ANY($1::uuid[])
        `,
            [user_id, group_ids]
        ),
    delete_redundant_token: (token) =>
        pool.query(
        `
        DELETE FROM user_device
        WHERE token_type = 'push' AND token = $1
        RETURNING user_id;
        `,
        [token]
    ),

    set_device_token: (user_id, module_id, device_id, token_type, token) =>
        pool.query(
            `
            INSERT INTO user_device (user_id, module_id, device_id, token_type, token)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (user_id, module_id, device_id)
            DO UPDATE SET
            token = $5;
        `,[user_id, module_id, device_id, token_type, token]
        ),
    reset_device_token: (user_id) =>
        pool.query(
            `
            DELETE FROM user_device
            WHERE user_id = $1;
        `,[user_id]
        ),
    get_refresh_token: (user_id, module_id, device_id) =>
        pool.query(
            `
            SELECT token
            FROM user_device
            WHERE user_id = $1
                AND module_id = $2 
                AND token_type = 'refresh'
                ${device_id ? `AND device_id = ${device_id}`: ''}
        `,[user_id, module_id]
        ),
    get_push_token: (user_id) =>
        pool.query(
            `
            SELECT DISTINCT ON (token) 
                user_id, token
            FROM user_device
            WHERE user_id = $1 AND token_type = 'push'
            ORDER BY token, time DESC
        `,[user_id]
        ),
    save_device_token: (user_id, module_id, token) =>
        pool.query(
            `
            INSERT INTO user_device (user_id, module_id, token)
            VALUES ($1, $2, $3)
            ON CONFLICT ON CONSTRAINT user_device_pkey DO UPDATE SET time_token = now()
            RETURNING user_id;
            `,
            [user_id, module_id, token]
        ),
    
    get_company_by_value: (key, value) =>
        pool.query(`SELECT * FROM company WHERE ${key} = $1`, [value]),

    get_company_list_count: ({ keyword }) =>
        pool.query(`
      SELECT count(c.id) AS total_count
      FROM   company as c
      WHERE  1 = 1
      ${keyword ? `AND LOWER(c.NAME) LIKE LOWER('%${keyword}%')` : ""}
    `),

    get_company_list: ({ keyword, sort_key, sort_order, page, limit }) =>
        pool.query(`
    SELECT c.id,
            c.NAME,
            p."name" AS plan_name,
            p.max_user,
            u.email,
            u.first_name,
            u.last_name,
            u.manager_count,
            COALESCE(u.user_count, 0) as user_count,
            c.time_from,
            c.time_to,
            c.is_onprem
      FROM   company AS c
            LEFT OUTER JOIN PLAN AS p
                    ON c.plan_id = p.id
            LEFT OUTER JOIN (SELECT mn.company_id,
                                email,
                                first_name,
                                last_name,
                                manager_count,
                                user_count
                        FROM   (SELECT company_id,
                                        email,
                                        first_name,
                                        last_name,
                                        profile_url,
                                        Row_number()
                                          OVER(
                                            partition BY company_id
                                            ORDER BY first_name) AS rn
                                FROM   users
                                WHERE  is_company_admin = true) AS mn
                                INNER JOIN (SELECT company_id,
                                                  Count(company_id) AS manager_count
                                            FROM   users
                                            WHERE  is_company_admin = true
                                            GROUP  BY company_id) AS mc
                                        ON mn.company_id = mc.company_id

                                 INNER JOIN (SELECT company_id,
                                          Count(company_id) AS user_count
                                    FROM   users
                                    GROUP  BY company_id) AS uc
                                ON mn.company_id = uc.company_id
                        WHERE  rn = 1) AS u
                    ON c.id = u.company_id
      WHERE  1 = 1
    ${keyword ? `AND LOWER(c.NAME) LIKE LOWER('%${keyword}%')` : ""}
    ${sort_key ? `ORDER BY ${sort_key}` : ""}
    ${sort_key && sort_order ? sort_order : ""}
    ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ""}
  `),

    get_company_info: (company_id) =>
        pool.query(
            `SELECT C.id,
                    c.NAME,
                    c.description,
                    p.id AS plan_id,
                    c.time_from,
                    c.time_to,
                    COALESCE(u.user_count, 0) as user_count,
                    c.logo_url,
                    c.is_onprem
                FROM company AS c
                    LEFT OUTER JOIN PLAN AS p
                            ON c.plan_id = p.id
                    LEFT OUTER JOIN (SELECT company_id,
                                      Count(id) AS user_count
                                FROM   users
                                GROUP  BY company_id) AS u
                            ON c.id = u.company_id 
                    where c.id=$1`,
            [company_id]
        ),

    get_company_managers: (company_id, user_id) =>
        pool.query(
            `SELECT id,
                      email,
                      first_name,
                      last_name,
                      profile_url
                  FROM   users
                  WHERE  is_company_admin = true and id not in ($2)
                  AND    company_id=$1`,
            [company_id, user_id]
        ),

    get_all_resource_list: () =>
        pool.query(`
    SELECT 
      RS.id, RS.title, RS.description, 
      CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.id, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
      US.last_name, US.first_name, CT.name as type
    FROM resource AS RS
    JOIN users AS US
      ON RS.updator_id = US.id
      LEFT OUTER JOIN (
        SELECT id, name
        FROM content_type
      ) AS CT
    ON RS.type = CT.id
    ORDER BY RS.title, RS.type
  `),

    get_space_users: (space_id) =>
        pool.query(
            `
    SELECT * FROM (
        SELECT
            SU.user_id, US.email, US.first_name, US.last_name, US.profile_url, SU.is_owner, SU.has_control, 
            SU.time_entry, SU.time_exit, SU.time_disconnect,
            F.name AS module_name, ROW_NUMBER() OVER (ORDER BY SU.seq) as uid
        FROM space_users AS SU
        JOIN users AS US
            ON US.id = SU.user_id
        INNER JOIN feature AS F
            ON SU.module_id = F.id
        WHERE space_id = $1
    ) AS INNER_TABLE
    WHERE INNER_TABLE.time_entry IS NOT NULL
        AND ((INNER_TABLE.time_exit IS NULL AND INNER_TABLE.time_disconnect IS NULL)
        OR INNER_TABLE.time_entry > INNER_TABLE.time_exit)
        ORDER BY INNER_TABLE.time_entry;
    `,
            [space_id]
        ),

    get_space_user_enter_order: (space_id, user_id) =>
        pool.query(
            `
      SELECT enter_order
      FROM (
          SELECT
              ROW_NUMBER () OVER (ORDER BY space_users.seq) AS enter_order,
              user_id
          FROM space_users
          WHERE space_id = $1
              AND  time_entry IS NOT NULL
              AND (time_exit IS NULL OR time_entry > time_exit)
      ) AS INNER_TABLE
      WHERE INNER_TABLE.user_id = $2
    `,
            [space_id, user_id]
        ),

    check_user_is_invited: (space_id, user_id) =>
        pool.query(
            `
        SELECT CASE WHEN count(id) > 0 THEN true ELSE false END AS is_invited
        FROM space_users
        WHERE space_id = $1 AND user_id = $2 AND is_invited = true
    `,
            [space_id, user_id]
        ),

    get_new_invited_count: (user_id) =>
        pool.query(
            `
      SELECT count(SL.id) AS new_invited_spaces
      FROM get_accessible_space_list($1) AS SL
      JOIN space_users AS SU
        ON SU.space_id = SL.id AND SU.user_id = $1 AND SU.is_invited = true
        AND SU.time_entry IS NULL
      `,
            [user_id]
        ),

    get_space_list: ({
        user_id,
        keyword,
        creator_name,
        company_name,
        privacy_level,
        start_date_time,
        end_date_time,
        sort_key,
        sort_order,
        attribute,
        page,
        limit,
    }) => {
        return pool.query(
            `
      SELECT SL.*, PL.attributes::text[]
        FROM get_accessible_space_list($1) AS SL
        ${attribute ? `INNER JOIN` : `LEFT OUTER JOIN`} (
            SELECT space_id, array_agg(path ORDER BY path) AS attributes
            FROM
            (
                SELECT SG.space_id, PT.id AS group_id, PT.path AS path
                FROM space_group AS SG
                JOIN (
                    WITH RECURSIVE nodes_cte(id, name, parent_id, level, path) AS (
                        SELECT GR.id, GR.name, GR.parent_id, GR.level, GR.name::TEXT AS path
                        FROM groups AS GR
                        ${attribute ? `WHERE GR.id = '${attribute}'` : ""}
                    
                        UNION ALL
                        
                        SELECT GR.id, GR.name, GR.parent_id, GR.level, (ND.path || '|' || GR.name::TEXT) 
                        FROM nodes_cte AS ND, groups AS GR
                        WHERE GR.parent_id = ND.id
                    )
                    SELECT * FROM nodes_cte AS PT
                ) AS PT
                    ON PT.id = SG.group_id               
            ) AS INNER_TABLE
            GROUP BY space_id
        ) AS PL
            ON PL.space_id = SL.id
      WHERE 1=1
        ${
            keyword
                ? `AND
            (LOWER(title) LIKE LOWER('%${keyword}%') OR
            LOWER(description) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${
            creator_name
                ? `AND
            (LOWER(first_name) LIKE LOWER('%${creator_name}%') OR
            LOWER(last_name) LIKE LOWER('%${creator_name}%')
            )`
                : ""
        }
        ${
            company_name
                ? `AND
            LOWER(company_name) LIKE LOWER('%${company_name}%')`
                : ""
        }
        ${privacy_level ? `AND privacy_level = '${privacy_level}'` : ""}
        ${
            start_date_time !== null && end_date_time !== null
                ? `AND time_created:: timestamptz between '${start_date_time}' :: timestamptz and '${end_date_time}':: timestamptz`
                : ""
        }
        ${sort_key ? `ORDER BY ${sort_key}` : ""}
        ${sort_key && sort_order ? sort_order : ""}
        ${page > -1 && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ""}
    `,
            [user_id]
        );
    },

    get_space_count: ({
        user_id,
        keyword,
        creator_name,
        company_name,
        privacy_level,
        start_date_time,
        end_date_time,
        attribute,
    }) =>
        pool.query(
            `
        SELECT count(id) AS total_count 
        FROM (
            SELECT SL.*
            FROM get_accessible_space_list($1) AS SL
            ${attribute ? `INNER JOIN` : `LEFT OUTER JOIN`} (
              SELECT space_id, string_agg(path, ' | ' ORDER BY path) AS attributes
                  FROM
                  (
                      SELECT SG.space_id, PT.id AS group_id, PT.path AS path
                      FROM space_group AS SG
                      JOIN (
                          WITH RECURSIVE nodes_cte(id, name, parent_id, level, path) AS (
                              SELECT GR.id, GR.name, GR.parent_id, GR.level, GR.name::TEXT AS path
                              FROM groups AS GR
                              WHERE GR.parent_id IS NULL
                          
                              UNION ALL
                              
                              SELECT GR.id, GR.name, GR.parent_id, GR.level, (ND.path || '>' || GR.name::TEXT) 
                              FROM nodes_cte AS ND, groups AS GR
                              WHERE GR.parent_id = ND.id
                          )
                          SELECT * FROM nodes_cte AS PT
                      ) AS PT
                          ON PT.id = SG.group_id
                      ${attribute ? ` WHERE group_id = '${attribute}' ` : ""}
                  ) AS INNER_TABLE
                  GROUP BY space_id
              ) AS GP
                ON SL.id = GP.space_id
              WHERE 1=1
        ) AS INNER_TABLE
        WHERE 1=1
        ${
            keyword
                ? `AND
            (LOWER(title) LIKE LOWER('%${keyword}%') OR
            LOWER(description) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${
            creator_name
                ? `AND
            (LOWER(first_name) LIKE LOWER('%${creator_name}%') OR
            LOWER(last_name) LIKE LOWER('%${creator_name}%')
            )`
                : ""
        }
        ${
            company_name
                ? `AND
            LOWER(company_name) LIKE LOWER('%${company_name}%')`
                : ""
        }
        ${privacy_level ? `AND privacy_level = '${privacy_level}'` : ""}
        ${
            start_date_time !== null && end_date_time !== null
                ? `AND time_created :: timestamptz between '${start_date_time}':: timestamptz and '${end_date_time}':: timestamptz`
                : ""
        }
    `,
            [user_id]
        ),

    get_attributed_space_list: ({
        user_id,
        keyword,
        creator_name,
        company_name,
        privacy_level,
        duration,
        attribute,
        sort_key,
        sort_order,
        page,
        limit,
    }) => {
        return pool.query(
            `
        SELECT SL.*, PL.attributes
        FROM get_accessible_space_list($1) AS SL
        JOIN (
            SELECT space_id, string_agg(path, ' | ' ORDER BY path) AS attributes
            FROM
            (
                SELECT SG.space_id, PT.id AS group_id, PT.path AS path
                FROM space_group AS SG
                JOIN (
                    WITH RECURSIVE nodes_cte(id, name, parent_id, level, path) AS (
                        SELECT GR.id, GR.name, GR.parent_id, GR.level, GR.name::TEXT AS path
                        FROM groups AS GR
                        WHERE GR.parent_id IS NULL
                    
                        UNION ALL
                        
                        SELECT GR.id, GR.name, GR.parent_id, GR.level, (ND.path || '>' || GR.name::TEXT) 
                        FROM nodes_cte AS ND, groups AS GR
                        WHERE GR.parent_id = ND.id
                    )
                    SELECT * FROM nodes_cte AS PT
                ) AS PT
                    ON PT.id = SG.group_id
                ${attribute ? ` WHERE group_id = '${attribute}' ` : ""}
            ) AS INNER_TABLE
            GROUP BY space_id
        ) AS PL
            ON PL.space_id = SL.id
        WHERE 1=1
        ${
            keyword
                ? `AND
            (LOWER(title) LIKE LOWER('%${keyword}%') OR
            LOWER(description) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${
            creator_name
                ? `AND
            (LOWER(first_name) LIKE LOWER('%${creator_name}%') OR
            LOWER(last_name) LIKE LOWER('%${creator_name}%')
            )`
                : ""
        }
        ${
            company_name
                ? `AND
            LOWER(company_name) LIKE LOWER('%${company_name}%')`
                : ""
        }
        ${privacy_level ? `AND privacy_level = '${privacy_level}'` : ""}
        ${
            duration != null
                ? `AND EXTRACT(EPOCH FROM ((now()AT TIME ZONE 'UTC+0') - (time_created AT TIME ZONE 'UTC+0'))) < ${duration} * 60`
                : ""
        }
        ${sort_key ? `ORDER BY ${sort_key}` : ""}
        ${sort_key && sort_order ? sort_order : ""}
        ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ""}
    `,
            [user_id]
        );
    },

    get_attributed_space_count: ({
        user_id,
        keyword,
        creator_name,
        company_name,
        privacy_level,
        duration,
        attribute,
    }) =>
        pool.query(
            `
        SELECT count(id) AS total_count 
        FROM (
            SELECT SL.*, PL.attributes
            FROM get_accessible_space_list($1) AS SL
            JOIN (
                SELECT space_id, string_agg(path, ' | ' ORDER BY path) AS attributes
                FROM
                (
                    SELECT SG.space_id, PT.id AS group_id, PT.path AS path
                    FROM space_group AS SG
                    JOIN (
                        WITH RECURSIVE nodes_cte(id, name, parent_id, level, path) AS (
                            SELECT GR.id, GR.name, GR.parent_id, GR.level, GR.name::TEXT AS path
                            FROM groups AS GR
                            WHERE GR.parent_id IS NULL
                        
                            UNION ALL
                            
                            SELECT GR.id, GR.name, GR.parent_id, GR.level, (ND.path || '>' || GR.name::TEXT) 
                            FROM nodes_cte AS ND, groups AS GR
                            WHERE GR.parent_id = ND.id
                        )
                        SELECT * FROM nodes_cte AS PT
                    ) AS PT
                        ON PT.id = SG.group_id
                    ${attribute ? ` WHERE group_id = '${attribute}' ` : ""}
                ) AS INNER_TABLE
                GROUP BY space_id
            ) AS PL
                ON PL.space_id = SL.id
        ) AS INNER_TABLE
        WHERE 1=1
        ${
            keyword
                ? `AND
            (LOWER(title) LIKE LOWER('%${keyword}%') OR
            LOWER(description) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${
            creator_name
                ? `AND
            (LOWER(first_name) LIKE LOWER('%${creator_name}%') OR
            LOWER(last_name) LIKE LOWER('%${creator_name}%')
            )`
                : ""
        }
        ${
            company_name
                ? `AND
            LOWER(company_name) LIKE LOWER('%${company_name}%')`
                : ""
        }
        ${privacy_level ? `AND privacy_level = '${privacy_level}'` : ""}
        ${
            duration != null
                ? `AND EXTRACT(EPOCH FROM (now() - time_created)) < ${duration} * 60`
                : ""
        }
    `,
            [user_id]
        ),

    get_content_list: ({
        user_id,
        type,
        keyword,
        privacy_level,
        duration,
        company_name,
        creator_name,
        sort_key,
        sort_order,
        page,
        limit,
        isExceptNote,
    }) => {
        return pool.query(
            `
            SELECT * 
            FROM get_accessible_content_list($1)
            WHERE type != 'audio' 
            ${
                creator_name
                    ? `AND LOWER(creator_name) = LOWER('${creator_name}')`
                    : ""
            }
            ${type ? `AND LOWER(type) = LOWER('${type}')` : ""}
            ${isExceptNote ? `AND LOWER(type) != LOWER('note')` : ""}
            ${
                keyword
                    ? `AND
                (LOWER(title) LIKE LOWER('%${keyword}%') OR
                LOWER(description) LIKE LOWER('%${keyword}%'))`
                    : ""
            }
            ${
                privacy_level
                    ? `AND LOWER(privacy_level) = LOWER('${privacy_level}')`
                    : ""
            }
            ${
                duration != null
                    ? `AND EXTRACT(EPOCH FROM (now() - time_created)) < ${duration} * 60`
                    : ""
            }
            ${
                company_name
                    ? `AND
                LOWER(company_name) LIKE LOWER('%${company_name}%')`
                    : ""
            }
            ${sort_key ? `ORDER BY ${sort_key}` : ""}
            ${sort_key && sort_order ? sort_order : ""}
            ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ""}
        `,
            [user_id]
        );
    },

    get_content_count: ({
        user_id,
        type,
        keyword,
        privacy_level,
        duration,
        company_name,
        creator_name,
        isExceptNote,
    }) => {
        return pool.query(
            `
            SELECT count(id) AS total_count 
            FROM (
                SELECT * FROM get_accessible_content_list($1)
                WHERE type != 'audio' 
                ${
                    creator_name
                        ? `AND LOWER(creator_name) = LOWER('${creator_name}')`
                        : ""
                }
                ${type ? `AND type = '${type}'` : ""}
                ${isExceptNote ? `AND LOWER(type) != LOWER('note')` : ""}
                ${
                    keyword
                        ? `AND
                    (LOWER(title) LIKE LOWER('%${keyword}%') OR
                    LOWER(description) LIKE LOWER('%${keyword}%'))`
                        : ""
                }
                ${privacy_level ? `AND privacy_level = '${privacy_level}'` : ""}
                ${
                    duration != null
                        ? `AND EXTRACT(EPOCH FROM (now() - time_created)) < ${duration} * 60`
                        : ""
                }
                ${
                    company_name
                        ? `AND
                    LOWER(company_name) LIKE LOWER('%${company_name}%')`
                        : ""
                }
            ) AS INNER_TABLE
        `,
            [user_id]
        );
    },

    get_bundle_recipe_content_list: ({
        user_id,
        type,
        keyword,
        privacy_level,
        duration,
        company_name,
        creator_name,
        sort_key,
        sort_order,
        page,
        limit,
    }) => {
        return pool.query(
            `
        SELECT id, type, title, description, thumbnail_url, creator_id, first_name, last_name, profile_url, time_created, null AS time_updated, privacy_level, size, url, 
            company_name,
            like_count, download_count, comment_count
        FROM get_accessible_resource_list($1)
        WHERE type != '3da_meta' AND type != 'quick_capture' AND type != 'note' AND type != 'audio' 
            ${
                creator_name
                    ? `AND LOWER(creator_name) = LOWER('${creator_name}')`
                    : ""
            }
            ${type ? `AND LOWER(type) = LOWER('${type}')` : ""}
            ${
                keyword
                    ? `AND
                (LOWER(title) LIKE LOWER('%${keyword}%') OR
                LOWER(description) LIKE LOWER('%${keyword}%'))`
                    : ""
            }
            ${
                privacy_level
                    ? `AND LOWER(privacy_level) = LOWER('${privacy_level}')`
                    : ""
            }
            ${
                duration != null
                    ? `AND EXTRACT(EPOCH FROM (now() - time_created)) < ${duration} * 60`
                    : ""
            }
            ${
                company_name
                    ? `AND
                LOWER(company_name) LIKE LOWER('%${company_name}%')`
                    : ""
            }
            ${sort_key ? `ORDER BY ${sort_key}` : ""}
            ${sort_key && sort_order ? sort_order : ""}
            ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ""}
        `,
            [user_id]
        );
    },

    get_bundle_recipe_content_count: ({
        user_id,
        type,
        keyword,
        privacy_level,
        duration,
        company_name,
        creator_name,
    }) => {
        return pool.query(
            `
            SELECT count(id) AS total_count 
            FROM (
                SELECT id
                FROM get_accessible_resource_list($1)
                WHERE type != '3da_meta' AND type != 'quick_capture' AND type != 'note' AND type != 'audio'
                ${
                    creator_name
                        ? `AND LOWER(creator_name) = LOWER('${creator_name}')`
                        : ""
                }
                ${type ? `AND LOWER(type) = LOWER('${type}')` : ""}
                ${
                    keyword
                        ? `AND
                    (LOWER(title) LIKE LOWER('%${keyword}%') OR
                    LOWER(description) LIKE LOWER('%${keyword}%'))`
                        : ""
                }
                ${
                    privacy_level
                        ? `AND LOWER(privacy_level) = LOWER('${privacy_level}')`
                        : ""
                }
                ${
                    duration != null
                        ? `AND EXTRACT(EPOCH FROM (now() - time_created)) < ${duration} * 60`
                        : ""
                }
                ${
                    company_name
                        ? `AND
                    LOWER(company_name) LIKE LOWER('%${company_name}%')`
                        : ""
                }
            ) AS INNER_TABLE
        `,
            [user_id]
        );
    },

    get_space_assigned_groups: (space_id) =>
        pool.query(`
        SELECT group_id
        FROM space_group
        WHERE space_id = $1
        ORDER BY group_id;`,
            [space_id]
        ),

    get_guide_list: ({
        user_id,
        type,
        keyword,
        creator_name,
        privacy_level,
        page,
        limit,
    }) =>
        pool.query(
            `
        SELECT * 
        FROM get_accessible_guide_list($1)
        WHERE 1=1
        ${type ? `AND type = '${type}'` : ""}
        ${
            keyword
                ? `AND
            (LOWER(title) LIKE LOWER('%${keyword}%') OR
            LOWER(description) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${
            creator_name
                ? `AND
            (LOWER(first_name) LIKE LOWER('%${keyword}%') OR
            LOWER(last_name) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${privacy_level ? `AND privacy_level = '${privacy_level}'` : ""}
        ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ""}
    `,
            [user_id]
        ),

    get_guide_count: ({
        user_id,
        type,
        keyword,
        creator_name,
        privacy_level,
    }) =>
        pool.query(
            `
        SELECT count(id) AS total_count 
        FROM (
            SELECT * FROM get_accessible_guide_list($1)
        ) AS INNER_TABLE
        WHERE 1=1
        ${type ? `AND type = '${type}'` : ""}
        ${
            keyword
                ? `AND
            (LOWER(title) LIKE LOWER('%${keyword}%') OR
            LOWER(description) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${
            creator_name
                ? `AND
            (LOWER(first_name) LIKE LOWER('%${keyword}%') OR
            LOWER(last_name) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${privacy_level ? `AND privacy_level = '${privacy_level}'` : ""}
    `,
            [user_id]
        ),

    get_resource_list: ({
        user_id,
        type,
        keyword,
        creator_name,
        privacy_level,
        sort_key,
        sort_order,
        page,
        limit,
    }) => {
        return pool.query(
            `
        SELECT * 
        FROM get_accessible_resource_list($1)
        WHERE 1=1
        ${type ? `AND type = '${type}'` : ""}
        ${
            keyword
                ? `AND
            (LOWER(title) LIKE LOWER('%${keyword}%') OR
            LOWER(description) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${
            creator_name
                ? `AND
            (LOWER(first_name) LIKE LOWER('%${keyword}%') OR
            LOWER(last_name) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${privacy_level ? `AND privacy_level = '${privacy_level}'` : ""}
        ${sort_key ? `ORDER BY ${sort_key}` : ""}
        ${sort_key && sort_order ? sort_order : ""}
        ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ""}
    `,
            [user_id]
        );
    },

    get_resource_count: ({
        user_id,
        type,
        keyword,
        creator_name,
        privacy_level,
    }) =>
        pool.query(
            `
        SELECT count(id) AS total_count 
        FROM (
            SELECT * FROM get_accessible_resource_list($1)
        ) AS INNER_TABLE
        WHERE 1=1
        ${type ? `AND type = '${type}'` : ""}
        ${
            keyword
                ? `AND
            (LOWER(title) LIKE LOWER('%${keyword}%') OR
            LOWER(description) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${
            creator_name
                ? `AND
            (LOWER(first_name) LIKE LOWER('%${keyword}%') OR
            LOWER(last_name) LIKE LOWER('%${keyword}%')
            )`
                : ""
        }
        ${privacy_level ? `AND privacy_level = '${privacy_level}'` : ""}
    `,
            [user_id]
        ),

    get_resource_data_by_id: (id) =>
        pool.query(
            `
      SELECT R.*, RG.attributes
      FROM(SELECT 
      RS.id, RS.title, RS.description, PL.level AS privacy_level, RS.time_created,
      CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.id, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
      CASE WHEN max(DL.download_count) IS NOT NULL THEN max(DL.download_count) ELSE 0 END AS download_count,
      CASE WHEN max(RL.like_count) IS NOT NULL THEN max(RL.like_count) ELSE 0 END AS like_count,
      CASE WHEN max(RC.comment_count) IS NOT NULL THEN max(RC.comment_count) ELSE 0 END AS comment_count,
      US.id AS creator_id, US.last_name, US.first_name, CT.name as type, RS.size, RS.id as resource_id
      FROM resource AS RS
      JOIN users AS US
      ON RS.updator_id = US.id
      LEFT OUTER JOIN (
          SELECT resource_id, count(id) AS download_count
              FROM resource_down
              GROUP BY resource_id
      ) AS DL
      ON RS.id = DL.resource_id
      LEFT OUTER JOIN (
          SELECT resource_id, count(id) AS like_count
          FROM resource_like
          GROUP BY resource_id
      ) AS RL
      ON RS.id = RL.resource_id
      LEFT OUTER JOIN (
      SELECT resource_id, count(id) AS comment_count
      FROM resource_comment
      GROUP BY resource_id
      ) AS RC
      ON RS.id = RC.resource_id
      LEFT OUTER JOIN (
          SELECT id, name
          FROM content_type
          ) AS CT
      ON RS.type = CT.id
      JOIN privacy_level AS PL
          ON PL.id = RS.privacy_level
      WHERE RS.id = $1
      GROUP BY RS.id, US.id, CT.name, PL.level) AS R
      LEFT OUTER JOIN (SELECT RG.resource_id,RG.attributes::text[]
        from (SELECT resource_id, array_agg(path ORDER BY path) AS attributes
              FROM
              (
                  SELECT RG.resource_id, PT.id AS group_id, PT.path AS path
                  FROM resource_group AS RG
                  JOIN (
                      WITH RECURSIVE nodes_cte(id, name, parent_id, level, path) AS (
                          SELECT GR.id, GR.name, GR.parent_id, GR.level, GR.name::TEXT AS path
                          FROM groups AS GR
                          WHERE GR.parent_id IS NULL
                      
                          UNION ALL
                          
                          SELECT GR.id, GR.name, GR.parent_id, GR.level, (ND.path || '|' || GR.name::TEXT) 
                          FROM nodes_cte AS ND, groups AS GR
                          WHERE GR.parent_id = ND.id
                      )
                      SELECT * FROM nodes_cte AS PT
                  ) AS PT
                      ON PT.id = RG.group_id
              ) AS INNER_TABLE
              GROUP BY resource_id )AS RG
              WHERE RG.resource_id = $1
              ) AS RG
      ON RG.resource_id = R.id
            `,
            [id]
        ),
    get_bundle_resource_data_by_id: (id) => {
        return pool.query(
            `
      SELECT
        bc.id,
        ct.name as type,
        bc.title,
        bc.description,
        bc.creator_id,
        bc.time_created,
        bc.company_id,
        bc.privacy_level,
        bc.version,
        bc.thumbnail_url,
        RG.attributes
      FROM
        bundle_content AS bc
      INNER JOIN content_type ct
      ON bc.type = ct.id
      LEFT OUTER JOIN (SELECT RG.resource_id,RG.attributes::text[]
        from (SELECT resource_id, array_agg(path ORDER BY path) AS attributes
              FROM
              (
                  SELECT RG.resource_id, PT.id AS group_id, PT.path AS path
                  FROM resource_group AS RG
                  JOIN (
                      WITH RECURSIVE nodes_cte(id, name, parent_id, level, path) AS (
                          SELECT GR.id, GR.name, GR.parent_id, GR.level, GR.name::TEXT AS path
                          FROM groups AS GR
                          WHERE GR.parent_id IS NULL
                      
                          UNION ALL
                          
                          SELECT GR.id, GR.name, GR.parent_id, GR.level, (ND.path || '|' || GR.name::TEXT) 
                          FROM nodes_cte AS ND, groups AS GR
                          WHERE GR.parent_id = ND.id
                      )
                      SELECT * FROM nodes_cte AS PT
                  ) AS PT
                      ON PT.id = RG.group_id
              ) AS INNER_TABLE
              GROUP BY resource_id )AS RG
              WHERE RG.resource_id = $1
              ) AS RG
              ON RG.resource_id = bc.id
      where bc.id = $1
            `,
            [id]
        );
    },
    get_bundle_sub_content_by_id: (id) =>
        pool.query(
            `
      SELECT
        r.title,
        ct. "name" as type,
        sc.bundle_id,
        sc.resource_id as id,
        sc.description
      FROM
        sub_content AS sc
        INNER JOIN resource AS r ON r.id = sc.resource_id
        INNER JOIN content_type AS ct ON r. "type" = ct.id
      WHERE
        sc.bundle_id = $1
      ORDER BY sequence asc
      `,
            [id]
        ),
    delete_resource: (id) =>
        pool.query("DELETE FROM resource WHERE id = $1", [id]),

    delete_space_content: (id) =>
        pool.query("DELETE FROM space_contents WHERE resource_id = $1", [id]),
    modify_resource: ({ title, description, privacy_level, id }) =>
        pool.query(
            "UPDATE resource SET title = $1, description = $2, privacy_level = $3 WHERE id = $4 RETURNING id, thumbnail_name",
            [title, description, privacy_level, id]
        ),
    update_content_thumbnail_name: (id, thumbnail_name) => {
        return pool.query(
            `
          update resource set thumbnail_name = $2 where id=$1
          `,
            [id, thumbnail_name]
        );
    },
    get_group_list: (company_id) =>
        pool.query(
            `
      WITH RECURSIVE subordinates AS (
        SELECT id, parent_id, name, level, 0 as parent_level
        FROM groups
        WHERE
          company_id = $1 AND level = 1
        UNION
          SELECT
            subgroup.id,
            subgroup.parent_id,
            subgroup.name,
            subgroup.level,
            s.level as parent_level
          FROM
            groups subgroup
          INNER JOIN subordinates s ON s.id = subgroup.parent_id
      ) 
      SELECT
        *
      FROM
        subordinates
      ORDER BY level, parent_level, name
      `,
            [company_id]
        ),
    get_group_info: (id) =>
        pool.query(
            `SELECT id, name, description,level, parent_id
      FROM groups
      WHERE id = $1`,
            [id]
        ),
    update_group: (id, name, description) =>
        pool.query(
            "UPDATE groups SET name = $2, description = $3 WHERE id = $1",
            [id, name, description]
        ),
    delete_group: (id) =>
        pool.query("DELETE FROM groups WHERE id = $1 RETURNING *", [id]),
    create_group: (name, description, parent_id, level, company_id) =>
        pool.query(
            "INSERT INTO groups (name, description, parent_id, level, company_id) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [name, description, parent_id, level, company_id]
        ),

    get_product_list: (company_id) =>
        pool.query(
            `
      WITH RECURSIVE subordinates AS (
        SELECT id, parent_id, name, level, 0 as parent_level
        FROM products
        WHERE
          company_id = $1 AND level = 1
        UNION
          SELECT
            subproduct.id,
            subproduct.parent_id,
            subproduct.name,
            subproduct.level,
            s.level as parent_level
          FROM
            products subproduct
          INNER JOIN subordinates s ON s.id = subproduct.parent_id
      ) 
      SELECT
        *
      FROM
        subordinates
      ORDER BY level, parent_level, name
      `,
            [company_id]
        ),
    get_product_info: (id) =>
        pool.query(
            `SELECT id, name, description, level, parent_id
      FROM products
      WHERE id = $1`,
            [id]
        ),
    update_product: (id, name, description) =>
        pool.query(
            "UPDATE products SET name = $2, description = $3 WHERE id = $1",
            [id, name, description]
        ),
    delete_product: (id) =>
        pool.query("DELETE FROM products WHERE id = $1 RETURNING *", [id]),
    create_product: (name, description, parent_id, level, company_id) =>
        pool.query(
            "INSERT INTO products (name, description, parent_id, level, company_id) VALUES ($1, $2, $3, $4, $5) RETURNING id, company_id, name, description,parent_id,level",
            [name, description, parent_id, level, company_id]
        ),
    get_privacy_level: () =>
        pool.query(
            "SELECT id, level, level AS privacy_level, description, sequence FROM privacy_level ORDER BY sequence asc"
        ),
    get_privacy_id: (level) =>
        pool.query(
            "SELECT id FROM privacy_level WHERE UPPER(level) = UPPER($1);",
            [level]
        ),
    get_default_privacy_level: () =>
        pool.query(`
        SELECT id 
        FROM privacy_level
        WHERE level = 'PUBLIC'`),
    delete_company: (id) =>
        pool.query("DELETE FROM company WHERE id = $1", [id]),
    get_modules: () =>
        pool.query(
            `SELECT id, name, description, is_default 
      FROM feature 
      WHERE type = 'MODULE'
      ORDER BY LOWER(name) ASC;`
        ),
    get_company_module: (company_id) =>
        pool.query(
            `
        SELECT 
        CF.feature_id AS id, 
        FT.name, FT.description, FT.is_default
        FROM company_feature AS CF
        JOIN feature AS FT
        ON CF.feature_id = FT.id
        WHERE CF.company_id = $1
        AND FT.type = 'MODULE'
    `,
            [company_id]
        ),
    create_company_feature: (company_id, feature_id) =>
        pool.query(
            `INSERT INTO company_feature (company_id, feature_id) 
            VALUES ($1, $2)
            ON CONFLICT (company_id, feature_id) DO NOTHING;
            `,
            [company_id, feature_id]
        ),

    add_company_module: (
        company_id,
        feature_id,
        alternative_name,
        alternative_sequence
    ) =>
        pool.query(
            `INSERT INTO company_feature (company_id, feature_id, alternative_name, alternative_sequence)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (company_id, feature_id) DO NOTHING
            RETURNING company_id, feature_id;`,
            [company_id, feature_id, alternative_name, alternative_sequence]
        ),

    delete_company_module: (company_id) =>
        pool.query(
            `DELETE FROM company_feature
            WHERE company_id = $1`,
            [company_id]
        ),

    set_company_default_permissions: (company_id) =>
        pool.query(
            `INSERT INTO permission (company_id, feature_id, role_id)
            SELECT CF.company_id, CF.feature_id, RL.id
            FROM role AS RL
            JOIN company_feature AS CF
                ON CF.company_id = RL.company_id
            JOIN feature AS FT
                ON FT.id = CF.feature_id
            WHERE FT.is_default AND RL.company_id = $1;`,
            [company_id]
        ),

    get_company_manager_assignable_users: (
        user_id,
        company_id,
        limit,
        keyword
    ) =>
        pool.query(
            `
        SELECT id, email, first_name, last_name, profile_url
        FROM users
        WHERE
            id not in ($1) and
            company_id = $2 and
            is_company_admin = false and
            (LOWER(first_name) like LOWER('%${keyword}%') OR
            LOWER(last_name) like LOWER('%${keyword}%') OR
            LOWER(email) like LOWER('%${keyword}%'))
        LIMIT $3
        `,
            [user_id, company_id, limit]
        ),
    create_company: (
        name,
        description,
        logo_url,
        plan_id,
        time_from,
        time_to
    ) =>
        pool.query(
            `INSERT INTO company (name, description, logo_url, plan_id, time_from, time_to)
       SELECT $1 as name,
              $2 as description,
              $3 as logo_url,
              $4 as plan_id,
              $5 as time_from,
              $6 as time_to
      RETURNING *`,
            [name, description, logo_url, plan_id, time_from, time_to]
        ),
    update_company_info: (
        company_id,
        name,
        description,
        logo_url,
        plan_id,
        time_from,
        time_to,
        is_allow_onprem_function
    ) =>
        pool.query(
            `UPDATE company as c
       SET name = $2, description = $3, logo_url = $4, plan_id = $5, time_from=$6, time_to=$7, is_onprem=$8
       WHERE c.id = $1
       returning *`,
            [
                company_id,
                name,
                description,
                logo_url,
                plan_id,
                time_from,
                time_to,
                is_allow_onprem_function,
            ]
        ),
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
            "INSERT INTO guide (type, title, description, creator_id, time_created, company_id, privacy_level, thumbnail_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *",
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
    create_guide_from_zinnostudio: ({
        guide_id,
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
            "INSERT INTO guide (id, type, title, description, creator_id, time_created, company_id, privacy_level, thumbnail_url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *",
            [
                guide_id,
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
            "INSERT INTO step (guide_id, title, description, sequence, expected_time) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [guide_id, title, description, sequence, expected_time]
        ),
    create_task: (step_id, type, title, description, sequence, is_mandatory) =>
        pool.query(
            "INSERT INTO task (step_id, type, title, description, sequence, is_mandatory) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
            [step_id, type, title, description, sequence, is_mandatory]
        ),
    create_task_action: (task_id, title, description, sequence) =>
        pool.query(
            "INSERT INTO task_action (task_id, title, description, sequence) VALUES ($1, $2, $3, $4) RETURNING *",
            [task_id, title, description, sequence]
        ),
    create_resource: ({
        updator_id,
        type,
        title,
        description,
        company_id,
        privacy_level,
        file_name,
        size,
        folder,
        thumbnail_name,
    }) => {
        return pool.query(
            `INSERT INTO resource
                (
                updator_id,
                type,
                title,
                description,
                company_id,
                privacy_level,
                file_name,
                size,
                folder,
                thumbnail_name)
            SELECT $1 as updator_id, 
                CT.id as type, 
                $3 as title, 
                $4 as description, 
                $5 as company_id, 
                $6 as privacy_level, 
                $7 as file_name, 
                $8 as size, 
                $9 as folder, 
                $10 as thumbnail_name
            FROM   content_type AS CT 
            WHERE CT.name = $2
            returning id`,
            [
                updator_id,
                type,
                title,
                description,
                company_id,
                privacy_level,
                file_name,
                size,
                folder,
                thumbnail_name,
            ]
        );
    },
    update_resource_fileupload: (id, file_name, thumbnail_name) => {
        return pool.query(
            `UPDATE resource
      SET file_name = $2,
          thumbnail_name = $3
      WHERE id = $1`,
            [id, file_name, thumbnail_name]
        );
    },
    create_guide_attach: (guide_id, attached_resource_id, title) =>
        pool.query(
            "INSERT INTO guide_attach (guide_id, attached_resource_id, title) VALUES ($1, $2, $3)",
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
            "INSERT INTO step_attach (step_id, attached_resource_id, title, attached_guide_id, attach_option) VALUES ($1, $2, $3, $4, $5)",
            [
                step_id,
                attached_resource_id,
                title,
                attached_guide_id,
                attach_option,
            ]
        ),
    create_task_attach: (
        task_id,
        attached_resource_id,
        title,
        attached_guide_id,
        attach_option
    ) =>
        pool.query(
            "INSERT INTO task_attach (task_id, attached_resource_id, title, attached_guide_id, attach_option) VALUES ($1, $2, $3, $4, $5)",
            [
                task_id,
                attached_resource_id,
                title,
                attached_guide_id,
                attach_option,
            ]
        ),
    create_warning: (guide_id, description) =>
        pool.query(
            "INSERT INTO warning (guide_id, description) VALUES ($1, $2) RETURNING *",
            [guide_id, description]
        ),
    create_warning_attach: (warning_id, attached_resource_id, title) =>
        pool.query(
            "INSERT INTO warning_attach (warning_id, attached_resource_id, title) VALUES ($1, $2, $3)",
            [warning_id, attached_resource_id, title]
        ),
    delete_guide: (id) => pool.query("DELETE FROM guide WHERE id = $1", [id]),
    delete_guide_attach: (id) =>
        pool.query("DELETE FROM guide_attach WHERE guide_id = $1", [id]),
    delete_warning_attach: (id) =>
        pool.query("DELETE FROM warning_attach WHERE warning_id = $1", [id]),
    delete_step: (id) =>
        pool.query("DELETE FROM step WHERE guide_id = $1", [id]),
    modify_guide: ({
        type,
        title,
        description,
        creator_id,
        company_id,
        privacy_level,
        thumbnail_path,
        id,
    }) =>
        pool.query(
            "UPDATE guide SET type = $1, title = $2, description = $3, creator_id = $4, company_id = $5, privacy_level = $6, thumbnail_url = $7 WHERE id = $8 returning id",
            [
                type,
                title,
                description,
                creator_id,
                company_id,
                privacy_level,
                thumbnail_path,
                id,
            ]
        ),
    modify_warning: (guide_id, description) =>
        pool.query("UPDATE warning SET description = $2 WHERE guide_id = $1", [
            guide_id,
            description,
        ]),
    get_tool_type: () =>
        pool.query(`
    SELECT 
      TT.id, TT.title, 
      CONCAT(RS.folder, '/', RS.title, '/', RS.file_name) AS url
    FROM tool_type AS TT
    LEFT OUTER JOIN resource AS RS ON RS.id = resource_id
    ORDER BY TT.id
  `),
    get_tools: () => pool.query("SELECT * FROM tool"),
    create_guide_tool: (guide_id, tool_id, title) =>
        pool.query(
            "INSERT INTO guide_tool (guide_id, tool_id, title) VALUES ($1, $2, $3)",
            [guide_id, tool_id, title]
        ),
    delete_guide_tool: (guide_id) =>
        pool.query("DELETE FROM guide_tool WHERE guide_id = $1", [guide_id]),

    get_ar_guide_uuid: (guide_id) =>
        pool.query(
            `
    SELECT 
    RS.id, 0 AS attach_option
    FROM guide_attach AS GA
    JOIN resource AS RS
      ON GA.attached_resource_id = RS.id
    WHERE GA.guide_id = $1
  `,
            [guide_id]
        ),
    get_my_guides_list: (user_id) =>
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
      ON GH2.guide_id = GH.guide_id AND GH.time_updated < GH2.time_updated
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
    get_favorite_guides_list: (user_id) =>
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
        ON GH2.guide_id = GH.guide_id AND GH.time_updated < GH2.time_updated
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
    get_assigned_guides_list: (user_id) =>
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
    get_guide_detail: (guide_id) =>
        pool.query(
            `
            SELECT
            GD.id, MAX(CT.name) AS type, GD.title, GD.description, GD.time_created, GD.privacy_level, GD.company_id, max(GD.thumbnail_url) AS thumbnail_url,
              max(US.first_name) AS first_name, max(US.last_name) AS last_name, US.id AS creator_id,
              max(GH.version) AS version, max(GH.time_updated) AS time_updated,
              max(ST.guide_time) guide_time, max(ST.step_count) AS step_count,
              CASE WHEN max(DL.download_count) IS NOT NULL THEN max(DL.download_count) ELSE 0 END AS download_count,
              CASE WHEN max(GL.like_count) IS NOT NULL THEN max(GL.like_count) ELSE 0 END AS like_count,
              CASE WHEN max(GC.comment_count) IS NOT NULL THEN max(GC.comment_count) ELSE 0 END AS comment_count
            FROM guide AS GD
            JOIN users AS US
              ON GD.creator_id = US.id
            LEFT OUTER JOIN (
              SELECT guide_id, count(id) AS download_count
              FROM guide_download
              GROUP BY guide_id
            ) AS DL
            ON GD.id = DL.guide_id
            LEFT OUTER JOIN (
              SELECT guide_id, count(id) AS like_count
              FROM guide_like
              GROUP BY guide_id
            ) AS GL
            ON GD.id = GL.guide_id
            LEFT OUTER JOIN (
              SELECT guide_id, count(id) AS comment_count
              FROM guide_comment
              GROUP BY guide_id
            ) AS GC
            ON GD.id = GC.guide_id
            LEFT OUTER JOIN guide_history AS GH
              ON GD.id = GH.guide_id
            LEFT OUTER JOIN guide_history AS GH2
              ON GH2.guide_id = GH.guide_id AND GH.time_updated < GH2.time_updated
            LEFT OUTER JOIN (
              SELECT guide_id, count(id) AS step_count, sum(expected_time) AS guide_time
              FROM step
              WHERE guide_id = $1
              GROUP BY guide_id
            ) AS ST
              ON GD.id = ST.guide_id
          JOIN content_type AS CT
              ON GD.type = CT.id
            WHERE GD.id = $1
            AND GH2.id IS NULL
            GROUP BY GD.id, US.id
`,
            [guide_id]
        ),
    get_guide_attach: (guide_id) =>
        pool.query(
            `
        SELECT
            ATT.guide_id AS guide_id,
            CASE WHEN ATT.attached_guide_id IS NULL THEN ATT.title ELSE GD.title END AS title,
            CT.name AS type,
            RS.id AS resource_id,
            CASE WHEN ATT.attached_guide_id IS NULL THEN CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) ELSE null END AS url,
            CASE
                WHEN (ATT.attached_guide_id IS NULL AND RS.thumbnail_name IS NOT NULL) THEN CONCAT(RS.folder, '/', RS.id, '/', RS.thumbnail_name)
                WHEN (ATT.attached_guide_id IS NOT NULL AND GD.thumbnail_url IS NOT NULL) THEN GD.thumbnail_url
                ELSE null END AS thumbnail_url,
                GD.id AS sub_guide_id
            FROM guide_attach AS ATT
            LEFT OUTER JOIN resource AS RS
                ON ATT.attached_resource_id = RS.id
            LEFT OUTER JOIN guide AS GD
                ON GD.id = ATT.attached_guide_id
            JOIN content_type AS CT
                ON RS.type = CT.id OR GD.type = CT.id
            WHERE ATT.guide_id = $1
    `,
            [guide_id]
        ),
    get_warning: (guide_id) =>
        pool.query(
            "SELECT guide_id, id, description FROM warning WHERE guide_id = $1",
            [guide_id]
        ),
    get_warning_attach: (guide_id) =>
        pool.query(
            `
    SELECT 
      WN.guide_id AS guide_id,
      ATT.title, 
      CT.name as type, RS.id AS resource_id,
      CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.id, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url
    FROM warning AS WN
    JOIN warning_attach AS ATT
      ON WN.id = ATT.warning_id
    LEFT OUTER JOIN resource AS RS
      ON ATT.attached_resource_id = RS.id
      LEFT OUTER JOIN (
        SELECT id, name
        FROM content_type
      ) AS CT
    ON RS.type = CT.id
    WHERE WN.guide_id = $1
  `,
            [guide_id]
        ),
    get_guide_tool: (guide_id) =>
        pool.query(
            `
    SELECT 
      GT.guide_id AS guide_id,
      CASE WHEN GT.title IS NOT NULL THEN GT.title ELSE TL.title END AS title,
      CT.name as type, RS.id,
      TL.id AS tool_id,
	    TT.title AS tool_type,
      CONCAT(RS.folder, '/', RS.title, '/', RS.file_name) AS url
    FROM guide_tool GT
    LEFT OUTER JOIN tool AS TL
      ON GT.tool_id = TL.id
    LEFT OUTER JOIN tool_type AS TT
      ON TL.type_id = TT.id  
    LEFT OUTER JOIN resource AS RS
      ON TL.resource_id = RS.id
      LEFT OUTER JOIN (
        SELECT id, name
        FROM content_type
      ) AS CT
    ON RS.type = CT.id
    WHERE GT.guide_id = $1
  `,
            [guide_id]
        ),
    get_steps_and_tasks: (guide_id) =>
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
    get_step_attach: (step_id) =>
        pool.query(
            `
    SELECT SA.id, SA.step_id, 
      CASE WHEN SA.title IS NULL THEN
        CASE WHEN SA.attached_resource_id IS NOT NULL THEN RS.title ELSE GD.title END
      ELSE SA.title END AS title,
      CASE WHEN SA.attached_guide_id IS NOT NULL THEN CT.name ELSE null END AS type,
      SA.attached_resource_id AS resource_id, 
      SA.attached_guide_id AS guide_id, SA.attach_option AS step_index,
      CASE WHEN SA.attached_resource_id IS NOT NULL THEN
        CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) ELSE NULL END AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN
        CONCAT(RS.folder, '/', RS.id, '/', RS.thumbnail_name)
        WHEN GD.thumbnail_url IS NOT NULL THEN GD.thumbnail_url
      END AS thumbnail_url
    FROM step_attach AS SA
    LEFT OUTER JOIN resource AS RS
      ON SA.attached_resource_id = RS.id
    LEFT OUTER JOIN guide AS GD
      ON SA.attached_guide_id = GD.id
      LEFT OUTER JOIN (
        SELECT id, name
        FROM content_type
      ) AS CT
    ON RS.type = CT.id
    WHERE SA.step_id = $1
  `,
            [step_id]
        ),
    get_task_attach: (task_id) =>
        pool.query(
            `
    SELECT TA.id, TA.task_id, 
      CASE WHEN TA.title IS NULL THEN
        CASE WHEN TA.attached_resource_id IS NOT NULL THEN RS.title ELSE GD.title END
      ELSE TA.title END AS title,
      CASE WHEN TA.attached_guide_id IS NOT NULL THEN 'GUIDE' ELSE CT.name END AS type,
      TA.attached_resource_id AS resource_id, 
      TA.attached_guide_id AS guide_id, TA.attach_option AS step_index,
      CASE WHEN TA.attached_resource_id IS NOT NULL THEN
        CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) ELSE NULL END AS url,
      CASE WHEN RS.thumbnail_name IS NOT NULL THEN
        CONCAT(RS.folder, '/', RS.id, '/', RS.thumbnail_name)
        WHEN GD.thumbnail_url IS NOT NULL THEN GD.thumbnail_url
      END AS thumbnail_url
    FROM task_attach AS TA
    LEFT OUTER JOIN resource AS RS
      ON TA.attached_resource_id = RS.id
    LEFT OUTER JOIN guide AS GD
      ON TA.attached_guide_id = GD.id
      LEFT OUTER JOIN (
        SELECT id, name
        FROM content_type
      ) AS CT
    ON RS.type = CT.id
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
    get_task_action_for_checklist: (task_id) =>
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
    get_reports_list: (user_id) =>
        pool.query("SELECT * FROM get_report_list() WHERE reporter_id = $1", [
            user_id,
        ]),
    get_reports_list_by_user: (user_id, company_id) =>
        pool.query(
            "SELECT * FROM get_report_list_for_user($1) WHERE company_id = $2",
            [user_id, company_id]
        ),
    get_report_detail: (report_id) =>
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
    get_report_result: (report_id) =>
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
            "INSERT INTO report (guide_id, creator_id, time_start, time_finish) VALUES ($1, $2, $3, $4) RETURNING *",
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
            "INSERT INTO report_result (report_id, step_id, task_id, action_id, time_input, result) VALUES ($1, $2, $3, $4, $5, $6)",
            [report_id, step_id, task_id, action_id, time_input, report_result]
        ),
    create_favorite_guide: (guide_id, user_id) =>
        pool.query(
            "INSERT INTO guide_favorite (guide_id, user_id) VALUES ($1, $2)",
            [guide_id, user_id]
        ),
    delete_favorite_guide: (guide_id, user_id) =>
        pool.query(
            "DELETE FROM guide_favorite WHERE guide_id = $1 AND user_id = $2",
            [guide_id, user_id]
        ),
    get_remote_user_list: (user_id) =>
        pool.query(
            `
    SELECT id, first_name, last_name, title
    FROM users
    WHERE is_support_remote = true 
      AND id != $1
    ORDER BY first_name, last_name, title
  `,
            [user_id]
        ),
    get_user_info: (id) =>
        pool.query(
            `SELECT id, email, first_name, last_name, profile_url FROM users WHERE id = $1`,
            [id]
        ),
    get_user_assigned_groups: (user_id) => {
        return pool.query(
            `  
    SELECT id, name, parent_id, level, path
    FROM (      
    WITH RECURSIVE nodes_cte(id, name, parent_id, level, path) AS (
            SELECT GR.id, GR.name, GR.parent_id, GR.level, GR.name::TEXT AS path
            FROM user_group AS UG
            JOIN groups AS GR
                ON GR.id = UG.group_id
            WHERE UG.user_id = $1
            
            UNION ALL
            
            SELECT GR.id, GR.name, GR.parent_id, GR.level, (GR.name::TEXT || ' | ' || ND.path) 
            FROM nodes_cte AS ND, groups AS GR
            JOIN user_group AS SUG
                ON SUG.group_id = GR.id
            WHERE GR.parent_id = ND.id AND SUG.user_id = $1
    )
    SELECT * FROM nodes_cte AS PT
    ) AS INNER_TABLE
    
    UNION
    
    SELECT id, name, parent_id, level, path
    FROM (
    WITH RECURSIVE nodes_cte(id, name, parent_id, level, path) AS (
            SELECT GR.id, GR.name, GR.parent_id, GR.level, GR.name::TEXT AS path
            FROM user_group AS UG
            JOIN groups AS GR
                ON GR.id = UG.group_id
            WHERE UG.user_id = $1
            
            UNION ALL
            
            SELECT GR.id, GR.name, GR.parent_id, GR.level, (GR.name::TEXT) AS path 
            FROM nodes_cte AS ND, groups AS GR
            WHERE ND.parent_id = GR.id
    )
    SELECT * FROM nodes_cte AS PT
    ) AS INNER_TABLE    
    `,
            [user_id]
        );
    },
    get_admin_user_assigned_groups: (company_id) => {
        return pool.query(
            `WITH RECURSIVE nodes_cte(id, name, parent_id, level, path) AS (
                SELECT GR.id, GR.name, GR.parent_id, GR.level, GR.name::TEXT AS path
                FROM groups AS GR
                WHERE GR.parent_id IS NULL AND company_id = $1
            
                UNION ALL
                
                SELECT GR.id, GR.name, GR.parent_id, GR.level, (ND.path || ' | ' || GR.name::TEXT) 
                FROM nodes_cte AS ND, groups AS GR
                WHERE GR.parent_id = ND.id AND GR.company_id = $1
        )
        SELECT * FROM nodes_cte AS PT    
        `,
            [company_id]
        );
    },
    get_system_default_privacy_level: () =>
        pool.query(
            `SELECT  id, level AS privacy_level, description, sequence, 
            CASE WHEN level = 'PUBLIC' THEN true ELSE false END AS is_default_level
        FROM privacy_level
        WHERE level = 'PUBLIC' OR level = 'PRIVATE'
        ORDER BY sequence;
      `
        ),

    reset_company_space_privacy_level: (company_id) =>
        pool.query(
            `
        DELETE FROM company_space_privacy 
        WHERE company_id = $1
    `,
            [company_id]
        ),

    set_company_space_privacy_level: (company_id, privacy_levels) => {
        let insertBody = "";

        for (let i = 0; i < privacy_levels.length; i++) {
            const privacyLevel = privacy_levels[i];
            insertBody += `('${company_id}','${privacyLevel.id}',${
                privacyLevel.is_default_level
                    ? privacyLevel.is_default_level
                    : false
            })`;

            if (i < privacy_levels.length - 1) {
                insertBody += ",";
            } else {
                insertBody += ";";
            }
        }

        return pool.query(`
            INSERT INTO company_space_privacy (company_id, privacy_level, is_default_level)
            VALUES 
            ${insertBody}
        `);
    },

    reset_company_content_privacy_level: (company_id) =>
        pool.query(
            `
    DELETE FROM company_content_privacy 
    WHERE company_id = $1
    `,
            [company_id]
        ),

    set_company_content_privacy_level: (company_id, privacy_levels) => {
        let insertBody = "";

        for (let i = 0; i < privacy_levels.length; i++) {
            const privacyLevel = privacy_levels[i];
            insertBody += `('${company_id}','${privacyLevel.id}',${
                privacyLevel.is_default_level
                    ? privacyLevel.is_default_level
                    : false
            })`;

            if (i < privacy_levels.length - 1) {
                insertBody += ",";
            } else {
                insertBody += ";";
            }
        }

        return pool.query(`
            INSERT INTO company_content_privacy (company_id, privacy_level, is_default_level)
            VALUES 
            ${insertBody}
        `);
    },

    get_company_space_privacy_level: (company_id) =>
        pool.query(
            `SELECT PL.id, PL.level AS privacy_level, PL.description, PL.sequence, CCP.is_default_level
      FROM company_space_privacy AS CCP
      JOIN privacy_level AS PL
          ON PL.id = CCP.privacy_level
      WHERE company_id = $1
      ORDER BY sequence;
      `,
            [company_id]
        ),
    get_company_content_privacy_level: (company_id) =>
        pool.query(
            `SELECT PL.id, PL.level AS privacy_level, PL.description, PL.sequence, CCP.is_default_level
      FROM company_content_privacy AS CCP
      JOIN privacy_level AS PL
          ON PL.id = CCP.privacy_level
      WHERE company_id = $1
      ORDER BY sequence;
      `,
            [company_id]
        ),
    get_user_group_data_by_user: (user_id) =>
        pool.query(
            `
        SELECT 
            id, group_id
        FROM user_group 
        WHERE user_id = $1
        `,
            [user_id]
        ),
    get_company_roles_by_company_id: (company_id) =>
        pool.query(
            "SELECT id, name, description,is_default FROM role WHERE company_id = $1 ORDER BY name ASC",
            [company_id]
        ),
    get_company_roles_for_managers: (company_id) =>
        pool.query(
            "SELECT id, company_id, name, description FROM role WHERE company_id = $1 ORDER BY id",
            [company_id]
        ),
    create_company_role: ({ company_id, name, description, is_default }) =>
        pool.query(
            "INSERT INTO role (company_id, name, description, is_default) VALUES ($1, $2, $3, $4) RETURNING *",
            [company_id, name, description, is_default]
        ),
    delete_company_role: (id) =>
        pool.query("DELETE FROM role WHERE id = $1", [id]),
    modify_company_role: ({ id, name, description, is_default }) =>
        pool.query(
            "UPDATE role SET name = $2, description = $3, is_default = $4 WHERE id = $1",
            [id, name, description, is_default]
        ),
    delete_company_role_by_company_id: (company_id) =>
        pool.query("DELETE FROM role WHERE company_id = $1", [company_id]),
    get_module_id: (module_name) =>
        pool.query(
            `
      SELECT id FROM feature
      WHERE UPPER(name) = UPPER($1)
        AND type = 'MODULE'
      `,
            [module_name]
        ),
    get_company_features: (company_id) =>
        pool.query(
            `
            SELECT FT.id, FT.parent_id, FT.name, FT.type, FT.is_for_ca
            FROM company_feature AS CF
            JOIN feature AS FT
                ON FT.id = CF.feature_id
            WHERE CF.company_id = $1 AND
                --부모가 없는 노드들은 제외
                (FT.parent_id IN (
                    SELECT FT.id
                    FROM company_feature AS CF
                    JOIN feature AS FT
                        ON FT.id = CF.feature_id
                    WHERE CF.company_id = $1             
                ) OR FT.parent_id IS NULL)
            ORDER BY CF.feature_id;   
    `,
            [company_id]
        ),
    get_company_role_permissions: (company_id) =>
        pool.query(
            `
        SELECT
            RL.company_id, RL.id AS role_id, RL.name AS role_name, FT.id AS feature_id, FT.parent_id AS parent_feature_id, FT.name AS feature_name
        FROM role AS RL
        LEFT JOIN permission AS PM
            ON PM.role_id = RL.id
        LEFT JOIN feature AS FT
            ON FT.id = PM.feature_id
        WHERE RL.company_id = $1
        ORDER BY RL.name, PM.feature_id
    `,
            [company_id]
        ),
    create_role_permission: (company_id, feature_id, role_id) =>
        pool.query(
            "INSERT INTO permission (company_id, feature_id, role_id) VALUES ($1, $2, $3)",
            [company_id, feature_id, role_id]
        ),
    create_role_permissions: (company_id, feature_ids, role_id) => {
        let insertBody = "";

        for (let i = 0; i < feature_ids.length; i++) {
            if (i > 0) {
                insertBody += ",";
            }
            insertBody += `('${company_id}', '${feature_ids[i]}', '${role_id}')`;
        }

        return pool.query(
            `INSERT INTO permission (company_id, feature_id, role_id) VALUES ${insertBody};`
        );
    },
    delete_role_permission: (role_id) =>
        pool.query("DELETE FROM permission WHERE role_id = $1", [role_id]),
    delete_permission_by_company_id: (company_id) =>
        pool.query("DELETE FROM company_feature WHERE company_id = $1", [
            company_id,
        ]),
    check_if_verified_email: (email) =>
        pool.query("SELECT is_email_auth FROM users WHERE email = $1 limit 1", [
            email,
        ]),
    check_if_existed_user: (email) =>
        pool.query(
            "SELECT id, company_id FROM users WHERE email = $1 limit 1",
            [email]
        ),
    verify_user_email: (email) =>
        pool.query("UPDATE users SET is_email_auth = TRUE WHERE email = $1", [
            email,
        ]),
    get_guide_by_group_id: (group_id) =>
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
    get_guide_by_product_id: (product_id) =>
        pool.query(
            `
    SELECT GD.id, GD.title, GD.type, CONCAT(US.first_name, ' ', US.last_name) AS creator
    FROM guide_product AS GG
    LEFT OUTER JOIN guide AS GD
      ON GD.id = GG.guide_id
    LEFT OUTER JOIN users AS US
      ON US.id = GD.creator_id	
    WHERE GG.product_id = $1;
    `,
            [product_id]
        ),
    get_resource_by_group_id: (group_id) =>
        pool.query(
            `
    SELECT RESOURCE_LIST.id, RESOURCE_LIST.title, RESOURCE_LIST.time_created, RESOURCE_LIST.size,
    CT.name AS type, US.first_name, US.last_name, US.profile_url, US.email
    FROM (
        SELECT RG.resource_id AS id, RS.type AS type_id, RS.title, RS.time_created, RS.size, RS.updator_id AS user_id
        FROM resource_group AS RG
        JOIN resource AS RS
            ON RS.id = RG.resource_id
        WHERE RG.group_id = $1
        
        UNION
        
        SELECT RG.resource_id AS id, BC.type AS type_id, BC.title, BC.time_created, null AS size, BC.creator_id AS user_id
        FROM resource_group AS RG
        JOIN bundle_content AS BC
            ON BC.id = RG.resource_id
        WHERE RG.group_id = $1
    ) AS RESOURCE_LIST
    JOIN users AS US
        ON US.id = RESOURCE_LIST.user_id
    JOIN content_type AS CT
        ON CT.id = RESOURCE_LIST.type_id;
  `,
            [group_id]
        ),
    get_resource_by_product_id: (product_id) =>
        pool.query(
            `
    SELECT RS.id, RS.title, CT.name as type, CONCAT(US.first_name, ' ', US.last_name) AS creator
    FROM resource_product AS RG
    LEFT OUTER JOIN resource AS RS
      ON RS.id = RG.resource_id
    LEFT OUTER JOIN users AS US
      ON US.id = RS.updator_id
      LEFT OUTER JOIN (
        SELECT id, name
        FROM content_type
      ) AS CT
    ON RS.type = CT.id
    WHERE RG.product_id = $1;
    `,
            [product_id]
        ),
    get_group_by_product_id: (product_id) =>
        pool.query(
            `SELECT id, name, path, group_id
      FROM get_product_group_list($1);
    `,
            [product_id]
        ),
    create_product_group: (product_id, group_id) =>
        pool.query(
            "INSERT INTO group_product (product_id, group_id) VALUES ($1, $2)",
            [product_id, group_id]
        ),
    delete_product_group: (product_id) =>
        pool.query("DELETE FROM group_product WHERE product_id = $1", [
            product_id,
        ]),

    get_hierarchy_by_group_id: (group_id) =>
        pool.query(
            `WITH RECURSIVE rec AS (
            SELECT id, parent_id, name, 0 AS level
            FROM groups
            WHERE id = $1
        UNION ALL
            SELECT e.id, e.parent_id, e.name, rec.level + 1 AS level
            FROM groups e
            JOIN rec ON e.id = rec.parent_id
      )
      SELECT
      STRING_AGG(name,' > ' ORDER BY level DESC) AS path
      FROM rec
      order by path;
  `,
            [group_id]
        ),
    get_user_by_group_id: (group_id) =>
        pool.query(
            `
        SELECT UG.id AS group_id, UG.id, US.id as user_id, US.first_name, US.last_name, US.email, US.profile_url,
            RL.name as role_name
        FROM user_group AS UG
        LEFT OUTER JOIN users AS US
            ON US.id = UG.user_id
        LEFT OUTER JOIN user_role AS UR
            ON UR.user_id = US.id
        LEFT OUTER JOIN role AS RL
            ON RL.id = UR.role_id
        WHERE UG.group_id = $1
  `,
            [group_id]
        ),
    get_user_list_by_company_id: (company_id) => {
        let whereQuery = `US.company_id = '${company_id}' `;

        if (company_id === "null") {
            whereQuery = `US.company_id is null `;
        }
        return pool.query(
            `
            SELECT 
            US.id, US.email, CONCAT(US.first_name, ' ', US.last_name) AS name, US.profile_url, US.is_company_admin, US.is_system_admin, US.is_banned,
            RL.id AS role_id, RL.name AS role_name,UG.group_id
            FROM users AS US
            LEFT JOIN user_role AS UR ON UR.user_id = US.id
            LEFT JOIN role AS RL ON UR.role_id = RL.id
            LEFT JOIN user_group AS UG ON UG.user_id = US.id
            WHERE ` +
                whereQuery +
                `
            ORDER BY LOWER(US.first_name) ASC
            `
        );
    },
    get_all_users_list: () =>
        pool.query(`
      SELECT 
      US.id, US.email, CONCAT(US.first_name, ' ', US.last_name) AS name, US.profile_url, US.is_company_admin, US.is_system_admin, US.is_banned,
      RL.id AS role_id, RL.name AS role_name
      FROM users AS US
      LEFT JOIN user_role AS UR ON UR.user_id = US.id
      LEFT JOIN role AS RL ON UR.role_id = RL.id
      ORDER BY LOWER(US.first_name) ASC
    `),
    get_assignable_user_list: (
        user_id,
        privacy_level_text,
        group_id,
        limit,
        keyword
    ) => {
        return pool.query(
            `
        SELECT id, first_name, last_name, email, profile_url
        FROM
        get_assignable_user_list($1, $2, ${group_id})
        WHERE 
            LOWER(first_name) like LOWER('%${keyword}%') OR
            LOWER(last_name) like LOWER('%${keyword}%') OR
            LOWER(email) like LOWER('%${keyword}%')
        LIMIT $3
        `,
            [user_id, privacy_level_text, limit]
        );
    },
    get_guide_group_by_guide_id: (guide_id) =>
        pool.query(
            `
        SELECT 
        GG.group_id
        FROM guide_group AS GG
        WHERE GG.guide_id = $1
        `,
            [guide_id]
        ),
    create_guide_group: (guide_id, group_id) =>
        pool.query(
            "INSERT INTO guide_group (guide_id, group_id) VALUES ($1, $2)",
            [guide_id, group_id]
        ),
    delete_guide_group: (guide_id) =>
        pool.query("DELETE FROM guide_group WHERE guide_id = $1", [guide_id]),
    get_attachable_guide: (privacy_level, company_id, group_id) => {
        return pool.query(
            `SELECT DISTINCT id, * FROM get_attachable_guide_list('${privacy_level}', '${company_id}', array[${group_id}])`
        );
    },
    get_steps_by_guide_id: (guide_id) =>
        pool.query(
            "SELECT id, title, description, sequence FROM step WHERE guide_id = $1",
            [guide_id]
        ),
    get_resource_group_by_resource_id: (resource_id) =>
        pool.query(
            `
    SELECT 
      RG.group_id
    FROM resource_group AS RG
    WHERE RG.resource_id = $1
  `,
            [resource_id]
        ),
    create_resource_group: (resource_id, group_id) =>
        pool.query(
            "INSERT INTO resource_group (resource_id, group_id) VALUES ($1, $2)",
            [resource_id, group_id]
        ),
    create_resource_groups: (resource_id, group_ids_string) => {
        let body = "";
        const group_ids = group_ids_string.split(",");

        for (let i = 0; i < group_ids.length; i++) {
            const group_id = group_ids[i];
            if (i > 0) {
                body += ",";
            }
            body += `('${resource_id}', '${group_id}')`;
        }

        return pool.query(
            `INSERT INTO resource_group (resource_id, group_id) VALUES ${body};`
        );
    },
    delete_resource_group: (resource_id) =>
        pool.query("DELETE FROM resource_group WHERE resource_id = $1", [
            resource_id,
        ]),
    delete_resource_groups: (resource_id, group_ids_string) => {
        let body = "";
        const group_ids = group_ids_string.split(",");

        for (let i = 0; i < group_ids.length; i++) {
            const group_id = group_ids[i];
            if (i > 0) {
                body += ",";
            }
            body += `('${resource_id}', '${group_id}')`;
        }

        return pool.query(
            `DELETE FROM resource_group
        WHERE re (resource_id, group_id) VALUES ${body};`
        );
    },
    get_users_count_by_company_id: (company_id) =>
        pool.query(
            "SELECT US.id FROM users AS US JOIN company AS CM ON CM.id = US.company_id WHERE CM.id = $1",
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
    get_all_groups_by_company_id: (company_id) =>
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
    get_user_group_and_role: (id) =>
        pool.query(
            `
    SELECT 
    	US.id, UG.group_id AS group_id,
    	RL.name AS role, RL.id AS role_id,
    	GR.name AS g4_name, G2.name AS g3_name, G3.name AS g2_name, G4.name AS g1_name
      FROM users AS US
      JOIN user_group AS UG
        ON US.id = UG.user_id
      LEFT OUTER JOIN user_role AS UR
        ON UR.user_id = US.id  
      JOIN role AS RL
        ON RL.id = UR.role_id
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
    user_assign_company: (company_id, email) =>
        pool.query("UPDATE users SET company_id = $1 WHERE email = $2", [
            company_id,
            email,
        ]),
    check_user_in_user_group: (user_id, group_id) =>
        pool.query(
            "SELECT id FROM user_group WHERE user_id = $1 AND group_id = $2",
            [user_id, group_id]
        ),
    get_total_assignable_guides_count: () =>
        pool.query("SELECT count(*) as total_count FROM get_checklist()"),
    get_assignable_guides_list: (company_id) =>
        pool.query("SELECT * FROM get_checklist() WHERE company_id = $1", [
            company_id,
        ]),
    get_assignable_guides_list_for_user: (id, page, limit) =>
        pool.query(
            `
      SELECT * FROM get_checklist_for_user($1) 
      ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ""}
      `,
            [id]
        ),
    get_total_assignable_guides_count_for_user: (id) =>
        pool.query(
            "SELECT count(*) as total_count FROM get_checklist_for_user($1)",
            [id]
        ),
    get_assignable_guide_detail: (id) =>
        pool.query(
            `
      SELECT * FROM get_checklist()
      WHERE id = $1
    `,
            [id]
        ),
    get_assigned_guide_users: (guide_id) =>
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
            "INSERT INTO guide_assign (guide_id, creator_id, receiver_id, is_multiple_report) VALUES ($1, $2, $3, $4) RETURNING *",
            [guide_id, creator_id, receiver_id, is_multiple_report]
        ),
    edit_is_multiple_report: (id, is_multiple_report) =>
        pool.query(
            "UPDATE guide_assign SET is_multiple_report = $2 WHERE id = $1 RETURNING *",
            [id, is_multiple_report]
        ),
    remove_guide_from_user: (id) =>
        pool.query("DELETE FROM guide_assign WHERE id = $1", [id]),
    get_my_job_list: (id) =>
        pool.query(
            `
      SELECT
      GD.id AS id, max(GD.title) AS title, max(GD.description) AS description, min(GA.time_assign) AS time_assign, count(RP.id)::integer AS count_report, bool_or(GA.is_multiple_report) AS is_multiple_report, max(US.first_name) AS first_name, max(US.last_name) AS last_name, max(US.profile_url) AS profile_url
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
            [id]
        ),
    get_my_job_list_count: (id) =>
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
    get_report_time_finished: (user_id, guide_id) =>
        pool.query(
            "SELECT guide_id, id AS report_id, time_finish FROM report WHERE creator_id = $1 AND guide_id = $2 ORDER BY time_finish DESC",
            [user_id, guide_id]
        ),
    find_user_from_guide_assign: (guide_id, user_id) =>
        pool.query(
            "SELECT id FROM guide_assign WHERE guide_id = $1 AND receiver_id = $2",
            [guide_id, user_id]
        ),
    get_daily_report: ({ company_id, from, to, creator_id }) =>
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
          ${creator_id ? `AND RP.creator_id = '${creator_id}'` : ""}
      ) AS INNER_TABLE
      GROUP BY date_string
      `,
            [company_id, from, to]
        ),
    get_daily_progress: ({ company_id, from, to, creator_id }) =>
        pool.query(
            `
      SELECT date_string, sum(total_task) AS total_task, sum(answered_task) AS answered_task
      FROM
      (
        SELECT 
          to_char(date_trunc('day', RP.time_finish), 'YYYY-MM-DD') AS date_string,
          RP.total_task, RP.answered_task
        FROM get_report_progress() AS RP
        JOIN report AS RT
          ON RP.guide_id = RT.guide_id
        JOIN guide AS GD
          ON RP.guide_id = GD.id
          WHERE GD.company_id = $1
            AND RP.time_finish >= $2
            AND RP.time_finish <= $3
            ${creator_id ? `AND RT.creator_id = '${creator_id}'` : ""}
      ) AS INNER_TABLE
      GROUP BY date_string
      `,
            [company_id, from, to]
        ),
    get_abnormal_reports: (company_id) =>
        pool.query(
            `
      SELECT
      RP.id AS report_id, GD.title, GD.description, RP.time_finish, US.first_name, US.last_name, US.profile_url, AI.prediction_true, AI.prediction_false
      FROM report_prediction AS AI
      JOIN report AS RP
      ON AI.report_id = RP.id
      JOIN users AS US
      ON RP.creator_id = US.id
      JOIN guide AS GD
      ON RP.guide_id = GD.id
      WHERE GD.company_id = $1
    `,
            [company_id]
        ),
    get_ai_learn_reports: (company_id) =>
        pool.query(
            `
      SELECT 
      GD.id, GD.title, GD.description, US.first_name, US.last_name, US.profile_url, AI.time_learn
      FROM guide AS GD 
      LEFT OUTER JOIN guide_ai_learn AS AI
        ON AI.guide_id = GD.id
      LEFT OUTER JOIN users AS US 
        ON AI.learn_by = US.id
      WHERE GD.company_id = $1
      ORDER BY GD.title, AI.time_learn
      `,
            [company_id]
        ),
    download_ai_template: (guide_id) =>
        pool.query(
            `
    SELECT TK.title, TK.type, TK.is_analytics, AC.title AS action_header, ST.sequence AS step_sequence, TK.sequence AS task_sequence, AC.sequence AS action_sequence, null AS learn_value
    FROM task_action AS AC
    JOIN task AS TK
    ON AC.task_id = TK.id
    JOIN step AS ST
    ON TK.step_id = ST.id
    JOIN guide AS GD
    ON ST.guide_id = GD.id
    WHERE GD.id = $1
      AND TK.type IN ('RADIO', 'CHECK', 'NUMBER') --AND TK.is_analytics = true
    ORDER BY ST.sequence, TK.sequence, AC.sequence
    `,
            [guide_id]
        ),
    get_attachable_resource_list: ({
        guide_privacy_level,
        company_id,
        group_id,
        type,
    }) => {
        return pool.query(
            `
        SELECT * FROM get_attachable_resource_list('${guide_privacy_level}', '${company_id}', array[${group_id}])
        WHERE type = '${type}'
        `
        );
    },
    get_resource_folder_path: (id) =>
        pool.query(
            `SELECT CONCAT(folder, '/', RS.id) AS url, RS.id, CT.name as type 
            FROM resource AS RS LEFT OUTER JOIN (
                SELECT id, name
                FROM content_type
              ) AS CT
            ON RS.type = CT.id WHERE id = $1`,
            [id]
        ),
    get_content_type_id: (name) =>
        pool.query(
            `
        SELECT id
        FROM content_type
        WHERE lower(name) = lower($1)
        `,
            [name]
        ),
    get_accessible_user_list: (guide_id) =>
        pool.query("SELECT * FROM get_accessible_user_list($1)", [guide_id]),
    set_user_as_company_admin: (id) =>
        pool.query("UPDATE users SET is_company_admin = true WHERE id = $1", [
            id,
        ]),
    revoke_user_as_company_admin: (id) =>
        pool.query("UPDATE users SET is_company_admin = false WHERE id = $1", [
            id,
        ]),
    ban_user: (id) =>
        pool.query("UPDATE users SET is_banned = true WHERE id = $1", [id]),
    unban_user: (id) =>
        pool.query("UPDATE users SET is_banned = false WHERE id = $1", [id]),
    get_attached_resource_id: (guide_id) =>
        pool.query(
            "SELECT attached_resource_id FROM guide_attach WHERE guide_id = $1",
            [guide_id]
        ),
    delete_attached_resource: (guide_id, resource_id) =>
        pool.query(
            "DELETE FROM guide_attach WHERE guide_id = $1 AND attached_resource_id = $2",
            [guide_id, resource_id]
        ),
    create_guide_history: ({
        guide_id,
        action,
        title,
        version,
        comment,
        updated_by,
        time_updated,
    }) =>
        pool.query(
            "INSERT INTO guide_history (guide_id, action, title, version, comment, updated_by, time_updated) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
            [
                guide_id,
                action,
                title,
                version,
                comment,
                updated_by,
                time_updated,
            ]
        ),
    create_guide_attach_history: (guide_history_id, resource_id) =>
        pool.query(
            "INSERT INTO guide_attach_history (guide_history_id, resource_id) VALUES ($1, $2)",
            [guide_history_id, resource_id]
        ),
    update_guide_ai_learn: ({ guide_id, learn_by, time_learn }) =>
        pool.query(
            "UPDATE guide_ai_learn SET learn_by = $2, time_learn = $3 WHERE guide_id = $1 RETURNING *",
            [guide_id, learn_by, time_learn]
        ),
    create_guide_ai_learn: ({ guide_id, learn_by, time_learn }) =>
        pool.query(
            "INSERT INTO guide_ai_learn (guide_id, learn_by, time_learn) VALUES ($1, $2, $3) RETURNING *",
            [guide_id, learn_by, time_learn]
        ),
    check_guide_ai_learn: (guide_id) =>
        pool.query("SELECT guide_id FROM guide_ai_learn WHERE guide_id = $1", [
            guide_id,
        ]),
    get_checklist_detail: (guide_id) =>
        pool.query("SELECT title, description FROM guide WHERE id = $1", [
            guide_id,
        ]),
    delete_guide_ai_learn: (guide_id) =>
        pool.query("DELETE FROM guide_ai_learn WHERE guide_id = $1", [
            guide_id,
        ]),
    create_report_prediction: ({
        report_id,
        prediction_true,
        prediction_false,
    }) =>
        pool.query(
            "INSERT INTO report_prediction (report_id, prediction_true, prediction_false) VALUES ($1, $2, $3) RETURNING *",
            [report_id, prediction_true, prediction_false]
        ),
    update_guide_thumbnail_url: (guide_id, thumbnail_url) =>
        pool.query("UPDATE guide SET thumbnail_url = $2 WHERE id = $1", [
            guide_id,
            thumbnail_url,
        ]),
    get_storage_usage_by_company: (company_id) => {
        return pool.query(
            `
      SELECT COALESCE(SUM(RS.size) / 1000000, 0) AS current, 
        (
        SELECT distinct PL.max_storage 
        FROM plan_company AS PC
        JOIN plan AS PL
          ON PC.plan_id = PL.id
        WHERE PC.company_id = $1
        ) AS max
      FROM resource AS RS
      WHERE RS.company_id = $1
        `,
            [company_id]
        );
    },
    get_streaming_usage_by_company: (company_id, start, end) =>
        pool.query(
            `
    SELECT coalesce(sum(time), 0) AS current,
        (
            SELECT distinct PL.max_streaming 
            FROM plan_company AS PC
            JOIN plan AS PL
            ON PC.plan_id = PL.id
            WHERE PC.company_id = $1
        ) AS max
    FROM (
    SELECT 
        CASE WHEN SS.time_finish IS NULL 
            THEN EXTRACT(EPOCH FROM (now() - SS.time_start))/60 
            ELSE EXTRACT(EPOCH FROM (SS.time_finish - SS.time_start))/60 END AS time --AS min
    FROM space AS SP
    JOIN space_stream AS SS
        ON SS.space_id = SP.id
    WHERE SP.company_id = $1
        AND SS.time_start >= $2 AND (SS.time_finish <= $3 OR SS.time_finish IS NULL)
    ) AS INNER_TABLE;
      `,
            [company_id, start, end]
        ),
    get_content_usage_by_company: (company_id) =>
        pool.query(
            `
      SELECT count(r.id) AS current, 
        (
        SELECT distinct PL.max_content
        FROM plan_company AS PC
        JOIN plan AS PL
          ON PC.plan_id = PL.id
        WHERE PC.company_id = $1
        ) AS max
      FROM resource AS r
      WHERE r.company_id = $1
        `,
            [company_id]
        ),
    get_user_usage_by_company: (company_id) =>
        pool.query(
            `
      SELECT count(US.id) AS current,
        (
        SELECT distinct PL.max_user 
        FROM plan_company AS PC
        JOIN plan AS PL
          ON PC.plan_id = PL.id
        WHERE PC.company_id = $1
        ) AS max
      FROM users AS US
      WHERE US.company_id = $1
        `,
            [company_id]
        ),

    get_space_sample_thumbnail: () =>
        pool.query(
            `SELECT RS.id, 'image' AS type, RS.file_name AS name, RS.description,
                CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) AS url
            FROM space_thumbnail AS ST
            JOIN resource AS RS
                ON RS.id = ST.resource_id`
        ),
    get_space_count_by_company: (company_id, startDate, lastDate) => {
        return pool.query(
            `
      SELECT count(DISTINCT(SP.id)) AS total_count
      FROM space AS SP
      JOIN space_users AS SU
          ON SU.space_id = SP.id
      WHERE SP.company_id =$1
          AND SU.time_entry  BETWEEN $2 AND $3
          `,
            [company_id, startDate, lastDate]
        );
    },
    get_active_user_count_by_company: (company_id, startDate, lastDate) => {
        return pool.query(
            `
      SELECT count(UL.id) AS count
      FROM users AS US
      JOIN user_log AS UL
          ON UL.user_id = US.id
      WHERE company_id = $1
          AND UL.time_access BETWEEN $2 AND $3      
          `,
            [company_id, startDate, lastDate]
        );
    },
    get_space_day_user_count_avg_by_company: (
        company_id,
        startDate,
        lastDate
    ) => {
        return pool.query(
            `
      select AVG(count)
      from (select count(su.user_id)
      from "space" as s
      inner join space_users as su
      on s.id = su.space_id
      where s.company_id=$1 AND s.time_created between $2 and $3
      group by s.id) as count
      `,
            [company_id, startDate, lastDate]
        );
    },

    get_space_time_sum_avg_by_company: (company_id, startDate, lastDate) =>
        pool.query(
            `
    SELECT 
        SUM(Extract(epoch FROM(time_exit - time_entry)):: NUMERIC / 60) AS sum,
        AVG(Extract(epoch FROM(time_exit - time_entry)):: NUMERIC / 60) AS avg
    FROM (
        SELECT
            time_entry,
            CASE 
                WHEN time_exit IS NOT NULL THEN time_exit
                WHEN time_disconnect IS NOT NULL THEN time_disconnect
                ELSE $3 END AS time_exit
        FROM space_users AS SU
        JOIN users AS US
            ON US.id = SU.user_id
        WHERE 
            US.company_id = $1
            AND SU.time_entry BETWEEN $2 AND $3
    ) AS INNER_TABLE
        `,
            [company_id, startDate, lastDate]
        ),

    get_user_stats_by_company: (company_id, start, end) =>
        pool.query(
            `
        SELECT 
            DATE_TRUNC('day', time_start) AS day, 
            COUNT(time_start) AS users
        FROM (
            SELECT time_start
            FROM space
            WHERE company_id = $1
             AND time_start >= $2 AND time_start <= $3
        ) AS TLOG
        GROUP BY DATE_TRUNC('day', time_start);

        `,
            [company_id, start, end]
        ),
    get_space_daily_total_by_company_id: (company_id, startDate, lastDate) =>
        pool.query(
            `
    SELECT TOTAL_DATE.day, 
        CASE WHEN MIDDLE_TABLE.count IS NOT NULL THEN MIDDLE_TABLE.count ELSE 0 END AS count
    FROM (
    SELECT MAX(day) AS day, COUNT(day)
        FROM (      
            SELECT
                Extract(day FROM MAX(time_entry)) AS day
            FROM space_users AS SU
            JOIN users AS US
                ON US.id = SU.user_id
            WHERE 
                US.company_id = $1
                AND SU.time_entry BETWEEN $2 AND $3
            GROUP BY SU.space_id
        ) AS INNER_TABLE
    GROUP BY day
    ) AS MIDDLE_TABLE
    RIGHT OUTER JOIN
    (SELECT Extract(day FROM generate_series($2::date , $3::date, '1 day'::interval)::date) AS day) AS TOTAL_DATE
        ON  MIDDLE_TABLE.day = TOTAL_DATE.day
    ORDER BY TOTAL_DATE.day
      `,
            [company_id, startDate, lastDate]
        ),
    get_space_users_daily_total_by_company_id: (
        company_id,
        startDate,
        lastDate
    ) => {
        return pool.query(
            `
      SELECT TOTAL_DATE.day, 
        CASE WHEN MIDDLE_TABLE.count IS NOT NULL THEN MIDDLE_TABLE.count ELSE 0 END AS count
    FROM (
    SELECT MAX(day) AS day, COUNT(day)
        FROM (      
            SELECT
                Extract(day FROM time_entry) AS day
            FROM space_users AS SU
            JOIN users AS US
                ON US.id = SU.user_id
            WHERE 
                US.company_id = $1
                AND SU.time_entry between $2 and $3
        ) AS INNER_TABLE
    GROUP BY day
    ) AS MIDDLE_TABLE
    RIGHT OUTER JOIN
    (SELECT Extract(day FROM generate_series($2::date , $3::date, '1 day'::interval)::date) AS day) AS TOTAL_DATE
        ON  MIDDLE_TABLE.day = TOTAL_DATE.day
    ORDER BY TOTAL_DATE.day
      `,
            [company_id, startDate, lastDate]
        );
    },
    get_storage_usage_by_user: (user_id) =>
        pool.query(`SELECT * FROM get_personal_storage_usage($1)`, [user_id]),
    get_streaming_usage_by_user: (user_id, startDate, lastDate) =>
        pool.query(`SELECT * FROM get_personal_streaming_usage($1, $2, $3)`, [
            user_id,
            startDate,
            lastDate,
        ]),
    get_content_usage_by_user: (user_id) =>
        pool.query(`SELECT * FROM get_personal_content_usage($1)`, [user_id]),
    get_space_count_by_user: (user_id, startDate, lastDate) => {
        return pool.query(
            `
      SELECT Count(*) AS total_count
      FROM   space AS s
             INNER JOIN space_users AS su
                     ON s.id = su.space_id
      WHERE  su.user_id = $1
             AND time_created between $2 and $3
        `,
            [user_id, startDate, lastDate]
        );
    },
    get_space_time_sum_avg_by_user: (user_id, startDate, lastDate) =>
        pool.query(
            `
    SELECT 
        SUM(Extract(epoch FROM(time_exit - time_entry)):: NUMERIC / 60) AS sum,
        AVG(Extract(epoch FROM(time_exit - time_entry)):: NUMERIC / 60) AS avg
    FROM (
        SELECT
            time_entry,
            CASE 
                WHEN time_exit IS NOT NULL THEN time_exit
                WHEN time_disconnect IS NOT NULL THEN time_disconnect
                ELSE $3 END AS time_exit
        FROM space_users AS SU
        WHERE 
            SU.user_id = $1
            AND SU.time_entry BETWEEN $2 AND $3
    ) AS INNER_TABLE
        `,
            [user_id, startDate, lastDate]
        ),

    get_space_daily_total_by_user: (user_id, startDate, lastDate) =>
        pool.query(
            `
    SELECT TOTAL_DATE.day, 
        CASE WHEN MIDDLE_TABLE.count IS NOT NULL THEN MIDDLE_TABLE.count ELSE 0 END AS count
    FROM (
    SELECT MAX(day) AS day, COUNT(day)
        FROM (      
            SELECT
                Extract(day FROM time_entry) AS day
            FROM space_users AS SU
            WHERE 
                SU.user_id = $1
                AND SU.time_entry between $2 and $3
        ) AS INNER_TABLE
    GROUP BY day
    ) AS MIDDLE_TABLE
    RIGHT OUTER JOIN
    (SELECT Extract(day FROM generate_series($2::date , $3::date, '1 day'::interval)::date) AS day) AS TOTAL_DATE
        ON  MIDDLE_TABLE.day = TOTAL_DATE.day
    ORDER BY TOTAL_DATE.day
      `,
            [user_id, startDate, lastDate]
        ),
    get_report_results_for_analytics: (report_id) =>
        pool.query(
            `
      SELECT RR.id, RR.result
      FROM report_result AS RR
      JOIN step AS ST
      ON RR.step_id = ST.id
      JOIN task AS TK
      ON RR.task_id = TK.id
      JOIN task_action AS AC
      ON RR.action_id = AC.id
      WHERE report_id = $1
        AND TK.type IN ('RADIO', 'CHECK', 'NUMBER') --  AND TK.is_analytics = true
      ORDER BY ST.sequence, TK.sequence, AC.sequence
    `,
            [report_id]
        ),
    get_accessible_feature_list: (module_id, user_id) =>
        pool.query("SELECT * FROM get_accessible_feature_list($1, $2)", [
            module_id,
            user_id,
        ]),

    get_submenus_for_company: (parent_id) =>
        pool.query(
            `SELECT * FROM feature AS FT WHERE FT.parent_id = $1 AND FT.type != 'BUTTON' ORDER BY FT.sequence`,
            [parent_id]
        ),
    init_company_setting: (company_id) =>
        pool.query("SELECT * FROM init_company_setting($1)", [company_id]),
    create_user_role: (user_id, role_id) =>
        pool.query("INSERT INTO user_role (user_id, role_id) VALUES ($1, $2)", [
            user_id,
            role_id,
        ]),
    modify_user_role: (user_id, role_id) =>
        pool.query("UPDATE user_role SET role_id = $2 WHERE user_id = $1", [
            user_id,
            role_id,
        ]),
    get_features_by_module_id: (feature_id) =>
        pool.query(
            "SELECT * FROM feature WHERE id = $1 AND is_sa_only = FALSE AND type = 'MODULE'",
            [feature_id]
        ),
    get_user_role_by_value: (key, value) =>
        pool.query(`SELECT * FROM user_role WHERE ${key} = $1`, [value]),

    delete_user_role_by_value: (value) =>
        pool.query(`delete from user_role where user_id=$1`, [value]),

    get_user_role_by_value: (key, value) =>
        pool.query(`SELECT * FROM user_role WHERE ${key} = $1`, [value]),

    get_company_default_role: (company_id) =>
        pool.query(
            "SELECT * FROM role WHERE company_id = $1 AND is_default = TRUE",
            [company_id]
        ),
    check_module_accessibility: (user_id, module_id) =>
        pool.query("SELECT * FROM check_module_accessibility($1, $2)", [
            user_id,
            module_id,
        ]),
    create_user_log: ({ user_id, module_id, ip_address, mac_address }) =>
        pool.query(
            "INSERT INTO user_log (user_id, module_id, ip_address, mac_address) VALUES ($1, $2, $3, $4)",
            [user_id, module_id, ip_address, mac_address]
        ),
    get_personal_access_log: (user_id, sort_key, sort_order, page, limit) =>
        pool.query(
            `
      SELECT 
        UL.time_access, UL.ip_address, FT.name AS module_name
      FROM user_log AS UL
      LEFT OUTER JOIN feature AS FT
        ON FT.id = UL.module_id
      WHERE UL.user_id = $1
      ${sort_key ? `ORDER BY ${sort_key}` : ""}
      ${sort_key && sort_order ? sort_order : ""}
      OFFSET ${page * limit} LIMIT ${limit}
      `,
            [user_id]
        ),
    get_personal_access_count: (user_id) =>
        pool.query(
            `
      SELECT count(id) AS total_count
    	FROM user_log
    	 WHERE user_id = $1
      `,
            [user_id]
        ),
    get_company_access_log: (company_id, sort_key, sort_order, page, limit) =>
        pool.query(
            `
      SELECT
      US.first_name, US.last_name, US.email, US.profile_url,
      CASE WHEN US.is_email_auth = FALSE THEN 'Not Authorized'
        WHEN US.is_banned = TRUE THEN 'Suspended'
          ELSE 'Active' END AS status,
        UL.time_access, MD.name AS module_name
      FROM user_log AS UL
      JOIN users AS US
        ON US.id = UL.user_id
      LEFT OUTER JOIN feature AS FT
        ON FT.id = UL.module_id
      WHERE US.company_id = $1
      ${sort_key ? `ORDER BY ${sort_key}` : ""}
      ${sort_key && sort_order ? sort_order : ""}
      OFFSET ${page * limit} LIMIT ${limit}
      `,
            [company_id]
        ),
    get_company_access_count: (company_id) =>
        pool.query(
            `
      SELECT count(UL.id) AS total_count
      FROM user_log AS UL
      JOIN users AS US
        ON US.id = UL.user_id
      WHERE US.company_id = $1
      `,
            [company_id]
        ),
    get_guide_by_id: (id) =>
        pool.query("SELECT id FROM guide WHERE id = $1", [id]),
    get_resource_by_id: (id) =>
        pool.query("SELECT id FROM resource WHERE id = $1", [id]),
    get_existing_resource_list: (array) =>
        pool.query(`SELECT * FROM get_existing_resource_list($1)`, [array]),
    create_guide_download: (guide_id, user_id) =>
        pool.query(
            "INSERT INTO guide_download (guide_id, user_id) VALUES ($1, $2)",
            [guide_id, user_id]
        ),
    create_resource_download: (resource_id, user_id) =>
        pool.query(
            "INSERT INTO resource_down (resource_id, user_id) VALUES ($1, $2)",
            [resource_id, user_id]
        ),
    check_liked_content: (guide_id, user_id) =>
        pool.query(
            `
        SELECT id FROM guide_like WHERE guide_id = $1 AND user_id = $2
        UNION 
        SELECT id FROM resource_like WHERE resource_id = $1 AND user_id = $2
        `,
            [guide_id, user_id]
        ),

    check_liked_guide: (guide_id, user_id) =>
        pool.query(
            "SELECT id FROM guide_like WHERE guide_id = $1 AND user_id = $2",
            [guide_id, user_id]
        ),
    create_guide_like: (guide_id, user_id) =>
        pool.query(
            "INSERT INTO guide_like (guide_id, user_id) VALUES ($1, $2)",
            [guide_id, user_id]
        ),
    delete_guide_like: (guide_id, user_id) =>
        pool.query(
            "DELETE FROM guide_like WHERE guide_id = $1 AND user_id = $2",
            [guide_id, user_id]
        ),
    get_arc_guide_like_count: (guide_id) =>
        pool.query(
            "SELECT count(*) AS like_count FROM guide_like WHERE guide_id = $1",
            [guide_id]
        ),
    get_comments_count_by_guide_id: (guide_id) =>
        pool.query(
            "SELECT count(*) AS total_count FROM guide_comment WHERE guide_id = $1",
            [guide_id]
        ),
    get_comments_by_guide_id: (guide_id, limit) =>
        pool.query(
            `
    SELECT GC.id, GC.guide_id, GC.parent_id, GC.user_id AS commenter_id, CONCAT(US.first_name, ' ', US.last_name) AS commenter, US.profile_url, GC.time_commented, GC.comment, CASE WHEN GC.mentioned_user_id IS NOT NULL THEN CONCAT(MU.first_name, ' ', MU.last_name) ELSE NULL END AS mentioned_user FROM guide_comment AS GC
    JOIN users AS US ON GC.user_id = US.id
    LEFT JOIN users AS MU ON GC.mentioned_user_id = MU.id
    WHERE GC.guide_id = $1
    ORDER BY COALESCE(GC.parent_id, GC.id), GC.parent_id IS NOT NULL, GC.id
    ${limit === "null" ? "" : "LIMIT 10"}
    `,
            [guide_id]
        ),
    create_guide_comment: ({
        guide_id,
        parent_id,
        user_id,
        comment,
        mentioned_user_id,
    }) =>
        pool.query(
            "INSERT INTO guide_comment (guide_id, parent_id, user_id, comment, mentioned_user_id) VALUES ($1, $2, $3, $4, $5)",
            [guide_id, parent_id, user_id, comment, mentioned_user_id]
        ),
    update_guide_comment: (comment, id) =>
        pool.query("UPDATE guide_comment SET comment = $1 WHERE id = $2", [
            comment,
            id,
        ]),
    delete_guide_comment: (id) =>
        pool.query("DELETE FROM guide_comment WHERE id = $1", [id]),
    check_liked_resource: (resource_id, user_id) =>
        pool.query(
            "SELECT id FROM resource_like WHERE resource_id = $1 AND user_id = $2",
            [resource_id, user_id]
        ),
    create_resource_like: (resource_id, user_id) =>
        pool.query(
            "INSERT INTO resource_like (resource_id, user_id) VALUES ($1, $2)",
            [resource_id, user_id]
        ),
    delete_resource_like: (resource_id, user_id) =>
        pool.query(
            "DELETE FROM resource_like WHERE resource_id = $1 AND user_id = $2",
            [resource_id, user_id]
        ),
    get_resource_like_count: (resource_id) =>
        pool.query(
            "SELECT count(*) AS like_count FROM resource_like WHERE resource_id = $1",
            [resource_id]
        ),
    get_comments_count_by_resource_id: (resource_id) =>
        pool.query(
            "SELECT count(*) AS total_count FROM resource_comment WHERE resource_id = $1",
            [resource_id]
        ),
    get_comments_by_resource_id: (resource_id, limit) =>
        pool.query(
            `
    SELECT RC.id, RC.resource_id, RC.parent_id, RC.user_id AS commenter_id, CONCAT(US.first_name, ' ', US.last_name) AS commenter, US.profile_url, RC.time_commented, RC.comment, CASE WHEN RC.mentioned_user_id IS NOT NULL THEN CONCAT(MU.first_name, ' ', MU.last_name) ELSE NULL END AS mentioned_user FROM resource_comment AS RC
    JOIN users AS US ON RC.user_id = US.id
    LEFT JOIN users AS MU ON RC.mentioned_user_id = MU.id
    WHERE RC.resource_id = $1
    ORDER BY COALESCE(RC.parent_id, RC.id), RC.parent_id IS NOT NULL, RC.id
    ${limit === "null" ? "" : "LIMIT 10"}
    `,
            [resource_id]
        ),
    create_resource_comment: ({
        resource_id,
        parent_id,
        user_id,
        comment,
        mentioned_user_id,
    }) =>
        pool.query(
            "INSERT INTO resource_comment (resource_id, parent_id, user_id, comment, mentioned_user_id) VALUES ($1, $2, $3, $4, $5)",
            [resource_id, parent_id, user_id, comment, mentioned_user_id]
        ),
    update_resource_comment: (comment, id) =>
        pool.query("UPDATE resource_comment SET comment = $1 WHERE id = $2", [
            comment,
            id,
        ]),
    delete_resource_comment: (id) =>
        pool.query("DELETE FROM resource_comment WHERE id = $1", [id]),
    get_related_arc_by_resource_id: (id) =>
        pool.query(
            `
      SELECT GD.id,
       GD.title,
       GD.description,
       GD.thumbnail_url
      FROM   guide AS GD
            INNER JOIN guide_attach AS GA
                    ON GD.id = GA.guide_id
      WHERE  GD.type = 'AR'
            AND GA.attached_resource_id = $1;
  `,
            [id]
        ),
    get_resource_additional_access_list: (resource_id) =>
        pool.query(
            `
        SELECT
            US.id, US.first_name, US.last_name, US.email, US.profile_url
        FROM resource_access AS RA
        JOIN users AS US
            ON US.id = RA.user_id
        WHERE RA.resource_id = $1
        `,
            [resource_id]
        ),
    add_resource_additional_access: (resource_id, user_id) =>
        pool.query(
            `
        INSERT INTO resource_access (resource_id, user_id)
        VALUES ($1, $2);
        `,
            [resource_id, user_id]
        ),
    delete_resource_additional_access: (resource_id, user_id) =>
        pool.query(
            `
        DELETE FROM resource_access
        WHERE resource_id = $1 AND user_id = $2;
        `,
            [resource_id, user_id]
        ),
    get_guide_additional_access_list: (guide_id) =>
        pool.query(
            `
        SELECT
            US.id, US.first_name, US.last_name, US.email, US.profile_url
        FROM guide_access AS GA
        JOIN users AS US
            ON US.id = GA.user_id
        WHERE GA.guide_id = $1
        `,
            [guide_id]
        ),
    add_guide_additional_access: (guide_id, user_id) =>
        pool.query(
            `
        INSERT INTO guide_access (guide_id, user_id)
        VALUES ($1, $2);
        `,
            [guide_id, user_id]
        ),
    delete_guide_additional_access: (guide_id, user_id) =>
        pool.query(
            `
        DELETE FROM guide_access
        WHERE guide_id = $1 AND user_id = $2;
        `,
            [guide_id, user_id]
        ),
    get_guide_history: (guide_id) =>
        pool.query(
            `
    SELECT 
    GH.id, GH.version, GH.comment, GH.time_updated, US.profile_url, CONCAT(US.first_name, ' ', US.last_name) AS name 
    FROM guide_history AS GH
    LEFT JOIN users AS US ON US.id = GH.updated_by 
    WHERE guide_id = $1
    ORDER BY GH.time_updated DESC
    `,
            [guide_id]
        ),
    get_arc_asset_list: (guide_id) =>
        pool.query(
            `
    SELECT RS.id, GA.title, RS.description, CT.name as type,
    CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) AS url,
    CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.id, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url
    FROM guide_attach AS GA
    LEFT JOIN resource AS RS ON RS.id = GA.attached_resource_id
    LEFT OUTER JOIN (
        SELECT id, name
        FROM content_type
      ) AS CT
    ON RS.type = CT.id
    WHERE guide_id = $1
    `,
            [guide_id]
        ),

    check_guide_accessiblity: (user_id, guide_id) =>
        pool.query(
            `
        SELECT 
          CASE WHEN count(id) > 0 THEN true ELSE false END AS is_accessible
        FROM get_accessible_guide_list($1)
        WHERE id = $2;
        `,
            [user_id, guide_id]
        ),
    check_resource_accessiblity: (user_id, resource_id) =>
        pool.query(
            `
        SELECT 
          CASE WHEN count(id) > 0 THEN true ELSE false END AS is_accessible
        FROM get_accessible_resource_list($1)
        WHERE id = $2;
        `,
            [user_id, resource_id]
        ),
    get_hierarchy_by_product_id: (product_id) =>
        pool.query(
            `WITH RECURSIVE rec AS (
              SELECT id, parent_id, name, 0 AS level
              FROM products
              WHERE id = $1
          UNION ALL
              SELECT e.id, e.parent_id, e.name, rec.level + 1 AS level
              FROM products e
              JOIN rec ON e.id = rec.parent_id
        )
        SELECT
        STRING_AGG(name,' > ' ORDER BY level DESC) AS path
        FROM rec;
    `,
            [product_id]
        ),
    get_company_assignable_users: (user_id, company_id, limit, keyword) =>
        pool.query(
            `
        SELECT id, email, first_name, last_name, profile_url
        FROM get_company_assignable_user_list($1, $2)
        WHERE 
            LOWER(first_name) like LOWER('%${keyword}%') OR
            LOWER(last_name) like LOWER('%${keyword}%') OR
            LOWER(email) like LOWER('%${keyword}%')
        LIMIT $3
        `,
            [user_id, company_id, limit]
        ),
    get_group_assignable_users: (company_id, group_id, limit, keyword) =>
        pool.query(
            `
      SELECT id, email, first_name, last_name, profile_url
      FROM users
      WHERE company_id = $1
        AND id NOT IN (
            SELECT user_id 
            FROM user_group AS UG
            JOIN groups AS GR
            ON GR.id = UG.group_id
            WHERE GR.company_id = $1
                AND UG.group_id = $2
        )
        AND 
        (LOWER(first_name) like LOWER('%${keyword}%') OR
        LOWER(last_name) like LOWER('%${keyword}%') OR
        LOWER(email) like LOWER('%${keyword}%'))
    LIMIT $3 
    `,
            [company_id, group_id, limit]
        ),
    get_company_user_count: (company_id, status, keyword) => {
        return pool.query(
            `
            SELECT count(id) AS total_count
            FROM
            (
              SELECT 
                distinct on (US.id) US.id
              FROM users AS US
              WHERE 1=1
                ${company_id ? `AND US.company_id = '${company_id}'` : ""}
                ${
                    status === "active"
                        ? " AND US.is_email_auth = TRUE AND US.is_banned = FALSE"
                        : status === "suspended"
                        ? " AND US.is_banned = TRUE"
                        : status === "not authorized"
                        ? " AND US.is_email_auth = FALSE"
                        : ""
                } 
                ${
                    keyword
                        ? `AND
                      (
                        LOWER(US.first_name) like LOWER('%${keyword}%') OR
                        LOWER(US.last_name) like LOWER('%${keyword}%') OR
                        LOWER(US.email) like LOWER('%${keyword}%')
                      )`
                        : ""
                }
            ) AS INNER_TABLE
            `,
            []
        );
    },
    get_company_user: (
        company_id,
        sort_key,
        sort_order,
        page,
        limit,
        status,
        keyword
    ) => {
        return pool.query(
            `
        SELECT id, email, first_name, last_name, profile_url, time_access, module_name, company_name, company_id, status, is_banned, role_name, is_onprem
        FROM
        (
          SELECT 
            distinct on (US.id) US.id, US.email, US.first_name, US.last_name, US.profile_url, US.is_banned,
            UL.time_access, FT.name AS module_name,
            US.company_id,
            CASE WHEN US.is_email_auth = FALSE THEN 'Not Authorized'
            WHEN US.is_banned = TRUE THEN 'Suspended'
            ELSE 'Active' END AS status,
            C.name AS company_name,
            R.name AS role_name,
            C.is_onprem
          FROM users AS US
          LEFT OUTER JOIN user_log AS UL
              ON UL.user_id = US.id
          LEFT OUTER JOIN feature AS FT
              ON FT.id = UL.module_id
          LEFT OUTER JOIN company AS C
              ON US.company_id = C.id
          LEFT OUTER JOIN user_role as UR
              ON US.id = UR.user_id
          LEFT OUTER JOIN role as R
              ON UR.role_id = R.id
          WHERE 1=1
            ${company_id ? `AND US.company_id = '${company_id}'` : ""}
            ${
                status === "active"
                    ? " AND US.is_email_auth = TRUE AND US.is_banned = FALSE"
                    : status === "suspended"
                    ? " AND US.is_banned = TRUE"
                    : status === "not authorized"
                    ? " AND US.is_email_auth = FALSE"
                    : ""
            }    
        ) AS INNER_TABLE
        WHERE 1=1
        ${
            keyword
                ? `AND
              (
                LOWER(first_name) like LOWER('%${keyword}%') OR
                LOWER(last_name) like LOWER('%${keyword}%') OR
                LOWER(email) like LOWER('%${keyword}%')
              )`
                : ""
        }
          ${sort_key ? `ORDER BY ${sort_key}` : ""}
          ${sort_key && sort_order ? sort_order : ""}
          ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ""}
        `,
            []
        );
    },
    assign_company_user: (company_id, user_id) =>
        pool.query(
            `
        UPDATE users
        SET company_id = $1
        WHERE id = $2
        returning *
        `,
            [company_id, user_id]
        ),
    delete_user_from_company: (company_id, user_id) =>
        pool.query(
            `
        UPDATE users
        SET company_id = null
        WHERE id = $2 AND company_id = $1;
        `,
            [company_id, user_id]
        ),
    update_company_manager_user: (user_id, is_company_admin) =>
        pool.query(
            `
        UPDATE users
        SET is_company_admin = $2
        WHERE id = $1
        returning *
        `,
            [user_id, is_company_admin]
        ),
    get_space_users_invitable: (user_id, company_id, space_id, limit, keyword) =>
        pool.query(`
        SELECT 
            US.id, US.email, US.first_name, US.last_name, US.department, US.profile_url
        FROM users AS US
        WHERE 
            US.id NOT IN (
                SELECT user_id FROM space_users
                WHERE space_id = $3
            ) AND
            US.company_id = $2 AND 
            US.id != $1 AND (
                LOWER(first_name) like LOWER('%${keyword}%') OR
                LOWER(last_name) like LOWER('%${keyword}%') OR
                LOWER(email) like LOWER('%${keyword}%') OR
                LOWER(department) like LOWER('%${keyword}%')
            ) OR
            email = '${keyword}'
        ORDER BY LOWER(US.first_name) ASC
        LIMIT $4;
        `,
        [user_id, company_id, space_id, limit]
    ),
    get_invite_user_list_by_email: (email, space_id) =>
        pool.query(
            `
      SELECT
      US.id, US.email, US.first_name, US.last_name, US.profile_url, US.company_id
      FROM users AS US
      WHERE US.email = $1
      ${
          space_id
              ? `AND US.id NOT IN (SELECT user_id FROM space_users WHERE space_id = $2 AND time_exit IS NULL AND time_entry IS NOT NULL)`
              : ""
      }
      ORDER BY LOWER(US.first_name) ASC
    `,
            [email, space_id]
        ),
    update_resource_thumbnail_name: (resource_id, folder, thumbnail_name) =>
        pool.query(
            "UPDATE resource SET folder=$2, thumbnail_name = $3 WHERE id = $1",
            [resource_id, folder, thumbnail_name]
        ),
    create_space: (
        title,
        privacy_level,
        description,
        company_id,
        thumbnail_url
    ) =>
        pool.query(
            `INSERT INTO space
                (title,
                privacy_level,
                description,
                company_id,
                thumbnail_url
                )
            VALUES
                ($1,
                $2,
                $3,
                $4,
                $5
                )
            RETURNING id`,
            [title, privacy_level, description, company_id, thumbnail_url]
        ),
        
    check_user_redundancy_space: (space_id, user_id) => {
        return pool.query(
            `
            SELECT 
            CASE WHEN EXISTS (SELECT time_entry FROM space_users
            WHERE space_id = $1
            AND user_id = $2
            ) THEN true ELSE false END AS is_redundancy;
            `,             
            [space_id, user_id]
        );
    },

    insert_user_space: (
        space_id,
        user_id,
        is_entry_time,
        is_owner,
        has_control,
        module_id
    ) => {
        return pool.query(
            `INSERT INTO space_users
                            (
                                space_id,
                                user_id,
                                time_entry,
                                time_exit,
                                time_disconnect,
                                is_owner,
                                has_control, 
                                module_id
                            )
                            VALUES
                            (
                                $1, $2, ${
                                    is_entry_time ? "now()" : "null"
                                }, null, null, $3, $4, $5
                            )
                ON CONFLICT ON CONSTRAINT uq_space_id_user_id DO UPDATE SET time_entry = now(), module_id = $5, time_exit = null, time_disconnect = null
                RETURNING space_id, user_id, time_entry, is_owner, has_control, module_id`,
            [space_id, user_id, is_owner, has_control, module_id]
        );
    },

    insert_group_space: (space_id, group_id) => {
        return pool.query(
            `
            INSERT INTO space_group
            (space_id, group_id)
            VALUES
            ($1, $2)`,
            [space_id, group_id]
        );
    },

    insert_groups_space: async (space_id, group_ids) => {
        try {
            await pool.query('BEGIN');
            await pool.query('DELETE FROM space_group WHERE space_id = $1', [space_id]);
            await pool.query(`
                INSERT INTO space_group (space_id, group_id)
                SELECT $1, unnest($2::uuid[]);
            `, [space_id, group_ids]);
            return await pool.query('COMMIT');
        } catch (error) {
            return await pool.query('ROLLBACK');
        }
    },

    update_user_space_join_time: (space_id, user_id) => {
        return pool.query(
            `update space_users set time_entry = now(), time_disconnect=null where space_id=$1 and user_id=$2`,
            [space_id, user_id]
        );
    },

    invite_user_space: (space_id, user_id) =>
        pool.query(
            `
        INSERT INTO space_users (space_id, user_id, is_invited)
        VALUES ($1, $2, true)
        ON CONFLICT ON CONSTRAINT uq_space_id_user_id 
        DO UPDATE
        SET is_invited = true
        `,
            [space_id, user_id]
        ),

    update_user: (space_id, user_id, time_entry, has_control) =>
        pool.query(
            `UPDATE space_users SET 
            time_entry = $3,
            has_control = $4
            WHERE space_id = $1 and user_id= $2
            RETURNING space_id, user_id, time_entry, is_owner, has_control`,
            [space_id, user_id, time_entry, has_control]
        ),

    exit_user_space: (space_id, user_id) =>
        pool.query(
            `UPDATE space_users
            SET time_exit = now(), time_disconnect = null
            WHERE space_id = $1
                AND user_id = $2 
            RETURNING time_exit`,
            [space_id, user_id]
        ),
    get_spaces_count: (
        id,
        is_company_admin,
        is_system_admin,
        company_id,
        is_paging,
        view_count,
        current_page,
        keywords
    ) => {
        let where = `AND s.is_public IS TRUE OR su.user_id = '${id}'`;
        let pagingQuery = ``;
        let searchQuery = ``;

        if (is_company_admin)
            where = `AND s.is_public IS TRUE OR u.company_id = '${company_id}'`;

        if (is_system_admin) where = ``;

        if (is_paging)
            pagingQuery = `OFFSET ${
                current_page * view_count
            } limit ${view_count}`;

        if (keywords !== undefined && keywords !== "null") {
            keywords = JSON.parse(keywords);
            keywords.forEach((element) => {
                if (element.keyword) {
                    searchQuery += ` AND ( s.title LIKE '%${element.keyword}%'`;
                    searchQuery += ` OR u.email LIKE '%${element.keyword}%'`;
                }

                if (element.time_start) {
                    searchQuery += ` AND (s.time_start AT TIME ZONE 'UTC') BETWEEN ('${element.time_start}'  AT TIME ZONE 'UTC') AND ('${element.time_start}'  AT TIME ZONE 'UTC') + interval '1 day'  - interval '1 US'`;
                }
            });
        }
        return pool.query(
            `SELECT count(s.id) as total_count
            FROM   space AS s
                    LEFT OUTER JOIN space_users AS su
                        ON s.id = su.space_id
                    LEFT OUTER JOIN users AS u
                        ON su.user_id = u.id
            WHERE  (1=1 AND s.time_finish IS NULL ` +
                where +
                ")" +
                searchQuery
        );
    },
    get_space_by_id: (id) => {
        return pool.query(
            `SELECT s.id,
              s.title,
              s.description,
              su.user_id,
              s.privacy_level,
              s.company_id,
              s.time_created,
              s.time_modified
      FROM   (SELECT id,
                    title,
                    description,
                    privacy_level,
                    company_id,
                    time_created,
                    time_modified
              FROM   space
              WHERE  id = $1 AND time_finish IS NULL
              ) AS s
            INNER JOIN (SELECT user_id,
                              space_id
                        FROM   space_users
                        WHERE  is_owner = true AND space_id = $1) AS su
            ON s.id = su.space_id`,
            [id]
        );
    },
    get_space_info_by_space_id: (space_id) => {
        return pool.query(
            `SELECT id,
              title,
              time_created,
              time_finish,
              description,
              company_id,
              privacy_level,
              su.user_id as creator_id
        from space as s
        inner join (select space_id, user_id from space_users where space_id=$1 and is_owner = true) as su
        on s.id = su.space_id
        where id = $1`,
            [space_id]
        );
    },
    get_space_group_by_space_id: (space_id) => {
        return pool.query(
            `SELECT group_id
        from space_group
        where space_id = $1`,
            [space_id]
        );
    },
    get_space_contents: (space_id) => {
        return pool.query(
            `SELECT sc.id,
            sc.space_id,
            sc.user_id,
            sc.option,
            u.first_name,
            u.last_name,
            u.email,
            u.profile_url,
            sc.resource_id AS resource_id,
            rl.title,
            rl.description,
            rl.privacy_level,
            rl.url,
            rl.thumbnail_url,
            ct.name as type,
            sc.time_last_use,
            m."name" as module_name
    FROM space_contents AS sc
            LEFT OUTER JOIN get_resource_list()
                    AS rl
                    ON sc.resource_id = rl.id
            INNER JOIN content_history ch
                    ON sc.id = ch.space_content_id
            INNER JOIN users as u
            ON sc.user_id = u.id
            INNER JOIN content_type ct
            ON sc.type = ct.id
            INNER JOIN space_users AS su
            ON sc.space_id = su.space_id and sc.user_id = su.user_id
            INNER JOIN feature AS m
            ON su.module_id = m.id
    WHERE  sc.space_id = $1
            AND ch.time_finish IS NULL
    ORDER BY sc.time_opened, sc.id asc`,
            [space_id]
        );
    },
    get_space_content_by_id: (id) => {
        return pool.query(
            `SELECT sc.id,
            sc.space_id,
            sc.user_id,
            sc.option,
            u.first_name,
            u.last_name,
            sc.resource_id AS resource_id,
            rl.title,
            rl.description,
            rl.privacy_level,
            rl.url,
            rl.thumbnail_url,
            ct.name as type,
            sc.time_last_use,
            m."name" as module_name
    FROM   space_contents AS sc
            LEFT OUTER JOIN get_resource_list()
                    AS rl
                    ON sc.resource_id = rl.id
            INNER JOIN content_history ch
                    ON sc.id = ch.space_content_id
            INNER JOIN users as u
            ON sc.user_id = u.id
            INNER JOIN content_type ct
            ON sc.type = ct.id
            INNER JOIN space_users AS su
            ON sc.space_id = su.space_id and sc.user_id = su.user_id
            INNER JOIN feature AS m
            ON su.module_id = m.id
    WHERE  sc.id = $1`,
            [id]
        );
    },
    get_bundle_content: (bundle_id) => {
        return pool.query(
            `select id, type, title, description, time_created, company_id, privacy_level, version, thumbnail_url, time_updated
      from bundle_content
      where id = $1`,
            [bundle_id]
        );
    },
    get_space_contents_markup: (space_id) =>
        pool.query(
            `select cm.id, cm.space_content_id, cm.mode as type, cm."attribute", cm."data"
            from content_markup as cm
            INNER JOIN space_contents sc
            ON sc.id = cm.space_content_id
            where sc.space_id = $1`,
            [space_id]
        ),
    get_space_contents_control: (space_id) => {
        return pool.query(
            `SELECT id,
                    space_content_id,
                    data,
                    mode as type,
                    time_updated
            FROM   (SELECT Row_number()
                            OVER (
                                partition BY mode, space_content_id
                                ORDER BY time_updated DESC) AS ROW,
                            cc.id,
                            space_content_id,
                            data,
                            mode,
                            time_updated
                    FROM   content_control as cc
                    INNER JOIN space_contents sc
                    ON sc.id = cc.space_content_id
                    where sc.space_id = $1
                    ) T
            WHERE  row = 1 `,
            [space_id]
        );
    },
    get_space_content_markups: (space_content_id) =>
        pool.query(
            `SELECT cm.id,
            cm.space_content_id,
            cm.mode as type,
            cm."attribute",
            cm."data"
      FROM   content_markup AS cm
      WHERE  cm.space_content_id = $1`,
            [space_content_id]
        ),

    get_space_content_controls: (space_content_id) =>
        pool.query(
            `SELECT id,
                    space_content_id,
                    data,
                    mode,
                    time_updated
            FROM   (SELECT Row_number()
                            OVER (
                                partition BY mode
                                ORDER BY time_updated DESC) AS ROW,
                            id,
                            space_content_id,
                            data,
                            mode,
                            time_updated
                    FROM   content_control
                    WHERE space_content_id = $1) T
            WHERE  row = 1 `,
            [space_content_id]
        ),

    get_space_remain_user_count: (space_id) =>
        pool.query(
            `SELECT count(id) as user_count
            FROM space_users AS su
            WHERE su.space_id = $1
                AND ( su.time_exit IS NULL
                    OR su.time_entry > su.time_exit )`,
            [space_id]
        ),

    add_space_content: (space_id, user_id, resource_id, option) => {
        return pool.query(
            `
            WITH updated AS (
                INSERT INTO space_contents
                (
                    space_id,
                    user_id,
                    resource_id,
                    type,
                    time_last_use,
                    option
                )
                SELECT $1 as space_id,
                        $2 as user_id,
                        $3 as resource_id,
                        R.type as type, 
                        Now() as time_last_use,
                        $4 as option
                 FROM resource AS R
                 WHERE R.id = $3
                 Returning *
                )
                   SELECT updated.id as id, 
                        updated.space_id,
                        updated.user_id,
                        updated.resource_id,
                        updated.user_id,
                        CT.name as type,
                        R.title,
                        R.description,
                        R.privacy_level,
                        CONCAT(R.folder, '/', R.id, '/', R.file_name) AS url,
                        CASE WHEN R.thumbnail_name IS NOT NULL THEN CONCAT(R.folder, '/', R.id, '/', R.thumbnail_name) ELSE NULL END AS thumbnail_url,
                        U.first_name,
                        U.last_name,
                        U.email,
                        U.profile_url,
                        updated.time_last_use,
                        updated.option
                   FROM updated
                   INNER JOIN resource AS R
                   ON updated.resource_id = R.id
                   INNER JOIN users AS U
                   ON updated.user_id = U.id
                   INNER JOIN content_type AS CT
                       ON updated.type = CT.id
            `,
            [space_id, user_id, resource_id, option]
        );
    },
    toggle_ar_on: (space_content_id, value) =>
        pool.query(
            `UPDATE space_contents
    SET option = jsonb_set(
        option::jsonb, 
        '{is_ar_on}', 
        $2::jsonb, 
        true)	
    WHERE id = $1
    RETURNING option->>'is_ar_on' as result;
    `,
            [space_content_id, value]
        ),

    toggle_ar_show: (space_content_id, value) =>
        pool.query(
            `UPDATE space_contents
    SET option = jsonb_set(
        option::jsonb, 
        '{is_ar_show}', 
        $2::jsonb, 
        true)	
    WHERE id = $1
    RETURNING option->>'is_ar_show' as result
    `,
            [space_content_id, value]
        ),

    add_space_ar_camera: (space_id, user_id, type, option) =>
        pool.query(
            `
            WITH updated AS (
             INSERT INTO space_contents
             (
                 space_id,
                 user_id,
                 type,
                 time_last_use,
                 option
             )
             SELECT $1 as space_id,
                    $2 as user_id,
                    CT.id as type, 
                    Now() as time_last_use,
                    $4 as option
             FROM   content_type AS CT 
             WHERE CT.name = $3
             Returning *
            )
            SELECT updated.id as id, CT.name as type, users.first_name,users.last_name, updated.time_last_use, updated.option, updated.user_id as user_id, users.email, users.profile_url
            FROM content_type AS CT
            LEFT OUTER JOIN updated
            on CT.id = updated.type
            INNER JOIN users
            on updated.user_id = users.id
            WHERE CT.id IN (SELECT type FROM updated)
            `,
            [space_id, user_id, type, option]
        ),
    remove_space_content: (space_content_id) =>
        pool.query(
            `WITH updated AS (
                UPDATE space_contents
                SET    time_finish = Now()
                WHERE  id = $1
                returning id, type)
            SELECT updated.id as id, content_type.name as type
            FROM content_type
            LEFT OUTER JOIN updated
            on content_type.id = updated.type
            WHERE content_type.id IN (SELECT type FROM updated)`,
            [space_content_id]
        ),

    update_space: (
        space_id,
        title,
        description,
        privacy_level
    ) => {
        return pool.query(
            `UPDATE space
            SET
                title = $2, 
                description = $3,
                privacy_level = $4,
                time_modified = now()
            WHERE id = $1
            RETURNING id, title, description`,
            [
                space_id,
                title,
                description,
                privacy_level,
            ]
        );
    },
    quit_space: (space_id) =>
        pool.query(
            `UPDATE space
            SET time_finish = now()
            WHERE id = $1
            RETURNING id`,
            [space_id]
        ),

    get_space_user_by_space_id_user_id: (space_id, user_id) => {
        return pool.query(
            `
      SELECT SU.user_id,
              US.email,
              US.first_name,
              US.last_name,
              US.profile_url,
              SU.is_owner,
              SU.has_control,
              SU.time_entry,
              F.NAME AS module_name
        FROM   space_users AS SU
              JOIN users AS US
                ON US.id = SU.user_id
              INNER JOIN feature AS F
                      ON SU.module_id = F.id
        WHERE  space_id = $1
              AND user_id = $2
              AND su.time_entry IS NOT NULL
              AND ( su.time_exit IS NULL
                      OR su.time_entry > su.time_exit ) `,
            [space_id, user_id]
        );
    },

    get_has_control_user_by_space_id: (space_id) => {
        return pool.query(
            `SELECT user_id
            FROM   space_users
            WHERE  space_id = $1
            AND has_control = true`,
            [space_id]
        );
    },

    update_space_user_by_has_control_user_id: (has_control, user_id) => {
        return pool.query(
            `UPDATE space_users
            SET    has_control = $2
            WHERE  user_id = $1 
            RETURNING user_id, has_control`,
            [user_id, has_control]
        );
    },

    get_report_time_finished: (user_id, guide_id) =>
        pool.query(
            "SELECT guide_id, id AS report_id, time_finish FROM report WHERE creator_id = $1 AND guide_id = $2 ORDER BY time_finish DESC",
            [user_id, guide_id]
        ),

    get_resource_download_by_resource_id: (resource_id) =>
        pool.query(
            "SELECT CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) AS url FROM resource WHERE id = $1",
            [resource_id]
        ),

    get_user_download_by_user_id: (user_id) =>
        pool.query("SELECT profile_url AS url FROM users WHERE id = $1", [
            user_id,
        ]),

    get_space_download_by_space_id: (space_id) =>
        pool.query("SELECT thumbnail_url AS url FROM space WHERE id = $1", [
            user_id,
        ]),

    save_company_group: (company_id, level, name) =>
        pool.query(
            "INSERT INTO company_group (company_id, level, name) VALUES ($1, $2, $3)",
            [company_id, level, name]
        ),

    save_company_group: (company_id, level, name) =>
        pool.query(
            "INSERT INTO company_group (company_id, level, name) VALUES ($1, $2, $3)",
            [company_id, level, name]
        ),

    insert_content_cotrol: (space_content_id, mode, data) => {
        return pool.query(
            `INSERT INTO content_control
                (
                    space_content_id,
                    mode,
                    data
                )
                VALUES
                (
                    $1,
                    $2,
                    $3
                )
                on conflict
                    ON CONSTRAINT cc_content_id_mode_ukey do UPDATE
                    set data = $3
                returning id,
                    space_content_id,
                    mode,
                    data`,
            [space_content_id, mode, data]
        );
    },

    update_content_cotrol: (space_content_id, mode, data) => {
        return pool.query(
            `UPDATE content_control
                SET data = $3, time_updated = now()
                WHERE space_content_id = $1 and mode = $2
                returning id,
                    space_content_id,
                    mode,
                    data`,
            [space_content_id, mode, data]
        );
    },

    upsert_content_markup: (id, space_content_id, mode, attribute, data) => {
        return pool.query(
            `INSERT INTO content_markup
                    (
                        id,
                        space_content_id,
                        mode,
                        attribute,
                        data
                    )
                    VALUES
                    (
                        $1,
                        $2,
                        $3,
                        $4,
                        $5
                    )
                    on conflict
                    ON CONSTRAINT content_markup_pkey do UPDATE
                    set attribute = $4,
                        data = $5
                    returning id,
                        space_content_id,
                        mode,
                        attribute,
                        data`,
            [id, space_content_id, mode, attribute, data]
        );
    },
    remove_content_markup: (id) =>
        pool.query(
            `DELETE FROM content_markup
            WHERE  id = $1
            returning id, space_content_id`,
            [id]
        ),

    delete_content_markups: (space_content_id) =>
        pool.query(
            `DELETE FROM content_markup
            WHERE  space_content_id = $1
            returning space_content_id`,
            [space_content_id]
        ),

    upsert_content_history: (id, time_start, time_finish) => {
        return pool.query(
            `INSERT INTO content_history
            (
                space_content_id,
                time_start
            )
            VALUES
            (
                $1,
                $2
            )
            on conflict 
            ON CONSTRAINT uq_space_content_id do update SET time_finish = $3
            RETURNING space_content_id as id`,
            [id, time_start, time_finish]
        );
    },

    force_end_content_history: (space_id) =>
        pool.query(
            `UPDATE content_history
            SET time_finish = now()
            WHERE space_content_id IN
                (SELECT sc.id
                FROM   space_contents sc
                WHERE  sc.space_id = $1)
                AND time_finish IS NULL`,
            [space_id]
        ),

    update_last_use_content: (space_content_id) =>
        pool.query(
            `UPDATE space_contents
            SET    time_last_use = now()
            WHERE  id = $1`,
            [space_content_id]
        ),

    update_last_use_content_camera: (space_id, user_id) => {
        return pool.query(
            `
            UPDATE content_history
            SET    time_finish = now()
            WHERE  space_content_id in (select sc.id
                FROM space_contents as sc
                inner join content_type as ct
                on sc.type = ct.id
                where (ct."name"='camera' or ct."name"='model' or ct."name"='screen_share') and user_id = $2 and space_id = $1
                order by time_last_use desc
                limit 1)
                RETURNING *
            `,
            [space_id, user_id]
        );
    },

    get_qr_data: (user_id) =>
        pool.query(
            `
            SELECT email, password
            FROM   users
            WHERE  id = $1
            `,
            [user_id]
        ),

    get_space_qr_data: (space_id) =>
        pool.query(
            `
            SELECT id
            FROM   space
            WHERE  id = $1
            `,
            [space_id]
        ),
    check_content_auth: (resource_id, user_id) =>
        pool.query(
            `
            SELECT CASE WHEN id IS NOT NULL THEN true ELSE false END AS has_auth
            FROM get_accessible_content_list($2)
            WHERE id = $1
            LIMIT 1
            `,
            [resource_id, user_id]
        ),

    get_favorite_users_assignable: (user_id, company_id, limit, keyword) =>
        pool.query(`
            SELECT 
                US.id, US.email, US.first_name, US.last_name, US.department, US.profile_url
            FROM users AS US
            WHERE 
                US.id NOT IN (
                    SELECT target_user_id 
                    FROM user_favorite
                    WHERE user_id = $1) AND 
                US.company_id = $2 AND 
                US.id != $1 AND (
                LOWER(first_name) like LOWER('%${keyword}%') OR
                LOWER(last_name) like LOWER('%${keyword}%') OR
                LOWER(email) like LOWER('%${keyword}%') OR
                LOWER(department) like LOWER('%${keyword}%')
                ) OR
                email = '${keyword}'
        LIMIT $3
        `,
            [user_id, company_id, limit]
        ),

        get_profile_favorite_users: (
            id,
            sort_key,
            sort_order,
            keyword,
            availability,
            page,
            limit,
        ) =>
            pool.query(
                `
                SELECT * 
                FROM (
                    SELECT DISTINCT ON (INNER_TABLE.user_id)
                    INNER_TABLE.time, US.id, US.first_name, US.last_name, US.profile_url, US.email, US.department,
                    CASE 
                        WHEN INNER_TABLE.path = 'PUT /api/logout' OR INNER_TABLE.path = 'PUT /api/user_activity_out' OR INNER_TABLE.path IS NULL THEN 0
                        WHEN INNER_TABLE.path = 'space' THEN 1
                        ELSE 2 END AS availability,
                    CASE 
                        WHEN INNER_TABLE.path = 'PUT /api/logout' OR INNER_TABLE.path = 'PUT /api/user_activity_out'  OR INNER_TABLE.path IS NULL THEN 'Not Available'
                        WHEN INNER_TABLE.path = 'space' THEN 'In Space'
                        ELSE 'Available' END AS availability_desc
                    FROM (
                    --  기본목록
                    SELECT 
                        target_user_id AS user_id, MAKE_DATE(1999, 1, 1)::timestamptz AS time, null AS path
                    FROM user_favorite
                    WHERE user_id = $1
    
                    UNION ALL
                        
                    SELECT user_id, time, path
                    FROM (
                        --API를 통한 마지막 활동    
                        SELECT DISTINCT ON (UA.user_id)
                            UA.user_id, UA.time, UA.path
                        FROM user_favorite AS UF
                        JOIN user_activity AS UA
                            ON UA.user_id = UF.target_user_id
                        WHERE UF.user_id = $1
                        ORDER BY UA.user_id, UA.time DESC
                    ) AS AA
                        
                    UNION ALL
    
                    SELECT user_id, time, path
                    FROM (
                        --스페이스 마지막 머문시간
                        SELECT DISTINCT ON (SU.user_id)
                            SU.user_id, SU.time_entry AS time, 'space' AS path
                        FROM user_favorite AS UF
                        JOIN space_users AS SU
                            ON SU.user_id = UF.target_user_id AND SU.time_entry IS NOT NULL
                        WHERE UF.user_id = $1 AND
                            ((SU.time_exit IS NULL AND SU.time_disconnect IS NULL) OR
                            (SU.time_entry > SU.time_exit AND SU.time_entry > SU.time_disconnect))
                        ORDER BY SU.user_id, SU.time_entry DESC
                    ) AS SA
                    ) AS INNER_TABLE
                    JOIN users AS US
                    ON US.id = INNER_TABLE.user_id
                    ORDER BY INNER_TABLE.user_id, INNER_TABLE.time DESC
                ) AS MIDDLE_TABLE
                WHERE 1=1
                ${
                    keyword
                        ? `AND
                    (
                        LOWER(first_name) like LOWER('%${keyword}%') OR
                        LOWER(last_name) like LOWER('%${keyword}%') OR
                        LOWER(email) like LOWER('%${keyword}%')
                    )`
                        : ""
                }
                ${availability ? `AND availability = ${availability}` : ""}
                ${sort_key ? `ORDER BY ${sort_key}` : ""}
                ${sort_key && sort_order ? sort_order : ""}
                ${page && limit ? `OFFSET ${page * limit} LIMIT ${limit}` : ""}
            `,[id]
            ),

    insert_profile_favorite_user: (id, target_id) =>
        pool.query(
            `INSERT INTO user_favorite (user_id,target_user_id)
            SELECT $1 ,unnest($2::uuid[])
            returning user_id, target_user_id`,
            [id, target_id]
        ),

    delete_profile_favorite_user: (id, target_id) =>
        pool.query(
            `DELETE
            FROM   user_favorite
            WHERE  user_id = $1
            AND    target_user_id = $2 returning target_user_id`,
            [id, target_id]
        ),

    update_space_user_time_disconnect: (space_id, user_id) =>
        pool.query(
            `UPDATE space_users
      SET time_disconnect = now() 
      WHERE space_id=$1 and user_id=$2`,
            [space_id, user_id]
        ),

    get_zombie_space_user: () =>
        pool.query(
            `
      UPDATE space_users
      SET time_exit = now(), time_disconnect = null
      WHERE id in (SELECT id
        FROM   space_users
        WHERE (time_exit is NULL OR time_entry > time_exit)
        	AND (time_disconnect is not null and Now() - time_disconnect >= interval '5 MINUTE'))
      Returning user_id, space_id`,
            []
        ),
    get_plan_list: () =>
        pool.query(`
    SELECT id, name
    FROM plan
    ORDER BY name desc
    `),

    get_sub_resource_list: (bundle_id) =>
        pool.query(
            `
            SELECT sc.resource_id AS id,
              r.title        AS NAME,
              ct.NAME        AS type,
              sc.description,
              r."size"
        FROM   sub_content AS sc
              INNER JOIN resource AS r
                      ON sc.resource_id = r.id
              INNER JOIN content_type AS ct
                      ON r."type" = ct.id
        WHERE  sc.bundle_id = $1 
        ORDER BY sequence asc
          `,
            [bundle_id]
        ),

    get_video_chapter_list: (content_id) =>
        pool.query(
            `
        SELECT id, resource_id, time, title, description, thumbnail_url
        FROM   chapter AS c
        WHERE  c.resource_id = $1
        ORDER BY time asc
      `,
            [content_id]
        ),

    get_video_chapter_keywords: (chapter_id) =>
        pool.query(
            `
        SELECT keyword
        FROM   chapter_keyword AS ck
        WHERE  ck.chapter_id = $1 
        ORDER BY keyword asc
      `,
            [chapter_id]
        ),

    add_space_bundle_content: (space_id, user_id, resource_id, option) => {
        return pool.query(
            `WITH updated AS (
        INSERT INTO space_contents
        (
            space_id,
            user_id,
            resource_id,
            type,
            time_last_use,
            option
        )
        SELECT $1 as space_id,
                $2 as user_id,
                $3 as resource_id,
                bc.type as type, 
                Now() as time_last_use,
                $4 as option
         FROM bundle_content AS bc
         where bc.id = $3
         Returning *
        )
           SELECT updated.id as id, 
                updated.space_id,
                updated.user_id,
                updated.resource_id,
                updated.user_id,
                CT.name as type,
                bc.title,
                bc.description,
                bc.privacy_level,
                NULL AS url,
                bc.thumbnail_url,
                updated.user_id as user_id, 
                U.first_name,
                U.last_name,
                U.email,
                U.profile_url,
                updated.time_last_use,
                updated.option
           FROM updated
           INNER JOIN bundle_content AS bc
           ON updated.resource_id = bc.id
           INNER JOIN users AS U
           ON updated.user_id = U.id
           INNER JOIN content_type AS CT
               ON updated.type = CT.id`,
            [space_id, user_id, resource_id, option]
        );
    },

    insert_bundle_content: (
        title,
        description,
        creator_id,
        company_id,
        privacy_level
    ) => {
        return pool.query(
            `
      INSERT INTO bundle_content (type, title, description, creator_id, time_created, company_id, privacy_level)
       SELECT CT.id as type,
              $1 as title,
              $2 as description,
              $3 as creator_id,
              now() as time_created,
              $4 as company_id,
              $5 as privacy_level
        FROM   content_type AS CT 
        WHERE CT.name = 'bundle'
      RETURNING id
      `,
            [title, description, creator_id, company_id, privacy_level]
        );
    },

    delete_bundle_content: (id) => {
        return pool.query(
            `
      delete from bundle_content where id = $1 returning thumbnail_url
      `,
            [id]
        );
    },

    update_bundle_content: (id, title, description, privacy_level) => {
        return pool.query(
            `
      update bundle_content as bc
      set title = $2,
      description = $3,
      privacy_level = $4
      where id = $1
      returning id, thumbnail_url
      `,
            [id, title, description, privacy_level]
        );
    },

    update_bundle_content_thumbnail: (id, thumbnail) => {
        return pool.query(
            `
      update bundle_content set thumbnail_url = $2 where id=$1
      `,
            [id, thumbnail]
        );
    },

    insert_sub_content: (bundle_id, resource_id, description, sequence) => {
        return pool.query(
            `
      INSERT INTO sub_content (bundle_id, resource_id, description, sequence)
       SELECT $1 as bundle_id,
              $2 as resource_id,
              $3 as description,
              $4 as sequence
      `,
            [bundle_id, resource_id, description, sequence]
        );
    },

    delete_sub_content: (bundle_id) => {
        return pool.query(
            `
      delete from sub_content where bundle_id = $1
      `,
            [bundle_id]
        );
    },
    delete_video_chapter: (resource_id) => {
        return pool.query(
            `
      delete from chapter where resource_id = $1
      `,
            [resource_id]
        );
    },
    insert_video_chapter: (
        resource_id,
        time,
        title,
        description,
        thumbnail_url
    ) => {
        return pool.query(
            `
      INSERT INTO chapter (resource_id, time, title, description, thumbnail_url)
      VALUES($1, $2, $3, $4, $5)
      returning id
    `,
            [resource_id, time, title, description, thumbnail_url]
        );
    },

    update_video_chapter_thumbnail: (thumbnail_url, chapter_id) => {
        return pool.query(
            `
     update chapter set thumbnail_url=$1 where id = $2
    `,
            [thumbnail_url, chapter_id]
        );
    },

    insert_chapter_keyword: (chapter_id, keyword) => {
        return pool.query(
            `
      INSERT INTO chapter_keyword ( chapter_id, keyword)
      VALUES($1, $2)
    `,
            [chapter_id, keyword]
        );
    },

    get_space_content_name: (content_id) => {
        return pool.query(
            `
      SELECT r.title
      FROM   space_contents AS sc
             INNER JOIN resource AS r
                     ON sc.resource_id = r.id
      WHERE  sc.id = $1
      UNION
      SELECT bc.title
      FROM   space_contents AS sc
             INNER JOIN bundle_content AS bc
                     ON sc.resource_id = bc.id
      WHERE  sc.id = $1 
      `,
            [content_id]
        );
    },
    get_space_user_module_id: (user_id) =>
        pool.query(
            `
      SELECT 
      UL.module_id as id
      FROM user_log AS UL
      WHERE UL.user_id = $1
      order by time_access desc
      limit 1
      `,
            [user_id]
        ),

    add_note_summary: (note_id, creator_id, company_id, privacy_level) =>
        pool.query(
            `
        WITH SI AS (
            SELECT title || '\`s note' AS title FROM space
            WHERE id = $1
        )
        INSERT INTO note (id, title, creator_id, company_id, privacy_level)
        SELECT $1, title, $2, $3, $4
        FROM SI
        ON CONFLICT (id)
        DO UPDATE SET time_updated = now()
        returning id;
        `,
            [note_id, creator_id, company_id, privacy_level]
        ),

    add_note_item: (
        note_id,
        space_content_id,
        resource_id,
        audio_resource_id,
        creator_id,
        title,
        description
    ) => {
        return pool.query(
            `
        INSERT INTO note_item (note_id, space_content_id, resource_id, audio_resource_id, creator_id, title, description)
        VALUES ($1, $2, $3, $4, $5, $6, $7)

        returning id;`,
            [
                note_id,
                space_content_id ?? null,
                resource_id ?? null,
                audio_resource_id,
                creator_id,
                title,
                description,
            ]
        );
    },

    update_note_edit: (description, note_id) => {
        return pool.query(
            `UPDATE note_item SET ${
                description ? `description = $1` : ""
            } , time_updated=now() WHERE id=$2  
      returning id, time_updated, description;`,
            [description, note_id]
        );
    },

    delete_note_read: (note_id) => {
        return pool.query(
            `DELETE FROM note_read
      WHERE note_id IN (
        SELECT id
        FROM note_item
        WHERE id = $1
      ) `,
            [note_id]
        );
    },

    insert_note_read: (notes, user_id) => {
        let body = "";
        for (let i = 0; i < notes.length; i++) {
            const note = notes[i];
            body += `('${note}', '${user_id}')`;

            if (i < notes.length - 1) {
                body += ",";
            }
        }
        return pool.query(
            `INSERT INTO note_read (note_id, user_id)
    VALUES ${body}
    ON CONFLICT (note_id, user_id) DO NOTHING;
    `
        );
    },

    insert_note_thread_read: (threads, user_id) => {
        return pool.query(
            `INSERT INTO note_thread_read (thread_id, time_read, user_id)
      SELECT id as thread_id, now() as time_read, $1 as user_id
      FROM note_thread
      where id in (${threads})`,
            [user_id]
        );
    },

    delete_note_edit: (note_id) => {
        return pool.query(`delete from note_item where id=$1 returning id`, [
            note_id,
        ]);
    },

    delete_note: (note_id) =>
        pool.query(
            `
        DELETE FROM note
        WHERE id = $1
        `,
            [note_id]
        ),

    delete_note_item: (item_id) =>
        pool.query(
            `
        DELETE FROM note_item
        WHERE id = $1
        `,
            [item_id]
        ),

    get_note_summary_by_id: (note_id) => {
        return pool.query(
            `
        SELECT id, title, description, creator_id, time_created, time_updated, company_id, privacy_level
        FROM note
        WHERE id = $1
        `,
            [note_id]
        );
    },

    get_note_items_by_id: (note_id, user_id) => {
        return pool.query(
            `
      SELECT
        NI.id AS id, NI.creator_id, NI.title, NI.description, NI.time_created, NI.time_updated, u.first_name, u.last_name, u.profile_url, u.email, 
        CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.id, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
        CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) AS url, CT.name as type,
        CASE WHEN NI.audio_resource_id IS NOT NULL THEN CONCAT(ARS.folder, '/', ARS.id, '/', ARS.file_name) ELSE null END AS audio_url,
        CASE WHEN NR.time_read IS NOT NULL THEN true ELSE false END AS is_read
        FROM note_item AS NI
        LEFT OUTER JOIN resource AS RS
            ON RS.id = NI.resource_id
        LEFT OUTER JOIN resource AS ARS
            ON ARS.id = NI.audio_resource_id
        INNER JOIN users AS u
            ON NI.creator_id = u.id
        LEFT OUTER JOIN space_contents AS SC
            ON NI.space_content_id = SC.id
        LEFT OUTER JOIN content_type AS CT
            ON SC.type = CT.id
        LEFT OUTER JOIN note_read AS NR
            ON NR.note_id = NI.id AND NR.user_id = $2
        WHERE NI.note_id = $1
        ORDER BY NI.time_created DESC
        `,
            [note_id, user_id]
        );
    },

    get_note_item_by_id: (note_item_id, user_id) => {
        return pool.query(
            `
        SELECT 
            NI.id AS id, NI.creator_id, NI.title, NI.description, NI.time_created, u.first_name, u.last_name, u.profile_url, u.email,
            CONCAT(RS.folder, '/', RS.id, '/', RS.file_name) AS url,
            CASE WHEN RS.thumbnail_name IS NOT NULL THEN CONCAT(RS.folder, '/', RS.id, '/', RS.thumbnail_name) ELSE NULL END AS thumbnail_url,
            CASE WHEN NI.audio_resource_id IS NOT NULL THEN CONCAT(ARS.folder, '/', ARS.id, '/', ARS.file_name) ELSE null END AS audio_url,
            CT.name as type,
            CASE WHEN NR.time_read IS NOT NULL THEN true ELSE false END AS is_read
            FROM note_item AS NI
            LEFT OUTER JOIN resource AS RS
                ON RS.id = NI.resource_id
            LEFT OUTER JOIN resource AS ARS
                ON ARS.id = NI.audio_resource_id
            INNER JOIN users AS u
                ON NI.creator_id = u.id
            LEFT OUTER JOIN space_contents AS SC
                ON NI.space_content_id = SC.id
            LEFT OUTER JOIN content_type AS CT
                ON SC.type = CT.id
            LEFT OUTER JOIN note_read AS NR
            	ON NR.note_id = NI.id AND NR.user_id = $2
            WHERE NI.id = $1
        `,
            [note_item_id, user_id]
        );
    },

    get_note_thread_summary: (note_item_id, user_id) => {
        return pool.query(
            `
      SELECT
        count(NT.id) AS count,
        SUM(
        CASE WHEN (SELECT id FROM note_thread_read WHERE thread_id = NT.id AND user_id = $2)
            IS NOT NULL THEN 0 ELSE 1 END) AS count_unread,
        MAX(time_created) AS time_last_thread
        FROM note_thread AS NT
        WHERE NT.item_id = $1
        `,
            [note_item_id, user_id]
        );
    },

    add_note_thread: (item_id, creator_id, reply) => {
        return pool.query(
            `
      WITH inserted AS (
        INSERT INTO note_thread (item_id, creator_id, reply)
        VALUES ($1, $2, $3)
        RETURNING *
      )
      SELECT 
          INS.id, INS.item_id, INS.reply, INS.time_created,
          US.id AS creator_id, US.first_name, US.last_name, US.email, US.profile_url
      FROM inserted AS INS
      JOIN users AS US
          ON US.id = INS.creator_id
      `,
            [item_id, creator_id, reply]
        );
    },

    get_note_thread: (item_id, user_id) => {
        return pool.query(
            `
        SELECT 
            NT.id, NT.time_created, NT.reply,
            US.id as user_id, US.first_name, US.last_name, US.email, US.profile_url,
            CASE WHEN NTR.time_read IS NOT NULL THEN true ELSE false END AS is_read
        FROM note_thread AS NT
        JOIN users AS US
            ON US.id = NT.creator_id
        LEFT OUTER JOIN note_thread_read AS NTR
            ON NTR.thread_id = NT.id AND NTR.user_id = $2
        WHERE NT.item_id = $1
        ORDER BY NT.time_created ASC;
      `,
            [item_id, user_id]
        );
    },

    read_note: (note_id, user_id) => {
        return pool.query(
            `
      INSERT INTO note_read (note_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (note_id, user_id)
      DO UPDATE
      SET time_read = now();
      `,
            [note_id, user_id]
        );
    },

    unread_note_all_user: (note_id) => {
        return pool.query(
            `
      DELETE FROM note_read
      WHERE note_id = $1
      `,
            [note_id]
        );
    },

    unread_note_thread_all_user: (note_thread_id) => {
        return pool.query(
            `
      DELETE FROM note_thread_read
      WHERE thread_id = $1
      `,
            [note_thread_id]
        );
    },

    get_space_option: (space_id) => {
        return pool.query(
            `select space_id, type, data from space_option where space_id=$1`,
            [space_id]
        );
    },

    get_space_option_by_type: (space_id, type) => {
        return pool.query(
            `select space_id, type, data from space_option where space_id=$1 and type=$2`,
            [space_id, type]
        );
    },

    upsert_space_option: (space_id, type, data) => {
        return pool.query(
            `INSERT INTO space_option
          (
            space_id,
              type,
              data
          )
          VALUES
          (
              $1,
              $2,
              $3
          )
          on conflict
              ON CONSTRAINT space_option_pkey do UPDATE
              set data = $3
          returning 
          space_id,
              type,
              data`,
            [space_id, type, data]
        );
    },

    delete_space_option: (space_id, type) => {
        return pool.query(
            `delete from space_option where space_id=$1 and type=$2`,
            [space_id, type]
        );
    },

    read_note_thread: (thread_id, user_id) => {
        return pool.query(
            `
      INSERT INTO note_thread_read (thread_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (thread_id, user_id)
      DO UPDATE
      SET time_read = now();
      `,
            [thread_id, user_id]
        );
    },

    unread_note_thread: (thread_id, user_id) => {
        return pool.query(
            `
      DELETE FROM note_thread_read
      WHERE thread_id = $1 AND user_id = $2
      `,
            [thread_id, user_id]
        );
    },

    unread_note_thread: (thread_id, user_id) => {
        return pool.query(
            `
      DELETE FROM note_thread_read
      WHERE thread_id = $1 AND user_id = $2
      `,
            [thread_id, user_id]
        );
    },

    get_agora_uid: (space_id) => {
        return pool.query(
            `
      SELECT ROW_NUMBER() OVER (ORDER BY seq) as uid, user_id
      FROM space_users
      WHERE space_id = $1
      `,
            [space_id]
        );
    },

    delete_space_user: (space_id, user_id) => {
        return pool.query(
            `
      DELETE
      FROM space_users
      WHERE space_id = $1 AND user_id = $2
      `,
            [space_id, user_id]
        );
    },

    get_company_custom_landing_info: (url) => {
        return pool.query(
            `
      SELECT path
      FROM custom_landing
      WHERE url = $1
      `,
            [url]
        );
    },

    get_digital_expert_info: (company_id) => {
        return pool.query(
        `
            SELECT app_address, api_address, api_key, model
            FROM digital_expert
            WHERE company_id = $1;
        `,
            [company_id]
        );
    },
};

module.exports = query;
