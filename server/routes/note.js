const query = require("../query");
const apiFilter = require("../utils/api_filter");
const { AUTHENTICATE } = require("../services/authentication");
const logger = require("../utils/logger")("note.js");
const config = require("../../config/keys");
const formidable = require("formidable");
const notification = require("../utils/notification");

const MAX_FILE_SIZE = 1024 * 1024 * 100; //100mb
const LANGUAGE_SET = ['ko-KR', 'en-US'];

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

    app.post("/api/speech_text", AUTHENTICATE, async (req, res) => {
        const form = formidable({
            multiples: false,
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

                if (!files.audio_file) {
                    await query.delete_resource(fields.id);
                    return res.status(200).send({
                        is_success: false,
                        message: "file is required",
                    });
                }

                let speechLanguage;
                if (fields.language && LANGUAGE_SET.indexOf(fields.language)) {
                    //매칭되는 언어로 셋팅
                    speechLanguage = fields.language;
                } else {
                    // 기본 언어로 셋팅
                    speechLanguage = LANGUAGE_SET[0];
                }


                // const extractedAudioFile = storage.extractPathData(
                //     'audio',
                //     {
                //       mimetype: 'video/mp4',
                //       filepath: to_audio_file,
                //     },
                //     null,
                //     null,
                //     false,
                //     true
                // );
                // await storage.uploadFile(extractedAudioFile);

                // let audio_gsutil_url = await storage.convertResourceAddress(
                //   `${extractedAudioFile.folder}/${extractedAudioFile.uuid}/${extractedAudioFile.fileName}`,
                //   true
                // );

                const convertResult = await storage_gcp
                .asyncRecognizeGCSWords(
                  files.file,
                  'MP3',
                  44100,
                  speechLanguage,
                  []
                )

                await storage_gcp.deleteFile(
                    `${extractedAudioFile.folder}/${extractedAudioFile.uuid}/${extractedAudioFile.fileName}`
                );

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
};
