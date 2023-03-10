import React from 'react';
import { useSelector } from 'react-redux';
import { chatSocket } from '../../socket';
import '../../Style/Spaces.css';
import SendButton from '../../../Common/Button/Send';
import ChatBox from './ChatBox';

const Chat = props => {
    const [chatText, setChatText] = React.useState('');
    const spaceChat = useSelector(state => state.spaces.space_chat);
    const current_user = useSelector(state => state.current_user.data);
    const scrollRef = React.useRef();

    React.useEffect(() => {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [spaceChat]);

    const handleChangeText = event => {
        setChatText(event.target.value);
    };

    const handleSendMessage = event => {
        chatSocket(chatText);
        setChatText('');
    };

    const handleKeyPress = e => {
        if (chatText === '' || chatText === null) return;

        if (e.key === 'Enter') {
            chatSocket(chatText, current_user);
            setChatText('');
        }
    };

    return (
        <div className="SpaceChat">
            <div className="SpaceChatContainer" ref={scrollRef}>
                {spaceChat.messages.map(element => {
                    return <ChatBox messageInfo={element} />;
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
