import { io } from 'socket.io-client';
import {
    changeSpace,
    removeSpaceUser,
    addSpaceChat,
    updateSpaceUser,
    updateSpaceContent,
    removeSpaceContent,
} from '../../../actions';

let socket = null;

export const subscribeSocket = (dispatch, closeSpace) => {
    socket = io.connect(``, {
        path: '/socket.io/space',
    });
    socket.on('command', data => {
        switch (data.type) {
            case 'join_sync_data':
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
                dispatch(updateSpaceUser(data.user));
                break;

            case 'take_control':
                dispatch(updateSpaceUser(data.giver));
                dispatch(updateSpaceUser(data.receiver));
                break;

            case 'close_space':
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

    socket.on('control_content', data => {
        switch (data.type) {
            case 'open_content':
                dispatch(updateSpaceContent({ ...data.content, activate: true }));
                break;

            case 'activate_content':
                dispatch(
                    updateSpaceContent({ id: data.id, activate: true, markups: data.markups }),
                );
                break;

            case 'close_content':
                dispatch(removeSpaceContent(data.id));
                break;
            default:
                break;
        }
    });

    socket.on('error', error => {
        console.log(`에러 발생: ${error}`);
    });
};

export const chatSocket = (message, user_id) => {
    socket.emit('message', { message: message, user_id: user_id });
};

export const joinSocket = (space_id, user_id) => {
    socket.emit('space_join', { space_id: space_id, user_id: user_id });
};

export const addMarkup = (space_content_id, markup_data) => {
    socket.emit('markup_content', { type: 'add_markup', space_content_id, markup_data });
};

export const updateMarkup = (space_content_id, markup_data) => {
    socket.emit('markup_content', { type: 'update_markup', space_content_id, markup_data });
};

export const removeMarkup = markup_id => {
    socket.emit('markup_content', { type: 'remove_markup', markup_id });
};

export const clearMarkups = space_content_id => {
    socket.emit('markup_content', { type: 'markup_clear', space_content_id });
};

export const addControl = (space_content_id, control_data) => {
    socket.emit('control_content', { type: 'add_control', space_content_id, control_data });
};

export const updateControl = (space_content_id, control_data) => {
    socket.emit('control_content', { type: 'update_control', space_content_id, control_data });
};

export const unsubscribeSocket = () => {
    if (socket) socket.disconnect();
};
