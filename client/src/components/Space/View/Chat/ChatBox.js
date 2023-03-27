import * as React from 'react';
import '../../Style/Spaces.css';
import UserAvatar from '../../../Common/ETC/UserAvatar';

const ChatBox = props => {
    const { id, sender, message } = props.messageInfo;

    return (
        <div key={id} className="ChatBox">
            <div className="senderAvatar">{<UserAvatar user={sender} />}</div>
            <div className="ChatBoxContent">
                <label className="ButtonText3">{`${sender.first_name} ${sender.last_name}`}</label>
                <div className="Body1" style={{ wordBreak: 'break-all' }}>
                    {message}
                </div>
            </div>
        </div>
    );
};

export default ChatBox;
