import * as React from 'react';
import '../../Style/Spaces.css';
import { Stack } from '@mui/material';
import axios from 'axios';
import { fetchUserData } from '../../../../actions';
import { useDispatch, useSelector } from 'react-redux';
import UserAvatar from '../../../Common/ETC/UserAvatar';
import { checkTokenExpire } from '../../../../utils/auth';

const ChatBoxMy = props => {
    const { messageInfo } = props;

    React.useEffect(() => {
        console.log(messageInfo);
    }, []);

    return (
        <div className="ChatBox">
            <div className="senderAvatar">{<UserAvatar user={messageInfo.sender} />}</div>
            <div className="ChatBoxContent">
                <label className="ButtonText3">{messageInfo.user_name}</label>
                <div className="Body1">{messageInfo.message}</div>
            </div>
            {/* <Stack direction="row" justifyContent="flex-end" alignItems="flex-start">
                <Stack direction="column" justifyContent="center" alignItems="center" spacing={2}>
                    <div className="ChatBoxMyText">{messageInfo.message}</div>
                </Stack>
            </Stack> */}
        </div>
    );
    // return (
    //     <div>
    //         <Stack direction="row" justifyContent="flex-end" alignItems="flex-start">
    //             <Stack
    //                 direction="column"
    //                 justifyContent="center"
    //                 alignItems="center"
    //                 spacing={2}
    //             >
    //                 <div className='ChatBoxMyText'>{message}</div>
    //             </Stack>
    //         </Stack>
    //     </div>
    // );
};

export default ChatBoxMy;
