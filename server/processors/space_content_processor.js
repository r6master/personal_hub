const query = require("../query");
const commonTypes = require("../common_types");
const storage = require("../utils/storage");
const getExtension = require("../utils/get_extension");
const logger = require("../utils/logger")("space_content_processor.js");

const spaceContentOpen = async (space_id, user_id, data, isLastContent) => {
    const { content_id, option, target_window } = data;

    try {
        const resource = await query.get_resource_data_by_id(content_id);
        let space_content = null;
        if (resource.rows.length === 0) {
            space_content = await query.add_space_bundle_content(
                space_id,
                user_id,
                content_id,
                option
            );
        } else {
            space_content = await query.add_space_content(
                space_id,
                user_id,
                content_id,
                option
            );
        }

        // FIXME: 완전히 삭제되지 않은 resource에 대한 임시 처리
        if(space_content.rows.length === 0)return console.log('This content does not exist')

        const space_content_markups = await query.get_space_content_markups(
            space_content.rows[0].id
        );

        let content = {
            space_content_id: space_content.rows[0].id,
            info: {
                id: space_content.rows[0].id,
                content_id: space_content.rows[0].resource_id,
                type: space_content.rows[0].type,
                title: space_content.rows[0].title,
                description: space_content.rows[0].description,
                url: await storage.convertResourceAddress(
                    space_content.rows[0].url
                ),
                thumbnail_url: await storage.convertResourceAddress(
                    space_content.rows[0].thumbnail_url
                ),
            },
            open_by: {
                id: space_content.rows[0].user_id,
                first_name: space_content.rows[0].first_name,
                last_name: space_content.rows[0].last_name,
                email: space_content.rows[0].email,
                profile_url: await storage.convertResourceAddress(
                    space_content.rows[0].profile_url
                ),
            },
            markups: space_content_markups.rows,
            control: {
                zoom: undefined,
                pan: {
                    x: 0,
                    y: 0,
                },
                sync_ratio: null, //{top:0, left:0, width:1, height:1},
                is_play: false,
                timeline: 0,
            },
        };

        if (space_content.rows[0].type === "bundle") {
            const bundle = await query.get_bundle_content(
                space_content.rows[0].resource_id
            );
            let resources = [];
            const resource_list = await query.get_sub_resource_list(
                space_content.rows[0].resource_id
            );

            for (let data of resource_list.rows) {
                resources.push({
                    id: data.id,
                    name: data.name,
                    type: data.type,
                    description: data.description,
                    info: {
                        size: data.size,
                    },
                });
            }

            content.info.title = bundle.rows[0].title;
            content.info.description = bundle.rows[0].description;
            content.sub_contents = resources;
        } else if (space_content.rows[0].type === "video") {
            let chapters = [];
            const chapter = await query.get_video_chapter_list(
                space_content.rows[0].resource_id
            );
            for (let i = 0; i < chapter.rows.length; i++) {
                const keywords = await query.get_video_chapter_keywords(
                    chapter.rows[i].id
                );
                if (chapter.rows[i].thumbnail_url !== null) {
                    chapter.rows[i].thumbnail_url =
                        await storage.convertResourceAddress(
                            chapter.rows[i].thumbnail_url
                        );
                }
                chapters.push({
                    id: chapter.rows[i].id,
                    timestamp: chapter.rows[i].time,
                    title: chapter.rows[i].title,
                    description: chapter.rows[i].description,
                    info: {
                        keywords: keywords.rows.map((row) => row.keyword),
                        thumbnail_url: chapter.rows[i].thumbnail_url,
                    },
                });
                content.sub_contents = chapters;
            }
        }

        const result = content;

        await query.upsert_content_history(
            space_content.rows[0].id,
            new Date().toUTCString(),
            null
        );

        // open_contents신호의 마지막 이라면 해당 content로 window info를 업데이트 해준다
        if (isLastContent) {
            const space_option = await query.get_space_option_by_type(
                space_id,
                "window_info"
            );

            let windows =
                space_option.rows.length > 0
                    ? space_option.rows[0]?.data.windows
                    : {};
            windows[target_window] = {
                space_content_id: space_content.rows[0].id,
                ratio: windows[target_window]
                    ? windows[target_window].ratio
                    : 1,
            };

            let windowInfoOption = {
                active_window: target_window ? target_window : 0,
                windows: windows,
            };

            await query.upsert_space_option(
                space_id,
                "window_info",
                windowInfoOption
            );
        }

        return result;
    } catch (e) {
        logger.error(e.message);
    }
};
const spaceCamArOnOff = async (data) => {
    try {
        const {space_content_id, is_ar_on} = data;
        const result = await query.toggle_ar_on(space_content_id, is_ar_on);
        return {
            space_content_id,
            is_ar_on
        };
    } catch (e) {
        console.log(e.message);
    }
};

