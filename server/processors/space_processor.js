const query = require('../query');
const commonTypes = require('../common_types');
const storage = require('../utils/storage');
const getExtension = require('../utils/get_extension');
const notification = require("../utils/notification");
const {
    encodeAES
} = require("../utils/crypto_rsa.js");
const {
    v4: uuidv4
} = require("uuid");

const spaceJoin = async (space_id, data) => {
    const {
        user_id
    } = data;

    console.log('socket space join');

    const module_id = await query.get_space_user_module_id(user_id);

    try {
        await query.insert_user_space(
            space_id,
            user_id,
            true,
            false,
            false,
            module_id.rows[0].id
        );

        // 1. address에 해당하는 최신 접속정보 호출
        const space = await query.get_space_by_space_id(space_id);
        const users = await query.get_space_users(space_id);

        // 1-1. convert user's profile_image url to real address || randomColor
        await Promise.all(
            users.rows.map(async (element) => {
                if (element.profile_url !== null) {
                    element.profile_url = await storage.convertResourceAddress(
                        element.profile_url
                    );
                }
            })
        );

        const contents = await query.get_space_contents(space_id);
        const contents_markup = await query.get_space_contents_markup(space_id);
        const contents_control = await query.get_space_contents_control(space_id);

        await Promise.all(
            contents.rows.map(async (element) => {
                switch (element.type) {
                    case 'bundle':
                        const content = await query.get_bundle_content(element.resource_id);
                        element.title = content.rows[0].title;
                        element.description = content.rows[0].description;
                        let resources = [];
                        const resource_list = await query.get_sub_resource_list(
                            element.resource_id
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

                const markups = contents_markup.rows.filter(
                    (item) => item.content_id === element.id
                );

                const controls = contents_control.rows.filter(
                    (item) => item.content_id === element.id
                );

                if (element.url !== null) {
                    element.extension = getExtension(element.url);
                    element.url = await storage.convertResourceAddress(element.url);
                }

                if (element.thumbnail_url !== null) {
                    element.thumbnail_url = await storage.convertResourceAddress(
                        element.thumbnail_url
                    );
                }

                element.markups = markups;
                element.controls = controls;
            })
        );

        const current_user = users.rows.find(
            (element) => element.user_id === user_id
        );

        if (current_user === null || space.rows.length < 0)
            return {
                [commonTypes.SPACE_JOINED]: {
                    type: 'join_sync_data',
                    is_success: false,
                    space_id: space_id,
                },
            };

        let result = {
            // 접속요청자 데이터 동기화(접속요청자 정보만 제외한 데이터)
            [commonTypes.SPACE_JOINED]: {
                type: 'join_sync_data',
                is_success: true,
                space_id: space_id,
                messsage: '',
                space: {
                    ...space.rows[0],
                    users: users.rows.filter((element) => element.user_id !== user_id),
                    contents: contents.rows,
                },
            },
            // space 접속한 유저 데이터 동기화(접속자 정보만)
            [commonTypes.USER_SPACE_JOIN]: {
                type: 'join',
                user: current_user,
            },
        };

        if (contents.rows && contents.rows.length > 0) {
            const last_use_content = contents.rows.reduce(function (prev, current) {
                return prev.last_time_use > current.last_time_use ? prev : current;
            });

            const idx = contents.rows.findIndex(
                (element) => element.id == last_use_content.id
            );

            result[commonTypes.USER_CONTENT_ACTIVATE] = {
                type: 'content_activate',
                id: contents.rows[idx].id,
                controls: contents.rows[idx].controls,
                markups: contents.rows[idx].markups,
            };
        }
        return result;
    } catch (e) {
        return {
            [commonTypes.SPACE_JOINED]: {
                type: 'join_sync_data',
                is_success: false,
                messsage: e.message,
                space_id: space_id,
            },
        };
    }
};

const spaceTakeControl = async (space_id, user_id) => {
    try {
        //1. space user DB update
        let giver = await query.get_has_control_user_by_space_id(space_id);

        if (giver.rows.length > 0)
            giver = await query.update_space_user_by_has_control_user_id(
                false,
                giver.rows[0].user_id
            );

        const receiver = await query.update_space_user_by_has_control_user_id(
            true,
            user_id
        );

        const result = {
            // 접속요청자 데이터 동기화(접속요청자 정보만 제외한 데이터)
            [commonTypes.USER_CONTROL_TAKE]: {
                type: 'take_control',
                target: receiver.rows[0],
            },
            // space 접속한 유저 데이터 동기화(접속자 정보만)
            [commonTypes.CONTROL_TAKEN]: {
                is_success: true,
                message: null,
            },
            giver: giver,
        };

        return result;
    } catch (e) {
        return {
            [commonTypes.CONTROL_TAKEN]: {
                is_success: false,
                messsage: e.message,
            },
        };
    }
};

const spaceExit = async (space_id, user_id) => {
    try {
        //1. space user DB update
        const user = await query.exit_user_space(space_id, user_id);

        const content = await query.update_last_use_content_camera(
            space_id,
            user_id
        );

        const result = {
            // 접속요청자 데이터 동기화(접속요청자 정보만 제외한 데이터)
            [commonTypes.USER_SPACE_EXIT]: {
                type: 'exit',
                id: user_id,
            },
            // space 접속한 유저 데이터 동기화(접속자 정보만)
            [commonTypes.SPACE_EXITTED]: {
                is_success: true,
                message: `user (${user_id}) exited space : ${space_id}`,
            },
            contents: content.rows,
        };

        return result;
    } catch (e) {
        return {
            [commonTypes.SPACE_EXITTED]: {
                is_success: false,
                messsage: e.message,
            },
        };
    }
};

const spaceClose = async (space_id, user_id) => {
    try {
        const space = await query.get_space_info_by_space_id(space_id);
        const user = await query.get_user_by_value('id', user_id);

        if (
            space.rows.length < 0 ||
            user.rows.length < 0 ||
            (space.rows[0].creator_id !== user_id &&
                !user.rows[0].is_system_admin &&
                !user.rows[0].is_company_admin)
        ) {
            return {
                [commonTypes.SPACE_CLOSED]: {
                    is_success: false,
                    messsage: 'You do not have permission to delete.',
                },
            };
        }

        //1. space content 종료
        await query.force_end_content_history(space_id);

        //2. space 종료
        await query.quit_space(space_id);

        const result = {
            // 접속요청자 데이터 동기화(접속요청자 정보만 제외한 데이터)
            [commonTypes.USER_SPACE_CLOSE]: {
                type: 'close_space',
            },
            // space 접속한 유저 데이터 동기화(접속자 정보만)
            [commonTypes.SPACE_CLOSED]: {
                is_success: true,
                message: `Space successfully closed`,
            },
        };

        return result;
    } catch (e) {
        return {
            [commonTypes.SPACE_CLOSED]: {
                is_success: false,
                messsage: e.message,
            },
        };
    }
};

const spaceInviteUser = async (space_id, user_id, users) => {
    try {
        if (!space_id) {
            return res.status(200).send({
                is_success: false,
                message: "Can not find an active space matchig the requested information",
            });
        }

        //2-1. send inviation
        let success_count = 0;
        const qr = await query.get_space_qr_data(space_id);
        const space = await query.get_space_by_space_id(space_id);
        const encrypted = encodeAES({
            ...qr.rows[0],
            user_id: user_id,
        });

        for (let i = 0; i < users.length; i++) {
            let user = users[i];

            await notification
                .sendSpaceInvitation(
                    user_id,
                    user.id,
                    encodeURIComponent(encrypted),
                    'zinnoHUB',
                    space.rows[0].title,
                    space.rows[0].description ? space.rows[0].description : '',
                    `${space.rows[0].first_name} ${space.rows[0].last_name}`,
                )
                .then(() => {
                    success_count++;
                });

            //2-9. save history
            await query.invite_user_space(space_id, user.id);
        }

        const result = {
            [commonTypes.USER_INVITED]: {
                is_success: true,
                message: `sent invitation to ${success_count} user`,
            },
        };

        return result;
    } catch (e) {
        return {
            [commonTypes.USER_INVITED]: {
                is_success: false,
                messsage: e.message,
            },
        };
    }
};

const spaceMemo = async (data, user_id) => {
    try {
        const user = await query.get_user_by_value('id', user_id);
        const memo_id = uuidv4();
        const time_created = new Date().toISOString();

        if (!data.space_id) {
            return res.status(200).send({
                is_success: false,
                message: "space_id is required",
            });
        }

        let content = null
        if (data.content_id) {
            content = await query.get_space_content_name(data.content_id);
            content = content.rows.length > 0 ? content.rows[0].title : null;
        }

        const memo_data = {
            space_id: data.space_id, // space id , cannot be null
            memo_id: memo_id, // memo id generated , cannot be null
            user_id: user_id, // user registering this memo , if not me, this memo is not modifiable by me. , cannot be null
            first_name: user.rows[0].first_name,
            last_name: user.rows[0].last_name,
            profile_url: user.rows[0].profile_url,
            data: data.data, // memo data, can be null
            content_id: data.content_id, // related content , can be null
            content_name: content,
            time_created: time_created, // memo timestamp , cannot be null
            closed: false, // always false because closed memo will not be transfered
        };

        const result = {
            // 접속요청자 데이터 동기화(접속요청자 정보만 제외한 데이터)
            [commonTypes.USER_MEMO_ADD]: {
                type: 'add_markup',
                memo_data
            },
            // space 접속한 유저 데이터 동기화(접속자 정보만)
            [commonTypes.MEMO_ADDED]: {
                is_success: true,
                message: `Memo successfully added`,
            },
        };

        return result;

    } catch (e) {
        return {
            [commonTypes.MEMO_ADDED]: {
                is_success: false,
                messsage: e.message,
            },
        };
    }
}

const spaceConnectionDisconnect = async (space_id, user_id) => {
    await query.update_space_user_time_disconnect(space_id, user_id);
}

module.exports = {
    spaceJoin,
    spaceTakeControl,
    spaceExit,
    spaceClose,
    spaceInviteUser,
    spaceMemo,
    spaceConnectionDisconnect
};