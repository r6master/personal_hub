import React from 'react';
import { useSelector } from 'react-redux';
import { notifySendChat } from '../../socket';
import '../../Style/Space.css';
import SendButton from '../../../Common/Button/Send';
import ChatBox from './ChatBox';
import CrossButton from '../../../Common/Button/Cross';
const Chat = props => {
    const { spaceChat, onChatClose, onSetChatData } = props;
    const [chatText, setChatText] = React.useState('');
    const current_user = useSelector(state => state.current_user.data);
    const scrollRef = React.useRef();

    React.useEffect(() => {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [spaceChat]);

    const handleChangeText = event => {
        setChatText(event.target.value);
    };

    const handleSendMessage = event => {
        const time = Date.now();
        onSetChatData({
            message: chatText,
            time,
            sender: {
                first_name: current_user.first_name,
                last_name: current_user.last_name,
                profile_url: current_user.profile_url,
            },
        });
        notifySendChat(chatText, time);
        setChatText('');
    };

    const handleKeyPress = e => {
        if (chatText === '' || chatText === null) return;

        if (e.key === 'Enter') {
            const time = Date.now();
            onSetChatData({
                message: chatText,
                time,
                sender: {
                    first_name: current_user.first_name,
                    last_name: current_user.last_name,
                    profile_url: current_user.profile_url,
                },
            });
            notifySendChat(chatText, time);
            setChatText('');
        }
    };

    return (
        <div className="SpaceChat">
            <div className="SpaceChatHeader">
                <CrossButton onClick={onChatClose} size={24} color="#B2B2B2" />
            </div>
            <div className="SpaceChatContainer" ref={scrollRef}>
                    {spaceChat?.messages.map(element => {
                        return (
                            <div key={`${current_user.id} ${element.time}`}>
                                <ChatBox messageInfo={element} />
                            </div>
                        );
                    })}
            </div>
            <div className="SendLayout">
                <div className="SendContainer">
                    <input
                        value={chatText}
                        placeholder={'Send message'}
                        onChange={handleChangeText}
                        onKeyPress={handleKeyPress}
                    ></input>
                    <SendButton size="2.375rem" onClick={handleSendMessage} />
                </div>
            </div>
        </div>
    );
};
export default Chat;