const spaceCamArShowHide = async (data) => {
    try {
        const {space_content_id, is_ar_on} = data;
        const result = await query.toggle_ar_show(data.space_content_id, data.is_ar_show);
        return {
            space_content_id,
            is_ar_on
        };
    } catch (e) {
        console.log(e.message);
    }
};

const spaceCamOpen = async (space_id, user_id, data) => {
    const { option } = data;

    try {
        const content = await query.add_space_ar_camera(
            space_id,
            user_id,
            "camera",
            option ? option : '{}' // option이 없으면 '{}'로 넣어줌
        );

        await query.upsert_content_history(
            content.rows[0].id,
            new Date().toUTCString(),
            null
        );

        let result = {
            space_content_id: content.rows[0].id,
            info: {
                id: content.rows[0].id,
                type: content.rows[0].type,
                title: content.rows[0].title,
                description: content.rows[0].description,
                url: content.rows[0].url,
                thumbnail_url: content.rows[0].thumbnail_url,
            },
            open_by: {
                id: content.rows[0].user_id,
                first_name: content.rows[0].first_name,
                last_name: content.rows[0].last_name,
                email: content.rows[0].email,
                profile_url: await storage.convertResourceAddress(
                    content.rows[0].profile_url
                ),
            },
            option: content.rows[0].option,
        };

        return result;
    } catch (e) {
        logger.error(e.message);
    }
};

const spaceScreenShare = async (space_id, user_id, data) => {
    const { option } = data;

    try {
        const content = await query.add_space_ar_camera(
            space_id,
            user_id,
            "screen_share",
            option ? option : '{}' // option이 없으면 '{}'로 넣어줌
        );

        await query.upsert_content_history(
            content.rows[0].id,
            new Date().toUTCString(),
            null
        );

        let result = {
            space_content_id: content.rows[0].id,
            info: {
                id: content.rows[0].id,
                type: content.rows[0].type,
                title: content.rows[0].title,
                description: content.rows[0].description,
                url: content.rows[0].url,
                thumbnail_url: content.rows[0].thumbnail_url,
            },
            open_by: {
                id: content.rows[0].user_id,
                first_name: content.rows[0].first_name,
                last_name: content.rows[0].last_name,
                email: content.rows[0].email,
                profile_url: await storage.convertResourceAddress(
                    content.rows[0].profile_url
                ),
            },
            option: content.rows[0].option,
        };

        return result;
    } catch (e) {
        logger.error(e.message);
    }
};

const spaceContentActivate = async (space_id, data) => {
    const { space_content_id, target_window } = data;
    try {
        await query.get_space_content_controls(space_content_id);
        await query.get_space_content_markups(space_content_id);
        await query.get_space_content_by_id(space_content_id);

        const result = {
            space_content_id,
        };
        await query.update_last_use_content(space_content_id);

        const space_option = await query.get_space_option_by_type(
            space_id,
            "window_info"
        );

        let windows =
            space_option.rows.length > 0
                ? space_option.rows[0]?.data.windows
                : {};
        windows[target_window] = {
            space_content_id: space_content_id,
            ratio: windows[target_window] ? windows[target_window].ratio : 1,
        };

        let windowInfoOption = {
            active_window: target_window ? target_window : 0,
            windows: windows,
        };

        await query.upsert_space_option(
            space_id,
            "window_info",
            windowInfoOption
        );

        return result;
    } catch (e) {
        logger.error(e.message);
    }
};

