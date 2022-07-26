import {
    io
} from 'socket.io-client';
import {
    changeSpace,
    removeSpaceUser,
    addSpaceChat,
    updateSpaceUser,
    updateSpaceContent,
    removeSpaceContent,
    setContentMarkUp,
    setContentControl,
} from '../../../actions';

let socket = null;

export const subscribeSocket = (dispatch, closeSpace) => {
    socket = io.connect(``, {
        path: '/socket.io/space',
    });
    socket.on('command', async data => {
        switch (data.type) {
            case 'join_sync_data':
                const contents = data.space.contents;
                await Promise.all(
                    contents.map(async element => {
                        element.markups = await Promise.all(
                            element.markups.map(item => {
                                return JSON.parse(item);
                            }),
                        );
                        return element;
                    }),
                );

                if (data.space.contents && data.space.contents.length !== 0) {
                    const last_use_content = data.space.contents.reduce(function (prev, current) {
                        return prev.last_time_use > current.last_time_use ? prev : current;
                    });

                    const idx = data.space.contents.findIndex(
                        element => element.id == last_use_content.id,
                    );

                    data.space.contents[idx] = {
                        ...last_use_content,
                        activate: true,
                    };
                }
                dispatch(changeSpace(data.space));
                break;

            case 'join':
                if (data.user !== undefined)
                    dispatch(updateSpaceUser(data.user));
                break;

            case 'close_space':
                closeSpace();
                break;

            case 'space_ban_user':
                closeSpace();
                break;

            case 'exit':
                dispatch(removeSpaceUser(data.id));
                break;
            default:
                break;
        }
        console.log(data);
    });

    socket.on('message', data => {
        dispatch(addSpaceChat(data));
    });

    socket.on('private_message', data => {
        console.log(data);
    });

    socket.on('content_master', data => {
        switch (data.type) {
            case 'take_control':
                if (data.target !== undefined)
                    dispatch(updateSpaceUser(data.target));
                break;
        }
        console.log(data);
    });

    socket.on('content_control', async data => {
        switch (data.type) {
            case 'open_content': {
                dispatch(updateSpaceContent({
                    ...data.content,
                    activate: true
                }));
                break;
            }

            case 'activate_content': {
                const content = data;
                content.markups = await Promise.all(
                    content.markups.map(element => {
                        return JSON.parse(element);
                    }),
                );
                content.controls = await Promise.all(
                    content.controls.map(element => {
                        return JSON.parse(element);
                    }),
                );

                dispatch(
                    updateSpaceContent({
                        id: content.id,
                        controls: content.controls,
                        markups: content.markups,
                        activate: true,
                    }),
                );
                break;
            }
            case 'close_content':
                dispatch(removeSpaceContent(data.id));
                break;

            case 'add_control':
                dispatch(setContentControl(data.control_data));
                break;

            case 'update_control':
                dispatch(setContentControl(data.control_data));
                break;
        }
    });

    socket.on('content_markup', data => {
        dispatch(setContentMarkUp(data.markup_data));
    });

    socket.on('error', error => {
        console.log(`에러 발생: ${error}`);
    });
};

export const chatSocket = (message, user_id) => {
    socket.emit('message', {
        message: message,
        user_id: user_id
    });
};

export const joinSocket = (space_id, user_id) => {
    socket.emit('space_join', {
        space_id: space_id,
        user_id: user_id
    });
};

export const addMarkup = markup_data => {
    socket.emit('content_markup', {
        type: 'add_markup',
        markup_data
    });
};

export const updateMarkup = markup_data => {
    socket.emit('content_markup', {
        type: 'update_markup',
        markup_data
    });
};

export const removeMarkup = markup_data => {
    socket.emit('content_markup', {
        type: 'remove_markup',
        markup_data
    });
};

export const clearMarkups = markup_data => {
    socket.emit('content_markup', {
        type: 'clean_markup',
        markup_data
    });
};

export const addControl = control_data => {
    socket.emit('content_control', {
        type: 'add_control',
        control_data
    });
};

export const updateControl = control_data => {
    socket.emit('content_control', {
        type: 'update_control',
        control_data
    });
};

export const unsubscribeSocket = () => {
    if (socket) socket.disconnect();
};