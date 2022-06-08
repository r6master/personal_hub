const passport = require("passport");
const apiFilter = require("../utils/api_filter");
const unzipper = require("unzipper");
const {
    zip
} = require("zip-a-folder");
const fs = require("fs-extra");
const query = require("../query");
const mv = require("mv");
const multer = require("multer");
const keys = require("../../config/keys");
const storage = require("../utils/storage");
// Multer 설정. 파일 사이즈 limit 설정은 https://stackoverflow.com/questions/34697502/how-to-limit-the-file-size-when-uploading-with-multer 참고
// 기본으로 1MB 파일 사이즈 limit
const upload = multer({
    storage,
}).array("files");
const AUTHENTICATE = passport.authenticate("jwt", {
    session: false,
});
const create_attach = require("../utils/create_attach");
const create_thumbnail = require("../utils/create_thumbnail");
const logger = require("../utils/logger")("guide.js");
const {
    v4: uuidv4
} = require("uuid");

module.exports = (app) => {
    app.get("/api/guide_accessiblity", AUTHENTICATE, async (req, res) => {
        const user_id = req.user.id;
        const guide_id = req.query.id;

        try {
            const result = await query.check_guide_accessiblity(user_id, guide_id);
            const is_accessible = result ? result.rows[0].is_accessible : false;
            logger.info(`Guide accessiblity for user ${user_id} : ${is_accessible}`);
            return res.status(200).send({
                is_success: true,
                is_accessible: is_accessible,
            });
        } catch (error) {
            logger.error(`Error while fetching guide accessiblity: ${error}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/guides", AUTHENTICATE, async (req, res) => {
        const {
            id
        } = req.user;
        let {
            type,
            keyword,
            creator_name,
            privacy_level,
            sort_key,
            sort_order,
            page,
            limit
        } = req.query;

        try {
            let total_count;
            let guide_list;

            // validate filters
            type = apiFilter.validateTypeFilter(type);
            privacy_level = apiFilter.validateFilter(privacy_level, true);
            creator_name = apiFilter.validateFilter(creator_name, false);
            type = apiFilter.validateFilter(type, false);
            keyword = apiFilter.validateFilter(keyword, false);

            sort_key = apiFilter.validateSortKey('content', sort_key);

            total_count = await query.get_guide_count({
                user_id: id,
                type,
                keyword,
                creator_name,
                privacy_level
            });
            guide_list = await query.get_guide_list({
                user_id: id,
                type,
                keyword,
                creator_name,
                privacy_level,
                sort_key,
                sort_order,
                page,
                limit,
            });

            logger.info("Guide list requested");
            return res.status(200).send({
                is_success: true,
                result: {
                    page,
                    limit,
                    guides: await Promise.all(
                        guide_list.rows.map(async (guide) => {
                            const liked_guide = await query.check_liked_guide(
                                guide.id,
                                req.user.id
                            );
                            const is_liked = liked_guide.rowCount === 0 ? false : true;
                            return {
                                ...guide,
                                is_liked,
                                download_count: parseInt(guide.download_count),
                                like_count: parseInt(guide.like_count),
                                comment_count: parseInt(guide.comment_count),
                            };
                        })
                    ),
                    total_count: total_count.rows[0].total_count,
                },
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching guides list: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/guide", AUTHENTICATE, async (req, res) => {
        try {
            const guide_detail = await query.get_guide_detail(req.query.id);
            const guide_attaches = await query.get_guide_attach(req.query.id);
            const warning = await query.get_warning(req.query.id);
            const warning_attaches = await query.get_warning_attach(req.query.id);
            const tools = await query.get_guide_tool(req.query.id);
            const steps_and_tasks = await query.get_steps_and_tasks(req.query.id);
            const liked_guide = await query.check_liked_guide(
                req.query.id,
                req.user.id
            );
            const is_liked = liked_guide.rowCount === 0 ? false : true;

            const merged_steps = steps_and_tasks.rows.reduce((acc, curr) => {
                const duplicate = acc.find(({
                    id
                }) => id === curr.step_id);
                if (duplicate) {
                    duplicate.tasks.push({
                        description: curr.task_description,
                        id: curr.task_id,
                        is_mandatory: curr.is_mandatory,
                        sequence: curr.task_sequence,
                        title: curr.task_title,
                        type: curr.task_type,
                    });
                    return acc;
                } else {
                    return acc.concat({
                        description: curr.step_description,
                        expected_time: curr.expected_time,
                        id: curr.step_id,
                        sequence: curr.step_sequence,
                        title: curr.step_title,
                        tasks: curr.task_sequence ? [{
                            description: curr.task_description,
                            id: curr.task_id,
                            is_mandatory: curr.is_mandatory,
                            sequence: curr.task_sequence,
                            title: curr.task_title,
                            type: curr.task_type || "NONE",
                        }, ] : [],
                    });
                }
            }, []);

            const data = {
                ...guide_detail.rows[0],
                is_liked,
                download_count: parseInt(guide_detail.rows[0].download_count),
                like_count: parseInt(guide_detail.rows[0].like_count),
                comment_count: parseInt(guide_detail.rows[0].comment_count),
                attaches: await Promise.all(
                    guide_attaches.rows.map(async (attach) => {
                        // convert resource's url to real address
                        attach.url = await storage.convertResourceAddress(attach.url);
                        attach.thumbnail_url = await storage.convertResourceAddress(
                            attach.thumbnail_url
                        );
                        return {
                            ...attach,
                            uid: attach.resource_id,
                        };
                    })
                ),
                steps: await Promise.all(
                    merged_steps.map(async (step) => {
                        const step_attaches = await query.get_step_attach(step.id);
                        return {
                            ...step,
                            attaches: await Promise.all(
                                step_attaches.rows.map(async (attach) => {
                                    // convert resource's url to real address
                                    attach.url = await storage.convertResourceAddress(attach.url);
                                    attach.thumbnail_url = await storage.convertResourceAddress(
                                        attach.thumbnail_url
                                    );
                                    return {
                                        ...attach,
                                        type: attach.type,
                                        uid: attach.resource_id || attach.guide_id,
                                        url: attach.guide_id ? "/icon/model.png" : attach.url,
                                    };
                                })
                            ),
                            tasks: await Promise.all(
                                step.tasks.map(async (task) => {
                                    const task_actions =
                                        await query.get_task_action_for_checklist(task.id);
                                    const task_attaches = await query.get_task_attach(task.id);
                                    return {
                                        ...task,
                                        actions: task_actions.rows,
                                        attaches: await Promise.all(task_attaches.rows.map(async (attach) => {
                                            // convert resource's url to real address
                                            attach.url = await storage.convertResourceAddress(attach.url);
                                            attach.thumbnail_url = await storage.convertResourceAddress(
                                                attach.thumbnail_url
                                            );
                                            return ({
                                                ...attach,
                                                type: attach.type,
                                                uid: attach.resource_id || attach.guide_id,
                                                url: attach.guide_id ? "/icon/model.png" : attach.url,
                                            })
                                        })),
                                    };
                                })
                            ),
                        };
                    })
                ),
                tools: tools.rows.map(
                    ({
                        tool_id,
                        guide_id,
                        title,
                        tool_type,
                        url
                    }) => ({
                        guide_id,
                        title,
                        id: tool_id,
                        type: tool_type ? tool_type : "Etc",
                        url: tool_id ? url : "image/etc/etc.png",
                    })
                ),
                warning: {
                    ...warning.rows[0],
                    attaches: await Promise.all(warning_attaches.rows.map(async(attach) => {
                        // convert resource's url to real address
                        attach.url = await storage.convertResourceAddress(attach.url);
                        attach.thumbnail_url = await storage.convertResourceAddress(
                            attach.thumbnail_url
                        );
                        return({
                        ...attach,
                        uid: attach.resource_id,
                    })})),
                },
            };

            logger.info(`Guide detail requested: ${req.query.id}`);
            return res.status(200).send({
                is_success: true,
                guide: data,
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching guide detail: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/guide", AUTHENTICATE, async (req, res) => {
        let {
            type,
            title,
            description,
            creator_id,
            time_created,
            company_id,
            privacy_level,
            thumbnail_url
        } = req.body;

        try {
            title = apiFilter.validateFilter(title);
            description = apiFilter.validateFilter(description);

            //get type id
            const typeIDResult = await query.get_content_type_id(type);

            if (typeIDResult.rowCount == 0) {
                const message = 'Guide type error';
                logger.error(message);
                return res.status(200).send({
                    is_success: false,
                    message
                });
            }

            const new_guide = await query.create_guide({type:typeIDResult.rows[0].id,
                title,
                description,
                creator_id,
                time_created,
                company_id,
                privacy_level,
                thumbnail_url,});
            const guide_history = await query.create_guide_history({
                title: new_guide.rows[0].title,
                guide_id: new_guide.rows[0].id,
                action: "add",
                version: null,
                comment: null,
                updated_by: new_guide.rows[0].creator_id,
                time_updated: new Date().toUTCString(),
            });
            const new_warning = await query.create_warning(
                new_guide.rows[0].id,
                req.body.warning_description
            );

            create_attach({
                attaches_array: req.body.attaches,
                attach_type: "guide",
                id: new_guide.rows[0].id,
                guide_history_id: guide_history.rows[0].id,
            });
            create_attach({
                attaches_array: req.body.warning_attach,
                attach_type: "warning",
                id: new_warning.rows[0].id,
            });

            req.body.tools.forEach(
                async ({
                        id,
                        title
                    }) =>
                    await query.create_guide_tool(new_guide.rows[0].id, id, apiFilter.validateFilter(title))
            );
            req.body.steps.forEach(
                async ({
                    attaches,
                    description,
                    expected_time,
                    sequence,
                    step_index,
                    tasks,
                    title,
                }) => {
                    const new_step = await query.create_step(
                        new_guide.rows[0].id,
                        apiFilter.validateFilter(title),
                        apiFilter.validateFilter(description),
                        sequence,
                        expected_time
                    );
                    create_attach({
                        attaches_array: attaches,
                        attach_type: "step",
                        id: new_step.rows[0].id,
                    });
                    tasks.forEach(
                        async ({
                            actions,
                            attaches,
                            description,
                            is_mandatory,
                            sequence,
                            title,
                            type,
                        }) => {
                            const new_task = await query.create_task(
                                new_step.rows[0].id,
                                type,
                                apiFilter.validateFilter(title),
                                apiFilter.validateFilter(description),
                                sequence,
                                step_index,
                                is_mandatory
                            );
                            create_attach({
                                attaches_array: attaches,
                                attach_type: "task",
                                id: new_task.rows[0].id,
                            });
                            actions.forEach(async ({
                                description,
                                sequence,
                                title
                            }) => {
                                await query.create_task_action(
                                    new_task.rows[0].id,
                                    apiFilter.validateFilter(title),
                                    apiFilter.validateFilter(description),
                                    sequence
                                );
                            });
                        }
                    );
                }
            );

            logger.info(`Guide created: ${JSON.stringify(new_guide.rows[0])}`);
            return res.status(201).send({
                is_success: true,
                guide: new_guide.rows[0],
                message: "",
            });
        } catch (err) {
            logger.error(`Error while creating a new guide: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/guide", AUTHENTICATE, async (req, res) => {
        let { type,
            title,
            description,
            creator_id,
            company_id,
            privacy_level,
            thumbnail_path,
            id,
            warning_id,
            warning_description,
         } = req.body;

        try {
            title = apiFilter.validateFilter(title);
            description = apiFilter.validateFilter(description);
            warning_description = apiFilter.validateFilter(warning_description);

            await query.modify_guide(type, title, description, creator_id, company_id, privacy_level, thumbnail_path, id);
            await query.modify_warning(id, warning_description);
            await query.delete_guide_attach(id);
            await query.delete_warning_attach(warning_id);
            await query.delete_step(id);
            await query.delete_guide_tool(id);

            const guide_history = await query.create_guide_history({
                guide_id: id,
                title: title,
                action: "update",
                version: null,
                comment: null,
                updated_by: creator_id,
                time_updated: new Date().toUTCString(),
            });

            create_attach({
                attaches_array: req.body.attaches,
                attach_type: "guide",
                id,
                guide_history_id: guide_history.rows[0].id,
            });
            create_attach({
                attaches_array: req.body.warning_attach,
                attach_type: "warning",
                id: warning_id,
            });

            req.body.tools.forEach(
                async ({
                        id,
                        title
                    }) =>
                    await query.create_guide_tool(req.body.id, id, apiFilter.validateFilter(title))
            );
            req.body.steps.forEach(
                async ({
                    attaches,
                    description,
                    expected_time,
                    sequence,
                    tasks,
                    title,
                }) => {
                    const new_step = await query.create_step(
                        req.body.id,
                        apiFilter.validateFilter(title),
                        apiFilter.validateFilter(description),
                        sequence,
                        expected_time
                    );
                    create_attach({
                        attaches_array: attaches,
                        attach_type: "step",
                        id: new_step.rows[0].id,
                    });
                    tasks.forEach(
                        async ({
                            actions,
                            attaches,
                            description,
                            is_mandatory,
                            sequence,
                            title,
                            type,
                        }) => {
                            const new_task = await query.create_task(
                                new_step.rows[0].id,
                                type,
                                apiFilter.validateFilter(title),
                                apiFilter.validateFilter(description),
                                sequence,
                                is_mandatory
                            );
                            create_attach({
                                attaches_array: attaches,
                                attach_type: "task",
                                id: new_task.rows[0].id,
                            });
                            actions.forEach(async ({
                                description,
                                sequence,
                                title
                            }) => {
                                await query.create_task_action(
                                    new_task.rows[0].id,
                                    apiFilter.validateFilter(title),
                                    apiFilter.validateFilter(description),
                                    sequence
                                );
                            });
                        }
                    );
                }
            );

            logger.info(`Guide modified: ${req.body.id}`);
            return res.status(200).send({
                is_success: true,
                message: "Guide successfully modified",
            });
        } catch (err) {
            logger.error(`Error while modifiying guide: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/guide", AUTHENTICATE, async (req, res) => {
        const {
            id,
            thumbnail_url
        } = req.body.data;

        const guide_detail = await query.get_guide_detail(id);

        const type = guide_detail.rows[0].type;

        if (type === "ar") {
            const file = `${keys.path_resource}/${thumbnail_url}`;
            const folder = thumbnail_url.split("/")[1];
            // Check if the file you are trying to delete exists
            if (!fs.existsSync(file)) {
                logger.info("Guide data has been removed from the database");
                res;
            } else {
                try {
                    fs.unlinkSync(file);
                    fs.rmdirSync(`${keys.path_resource}/${type}/${folder}`, {
                        recursive: true,
                    });
                    logger.info(`Guide file deleted: ${id}`);
                } catch (err) {
                    logger.error(`Error while deleting guide file: ${err}`);
                    return res.status(200).send({
                        is_success: false,
                        message: err.message,
                    });
                }
            }
        }

        try {
            await query.delete_guide(id);
            logger.info(`Guide deleted: ${id}`);
            return res.status(200).send({
                is_success: true,
                message: "Guide successfully deleted",
            });
        } catch (err) {
            logger.error(`Error while deleting guide: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/ar_guide_info", AUTHENTICATE, async (req, res) => {
        try {
            const ar_guide_data = await query.get_ar_guide_uuid(req.query.guide_id);
            logger.info("AR guide list requested");
            return res.status(200).send({
                is_success: true,
                guide: ar_guide_data.rows[0],
                message: "",
            });
        } catch (err) {
            logger.error(`Error whiling fetching ar guides list: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/attachable_guide", AUTHENTICATE, async (req, res) => {
        try {
            const {
                privacy_level,
                company_id,
                group_id
            } = req.query;

            const attachable_guide = await query.get_attachable_guide(
                privacy_level,
                company_id,
                JSON.parse(group_id)
            );
            logger.info("Attachable guides list requested");
            return res.status(200).send({
                is_success: true,
                guides: attachable_guide.rows,
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching attachable guides list: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/guide_like", AUTHENTICATE, async (req, res) => {
        const {
            guide_id
        } = req.query;
        try {
            const request = await query.get_arc_guide_like_count(guide_id);
            logger.info(`3DA like count requested ${guide_id}`);
            return res.status(200).send({
                is_success: ture,
                like_count: request.rows[0].like_count,
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching 3DA like count ${guide_id}: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/guide_like", AUTHENTICATE, async (req, res) => {
        const {
            guide_id,
            user_id
        } = req.body;
        try {
            await query.create_guide_like(guide_id, user_id);
            logger.info(`3DA liked successfully ${guide_id}`);
            return res.status(201).send({
                is_success: true,
                message: "3DA has been liked successfully",
            });
        } catch (err) {
            logger.error(`Error while liking 3DA ${guide_id}: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/guide_like", AUTHENTICATE, async (req, res) => {
        const {
            guide_id,
            user_id
        } = req.body;
        try {
            await query.delete_guide_like(guide_id, user_id);
            logger.info(`3DA unliked successfully ${guide_id}`);
            return res.status(201).send({
                is_success: true,
                message: "3DA has been unliked successfully",
            });
        } catch (err) {
            logger.error(`Error while unliking 3DA ${guide_id}: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/guide_comments", AUTHENTICATE, async (req, res) => {
        const {
            guide_id,
            limit
        } = req.query;
        try {
            const request = await query.get_comments_by_guide_id(guide_id, limit);
            const total_count = await query.get_comments_count_by_guide_id(guide_id);
            const merged_data = request.rows
                .filter(({
                    parent_id
                }) => !parent_id)
                .map((comment) => ({
                    ...comment,
                    children: request.rows.filter(
                        ({
                            parent_id
                        }) => parent_id === comment.id
                    ),
                }))
                .sort(
                    (a, b) => new Date(b.time_commented) - new Date(a.time_commented)
                );
            logger.info(`3DA comments requested ${guide_id}`);
            return res.status(200).send({
                is_success: true,
                comments: {
                    data: merged_data,
                    total_count: total_count.rows[0].total_count,
                },
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching 3DA comments ${guide_id}: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/guide_comment", AUTHENTICATE, async (req, res) => {
        let {
            guide_id,
            parent_id,
            user_id,
            comment
        } = req.body;

        try {
            comment = apiFilter.validateFilter(comment);

            await query.create_guide_comment({
                guide_id,
                parent_id,
                user_id,
                comment,
                user_id: req.user.id,
            });
            logger.info(`3DA comment created ${req.body.guide_id}`);
            return res.status(201).send({
                is_success: true,
                message: "Comment has been successfully created",
            });
        } catch (err) {
            logger.error(`Error while creating comment: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/guide_comment", AUTHENTICATE, async (req, res) => {
        let {
            id,
            comment
        } = req.body;

        try {
            comment = apiFilter.validateFilter(comment);

            await query.update_guide_comment(comment, id);
            logger.info(`3DA comment updated ${id}`);
            return res.status(201).send({
                is_success: true,
                message: "Comment has been successfully updated",
            });
        } catch (err) {
            logger.error(`Error while updating comment: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/guide_comment", AUTHENTICATE, async (req, res) => {
        try {
            await query.delete_guide_comment(req.body.id);
            logger.info(`3DA comment deleted ${req.body.id}`);
            return res.status(201).send({
                is_success: ture,
                message: "Comment has been successfully deleted",
            });
        } catch (err) {
            logger.error(`Error while deleting comment: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/arc", AUTHENTICATE, async (req, res) => {
        try {
            let {
                type,
                title,
                description,
                creator_id,
                company_id,
                privacy_level,
                thumbnail_url,
                id,
                thumbnail,
            } = req.body;

            title = apiFilter.validateFilter(title);
            description = apiFilter.validateFilter(description);

            let thumbnail_path = null;

            if (thumbnail !== null) {
                // Check if the file you are trying to delete exists
                if (fs.existsSync(`${keys.path_resource}/${thumbnail_url}`)) {
                    try {
                        fs.unlinkSync(`${keys.path_resource}/${thumbnail_url}`, {
                            recursive: true,
                        });
                        logger.info(`Resource thumbnail file deleted: ${id}`);
                    } catch (err) {
                        logger.error(
                            `Error while deleting resource thumbnail file: ${err}`
                        );
                        return res.status(400).send(err);
                    }
                }

                thumbnail_path = `ar/${id}/${create_thumbnail(thumbnail, id, "ar")}`;
            }

            data = {
                type,
                title,
                description,
                creator_id,
                company_id,
                privacy_level,
                id,
                thumbnail_path,
            };

            const ar_modify = await query.modify_guide(data);

            await query.create_guide_history({
                guide_id: req.body.id,
                title: req.body.title,
                action: "update",
                version: null,
                comment: null,
                updated_by: req.body.creator_id,
                time_updated: new Date().toUTCString(),
            });

            logger.info(`3DA modified: ${req.body.id}`);
            return res.status(200).send({
                is_success: true,
                message: "3DA successfully modified",
            });
        } catch (err) {
            logger.error(`Error while modifiying 3DA: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/guide_history", AUTHENTICATE, async (req, res) => {
        try {
            const request = await query.get_guide_history(req.query.guide_id);
            logger.info(`3DA history requested: ${req.query.guide_id}`);
            return res.status(200).send({
                is_success: true,
                guide_history: request.rows,
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching 3DA history ${guide_id}: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/arc_asset_list", AUTHENTICATE, async (req, res) => {
        try {
            const request = await query.get_arc_asset_list(req.query.guide_id);
            logger.info(`3DA asset list requested: ${req.query.guide_id}`);
            return res.status(200).send({
                is_success: true,
                arc_asset_list: request.rows,
                message: "",
            });
        } catch (err) {
            logger.error(
                `Error while fetching 3DA asset list ${req.query.guide_id}: ${err}`
            );
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    // API FOR ZINNOSTUDIO & ZINNOVIEW
    app.post("/api/publish_3da", AUTHENTICATE, async (req, res) => {
        try {
            //1. variable declaration
            let {
                guide_id,
                type,
                title,
                description,
                privacy_level,
                creator_id,
                company_id,
                group_id,
            } = req.body.animation;

            const {
                animation,
                model,
                image,
                video
            } = req.body.files;

            title = apiFilter.validateFilter(title);
            description = apiFilter.validateFilter(description);

            //2. guide
            //2-1. get guide data
            let guide = null;
            let guide_history = null;
            guide = await query.get_guide_by_id(guide_id);
            if (guide.rowCount === 0) {
                //2-1-1. create new guide
                guide = await query.create_guide_from_zinnostudio({
                    guide_id,
                    type,
                    title,
                    description,
                    privacy_level,
                    creator_id,
                    company_id,
                    time_created: new Date().toUTCString(),
                    thumbnail_url: null,
                });
                //2-1-2. create guide_history
                guide_history = await query.create_guide_history({
                    guide_id,
                    title,
                    action: "add",
                    version: null,
                    comment: null,
                    updated_by: creator_id,
                    time_updated: new Date().toUTCString(),
                });

                //2-1-3. create guide group if group_id array exists
                if (group_id) {
                    for (const gr_id of group_id) {
                        await query.create_guide_group(guide_id, gr_id);
                    }
                }
            } else {
                // update guide
                await query.modify_guide({
                    id: guide_id,
                    type,
                    title,
                    description,
                    privacy_level,
                    creator_id,
                    company_id,
                    thumbnail_url: null,
                });

                // create guide_history
                guide_history = await query.create_guide_history({
                    guide_id,
                    title,
                    action: "update",
                    version: null,
                    comment: null,
                    updated_by: creator_id,
                    time_updated: new Date().toUTCString(),
                });

                // delete old guide_group if group_id is null
                if (!group_id) {
                    await query.delete_guide_group(guide_id);
                } else {
                    // delete old guide_group & create new guide_group
                    await query.delete_guide_group(guide_id);
                    for (const gr_id of group_id) {
                        await query.create_guide_group(guide_id, gr_id);
                    }
                }
            }

            //3. resource
            //3-1. upload 데이터 가공
            const uploadData = [];
            if (animation) {
                animation.forEach((element) => {
                    uploadData.push({
                        type: "animation",
                        blob: element.blob,
                        thumbnail: element.thumbnail,
                        resource_id: element.resource_id,
                    });
                });
            }

            if (model) {
                model.forEach((element) => {
                    uploadData.push({
                        type: "model",
                        blob: element.blob,
                        thumbnail: element.thumbnail,
                        resource_id: element.resource_id,
                    });
                });
            }

            if (image) {
                image.forEach((element) => {
                    uploadData.push({
                        type: "image",
                        blob: element.blob,
                        thumbnail: null,
                        resource_id: element.resource_id,
                    });
                });
            }

            if (video) {
                video.forEach((element) => {
                    uploadData.push({
                        type: "video",
                        blob: element.blob,
                        thumbnail: null,
                        resource_id: element.resource_id,
                    });
                });
            }

            //3-2. upload file
            for (let i = 0; i < uploadData.length; i++) {
                const guide_attach = await query.get_attached_resource_id(guide_id);
                if (guide_attach.rowCount !== 0) {
                    const guide_attach_resource_id_array = guide_attach.rows.map(
                        ({
                            attached_resource_id
                        }) => attached_resource_id
                    );
                    const original_resource_id_array = uploadData.map(
                        ({
                            resource_id
                        }) => resource_id
                    );
                    const resource_id_array_to_delete =
                        guide_attach_resource_id_array.filter(
                            (value) => !original_resource_id_array.includes(value)
                        );

                    // delete old attached resource
                    for (const id of resource_id_array_to_delete) {
                        await query.delete_attached_resource(guide_id, id);
                    }
                }

                let extractedThumbnailFile = null;
                const extractedFile = storage.extractPathData(
                    uploadData[i].type,
                    uploadData[i].blob,
                    uploadData[i].resource_id,
                    null,
                    false
                );

                if (uploadData[i].thumbnail) {
                    extractedThumbnailFile = storage.extractPathData(
                        uploadData[i].type,
                        uploadData[i].thumbnail,
                        uploadData[i].resource_id,
                        null,
                        true
                    );
                    await storage.uploadFile(extractedThumbnailFile);
                }

                await storage.uploadFile(extractedFile);

                const resource_data = await query.get_resource_by_id(
                    uploadData[i].resource_id
                );
                if (resource_data.rowCount !== 0) {
                    // update resource
                    await query.modify_resource({
                        title,
                        description,
                        privacy_level,
                        time_updated: new Date().toUTCString(),
                        id: uploadData[i].resource_id,
                    });

                    // delete & create new resource group
                    if (group_id) {
                        await query.delete_resource_group(uploadData[i].resource_id);
                        for (const gr_id of group_id) {
                            await query.create_resource_group(
                                uploadData[i].resource_id,
                                gr_id
                            );
                        }
                    }
                } else {
                    await query.create_resource({
                        company_id,
                        description,
                        file_name: extractedFile.fileName,
                        privacy_level,
                        thumbnail_name: extractedThumbnailFile !== null ?
                            extractedThumbnailFile.fileName : null,
                        title,
                        type: uploadData[i].type,
                        uuid: uploadData[i].resource_id,
                        folder: uploadData[i].type,
                        size: uploadData[i].blob.length,
                        time_updated: new Date().toUTCString(),
                        updator_id: creator_id,
                    });

                    //3-3. create resource group if group_id array exists
                    if (group_id) {
                        for (const gr_id of group_id) {
                            await query.create_resource_group(
                                uploadData[i].resource_id,
                                gr_id
                            );
                        }
                    }

                    //3-4. guide attach
                    //3-4-1. create guide_attach
                    await query.create_guide_attach(
                        guide_id,
                        uploadData[i].resource_id,
                        extractedFile.fileName
                    );

                    //3-4-2. create guide_attach_history
                    await query.create_guide_attach_history(
                        guide_history.rows[0].id,
                        uploadData[i].resource_id
                    );
                }
            }

            return res.status(200).send({
                is_success: true,
                message: "3DA publish was successful.",
            });
        } catch (e) {
            const message = `3DA publish error: ${e.message}`;
            logger.error(message);

            return res.status(200).send({
                is_success: false,
                message: message,
            });
        }
    });

    app.post("/api/publish_guide", AUTHENTICATE, async (req, res) => {
        upload(req, res, async (err) => {
            if (err instanceof multer.MulterError) {
                logger.error("Multer error while trying to upload");
                return res.status(200).send({
                    is_success: false,
                    message: "Multer error has occured while trying to upload",
                });
            } else if (err) {
                logger.error(`Unknown error while trying to upload: ${err}`);
                return res.status(200).send({
                    is_success: false,
                    message: "Unknown error has occurred while trying to upload",
                });
            }

            let resource_id_array = [];
            let thumbnail_url;
            const post_data = JSON.parse(req.body.files);
            const guide_id = post_data.id;
            let {
                type,
                title,
                description,
                privacy_level,
                creator_id,
                company_id,
                group_id,
                resource,
            } = post_data;

            title = apiFilter.validateFilter(title);
            description = apiFilter.validateFilter(description);

            try {
                // check if id exists in guide table
                const guide = await query.get_guide_by_id(guide_id);

                // create new guide
                if (guide.rowCount === 0) {
                    await query.create_guide_from_zinnostudio({
                        guide_id,
                        type,
                        title,
                        description,
                        privacy_level,
                        creator_id,
                        company_id,
                        time_created: new Date().toUTCString(),
                        thumbnail_url: null,
                    });

                    // create guide_history
                    const guide_history = await query.create_guide_history({
                        guide_id,
                        title,
                        action: "add",
                        version: null,
                        comment: null,
                        updated_by: creator_id,
                        time_updated: new Date().toUTCString(),
                    });

                    // create guide group if group_id array exists
                    if (group_id) {
                        for (const gr_id of group_id) {
                            await query.create_guide_group(guide_id, gr_id);
                        }
                    }

                    // handle resource & file create logic if resource array is not null
                    if (resource) {
                        for (const data of resource) {
                            const {
                                company_id,
                                creator_id,
                                description,
                                file_name,
                                group_id,
                                privacy_level,
                                thumbnail_name,
                                title,
                                type,
                            } = data;
                            const resource_id = data.id;
                            const resource_file = req.files.find(
                                ({
                                    filename
                                }) => filename.split(".zip")[0] === resource_id
                            );

                            if (resource_file) {
                                // create new resource
                                await query.create_resource({
                                    company_id,
                                    description,
                                    file_name,
                                    privacy_level,
                                    thumbnail_name,
                                    title,
                                    type,
                                    uuid: resource_id,
                                    folder: type,
                                    size: resource_file.size,
                                    time_updated: new Date().toUTCString(),
                                    updator_id: creator_id,
                                });
                                const new_dir = `${resource_file.destination}/${type}/${resource_id}`;
                                const new_path_to_zip_file = `${new_dir}/${resource_file.originalname}`;

                                // push resource id to resource_id_array
                                resource_id_array.push({
                                    id: resource_id,
                                });

                                // add thumbnail_url to guide table if type is ar
                                if (type.toLowerCase() === "ar" && thumbnail_name) {
                                    // update guide table thumbnail_url
                                    await query.update_guide_thumbnail_url(
                                        guide_id,
                                        `ar/${resource_id}/${thumbnail_name}`
                                    );
                                }

                                // create resource group if group_id array exists
                                if (group_id) {
                                    for (const gr_id of group_id) {
                                        await query.create_resource_group(resource_id, gr_id);
                                    }
                                }

                                // create guide_attach
                                await query.create_guide_attach(
                                    guide_id,
                                    resource_id,
                                    file_name
                                );

                                // create guide_attach_history
                                await query.create_guide_attach_history(
                                    guide_history.rows[0].id,
                                    resource_id
                                );

                                // move zip file into new_path_to_zip_file
                                mv(
                                    resource_file.path,
                                    new_path_to_zip_file, {
                                        mkdirp: true,
                                    },
                                    (err) => {
                                        if (err) {
                                            return res.status(200).send({
                                                is_success: false,
                                                message: "There was an error while moving the file",
                                                error: err,
                                            });
                                        } else {
                                            if (type.toLowerCase() !== "model") {
                                                // unzip zip file if type is not model
                                                const stream = fs
                                                    .createReadStream(new_path_to_zip_file)
                                                    .pipe(
                                                        unzipper.Extract({
                                                            path: new_dir,
                                                        })
                                                    );
                                                stream.on("close", () => {
                                                    // delete original zip file
                                                    fs.unlinkSync(new_path_to_zip_file);
                                                });
                                            }
                                        }
                                    }
                                );
                            }
                        }
                    }

                    logger.info("Guide created from zinnoSTUDIO");
                    return res.status(200).send({
                        is_success: true,
                        id: guide_id,
                        resource_id: resource_id_array,
                    });
                } else {
                    // update guide
                    await query.modify_guide({
                        id: guide_id,
                        type,
                        title,
                        description,
                        privacy_level,
                        creator_id,
                        company_id,
                        thumbnail_url,
                    });

                    // create guide_history
                    const guide_history = await query.create_guide_history({
                        guide_id,
                        title,
                        action: "update",
                        version: null,
                        comment: null,
                        updated_by: creator_id,
                        time_updated: new Date().toUTCString(),
                    });

                    // delete old guide_group if group_id is null
                    if (!group_id) {
                        await query.delete_guide_group(guide_id);
                    } else {
                        // delete old guide_group & create new guide_group
                        await query.delete_guide_group(guide_id);
                        for (const gr_id of group_id) {
                            await query.create_guide_group(guide_id, gr_id);
                        }
                    }

                    if (resource) {
                        for (const data of resource) {
                            const {
                                company_id,
                                creator_id,
                                description,
                                file_name,
                                group_id,
                                privacy_level,
                                thumbnail_name,
                                title,
                                type,
                            } = data;
                            const resource_id = data.id;
                            const resource_file = req.files.find(
                                ({
                                    filename
                                }) => filename.split(".zip")[0] === resource_id
                            );
                            const new_dir = `${resource_file.destination}/${type}/${resource_id}`;
                            const new_path_to_zip_file = `${new_dir}/${resource_file.originalname}`;

                            // check if id exists in resource table
                            const resource_data = await query.get_resource_by_id(resource_id);

                            if (resource_data.rowCount === 0) {
                                // create new resource
                                await query.create_resource({
                                    company_id,
                                    description,
                                    file_name,
                                    privacy_level,
                                    thumbnail_name,
                                    title,
                                    type,
                                    uuid: resource_id,
                                    folder: type,
                                    size: resource_file.size,
                                    time_updated: new Date().toUTCString(),
                                    updator_id: creator_id,
                                });

                                // push resource id to resource_id_array
                                resource_id_array.push({
                                    id: resource_id,
                                });

                                // add thumbnail_url to guide table if type is ar
                                if (type.toLowerCase() === "ar" && thumbnail_name) {
                                    // update guide table thumbnail_url
                                    await query.update_guide_thumbnail_url(
                                        guide_id,
                                        `ar/${resource_id}/${thumbnail_name}`
                                    );
                                }

                                // create resource group if group_id array exists
                                if (group_id) {
                                    for (const gr_id of group_id) {
                                        await query.create_resource_group(resource_id, gr_id);
                                    }
                                }

                                // create guide_attach
                                await query.create_guide_attach(
                                    guide_id,
                                    resource_id,
                                    file_name
                                );

                                // create guide_attach_history
                                await query.create_guide_attach_history(
                                    guide_history.rows[0].id,
                                    resource_id
                                );
                            } else {
                                // update resource
                                await query.modify_resource({
                                    title,
                                    description,
                                    privacy_level,
                                    time_updated: new Date().toUTCString(),
                                    id: resource_id,
                                });

                                // delete & create new resource group
                                if (group_id) {
                                    await query.delete_resource_group(resource_id);
                                    for (const gr_id of group_id) {
                                        await query.create_resource_group(resource_id, gr_id);
                                    }
                                }

                                const guide_attach = await query.get_attached_resource_id(
                                    guide_id
                                );
                                const guide_attach_resource_id_array = guide_attach.rows.map(
                                    ({
                                        attached_resource_id
                                    }) => attached_resource_id
                                );
                                const original_resource_id_array = resource.map(({
                                    id
                                }) => id);
                                const resource_id_array_to_delete =
                                    guide_attach_resource_id_array.filter(
                                        (value) => !original_resource_id_array.includes(value)
                                    );

                                // delete old attached resource
                                for (const id of resource_id_array_to_delete) {
                                    await query.delete_attached_resource(guide_id, id);
                                }

                                // create guide_attach_history
                                await query.create_guide_attach_history(
                                    guide_history.rows[0].id,
                                    resource_id
                                );
                            }

                            // move zip file into new_path_to_zip_file
                            mv(
                                resource_file.path,
                                new_path_to_zip_file, {
                                    mkdirp: true,
                                },
                                (err) => {
                                    if (err) {
                                        return res.status(200).send({
                                            is_success: false,
                                            message: "There was an error while moving the file",
                                            error: err,
                                        });
                                    } else {
                                        if (type.toLowerCase() !== "model") {
                                            // unzip zip file if type is not model
                                            const stream = fs
                                                .createReadStream(new_path_to_zip_file)
                                                .pipe(
                                                    unzipper.Extract({
                                                        path: new_dir,
                                                    })
                                                );
                                            stream.on("close", () => {
                                                // delete original zip file
                                                fs.unlinkSync(new_path_to_zip_file);
                                            });
                                        }
                                    }
                                }
                            );
                        }
                    }

                    logger.info("Guide updated from zinnoSTUDIO");
                    return res.status(200).send({
                        is_success: true,
                        id: guide_id,
                        resource_id: resource_id_array,
                    });
                }
            } catch (err) {
                logger.error(`Error while trying to create/update guide: ${err}`);
                return res.status(200).send({
                    is_success: false,
                    message: err.message,
                });
            }
        });
    });

    app.get("/api/download_guide", AUTHENTICATE, async (req, res) => {
        try {
            const request = await query.get_guide_attach(req.query.id);

            if (request.rowCount > 0) {
                const guide_folder = `${keys.path_resource}/${req.query.id}`;
                const guide_resources = request.rows.map(
                    ({
                        resource_id
                    }) => resource_id
                );
                const data = await Promise.all(
                    guide_resources.map(async (id) => {
                        const request = await query.get_resource_folder_path(id);
                        return {
                            path: `${keys.path_resource}/${request.rows[0].url}`,
                            id: request.rows[0].id,
                            type: request.rows[0].type,
                        };
                    })
                );

                // create temporary folder
                fs.mkdirSync(guide_folder);

                for (const file of data) {
                    if (file.type === "model") {
                        // copy folder to temporary folder
                        fs.copySync(file.path, guide_folder);
                    } else {
                        // zip resource folder
                        await zip(file.path, `${guide_folder}/${file.id}.zip`);
                    }
                }

                // zip temporary folder
                await zip(guide_folder, `${guide_folder}.zip`);
                logger.info(`Guide download: ${req.query.id}`);
                return res.status(200).download(`${guide_folder}.zip`, async (err) => {
                    if (err) {
                        logger.error(`Download error: ${err}`);
                    } else {
                        // create guide_download
                        await query.create_guide_download(req.query.id, req.user.id);
                        // remove temporary folder & zip file
                        fs.unlinkSync(`${guide_folder}.zip`);
                        fs.rmdirSync(guide_folder, {
                            recursive: true,
                        });
                    }
                });
            } else {
                logger.error(
                    "Requested guide does not contain any resource(s) to download"
                );
                return res.status(200).send({
                    is_success: false,
                    message: "Requested guide does not contain any resource(s) to download",
                });
            }
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/guide_accessible_user", AUTHENTICATE, async (req, res) => {
        const {
            guide_id,
            keyword
        } = req.query;

        if (!guide_id) {
            return res.status(200).send({
                is_success: false,
                message: "Guide ID is required",
            });
        }

        try {
            const users_list = await query.get_accessible_user_list(guide_id);
            const result = users_list.rows.filter(({
                    first_name
                }) =>
                first_name.toLowerCase().includes(keyword)
            );
            logger.info("Guide accessible users list requested");
            return res.status(200).send({
                is_success: true,
                users: result,
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching guide accessible users list: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });
};