const spaceContentAddMarkup = async (data) => {
    if (data) {
        await query.upsert_content_markup(
            data.id,
            data.space_content_id,
            data.type,
            data.attribute,
            data.data
        );
    }
};

const spaceContentRemove = async (data) => {
    await query.remove_content_markup(data.id);
};

const spaceContentRemoveAllMarkup = async (data) => {
    await query.delete_content_markups(data.space_content_id);
};

const spaceContentAddControl = async (data) => {
    await query.insert_content_cotrol(
        data.space_content_id,
        data.type,
        data.data
    );
};

const spaceContentClose = async (space_id, user_id, data) => {
    try {
        const content = await query.upsert_content_history(
            data.space_content_id,
            null,
            new Date().toUTCString()
        );

        await query.update_last_use_content(content.rows[0].id);

        // const remainingWindowIndex = data.target_window === 1 ? 0 : 1

        if (data.target_window === 0 || data.target_window === 1) {
            const space_option = await query.get_space_option_by_type(
                space_id,
                "window_info"
            );
            const targetWindow = data.target_window;
            let windowInfoOption = {
                ...space_option.rows[0].data,
                active_window: targetWindow,
                windows: {
                    ...space_option.rows[0]?.data.windows,
                    [targetWindow]: {
                        ...space_option.rows[0]?.data.windows[targetWindow],
                        space_content_id: null,
                    },
                },
            };

            await query.upsert_space_option(
                space_id,
                "window_info",
                windowInfoOption
            );
        }

        const result = { space_content_id: content.rows[0].id };
        return result;
    } catch (e) {
        logger.error(e.message);
    }
};

const spaceNoteAdd = async (data) => {
    try {
        //note_id: same as space id
        //company_id: space's company_id
        //privacy_level: space's privacy_level

        // store summary
        await query.add_note_summary(
            data.note_id,
            data.creator_id,
            data.company_id,
            data.privacy_level
        );

        // store items
        const item = await query.add_note_item(
            data.note_id,
            data.space_content_id,
            data.resource_id,
            null,
            data.creator_id,
            data.title,
            data.description
        );

        //make all read to unread status
        await query.unread_note_all_user(data.note_id);

        let addedNote = await query.get_note_item_by_id(
            item.rows[0].id
        );

        const result = {
            description: addedNote.rows[0].description,
            id: addedNote.rows[0].id,
            time_created: addedNote.rows[0].time_created,
            title: addedNote.rows[0].title,
            url: await storage.convertResourceAddress(addedNote.rows[0].url),
            type: addedNote.rows[0].type,
            create_by: {
                id: addedNote.rows[0].creator_id,
                first_name: addedNote.rows[0].first_name,
                last_name: addedNote.rows[0].last_name,
                email: addedNote.rows[0].email,
                profile_url: await storage.convertResourceAddress(
                    addedNote.rows[0].profile_url
                ),
            },
            thread: {
                data: [],
                count: 0,
                count_unread: 0,
                time_last_thread: null,
            },
            is_read: false,
        };
        return result;
    } catch (error) {
        logger.error(error.message);
        return {
            [commonTypes.NOTE_ADD]: {
                is_success: false,
                result: null,
                message: error.message,
            },
        };
    }
};

const spaceNoteAddV2 = async (data,user_id) => {
    try {
        let addedNote = await query.get_note_item_by_id(data.note_item_id, user_id);

        const result = {
            description: addedNote.rows[0].description,
            id: addedNote.rows[0].id,
            time_created: addedNote.rows[0].time_created,
            title: addedNote.rows[0].title,
            url: await storage.convertResourceAddress(addedNote.rows[0].url),
            thumbnail_url: await storage.convertResourceAddress(addedNote.rows[0].thumbnail_url),
            audio_url: await storage.convertResourceAddress(addedNote.rows[0].audio_url),
            type: addedNote.rows[0].type,
            create_by: {
                id: addedNote.rows[0].creator_id,
                first_name: addedNote.rows[0].first_name,
                last_name: addedNote.rows[0].last_name,
                email: addedNote.rows[0].email,
                profile_url: await storage.convertResourceAddress(
                    addedNote.rows[0].profile_url
                ),
            },
            thread: {
                data: [],
                count: 0,
                count_unread: 0,
                time_last_thread: null,
            },
            is_read: false,
        };
        return result;
    } catch (error) {
        logger.error(error.message);
        return {
            [commonTypes.NOTE_ADD_V2]: {
                is_success: false,
                result: null,
                message: error.message,
            },
        };
    }
};

