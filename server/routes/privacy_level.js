const query = require("../query");
const { AUTHENTICATE } = require("../services/authentication");

module.exports = (app) => {
    app.get("/api/privacy_level", AUTHENTICATE, async (req, res) => {
        try {
            const data = await query.get_privacy_level();
            return res
                .status(200)
                .send({
                    is_success: true,
                    privacy_level: data.rows,
                    message: "",
                });
        } catch (err) {
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });

    app.get("/api/company_privacy_level", AUTHENTICATE, async (req, res) => {
        try {
            const company_id = req.user.company_id;

            const space_privacy_levels = await query.get_company_space_privacy_level(company_id);
            const content_privacy_levels = await query.get_company_content_privacy_level(company_id);
            return res
                .status(200)
                .send({
                    is_success: true,
                    result : {
                        space_privacy_levels: space_privacy_levels.rows,
                        content_privacy_levels: content_privacy_levels.rows,
                    },
                    message: '',
                });
        } catch (err) {
            return res
                .status(200)
                .send({ is_success: false, message: err.message });
        }
    });
};
