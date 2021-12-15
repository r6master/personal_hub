const passport = require('passport');
const fs = require('fs');
const mv = require('mv');
const multer = require('multer');
const query = require('../query');
const storage = require("../utils/storage");

// Multer 설정. 파일 사이즈 limit 설정은 https://stackoverflow.com/questions/34697502/how-to-limit-the-file-size-when-uploading-with-multer 참고
// 기본으로 1MB 파일 사이즈 limit
const upload = multer({
    storage
}).array('files');
const AUTHENTICATE = passport.authenticate('jwt', {
    session: false
});

module.exports = app => {
    app.get('/api/files', AUTHENTICATE, async (req, res) => {
        const {
            type_id
        } = req.query;

        if (!type_id) {
            return res.status(200).send({
                is_success: false,
                message: 'Please specify the type id'
            });
        }

        try {
            if (type_id === '651dfce3-7412-4982-b4de-0fcf27036609') {
                const scenario_data = req.user.is_admin ?
                    await query.get_all_scenario_list() :
                    await query.get_accessible_scenario_per_user(req.user.id);
                return res.status(200).send({
                    is_success: true,
                    files: scenario_data.rows,
                    message: ''
                });
            }

            if (type_id === 'resources') {
                const resource_data = await query.get_all_resource_list();
                return res.status(200).send({
                    is_success: true,
                    files: resource_data.rows,
                    message: ''
                });
            }
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.get('/api/file', AUTHENTICATE, async (req, res) => {
        const {
            id,
            type
        } = req.query;

        if (!id || !type) {
            return res.status(200).send({
                is_success: false,
                message: 'Please specify the type id and file id'
            });
        }

        try {
            if (type === 'scenario') {
                const scenario_data = req.user.is_admin ?
                    await query.get_all_scenario_list() :
                    await query.get_accessible_scenario_per_user(req.user.id);
                const data = scenario_data.rows.find(scenario => scenario.id === id);
                return res.status(200).send({
                    is_success: true,
                    file: data,
                    message: ''
                });
            }

            if (type === 'resource') {
                const resource_data = await query.get_all_resource_list();
                const data = resource_data.rows.find(resource => resource.id === id);
                return res.status(200).send({
                    is_success: true,
                    file: data,
                    message: ''
                });
            }
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message
            });
        }
    });

    app.post('/api/files', AUTHENTICATE, (req, res) => {
        const {
            file_type_id
        } = req.query;

        upload(req, res, async err => {
            // Send error if something goes wrong during uploading process
            if (err instanceof multer.MulterError) {
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: 'Multer error has occured while trying to upload'
                    });
            } else if (err) {
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: 'Unknown error has occurred while trying to upload'
                    });
            }

            // Send error if files have not been selected
            if (req.files === undefined || req.files.length === 0) {
                return res.status(200).send({
                    is_success: false,
                    message: 'You must select a file to upload'
                });
            }

            const scenario_promise = [];
            const scenario_resource_promise = [];
            const scenario_auth_promise = [];
            const resource_promise = [];

            req.files.forEach(({
                path,
                mimetype,
                originalname
            }) => {
                // Check if a file is metadata
                if (mimetype === 'application/json') {
                    const metadata = JSON.parse(fs.readFileSync(path, 'utf-8'));
                    const {
                        id,
                        type_name,
                        scenario_type,
                        name,
                        description,
                        creator_id,
                        company_id,
                        time_created,
                        privacy_level,
                        l1_id,
                        l2_id,
                        l3_id,
                        l4_id,
                    } = metadata;

                    if (type_name === 'Element.Guide') {
                        const {
                            resources
                        } = metadata;

                        // Push data to scenario_promise array to invoke the query function later
                        scenario_promise.push({
                            id,
                            type_name,
                            scenario_type,
                            name,
                            description,
                            creator_id,
                            company_id,
                            time_created,
                            privacy_level,
                            fn: query.save_scenario_data,
                        });

                        if (privacy_level !== 'PUBLIC') {
                            scenario_auth_promise.push({
                                id,
                                company_id,
                                l1_id,
                                l2_id,
                                l3_id,
                                l4_id,
                                fn: query.create_scenario_auth,
                            });
                        }

                        // Push data to scenario_resource_promise array to invoke the query function later
                        resources.forEach(resource_id => {
                            scenario_resource_promise.push({
                                scenario_id: id,
                                resource_id,
                                fn: query.save_scenario_resource_data,
                            });
                        });
                    } else {
                        const {
                            type_id
                        } = metadata;

                        // Push data to resource_promise array to invoke the query function later
                        resource_promise.push({
                            id,
                            type_id,
                            type_name,
                            description,
                            name,
                            fn: query.save_resource_data,
                        });
                    }
                    // Delete metadata file from files folder
                    fs.unlinkSync(path);
                } else {
                    // Remove extension from file name to get file ID
                    const file_id = originalname.split('.')[0];

                    // Dynamically create the directory of where the uploaded zip files will be saved.
                    const dir = `./files/${file_type_id}/${file_id}`;

                    // Make a folder if it doesn't exist
                    if (!fs.existsSync(dir)) {
                        fs.mkdirSync(dir, {
                            recursive: true
                        });
                    }

                    const new_path = `${dir}/${originalname}`;

                    // Move the file to the created folder
                    mv(path, new_path, err => {
                        if (err) {
                            fs.unlinkSync(path);
                            return res.status(400).send(err);
                        }
                    });
                }
            });

            // If uploaded file type is scenario, run the promise function that saves scenario data & scenario_resource data
            if (file_type_id === '651dfce3-7412-4982-b4de-0fcf27036609') {
                try {
                    await Promise.all(
                        scenario_promise.map(
                            ({
                                fn,
                                id,
                                type_name,
                                scenario_type,
                                name,
                                description,
                                creator_id,
                                company_id,
                                time_created,
                                privacy_level,
                            }) =>
                            fn(
                                id,
                                type_name,
                                scenario_type,
                                name,
                                description,
                                creator_id,
                                company_id,
                                time_created,
                                privacy_level
                            )
                        )
                    );
                    await Promise.all(
                        scenario_resource_promise.map(({
                                fn,
                                scenario_id,
                                resource_id
                            }) =>
                            fn(scenario_id, resource_id)
                        )
                    );
                    scenario_auth_promise.length > 0 &&
                        (await Promise.all(
                            scenario_auth_promise.map(
                                ({
                                    fn,
                                    id,
                                    company_id,
                                    l1_id,
                                    l2_id,
                                    l3_id,
                                    l4_id
                                }) =>
                                fn(id, company_id, l1_id, l2_id, l3_id, l4_id)
                            )
                        ));
                    return res.status(201).send({
                        is_success: true,
                        message: ''
                    });
                } catch (err) {
                    return res.status(200).send({
                        is_success: false,
                        message: err.message
                    });
                }
            } else {
                try {
                    await Promise.all(
                        resource_promise.map(
                            ({
                                fn,
                                id,
                                type_name,
                                name,
                                type_id,
                                description
                            }) =>
                            fn(id, type_name, name, type_id, description)
                        )
                    );
                    return res.status(201).send({
                        is_success: true,
                        message: ''
                    });
                } catch (err) {
                    return res.status(200).send({
                        is_success: false,
                        message: err.message
                    });
                }
            }
        });
    });

    app.delete('/api/files', AUTHENTICATE, async (req, res) => {
        const {
            id,
            company_id,
            type_id
        } = req.body;

        if (!id) {
            return res
                .status(200)
                .send({
                    is_success: false,
                    message: 'Please specify the id of the file you want to delete'
                });
        }

        if (!type_id) {
            return res
                .status(200)
                .send({
                    is_success: false,
                    message: 'Please specify the type id of the file you want to delete'
                });
        }

        const file_type =
            type_id === '651dfce3-7412-4982-b4de-0fcf27036609' ?
            'scenario' :
            'resource';
        const folder = `./files/${type_id}/${id}`;

        if (file_type === 'scenario') {
            try {
                await query.delete_scenario_resource('scenario_id', id);
                await query.delete_scenario_auth(id, company_id);
                await query.delete_scenario(id);
            } catch (err) {
                return res.status(200).send({
                    is_success: false,
                    message: err.message
                });
            }
        } else {
            try {
                await query.delete_scenario_resource('resource_id', id);
                await query.delete_resource(id);
            } catch (err) {
                return res.status(200).send({
                    is_success: false,
                    message: err.message
                });
            }
        }

        // Check if the folder you are trying to delete exists
        if (!fs.existsSync(folder)) {
            return res.status(200).send({
                is_success: true,
                message: 'Content has been removed from the database'
            });
        } else {
            try {
                const file = fs.readdirSync(folder, 'utf-8');
                fs.unlinkSync(`${folder}/${file[0]}`);
                fs.rmdirSync(folder);
                return res.status(200).send({
                    is_success: true,
                    message: `${id} has been successfully deleted`
                });
            } catch (err) {
                return res.status(200).send({
                    is_success: false,
                    message: err.message
                });
            }
        }
    });

    app.get('/api/files/download', AUTHENTICATE, async (req, res) => {
        const {
            type_id,
            id
        } = req.query;

        if (!type_id) {
            return res
                .status(200)
                .send({
                    is_success: false,
                    message: 'Please specify the type id of the file you want to download'
                });
        }

        if (!id) {
            return res
                .status(200)
                .send({
                    is_success: false,
                    message: 'Please specify the id of the file you want to download'
                });
        }

        const folder = `./files/${type_id}/${id}`;

        try {
            const file = fs.readdirSync(folder, 'utf-8');

            if (file.length === 0) {
                return res
                    .status(200)
                    .send({
                        is_success: false,
                        message: 'No file(s) to download inside this folder'
                    });
            }

            const path = `${folder}/${file.filter(file => file.includes('.zip'))[0]}`;

            return res.status(200).download({
                is_success: true,
                path: path,
                message: ''
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: 'No physical file on server to download'
            });
        }
    });

    app.get("/api/files_download", AUTHENTICATE, async (req, res) => {
        try {
            const download_request_info = JSON.parse(req.query.download_request_info);
            let data = null;
            let thumbnail = null;
            download_request_info.forEach(async (element) => {
                switch (element.type) {
                    case "user":
                        const user_data = await query.get_user_download_by_user_id(element.id);
                        thumbnail = await storage.downloadFile(user_data.rows[0].url);
                        break;
                    case "space":
                        const space_data = await query.get_space_download_by_space_id(element.id);
                        thumbnail = await storage.downloadFile(space_data.rows[0].url);
                        break;
                    case "resource":
                        const resource_data = await query.get_resource_data(element.id);
                        if (resource_data.rows[0].type == 'model' || resource_data.rows[0].type == 'animation'){
                          data = await storage.downloadFile(resource_data.rows[0].url);
                          thumbnail = await storage.downloadFile(resource_data.rows[0].thumbnail_url);
                        }
                        else{
                          data = await storage.downloadFile(resource_data.rows[0].url);
                        }
                        break;
                }
                return res.status(200).send({
                    is_success: true,
                    data: data,
                    thumbnail: thumbnail,
                    message: err.message,
                });
            });
        } catch (err) {
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

};