import { io } from 'socket.io-client';
import {
    changeSpace,
    addSpaceUser,
    removeSpaceUser
} from '../../actions';

let socket = null;

export const subscribeSocket = (space_id, user_id, dispatch) => {
    socket = io.connect(``, {
        path: '/socket.io',
        query: {
            space_id: space_id,
            user_id: user_id,
        },
    });

    socket.on('command', data => {
        switch (data.type) {
            case 'join_sync_data':
                dispatch(changeSpace(data.space));
                break;
    
            case 'join':
                dispatch(addSpaceUser(data.space_entry_user));
                break;
    
            case 'exit':
                dispatch(removeSpaceUser(data.id));
                break;
        }
        console.log(data);
    });
    
    socket.on('control_content', data => {
        console.log(data);
    });
    
    
    socket.on('error', error => {
        console.log(`에러 발생: ${error}`);
    });
}

export const unsubscribeSocket = () => {
    socket.disconnect();
}