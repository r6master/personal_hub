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
                        if (resource_data.rows[0].type == 'model'){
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

    app.get("/api/files_download_3da", AUTHENTICATE, async (req, res) => {
        try {
            const guide_attach = await query.get_guide_attach(req.query.id);
            if (guide_attach.rowCount > 0) {
                const data = await Promise.all(
                    guide_attach.rows.map(async (element) => {
                        let thumbnail = null
                        let blob = await storage.downloadFile(element.url);

                        if(element.thumbnail_url){
                            thumbnail = await storage.downloadFile(element.thumbnail_url);
                        }
                        
                        return {
                            resource_id: element.resource_id,
                            type:element.type,
                            blob:blob,
                            thumbnail:thumbnail
                        };
                    })
                );
                await query.create_guide_download(req.query.id, req.user.id);
                return res.status(200).send({
                    is_success: true,
                    data: data,
                    message: "3DA download was successful.",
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
};