const spaceNoteEdit = async (data, user_id) => {
    try {
        // 노트 기본정보 가져오기
        let addedNote = await query.get_note_item_by_id(data.note_item_id, user_id);

        //쓰레드 정보 가져오기
        const threadResult = await query.get_note_thread(data.note_item_id, user_id);

        const result = {
            description: addedNote.rows[0].description,
            id: addedNote.rows[0].id,
            time_created: addedNote.rows[0].time_created,
            title: addedNote.rows[0].title,
            url: await storage.convertResourceAddress(addedNote.rows[0].url),
            thumbnail_url: await storage.convertResourceAddress(addedNote.rows[0].thumbnail_url),
            audio_url: await storage.convertResourceAddress(addedNote.rows[0].audio_url),
            type: addedNote.rows[0].type,
            create_by: {
                id: addedNote.rows[0].creator_id,
                first_name: addedNote.rows[0].first_name,
                last_name: addedNote.rows[0].last_name,
                email: addedNote.rows[0].email,
                profile_url: await storage.convertResourceAddress(
                    addedNote.rows[0].profile_url
                ),
            },
            thread: {
                data: threadResult.rows,
                count: threadResult.rowCount,
                count_unread: threadResult.rows.filter((row) => row.is_read === false).length,
                time_last_thread: null,
            },
            is_read: false,
        };
        return result;
    } catch (error) {
        logger.error(error.message);
        return {
            [commonTypes.NOTE_EDIT]: {
                is_success: false,
                result: null,
                message: error.message,
            },
        };
    }
};

const spaceNoteDelete = async (data) => {
    try {
        const note = await query.delete_note_edit(data.id);
        const result = {
            ...note.rows[0],
        };
        return result;
    } catch (error) {
        logger.error(error.message);
        return {
            [commonTypes.NOTE_ADD]: {
                is_success: false,
                result: null,
                message: error.message,
            },
        };
    }
};

const spaceNoteThreadAdd = async (data) => {
    try {
        //data = {note_item_id, creator_id, reply}

        // store thread
        const addedThread = await query.add_note_thread(
            data.note_item_id,
            data.creator_id,
            data.reply
        );

        await query.insert_note_thread_read(
            `'${addedThread.rows[0].id}'`,
            data.creator_id
        );

        const result = {
            id: addedThread.rows[0].id,
            note_item_id: addedThread.rows[0].item_id,
            time_created: addedThread.rows[0].time_created,
            reply: addedThread.rows[0].reply,
            time_last_thread: addedThread.rows[0].time_created,
            is_read: false,
            create_by: {
                id: addedThread.rows[0].creator_id,
                first_name: addedThread.rows[0].first_name,
                last_name: addedThread.rows[0].last_name,
                email: addedThread.rows[0].email,
                profile_url: await storage.convertResourceAddress(
                    addedThread.rows[0].profile_url
                ),
            },
        };
        return result;
    } catch (error) {
        logger.error(error.message);
        return {
            [commonTypes.NOTE_THREAD_ADD]: {
                is_success: false,
                result: null,
                message: error.message,
            },
        };
    }
};

module.exports = {
    spaceContentOpen,
    spaceCamOpen,
    spaceContentActivate,
    spaceContentAddMarkup,
    spaceContentAddControl,
    spaceContentRemove,
    spaceContentRemoveAllMarkup,
    spaceContentClose,
    spaceScreenShare,
    spaceNoteAdd,
    spaceNoteAddV2,
    spaceNoteThreadAdd,
    spaceNoteEdit,
    spaceNoteDelete,
    spaceCamArOnOff,
    spaceCamArShowHide
};
