import * as React from 'react';
import '../../Style/Spaces.css';
import UserAvatar from '../../../Common/ETC/UserAvatar';

const ChatBox = props => {
    const { messageInfo } = props;

    return (
        <div key={messageInfo.id} className="ChatBox">
            <div className="senderAvatar">{<UserAvatar user={messageInfo.sender} />}</div>
            <div className="ChatBoxContent">
                <label className="ButtonText3">{messageInfo.user_name}</label>
                <div className="Body1" style={{ wordBreak: 'break-all' }}>
                    {messageInfo.message}
                </div>
            </div>
        </div>
    );
};

export default ChatBox;
