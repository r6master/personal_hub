const query = require("../query");
const { AUTHENTICATE } = require("../services/authentication");
const spaceContentProcessor = require("../processors/space_content_processor");
const apiFilter = require("../utils/api_filter");
const logger = require("../utils/logger")("space.js");
const storage = require("../utils/storage");
const { encodeAES, decodeAES } = require("../utils/cipher.js");
const keys = require("../../config/keys");
const url = require("url");
const commonTypes = require("../common_types");
const notification = require("../utils/notification");
const color = require("../utils/string_color");
const agora = require("../utils/agora");
const { broadcastSocketIncludeSender, sendSocketToRedundantUser } = require("../gateway/socket/socket_gateway");

module.exports = (app) => {
    app.get("/api/spaces", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            let {
                keyword,
                creator_name,
                company_name,
                privacy_level,
                start_date_time,
                end_date_time,
                sort_key,
                sort_order,
                page,
                group,
                limit,
            } = req.query;

            let total_count;
            let space_list;

            // validate filters
            start_date_time = apiFilter.validateFilter(start_date_time, false);
            end_date_time = apiFilter.validateFilter(end_date_time, false);
            group = apiFilter.validateFilter(group, false);
            keyword = apiFilter.validateFilter(keyword, false);
            creator_name = apiFilter.validateFilter(creator_name, false);
            company_name = apiFilter.validateFilter(company_name, false);
            privacy_level = apiFilter.validateFilter(privacy_level);
            sort_key = apiFilter.validateSortKey("content", sort_key);
            sort_order = apiFilter.validateSortOrder(sort_order);
            page = apiFilter.validatePositiveNumber(page);
            limit = apiFilter.validatePositiveNumber(limit);

            //1. get space list
            total_count = await query.get_space_count({
                user_id: id,
                keyword,
                creator_name,
                company_name,
                privacy_level,
                start_date_time,
                end_date_time,
                group,
            });

            space_list = await query.get_space_list({
                user_id: id,
                keyword,
                creator_name,
                company_name,
                privacy_level,
                start_date_time,
                end_date_time,
                sort_key,
                sort_order,
                group,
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
                if (creator.rowCount) {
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
                }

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

    app.get("/api/space", AUTHENTICATE, async (req, res) => {
        try {
            const { space_id } = req.query;
            const space = await query.get_space_by_id(space_id);
            const space_group = await query.get_space_assigned_groups(
                space_id
            );
            const groups = space_group.rows.map((element) => element.group_id);

            if(space.rowCount === 0) {
                //rasie error
                throw new Error('Invalid space id');
            }

            return res.status(200).send({
                is_success: true,
                result: {
                    space_info: space.rows[0],
                    groups,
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
            let { title, description, privacy_level, thumbnail_url, groups } =
                req.body;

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

            if (groups) {
                // 6. space 생성 group 정보 저장
                for (let group of groups) {
                    await query.insert_group_space(space.rows[0].id, group);
                }
            }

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
            let { space_id, title, description, privacy_level, groups } = req.body;

            title = apiFilter.validateFilter(title);
            description = apiFilter.validateFilter(description);
            privacy_level = apiFilter.validateDefaultValueFilter(privacy_level, 'PRIVATE');

            //privacy level id로 변환
            const privacy_level_id = await query.get_privacy_id(privacy_level);
            if(privacy_level_id.rowCount === 0) {
                //raise error
                throw new Error('Invalid privacy level');
            }
            

            // space 정보 DB 저장
            await query.update_space(
                space_id,
                title,
                description,
                privacy_level_id.rows[0].id,
            );

            //그룹인 경우 그룹 정보 저장
            if (groups) {
                await query.insert_groups_space(space_id, groups);
            }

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

    app.put("/api/space_join", AUTHENTICATE, async (req, res) => {
        let result = {};
        try {
            const { id, module_id } = req.user;
            const { space_id } = req.body;

            logger.info("socket space join");
            const redundancyResult = await query.check_user_redundancy_space(space_id, id);
            if(redundancyResult.rowCount === 1 && redundancyResult.rows[0].is_redundancy) {
                //중복유저 존재 핸들링
                sendSocketToRedundantUser(space_id, id);
            }

            // 1. log user entry
            await query.insert_user_space(
                space_id,
                id,
                true,
                false,
                false,
                module_id
            );

            // 2. make agora token
            const tokenInfo = await agora.issueToken(space_id, id);

            // 3. get sync data
            const space = await query.get_space_by_id(space_id);
            const space_option = await query.get_space_option(space_id);
            const users = await query.get_space_users(space_id);
            const space_group = await query.get_space_assigned_groups(
                space_id
            );
            const groups = space_group.rows.map((element) => element.group_id);

            result = {
                ...result,
                info: {
                    id: space.rows[0].id,
                    title: space.rows[0].title,
                    description: space.rows[0].description,
                    privacy_level: space.rows[0].privacy_level,
                    company_id: space.rows[0].company_id,
                    time_created: space.rows[0].time_created,
                    space_group: groups,
                },
                host: space.rows[0].user_id,
                space_option: {},
            };

            for (let row of space_option.rows) {
                result.space_option = {
                    ...result.space_option,
                    [row.type]: row.data,
                };
            }

            let presenter = null;
            let attendees = {};
            for (let i = 0; i < users.rowCount; i++) {
                const user = users.rows[i];
                if (user.has_control) {
                    presenter = user.user_id;
                }

                const colorCode = color.extractColorFromOrder(user.uid - 1);
                attendees[user.user_id] = {
                    info: {
                        id: user.user_id,
                        first_name: user.first_name,
                        last_name: user.last_name,
                        email: user.email,
                        profile_url: await storage.convertResourceAddress(
                            user.profile_url
                        ),
                        border_color: colorCode,
                    },
                    time_entry: user.time_entry,
                    module_name: user.module_name,
                    agora: {
                        uid: parseInt(user.uid),
                    },
                };
            }

            result = {
                ...result,
                controller: presenter,
                attendees: attendees,
            };

            let contentsResult = [];
            const contents = await query.get_space_contents(space_id);
            const contents_markup = await query.get_space_contents_markup(
                space_id
            );
            const contents_control = await query.get_space_contents_control(
                space_id
            );

            for (let element of contents.rows) {
                let content = {};
                const zoom = contents_control.rows.find(
                    (item) =>
                        item.space_content_id === element.id &&
                        item.type === "zoom"
                );
                const pan = contents_control.rows.find(
                    (item) =>
                        item.space_content_id === element.id &&
                        item.type === "pan"
                );
                const timeline = contents_control.rows.find(
                    (item) =>
                        item.space_content_id === element.id &&
                        item.type === "timeline"
                );
                const parts = contents_control.rows.find(
                    (item) =>
                        item.space_content_id === element.id &&
                        item.type === "parts"
                );
                const markups = contents_markup.rows.filter(
                    (item) => item.space_content_id === element.id
                );

                content = {
                    space_content_id: element.id,
                    info: {
                        id: element.id,
                        content_id: element.resource_id,
                        type: element.type,
                        title: element.title,
                        description: element.description,
                        url: await storage.convertResourceAddress(element.url),
                        thumbnail_url: await storage.convertResourceAddress(
                            element.thumbnail_url
                        ),
                        extension:
                            element.title && element.title.split(".").length > 0
                                ? element.title.split(".").pop()
                                : null,
                        time_last_use: element.time_last_use,
                    },
                    option: element.option,
                    open_by: {
                        id: element.user_id,
                        first_name: element.first_name,
                        last_name: element.last_name,
                        email: element.email,
                        profile_url: await storage.convertResourceAddress(
                            element.profile_url
                        ),
                    },
                    control: {
                        page: pan && pan.data.page,
                        pan:
                            pan && pan.data.point_ratio
                                ? pan.data.point_ratio
                                : {
                                      x: 0,
                                      y: 0,
                                  },
                        zoom: zoom && zoom.data.ratio,
                        sync_ratio: pan && pan.data.sync_ratio,
                        is_play: timeline && timeline.data.is_play,
                        timeline: timeline && timeline.data.timeline,
                        parts: parts && parts.data.parts,
                    },
                    markups: markups,
                };

                if (element.type === "bundle") {
                    const bundle = await query.get_bundle_content(
                        element.resource_id
                    );
                    if (bundle.rowCount > 0) {
                        let resources = [];
                        const resource_list = await query.get_sub_resource_list(
                            element.resource_id
                        );

                        for (let data of resource_list.rows) {
                            resources.push({
                                id: data.id,
                                name: data.name,
                                type: data.type,
                                description: data.description,
                                info: {
                                    size: data.size,
                                },
                            });
                        }

                        content.info.title = bundle.rows[0].title;
                        content.info.description = bundle.rows[0].description;
                        content.sub_contents = resources;
                    } else {
                        //failed to find original bundle content
                        content = null;
                    }
                } else if (element.type === "video") {
                    let chapters = [];
                    const chapter = await query.get_video_chapter_list(
                        element.resource_id
                    );
                    for (let i = 0; i < chapter.rows.length; i++) {
                        const keywords = await query.get_video_chapter_keywords(
                            chapter.rows[i].id
                        );
                        if (chapter.rows[i].thumbnail_url !== null) {
                            chapter.rows[i].thumbnail_url =
                                await storage.convertResourceAddress(
                                    chapter.rows[i].thumbnail_url
                                );
                        }
                        chapters.push({
                            id: chapter.rows[i].id,
                            timestamp: chapter.rows[i].time,
                            title: chapter.rows[i].title,
                            description: chapter.rows[i].description,
                            info: {
                                keywords: keywords.rows.map(
                                    (row) => row.keyword
                                ),
                                thumbnail_url: chapter.rows[i].thumbnail_url,
                            },
                        });
                        content.sub_contents = chapters;
                    }
                }
                if (content) {
                    contentsResult.push(content);
                }
            }
            if (contentsResult.length > 0) {
                let lastestContent = contentsResult?.reduce((prev, curr) => {
                    // 이전것과 비교해 더 큰 것을 리턴
                    return new Date(prev.info.time_last_use).getTime() <=
                        new Date(curr.info.time_last_use).getTime()
                        ? curr
                        : prev;
                });
                if (space_option.rows[0].data.windows) {
                    const activeWindow =
                        space_option.rows[0].data.active_window;
                    const contentID =
                        space_option.rows[0].data.windows[activeWindow]
                            .space_content_id;
                    result.active_content = contentID
                        ? contentID
                        : lastestContent.info.id;
                } else {
                    result.active_content = lastestContent.info.id;
                }
            }
            result.contents = contentsResult;

            let notes = await query.get_note_items_by_id(space_id, id);
            let resultNotes = [];
            for (let element of notes.rows) {
                let resultNoteThreads = [];
                //get note thread summary
                const threadSummary = await query.get_note_thread_summary(
                    element.id,
                    id
                );
                const threads = await query.get_note_thread(element.id, id);
                for (let item of threads.rows) {
                    resultNoteThreads.push({
                        id: item.id,
                        time_created: item.time_created,
                        reply: item.reply,
                        create_by: {
                            id: item.user_id,
                            first_name: item.first_name,
                            last_name: item.last_name,
                            profile_url: await storage.convertResourceAddress(
                                item.profile_url
                            ),
                        },
                        is_read: item.is_read,
                    });
                }

                resultNotes.push({
                    description: element.description,
                    id: element.id,
                    time_created: element.time_created,
                    time_updated: element.time_updated,
                    title: element.title,
                    url: await storage.convertResourceAddress(element.url),
                    audio_url: await storage.convertResourceAddress(
                        element.audio_url
                    ),
                    thumbnail_url: await storage.convertResourceAddress(
                        element.thumbnail_url
                    ),
                    audio_url: await storage.convertResourceAddress(
                        element.audio_url
                    ),
                    type: element.type,
                    create_by: {
                        id: element.creator_id,
                        first_name: element.first_name,
                        last_name: element.last_name,
                        email: element.email,
                        profile_url: await storage.convertResourceAddress(
                            element.profile_url
                        ),
                    },
                    is_read: element.is_read,
                    thread: {
                        data: resultNoteThreads,
                        count: threadSummary.rows[0].count,
                        count_unread: threadSummary.rows[0].count_unread,
                        time_last_thread:
                            threadSummary.rows[0].time_last_thread,
                    },
                });
            }
            result.notes = resultNotes;
            result.agora = tokenInfo;

            //assigned groups
            const group_result = await query.get_space_assigned_groups(
                space_id
            );
            result.info.assigned_groups =
                group_result.rowCount > 0
                    ? group_result.rows.map((d) => d.group_id)
                    : null;

            return res.status(201).send({
                is_success: true,
                result: result,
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

    app.post("/api/space_invite_user", AUTHENTICATE, async (req, res) => {
        try {
            const { id, first_name, last_name } = req.user;

            //space 정보
            let { space_id, users } = req.body;

            //2-1. send inviation
            let success_count = 0;
            const qr = await query.get_space_qr_data(space_id);
            const space = await query.get_space_by_id(space_id);
            const encrypted = encodeAES({
                ...qr.rows[0],
                user_id: id,
            });

            for (let i = 0; i < users.length; i++) {
                let user = users[i];

                await notification
                    .sendSpaceInvitation(
                        id,
                        user.id,
                        encodeURIComponent(encrypted),
                        space_id,
                        "web",
                        space.rows[0].title,
                        space.rows[0].description
                            ? space.rows[0].description
                            : "",
                        `${first_name} ${last_name}`
                    )
                    .then(() => {
                        success_count++;
                    });

                //2-9. save history
                // await query.invite_user_space(space_id, user.id);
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

    app.put("/api/space_exit", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;

            //space 정보
            let { space_id } = req.body;

            await query.exit_user_space(space_id, id);

            return res.status(201).send({
                is_success: true,
                message: "Space successfully exit",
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
            const { id, is_system_admin, is_company_admin } = req.user;
            let { space_id } = req.body;

            const space_user = await query.get_space_user_by_space_id_user_id(
                space_id,
                id
            );
            const space = await query.get_space_info_by_space_id(space_id);
            if (
                space.rows.length < 0 ||
                (space.rows[0].creator_id !== id &&
                    !is_system_admin &&
                    !is_company_admin &&
                    !space_user.rows[0].has_control)
            ) {
                return res.status(200).send({
                    is_success: false,
                    message: "You do not have permission to delete.",
                });
            }

            await query.force_end_content_history(space_id);

            await query.quit_space(space_id);

            broadcastSocketIncludeSender(
                space_id,
                id,
                commonTypes.SPACE_CLOSE,
                { is_streaming_available: false }
            );

            return res.status(201).send({
                is_success: true,
                message: "Space successfully deleted",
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

            if (module_name !== "glass") {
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

    app.put("/api/space_read_note", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const { note_id } = req.body;

            await query.read_note(note_id, id);

            logger.info(`user(${id}) read note(${note_id})`);

            res.status(200).send({
                is_success: true,
                message: null,
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.put("/api/space_read_thread", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const { thread_id } = req.body;

            await query.read_note_thread(thread_id, id);

            logger.info(`user(${id}) read thread(${thread_id})`);

            res.status(200).send({
                is_success: true,
                message: null,
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.put("/api/open_content", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const { space_id, content_id } = req.body;

            const result = await spaceContentProcessor.spaceContentOpen(
                space_id,
                id,
                {content_id, option: null, target_window: 0},
                true
            );

            logger.info(`user(${id}) open content(${content_id})`);
           
            res.status(200).send({
                is_success: true,
                message: null,
            });
        } catch (error) {
            logger.error(error.message);
            return res.status(200).send({
                is_success: false,
                message: error.message,
            });
        }
    });

    app.get("/api/space_groups", AUTHENTICATE, async (req, res) => {
        try {
            const { space_id } = req.query;

            const result = await query.get_space_assigned_groups(space_id);

            res.status(200).send({
                is_success: true,
                message: null,
                result: {
                    groups: result.rows
                }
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
