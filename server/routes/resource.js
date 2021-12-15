const passport = require("passport");
const fs = require("fs");
const unzipper = require("unzipper");
const {
    zip
} = require("zip-a-folder");
const query = require("../query");
const storage = require("../utils/storage");

const keys = require("../../config/keys");
const mv = require("mv");
const multer = require("multer");
const {
    storage_v1beta2
} = require("googleapis");
const {
    type
} = require("os");

const multerStorage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, keys.path_resource);
    },
    filename: (_req, file, cb) => {
        cb(null, file.originalname);
    },
});
// Multer 설정. 파일 사이즈 limit 설정은 https://stackoverflow.com/questions/34697502/how-to-limit-the-file-size-when-uploading-with-multer 참고
// 기본으로 1MB 파일 사이즈 limit
const upload = multer({
    multerStorage,
}).single("file");
const AUTHENTICATE = passport.authenticate("jwt", {
    session: false,
});
const logger = require("../utils/logger")("resource.js");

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
            logger.error(`Error while fetching resource accessiblity: ${error}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/resources", AUTHENTICATE, async (req, res) => {
        const {
            keyword,
            page,
            type,
            limit
        } = req.query;
        const {
            id
        } = req.user;
        const search_query = keyword ? `%${keyword.toLowerCase()}%` : "";
        try {
            const total_count = await query.get_total_resources_count({
                type,
                user_id: id,
                keyword: search_query,
            });
            const resources = await query.get_resource_list_by_type({
                type,
                page,
                limit,
                user_id: id,
                keyword: search_query,
            });
            logger.info(`${type.toUpperCase()} model list requested`);
            return res.status(200).send({
                is_success: true,
                resources: {
                    page,
                    limit,
                    results: await Promise.all(
                        resources.rows.map(async (resource) => {
                            const liked_resource = await query.check_liked_resource(
                                resource.id,
                                req.user.id
                            );
                            const is_liked = liked_resource.rowCount === 0 ? false : true;
                            return {
                                ...resource,
                                is_liked,
                                download_count: parseInt(resource.download_count),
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
            const {
                company_id,
                id,
                is_system_admin
            } = req.user;
            const liked_resource = await query.check_liked_resource(req.query.id, id);
            const is_liked = liked_resource.rowCount === 0 ? false : true;
            resource_data = is_system_admin ?
                await query.get_resource_data_for_admin(req.query.id) :
                await query.get_resource_data(company_id, id, req.query.id);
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

            logger.info(`Resource detail requested: ${req.query.id}`);
            return res.status(200).send({
                is_success: true,
                resource: data,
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
        try {
            const {
                title,
                description,
                time_updated,
                privacy_level,
                thumbnail,
                id,
                type,
            } = req.body;

            // 1. update thumbnail
            let thumbnail_name = null;
            if (thumbnail) {
                const extractedThumbnailFile = storage.extractPathData(
                    type,
                    thumbnail,
                    id,
                    null,
                    true
                );
                await storage.uploadFile(extractedThumbnailFile);
                thumbnail_name = extractedThumbnailFile.fileName;
            }

            // 2. update data
            const data = {
                title,
                description,
                time_updated,
                privacy_level,
                thumbnail_name,
                id,
            };

            const resource_modify = await query.modify_resource(data);

            logger.info(`Resource modified: ${req.body.id}`);
            return res.status(201).send({
                is_success: true,
                message: "Content has been modified",
            });
        } catch (err) {
            logger.error(`Error while modifying resource ${req.query.id}: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/resource", AUTHENTICATE, async (req, res) => {
        const {
            id
        } = req.body;

        try {
            // 1. get resource's original location
            const resource_data = await query.get_resource_data_for_admin(id);

            // 2. delete from storage
            await storage.deleteFile(resource_data.rows[0].url);

            // 3. delete fro db
            await query.delete_resource(id);

            return res.status(200).send({
                is_success: true,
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

    app.post("/api/resource", AUTHENTICATE, async (req, res) => {
        const {
            blob,
            company_id,
            description,
            privacy_level,
            name,
            size,
            thumbnail_file,
            title,
            type,
            updator_id,
        } = req.body;
        try {
            // 1. upload file
            const extractedFile = storage.extractPathData(
                type,
                blob,
                null,
                name,
                false
            );
            await storage.uploadFile(extractedFile);

            // 2. upload thumbnail
            let thumbnail_name = null;
            if (thumbnail_file) {
                const extractedThumbnailFile = storage.extractPathData(
                    type,
                    thumbnail_file,
                    extractedFile.uuid,
                    null,
                    true
                );
                await storage.uploadFile(extractedThumbnailFile);
                thumbnail_name = extractedThumbnailFile.fileName;
            }

            // 3. save meta data
            //create data
            const data = {
                uuid: extractedFile.uuid,
                updator_id,
                type,
                title,
                description,
                company_id,
                privacy_level,
                file_name: extractedFile.fileName,
                size,
                folder: extractedFile.folder,
                thumbnail_name,
            };

            const resource = await query.create_resource(data);
            logger.info(`Resource created: ${resource.rows[0].id}`);
            return res.status(201).send({
                is_success: true,
                id: resource.rows[0].id,
                message: "Resource has been added successfully",
            });
        } catch (err) {
            logger.error(`Error while creating resource: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/attachable_resources", AUTHENTICATE, async (req, res) => {
        try {
            const {
                group_id
            } = req.body;
            const group_id_string = group_id ? `'${group_id.join("',")}'` : null;
            const request = await query.get_attachable_resource_list({
                ...req.body,
                group_id: group_id_string,
            });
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
        const {
            resource_id
        } = req.query;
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
        const {
            resource_id,
            user_id
        } = req.body;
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
        const {
            resource_id,
            user_id
        } = req.body;
        try {
            await query.delete_resource_like(resource_id, user_id);
            logger.info(`Resource unliked successfully ${resource_id}`);
            return res.status(201).send({
                is_success: true,
                message: "Resource has been unliked successfully",
            });
        } catch (err) {
            logger.error(`Error while unliking resource ${resource_id}: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.get("/api/resource_comments", AUTHENTICATE, async (req, res) => {
        const {
            resource_id,
            limit
        } = req.query;
        try {
            const request = await query.get_comments_by_resource_id(
                resource_id,
                limit
            );
            const total_count = await query.get_comments_count_by_resource_id(
                resource_id
            );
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
                is_success: false,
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
            const {
                resource_id
            } = req.query;
            const request = await query.get_related_arc_by_resource_id(resource_id);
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

    app.post("/api/publish_3da", AUTHENTICATE, async (req, res) => {
        try {
            const files = JSON.parse(req.body.files);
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
            } = JSON.parse(req.body.animation);

            // create new resource
            const resource = await query.create_resource({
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

            //upload 데이터 가공
            const uploadData = [];
            if (type == "animation" || type == "model") {
                files.forEach((element) => {
                    uploadData.push({
                        blob: element.data,
                        uuid: resource.rows[0].id,
                        isThumbnail: false,
                    });
                    uploadData.push({
                        blob: element.thumbnail,
                        uuid: resource.rows[0].id,
                        isThumbnail: true,
                    });
                });
            } else {
                files.forEach((element) => {
                    uploadData.push({
                        blob: element.data,
                        uuid: resource.rows[0].id,
                        isThumbnail: false,
                    });
                });
            }

            //upload file
            for(let i =0; i<uploadData.length; i++){
                const extractedFile = storage.extractPathData(
                    type,
                    element.blob,
                    null,
                    element.uuid,
                    element.isThumbnail
                );
                await storage.uploadFile(extractedFile);
            }

            return res.status(200).send({
                is_success: true,
                message: '3DA publish was successful.',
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

    // API FOR ZINNOSTUDIO & ZINNOVIEW
    app.post("/api/upload_resource", AUTHENTICATE, async (req, res) => {
        try {
            upload(req, res, async (err) => {
                if (err instanceof multer.MulterError) {
                    const message = `Upload Error : ${err.message}`;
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

                    const {
                        destination,
                        size,
                        path,
                        originalname
                    } = req.file;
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
                                    const stream = fs.createReadStream(new_path_to_zip_file).pipe(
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
                    await query.create_resource_download(req.query.id, req.user.id);
                    fs.unlinkSync(zip_file_path);
                }
            });
        } catch (err) {
            logger.error(`Error while downloading resource ${req.query.id}: ${err}`);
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