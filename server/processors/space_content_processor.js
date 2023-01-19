const query = require('../query');
const commonTypes = require('../common_types');
const storage = require('../utils/storage');
const getExtension = require('../utils/get_extension');

const spaceContentOpen = async (space_id, user_id, data) => {
    const {
        resource_id,
        option
    } = data;

    try {
        const resource = await query.get_resource_data_by_id(resource_id);
        let space_content = null;
        if (resource.rows.length === 0) {
            space_content = await query.add_space_bundle_content(
                space_id,
                user_id,
                resource_id,
                option
            );
        } else {
            space_content = await query.add_space_content(
                space_id,
                user_id,
                resource_id,
                option
            );
        }

        const space_content_markups = await query.get_space_content_markups(
            space_content.rows[0].id
        );

        await Promise.all(
            space_content.rows.map(async (element) => {
                if (element.url) {
                    element.extension = getExtension(element.url);
                    element.url = await storage.convertResourceAddress(element.url);
                }

                switch (element.type) {
                    case 'bundle':
                        let resources = [];
                        const resource_list = await query.get_sub_resource_list(
                            resource_id
                        );
                        await Promise.all(
                            resource_list.rows.map(async (element) => {
                                resources.push({
                                    id: element.id,
                                    name: element.name,
                                    type: element.type,
                                    description: element.description,
                                    info: {
                                        size: element.size,
                                    },
                                });
                            })
                        );

                        element.data = {
                            'sub-resources': resources,
                        };
                        break;

                    case 'video':
                        let chapters = [];
                        const chapter = await query.get_video_chapter_list(
                            element.resource_id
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
                        }

                        element.data = {
                            chapters: chapters,
                        };
                        break;
                }

                element.markups = space_content_markups.rows;
            })
        );

        const result = {
            [commonTypes.USER_CONTENT_OPEN]: {
                type: 'open_content',
                content: {
                    ...space_content.rows[0],
                    user_id,
                },
            },
            [commonTypes.CONTENT_OPENED]: {
                is_success: true,
                message: 'Content open success',
            },
        };

        // 4. contents open history 저장
        await query.upsert_content_history(
            space_content.rows[0].id,
            new Date().toUTCString(),
            null
        );

        return result;
    } catch (e) {
        return {
            [commonTypes.CONTENT_OPENED]: {
                is_success: false,
                messsage: e.message,
            },
        };
    }
};

const spaceCamOpen = async (space_id, user_id, module_name, data) => {
    const {
        option
    } = data;

    try {
        // 1. DB 데이터 저장
        const content = await query.add_space_ar_camera(
            space_id,
            user_id,
            'camera',
            option
        );

        const result = {
            [commonTypes.USER_CAM_OPEN]: {
                type: 'open_content',
                content: {
                    ...content.rows[0],
                    module_name,
                },
            },
            [commonTypes.CAM_OPENED]: {
                is_success: true,
                message: `Cam open success`,
            },
        };

        // 4. ar camera open history 저장
        await query.upsert_content_history(
            content.rows[0].id,
            new Date().toUTCString(),
            null
        );

        return result;
    } catch (e) {
        return {
            [commonTypes.CAM_OPENED]: {
                is_success: false,
                messsage: e.message,
            },
        };
    }
};

const spaceScreenShare = async (space_id, user_id, module_name, data) => {
    const {
        option
    } = data;

    try {
        // 1. DB 데이터 저장
        const content = await query.add_space_ar_camera(
            space_id,
            user_id,
            'screen_share',
            option
        );

        const result = {
            [commonTypes.USER_SCREEN_SHARE]: {
                type: 'open_content',
                content: {
                    ...content.rows[0],
                    module_name,
                },
            },
            [commonTypes.SCREEN_SHARED]: {
                is_success: true,
                message: `Cam open success`,
            },
        };

        // 4. ar camera open history 저장
        await query.upsert_content_history(
            content.rows[0].id,
            new Date().toUTCString(),
            null
        );

        return result;
    } catch (e) {
        return {
            [commonTypes.SCREEN_SHARED]: {
                is_success: false,
                messsage: e.message,
            },
        };
    }
};

const spaceContentActivate = async (data) => {
    const {
        id
    } = data;
    try {
        const space_contents_control = await query.get_space_content_controls(id);
        const space_content_markups = await query.get_space_content_markups(id);

        const result = {
            [commonTypes.USER_CONTENT_ACTIVATE]: {
                type: 'content_activate',
                id: id,
                markups: space_content_markups.rows,
                controls: space_contents_control.rows,
            },
            [commonTypes.CONTENT_ACTIVATED]: {
                is_success: true,
                id: id,
                message: 'Activate content',
            },
        };

        // 마지막 사용시간 저장
        await query.update_last_use_content(id);

        return result;
    } catch (e) {
        return {
            [commonTypes.CONTENT_ACTIVATED]: {
                is_success: false,
                message: e.message,
            },
        };
    }
};

const spaceContentAddMarkup = async (data) => {
    await query.upsert_content_markup(
        data.id,
        data.content_id,
        data.mode,
        data.attribute,
        data.data
    );
};

const spaceContentRemove = async (data) => {
    await query.remove_content_markup(data.id);
};

const spaceContentRemoveAllMarkup = async (data) => {
    await query.delete_content_markups(data.content_id);
};

const spaceContentAddControl = async (data) => {
    await query.insert_content_cotrol(data.content_id, data.mode, data.data);
};

const spaceContentClose = async (user_id, data) => {
    try {
        //1. contents 제거 시간 저장
        const content = await query.upsert_content_history(
            data.content_id,
            null,
            new Date().toUTCString()
        );

        //2. 마지막 사용시간 저장
        await query.update_last_use_content(content.rows[0].id);

        const result = {
            [commonTypes.USER_CONTENT_CLOSE]: {
                type: 'close_content',
                content_id: content.rows[0].id,
                id: user_id
            },
            [commonTypes.CONTENT_CLOSED]: {
                is_success: true,
                message: 'Close content',
            },
        };
        return result;
    } catch (e) {
        return {
            [commonTypes.CONTENT_CLOSED]: {
                is_success: false,
                message: e.message,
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
    spaceScreenShare
};