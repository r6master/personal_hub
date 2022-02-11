import { io } from 'socket.io-client';
import { changeSpace, addSpaceUser, removeSpaceUser, addSpaceChat, removeStream } from '../../actions';

let socket = null;

export const subscribeSocket = dispatch => {
    socket = io.connect(``, {
        path: '/socket.io/space',
    });
    socket.on('command', data => {
        switch (data.type) {
            case 'join_sync_data':
                dispatch(changeSpace(data.space));
                break;

            case 'join':
                dispatch(addSpaceUser(data.users));
                break;
                
            case 'exit':
                dispatch(removeStream(data.id));
                dispatch(removeSpaceUser(data.id));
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
        console.log(data);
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

export const unsubscribeSocket = () => {
    if(socket)
    socket.disconnect();
};

