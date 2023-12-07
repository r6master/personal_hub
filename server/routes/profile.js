const { AUTHENTICATE } = require("../services/authentication");
const query = require("../query");
const storage = require("../utils/storage");
const logger = require("../utils/logger")("profile.js");
const apiFilter = require("../utils/api_filter");

module.exports = (app) => {
    app.put("/api/profile", AUTHENTICATE, async (req, res) => {
        try {
            let new_profile_url;
            let {
                blob,
                profile_url,
                id,
                is_avatar_changed,
                first_name,
                last_name,
                title,
                telephone,
                transcript_lang,
            } = req.body;

            first_name = apiFilter.validateFilter(first_name);
            last_name = apiFilter.validateFilter(last_name);

            const userInfo = await query.get_user_info(id);

            // create new file if profile picture is updated
            if (is_avatar_changed && blob) {
                const extractedThumbnailFile = storage.extractPathData(
                    "image",
                    blob,
                    id,
                    null,
                    true,
                    false
                );
                await storage.uploadFile(extractedThumbnailFile);
                new_profile_url = `image/${id}/${extractedThumbnailFile.fileName}`;
            }

            // set profile_url to null if profile picture is deleted
            if (is_avatar_changed && !blob) {
                new_profile_url = null;

                // delete file
                await storage.deleteFile(profile_url);
            }

            // do nothing if no change
            if (!is_avatar_changed && !blob) {
                new_profile_url = userInfo.rows[0].profile_url;
            }
            await query.update_user_info(
                id,
                first_name,
                last_name,
                title,
                telephone,
                new_profile_url,
                transcript_lang
            );
            logger.info(`Profile updated: ${id}`);
            return res.status(201).send({
                is_success: true,
                message: "Profile has been updated",
                url: await storage.convertResourceAddress(new_profile_url),
            });
        } catch (err) {
            logger.error(`Error while updating profile: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/profile", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;

            logger.info(`Account deleted: ${id}`);
            await query.delete_user_account(id);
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
