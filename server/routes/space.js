const query = require("../query");
const {
    AUTHENTICATE
} = require("../services/authentication");
const apiFilter = require("../utils/api_filter");
const logger = require("../utils/logger")("space.js");
const {
    editRoom,
    banUser,
    takeControlUser,
    openContent,
    activateContents,
    closeContents,
    requestOpenContents,
    exitUser,
    addMemo
} = require("../utils/soket_server");
const notification = require("../utils/notification");
const storage = require("../utils/storage");
const {
    encodeAES,
    decodeAES
} = require("../utils/crypto_rsa.js");
const keys = require("../../config/keys");
const url = require("url");
const getExtension = require("../utils/get_extension");
const spaceProcessor = require('../processors/space_processor');
const {
    exportEmitSocket
} = require('../gateway/socket/socket_gateway')
const {
    v4: uuidv4
} = require("uuid");
const commonTypes = require('../common_types');

module.exports = (app) => {
    app.get("/api/spaces", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id
            } = req.user;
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
            if (!apiFilter.validateUUIDFilter(privacy_level)) {
                privacy_level = apiFilter.validateFilter(privacy_level);
                const privacy_level_id = await query.get_privacy_id(privacy_level);
                if (privacy_level_id.rows.length > 0)
                    privacy_level = privacy_level_id.rows[0].id;
            }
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

                let creator = await query.get_user_by_value("id", space.creator_id);
                if (creator.rows[0].profile_url !== null) {
                    creator.rows[0].profile_url = await storage.convertResourceAddress(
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
                            element.profile_url = await storage.convertResourceAddress(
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

                let inviteResult = await query.check_user_is_invited(space.id, id);
                space["is_invited"] = inviteResult.rows[0].is_invited;
            }

            //3 get new invited space count
            const newInvitedCountResult = await query.get_new_invited_count(id);
            const newInvitedCount = newInvitedCountResult.rows[0].new_invited_spaces;

            return res.status(200).send({
                is_success: true,
                result: {
                    page,
                    limit,
                    invite_count: newInvitedCount,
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
            const {
                id,
                company_id,
                module_id
            } = req.user;

            //2. 생성할 방 정보
            let {
                title,
                description,
                privacy_level,
                thumbnail_url
            } = req.body;

            title = apiFilter.validateFilter(title);
            thumbnail_url = apiFilter.validateFilter(thumbnail_url);

            if (!apiFilter.validateUUIDFilter(privacy_level)) {
                privacy_level = apiFilter.validateFilter(privacy_level);
                const privacy_level_id = await query.get_privacy_id(privacy_level);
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
            const {
                first_name
            } = req.user;

            let {
                space_id,
                title,
                description,
                privacy_level,
                thumbnail_url
            } =
            req.body;

            title = apiFilter.validateFilter(title);
            description = apiFilter.validateFilter(description);
            thumbnail_url = apiFilter.validateFilter(thumbnail_url);

            if (!apiFilter.validateUUIDFilter(privacy_level)) {
                privacy_level = apiFilter.validateFilter(privacy_level);
                privacy_level = await query.get_privacy_id(privacy_level).rows[0].id;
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
            editRoom(space_id, space.rows[0]);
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
            const {
                id
            } = req.user;

            //space 정보
            let {
                space_id
            } = req.body;

            const results = await spaceProcessor.spaceClose(space_id, id, false);
  
              if (results[commonTypes.SPACE_CLOSED].is_success) {
                logger.info(`space closed: ${space_id}`);
                exportEmitSocket({
                    space_id: space_id,
                    responseType: commonTypes.NOTIFY,
                    result: [{
                        transaction_id:'',
                        type: commonTypes.NOTIFY,
                        option:{},
                        sender_id: commonTypes.SERVER_ID,
                        event: commonTypes.USER_SPACE_CLOSE,
                        data: results[commonTypes.USER_SPACE_CLOSE],
                      }],
                  });

                return res.status(201).send({
                    is_success: true,
                    message: "Space successfully deleted",
                });
  
              } else {
                return res.status(200).send({
                    is_success: false,
                    message: 'You do not have permission to delete.',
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

    app.post("/api/space_content_open", AUTHENTICATE, async (req, res) => {
        try {
            // 1. 추가할 contents 정보
            const {
                id
            } = req.user;

            const {
                space_id,
                resource_id
            } = req.body;

            let {
                option
            } = req.body;

            option = apiFilter.validateJSON(option);

            const resource = await query.get_resource_data_by_id(resource_id);
            let space_content = null
            if (resource.rows.length === 0) {
                space_content = await query.add_space_bundle_content(
                    space_id,
                    id,
                    resource_id,
                    option
                );
            } else {
                space_content = await query.add_space_content(
                    space_id,
                    id,
                    resource_id,
                    option
                );
            }

            const space_content_markups = await query.get_space_content_markups(
                space_content.rows[0].id
            );

            await Promise.all(
                space_content.rows.map(async (element) => {
                    if (element.url) {
                        element.extension = getExtension(element.url);
                        element.url = await storage.convertResourceAddress(element.url);
                    }

                    switch (element.type) {
                        case 'bundle':
                            let resources = []
                            const resource_list = await query.get_sub_resource_list(resource_id);
                            await Promise.all(
                                resource_list.rows.map(async (element) => {
                                    resources.push({
                                        id: element.id,
                                        name: element.name,
                                        type: element.type,
                                        description: element.description,
                                        info: {
                                            size: element.size
                                        }
                                    })
                                })
                            )

                            element.data = {
                                'sub-resources': resources
                            }
                            break;

                        case 'video':
                            let chapters = []
                            const chapter = await query.get_video_chapter_list(element.resource_id);
                            for (let i = 0; i < chapter.rows.length; i++) {
                                const keywords = await query.get_video_chapter_keywords(chapter.rows[i].id);
                                if (chapter.rows[i].thumbnail_url !== null) {
                                    chapter.rows[i].thumbnail_url = await storage.convertResourceAddress(
                                        chapter.rows[i].thumbnail_url
                                    );
                                }
                                chapters.push({
                                    id: chapter.rows[i].id,
                                    timestamp: chapter.rows[i].time,
                                    title: chapter.rows[i].title,
                                    description: chapter.rows[i].description,
                                    info: {
                                        keywords: keywords.rows.map(row => row.keyword),
                                        thumbnail_url: chapter.rows[i].thumbnail_url
                                    }
                                })
                            }

                            element.data = {
                                'chapters': chapters
                            }
                            break;
                    }

                    element.markups = space_content_markups.rows;
                })
            );

            // 3. 화면 동기화
            openContent(space_id, space_content.rows[0], id);

            // 4. contents open history 저장
            await query.upsert_content_history(
                space_content.rows[0].id,
                new Date().toUTCString(),
                null
            );

            return res.status(201).send({
                is_success: true,
                content: space_content.rows[0],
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

    app.post("/api/space_ar_camera_open", AUTHENTICATE, async (req, res) => {
        try {
            // 1. 추가할 contents 정보
            const {
                id,
                module_id
            } = req.user;

            const {
                space_id,
            } = req.body;

            let {
                option,
            } = req.body;

            // 1. DB 데이터 저장
            const content = await query.add_space_ar_camera(space_id, id, "camera", option);

            // 2. module 이름 가져오기
            const modules = await query.get_modules();
            const module = modules.rows.find(
                (element) => element.id === module_id
            ).name;

            // 3. 화면 동기화
            openContent(
                space_id, {
                    ...content.rows[0],
                    module_name: module,
                },
                id
            );

            // 4. ar camera open history 저장
            await query.upsert_content_history(
                content.rows[0].id,
                new Date().toUTCString(),
                null
            );

            return res.status(201).send({
                is_success: true,
                content: content.rows[0],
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

    app.post("/api/memo", AUTHENTICATE, async (req, res) => {
        try {
            // 1. 추가할 contents 정보
            const {
                id,
                first_name,
                last_name,
                profile_url
            } = req.user;

            const {
                space_id,
                content_id,
                data
            } = req.body;

            const memo_id = uuidv4();
            const time_created = new Date().toISOString();

            if (!space_id) {
                return res.status(200).send({
                    is_success: false,
                    message: "space_id is required",
                });
            }

            let content = null
            if (content_id) {
                content = await query.get_space_content_name(content_id);
                content = content.rows.length > 0 ? content.rows[0].title : null;
            }

            addMemo(space_id, id, first_name, last_name, profile_url, memo_id, time_created, content_id, content, data);

            return res.status(201).send({
                is_success: true,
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

    app.put("/api/space_content_activate", AUTHENTICATE, async (req, res) => {
        try {
            const user_id = req.user.id;
            const {
                space_id,
                id
            } = req.body;

            const space_contents_control = await query.get_space_content_controls(id);
            const space_content_markups = await query.get_space_content_markups(id);

            const arrStrControls = space_contents_control.rows.map((element) => {
                return JSON.stringify(element);
            });

            const arrStrMarkups = space_content_markups.rows.map((element) => {
                return JSON.stringify(element);
            });

            //2. 화면 동기화
            activateContents(space_id, user_id, id, arrStrControls, arrStrMarkups);

            //3. 마지막 사용시간 저장
            await query.update_last_use_content(id);

            return res.status(201).send({
                is_success: true,
                result: {
                    id: id,
                    markups: arrStrMarkups,
                    controls: arrStrControls,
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

    app.put("/api/space_content_remove", AUTHENTICATE, async (req, res) => {
        try {
            const {
                space_id,
                id
            } = req.body;

            //1. contents 제거 시간 저장
            const content = await query.upsert_content_history(
                id,
                null,
                new Date().toUTCString()
            );

            //2. 화면 동기화
            closeContents(space_id, content.rows[0].id, req.user.id);

            //3. 마지막 사용시간 저장
            await query.update_last_use_content(content.rows[0].id);

            return res.status(201).send({
                is_success: true,
                id: content.rows[0].space_content_id,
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

    app.put("/api/space_invite_user", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id,
                module_id,
                first_name,
                last_name
            } = req.user;

            let {
                users,
                space_id
            } = req.body;

            if (!space_id) {
                return res.status(200).send({
                    is_success: false,
                    message: "Can not find an active space matchig the requested information",
                });
            }

            //2-1. send inviation
            let success_count = 0;
            const qr = await query.get_space_qr_data(space_id);
            const space = await query.get_space_by_space_id(space_id);
            const encrypted = encodeAES({
                ...qr.rows[0],
                user_id: id,
            });
            const modules = await query.get_modules();
            const module = modules.rows.find(
                (element) => element.id === module_id
            ).name;

            for (let i = 0; i < users.length; i++) {
                let user = users[i];

                await notification
                    .sendSpaceInvitation(
                        id,
                        user.id,
                        encodeURIComponent(encrypted),
                        module,
                        space.rows[0].title,
                        space.rows[0].description ? space.rows[0].description : '',
                        `${space.rows[0].first_name} ${space.rows[0].last_name}`,
                    )
                    .then(() => {
                        success_count++;
                    });

                //2-9. save history
                await query.invite_user_space(space_id, user.id);
            }

            return res.status(201).send({
                is_success: true,
                message: `sent invitation to ${success_count} user`,
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.put("/api/space_join", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id,
                module_id
            } = req.user;

            let {
                space_id
            } = req.body;

            space_id = apiFilter.validateFilter(space_id);

            await query.insert_user_space(
                space_id,
                id,
                true,
                false,
                false,
                module_id
            );

            logger.debug(space_id)
            logger.info(`Space join requested: ${id}`);
            return res.status(201).send({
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

    app.put("/api/space_exit", AUTHENTICATE, async (req, res) => {
        try {
            // 1. space 나가기 시간
            const {
                id
            } = req.user;
            const {
                space_id
            } = req.body;

            // 2. 나가기 시간 DB 데이터 저장
            const user = await query.exit_user_space(space_id, id);

            const content = await query.update_last_use_content_camera(space_id, id);

            if (content.rows.length > 0) {
                content.rows.map((element) => {
                    closeContents(space_id, element.space_content_id);
                });
            }

            exitUser(space_id, id);

            return res.status(201).send({
                is_success: true,
                message: user.rows[0].time_exit,
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.put("/api/space_ban_user", AUTHENTICATE, async (req, res) => {
        try {
            //1. space_user 정보
            const {
                id
            } = req.user;
            const {
                space_id,
                user_id
            } = req.body;

            //2-1. 권한확인
            const user = await query.get_space_user_by_space_id_user_id(space_id, id);

            //2-2. space user ban
            if (user.rows[0].has_control) {
                banUser(space_id, user_id);

                //3. space user DB update
                await query.exit_user_space(space_id, user_id);
                return res.status(201).send({
                    is_success: true,
                    message: "",
                });
            } else {
                return res.status(200).send({
                    is_success: false,
                    message: "You do not have control.",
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

    app.put("/api/space_take_control", AUTHENTICATE, async (req, res) => {
        try {
            //1. space_user 정보
            const {
                id
            } = req.user;

            const {
                space_id
            } = req.body;

            //1. space user DB update
            let giver = await query.get_has_control_user_by_space_id(space_id);

            if (giver.rows.length > 0)
                giver = await query.update_space_user_by_has_control_user_id(
                    false,
                    giver.rows[0].user_id
                );

            const receiver = await query.update_space_user_by_has_control_user_id(
                true,
                id
            );

            // 2. space 주소가져오기
            takeControlUser(space_id, giver.rows[0], receiver.rows[0]);

            return res.status(201).send({
                is_success: true,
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

    app.put("/api/space_request_content", AUTHENTICATE, async (req, res) => {
        try {
            const {
                space_id,
                resource_id,
                target_user_id
            } = req.body;

            //1. check tartget user has auth to open resource
            const auth_result = await query.check_content_auth(
                resource_id,
                target_user_id
            );
            if (auth_result.rowCount == 0 || auth_result.rows[0].has_auth != true) {
                logger.info(`Target user dosen't have authority to open content`);
                return res.status(200).send({
                    is_success: false,
                    message: `Target user dosen't have authority to open content`,
                });
            }

            //2. hand over request
            requestOpenContents(space_id, resource_id, target_user_id);

            return res.status(201).send({
                is_success: true,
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

    app.get("/api/space_qr", AUTHENTICATE, async (req, res) => {
        try {
            const {
                id
            } = req.user;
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
            let {
                id,
                user_id
            } = decodeAES(req.query.qr);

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