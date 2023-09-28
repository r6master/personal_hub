const query = require("../query");
const apiFilter = require("../utils/api_filter");
const { AUTHENTICATE } = require("../services/authentication");
const logger = require("../utils/logger")("note.js");
const audio = require('../utils/audio_process');
const path = require('path')
const formidable = require("formidable");
const notification = require("../utils/notification");

const MAX_FILE_SIZE = 1024 * 1024 * 100; //100mb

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
                description,
            } = req.body;
            const creator_id = req.user.id;

            // store summary
            await query.add_note_summary(
                note_id,
                creator_id,
                company_id,
                privacy_level
            );

            // store items
            await query.add_note_item(
                note_id,
                original_resource_id,
                resource_id,
                creator_id,
                description
            );

            logger.info(`note created: ${note_id}`);
            return res.status(201).send({
                is_success: true,
                message: "note created",
            });
        } catch (err) {
            logger.error(`Error while creating note: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/note_v2", AUTHENTICATE, async (req, res) => {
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
                description,
            } = req.body;
            const creator_id = req.user.id;

            // store summary
            await query.add_note_summary(
                note_id,
                creator_id,
                company_id,
                privacy_level
            );

            // store items
            await query.add_note_item(
                note_id,
                original_resource_id,
                resource_id,
                creator_id,
                description
            );

            logger.info(`note created: ${note_id}`);
            return res.status(201).send({
                is_success: true,
                message: "note created",
            });
        } catch (err) {
            logger.error(`Error while creating note: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/note_read", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const { notes } = req.body;

            let noteStr = "";
            for (let key in notes) {
                noteStr += `'${notes[key]}'`;
                if (parseInt(key) !== notes.length - 1) noteStr += ",";
            }
            await query.insert_note_read(noteStr, id);

            logger.info(`note read: ${notes}`);
            return res.status(201).send({
                is_success: true,
                message: "notes read",
            });
        } catch (err) {
            logger.error(`Error while reading note: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.put("/api/note_thread_read", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const { threads } = req.body;

            let noteThreadStr = "";
            for (let key in threads) {
                noteThreadStr += `'${threads[key]}'`;
                if (parseInt(key) !== threads.length - 1) noteThreadStr += ",";
            }
            await query.insert_note_thread_read(noteThreadStr, id);

            logger.info(`note read: ${threads}`);
            return res.status(201).send({
                is_success: true,
                message: "threads created",
            });
        } catch (err) {
            logger.error(`Error while reading note: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/note_mention", AUTHENTICATE, async (req, res) => {
        try {
            const { id } = req.user;
            const { space_id, users, url } = req.body;
            let success_count = 0;
            const space = await query.get_space_by_id(space_id);

            for (let user of users) {
                await notification
                    .sendSpaceNoteMention(id, user, space.rows[0].title, url)
                    .then(() => {
                        success_count++;
                    });
            }

            return res.status(201).send({
                is_success: true,
                message: `sent mention to ${success_count} user`,
            });
        } catch (err) {
            logger.error(`Error while creating mention: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.delete("/api/note", AUTHENTICATE, async (req, res) => {
        try {
            const { note_id } = req.body;

            // store summary
            await query.delete_note(note_id);

            logger.info(`note deleted: ${note_id}`);
            return res.status(201).send({
                is_success: true,
                message: "note deleted",
            });
        } catch (err) {
            logger.error(`Error while deleting note: ${err}`);
            return res.status(200).send({
                is_success: false,
                message: err.message,
            });
        }
    });

    app.post("/api/transcript", AUTHENTICATE, async (req, res) => {
        const userID = req.user.id;
        const language = req.user.transcript_lang;

        const form = formidable({
            multiples: false,
            maxFileSize: MAX_FILE_SIZE,
        });
        form.parse(req, async (err, files) => {
            try {
                if (err) {
                    return res.status(200).send({
                        is_success: false,
                        message: err.message,
                    });
                }

                //코덱변환을 위한 파일 준비
                const oldPath = files.audio_file.filepath;
                const newPath = path.join(__dirname,'../../', `audioMemos/${userID}.mp3`);

                //음성 처리를 위해 mp3로 변환
                const convertResult = await audio.speechToText(oldPath, newPath, language, 'webm');
         
                return res.status(200).send({
                    is_success: true,
                    result: {
                        text: convertResult
                    },
                    message: "",
                });
            } catch (e) {
                return res.status(200).send({
                    is_success: false,
                    message: e.message,
                });
            }
        });
    });
};
