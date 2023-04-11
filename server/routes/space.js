const query = require("../query");
const { AUTHENTICATE } = require("../services/authentication");
const apiFilter = require("../utils/api_filter");
const logger = require("../utils/logger")("space.js");
const storage = require("../utils/storage");
const agora = require("../utils/agora");
const getExtension = require('../utils/get_extension');
const { encodeAES, decodeAES } = require("../utils/cipher.js");
const keys = require("../../config/keys");
const url = require("url");
const spaceProcessor = require("../processors/space_processor");
const { exportEmitSocket } = require("../gateway/socket/socket_gateway");
const commonTypes = require("../common_types");

module.exports = (app) => {
    app.put("/api/space_join", AUTHENTICATE, async (req, res) => {
        try {
            const { id, module_id } = req.user;
            const { space_id } = req.body;
            
            // 1. log user entry
            await query.insert_user_space(space_id, id, true, false, false, module_id);

            // 2. get sync data
            const info = await spaceProcessor.getSpaceGeneralInfo(space_id);
            const { attendees, host, controller } = await spaceProcessor.getSpaceUsers(space_id);
            const { contents, active_content } = await spaceProcessor.getSpaceContents(space_id);
            const notes = await spaceProcessor.getNotes(space_id);

            // 3. make agora token
            const tokenInfo = agora.issueToken(space_id, id);

            // 4. response
            return res.status(200).send({
                is_success: true,
                space_id: space_id,
                space: {
                    info,
                    controller,
                    host,
                    active_content,
                    attendees,
                    contents,
                    notes
                },
                agora : tokenInfo,
                message: '',
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });
    
    app.put('/api/space_exit', AUTHENTICATE, async (req, res) => {
        try {
          const { id } = req.user;
    
          //space 정보
          let { space_id } = req.body;
    
          await query.exit_user_space(space_id, id);
    
          return res.status(201).send({
            is_success: true,
            message: 'Space successfully exit',
          });
        } catch (error) {
          logger.error(error.message);
          return res.status(200).send({
            is_success: false,
            message: error.message,
          });
        }
      });
    

    app.put("/api/space_token", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const { space_id } = req.body;

            // 1. make agora token
            const tokenInfo = agora.issueToken(space_id, id);

            // 2. response
            return res.status(200).send({
                is_success: true,
                agora : tokenInfo,
                message: '',
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.get("/api/spaces", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            let {
                keyword,
                creator_name,
                company_name,
                privacy_level,
                duration,
                sort_key,
                sort_order,
                page,
                limit,
            } = req.query;

            let total_count;
            let space_list;

            // validate filters
            keyword = apiFilter.validateFilter(keyword, false);
            creator_name = apiFilter.validateFilter(creator_name, false);
            company_name = apiFilter.validateFilter(company_name, false);
            privacy_level = apiFilter.validateFilter(privacy_level);

            // DURATION AS MINUTE : 60 == 1HR
            duration = apiFilter.validateFilter(duration);
            sort_key = apiFilter.validateSortKey("content", sort_key);
            sort_order = apiFilter.validateSortOrder(sort_order);

            //1. get space list
            total_count = await query.get_space_count({
                user_id: id,
                keyword,
                creator_name,
                company_name,
                privacy_level,
                duration,
            });

            space_list = await query.get_space_list({
                user_id: id,
                keyword,
                creator_name,
                company_name,
                privacy_level,
                duration,
                sort_key,
                sort_order,
                page,
                limit,
            });

            //2. map space other info
            for (let i = 0; i < space_list.rows.length; i++) {
                let space = space_list.rows[i];

                if (space.thumbnail_url !== null) {
                    space.thumbnail_url = await storage.convertResourceAddress(
                        space.thumbnail_url
                    );
                }

                let creator = await query.get_user_by_value(
                    "id",
                    space.creator_id
                );
                if (creator.rows[0].profile_url !== null) {
                    creator.rows[0].profile_url =
                        await storage.convertResourceAddress(
                            creator.rows[0].profile_url
                        );
                }
                space["creator"] = {
                    id: creator.rows[0].id,
                    profile_url: creator.rows[0].profile_url,
                    first_name: creator.rows[0].first_name,
                    last_name: creator.rows[0].last_name,
                };

                let users = await query.get_space_users(space.id);
                let user_list = [];
                await Promise.all(
                    users.rows.map(async (element) => {
                        if (element.profile_url !== null) {
                            element.profile_url =
                                await storage.convertResourceAddress(
                                    element.profile_url
                                );
                        }
                        user_list.push({
                            id: element.user_id,
                            profile_url: element.profile_url,
                            first_name: element.first_name,
                            last_name: element.last_name,
                        });
                    })
                );
                space["users"] = user_list;

                let inviteResult = await query.check_user_is_invited(
                    space.id,
                    id
                );
                space["is_invited"] = inviteResult.rows[0].is_invited;
            }

            //3 get new invited space count
            const newInvitedCountResult = await query.get_new_invited_count(id);
            const newInvitedCount =
                newInvitedCountResult.rows[0].new_invited_spaces;

            return res.status(200).send({
                is_success: true,
                result: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    invite_count: parseInt(newInvitedCount),
                    total_count: parseInt(total_count.rows[0].total_count),
                    spaces: space_list.rows,
                },
                message: "",
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.post("/api/space", AUTHENTICATE, async (req, res) => {
        try {
            // 1. user 접속 정보
            const { id, company_id, module_id } = req.user;

            //2. 생성할 방 정보
            let { title, description, privacy_level, thumbnail_url } = req.body;

            title = apiFilter.validateFilter(title);
            thumbnail_url = apiFilter.validateFilter(thumbnail_url);

            if (!apiFilter.validateUUIDFilter(privacy_level)) {
                privacy_level = apiFilter.validateFilter(privacy_level);
                const privacy_level_id = await query.get_privacy_id(
                    privacy_level
                );
                if (privacy_level_id.rows.length > 0)
                    privacy_level = privacy_level_id.rows[0].id;
            }

            //FIXME: THIS IS TEMPORARY LOGIC, CLIENT MUST HAND OVER PRIVACY LEVEL
            if (privacy_level == null) {
                //set default privacy level as public
                const data = await query.get_default_privacy_level();
                if (data.rowCount > 0) {
                    privacy_level = data.rows[0].id;
                }
            }

            if (thumbnail_url) {
                const result = await query.get_space_sample_thumbnail();
                thumbnail_url = result.rows[0].url;
            }

            // 5. space 생성 정보 저장
            const space = await query.create_space(
                title,
                privacy_level,
                description,
                company_id,
                thumbnail_url
            );

            // 6. space 생성 user 정보 저장
            await query.insert_user_space(
                space.rows[0].id,
                id,
                false,
                true,
                true,
                module_id
            );

            logger.info(`Space created: ${space.rows[0].id}`);
            return res.status(201).send({
                is_success: true,
                result: space.rows[0].id,
                message: "Space successfully created",
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.put("/api/space", AUTHENTICATE, async (req, res) => {
        try {
            const { first_name } = req.user;

            let { space_id, title, description, privacy_level, thumbnail_url } =
                req.body;

            title = apiFilter.validateFilter(title);
            description = apiFilter.validateFilter(description);
            thumbnail_url = apiFilter.validateFilter(thumbnail_url);

            if (!apiFilter.validateUUIDFilter(privacy_level)) {
                privacy_level = apiFilter.validateFilter(privacy_level);
                privacy_level = await query.get_privacy_id(privacy_level)
                    .rows[0].id;
            }

            //FIXME: THIS IS TEMPORARY LOGIC, CLIENT MUST HAND OVER PRIVACY LEVEL
            if (privacy_level == null) {
                //set default privacy level as public
                const data = await query.get_default_privacy_level();
                if (data.rowCount > 0) {
                    privacy_level = data.rows[0].id;
                }
            }

            if (title == null) {
                title = `${first_name}'s space`;
            }

            // 2. space 정보 DB 저장
            const space = await query.update_space(
                space_id,
                title,
                description,
                privacy_level,
                thumbnail_url
            );
            return res.status(201).send({
                is_success: true,
                message: "Space successfully updated",
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.put("/api/space_quit", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;

            //space 정보
            let { space_id } = req.body;

            const results = await spaceProcessor.spaceClose(
                space_id,
                id,
                false
            );

            if (results[commonTypes.SPACE_CLOSED].is_success) {
                logger.info(`space closed: ${space_id}`);
                exportEmitSocket({
                    space_id: space_id,
                    responseType: commonTypes.NOTIFY,
                    result: [
                        {
                            transaction_id: "",
                            type: commonTypes.NOTIFY,
                            option: {},
                            sender_id: commonTypes.SERVER_ID,
                            event: commonTypes.USER_SPACE_CLOSE,
                            data: results[commonTypes.USER_SPACE_CLOSE],
                        },
                    ],
                });

                return res.status(201).send({
                    is_success: true,
                    message: "Space successfully deleted",
                });
            } else {
                return res.status(200).send({
                    is_success: false,
                    message: "You do not have permission to delete.",
                });
            }
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.get("/api/space_qr", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const qr = await query.get_space_qr_data(req.query.id);
            const encrypted = encodeAES({
                ...qr.rows[0],
                user_id: id,
            });

            logger.info("Space QR data");

            res.status(200).send({
                is_success: true,
                result: `${
                    keys.server_address
                }/api/space_join_qr?qr=${encodeURIComponent(encrypted)}`,
                message: "You have successfully Space QR data",
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.get("/api/space_join_qr", async (req, res) => {
        try {
            let { id, user_id } = decodeAES(req.query.qr);

            let module_name = req.query.module_name;

            space_id = apiFilter.validateFilter(id);
            user_id = apiFilter.validateFilter(user_id);

            const module_id_result = await query.get_module_id(module_name);

            if (module_id_result.rowCount == 0) {
                logger.info(`Can not find module: ${module_name}`);
                return res.status(200).send({
                    is_success: false,
                    message: `Can not find module: ${module_name}`,
                });
            }
            let module_id = module_id_result.rows[0].id;

            await query.insert_user_space(
                space_id,
                user_id,
                true,
                false,
                false,
                module_id
            );

            if (module_name === "zinnoHUB") {
                return res.redirect(
                    url.format({
                        pathname: `/space/view`,
                        query: {
                            space_id: space_id,
                        },
                    })
                );
            }

            return res.status(200).send({
                is_success: true,
                space_id: space_id,
                message: "",
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });
};
