const query = require("../query");
const apiFilter = require("../utils/api_filter");
const { AUTHENTICATE } = require("../services/authentication");
const logger = require("../utils/logger")("note.js");
const audio = require('../utils/audio_process');
const content = require("../utils/content_helper");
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
        const company_id = req.user.company_id;
        const creator_id = req.user.id;
        let noteItem 

        const form = formidable({
            multiples: true,
            maxFileSize: MAX_FILE_SIZE,
        });
        // 폼 데이터 파싱
        form.parse(req, async (err, fields, files) => {
            try {
                let isFail = false;
                let message;
                let contentID;
                let audioContentID;
                let noteItemID;
                
                //기본조건 검사
                if (err) {
                    message = 'error inside form.parse';
                    isFail = true;
                }
                if (!files.file) {
                    message = 'File missing';
                    isFail = true;
                }
                if (!fields) {
                    message = 'Data fields missing';
                    isFail = true;
                }

                let { note_id, privacy_level, groups, space_content_id, title, capture_title, description, size, audio_size } = fields;
                title = apiFilter.validateFilter(title, false);
                description = apiFilter.validateFilter(description, false);
                privacy_level = apiFilter.validateFilter(privacy_level, false);
                size = apiFilter.validateFilter(size, false);
                audio_size = apiFilter.validateFilter(audio_size, false);
                groups = apiFilter.validateFilter(groups, false);

                //노트 첨부 이미지 핸들링
                const uploadResult = await content.uploadFileWithMeta(files.file, files.thumbnail_file,{company_id, creator_id, type: 'note', title: capture_title ? capture_title : title, description, size, privacy_level, groups});
                contentID = uploadResult.contentID;

                //노트 첨부 음성 핸들링
                if(files.audio_file) {
                    const uploadResult = await content.uploadFileWithMeta(files.audio_file, null, {company_id, creator_id, type: 'audio', title, description, size: audio_size, privacy_level, groups});
                    audioContentID = uploadResult.contentID;
                }

                if(contentID) {
                    //노트 헤더 정보 저장
                    await query.add_note_summary(
                        note_id,
                        creator_id,
                        company_id,
                        privacy_level
                    );

                    //노트 아이템 저장
                     item = await query.add_note_item(
                        note_id,
                        space_content_id,
                        contentID,
                        audioContentID,
                        creator_id,
                        title,
                        description
                    );

                    noteItemID = item.rows[0].id;

                    //읽지 않음 표시
                    await query.unread_note_all_user(note_id);
                } else {
                    message = 'error occured during update';
                    isFail = true;
                }

                //최종 에러 검사
                if (isFail) {
                    throw new Error(message);
                }


                logger.info(`note created successful`);
                return res.status(201).send({
                    is_success: true,
                    data: {
                        note_item_id: noteItemID
                    },
                    message: "note created",
                });
            } catch (error) {
                logger.error(error);
                return res.status(200).send({
                    is_success: false,
                    message: error.message,
                });
            }
        })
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
        form.parse(req, async (err, fields, files) => {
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
