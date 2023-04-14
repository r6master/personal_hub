const query = require("../query");
const apiFilter = require("../utils/api_filter");
const { AUTHENTICATE } = require("../services/authentication");
const logger = require("../utils/logger")("note.js");
const config = require("../../config/keys");

module.exports = (app) => {
    app.get("/api/note", AUTHENTICATE, async (req, res) => {
        const user_id = req.user.id;
        let { note_id } = req.query;

        try {
            let summary = await query.get_note_summary_by_id(note_id);
            let items = await query.get_note_items_by_id(note_id, user_id);

            //get guide list
            logger.info("note data requested");

            return res.status(200).send({
                is_success: true,
                result: {
                    summary: summary.rows[0] ? summary.rows[0] : null,
                    items: items.rows,
                },
                message: "",
            });
        } catch (err) {
            logger.error(`Error while fetching note data: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/note", AUTHENTICATE, async (req, res) => {
        try {
            //note_id: same as space id
            //company_id: space's company_id
            //privacy_level: space's privacy_level
            const {
                note_id,
                company_id,
                privacy_level,
                original_resource_id,
                resource_id,
                description
            } = req.body;
            const creator_id = req.user.id;

            // store summary
            await query.add_note_summary(note_id, creator_id, company_id, privacy_level);
            
            // store items
            await query.add_note_item(note_id, original_resource_id, resource_id, creator_id, description);
            
            logger.info(`note created: ${note_id}`);
            return res.status(201).send({
                is_success: true,
                message: 'note created',
            });
        } catch (err) {
            logger.error(`Error while creating note: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/note", AUTHENTICATE, async (req, res) => {
        try {
            const {
                note_id,
            } = req.body;
            
            // store summary
            await query.delete_note(note_id);
      
            logger.info(`note deleted: ${note_id}`);
            return res.status(201).send({
                is_success: true,
                message: 'note deleted',
            });
        } catch (err) {
            logger.error(`Error while deleting note: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });
};
