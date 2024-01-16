const { AUTHENTICATE } = require("../services/authentication");
const query = require("../query");
const storage = require("../utils/storage");
const content = require("../utils/content_helper");
const form = require("../utils/formData");
const logger = require("../utils/logger")("profile.js");
const apiFilter = require("../utils/api_filter");

const MAX_FILE_SIZE = 10 * 1024 * 1024; //1M

module.exports = (app) => {
    app.put("/api/profile_image", AUTHENTICATE, async (req, res) => {
        try {
            const { id, company_id, profile_url } = req.user;

            //폼데이터 파싱
            const { files } = await form.parseFormData(req, false, MAX_FILE_SIZE);
            let newUrl = null;

            //기존 프로필 사진 삭제
            if(profile_url) {
                //파일삭제
                await storage.deleteFile(profile_url);
            }

            if(files.thumbnail_file) {
                //새로운 프로필 사진 업로드
                const uploadedThumbnailInfo = await content.uploadFile(files.thumbnail_file, {type: 'image', uuid: id, originalName: null, isThumbnail: true, isBlob: true, company_id});
            
                //db 기록
                await query.update_user_profile_image(id, uploadedThumbnailInfo.path);
                newUrl = await storage.convertResourceAddress(uploadedThumbnailInfo.path);
            } else {
                //db에서 삭제          
                await query.update_user_profile_image(id, null);  
            }
        
            logger.info(`Profile image updated: ${id}`);
            return res.status(200).send({
                is_success: true,
                url: newUrl,
            });
        } catch (err) {
            logger.error(`Error while updating profile image: ${err.message}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/profile", AUTHENTICATE, async (req, res) => {
        try {
            const { id, company_id } = req.user;
            let {
                first_name,
                last_name,
                title,
                department,
                telephone,
                transcript_lang,
            } = req.body;
            let new_profile_url;

            first_name = apiFilter.validateFilter(first_name);
            last_name = apiFilter.validateFilter(last_name);
            title = apiFilter.validateFilter(title);
            department = apiFilter.validateFilter(department);
            telephone = apiFilter.validateFilter(telephone);
            transcript_lang = apiFilter.validateDefaultValueFilter(transcript_lang, 'en-US');

            await query.update_user_info(
                id,
                first_name,
                last_name,
                title,
                telephone,
                transcript_lang,
                department
            );

            logger.info(`Profile updated: ${id}`);

            return res.status(200).send({
                is_success: true,
                message: null,
            });
        } catch (err) {
            logger.error(`Error while updating profile: ${err.message}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/profile", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            await query.delete_user_account(id);

            logger.info(`Account deleted: ${id}`);
            return res.status(200).send({
                is_success: true,
                message: "Account has been successfully deleted",
                description: "",
            });
        } catch (err) {
            logger.error(`Error while deleting profile: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });
};
