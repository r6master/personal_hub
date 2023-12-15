import * as React from 'react';
import '../../Style/Spaces.css';
import UserAvatar from '../../../Common/ETC/UserAvatar';

const ChatBox = props => {
    const { key, sender, message, links } = props.messageInfo;
    return (
        <div key={key} className="ChatBox">
            <div className="senderAvatar">{<UserAvatar user={sender} />}</div>
            <div className="ChatBoxContent">
                <label className="ButtonText3">{`${sender.first_name} ${sender.last_name}`}</label>
                <div className="Body1" style={{ wordBreak: 'break-all' }}>
                    {message}
                    {links &&
                        links.length > 0 &&
                        links.map((link, index) => (
                            <div key={index}>
                                {index === 0 && 'References: '}
                                {
                                    <a href={link} target="myIframe">
                                        [{index + 1}]
                                    </a>
                                }
                            </div>
                        ))}
                </div>
            </div>
        </div>
    );
};
export default React.memo(ChatBox);
