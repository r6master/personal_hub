const query = require("../query");
const commonTypes = require("../common_types");
const storage = require("../utils/storage");
const color = require("../utils/string_color");
const user_garbage_collector = require("../utils/user_garbage_collector");
const logger = require("../utils/logger")("space_processor.js");

//garbage collector
user_garbage_collector();

const spaceJoin = async (space_id, user_id) => {
    try {
        const space_user = await query.get_space_user_by_space_id_user_id(
            space_id,
            user_id
        );
        const uidList = await query.get_agora_uid(space_id);
        const uid = parseInt(
            uidList.rows.find((element) => element.user_id === user_id).uid
        );

        const enterOrder = await query.get_space_user_enter_order(
            space_id,
            user_id
        );
        const colorCode = color.extractColorFromOrder(
            enterOrder.rows[0].enter_order - 1
        );

        let user = {
            info: {
                id: space_user.rows[0].user_id,
                first_name: space_user.rows[0].first_name,
                last_name: space_user.rows[0].last_name,
                email: space_user.rows[0].email,
                profile_url: await storage.convertResourceAddress(
                    space_user.rows[0].profile_url
                ),
                border_color: colorCode,
            },
            agora: {
                uid: uid,
            },
            status: {
                network_stream: null,
                speaking: null,
                mute: false,
                video_track: null,
                audio_track: null,
            },
        };

        const result = {
            user,
            has_control: space_user.rows[0].has_control,
        };

        return result;
    } catch (e) {
        logger.error(e.message);
    }
};

const spaceTakeControl = async (space_id, user_id) => {
    try {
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
            controller: user_id,
        };

        return result;
    } catch (e) {
        return {
            [commonTypes.CONTROL_TAKEN]: {
                is_success: false,
                message: e.message,
            },
        };
    }
};

const spaceClose = async (space_id, user_id, isAccess) => {
    try {
        const space = await query.get_space_info_by_space_id(space_id);

        if (isAccess) {
            const space_user = await query.get_space_user_by_space_id_user_id(
                space_id,
                user_id
            );
            if (space_user.rowCount < 0 || !space_user.rows[0].has_control) {
                return {
                    [commonTypes.SPACE_CLOSED]: {
                        is_success: false,
                        message: "You do not have permission to delete.",
                    },
                };
            }
        } else {
            const user = await query.get_user_by_value("id", user_id);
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
                        message: "You do not have permission to delete.",
                    },
                };
            }
        }

        await query.force_end_content_history(space_id);

        await query.quit_space(space_id);

        const result = {
            [commonTypes.USER_SPACE_CLOSE]: {
                type: "close_space",
            },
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
                message: e.message,
            },
        };
    }
};

const spaceConnectionDisconnect = async (space_id, user_id) => {
    // camWindow
    // null ==> window상에 없는 상태
    // 0 || 1 ==> window상 위치
    let camWindow = null;
    let isCam = false;

    const space_user = await query.get_space_user_by_space_id_user_id(
        space_id,
        user_id
    );

    // 사용자가 컨트롤 권한을가지고 있는지 확인
    let hasControl = space_user.rows[0]?.has_control;

    await query.update_space_user_time_disconnect(space_id, user_id);

    const content = await query.update_last_use_content_camera(
        space_id,
        user_id
    );
    const space_option = await query.get_space_option(space_id);
    const window_info = space_option.rows[0]?.data?.windows;

    for (let data of content.rows) {
        if (!window_info) break;

        let windows;

        if (data.space_content_id) {
            isCam = true;
        }

        //window contents에  스트림 콘텐츠가 있는지 확인후 데이터 처리(없으면 target_window = null)
        Object.keys(window_info).forEach((windowContentIndex) => {
            if (
                window_info[windowContentIndex].space_content_id ===
                data.space_content_id
            ) {
                camWindow = parseInt(windowContentIndex, 10);
            }
        });

        // window상에 스트림 콘텐츠가 열려있는경우 어떤 윈도우를 닫아줄지 window index를 찾는 logic
        if (camWindow === undefined || camWindow === null) break;
        const nonCamWindow = camWindow === 0 ? 1 : 0;
        if (Object.keys(window_info).length >= 2) {
            if (!window_info[nonCamWindow]?.ratio) {
                return;
            }
            windows = {
                [nonCamWindow]: {
                    ratio: window_info[nonCamWindow].ratio,
                    space_content_id:
                        window_info[nonCamWindow].space_content_id,
                },
                [camWindow]: {
                    ratio: window_info[camWindow].ratio,
                    space_content_id: null,
                },
            };
        } else {
            if (!window_info[camWindow]?.ratio) {
                return;
            }
            windows = {
                [camWindow]: {
                    ratio: window_info[camWindow]?.ratio,
                    space_content_id: null,
                },
            };
        }

        let newActiveWindow;

        if (hasControl && Object.keys(window_info).length >= 2) {
            //분할화면 중 사용자가 컨트롤 권한이 있고 && cam이 active_window에 있다면 현재 window로 아니면 반대 window
            newActiveWindow =
                space_option.rows[0]?.data?.active_window !== camWindow
                    ? nonCamWindow
                    : camWindow;
            // newActiveWindow = camWindow
        } else {
            newActiveWindow = space_option.rows[0]?.data?.active_window;
        }

        const windowData = {
            active_window: newActiveWindow,
            // active_window: space_option.rows[0]?.data?.active_window,
            windows,
        };
        await query.upsert_space_option(space_id, "window_info", windowData);
        break;
        //   }
    }

    const result = {
        active_window: space_option.rows[0]?.data?.active_window,
        target_window: camWindow,
        // target_window: camWindow !== null ? camWindow : space_option.rows[0]?.data?.active_window,
        contents: content.rows,
        isCam,
    };
    return result;
};

