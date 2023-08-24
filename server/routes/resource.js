const apiFilter = require("../utils/api_filter");
const fs = require("fs");
const unzipper = require("unzipper");
const config = require("../../config/keys");
const { zip } = require("zip-a-folder");
const query = require("../query");
const storage = require("../utils/storage");
const storage_local = require("../utils/storage_local");
const moment = require("moment");
const keys = require("../../config/keys");
const mv = require("mv");
const multer = require("multer");
const formidable = require("formidable");
// Multer 설정. 파일 사이즈 limit 설정은 https://stackoverflow.com/questions/34697502/how-to-limit-the-file-size-when-uploading-with-multer 참고
// 기본으로 1MB 파일 사이즈 limit
const { AUTHENTICATE } = require("../services/authentication");
const { type } = require("os");
const logger = require("../utils/logger")("resource.js");

// const MAX_FILE_SIZE = 1024 * 1024 * 1024; //1G

module.exports = (app) => {
    app.get("/api/resource_accessiblity", AUTHENTICATE, async (req, res) => {
        const user_id = req.user.id;
        const resource_id = req.query.id;

        try {
            const result = await query.check_resource_accessiblity(
                user_id,
                resource_id
            );
            const is_accessible = result ? result.rows[0].is_accessible : false;
            logger.info(
                `Resource accessiblity for user ${user_id} : ${is_accessible}`
            );
            return res.status(200).send({
                is_success: true,
                is_accessible: is_accessible,
                message: "",
            });
        } catch (error) {
            logger.error(
                `Error while fetching resource accessiblity: ${error}`
            );
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/resources", AUTHENTICATE, async (req, res) => {
        let {
            type,
            keyword,
            creator_name,
            privacy_level,
            sort_key,
            sort_order,
            page,
            limit,
        } = req.query;
        const { id } = req.user;

        let total_count;
        let resource_list;

        try {
            // validate filters
            privacy_level = apiFilter.validateFilter(privacy_level, true);
            creator_name = apiFilter.validateFilter(creator_name, false);
            type = apiFilter.validateFilter(type, false);
            keyword = apiFilter.validateFilter(keyword, false);
            page = apiFilter.validateFilter(page, false);
            limit = apiFilter.validateFilter(limit, false);
            sort_key = apiFilter.validateSortKey("resource", sort_key);
            sort_order = apiFilter.validateSortOrder(sort_order);

            total_count = await query.get_resource_count({
                user_id: id,
                type,
                keyword,
                creator_name,
                privacy_level,
            });
            resource_list = await query.get_resource_list({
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

            return res.status(200).send({
                is_success: true,
                result: {
                    page,
                    limit,
                    resources: await Promise.all(
                        resource_list.rows.map(async (resource) => {
                            resource.url = await storage.convertResourceAddress(
                                resource.url
                            );
                            resource.thumbnail_url =
                                await storage.convertResourceAddress(
                                    resource.thumbnail_url
                                );
                            resource.profile_url =
                                await storage.convertResourceAddress(
                                    resource.profile_url
                                );
                            const liked_resource =
                                await query.check_liked_resource(
                                    resource.id,
                                    req.user.id
                                );
                            const is_liked =
                                liked_resource.rowCount === 0 ? false : true;
                            return {
                                ...resource,
                                is_liked,
                                download_count: parseInt(
                                    resource.download_count
                                ),
                                like_count: parseInt(resource.like_count),
                                comment_count: parseInt(resource.comment_count),
                            };
                        })
                    ),
                    total_count: total_count.rows[0].total_count,
                },
                message: "",
            });
        } catch (err) {
            logger.error(
                `Error while fetching ${type.toUpperCase()} model list: ${err}`
            );
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/resource", AUTHENTICATE, async (req, res) => {
        try {
            let resource_data;
            const { id } = req.user;

            if (!req.query.id) {
                return res.status(200).send({
                    is_success: false,
                    message: "id is required",
                });
            }

            const liked_resource = await query.check_liked_resource(
                req.query.id,
                id
            );
            const is_liked = liked_resource.rowCount === 0 ? false : true;
            resource_data = await query.get_resource_data_by_id(req.query.id);
            const data = {
                ...resource_data.rows[0],
                is_liked,
                download_count: parseInt(resource_data.rows[0].download_count),
                like_count: parseInt(resource_data.rows[0].like_count),
                comment_count: parseInt(resource_data.rows[0].comment_count),
            };

            // convert resource's url to real address
            data.url = await storage.convertResourceAddress(data.url);
            data.thumbnail_url = await storage.convertResourceAddress(
                data.thumbnail_url
            );

            //video chapter
            if (data.type === "video") {
                let chapters = [];
                const chapter = await query.get_video_chapter_list(data.id);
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
                            keywords: keywords.rows.map((row) => row.keyword),
                            thumbnail_url: chapter.rows[i].thumbnail_url,
                        },
                    });
                }
                data.chapters = chapters;
            }

            logger.info(`Resource detail requested: ${req.query.id}`);
            return res.status(200).send({
                is_success: true,
                result: data,
                message: "",
            });
        } catch (err) {
            logger.error(
                `Error while fetching resource ${req.query.id} detail: ${err}`
            );
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/bundle_resource", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.query;

            if (!id) {
                return res.status(200).send({
                    is_success: false,
                    message: "id is required",
                });
            }

            const resource_data = await query.get_bundle_resource_data_by_id(
                id
            );
            const sub_contents = await query.get_bundle_sub_content_by_id(id);

            // convert resource's url to real address
            resource_data.rows[0].thumbnail_url =
                await storage.convertResourceAddress(
                    resource_data.rows[0].thumbnail_url
                );

            logger.info(`Resource detail requested: ${req.query.id}`);
            return res.status(200).send({
                is_success: true,
                result: {
                    ...resource_data.rows[0],
                    sub_resource: sub_contents.rows,
                },
                message: "",
            });
        } catch (err) {
            logger.error(
                `Error while fetching resource ${req.query.id} detail: ${err}`
            );
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/resource", AUTHENTICATE, async (req, res) => {
        const form = formidable({
            multiples: true,
            maxFileSize: 1024 * 1024 * 1024 * 1024,
        });
        form.parse(req, async (err, fields, files) => {
            try {
                if (err) {
                    return res.status(200).send({
                        is_success: false,
                        message: err,
                    });
                }
                const {
                    title,
                    description,
                    time_updated,
                    privacy_level,
                    id,
                    type,
                    chapters,
                    is_edit_thumbnail,
                    is_edit_chapters,
                    groups,
                } = JSON.parse(fields.data);

                // 2. update data
                const data = {
                    title,
                    description,
                    time_updated,
                    privacy_level,
                    id,
                };

                const resource = await query.modify_resource(data);

                if (is_edit_thumbnail) {
                    let name = resource.rows[0].thumbnail_name;
                    if (name) {
                        let thumbnail_url =
                            await storage.convertResourceAddress(
                                `${type}/${id}/${name}`
                            );
                        if (thumbnail_url)
                            await storage.deleteFile(thumbnail_url);
                    }
                    let thumbnail_name = null;
                    if (files.thumbnailFile) {
                        const extractedThumbnailFile = storage.extractPathData(
                            fields.type,
                            files.thumbnailFile,
                            fields.id,
                            null,
                            true,
                            true
                        );
                        await storage.uploadFile(extractedThumbnailFile);
                        thumbnail_name = extractedThumbnailFile.fileName;
                    }
                    await query.update_content_thumbnail_name(
                        resource.rows[0].id,
                        thumbnail_name
                    );
                }

                if (type == "video" && is_edit_chapters) {
                    await query.delete_video_chapter(resource.rows[0].id);
                    if (chapters) {
                        await Promise.all(
                            chapters.map(async (element) => {
                                if (
                                    !element.timestamp ||
                                    !moment(
                                        element.timestamp,
                                        "HH:mm:ss",
                                        true
                                    ).isValid()
                                ) {
                                    return res.status(200).send({
                                        is_success: false,
                                        message: "There is no timestamp value",
                                    });
                                }
                                const chapter =
                                    await query.insert_video_chapter(
                                        resource.rows[0].id,
                                        element.timestamp,
                                        element.title,
                                        element.description,
                                        null
                                    );

                                // 2. upload thumbnail
                                let thumbnail_url = null;
                                if (element.thumbnail_file) {
                                    const extractedThumbnailFile =
                                        storage.extractPathData(
                                            type,
                                            element.thumbnail_file,
                                            resource.rows[0].id,
                                            null,
                                            true
                                        );

                                    await storage.uploadFile({
                                        data: extractedThumbnailFile.data,
                                        fileName: chapter.rows[0].id + ".png",
                                        folder: extractedThumbnailFile.folder,
                                        uuid: resource.rows[0].id,
                                    });
                                    thumbnail_url = `${
                                        extractedThumbnailFile.folder
                                    }/${extractedThumbnailFile.uuid}/${
                                        chapter.rows[0].id + ".png"
                                    }`;

                                    await query.update_video_chapter_thumbnail(
                                        thumbnail_url,
                                        chapter.rows[0].id
                                    );
                                }
                                if (element.info.keywords) {
                                    await Promise.all(
                                        element.info.keywords.map(
                                            async (element) => {
                                                await query.insert_chapter_keyword(
                                                    null,
                                                    chapter.rows[0].id,
                                                    element
                                                );
                                            }
                                        )
                                    );
                                }
                            })
                        );
                    }
                }

                if (groups) {
                    await query.delete_resource_group(resource.rows[0].id);
                    for (const gr_id of groups) {
                        await query.create_resource_group(
                            resource.rows[0].id,
                            gr_id
                        );
                    }
                }

                logger.info(`Resource modified: ${resource.rows[0].id}`);
                return res.status(201).send({
                    is_success: true,
                    result: resource.rows[0].id,
                    message: "Content has been modified",
                });
            } catch (err) {
                logger.error(
                    `Error while modifying resource ${req.query.id}: ${err}`
                );
                return res.status(200).send({
                    is_success: false,
                    message: err.message,
                });
            }
        });
    });

    app.delete("/api/resource", AUTHENTICATE, async (req, res) => {
        const { id } = req.body;

        try {
            if (!id) {
                return res.status(200).send({
                    is_success: false,
                    message: "id is required",
                });
            }

            // 1. get resource's original location
            const resource_data = await query.get_resource_data_by_id(id);

            // 2. delete from storage
            await storage.deleteFile(resource_data.rows[0].url);

            // 3. delete fro db
            await query.delete_resource(id);
            await query.delete_space_content(id);

            return res.status(200).send({
                is_success: true,
                result: id,
                message: `Resource file ${id} has been successfully deleted`,
            });
        } catch (err) {
            logger.error(`Error while deleting resource: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/bundle_resource", AUTHENTICATE, async (req, res) => {
        const { id, company_id } = req.user;
        const {
            sub_resource,
            title,
            description,
            privacy_level,
            thumbnail,
            groups,
        } = req.body;
        try {
            const bundle_content = await query.insert_bundle_content(
                title,
                description,
                id,
                company_id,
                privacy_level
            );

            // 1. upload thumbnail
            let thumbnail_path = null;
            if (thumbnail) {
                const extractedThumbnailFile = storage.extractPathData(
                    "image",
                    thumbnail,
                    bundle_content.rows[0].id,
                    null,
                    true
                );
                await storage.uploadFile(extractedThumbnailFile);
                thumbnail_path = `image/${extractedThumbnailFile.uuid}/${extractedThumbnailFile.fileName}`;
            }

            await query.update_bundle_content_thumbnail(
                bundle_content.rows[0].id,
                thumbnail_path
            );

            for (let key of Object.keys(sub_resource)) {
                await query.insert_sub_content(
                    bundle_content.rows[0].id,
                    sub_resource[key].id,
                    sub_resource[key].description,
                    key
                );
            }

            if (groups) {
                for (const gr_id of groups) {
                    await query.create_resource_group(
                        bundle_content.rows[0].id,
                        gr_id
                    );
                }
            }

            logger.info(`Bundle Content created: ${bundle_content.rows[0].id}`);
            return res.status(201).send({
                is_success: true,
                result: bundle_content.rows[0].id,
                message: "Bundle Content has been added successfully",
            });
        } catch (err) {
            logger.error(`Error while creating resource: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/bundle_resource", AUTHENTICATE, async (req, res) => {
        const {
            id,
            sub_resource,
            title,
            description,
            privacy_level,
            thumbnail,
            is_edit_thumbnail,
            is_edit_sub_content,
            groups,
        } = req.body;
        try {
            const bundle_content = await query.update_bundle_content(
                id,
                title,
                description,
                privacy_level
            );

            if (is_edit_thumbnail) {
                if (bundle_content.rows[0].thumbnail_url)
                    await storage.deleteFile(
                        bundle_content.rows[0].thumbnail_url
                    );

                let thumbnail_path = null;
                if (thumbnail) {
                    const extractedThumbnailFile = storage.extractPathData(
                        "image",
                        thumbnail,
                        id,
                        null,
                        true,
                        false
                    );
                    await storage.uploadFile(extractedThumbnailFile);
                    thumbnail_path = `image/${extractedThumbnailFile.uuid}/${extractedThumbnailFile.fileName}`;
                }

                await query.update_bundle_content_thumbnail(id, thumbnail_path);
            }

            if (is_edit_sub_content) {
                await query.delete_sub_content(id);
                await Promise.all(
                    Object.keys(sub_resource).map(async (key) => {
                        await query.insert_sub_content(
                            bundle_content.rows[0].id,
                            sub_resource[key].id,
                            sub_resource[key].description,
                            key
                        );
                    })
                );
            }

            if (groups) {
                await query.delete_resource_group(bundle_content.rows[0].id);
                for (const gr_id of groups) {
                    await query.create_resource_group(
                        bundle_content.rows[0].id,
                        gr_id
                    );
                }
            }

            logger.info(`Bundle Content updated: ${bundle_content.rows[0].id}`);
            return res.status(201).send({
                is_success: true,
                message: "Bundle Content has been updated successfully",
            });
        } catch (err) {
            logger.error(`Error while updating resource: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/bundle_resource", AUTHENTICATE, async (req, res) => {
        const { id } = req.body;

        try {
            // 1. get resource's original location
            const resource_data = await query.delete_bundle_content(id);

            // 2. delete from storage
            if (resource_data.rows[0].thumbnail_url)
                await storage.deleteFile(resource_data.rows[0].thumbnail_url);

            // 3. delete fro db
            await query.delete_sub_content(id);
            await query.delete_space_content(id);
            await query.delete_resource_group(id);

            return res.status(200).send({
                is_success: true,
                result: id,
                message: `Resource file ${id} has been successfully deleted`,
            });
        } catch (err) {
            logger.error(`Error while deleting resource: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/cam_image_upload", AUTHENTICATE, async (req, res) => {
        try {
            const extractedFile = storage.extractPathData(
                "cam_image",
                req.body.file,
                req.body.id,
                null,
                false,
                false
            );

            await storage_local.uploadFile(extractedFile);

            const dir = `/${extractedFile.folder}/${extractedFile.uuid}`;
            const path = `${dir}/${extractedFile.fileName}`;

            return res.status(201).send({
                is_success: true,
                result: path,
                message: "",
            });
        } catch (e) {
            await storage_local.deleteFile(path);
            return res.status(200).send({
                is_success: false,
                message: e.message,
            });
        }
    });

    app.delete("/api/cam_image_delete", AUTHENTICATE, async (req, res) => {
        try {
            await storage_local.deleteFile(req.body.path);
            return res.status(200).send({
                is_success: true,
                message: "",
            });
        } catch (e) {
            return res.status(200).send({
                is_success: false,
                message: e.message,
            });
        }
    });

    app.post("/api/uploadfile", AUTHENTICATE, async (req, res) => {
        const form = formidable({
            multiples: true,
            maxFileSize: MAX_FILE_SIZE,
        });
        form.parse(req, async (err, fields, files) => {
            try {
                if (err) {
                    return res.status(200).send({
                        is_success: false,
                        message: err.message,
                    });
                }

                if (!fields.id) {
                    return res.status(200).send({
                        is_success: false,
                        message: "id is required",
                    });
                }

                if (!fields.type) {
                    await query.delete_resource(fields.id);
                    return res.status(200).send({
                        is_success: false,
                        message: "type is required",
                    });
                }

                if (!files.file) {
                    await query.delete_resource(fields.id);
                    return res.status(200).send({
                        is_success: false,
                        message: "file is required",
                    });
                }

                const extractedFile = storage.extractPathData(
                    fields.type,
                    files.file,
                    fields.id,
                    null,
                    false,
                    true
                );
                await storage.uploadFile(extractedFile);

                const url = await storage.convertResourceAddress(
                    `${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.fileName}`
                );

                let thumbnail_name = null;
                if (files.thumbnailFile) {
                    const extractedThumbnailFile = storage.extractPathData(
                        fields.type,
                        files.thumbnailFile,
                        fields.id,
                        null,
                        true,
                        true
                    );
                    await storage.uploadFile(extractedThumbnailFile);
                    thumbnail_name = extractedThumbnailFile.fileName;
                }

                await query.update_resource_fileupload(
                    fields.id,
                    extractedFile.fileName,
                    thumbnail_name
                );
                fs.unlinkSync(files.file.filepath);

                return res.status(201).send({
                    is_success: true,
                    result: {
                        id: fields.id,
                        url: url,
                    },
                    message: "",
                });
            } catch (e) {
                await query.delete_resource(fields.id);
                return res.status(200).send({
                    is_success: false,
                    message: e.message,
                });
            }
        });
    });

    app.post("/api/resource", AUTHENTICATE, async (req, res) => {
        const form = formidable({
            multiples: true,
            maxFileSize: 1024 * 1024 * 1024 * 1024,
        });
        // 폼 데이터 파싱
        form.parse(req, async (err, fields, files) => {
            let isFail = false;
            let message;
            let contentID;
            let url;

            try {
                if (err) {
                    console.error("error inside form.parse");
                    console.error(err);
                    res.writeHead(err.httpCode || 400, {
                        "Content-Type": "text/plain",
                    });
                    res.end(String(err));
                    return;
                }

                //기본조건 검사
                if (!files.file) {
                    message = "File missing";
                    isFail = true;
                }
                if (!fields) {
                    message = "Data fields missing";
                    isFail = true;
                }

                //스토리지 파일 저장
                const extractedFile = storage.extractPathData(
                    fields.type,
                    files.file,
                    fields.id,
                    null,
                    false,
                    true
                );
                await storage.uploadFile(extractedFile);

                url = await storage.convertResourceAddress(
                    `${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.fileName}`
                );

                let thumbnailName = null;
                if (files.thumbnailFile) {
                    const extractedThumbnailFile = storage.extractPathData(
                        fields.type,
                        files.thumbnailFile,
                        fields.id,
                        null,
                        true,
                        true
                    );
                    await storage.uploadFile(extractedThumbnailFile);
                    thumbnailName = extractedThumbnailFile.fileName;
                }

                // DB 저장
                const data = {
                    updator_id: req.user.id,
                    type: fields.type,
                    title: fields.title,
                    description: fields.description,
                    company_id: fields.company_id,
                    privacy_level: fields.privacy_level,
                    file_name: extractedFile.fileName,
                    size: fields.size,
                    folder: fields.type,
                    thumbnail_name: thumbnailName,
                };

                // 리소스 메타 데이터 저장
                const resource = await query.create_resource(data);
                contentID = resource.rows[0].id;

                // 그룹정보 저장
                if(fields.groups) {
                    console.log(fields.groups);
                    await query.create_resource_groups(contentID, fields.groups);
                }

                // 비디오 챕터 데이터
                if (type === "video" && fields.chapters) {
                    await Promise.all(
                        chapters.map(async (element) => {
                            if (
                                !element.timestamp ||
                                !moment(
                                    element.timestamp,
                                    "HH:mm:ss",
                                    true
                                ).isValid()
                            ) {
                                return res.status(200).send({
                                    is_success: false,
                                    message: "There is no timestamp value",
                                });
                            }

                            const chapter = await query.insert_video_chapter(
                                resource.rows[0].id,
                                element.timestamp,
                                element.title,
                                element.description,
                                null
                            );

                            // 2. upload thumbnail
                            let thumbnail_url = null;
                            if (element.thumbnail_file) {
                                const extractedThumbnailFile =
                                    storage.extractPathData(
                                        type,
                                        element.thumbnail_file,
                                        resource.rows[0].id,
                                        null,
                                        true
                                    );

                                await storage.uploadFile({
                                    data: extractedThumbnailFile.data,
                                    fileName: chapter.rows[0].id + ".png",
                                    folder: extractedThumbnailFile.folder,
                                    uuid: resource.rows[0].id,
                                });
                                thumbnail_url = `${
                                    extractedThumbnailFile.folder
                                }/${extractedThumbnailFile.uuid}/${
                                    chapter.rows[0].id + ".png"
                                }`;

                                await query.update_video_chapter_thumbnail(
                                    thumbnail_url,
                                    chapter.rows[0].id
                                );
                            }

                            if (element.info.keywords)
                                await Promise.all(
                                    element.info.keywords.map(
                                        async (element) => {
                                            await query.insert_chapter_keyword(
                                                null,
                                                chapter.rows[0].id,
                                                element
                                            );
                                        }
                                    )
                                );
                        })
                    );
                }

                if (isFail) {
                    throw new Error(message);
                }
                return res.status(200).send({
                    is_success: true,
                    message: "Content upload success",
                });
            } catch (error) {
                logger.error(error);
                
                if(contentID) {
                    // 리소스 삭제
                    await query.delete_resource(contentID);
                }

                if(fields.groups) {
                    // 그룹 삭제
                    await query.delete_resource_group(contentID);
                }
                
                if(url) {
                    //파일 삭제
                    await storage.deleteFile(url);
                }

                return res.status(200).send({
                    is_success: false,
                    message: message ? message : "Content upload error",
                });
            }
        });
        /*
    const {
      company_id,
      description,
      privacy_level,
      size,
      title,
      type,
      updator_id,
      chapters,
    } = req.body;
    try {
      if (!title) {
        return res.status(200).send({
          is_success: false,
          message: 'title is required',
        });
      }

      if (!type) {
        return res.status(200).send({
          is_success: false,
          message: 'type is required',
        });
      }

      if (!updator_id) {
        return res.status(200).send({
          is_success: false,
          message: 'updator_id is required',
        });
      }

      if (!privacy_level) {
        return res.status(200).send({
          is_success: false,
          message: 'privacy_level is required',
        });
      }

      // 1. save meta data
      //create data
      const data = {
        updator_id,
        type,
        title,
        description,
        company_id,
        privacy_level,
        file_name: null,
        size,
        folder: type,
        thumbnail_name: null,
      };

      const resource = await query.create_resource(data);

      if (type === 'video') {
        if (chapters)
          await Promise.all(
            chapters.map(async (element) => {
              if (
                !element.timestamp ||
                !moment(element.timestamp, 'HH:mm:ss', true).isValid()
              ) {
                return res.status(200).send({
                  is_success: false,
                  message: 'There is no timestamp value',
                });
              }

              const chapter = await query.insert_video_chapter(
                resource.rows[0].id,
                element.timestamp,
                element.title,
                element.description,
                null
              );

              // 2. upload thumbnail
              let thumbnail_url = null;
              if (element.thumbnail_file) {
                const extractedThumbnailFile = storage.extractPathData(
                  type,
                  element.thumbnail_file,
                  resource.rows[0].id,
                  null,
                  true
                );

                await storage.uploadFile({
                  data: extractedThumbnailFile.data,
                  fileName: chapter.rows[0].id + '.png',
                  folder: extractedThumbnailFile.folder,
                  uuid: resource.rows[0].id,
                });
                thumbnail_url = `${extractedThumbnailFile.folder}/${
                  extractedThumbnailFile.uuid
                }/${chapter.rows[0].id + '.png'}`;

                await query.update_video_chapter_thumbnail(
                  thumbnail_url,
                  chapter.rows[0].id
                );
              }

              if (element.info.keywords)
                await Promise.all(
                  element.info.keywords.map(async (element) => {
                    await query.insert_chapter_keyword(
                      null,
                      chapter.rows[0].id,
                      element
                    );
                  })
                );
            })
          );
      }

      logger.info(`Resource created: ${resource.rows[0].id}`);
      return res.status(201).send({
        is_success: true,
        result: resource.rows[0].id,
        message: 'Resource has been added successfully',
      });
    } catch (err) {
      logger.error(`Error while creating resource: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
    */
    });

    app.get("/api/attachable_resources", AUTHENTICATE, async (req, res) => {
        try {
            const group = JSON.parse(req.query.group);
            const group_id_string = group.group_id.map(
                (element) => `'${element}'`
            );
            const request = await query.get_attachable_resource_list({
                ...group,
                group_id: group_id_string,
            });

            for (let i = 0; i < request.rows.length; i++) {
                request.rows[i].thumbnail_url =
                    await storage.convertResourceAddress(
                        request.rows[i].thumbnail_url
                    );
            }

            return res.status(200).send({
                is_success: true,
                resources: request.rows,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/resource_like", AUTHENTICATE, async (req, res) => {
        const { resource_id } = req.query;
        try {
            const request = await query.get_resource_like_count(resource_id);
            logger.info(`Resource like count requested ${resource_id}`);
            return res.status(200).send({
                is_success: true,
                like_count: request.rows[0].like_count,
            });
        } catch (err) {
            logger.error(
                `Error while fetching resource like count ${resource_id}: ${err}`
            );
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/resource_like", AUTHENTICATE, async (req, res) => {
        const { resource_id, user_id } = req.body;
        try {
            await query.create_resource_like(resource_id, user_id);
            logger.info(`Resource liked successfully ${resource_id}`);
            return res.status(201).send({
                is_success: true,
                message: "Resource has been liked successfully",
            });
        } catch (err) {
            logger.error(`Error while liking resource ${resource_id}: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/resource_like", AUTHENTICATE, async (req, res) => {
        const { resource_id, user_id } = req.body;
        try {
            await query.delete_resource_like(resource_id, user_id);
            logger.info(`Resource unliked successfully ${resource_id}`);
            return res.status(201).send({
                is_success: true,
                message: "Resource has been unliked successfully",
            });
        } catch (err) {
            logger.error(
                `Error while unliking resource ${resource_id}: ${err}`
            );
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/resource_comments", AUTHENTICATE, async (req, res) => {
        const { resource_id, limit } = req.query;
        try {
            const request = await query.get_comments_by_resource_id(
                resource_id,
                limit
            );
            const total_count = await query.get_comments_count_by_resource_id(
                resource_id
            );
            const merged_data = request.rows
                .filter(({ parent_id }) => !parent_id)
                .map((comment) => ({
                    ...comment,
                    children: request.rows.filter(
                        ({ parent_id }) => parent_id === comment.id
                    ),
                }))
                .sort(
                    (a, b) =>
                        new Date(b.time_commented) - new Date(a.time_commented)
                );
            logger.info(`Resource comments requested ${resource_id}`);
            return res.status(200).send({
                is_success: true,
                comments: {
                    data: merged_data,
                    total_count: total_count.rows[0].total_count,
                },
                message: "",
            });
        } catch (err) {
            logger.error(
                `Error while fetching Resource comments ${resource_id}: ${err}`
            );
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/resource_comment", AUTHENTICATE, async (req, res) => {
        try {
            await query.create_resource_comment({
                ...req.body,
                user_id: req.user.id,
            });
            logger.info(`Resource comment created ${req.body.resource_id}`);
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

    app.put("/api/resource_comment", AUTHENTICATE, async (req, res) => {
        try {
            await query.update_resource_comment(req.body.comment, req.body.id);
            logger.info(`Resource comment updated ${req.body.id}`);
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

    app.delete("/api/resource_comment", AUTHENTICATE, async (req, res) => {
        try {
            await query.delete_resource_comment(req.body.id);
            logger.info(`Resource comment deleted ${req.body.id}`);
            return res.status(201).send({
                is_success: true,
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

    app.get("/api/related_arc", async (req, res) => {
        try {
            const { resource_id } = req.query;
            const request = await query.get_related_arc_by_resource_id(
                resource_id
            );
            logger.info(`Related ARC list requested ${resource_id}`);
            return res.status(200).send({
                is_success: true,
                arcs: request.rows,
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching related arc: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    // API FOR ZINNOSTUDIO & ZINNOVIEW
    app.post("/api/upload_resource", AUTHENTICATE, async (req, res) => {
        try {
            upload(req, res, async (err) => {
                if (err instanceof multer.MulterError) {
                    const message = `Upload Error : ${err.message}`;
                    logger.error("Multer error while trying to upload");
                    return res.status(200).send({
                        is_success: false,
                        message:
                            "Multer error has occured while trying to upload",
                    });
                } else if (err) {
                    logger.error(
                        `Unknown error while trying to upload: ${err}`
                    );
                    return res.status(200).send({
                        is_success: false,
                        message:
                            "Unknown error has occurred while trying to upload",
                    });
                }

                const post_data = JSON.parse(req.body.file);
                const {
                    company_id,
                    creator_id,
                    description,
                    file_name,
                    group_id,
                    id,
                    privacy_level,
                    thumbnail_name,
                    title,
                    type,
                } = post_data;

                // check if resource id exists
                const resource = await query.get_resource_by_id(id);

                if (resource.rowCount === 0) {
                    if (!req.file) {
                        return res.status(200).send({
                            is_success: false,
                            message: "Resource file must be attached",
                        });
                    }

                    const { destination, size, path, originalname } = req.file;
                    const new_dir = `${destination}/${type}/${id}`;
                    const new_path_to_zip_file = `${new_dir}/${originalname}`;

                    // create new resource
                    await query.create_resource({
                        company_id,
                        description,
                        file_name,
                        privacy_level,
                        size,
                        thumbnail_name,
                        title,
                        type,
                        uuid: id,
                        folder: type,
                        time_updated: new Date().toUTCString(),
                        updator_id: creator_id,
                    });

                    // create resource group if group_id array exists
                    if (group_id) {
                        for (const gr_id of group_id) {
                            await query.create_resource_group(id, gr_id);
                        }
                    }

                    // move zip file into new_path_to_zip_file
                    mv(
                        path,
                        new_path_to_zip_file,
                        {
                            mkdirp: true,
                        },
                        (err) => {
                            if (err) {
                                return res.status(200).send({
                                    is_success: false,
                                    message:
                                        "There was an error while moving the file",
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

                    logger.info("Resource created from zinnoSTUDIO");
                    return res.status(201).send({
                        is_success: true,
                        message: "",
                    });
                } else {
                    // update resource
                    await query.modify_resource({
                        title,
                        description,
                        time_updated: new Date().toUTCString(),
                        privacy_level,
                        id,
                    });

                    // delete & create new resource group
                    if (group_id) {
                        await query.delete_resource_group(id);
                        for (const gr_id of group_id) {
                            await query.create_resource_group(id, gr_id);
                        }
                    }

                    logger.info("Resource updated from zinnoSTUDIO");
                    return res.status(201).send({
                        is_success: true,
                        message: "",
                    });
                }
            });
        } catch (err) {
            logger.error(`Error while creating/updating resource: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/download_resource", AUTHENTICATE, async (req, res) => {
        try {
            const request = await query.get_resource_folder_path(req.query.id);
            const folder_to_zip = `${keys.path_resource}/${request.rows[0].url}`;
            const zip_file_path = `${keys.path_resource}/${req.query.id}.zip`;
            if (fs.existsSync(folder_to_zip)) {
                await zip(folder_to_zip, zip_file_path);
            } else {
                return res.status(200).send({
                    is_success: false,
                    message: "Error! Target folder not found",
                });
            }

            logger.info(`Resource download requested: ${req.query.id}`);
            return res.status(200).download(zip_file_path, async (err) => {
                if (err) {
                    logger.error(`Resource download error: ${err}`);
                } else {
                    await query.create_resource_download(
                        req.query.id,
                        req.user.id
                    );
                    fs.unlinkSync(zip_file_path);
                }
            });
        } catch (err) {
            logger.error(
                `Error while downloading resource ${req.query.id}: ${err}`
            );
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/resource_duplicate_check", AUTHENTICATE, async (req, res) => {
        try {
            const request = await query.get_existing_resouce_list(
                req.body.resource_id_array
            );
            return res.status(200).send({
                is_success: true,
                guide_download: request.rows,
                message: "",
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });
};
