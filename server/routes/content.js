const query = require("../query");
const apiFilter = require("../utils/api_filter");
const getExtension = require("../utils/get_extension");
const { AUTHENTICATE } = require("../services/authentication");
const logger = require("../utils/logger")("content.js");
const storage = require("../utils/storage");
const audio = require("../utils/audio_process");
const form = require("../utils/formData");

const MAX_FILE_SIZE = 1024 * 1024 * 1024; //1G

module.exports = (app) => {
    app.get("/api/contents", AUTHENTICATE, async (req, res) => {
        const {
            id,
            first_name,
            last_name,
            company_id,
        } = req.user;
        let {
            type,
            keyword,
            creator_name,
            company_name,
            privacy_level,
            start_date_time,
            end_date_time,
            sort_key,
            sort_order,
            page,
            limit,
            is_except_note,
            is_bundle_recipe,
        } = req.query;

        try {
            let total_count;
            let content_list;

            // validate filters
            type = apiFilter.validateTypeFilter(type);
            privacy_level = apiFilter.validateFilter(privacy_level, true);
            creator_name = apiFilter.validateFilter(creator_name, false);
            type = apiFilter.validateFilter(type, false);
            keyword = apiFilter.validateFilter(keyword, false);
            start_date_time = apiFilter.validateFilter(start_date_time, false);
            end_date_time = apiFilter.validateFilter(end_date_time, false);
            company_name = apiFilter.validateFilter(company_name, false);
            is_except_note = apiFilter.validateBoolFilter(
                is_except_note,
                false
            );
            sort_key = apiFilter.validateSortKey("content", sort_key);
            page = apiFilter.validatePositiveNumber(page);
            limit = apiFilter.validatePositiveNumber(limit);

            //get guide list
            if (is_bundle_recipe) {
                total_count = await query.get_bundle_recipe_content_count({
                    user_id: id,
                    type,
                    keyword,
                    privacy_level,
                    start_date_time,
                    end_date_time,
                    company_name,
                    creator_name,
                });
                content_list = await query.get_bundle_recipe_content_list({
                    user_id: id,
                    type,
                    keyword,
                    privacy_level,
                    start_date_time,
                    end_date_time,
                    company_name,
                    creator_name,
                    sort_key,
                    sort_order,
                    page,
                    limit,
                });
            } else {
                total_count = await query.get_content_count({
                    user_id: id,
                    type,
                    keyword,
                    privacy_level,
                    start_date_time,
                    end_date_time,
                    company_name,
                    creator_name,
                    isExceptNote: is_except_note,
                });
                content_list = await query.get_content_list({
                    user_id: id,
                    type,
                    keyword,
                    privacy_level,
                    start_date_time,
                    end_date_time,
                    company_name,
                    creator_name,
                    sort_key,
                    sort_order,
                    page,
                    limit,
                    isExceptNote: is_except_note,
                });
            }

            await Promise.all(
                content_list.rows.map(async (element) => {
                    element.title = Buffer.from(
                        element.title,
                        "utf-8"
                    ).toString();

                    element.thumbnail_url =
                        await storage.convertResourceAddress(
                            element.thumbnail_url
                        );

                    if (element.url) {
                        element.extension = getExtension(element.url);
                    }

                    element.url = await storage.convertResourceAddress(
                        element.url
                    );

                    if (element.profile_url !== null) {
                        element.profile_url =
                            await storage.convertResourceAddress(
                                element.profile_url
                            );
                    }
                })
            );

            if (first_name + last_name === "appstore") {
                content_list.rows = content_list.rows.filter(
                    (element) => element.privacy_level === "COMPANY"
                );
            }

            logger.info("Content list requested");
            return res.status(200).send({
                is_success: true,
                result: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    contents: await Promise.all(
                        content_list.rows.map(async (content) => {
                            const liked_content =
                                await query.check_liked_content(
                                    content.id,
                                    req.user.id
                                );
                            const is_liked =
                                liked_content.rowCount === 0 ? false : true;
                            return {
                                ...content,
                                is_liked,
                                download_count: parseInt(
                                    content.download_count
                                ),
                                like_count: parseInt(content.like_count),
                                comment_count: parseInt(content.comment_count),
                            };
                        })
                    ),
                    total_count: parseInt(total_count.rows[0].total_count),
                },
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching contents list: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/content_assginable_users", AUTHENTICATE, async (req, res) => {
        const { id } = req.user;
        let { privacy_level, group_id, limit, keyword } = req.query;

        try {
            keyword = apiFilter.validateFilter(keyword, false);
            group_id = apiFilter.convertArrayForDBParam(group_id, "uuid");
            limit = apiFilter.validateDefaultValueFilter(limit, 5);

            const result = await query.get_assignable_user_list(
                id,
                privacy_level,
                group_id,
                limit,
                keyword
            );

            return res.status(200).send({
                is_success: true,
                result: {
                    users: result.rows,
                },
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get(
        "/api/contents_additional_access",
        AUTHENTICATE,
        async (req, res) => {
            const { id } = req.user;
            let { type, content_id } = req.query;

            try {
                type = apiFilter.validateFilter(type, false);

                let result;

                //check content type
                logger.info("additional access list requested");
                if (
                    type == "checklist" ||
                    type == "procedure" ||
                    type == "3da"
                ) {
                    result = await query.get_guide_additional_access_list(
                        content_id
                    );
                } else {
                    result = await query.get_resource_additional_access_list(
                        content_id
                    );
                }

                return res.status(200).send({
                    is_success: true,
                    result: {
                        users: result.rows,
                    },
                    message: "",
                });
            } catch (err) {
                logger.error(`Error while fetching user list: ${err}`);
                return res.status(200).send({
                    is_success: false,
                    message: err.message,
                });
            }
        }
    );

    app.put(
        "/api/contents_additional_access",
        AUTHENTICATE,
        async (req, res) => {
            const { id } = req.user;
            let { type, content_id, user_id } = req.body;

            try {
                type = apiFilter.validateFilter(type, false);

                //check content type
                logger.info("give additional access to user");
                if (
                    type == "checklist" ||
                    type == "procedure" ||
                    type == "3da"
                ) {
                    result = await query.add_guide_additional_access(
                        content_id,
                        user_id
                    );
                } else {
                    result = await query.add_resource_additional_access(
                        content_id,
                        user_id
                    );
                }

                return res.status(200).send({
                    is_success: true,
                    message: "",
                });
            } catch (err) {
                logger.error(`Error while assigning user access: ${err}`);
                return res.status(200).send({
                    is_success: false,
                    message: err.message,
                });
            }
        }
    );

    app.delete(
        "/api/contents_additional_access",
        AUTHENTICATE,
        async (req, res) => {
            const { id } = req.user;
            let { type, content_id, user_id } = req.body;

            try {
                type = apiFilter.validateFilter(type, false);

                //check content type
                logger.info("delete additional access from user");
                if (
                    type == "checklist" ||
                    type == "procedure" ||
                    type == "3da"
                ) {
                    result = await query.delete_guide_additional_access(
                        content_id,
                        user_id
                    );
                } else {
                    result = await query.delete_resource_additional_access(
                        content_id,
                        user_id
                    );
                }

                return res.status(200).send({
                    is_success: true,
                    message: "",
                });
            } catch (err) {
                logger.error(`Error while deleting user access: ${err}`);
                return res.status(200).send({
                    is_success: false,
                    message: err.message,
                });
            }
        }
    );

    app.post("/api/chapter_auto_capturing", AUTHENTICATE, async (req, res) => {
        const userID = req.user.id;
        const language = req.user.transcript_lang;
        try {
            //폼데이터 파싱
            const { files } = await form.parseFormData(
                req,
                true,
                MAX_FILE_SIZE
            );

            //코덱변환을 위한 파일 준비
            const oldPath = files.file.filepath;
            const newPath = path.join(
                __dirname,
                "../../",
                `audioMemos/${userID}.mp3`
            );

            //음성 처리를 위해 mp3로 변환
            const convertResult = await audio.extractChapterFromVideo(
                oldPath,
                newPath,
                language
            );

            return res.status(200).send({
                is_success: true,
                result: {
                    chapters: convertResult,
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

    app.get("/api/content_groups", AUTHENTICATE, async (req, res) => {
        try {
            const { content_id } = req.query;

            const result = await query.get_content_assigned_groups(content_id);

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