const getUserInfo = async (key, value) => {
    try {
        const user = await query.get_user_by_value(key, value);

        const result = {
            id: user.rows[0].id,
            first_name: user.rows[0].first_name,
            last_name: user.rows[0].last_name,
            profile_url: await storage.convertResourceAddress(
                user.rows[0].profile_url
            ),
        };

        return result;
    } catch (e) {
        return {
            [commonTypes.CONTROL_TAKEN]: {
                is_success: false,
                message: e.message,
            },
        };
    }
};

const addSpaceWindowInfo = async (space_id, data) => {
    try {
        const space_option = await query.get_space_option_by_type(
            space_id,
            "window_info"
        );

        let windows = space_option.rows[0]?.data.windows;
        for (let key of Object.keys(data.windows)) {
            windows[key] = {
                space_content_id: space_option.rows[0]?.data.windows[key]
                    ?.space_content_id
                    ? space_option.rows[0]?.data.windows[key].space_content_id
                    : null,
                ratio: data.windows[key].ratio,
            };
        }

        let windowInfoOption = {
            ...space_option.rows[0]?.data,
            active_window: data.active_window,
            target_window: data.target_window,
            windows: windows,
        };

        await query.upsert_space_option(
            space_id,
            "window_info",
            windowInfoOption
        );
    } catch (e) {
        logger.error(e.message);
    }
};

const resizeSpaceWindowInfo = async (space_id, data) => {
    try {
        const space_option = await query.get_space_option_by_type(
            space_id,
            "window_info"
        );

        let windows = space_option.rows[0]?.data.windows;
        for (let key of Object.keys(data.windows)) {
            windows[key] = {
                ...space_option.rows[0]?.data.windows[key],
                ratio: data.windows[key].ratio,
            };
        }

        let windowInfoOption = {
            ...space_option.rows[0]?.data,
            windows: windows,
        };

        await query.upsert_space_option(
            space_id,
            "window_info",
            windowInfoOption
        );
    } catch (e) {
        logger.error(e.message);
    }
};

const activateSpaceWindowInfo = async (space_id, data) => {
    try {
        const space_option = await query.get_space_option_by_type(
            space_id,
            "window_info"
        );

        let windowInfoOption = {
            ...space_option.rows[0]?.data,
            active_window: data.active_window,
        };

        await query.upsert_space_option(
            space_id,
            "window_info",
            windowInfoOption
        );
    } catch (e) {
        logger.error(e.message);
    }
};

const swapSpaceWindowInfo = async (space_id, data) => {
    try {
        const space_option = await query.get_space_option_by_type(
            space_id,
            "window_info"
        );
        let windows = space_option.rows[0]?.data.windows;
        for (let key of Object.keys(data.windows)) {
            windows[key] = {
                ...space_option.rows[0]?.data.windows[key],
                space_content_id: data.windows[key].space_content_id,
                ratio: data.windows[key].ratio,
            };
        }

        let windowInfoOption = {
            ...space_option.rows[0]?.data,
            active_window: data.active_window,
            windows: windows,
        };

        await query.upsert_space_option(
            space_id,
            "window_info",
            windowInfoOption
        );
    } catch (e) {
        logger.error(e.message);
    }
};

const removeSpaceWindowInfo = async (space_id, data) => {
    try {
        const space_option = await query.get_space_option_by_type(
            space_id,
            "window_info"
        );

        const windows = space_option.rows[0]?.data.windows;
        let spaceContentId;

        const remainingWindowIndex = data.target_window === 1 ? 0 : 1;
        // 남겨진 space_content_id 찾기
        if (
            windows[remainingWindowIndex].space_content_id === null &&
            windows[data.target_window].space_content_id === null
        ) {
            spaceContentId = null;
        } else if (
            windows[remainingWindowIndex].space_content_id === null &&
            windows[data.target_window].space_content_id !== null
        ) {
            spaceContentId = windows[data.target_window].space_content_id;
        } else {
            spaceContentId = windows[remainingWindowIndex].space_content_id;
        }

        let windowInfoOption = {
            ...space_option.rows[0]?.data,
            target_window: data.target_window,
            active_window: data.active_window,
            windows: {
                [0]: {
                    space_content_id: spaceContentId,
                    ratio: data.windows[0].ratio,
                },
            },
        };
        await query.upsert_space_option(
            space_id,
            "window_info",
            windowInfoOption
        );
    } catch (e) {
        logger.error(e.message);
        return false;
    }
};

module.exports = {
    spaceJoin,
    spaceTakeControl,
    spaceClose,
    spaceConnectionDisconnect,
    getUserInfo,
    addSpaceWindowInfo,
    removeSpaceWindowInfo,
    resizeSpaceWindowInfo,
    activateSpaceWindowInfo,
    swapSpaceWindowInfo,
};
